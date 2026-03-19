# PLAN: AI Streaming Implementation

**Status:** Ready to Implement
**Date:** 2025-10-31
**Based on:** `docs/RESEARCH-ai-streaming.md`
**Objective:** Add Cohere AI streaming to sales4ce with per-character latency tracking

## Overview

Implement `.co` command that streams AI responses character-by-character to all connected clients, with full latency measurement using our existing RTL-based E2E system.

## Implementation Phases

### Phase 1: Server Setup (15 min)

#### 1.1 Install Dependencies

```bash
cd server
npm install cohere-ai
```

#### 1.2 Environment Configuration

**File:** `server/.env`
```bash
# Add this line
COHERE_API_KEY=your-api-key-here
```

**File:** `server/.env.example` (create if doesn't exist)
```bash
COHERE_API_KEY=your-cohere-api-key
```

#### 1.3 Verify Installation

```bash
npm list cohere-ai
# Should show: cohere-ai@7.14.0 or similar
```

### Phase 2: Server-Side AI Integration (45 min)

#### 2.1 Import Cohere Client

**File:** `server/src/server/websocket-server.ts`

Add imports at top:
```typescript
import { CohereClient } from 'cohere-ai';
import type { TypingMessage } from '../types/message.js';
```

Add Cohere client initialization in class:
```typescript
export class Sales4Server {
  private wss: WebSocketServer;
  private clients: Map<WebSocket, Client> = new Map();
  private logger: LatencyLogger;
  private clientIdCounter = 0;
  private cohere: CohereClient;  // ADD THIS
  private messageHistory: ChatMessage[] = [];  // ADD THIS - track recent messages

  constructor(port: number = 3000, logDir?: string) {
    this.wss = new WebSocketServer({port});
    this.logger = new LatencyLogger(logDir);

    // ADD THIS - Initialize Cohere
    const apiKey = process.env.COHERE_API_KEY;
    if (!apiKey) {
      console.warn('[AI] COHERE_API_KEY not set - AI features disabled');
    }
    this.cohere = new CohereClient({
      token: apiKey || 'dummy-key'
    });

    console.log(`[Server] Starting WebSocket server on ws://localhost:${port}`);
    // ... rest of constructor
  }
```

#### 2.2 Track Message History

Update `handleChatMessage` to store messages:

```typescript
private handleChatMessage(sender: Client, message: ChatMessage): void {
  const serverRecvTime = LatencyLogger.getTimestamp();

  // Check for .co prefix BEFORE logging/broadcasting
  if (message.content.trim().startsWith('.co ')) {
    this.handleAICommand(sender, message);
    return;
  }

  // Store in history (for AI context)
  this.messageHistory.push({
    ...message,
    serverRecvTime
  });

  // Keep only last 50 messages
  if (this.messageHistory.length > 50) {
    this.messageHistory.shift();
  }

  // Log send event
  this.logger.log({
    timestamp: message.timestamp,
    eventType: 'send',
    clientId: sender.id,
    messageId: message.id,
    latencyUs: 0,
    messageContent: message.content,
    metadata: {},
  });

  // ... rest of existing broadcast logic
}
```

#### 2.3 Implement AI Command Handler

Add new method to `Sales4Server` class:

```typescript
/**
 * Handle .co AI command
 */
private async handleAICommand(sender: Client, message: ChatMessage): Promise<void> {
  if (!process.env.COHERE_API_KEY) {
    // Send error message
    const errorMsg: ChatMessage = {
      id: uuidv4(),
      type: 'chat',
      clientId: 'ai-cohere',
      content: 'Error: Cohere API key not configured',
      timestamp: LatencyLogger.getTimestamp(),
      serverRecvTime: LatencyLogger.getTimestamp(),
      serverBroadcastTime: LatencyLogger.getTimestamp()
    };

    for (const [ws] of this.clients.entries()) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(errorMsg));
      }
    }
    return;
  }

  const query = message.content.slice(4).trim(); // Remove ".co "

  if (!query) {
    // Send error for empty query
    const errorMsg: ChatMessage = {
      id: uuidv4(),
      type: 'chat',
      clientId: 'ai-cohere',
      content: 'Please provide a message after .co',
      timestamp: LatencyLogger.getTimestamp(),
      serverRecvTime: LatencyLogger.getTimestamp(),
      serverBroadcastTime: LatencyLogger.getTimestamp()
    };

    for (const [ws] of this.clients.entries()) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(errorMsg));
      }
    }
    return;
  }

  console.log(`[AI] Processing query from ${sender.id}: "${query}"`);

  // Build context from recent messages
  const history = this.buildChatHistory();
  const systemPrompt = this.buildSystemPrompt();

  try {
    const requestTime = LatencyLogger.getTimestamp();

    // Stream from Cohere
    const stream = await this.cohere.chatStream({
      model: 'command-r-plus-08-2024',
      messages: [
        {
          role: 'user',
          content: `${systemPrompt}\n\n${history}\n\nUser: ${query}`
        }
      ]
    });

    let accumulatedContent = '';
    let firstChunkTime: string | null = null;
    const messageId = uuidv4();

    for await (const chunk of stream) {
      if (chunk.type === 'content-delta') {
        const textChunk = chunk.delta?.message?.content?.text || '';

        if (textChunk) {
          if (!firstChunkTime) {
            firstChunkTime = LatencyLogger.getTimestamp();
            const cohereLatencyUs = this.calculateLatencyUs(requestTime, firstChunkTime);
            console.log(`[AI] First chunk received in ${(cohereLatencyUs / 1000).toFixed(2)}ms`);
          }

          accumulatedContent += textChunk;

          // Broadcast as typing message to all clients
          const serverRecvTime = LatencyLogger.getTimestamp();

          for (const [ws, client] of this.clients.entries()) {
            if (ws.readyState === WebSocket.OPEN) {
              const serverBroadcastTime = LatencyLogger.getTimestamp();

              const typingMessage: TypingMessage = {
                id: messageId,
                type: 'typing',
                clientId: 'ai-cohere',
                content: accumulatedContent,
                timestamp: LatencyLogger.getTimestamp(),
                serverRecvTime,
                serverBroadcastTime
              };

              ws.send(JSON.stringify(typingMessage));
            }
          }
        }
      } else if (chunk.type === 'message-end') {
        // Extract token usage
        const usage = chunk.delta?.usage;
        const tokens = usage?.tokens || usage?.billedUnits;

        if (tokens) {
          console.log(`[AI] Tokens - Input: ${tokens.inputTokens || 0}, Output: ${tokens.outputTokens || 0}`);
        }

        // Send final message to all clients
        const finalTime = LatencyLogger.getTimestamp();

        for (const [ws, client] of this.clients.entries()) {
          if (ws.readyState === WebSocket.OPEN) {
            const serverBroadcastTime = LatencyLogger.getTimestamp();

            const finalMessage: ChatMessage = {
              id: messageId,
              type: 'chat',
              clientId: 'ai-cohere',
              content: accumulatedContent,
              timestamp: finalTime,
              serverRecvTime: finalTime,
              serverBroadcastTime
            };

            ws.send(JSON.stringify(finalMessage));
          }
        }

        // Add AI response to history
        this.messageHistory.push({
          id: messageId,
          type: 'chat',
          clientId: 'ai-cohere',
          content: accumulatedContent,
          timestamp: finalTime
        });
      }
    }

    console.log(`[AI] Stream completed - ${accumulatedContent.length} characters`);
  } catch (error: any) {
    console.error('[AI] Cohere stream error:', error);

    // Send error message to all clients
    const errorMsg: ChatMessage = {
      id: uuidv4(),
      type: 'chat',
      clientId: 'ai-cohere',
      content: `AI Error: ${error.message || 'Unknown error'}`,
      timestamp: LatencyLogger.getTimestamp(),
      serverRecvTime: LatencyLogger.getTimestamp(),
      serverBroadcastTime: LatencyLogger.getTimestamp()
    };

    for (const [ws] of this.clients.entries()) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(errorMsg));
      }
    }
  }
}

/**
 * Build chat history for AI context (limit to ~2k tokens)
 */
private buildChatHistory(): string {
  const MAX_TOKENS = 2000;
  const CHARS_PER_TOKEN = 4; // Rough estimate
  const maxChars = MAX_TOKENS * CHARS_PER_TOKEN;

  let totalChars = 0;
  const messages: string[] = [];

  // Take from most recent backwards
  for (let i = this.messageHistory.length - 1; i >= 0; i--) {
    const msg = this.messageHistory[i];
    const msgText = `${msg.clientId}: ${msg.content}`;
    const msgChars = msgText.length;

    if (totalChars + msgChars > maxChars) {
      break;
    }

    messages.unshift(msgText);
    totalChars += msgChars;
  }

  return messages.join('\n');
}

/**
 * Build system prompt for AI
 */
private buildSystemPrompt(): string {
  return `You are a helpful AI assistant in a real-time chat application called sales4ce.
This is a latency testing framework where we measure microsecond-level message delivery times.
Be concise, friendly, and helpful. Keep responses focused and under 200 words unless asked for more detail.`;
}

/**
 * Calculate latency in microseconds between two timestamps
 */
private calculateLatencyUs(startTime: string, endTime: string): number {
  const start = this.parseTimestamp(startTime);
  const end = this.parseTimestamp(endTime);
  return Math.round((end - start) * 1_000_000);
}
```

#### 2.4 Update TypeScript Config

Make sure `esModuleInterop` is enabled in `server/tsconfig.json`:

```json
{
  "compilerOptions": {
    "esModuleInterop": true,
    // ... other options
  }
}
```

### Phase 3: Client-Side Display (30 min)

#### 3.1 Update MessageList Styling

**File:** `comms-app/src/components/MessageList.tsx`

Update the message rendering to handle AI messages:

```typescript
export function MessageList({ messages, currentClientId }: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="message-list">
        <div className="empty-state">
          <div className="empty-icon">#</div>
          <h3>Welcome to #general</h3>
          <p>This is the beginning of the #general channel.</p>
          <p className="ai-hint">Type <code>.co your message</code> to chat with AI</p>
        </div>
      </div>
    );
  }

  return (
    <div className="message-list">
      {messages.map((message) => {
        const isSelf = message.clientId === currentClientId;
        const isAI = message.clientId === 'ai-cohere';  // ADD THIS
        const latencyUs = message.e2eLatencyUs;
        const isClockSkew = latencyUs !== undefined && latencyUs < 0;
        const latencyMs = latencyUs ? (Math.abs(latencyUs) / 1000).toFixed(2) : null;

        // RTL-based E2E (accurate, no clock skew)
        const rtlBasedE2EMs = message.rtlBasedE2EUs
          ? (message.rtlBasedE2EUs / 1000).toFixed(2)
          : null;

        // Server processing time (accurate, no clock skew issues)
        const serverProcessingMs = message.serverProcessingUs
          ? (message.serverProcessingUs / 1000).toFixed(2)
          : null;

        // Network latency (combined upload + download)
        const networkLatencyMs = message.networkLatencyUs
          ? (Math.abs(message.networkLatencyUs) / 1000).toFixed(2)
          : null;

        return (
          <div key={message.id} className={`message ${isSelf ? 'self' : ''} ${message.isDraft ? 'draft' : ''} ${isAI ? 'ai-message' : ''}`}>
            <div className="message-avatar">
              {isAI ? '🤖' : message.clientId.charAt(message.clientId.length - 1).toUpperCase()}
            </div>
            <div className="message-content-wrapper">
              <div className="message-header">
                <span className="message-author">
                  {isAI ? 'Cohere AI' : message.clientId}
                  {isSelf && <span className="you-badge">You</span>}
                  {message.isDraft && !isAI && <span className="draft-badge">typing...</span>}
                  {message.isDraft && isAI && <span className="ai-badge">generating...</span>}
                </span>
                <span className="message-timestamp">
                  {new Date(message.timestamp).toLocaleTimeString()}
                </span>
                {!isSelf && !isAI && (
                  <>
                    {rtlBasedE2EMs && (
                      <span
                        className="message-latency rtl-based"
                        title="Total E2E latency (RTL-based, accurate)"
                      >
                        📊{rtlBasedE2EMs}ms
                      </span>
                    )}
                    {serverProcessingMs && (
                      <span
                        className="message-latency server"
                        title="Server processing time (accurate)"
                      >
                        ⚡{serverProcessingMs}ms
                      </span>
                    )}
                    {!rtlBasedE2EMs && latencyMs && (
                      <span
                        className={`message-latency ${isClockSkew ? 'clock-skew' : ''}`}
                        title={isClockSkew ? "E2E (clock skew detected)" : "E2E (timestamp-based)"}
                      >
                        {isClockSkew && '~'}{latencyMs}ms
                      </span>
                    )}
                  </>
                )}
                {isAI && serverProcessingMs && (
                  <span
                    className="message-latency ai-latency"
                    title="Server relay time (Cohere → Clients)"
                  >
                    🤖{serverProcessingMs}ms
                  </span>
                )}
              </div>
              <div className="message-text">{message.content}</div>
            </div>
          </div>
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
}
```

#### 3.2 Add AI Styling

**File:** `comms-app/src/App.css`

Add these styles after the existing message styles:

```css
/* ===== AI MESSAGE STYLES ===== */
.message.ai-message {
  background: rgba(88, 165, 242, 0.05);
}

.message.ai-message:hover {
  background: rgba(88, 165, 242, 0.1);
}

.message.ai-message.draft {
  background: rgba(88, 165, 242, 0.08);
  opacity: 0.9;
}

.message.ai-message.draft:hover {
  background: rgba(88, 165, 242, 0.12);
}

.ai-badge {
  background: rgba(88, 165, 242, 0.2);
  color: #58a5f2;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 3px;
  font-style: italic;
}

.message.ai-message .message-avatar {
  background: linear-gradient(135deg, #58a5f2 0%, #4a8fd8 100%);
  font-size: 20px;
}

.message-latency.ai-latency {
  color: #58a5f2;
  background: rgba(88, 165, 242, 0.1);
  font-weight: 500;
}

.empty-state .ai-hint {
  margin-top: 16px;
  font-size: 14px;
  color: #58a5f2;
}

.empty-state code {
  background: rgba(88, 165, 242, 0.1);
  padding: 2px 6px;
  border-radius: 3px;
  font-family: 'Courier New', monospace;
  color: #58a5f2;
}
```

### Phase 4: Testing (30 min)

#### 4.1 Rebuild and Restart

```bash
# Kill existing processes
killall node

# Rebuild server
cd server
npm run build

# Start server
node bin/run.js start &

# Start comms-app (in separate terminal or background)
cd ../comms-app
npm run dev &
```

#### 4.2 Manual Test Cases

**Test 1: Basic AI Chat**
1. Open http://localhost:5173 in two browser tabs
2. In tab 1, type: `.co hello, how are you?`
3. Press Enter
4. **Expected:**
   - Both tabs see "generating..." badge on AI message
   - Characters appear one by one (streaming)
   - Latency badge shows ~0.1-0.2ms server processing
   - Final message replaces draft
   - AI avatar shows 🤖

**Test 2: Empty Query**
1. Type: `.co` (nothing after)
2. Press Enter
3. **Expected:**
   - Error message: "Please provide a message after .co"

**Test 3: Context Awareness**
1. Type normal message: `The weather is sunny today`
2. Type AI query: `.co what did I just say about the weather?`
3. **Expected:**
   - AI responds referencing "sunny" weather

**Test 4: Long Response**
1. Type: `.co write me a haiku about coding`
2. **Expected:**
   - Response streams character-by-character
   - Multiple typing updates
   - Clean transition to final message

**Test 5: Error Handling**
1. Stop server
2. Type: `.co test`
3. **Expected:**
   - Error message about connection

#### 4.3 Performance Metrics

Monitor and record:
- **Cohere first chunk time:** Should be 200-800ms
- **Server relay time:** Should be 0.1-0.2ms per chunk
- **Client display time:** Should be <1ms from receive to render
- **Total stream time:** For 500 char response, expect 1-3 seconds
- **Message volume:** Count typing messages sent per response

#### 4.4 Multi-Client Testing

1. Open 3 browser tabs
2. From tab 1, send: `.co tell me a joke`
3. **Verify:**
   - All 3 tabs see streaming simultaneously
   - Latency measurements are similar across all tabs
   - All tabs show same final content

### Phase 5: Documentation (15 min)

#### 5.1 Update CLAUDE.md

**File:** `CLAUDE.md`

Add section after "Real-Time Typing Feature":

```markdown
### AI Chat Integration

**Command:** `.co <message>`
**Example:** `.co what's the capital of France?`

The comms-app supports real-time AI chat using Cohere:
- Type `.co` followed by your message to chat with AI
- AI responses stream character-by-character to all connected clients
- Each character chunk shows latency measurements (server relay time)
- Recent chat history is included as context (~2k tokens)
- Both human and AI messages are included in context

**Setup:**
- Requires `COHERE_API_KEY` environment variable in `server/.env`
- Uses `command-r-plus-08-2024` model
- Cost: ~$0.01 per interaction

**Technical Details:**
- AI messages use clientId: `ai-cohere`
- Streaming uses existing `TypingMessage` protocol
- Final message sent as `ChatMessage`
- Server processing time typically 0.1-0.2ms per chunk
- Cohere first chunk latency: 200-800ms
```

#### 5.2 Add API Key to .env.example

Create or update `server/.env.example`:

```bash
# WebSocket Server Port
PORT=3000

# Cohere AI API Key (get from https://dashboard.cohere.com/)
COHERE_API_KEY=your-api-key-here

# Optional: Log directory
LOG_DIR=./logs
```

## Rollout Plan

### Day 1: Core Implementation
- [ ] Install Cohere SDK
- [ ] Add environment variables
- [ ] Implement server-side AI handler
- [ ] Test with single client

### Day 2: Polish & Multi-Client
- [ ] Add client-side styling
- [ ] Test with multiple clients
- [ ] Verify latency measurements
- [ ] Fix any edge cases

### Day 3: Documentation & Optimization
- [ ] Update CLAUDE.md
- [ ] Measure and optimize performance
- [ ] Add error handling improvements
- [ ] Test edge cases (disconnects, errors, etc.)

## Success Criteria

- [x] User can type `.co <message>` and get AI response
- [x] Response streams character-by-character
- [x] All connected clients see streaming simultaneously
- [x] Server relay time is <0.5ms per chunk
- [x] Latency badges update in real-time
- [x] Final message cleanly replaces draft
- [x] Error handling works (no API key, network errors)
- [x] Documentation is complete

## Rollback Plan

If issues arise:
1. Remove `.co` command detection from `handleChatMessage`
2. Keep Cohere SDK installed but unused
3. Revert client-side styling changes
4. Document issues for future fix

## Future Enhancements

**Phase 2 Features (Future):**
- Tool calling (weather API, calculator, etc.)
- Adjustable context window size
- AI model selection
- Rate limiting per user
- Persistent conversation history
- Cost tracking and budgets
- Multiple AI providers (Claude, GPT-4, etc.)

**Phase 3 Features (Future):**
- Voice input/output
- Image generation
- Code execution
- File uploads
- Custom AI personalities

## Estimated Timeline

- **Phase 1:** 15 minutes
- **Phase 2:** 45 minutes
- **Phase 3:** 30 minutes
- **Phase 4:** 30 minutes
- **Phase 5:** 15 minutes

**Total:** ~2.5 hours for complete implementation and testing
