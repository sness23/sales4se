# Implementation Plan: Cohere LLM Integration in Slack-App

## Overview

Add Cohere LLM integration to the slack-app where messages starting with `@c` trigger an AI response. The LLM will have access to the chat history and stream responses back to the user in real-time.

## Goals

1. **Trigger Mechanism**: Messages starting with `@c` invoke Cohere
2. **Context-Aware**: Include conversation history in the prompt
3. **Streaming Response**: Stream LLM chunks as they arrive for better UX
4. **CRM Integration**: Give the LLM access to CRM data via tools/functions

## Architecture

### High-Level Flow

```
User types "@c what deals are closing this month?"
  ↓
Frontend detects "@c" prefix
  ↓
Gather chat history (last 50 messages)
  ↓
Format context for LLM consumption
  ↓
Send to backend Cohere endpoint
  ↓
Backend streams response chunks
  ↓
Frontend renders chunks in real-time
  ↓
Final message saved to database
```

### Components to Build

1. **Frontend (slack-app)**
   - Message prefix detection (`@c`)
   - History gathering and formatting
   - WebSocket/SSE client for streaming
   - Streaming message renderer

2. **Backend (src/api.ts)**
   - New `/api/ai/chat` endpoint
   - Cohere client setup
   - Tool/function definitions for CRM queries
   - Streaming response handler

3. **Shared**
   - Context formatting utilities
   - Message types/interfaces

---

## Detailed Implementation

### Phase 1: Backend Foundation

#### 1.1 Install Cohere SDK

**File: `package.json`**
```bash
npm install cohere-ai dotenv
```

**File: `.env`**
```bash
COHERE_API_KEY=your_key_here
```

#### 1.2 Create Cohere Service

**File: `src/services/cohere.ts`** (new file)
```typescript
import { CohereClientV2 } from 'cohere-ai';
import dotenv from 'dotenv';

dotenv.config();

export const cohere = new CohereClientV2({
  token: process.env.COHERE_API_KEY,
});

export const AI_MODEL = "command-r-plus-08-2024"; // Or latest model

export interface ToolCall {
  id: string;
  function: {
    name: string;
    arguments: string;
  };
}

export interface Message {
  role: 'user' | 'assistant' | 'tool';
  content?: string;
  toolCalls?: ToolCall[];
  toolPlan?: string;
  toolCallId?: string;
}
```

#### 1.3 Define CRM Tools/Functions

**File: `src/services/cohere-tools.ts`** (new file)
```typescript
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const VAULT = path.join(process.cwd(), 'vault');

// Tool: Get Account Info
export function get_account(account_id: string) {
  try {
    // Find account file
    const accountsDir = path.join(VAULT, 'accounts');
    const files = fs.readdirSync(accountsDir);

    for (const file of files) {
      const filePath = path.join(accountsDir, file);
      const content = fs.readFileSync(filePath, 'utf8');
      const { data } = matter(content);

      if (data.id === account_id) {
        return JSON.stringify({
          id: data.id,
          name: data.name,
          owner: data.owner,
          industry: data.industry,
          ...data
        }, null, 2);
      }
    }

    return `Account ${account_id} not found`;
  } catch (error: any) {
    return `Error: ${error.message}`;
  }
}

// Tool: List Opportunities
export function list_opportunities(filters?: {
  stage?: string;
  account_id?: string;
  min_amount?: number;
}) {
  try {
    const oppsDir = path.join(VAULT, 'opportunities');
    const files = fs.readdirSync(oppsDir);

    let opportunities: any[] = [];

    for (const file of files) {
      const filePath = path.join(oppsDir, file);
      const content = fs.readFileSync(filePath, 'utf8');
      const { data } = matter(content);

      // Apply filters
      if (filters?.stage && data.stage !== filters.stage) continue;
      if (filters?.account_id && data.account_id !== filters.account_id) continue;
      if (filters?.min_amount && data.amount < filters.min_amount) continue;

      opportunities.push({
        id: data.id,
        name: data.name,
        stage: data.stage,
        amount: data.amount,
        close_date: data.close_date,
        account_id: data.account_id
      });
    }

    return JSON.stringify(opportunities, null, 2);
  } catch (error: any) {
    return `Error: ${error.message}`;
  }
}

// Tool: Get Recent Activity
export function get_recent_activity(entity_id?: string, limit = 10) {
  try {
    const eventsDir = path.join(VAULT, '_logs/events');
    const files = fs.readdirSync(eventsDir)
      .sort()
      .reverse()
      .slice(0, 100); // Last 100 event files

    let events: any[] = [];

    for (const file of files) {
      if (events.length >= limit) break;

      const filePath = path.join(eventsDir, file);
      const content = fs.readFileSync(filePath, 'utf8');
      const lines = content.split('\n').filter(l => l.trim());

      for (const line of lines) {
        if (events.length >= limit) break;

        try {
          const event = JSON.parse(line);

          if (entity_id && event.entity_id !== entity_id) continue;

          events.push({
            type: event.type,
            entity_type: event.entity_type,
            entity_id: event.entity_id,
            timestamp: event.timestamp,
            status: event.status
          });
        } catch {}
      }
    }

    return JSON.stringify(events, null, 2);
  } catch (error: any) {
    return `Error: ${error.message}`;
  }
}

// Function map
export const functionsMap: Record<string, Function> = {
  get_account,
  list_opportunities,
  get_recent_activity
};

// Tool definitions for Cohere
export const TOOLS = [
  {
    type: "function",
    function: {
      name: "get_account",
      description: "Retrieves detailed information about a specific account by ID",
      parameters: {
        type: "object",
        properties: {
          account_id: {
            type: "string",
            description: "The account ID (e.g., acc_01HXXX)"
          }
        },
        required: ["account_id"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "list_opportunities",
      description: "Lists opportunities with optional filters",
      parameters: {
        type: "object",
        properties: {
          filters: {
            type: "object",
            properties: {
              stage: {
                type: "string",
                description: "Filter by stage (e.g., 'Prospecting', 'Closed Won')"
              },
              account_id: {
                type: "string",
                description: "Filter by account ID"
              },
              min_amount: {
                type: "number",
                description: "Minimum opportunity amount"
              }
            }
          }
        }
      }
    }
  },
  {
    type: "function",
    function: {
      name: "get_recent_activity",
      description: "Gets recent activity/events, optionally filtered by entity",
      parameters: {
        type: "object",
        properties: {
          entity_id: {
            type: "string",
            description: "Optional entity ID to filter events"
          },
          limit: {
            type: "number",
            description: "Maximum number of events to return (default 10)"
          }
        }
      }
    }
  }
];
```

#### 1.4 Create Chat History Formatter

**File: `src/services/chat-formatter.ts`** (new file)
```typescript
export interface ChatMessage {
  id: string;
  text: string;
  author_name: string;
  timestamp: string;
  type?: 'user' | 'system' | 'ai';
}

export function formatChatHistory(messages: ChatMessage[]): string {
  // Format for LLM consumption
  const formatted = messages.map(msg => {
    const time = new Date(msg.timestamp).toLocaleTimeString();
    const type = msg.type === 'ai' ? '[AI]' : `[${msg.author_name}]`;
    return `${time} ${type}: ${msg.text}`;
  }).join('\n');

  return `
## Recent Conversation History

${formatted}

## Current Request
`;
}

export function buildSystemPrompt(channelType: 'channel' | 'object', entityInfo?: any): string {
  let prompt = `You are a helpful AI assistant integrated into a CRM system. You have access to account data, opportunities, and activity logs through function calls.

Current context:
`;

  if (channelType === 'object' && entityInfo) {
    prompt += `- Currently viewing: ${entityInfo.type} "${entityInfo.name}" (ID: ${entityInfo.id})
- You can access details about this ${entityInfo.type.toLowerCase()} using the get_account function if needed
`;
  } else {
    prompt += `- Currently viewing: General channel
- You can query any account or opportunity data using the available functions
`;
  }

  prompt += `
Guidelines:
- Be concise and helpful
- Use function calls to fetch real CRM data when needed
- Format responses in markdown
- If asked about data, use tools rather than making assumptions
- Reference specific IDs when discussing entities
`;

  return prompt;
}
```

#### 1.5 Create Streaming Chat Endpoint

**File: `src/api.ts`** (add to existing file)
```typescript
import { cohere, Message } from './services/cohere';
import { TOOLS, functionsMap } from './services/cohere-tools';
import { formatChatHistory, buildSystemPrompt } from './services/chat-formatter';

// Add streaming chat endpoint
app.post("/api/ai/chat", async (req: Request, res: Response) => {
  try {
    const {
      message,
      history,
      channelType,
      entityId,
      entityType
    } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: "message is required" });
    }

    // Set headers for SSE (Server-Sent Events)
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Build context
    let entityInfo;
    if (entityId && entityType) {
      // Get entity info for context
      const entityPath = path.join(VAULT, `${entityType}s`, `${entityId}.md`);
      if (fs.existsSync(entityPath)) {
        const content = fs.readFileSync(entityPath, 'utf8');
        const { data } = matter(content);
        entityInfo = {
          id: entityId,
          type: entityType,
          name: data.name,
          ...data
        };
      }
    }

    const systemPrompt = buildSystemPrompt(channelType, entityInfo);
    const historyText = history ? formatChatHistory(history) : '';

    const fullMessage = `${systemPrompt}\n\n${historyText}\n\nUser: ${message}`;

    // Initial messages array
    let messages: Message[] = [
      {
        role: "user",
        content: fullMessage
      }
    ];

    // Phase 1: Non-streaming request for tool calls
    const initialResponse = await cohere.chat({
      model: "command-r-plus-08-2024",
      messages: messages,
      tools: TOOLS
    });

    // Process tool calls if present
    if (initialResponse.message?.toolCalls?.length > 0) {
      messages.push({
        role: "assistant",
        toolPlan: initialResponse.message.toolPlan,
        toolCalls: initialResponse.message.toolCalls,
      });

      for (const tc of initialResponse.message.toolCalls) {
        try {
          const toolArgs = JSON.parse(tc.function.arguments);
          const toolFunction = functionsMap[tc.function.name];

          if (!toolFunction) {
            throw new Error(`Tool "${tc.function.name}" not found`);
          }

          const toolResult = toolFunction(...Object.values(toolArgs));

          // Send tool execution as an event
          res.write(`event: tool\n`);
          res.write(`data: ${JSON.stringify({
            tool: tc.function.name,
            args: toolArgs,
            result: toolResult.substring(0, 200) + '...'
          })}\n\n`);

          messages.push({
            role: "tool",
            toolCallId: tc.id,
            content: toolResult,
          });
        } catch (error: any) {
          console.error(`Error executing tool ${tc.function.name}:`, error);
        }
      }
    }

    // Phase 2: Streaming request with tool results
    const stream = await cohere.chatStream({
      model: "command-r-plus-08-2024",
      messages: messages,
      tools: TOOLS
    });

    let fullResponse = '';

    for await (const chunk of stream) {
      if (chunk.type === 'content-delta') {
        const textChunk = chunk.delta?.message?.content?.text || '';

        if (textChunk) {
          fullResponse += textChunk;

          // Send chunk as SSE
          res.write(`event: chunk\n`);
          res.write(`data: ${JSON.stringify({ text: textChunk })}\n\n`);
        }
      }
    }

    // Send completion event
    res.write(`event: done\n`);
    res.write(`data: ${JSON.stringify({
      text: fullResponse,
      messageId: `ai_${ulid()}`
    })}\n\n`);

    res.end();
  } catch (error: any) {
    console.error("Error in AI chat:", error);

    res.write(`event: error\n`);
    res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
    res.end();
  }
});
```

---

### Phase 2: Frontend Integration

#### 2.1 Create SSE Hook

**File: `slack-app/src/hooks/useAIChat.ts`** (new file)
```typescript
import { useState, useRef, useCallback } from 'react';

interface Message {
  id: string;
  text: string;
  author_name: string;
  timestamp: string;
  type?: 'user' | 'ai';
}

interface UseAIChatOptions {
  onChunk: (chunk: string) => void;
  onComplete: (fullText: string, messageId: string) => void;
  onError: (error: string) => void;
  onToolExecution?: (tool: string, args: any, result: string) => void;
}

export function useAIChat(options: UseAIChatOptions) {
  const [isStreaming, setIsStreaming] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);

  const sendMessage = useCallback(async (
    message: string,
    history: Message[],
    channelType: 'channel' | 'object',
    entityId?: string,
    entityType?: string
  ) => {
    // Close any existing stream
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    setIsStreaming(true);

    try {
      // Create SSE connection
      const params = new URLSearchParams({
        message: message.replace(/^@c\s*/, '').trim(), // Remove @c prefix
        channelType,
        ...(entityId && { entityId }),
        ...(entityType && { entityType })
      });

      // Send history as POST body (SSE with POST requires fetch + ReadableStream)
      const response = await fetch(`http://localhost:9600/api/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: message.replace(/^@c\s*/, '').trim(),
          history: history.slice(-50), // Last 50 messages
          channelType,
          entityId,
          entityType
        })
      });

      if (!response.ok) {
        throw new Error('Failed to start AI chat');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No response body');
      }

      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('event: ')) {
            const eventType = line.substring(7);
            continue;
          }

          if (line.startsWith('data: ')) {
            const data = JSON.parse(line.substring(6));

            // Handle different event types
            if (data.text) {
              options.onChunk(data.text);
            }

            if (data.messageId) {
              options.onComplete(data.text, data.messageId);
            }

            if (data.tool) {
              options.onToolExecution?.(data.tool, data.args, data.result);
            }

            if (data.error) {
              options.onError(data.error);
            }
          }
        }
      }
    } catch (error: any) {
      options.onError(error.message);
    } finally {
      setIsStreaming(false);
    }
  }, [options]);

  const cancelStream = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
      setIsStreaming(false);
    }
  }, []);

  return {
    sendMessage,
    cancelStream,
    isStreaming
  };
}
```

#### 2.2 Update App.tsx for @c Detection

**File: `slack-app/src/App.tsx`** (modifications)

```typescript
// Add near top with other imports
import { useAIChat } from './hooks/useAIChat';

// Inside AppContent component, add state for AI messages
const [aiMessages, setAiMessages] = useState<Map<string, string>>(new Map());
const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);

// Setup AI chat hook
const aiChat = useAIChat({
  onChunk: (chunk: string) => {
    if (!streamingMessageId) {
      // Create new streaming message
      const msgId = `ai_streaming_${Date.now()}`;
      setStreamingMessageId(msgId);
      setAiMessages(prev => new Map(prev).set(msgId, chunk));
    } else {
      // Append to existing streaming message
      setAiMessages(prev => {
        const newMap = new Map(prev);
        const current = newMap.get(streamingMessageId) || '';
        newMap.set(streamingMessageId, current + chunk);
        return newMap;
      });
    }
  },

  onComplete: (fullText: string, messageId: string) => {
    // Save AI message to database
    if (selectedChannelType === 'channel') {
      fetch(`http://localhost:9600/api/channels/${selectedChannel}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: fullText,
          author: 'ai',
          author_name: 'AI Assistant',
        })
      }).then(() => {
        // Refresh messages
        fetchChannelMessages(selectedChannel);
        setStreamingMessageId(null);
        setAiMessages(new Map());
      });
    } else {
      // For object channels, save as event
      fetch('http://localhost:9600/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity_id: selectedChannel,
          entity_type: getEntityTypeByEntityId(selectedChannel),
          text: fullText,
          author: 'ai',
          author_name: 'AI Assistant'
        })
      }).then(() => {
        fetchEvents();
        setStreamingMessageId(null);
        setAiMessages(new Map());
      });
    }
  },

  onError: (error: string) => {
    console.error('AI Error:', error);
    alert(`AI Error: ${error}`);
    setStreamingMessageId(null);
    setAiMessages(new Map());
  },

  onToolExecution: (tool: string, args: any, result: string) => {
    console.log(`AI Tool Executed: ${tool}`, args, result);
  }
});

// Modify sendMessage function
const sendMessage = async () => {
  if (!messageText.trim() || sending) return;

  // Check for @c prefix
  if (messageText.trim().startsWith('@c')) {
    // AI message - use AI chat
    const history = selectedChannelType === 'channel'
      ? channelMessages.map(m => ({
          id: m.id,
          text: m.text,
          author_name: m.author_name,
          timestamp: m.timestamp,
          type: m.author === 'ai' ? 'ai' : 'user'
        }))
      : []; // For object channels, could include recent events as history

    await aiChat.sendMessage(
      messageText,
      history,
      selectedChannelType,
      selectedChannel !== 'all' ? selectedChannel : undefined,
      selectedChannelType === 'object' ? getEntityTypeByEntityId(selectedChannel) : undefined
    );

    setMessageText('');
    return;
  }

  // Regular message flow (existing code)
  if (selectedChannelType === 'channel') {
    await sendChannelMessage();
  } else {
    // ... existing object channel message code
  }
};
```

#### 2.3 Render Streaming AI Messages

**File: `slack-app/src/App.tsx`** (in messages rendering section)

```typescript
// In the messages rendering section, after regular messages:

{/* Streaming AI message */}
{streamingMessageId && aiMessages.has(streamingMessageId) && (
  <div className="message ai-message streaming">
    <div className="message-avatar">
      <span className="avatar-emoji">🤖</span>
    </div>
    <div className="message-content">
      <div className="message-header">
        <span className="message-author">AI Assistant</span>
        <span className="message-time">Streaming...</span>
      </div>
      <div className="message-text markdown-content">
        {aiMessages.get(streamingMessageId)}
        <span className="streaming-cursor">▊</span>
      </div>
    </div>
  </div>
)}
```

#### 2.4 Add AI Message Styling

**File: `slack-app/src/App.css`** (add styles)

```css
/* AI Message Styles */
.message.ai-message {
  background: rgba(139, 92, 246, 0.1);
  border-left: 3px solid #8b5cf6;
}

.message.ai-message .message-author {
  color: #a855f7;
  font-weight: 600;
}

.message.ai-message.streaming {
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    background: rgba(139, 92, 246, 0.1);
  }
  50% {
    background: rgba(139, 92, 246, 0.2);
  }
}

.streaming-cursor {
  display: inline-block;
  animation: blink 1s step-end infinite;
  color: #8b5cf6;
  margin-left: 2px;
}

@keyframes blink {
  0%, 50% {
    opacity: 1;
  }
  51%, 100% {
    opacity: 0;
  }
}

.markdown-content {
  line-height: 1.6;
}

.markdown-content code {
  background: rgba(0, 0, 0, 0.3);
  padding: 2px 6px;
  border-radius: 3px;
  font-family: 'Courier New', monospace;
  font-size: 13px;
}

.markdown-content pre {
  background: rgba(0, 0, 0, 0.3);
  padding: 12px;
  border-radius: 6px;
  overflow-x: auto;
  margin: 8px 0;
}

.markdown-content pre code {
  background: none;
  padding: 0;
}
```

---

### Phase 3: Enhanced Features

#### 3.1 Add Markdown Rendering

**Install markdown library:**
```bash
cd slack-app
npm install react-markdown remark-gfm
```

**Update message rendering:**
```tsx
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// In AI message rendering:
<div className="message-text markdown-content">
  <ReactMarkdown remarkPlugins={[remarkGfm]}>
    {aiMessages.get(streamingMessageId)}
  </ReactMarkdown>
  <span className="streaming-cursor">▊</span>
</div>
```

#### 3.2 Add Tool Execution Indicator

```typescript
// Add state for tool executions
const [toolExecutions, setToolExecutions] = useState<Array<{
  tool: string;
  args: any;
  result: string;
}>>([]);

// In useAIChat onToolExecution:
onToolExecution: (tool: string, args: any, result: string) => {
  setToolExecutions(prev => [...prev, { tool, args, result }]);
}

// Render tool executions above streaming message:
{toolExecutions.map((execution, idx) => (
  <div key={idx} className="tool-execution">
    <span className="tool-icon">🔧</span>
    <span className="tool-name">{execution.tool}</span>
    <span className="tool-args">{JSON.stringify(execution.args)}</span>
  </div>
))}
```

#### 3.3 Add Cancel Stream Button

```tsx
// In message input area, show cancel button when streaming:
{aiChat.isStreaming && (
  <button
    className="cancel-stream-button"
    onClick={aiChat.cancelStream}
  >
    ⏹ Stop
  </button>
)}
```

---

### Phase 4: Advanced Context & Tools

#### 4.1 Add More CRM Tools

**File: `src/services/cohere-tools.ts`** (additions)

```typescript
// Tool: Search Contacts
export function search_contacts(query: string, limit = 10) {
  try {
    const contactsDir = path.join(VAULT, 'contacts');
    const files = fs.readdirSync(contactsDir);

    let contacts: any[] = [];
    const lowerQuery = query.toLowerCase();

    for (const file of files) {
      const filePath = path.join(contactsDir, file);
      const content = fs.readFileSync(filePath, 'utf8');
      const { data } = matter(content);

      // Search in name, email, title
      const searchText = `${data.name} ${data.email} ${data.title}`.toLowerCase();

      if (searchText.includes(lowerQuery)) {
        contacts.push({
          id: data.id,
          name: data.name,
          email: data.email,
          title: data.title,
          account_id: data.account_id
        });

        if (contacts.length >= limit) break;
      }
    }

    return JSON.stringify(contacts, null, 2);
  } catch (error: any) {
    return `Error: ${error.message}`;
  }
}

// Tool: Get Pipeline Summary
export function get_pipeline_summary(owner_id?: string) {
  try {
    const oppsDir = path.join(VAULT, 'opportunities');
    const files = fs.readdirSync(oppsDir);

    const summary: Record<string, { count: number; total_value: number }> = {};

    for (const file of files) {
      const filePath = path.join(oppsDir, file);
      const content = fs.readFileSync(filePath, 'utf8');
      const { data } = matter(content);

      if (owner_id && data.owner_id !== owner_id) continue;

      const stage = data.stage || 'Unknown';

      if (!summary[stage]) {
        summary[stage] = { count: 0, total_value: 0 };
      }

      summary[stage].count++;
      summary[stage].total_value += data.amount || 0;
    }

    return JSON.stringify(summary, null, 2);
  } catch (error: any) {
    return `Error: ${error.message}`;
  }
}

// Add to functionsMap
export const functionsMap: Record<string, Function> = {
  get_account,
  list_opportunities,
  get_recent_activity,
  search_contacts,
  get_pipeline_summary
};

// Add to TOOLS array (add schema definitions)
```

#### 4.2 Context-Aware Prompts by Channel Type

**File: `src/services/chat-formatter.ts`** (enhancement)

```typescript
export function buildSystemPrompt(
  channelType: 'channel' | 'object',
  entityInfo?: any,
  recentEvents?: any[]
): string {
  let prompt = `You are a helpful AI assistant integrated into a CRM system. You have access to account data, opportunities, activity logs, and contacts through function calls.

`;

  if (channelType === 'object' && entityInfo) {
    prompt += `## Current Context
You are in a conversation about: ${entityInfo.type} "${entityInfo.name}"
- ID: ${entityInfo.id}
- Type: ${entityInfo.type}
`;

    if (entityInfo.owner) {
      prompt += `- Owner: ${entityInfo.owner}\n`;
    }

    if (recentEvents && recentEvents.length > 0) {
      prompt += `\n## Recent Activity for this ${entityInfo.type}:\n`;
      recentEvents.slice(0, 5).forEach(event => {
        prompt += `- ${event.timestamp}: ${event.type} (${event.status})\n`;
      });
    }

    prompt += `
Use get_account('${entityInfo.id}') to fetch current details about this ${entityInfo.type}.
`;
  } else {
    prompt += `## Current Context
You are in a general channel. You can query any CRM data.
`;
  }

  prompt += `
## Available Tools
- get_account(account_id): Get account details
- list_opportunities(filters?): List opportunities with optional filters
- get_recent_activity(entity_id?, limit?): Get recent events
- search_contacts(query, limit?): Search contacts by name/email/title
- get_pipeline_summary(owner_id?): Get pipeline summary by stage

## Response Guidelines
- Be concise and helpful
- Use function calls to fetch real CRM data when needed
- Format responses in markdown for readability
- Always cite specific IDs when referencing entities
- Provide actionable insights when analyzing data
- If asked to perform actions (create/update/delete), explain you can only read data
`;

  return prompt;
}
```

---

## Testing Strategy

### Unit Tests

1. **Tool Functions**
   - Test each tool with valid inputs
   - Test error handling
   - Test edge cases (empty results, etc.)

2. **Context Formatting**
   - Test history formatting
   - Test system prompt generation
   - Test various entity types

### Integration Tests

1. **API Endpoint**
   - Test SSE streaming
   - Test tool execution flow
   - Test error handling

2. **Frontend Hook**
   - Test message sending
   - Test chunk accumulation
   - Test stream cancellation

### Manual Testing Scenarios

1. **Basic AI Query**
   - Send `@c hello`
   - Verify streaming response
   - Verify message saved to DB

2. **Context-Aware Query**
   - Open an account channel
   - Send `@c what's the latest activity?`
   - Verify it uses current account context

3. **Tool Use**
   - Send `@c show me all opportunities closing this month`
   - Verify tool execution indicator appears
   - Verify correct data returned

4. **Multi-turn Conversation**
   - Send `@c list accounts`
   - Then `@c tell me more about the first one`
   - Verify history is used for context

5. **Stream Cancellation**
   - Send long query
   - Click stop button mid-stream
   - Verify stream stops cleanly

---

## Performance Considerations

1. **History Limiting**: Only send last 50 messages to avoid token limits
2. **Tool Result Truncation**: Limit tool results to prevent massive context
3. **Caching**: Consider caching frequent queries (pipeline summary, etc.)
4. **Rate Limiting**: Add rate limit to prevent abuse
5. **Streaming Buffer**: Use chunked responses to minimize latency

---

## Security Considerations

1. **API Key**: Store in `.env`, never commit
2. **Input Validation**: Sanitize user inputs before sending to LLM
3. **Tool Authorization**: Ensure tools only access data user has permission for
4. **Rate Limiting**: Prevent abuse of AI endpoint
5. **Error Messages**: Don't expose sensitive info in error messages

---

## Future Enhancements

### Phase 5: Advanced Features

1. **Multi-modal Support**
   - Image analysis (upload screenshots of dashboards)
   - Document summarization (attach PDFs)

2. **Proactive Suggestions**
   - AI suggests next best actions
   - Weekly digest of insights

3. **Custom Tools**
   - User-defined functions via webhooks
   - Integration with external APIs

4. **Voice Input**
   - Speech-to-text for `@c` messages
   - Text-to-speech for AI responses

5. **Learning from Feedback**
   - 👍/👎 on AI responses
   - Fine-tune prompts based on feedback

6. **Personalization**
   - User-specific preferences
   - Role-based system prompts (AE vs CS)

---

## Implementation Checklist

### Backend
- [ ] Install Cohere SDK
- [ ] Create cohere service (`src/services/cohere.ts`)
- [ ] Define CRM tools (`src/services/cohere-tools.ts`)
- [ ] Create chat formatter (`src/services/chat-formatter.ts`)
- [ ] Add `/api/ai/chat` endpoint with SSE streaming
- [ ] Test tool execution
- [ ] Test streaming response

### Frontend
- [ ] Create `useAIChat` hook
- [ ] Update `sendMessage` to detect `@c` prefix
- [ ] Add streaming message state
- [ ] Render streaming messages with cursor
- [ ] Add markdown rendering
- [ ] Add tool execution indicators
- [ ] Add cancel stream button
- [ ] Style AI messages distinctly

### Integration
- [ ] Test end-to-end flow
- [ ] Test with different channel types
- [ ] Test tool execution
- [ ] Test error handling
- [ ] Test stream cancellation

### Polish
- [ ] Add loading states
- [ ] Add error messages
- [ ] Add success confirmations
- [ ] Performance optimization
- [ ] Documentation

---

## Estimated Timeline

- **Phase 1: Backend Foundation** - 1 day
  - Cohere setup, tools, endpoint

- **Phase 2: Frontend Integration** - 1 day
  - Hook, message detection, streaming UI

- **Phase 3: Enhanced Features** - 0.5 days
  - Markdown, tool indicators, cancel

- **Phase 4: Advanced Context** - 0.5 days
  - More tools, better prompts

- **Testing & Polish** - 0.5 days

**Total: ~3.5 days**

---

## Example Usage Scenarios

### Scenario 1: Quick Pipeline Check
```
User: @c what deals are closing this month?
AI: 🔧 Using list_opportunities...
AI: I found 5 opportunities closing this month:
    1. Acme Corp - Enterprise Deal ($50k) - Negotiation
    2. TechStart Inc - Annual License ($25k) - Proposal
    ...
    Total potential: $150k
```

### Scenario 2: Account Deep Dive
```
[In Acme Corp channel]
User: @c summarize recent activity
AI: 🔧 Using get_recent_activity...
    🔧 Using get_account...
AI: Here's what's been happening with Acme Corp:

    **Recent Updates:**
    - 3 hours ago: Meeting scheduled for demo
    - Yesterday: Quote sent ($50k annual)
    - 2 days ago: Contact added (Jane Doe, CTO)

    **Account Status:**
    - Stage: Negotiation
    - Owner: John Sales
    - Health: Good ✅
```

### Scenario 3: Contact Search
```
User: @c find contacts at tech companies
AI: 🔧 Using search_contacts...
AI: Found 12 contacts at tech companies:

    1. **Jane Doe** - CTO at TechStart Inc
       jane@techstart.com

    2. **Bob Smith** - VP Eng at CloudCo
       bob@cloudco.io
    ...
```

---

## Conclusion

This implementation will add powerful AI capabilities to the slack-app, allowing users to naturally query CRM data, get insights, and interact with the system using natural language. The streaming approach ensures a smooth UX, and the tool system allows the AI to access real CRM data dynamically.
