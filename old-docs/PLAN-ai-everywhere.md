# PLAN: AI Everywhere - Centralized AI Listener for #general

**Status:** Planning
**Date:** 2025-10-27
**Branch:** `ai` (new branch for this feature)
**Objective:** Enable AI to respond to `%co` commands from ANY source (comms-app, analytics-app, Discord) in #general channel

## Executive Summary

Currently, AI commands (`%co`, `%ask`, etc.) only work when sent from **comms-app** because the detection logic is client-side.

**Goal:** Move AI command detection to the **server-side** so that:
1. ✅ **comms-app** sends `%co what is this?` → AI responds
2. ✅ **analytics-app** sends `%co what is this?` → AI responds
3. ✅ **Discord** sends `%co what is this?` → AI responds

All AI responses are broadcast back to #general via WebSocket, visible to all clients.

---

## Current Architecture

### Message Flow Today

```
┌─────────────┐
│  comms-app  │ ──┐
└─────────────┘   │
                  ├──> POST /api/channels/ch_general/messages
┌─────────────┐   │          │
│analytics-app│ ──┘          │
└─────────────┘              │
                             ↓
                    ┌────────────────┐
                    │   API Server   │
                    │  (src/api.ts)  │
                    └────────────────┘
                             │
                ┌────────────┼────────────┐
                ↓            ↓            ↓
           Database     Markdown      Discord
          (channels.db) (*.md files) (webhook)
                             │
                             ↓
                      WebSocket Broadcast
                             │
                ┌────────────┼────────────┐
                ↓            ↓            ↓
           comms-app   analytics-app   (other clients)


┌─────────────┐
│   Discord   │ (incoming)
└─────────────┘
       │
       ↓
 Discord Bot Listener
 (src/services/discord.ts)
       │
       ↓
 POST to ch_general (internal)
       │
       ↓
 Same flow as above
```

### AI Command Detection Today (CLIENT-SIDE ONLY)

**In comms-app/src/App.tsx:**
```typescript
// Line 204-232: detectAICommand() helper
const aiCommand = detectAICommand(trimmedText)
if (aiCommand.isAI) {
  // Call AI API directly from comms-app
  await sendAIMessage(query, history, ...)
}
```

**Problem:**
- analytics-app sends `%co what is this?` → saved as regular message (no AI response)
- Discord sends `%co what is this?` → saved as regular message (no AI response)
- Only comms-app has AI detection logic

---

## Proposed Architecture: Server-Side AI Listener

### New Message Flow

```
┌─────────────┐
│  comms-app  │ ──┐
└─────────────┘   │
                  ├──> POST /api/channels/ch_general/messages
┌─────────────┐   │
│analytics-app│ ──┘
└─────────────┘

┌─────────────┐
│   Discord   │ ──> Discord Bot ──> Internal POST
└─────────────┘
                             │
                             ↓
                    ┌────────────────────┐
                    │    API Server      │
                    │  (src/api.ts)      │
                    │                    │
                    │  🆕 AI Listener:   │
                    │  if (%co) then     │
                    │    callAI()        │
                    └────────────────────┘
                             │
                ┌────────────┼────────────────┐
                ↓            ↓                ↓
           Save User     Call AI API    Broadcast User
            Message       (Cohere)        Message
                             │
                             ↓
                      ┌──────────────┐
                      │ AI Response  │
                      └──────────────┘
                             │
                ┌────────────┼────────────┐
                ↓            ↓            ↓
           Save AI      Forward to     Broadcast AI
           Message       Discord        Message
```

---

## Implementation Plan

### Phase 1: Extract AI Detection to Server

**File: `src/lib/ai-detector.ts`** (NEW)

Create a shared AI command detection module:

```typescript
export interface AICommand {
  isAI: boolean
  query: string
  isLegacy: boolean
  systemPrompt?: string
  command: 'co' | 'ask' | 'explain' | 'summarize' | null
}

export function detectAICommand(text: string): AICommand {
  const trimmed = text.toLowerCase()

  // New AI command prefixes
  const aiCommands = [
    { prefix: '%co ', command: 'co', systemPrompt: undefined },
    { prefix: '%ask ', command: 'ask', systemPrompt: undefined },
    { prefix: '%explain ', command: 'explain', systemPrompt: 'Provide a clear, detailed explanation of:' },
    { prefix: '%summarize ', command: 'summarize', systemPrompt: 'Provide a concise summary of:' },
  ]

  for (const cmd of aiCommands) {
    if (trimmed.startsWith(cmd.prefix)) {
      const query = text.slice(cmd.prefix.length).trim()
      return {
        isAI: true,
        query,
        isLegacy: false,
        systemPrompt: cmd.systemPrompt,
        command: cmd.command as any
      }
    }
  }

  // Legacy @c support (deprecated)
  if (trimmed.startsWith('@c ')) {
    const query = text.slice(3).trim()
    return { isAI: true, query, isLegacy: true, systemPrompt: undefined, command: 'co' }
  }

  return { isAI: false, query: '', isLegacy: false, command: null }
}
```

**Benefits:**
- ✅ Single source of truth for AI command detection
- ✅ Can be used by both client and server
- ✅ Easy to add new commands later

---

### Phase 2: Add AI Listener to API Server

**File: `src/api.ts`**

**Location:** Inside `POST /api/channels/:id/messages` handler (after line 2172)

```typescript
app.post("/api/channels/:id/messages", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { text, author = 'user', author_name = 'User', timing, tokens } = req.body;

    // ... existing validation ...

    // Insert user message into database (existing code)
    channelsDb.prepare(`
      INSERT INTO messages ...
    `).run(...);

    const message: any = { ... };

    // Log to markdown (existing code)
    await logChannelMessageToMarkdown(...);

    // 🆕 AI LISTENER: Check if this is an AI command
    const aiCommand = detectAICommand(trimmedText);

    if (aiCommand.isAI && channel.name === 'general') {
      console.log(`[AI Listener] Detected %${aiCommand.command} command in #general`);

      // Launch AI request asynchronously (don't block the response)
      handleAICommand(aiCommand, channel.id, channel.name, author_name).catch(err => {
        console.error('[AI Listener] Error handling AI command:', err);
      });
    }

    // Broadcast user message via WebSocket (existing code)
    broadcast({ ... });

    // Send to Discord (existing code)
    if (channel.name === 'general' && discordService.isEnabled()) {
      // ... existing Discord forwarding ...
    }

    res.status(201).json({ message, ... });
  } catch (error) {
    // ... existing error handling ...
  }
});
```

---

### Phase 3: Implement AI Command Handler

**File: `src/lib/ai-handler.ts`** (NEW)

```typescript
import { ulid } from 'ulidx';
import { cohere } from './cohere-client.js'; // Existing Cohere client
import { detectAICommand, AICommand } from './ai-detector.js';
import { initializeDatabase } from '../db/channels.js';
import { logChannelMessageToMarkdown } from '../services/channel-logger.js';
import { broadcast } from '../api.js'; // WebSocket broadcast function
import { discordService } from '../services/discord.js';

const channelsDb = initializeDatabase();

export interface AIHandlerOptions {
  channelId: string
  channelName: string
  userMessageAuthor: string
  includeHistory?: boolean
  historyLimit?: number
}

/**
 * Handle AI command detected in a channel message
 */
export async function handleAICommand(
  aiCommand: AICommand,
  channelId: string,
  channelName: string,
  userMessageAuthor: string
): Promise<void> {
  if (!aiCommand.query) {
    console.warn('[AI Handler] Empty query, skipping');
    return;
  }

  try {
    // Step 1: Fetch channel history for context
    const messages = channelsDb.prepare(`
      SELECT id, author, author_name, text, timestamp
      FROM messages
      WHERE channel_id = ?
      ORDER BY timestamp DESC
      LIMIT ?
    `).all(channelId, 20) as any[];

    // Reverse to chronological order
    messages.reverse();

    // Step 2: Build context for AI
    const history = messages.map(msg => ({
      id: msg.id,
      text: msg.text,
      author_name: msg.author_name,
      timestamp: msg.timestamp,
      type: msg.author === 'ai' ? 'ai' as const : 'user' as const
    }));

    // Step 3: Construct final query with system prompt if applicable
    const finalQuery = aiCommand.systemPrompt
      ? `${aiCommand.systemPrompt} ${aiCommand.query}`
      : aiCommand.query;

    // Step 4: Call Cohere API (streaming)
    console.log(`[AI Handler] Calling Cohere for: "${finalQuery}"`);

    let fullResponse = '';
    let tokenUsage: { input: number; output: number } | undefined;

    // Use existing Cohere streaming logic from src/api.ts:/api/ai/chat
    const stream = await cohere.chatStream({
      model: 'command-r-plus',
      message: finalQuery,
      chatHistory: history.slice(-10).map(msg => ({ // Last 10 messages
        role: msg.type === 'ai' ? 'CHATBOT' : 'USER',
        message: msg.text
      })),
    });

    for await (const chunk of stream) {
      if (chunk.eventType === 'text-generation') {
        fullResponse += chunk.text;
      } else if (chunk.eventType === 'stream-end') {
        tokenUsage = {
          input: chunk.response?.meta?.tokens?.inputTokens || 0,
          output: chunk.response?.meta?.tokens?.outputTokens || 0
        };
      }
    }

    console.log(`[AI Handler] AI response complete (${tokenUsage?.input || 0} in, ${tokenUsage?.output || 0} out)`);

    // Step 5: Save AI response to database
    const aiMessageId = `msg_${ulid()}`;
    const timestamp = new Date().toISOString();

    channelsDb.prepare(`
      INSERT INTO messages (id, channel_id, author, author_name, text, timestamp, tokens_input, tokens_output)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      aiMessageId,
      channelId,
      'ai',
      'Cohere AI',
      fullResponse,
      timestamp,
      tokenUsage?.input || null,
      tokenUsage?.output || null
    );

    const aiMessage: any = {
      id: aiMessageId,
      channel_id: channelId,
      author: 'ai',
      author_name: 'Cohere AI',
      text: fullResponse,
      timestamp,
      tokens: tokenUsage
    };

    // Step 6: Log to markdown file
    await logChannelMessageToMarkdown(channelId, channelName, aiMessage);

    // Step 7: Broadcast AI response via WebSocket
    broadcast({
      type: 'channel_message',
      channel_id: channelId,
      message: aiMessage
    });

    // Step 8: Forward AI response to Discord (if this is #general)
    if (channelName === 'general' && discordService.isEnabled()) {
      const discordMessage = discordService.formatMessage('Cohere AI', fullResponse);
      discordService.sendMessage(discordMessage, aiMessageId).then(result => {
        if (result.success && result.discordMessageId) {
          console.log(`[AI Handler] Forwarded AI response to Discord: ${result.discordMessageId}`);
        }
      }).catch(err => {
        console.error('[AI Handler] Error sending AI response to Discord:', err);
      });
    }

    console.log(`[AI Handler] ✅ AI response saved and broadcast for channel ${channelId}`);
  } catch (error) {
    console.error('[AI Handler] Error processing AI command:', error);

    // Optionally: Send error message to channel
    const errorMessageId = `msg_${ulid()}`;
    const errorText = 'Sorry, I encountered an error processing your request.';
    const timestamp = new Date().toISOString();

    channelsDb.prepare(`
      INSERT INTO messages (id, channel_id, author, author_name, text, timestamp, tokens_input, tokens_output)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(errorMessageId, channelId, 'ai', 'Cohere AI', errorText, timestamp, null, null);

    broadcast({
      type: 'channel_message',
      channel_id: channelId,
      message: {
        id: errorMessageId,
        channel_id: channelId,
        author: 'ai',
        author_name: 'Cohere AI',
        text: errorText,
        timestamp
      }
    });
  }
}
```

---

### Phase 4: Update Clients (Remove Client-Side AI Logic)

#### comms-app Changes

**File: `comms-app/src/App.tsx`**

**Option A: Keep client-side AI for direct chat features (RECOMMENDED)**
- Keep AI detection for `@Cohere` DM channel (special case)
- Remove AI detection for regular channels (rely on server)
- Simplifies code, reduces duplication

**Option B: Remove all client-side AI**
- Make `@Cohere` DM channel just another regular channel
- All AI goes through server
- Most consistent, but loses some client-side features (like streaming preview)

**Recommended: Option A**

```typescript
// In handleSubmit(), channel mode section (line ~1419)

// ❌ REMOVE THIS ENTIRE BLOCK:
/*
const aiCommand = detectAICommand(trimmedText)
if (aiCommand.isAI) {
  // ... client-side AI handling ...
}
*/

// ✅ KEEP ONLY:
// Regular message - send to server
setSending(true)
try {
  await fetch(`http://localhost:9600/api/channels/${selectedChannel}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: trimmedText,
      author: 'user',
      author_name: getUserName()
    })
  })

  // Server will handle AI detection and response
  if (messageInputRef.current) messageInputRef.current.value = ''
} finally {
  setSending(false)
}
```

**For `@Cohere` DM channel:** Keep existing AI logic (special case for persistent chat sessions)

#### analytics-app Changes

**File: `analytics-app/src/components/ChatPanel.tsx`**

**No changes needed!**

Analytics-app already just sends messages to the API. The server-side AI listener will automatically pick up `%co` commands.

#### Discord Changes

**File: `src/services/discord.ts`**

**No changes needed!**

Discord messages already flow through the same API endpoint. The server-side AI listener will automatically pick up `%co` commands from Discord.

---

## Edge Cases & Considerations

### 1. **Infinite Loop Prevention**

**Problem:** AI response contains `%co` → triggers another AI call → infinite loop

**Solutions:**

**Option A: Ignore AI messages in AI detection** (RECOMMENDED)
```typescript
// In POST /api/channels/:id/messages
const aiCommand = detectAICommand(trimmedText);

// Only process AI commands from human users (not from AI itself)
if (aiCommand.isAI && author !== 'ai' && channel.name === 'general') {
  handleAICommand(...);
}
```

**Option B: Strip AI command prefixes from AI responses**
```typescript
// In handleAICommand(), before saving AI response
const sanitizedResponse = fullResponse.replace(/%(co|ask|explain|summarize)\s+/gi, '');
```

**Recommendation:** Use Option A (simpler, more robust)

---

### 2. **Rate Limiting**

**Problem:** Users spam `%co` commands → excessive API costs

**Solution:** Add rate limiting per user/channel

```typescript
// In src/lib/ai-handler.ts
const AI_RATE_LIMIT = 10; // Max 10 AI calls per minute per channel
const rateLimitMap = new Map<string, number[]>(); // channelId -> timestamps

function checkAIRateLimit(channelId: string): boolean {
  const now = Date.now();
  const timestamps = rateLimitMap.get(channelId) || [];

  // Remove timestamps older than 1 minute
  const recent = timestamps.filter(ts => now - ts < 60000);

  if (recent.length >= AI_RATE_LIMIT) {
    console.warn(`[AI Handler] Rate limit exceeded for channel ${channelId}`);
    return false;
  }

  recent.push(now);
  rateLimitMap.set(channelId, recent);
  return true;
}

// Use in handleAICommand():
if (!checkAIRateLimit(channelId)) {
  throw new Error('Rate limit exceeded. Please wait before making another AI request.');
}
```

---

### 3. **Discord Message Loop**

**Problem:**
1. User sends `%co what is this?` in Discord
2. Message forwarded to #general
3. AI responds
4. AI response forwarded back to Discord
5. Discord bot sees AI response, forwards it again → loop

**Current Protection:**
- Discord service has 7-layer loop prevention (src/services/discord.ts:166-262)
- Layer 1: Emergency stop
- Layer 2: Rate limiting
- Layer 3: Database forward check
- Layer 4: Content hash check
- Layer 5: Memory cache
- Layer 6: Empty content check
- Layer 7: Bot username filter

**Additional Safety:**
```typescript
// In src/api.ts, POST /api/channels/:id/messages
// When forwarding to Discord (line 2204)

if (channel.name === 'general' && discordService.isEnabled()) {
  // ✅ ALREADY SAFE: discordService.sendMessage() runs safety checks
  // Don't forward AI messages that originated from Discord
  if (author !== 'discord') {
    const discordMessage = discordService.formatMessage(author_name, trimmedText);
    discordService.sendMessage(discordMessage, message_id);
  }
}
```

**Verdict:** Existing loop prevention is robust. No additional changes needed.

---

### 4. **Context Handling**

**Problem:** Different channels have different context needs

**Solution:** Pass channel-specific context to AI

```typescript
// In handleAICommand()
if (channelName === 'general') {
  // General channel: include recent chat history
  const history = getRecentMessages(channelId, 20);
  context = buildContextFromHistory(history);
}

else if (channelName.startsWith('dm_')) {
  // DM channel: include persistent conversation history
  const history = getAllDMMessages(channelId);
  context = buildContextFromHistory(history);
}

else {
  // Other channels: minimal context
  context = buildContextFromHistory([]);
}
```

**For Phase 1:** Focus on #general only, expand later

---

### 5. **Streaming vs Batch Response**

**Current State:**
- comms-app: Supports streaming AI responses (chunks arrive progressively)
- analytics-app: No streaming support (just displays final message)
- Discord: No streaming (webhook sends complete message)

**Options:**

**Option A: Server-side streaming with WebSocket** (IDEAL)
```typescript
// Send chunks via WebSocket as they arrive
for await (const chunk of stream) {
  if (chunk.eventType === 'text-generation') {
    broadcast({
      type: 'ai_chunk',
      channel_id: channelId,
      message_id: aiMessageId,
      chunk: chunk.text
    });
  }
}

// Send final message when complete
broadcast({
  type: 'channel_message',
  channel_id: channelId,
  message: aiMessage
});
```

**Clients update:**
```typescript
// In comms-app/analytics-app WebSocket handler
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);

  if (data.type === 'ai_chunk') {
    // Append chunk to streaming message UI
    updateStreamingMessage(data.message_id, data.chunk);
  }

  if (data.type === 'channel_message' && data.message.author === 'ai') {
    // Replace streaming message with final message
    replaceStreamingMessage(data.message);
  }
}
```

**Option B: Batch-only (SIMPLER for Phase 1)**
- Wait for complete AI response
- Send single WebSocket message with full response
- No streaming UI updates

**Recommendation for Phase 1:** Option B (batch-only)
**Recommendation for Phase 2:** Add Option A (streaming)

---

### 6. **AI Command Visibility**

**Question:** Should AI command messages (`%co what is this?`) be visible in chat?

**Options:**

**Option A: Show user's AI command** (RECOMMENDED)
```
User: %co what is the weather?
AI: The current weather is...
```

**Pros:**
- ✅ Transparency (everyone sees what was asked)
- ✅ Context for AI response
- ✅ Consistent with current comms-app behavior

**Cons:**
- ⚠️ Clutters chat with command syntax

**Option B: Hide AI command, show intent**
```
User asked AI: "what is the weather?"
AI: The current weather is...
```

**Pros:**
- ✅ Cleaner chat
- ✅ Hides command syntax from non-technical users

**Cons:**
- ⚠️ Requires message transformation
- ⚠️ Less transparent

**Option C: Hide AI command completely**
```
AI: The current weather is...
```

**Pros:**
- ✅ Very clean

**Cons:**
- ⚠️ No context for AI response
- ⚠️ Confusing for other users

**Recommendation:** Option A (show user's AI command as-is)

---

### 7. **Error Handling**

**Scenarios:**

1. **Cohere API is down**
   - Log error
   - Send error message to channel: "Sorry, AI is temporarily unavailable."

2. **Rate limit exceeded**
   - Don't trigger AI
   - Send message: "AI rate limit exceeded. Please wait 60 seconds."

3. **Empty AI response**
   - Don't save empty message
   - Send message: "AI returned an empty response. Please try again."

4. **Invalid channel**
   - Skip AI handling
   - Log warning

**Implementation:**
```typescript
// In handleAICommand()
try {
  // ... AI logic ...
} catch (error) {
  const errorMap = {
    'rate_limit': 'AI rate limit exceeded. Please wait before trying again.',
    'api_error': 'AI service is temporarily unavailable. Please try again later.',
    'empty_response': 'AI returned an empty response. Please rephrase your question.',
    'default': 'Sorry, I encountered an error processing your request.'
  };

  const errorMessage = errorMap[error.code] || errorMap.default;

  // Send error to channel
  saveAndBroadcastMessage(channelId, 'ai', 'Cohere AI', errorMessage);
}
```

---

## Testing Strategy

### Unit Tests

**File: `tests/unit/ai-detector.test.ts`** (NEW)

```typescript
import { describe, it, expect } from 'vitest';
import { detectAICommand } from '../src/lib/ai-detector';

describe('AI Command Detection', () => {
  it('should detect %co command', () => {
    const result = detectAICommand('%co what is this?');
    expect(result.isAI).toBe(true);
    expect(result.query).toBe('what is this?');
    expect(result.command).toBe('co');
  });

  it('should detect %ask command', () => {
    const result = detectAICommand('%ask summarize this');
    expect(result.isAI).toBe(true);
    expect(result.command).toBe('ask');
  });

  it('should detect %explain with system prompt', () => {
    const result = detectAICommand('%explain recursion');
    expect(result.isAI).toBe(true);
    expect(result.systemPrompt).toContain('explanation');
  });

  it('should handle legacy @c', () => {
    const result = detectAICommand('@c test');
    expect(result.isAI).toBe(true);
    expect(result.isLegacy).toBe(true);
  });

  it('should not detect regular messages', () => {
    const result = detectAICommand('hello world');
    expect(result.isAI).toBe(false);
  });

  it('should be case-insensitive', () => {
    const result = detectAICommand('%CO TEST');
    expect(result.isAI).toBe(true);
  });
});
```

### Integration Tests

**File: `tests/integration/ai-everywhere.test.ts`** (NEW)

```typescript
import { describe, it, expect, beforeAll, afterAll } from 'vitest';

describe('AI Everywhere Integration', () => {
  let apiUrl = 'http://localhost:9600';

  it('should respond to %co from comms-app', async () => {
    // Send message with %co
    const response = await fetch(`${apiUrl}/api/channels/ch_general/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: '%co what is 2+2?',
        author: 'user',
        author_name: 'Test User'
      })
    });

    expect(response.ok).toBe(true);

    // Wait for AI response (polling)
    await new Promise(resolve => setTimeout(resolve, 5000));

    // Fetch messages
    const messagesResponse = await fetch(`${apiUrl}/api/channels/ch_general/messages?limit=5`);
    const data = await messagesResponse.json();

    // Find AI response
    const aiMessage = data.messages.find(m => m.author === 'ai');
    expect(aiMessage).toBeDefined();
    expect(aiMessage.text).toContain('4'); // Should mention the answer
  });

  it('should respond to %co from analytics-app', async () => {
    // Same test as above, different author_name
    // ...
  });

  it('should NOT respond to messages without %co', async () => {
    const countBefore = await getMessageCount('ch_general');

    await fetch(`${apiUrl}/api/channels/ch_general/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: 'hello world',
        author: 'user',
        author_name: 'Test User'
      })
    });

    await new Promise(resolve => setTimeout(resolve, 2000));

    const countAfter = await getMessageCount('ch_general');

    // Should only have +1 message (user's message, no AI response)
    expect(countAfter - countBefore).toBe(1);
  });

  it('should NOT respond to AI messages with %co (loop prevention)', async () => {
    // Simulate AI message with %co prefix
    // ...
  });
});
```

---

## Implementation Checklist

### Phase 1: Backend Infrastructure

- [ ] Create `src/lib/ai-detector.ts` with `detectAICommand()`
- [ ] Create `src/lib/ai-handler.ts` with `handleAICommand()`
- [ ] Add AI listener to `POST /api/channels/:id/messages` in `src/api.ts`
- [ ] Add loop prevention (ignore `author === 'ai'`)
- [ ] Add rate limiting per channel
- [ ] Write unit tests for `ai-detector.ts`
- [ ] Write unit tests for `ai-handler.ts`

### Phase 2: Integration & Testing

- [ ] Test AI responses from comms-app
- [ ] Test AI responses from analytics-app
- [ ] Test AI responses from Discord
- [ ] Test rate limiting
- [ ] Test error handling (API down, empty response, etc.)
- [ ] Test loop prevention (AI message with %co)
- [ ] Write integration tests

### Phase 3: Client Updates

- [ ] Update comms-app to rely on server-side AI (keep `@Cohere` DM special case)
- [ ] Verify analytics-app works without changes
- [ ] Verify Discord works without changes
- [ ] Update documentation

### Phase 4: Documentation & Rollout

- [ ] Update `CLAUDE.md` with centralized AI listener architecture
- [ ] Update `comms-app/CLAUDE.md` with server-side AI notes
- [ ] Create migration guide for users
- [ ] Deploy to production
- [ ] Monitor for loops/errors

---

## Success Criteria

✅ **User in comms-app** sends `%co what is this?` → AI responds
✅ **User in analytics-app** sends `%co what is this?` → AI responds
✅ **User in Discord** sends `%co what is this?` → AI responds (and response appears in Discord)
✅ **AI response** appears in all connected clients via WebSocket
✅ **No infinite loops** (AI messages with %co ignored)
✅ **Rate limiting** works (max 10 AI calls/min per channel)
✅ **Error handling** works (API down, empty response, etc.)

---

## Future Enhancements

### Phase 2: Streaming Support

Add WebSocket streaming for real-time AI chunk delivery:

```typescript
broadcast({
  type: 'ai_chunk',
  channel_id: channelId,
  message_id: aiMessageId,
  chunk: chunkText
});
```

### Phase 3: Multi-Channel Support

Expand beyond #general to support AI in any channel:

```typescript
// In POST /api/channels/:id/messages
if (aiCommand.isAI) { // Remove channel.name === 'general' restriction
  handleAICommand(...);
}
```

### Phase 4: Per-Channel AI Configuration

Allow channels to configure AI behavior:

```sql
ALTER TABLE channels ADD COLUMN ai_enabled BOOLEAN DEFAULT false;
ALTER TABLE channels ADD COLUMN ai_model VARCHAR(50) DEFAULT 'command-r-plus';
ALTER TABLE channels ADD COLUMN ai_system_prompt TEXT;
```

### Phase 5: AI Command History

Track AI command usage for analytics:

```sql
CREATE TABLE ai_command_log (
  id TEXT PRIMARY KEY,
  channel_id TEXT NOT NULL,
  user_id TEXT,
  command TEXT,
  query TEXT,
  response_id TEXT,
  tokens_input INTEGER,
  tokens_output INTEGER,
  latency_ms INTEGER,
  timestamp TEXT NOT NULL
);
```

---

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| **Infinite loops** | High | Ignore `author === 'ai'` in AI detection |
| **Excessive API costs** | High | Rate limiting (10/min per channel) |
| **Discord message loops** | Medium | Existing 7-layer loop prevention |
| **Cohere API downtime** | Medium | Error handling + user notification |
| **Context overflow** | Low | Limit history to last 20 messages |
| **Concurrent AI calls** | Low | Queue-based processing (future) |

---

## Timeline Estimate

| Phase | Task | Estimate |
|-------|------|----------|
| **Phase 1** | Backend infrastructure | 3-4 hours |
| **Phase 2** | Integration & testing | 2-3 hours |
| **Phase 3** | Client updates | 1-2 hours |
| **Phase 4** | Documentation | 1 hour |
| **Total** | | **7-10 hours** |

---

## Next Steps

1. ✅ Review this plan document
2. ⬜ Get approval for architecture approach
3. ⬜ Create `src/lib/ai-detector.ts`
4. ⬜ Create `src/lib/ai-handler.ts`
5. ⬜ Integrate into `src/api.ts`
6. ⬜ Test with all three sources
7. ⬜ Deploy and monitor

---

## Open Questions

1. **Should we support AI in channels other than #general?**
   - Recommendation: Start with #general only, expand later

2. **Should we add AI streaming support in Phase 1?**
   - Recommendation: No, add in Phase 2 (keep Phase 1 simple)

3. **Should we track AI command usage in database?**
   - Recommendation: Yes, but in Phase 5 (future enhancement)

4. **Should we support multiple AI providers (GPT, Claude, etc.)?**
   - Recommendation: Future enhancement, start with Cohere only

---

## References

- **Current AI implementation:** `comms-app/src/App.tsx:204-232`
- **Cohere API client:** `src/api.ts:/api/ai/chat` (line ~TBD)
- **Discord service:** `src/services/discord.ts`
- **Analytics chat panel:** `analytics-app/src/components/ChatPanel.tsx`
- **Prefix migration plan:** `docs/IMPLEMENTATION-ai-prefix-migration.md`
- **Prefix research:** `docs/RESEARCH-prefix-characters.md`
