# RESEARCH: AI Streaming Integration

**Status:** Research → Planning
**Date:** 2025-10-31
**Objective:** Integrate Cohere AI streaming into sales4ce with character-by-character latency tracking

## Concept

Add AI chat to sales4ce using the `.co` command prefix. When a user types `.co <message>`, the system should:
1. Detect the `.co` prefix on the **server side**
2. Collect recent chat history (~2k tokens)
3. Stream response from Cohere character-by-character
4. Broadcast each character to all connected clients as a `typing` message
5. Track RTL-based E2E latency for each streamed chunk
6. Display final message when streaming completes

### Key Innovation

Unlike typical AI chat, we're **measuring the latency of every character** as it streams through our WebSocket infrastructure. This combines:
- Real-time AI streaming (like ChatGPT/Claude interface)
- Per-character latency measurement (unique to sales4ce)
- Multi-client broadcast (everyone sees the AI typing in real-time)

## Architecture

### Message Flow

```
User types: ".co what's the weather?"
  ↓
Client → Server (WebSocket)
  ↓
Server detects .co prefix
  ↓
Server collects chat history (last ~2k tokens)
  ↓
Server → Cohere API (streaming)
  ↓
For each character chunk from Cohere:
  Server timestamps (serverRecvTime)
  Server broadcasts as TypingMessage
  Server timestamps (serverBroadcastTime)
  ↓
All clients receive chunks
  Calculate RTL-based E2E latency
  Display character
  Update latency badge
  ↓
Stream completes
  ↓
Server sends final ChatMessage
  All clients replace draft with final message
```

### Protocol Extension

**Option 1: Use Existing `TypingMessage`** (RECOMMENDED)
```typescript
// AI streams use existing typing message type
// Differentiate by special clientId: "ai-cohere"
{
  type: 'typing',
  clientId: 'ai-cohere',
  content: 'Current streamed content so far...',
  timestamp: '2025-10-31T04:30:00.123456Z',
  senderRtlUs: undefined, // AI doesn't have RTL
  serverRecvTime: '2025-10-31T04:30:00.123456Z',
  serverBroadcastTime: '2025-10-31T04:30:00.123500Z'
}
```

**Option 2: New `AIStreamMessage` Type**
```typescript
export type MessageType = 'chat' | 'echo' | 'assigned' | 'ack' | 'typing' | 'ai-stream';

export interface AIStreamMessage extends BaseMessage {
  type: 'ai-stream';
  aiProvider: 'cohere';
  content: string;              // Current accumulated content
  isComplete: boolean;          // True on final chunk
  serverRecvTime: string;       // When server got chunk from Cohere
  serverBroadcastTime: string;  // When server broadcast to clients
  metadata?: {
    inputTokens?: number;
    outputTokens?: number;
  };
}
```

**Recommendation:** Use Option 1 (existing `TypingMessage`) with special clientId `ai-cohere`. This:
- Reuses existing UI styling for drafts
- No protocol changes needed
- Works with existing latency measurement
- Just needs special handling for clientId display

## Implementation Plan

### Phase 1: Server-Side Cohere Integration

**File:** `server/src/server/websocket-server.ts`

```typescript
import { CohereClient } from 'cohere-ai';

const cohere = new CohereClient({
  token: process.env.COHERE_API_KEY
});

private async handleChatMessage(sender: Client, message: ChatMessage): void {
  const serverRecvTime = LatencyLogger.getTimestamp();
  message.serverRecvTime = serverRecvTime;

  // Check for .co prefix
  if (message.content.trim().startsWith('.co ')) {
    await this.handleAICommand(sender, message);
    return;
  }

  // ... existing broadcast logic
}

private async handleAICommand(sender: Client, message: ChatMessage): void {
  const query = message.content.slice(4).trim(); // Remove ".co "

  // Collect recent history (limit to ~2k tokens)
  const history = this.getRecentHistory(2000);

  // Build chat messages for Cohere
  const messages = [
    {
      role: 'user' as const,
      content: `${this.buildSystemPrompt()}\n\n${history}\n${query}`
    }
  ];

  try {
    // Stream from Cohere
    const stream = await cohere.chatStream({
      model: 'command-r-plus-08-2024',
      messages
    });

    let accumulatedContent = '';

    for await (const chunk of stream) {
      if (chunk.type === 'content-delta') {
        const textChunk = chunk.delta?.message?.content?.text || '';
        if (textChunk) {
          accumulatedContent += textChunk;

          // Broadcast as typing message
          const serverRecvTime = LatencyLogger.getTimestamp();
          const typingMessage: TypingMessage = {
            id: message.id, // Use same ID throughout stream
            type: 'typing',
            clientId: 'ai-cohere',
            content: accumulatedContent,
            timestamp: LatencyLogger.getTimestamp(),
            serverRecvTime,
            serverBroadcastTime: undefined // Set per-client below
          };

          // Broadcast to all clients
          for (const [ws, client] of this.clients.entries()) {
            if (ws.readyState === WebSocket.OPEN) {
              const serverBroadcastTime = LatencyLogger.getTimestamp();
              typingMessage.serverBroadcastTime = serverBroadcastTime;
              ws.send(JSON.stringify(typingMessage));
            }
          }
        }
      } else if (chunk.type === 'message-end') {
        // Send final message
        const finalMessage: ChatMessage = {
          id: message.id,
          type: 'chat',
          clientId: 'ai-cohere',
          content: accumulatedContent,
          timestamp: LatencyLogger.getTimestamp(),
          serverRecvTime: LatencyLogger.getTimestamp(),
          serverBroadcastTime: undefined
        };

        for (const [ws, client] of this.clients.entries()) {
          if (ws.readyState === WebSocket.OPEN) {
            const serverBroadcastTime = LatencyLogger.getTimestamp();
            finalMessage.serverBroadcastTime = serverBroadcastTime;
            ws.send(JSON.stringify(finalMessage));
          }
        }
      }
    }
  } catch (error) {
    console.error('[AI] Cohere stream error:', error);
    // Send error message to all clients
    const errorMessage: ChatMessage = {
      id: uuidv4(),
      type: 'chat',
      clientId: 'ai-cohere',
      content: `Error: ${error.message}`,
      timestamp: LatencyLogger.getTimestamp(),
      serverRecvTime: LatencyLogger.getTimestamp(),
      serverBroadcastTime: LatencyLogger.getTimestamp()
    };
    // ... broadcast error
  }
}

private getRecentHistory(maxTokens: number): string {
  // TODO: Implement history collection
  // For MVP, could just be empty string or last N messages
  return '';
}

private buildSystemPrompt(): string {
  return 'You are a helpful AI assistant in a real-time chat. Be concise and friendly.';
}
```

### Phase 2: Client-Side Display

**File:** `comms-app/src/components/MessageList.tsx`

Update to handle `ai-cohere` clientId specially:

```typescript
const isAI = message.clientId === 'ai-cohere';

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
        {/* ... existing latency badges */}
      </div>
      <div className="message-text">{message.content}</div>
    </div>
  </div>
);
```

**File:** `comms-app/src/App.css`

```css
.message.ai-message {
  background: rgba(88, 165, 242, 0.05);
}

.message.ai-message:hover {
  background: rgba(88, 165, 242, 0.1);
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
  background: #58a5f2;
}
```

### Phase 3: Environment Setup

**File:** `server/.env`

```bash
COHERE_API_KEY=your-cohere-api-key-here
```

**File:** `server/package.json`

```json
{
  "dependencies": {
    "cohere-ai": "^7.14.0"
  }
}
```

## Latency Measurement Strategy

### Metrics to Track

1. **Cohere Response Time** (Time from request → first chunk)
   - Measure: `cohereFirstChunkTime - requestSentTime`
   - Display: In console or header stats

2. **Per-Chunk E2E Latency** (Each character chunk through our system)
   - Use existing RTL-based calculation
   - Formula: `serverProcessing + (receiverRTL / 2)`
   - Note: No sender RTL for AI (it's on server)

3. **Character Throughput** (Characters per second)
   - Calculate: `totalCharacters / totalStreamTime`
   - Display: In final message metadata

### Latency Display

For AI streaming messages, show:
- **Server processing**: Time to relay chunk (should be ~0.1-0.2ms)
- **RTL-based E2E**: Receiver RTL / 2 + server processing
- **Total stream time**: From first → last chunk

## Token Management

### History Limiting

```typescript
interface Message {
  content: string;
  timestamp: string;
}

function limitHistoryByTokens(messages: Message[], maxTokens: number): Message[] {
  // Rough estimate: 1 token ≈ 4 characters
  const maxChars = maxTokens * 4;

  let totalChars = 0;
  const limited: Message[] = [];

  // Take from most recent backwards
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i];
    const msgChars = msg.content.length;

    if (totalChars + msgChars > maxChars) {
      break;
    }

    limited.unshift(msg);
    totalChars += msgChars;
  }

  return limited;
}
```

### Cost Estimation

**Cohere command-r-plus-08-2024 Pricing:**
- Input: $2.50 / 1M tokens
- Output: $10.00 / 1M tokens

**Example Cost per Request:**
- Input: 2,000 tokens (history + query) = $0.005
- Output: 500 tokens (response) = $0.005
- **Total: ~$0.01 per AI interaction**

## Edge Cases & Considerations

### 1. **Multiple Concurrent AI Requests**

**Issue:** What if two users both type `.co` at the same time?

**Solution:** Each stream gets unique message ID. Clients track by ID.

### 2. **Stream Interruption**

**Issue:** Cohere stream fails mid-response.

**Solution:**
- Send error ChatMessage to all clients
- Clients clear draft and show error
- Log error with latency data

### 3. **Very Long Responses**

**Issue:** AI response is 5,000+ characters.

**Solution:**
- Cohere has built-in limits (~4k output tokens)
- Monitor output token usage
- Could implement max_tokens parameter

### 4. **Rate Limiting**

**Issue:** Users spam `.co` commands.

**Solution (Future):**
- Track requests per client
- Implement cooldown (e.g., 1 request per 5 seconds)
- Return error message if rate exceeded

### 5. **Client Disconnects Mid-Stream**

**Issue:** Client disconnects while AI is streaming.

**Solution:**
- Server continues streaming to remaining clients
- When client reconnects, they see final message in history
- No special handling needed (WebSocket handles cleanup)

## Testing Strategy

### Manual Testing

1. **Single client + AI**
   - Type `.co hello`
   - Verify streaming appears character-by-character
   - Check latency badges update
   - Verify final message replaces draft

2. **Two clients + AI**
   - Client A types `.co test`
   - Client B should see AI typing in real-time
   - Both should see same final message
   - Both should see similar latency (~1-3ms difference)

3. **Error handling**
   - Invalid API key → error message
   - Network timeout → error message
   - Empty `.co` → error message

### Performance Testing

**Metrics to measure:**
- Time to first character (Cohere latency)
- Per-chunk E2E latency (should be 1-3ms)
- Total stream time for 500 character response
- Memory usage during stream
- CPU usage during stream

## Alternative Approaches

### Approach 1: Chunked Updates (Every N Characters)

Instead of every character, batch into chunks:
```typescript
let buffer = '';
const CHUNK_SIZE = 10; // Send every 10 characters

if (buffer.length >= CHUNK_SIZE) {
  broadcastTypingMessage(buffer);
  buffer = '';
}
```

**Pros:** Lower message volume
**Cons:** Less smooth, defeats "character-by-character" goal

### Approach 2: Time-Based Throttle

Throttle updates to max 20/sec (like we do for typing):
```typescript
let lastUpdate = 0;
const THROTTLE_MS = 50;

if (Date.now() - lastUpdate >= THROTTLE_MS) {
  broadcastTypingMessage(content);
  lastUpdate = Date.now();
}
```

**Pros:** Predictable message rate
**Cons:** Might skip characters in fast streams

### Approach 3: Delta Updates

Send only new characters (not full content):
```typescript
{
  type: 'ai-delta',
  delta: 'newly added text',
  messageId: 'abc-123'
}
```

**Pros:** Smaller messages
**Cons:** More complex client-side state management, harder to measure latency per-character

**Recommendation:** Start with full content updates (Cohere already sends deltas, we accumulate). Can optimize later if message volume becomes issue.

## Open Questions

1. **Should original `.co` message be broadcast to clients?**
   - Option A: Yes, show "User: .co what's the weather?"
   - Option B: No, only show AI response
   - **Recommendation:** Yes (Option A) - keeps full context

2. **How to handle context from previous AI messages?**
   - Option A: Include AI responses in history
   - Option B: Only include user messages
   - **Recommendation:** Include both (Option A)

3. **Should we implement tools/functions?**
   - Cohere supports tool calling
   - Could add `.co weather in NYC` → actual weather API
   - **Recommendation:** Not for MVP, focus on chat first

4. **Typing indicator while waiting for Cohere?**
   - Show "Cohere is thinking..." before first chunk
   - **Recommendation:** Yes, improves UX

5. **Persist AI messages to logs?**
   - Should AI responses go to CSV logs like regular messages?
   - **Recommendation:** Yes, track as special message type

## Success Criteria

MVP is successful if:
- ✅ User can type `.co <message>` and get AI response
- ✅ Response streams character-by-character to all clients
- ✅ Each chunk shows RTL-based E2E latency
- ✅ Final message replaces draft cleanly
- ✅ Per-chunk latency is ~1-3ms (same as human typing)
- ✅ Cohere first-chunk time is visible
- ✅ Multiple clients see same stream in real-time

## Next Steps

1. Install Cohere SDK: `cd server && npm install cohere-ai`
2. Add COHERE_API_KEY to `.env`
3. Implement server-side `.co` detection and streaming
4. Test with single client
5. Test with multiple clients
6. Add AI-specific styling
7. Measure and optimize latency
8. Document usage in CLAUDE.md
