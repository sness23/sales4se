# RESEARCH: Streaming AI Responses from Discord

**Status:** Research Complete
**Date:** 2025-10-27
**Objective:** Enable real-time streaming of AI responses to comms-app and analytics-app from any source (including Discord)

## TL;DR

**Current State:** ❌ No streaming - AI responses appear all at once after 2-5 seconds

**Good News:** 🎉 **NOT SUPER HARD!** We already have most of the infrastructure:
- ✅ Cohere streams chunks to server (already working)
- ✅ WebSocket broadcast infrastructure (already working)
- ✅ comms-app has streaming UI (already built, just unused)
- ✅ analytics-app can easily add streaming UI

**Effort Estimate:** ~2-3 hours to implement full streaming

**Value:** 🚀 **VERY HIGH** - Immediate perceived responsiveness, professional UX

---

## Current Architecture Analysis

### 1. Server-Side (src/lib/ai-handler.ts)

**Current code (lines 145-164):**
```typescript
// ❌ CURRENT: Collect all chunks, then send once
let fullResponse = '';

for await (const chunk of stream) {
  if (chunk.type === 'content-delta') {
    const textChunk = chunk.delta?.message?.content?.text || '';
    if (textChunk) {
      fullResponse += textChunk;  // ❌ Accumulate locally
    }
  }
}

// ❌ Only send after complete
await saveAndBroadcastMessage(..., fullResponse, ...);
```

**What's already good:**
- ✅ Uses `cohere.chatStream()` - already streaming from Cohere!
- ✅ Async iteration over chunks works perfectly
- ✅ Chunk detection logic is correct

**What needs to change:**
- ⚠️ Broadcast each chunk as it arrives (not just at the end)
- ⚠️ Send initial "AI is thinking" message immediately
- ⚠️ Send final "done" message with token counts

---

### 2. Client-Side: comms-app

**Current WebSocket handler (App.tsx:414-428):**
```typescript
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);

  if (data.type === 'channel_message') {
    // ✅ Already handles complete messages
    const message = data.message;
    // Add to messages array...
  }
  // ❌ No handler for 'ai_chunk' or 'ai_start'
}
```

**What's already good:**
- ✅ Has `aiStreamingMessage` state (line 124)
- ✅ Has `isAIStreaming` state
- ✅ Has `aiStreamingMessageRef` for accumulation (line 167)
- ✅ UI already renders streaming messages (lines 1164-1165)
- ✅ Auto-scroll during streaming (line 251-256)

**What needs to change:**
- ⚠️ Add handlers for new WebSocket message types:
  - `ai_start` - Show "AI is thinking..." placeholder
  - `ai_chunk` - Append chunk to streaming message
  - `ai_complete` - Replace streaming message with final message

---

### 3. Client-Side: analytics-app

**Current WebSocket handler (ChatPanel.tsx:76-88):**
```typescript
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);

  if (data.type === 'channel_message' && data.channel_id === 'ch_general') {
    // ✅ Handles complete messages
    setMessages(prev => [...prev, data.message]);
  }
  // ❌ No streaming support at all
}
```

**What needs to be added:**
- ⚠️ Add `streamingMessage` state
- ⚠️ Add handlers for `ai_start`, `ai_chunk`, `ai_complete`
- ⚠️ Add UI to show streaming message

**Effort:** ~30 minutes (much simpler than comms-app)

---

## Proposed Architecture: Real-Time Streaming

### Message Flow

```
User sends "%co test" from ANY source
    ↓
Server receives message
    ↓
┌─────────────────────────────────────────┐
│ 1. Broadcast "ai_start" immediately     │
│    {                                    │
│      type: 'ai_start',                  │
│      channel_id: 'ch_general',          │
│      message_id: 'msg_xyz',             │
│      author_name: 'Cohere AI'           │
│    }                                    │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ 2. Cohere streams chunks                │
│    for await (chunk of stream) {        │
│      broadcast({                        │
│        type: 'ai_chunk',                │
│        message_id: 'msg_xyz',           │
│        chunk: 'The answer is...'        │
│      })                                 │
│    }                                    │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ 3. Broadcast "ai_complete" at end       │
│    {                                    │
│      type: 'ai_complete',               │
│      message_id: 'msg_xyz',             │
│      final_text: '<complete response>', │
│      tokens: { input: 42, output: 15 }  │
│    }                                    │
└─────────────────────────────────────────┘
```

### Client Flow

```
┌─────────────────────────────────────────┐
│ Client receives "ai_start"              │
│                                         │
│ 1. Add placeholder message to UI:      │
│    [Cohere AI]: ●●● Thinking...        │
│                                         │
│ 2. Set isAIStreaming = true            │
│ 3. Store message_id for later          │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ Client receives "ai_chunk"              │
│                                         │
│ 1. Find streaming message by ID        │
│ 2. Append chunk to message text        │
│ 3. Update UI (progressive render)      │
│                                         │
│ [Cohere AI]: The answer is 4           │
│              ▌ (blinking cursor)       │
└─────────────────────────────────────────┘
    ↓
┌─────────────────────────────────────────┐
│ Client receives "ai_complete"           │
│                                         │
│ 1. Replace streaming message with      │
│    final complete message               │
│ 2. Save to database (with tokens)      │
│ 3. Set isAIStreaming = false           │
│                                         │
│ [Cohere AI]: The answer is 4.          │
│ 42 in • 15 out                         │
└─────────────────────────────────────────┘
```

---

## Implementation Plan

### Phase 1: Server-Side Streaming (1-1.5 hours)

**File: `src/lib/ai-handler.ts`**

**Step 1: Send "ai_start" message immediately**
```typescript
export async function handleAICommand(...) {
  // ... existing validation ...

  // 🆕 Generate message ID upfront
  const aiMessageId = `msg_${ulid()}`;
  const timestamp = new Date().toISOString();

  // 🆕 Broadcast "AI is starting" immediately
  broadcast({
    type: 'ai_start',
    channel_id: channelId,
    message_id: aiMessageId,
    author: 'ai',
    author_name: 'Cohere AI',
    timestamp
  });

  // ... fetch history, call Cohere ...
}
```

**Step 2: Broadcast chunks as they arrive**
```typescript
let fullResponse = '';

for await (const chunk of stream) {
  if (chunk.type === 'content-delta') {
    const textChunk = chunk.delta?.message?.content?.text || '';
    if (textChunk) {
      fullResponse += textChunk;

      // 🆕 Broadcast chunk immediately
      broadcast({
        type: 'ai_chunk',
        channel_id: channelId,
        message_id: aiMessageId,
        chunk: textChunk,
        accumulated: fullResponse // Optional: send full text so far
      });
    }
  }
  // ... token extraction ...
}
```

**Step 3: Broadcast "ai_complete" at the end**
```typescript
// 🆕 Broadcast completion
broadcast({
  type: 'ai_complete',
  channel_id: channelId,
  message_id: aiMessageId,
  final_text: fullResponse,
  tokens: tokenUsage,
  timestamp: new Date().toISOString()
});

// 🆕 THEN save to database (for persistence)
await saveAndBroadcastMessage(...);
```

**Key changes:**
- Generate `aiMessageId` before streaming starts
- Broadcast 3 message types: `ai_start`, `ai_chunk`, `ai_complete`
- Still save final message to DB for persistence

---

### Phase 2: Client-Side Streaming - comms-app (30-45 min)

**File: `comms-app/src/App.tsx`**

**Step 1: Add state for streaming messages**
```typescript
// Already exists!
const [aiStreamingMessage, setAiStreamingMessage] = useState<string>('')
const [isAIStreaming, setIsAIStreaming] = useState(false)
const aiStreamingMessageRef = useRef<string>('')

// 🆕 Add tracking for streaming message ID
const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null)
```

**Step 2: Add WebSocket handlers**
```typescript
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);

  // Existing handler
  if (data.type === 'channel_message') {
    // ... existing code ...
  }

  // 🆕 AI streaming start
  else if (data.type === 'ai_start') {
    console.log('[AI Streaming] Starting...', data.message_id);
    setIsAIStreaming(true);
    setStreamingMessageId(data.message_id);
    aiStreamingMessageRef.current = '';
    setAiStreamingMessage('');

    // Add placeholder message to UI
    setChannelMessages(prev => [...prev, {
      id: data.message_id,
      channel_id: data.channel_id,
      author: 'ai',
      author_name: 'Cohere AI',
      text: '●●● Thinking...',
      timestamp: data.timestamp,
      isStreaming: true // Special flag
    }]);
  }

  // 🆕 AI streaming chunk
  else if (data.type === 'ai_chunk') {
    if (data.message_id === streamingMessageId) {
      // Append chunk
      aiStreamingMessageRef.current += data.chunk;
      setAiStreamingMessage(aiStreamingMessageRef.current);

      // Update the placeholder message
      setChannelMessages(prev => prev.map(msg =>
        msg.id === data.message_id
          ? { ...msg, text: aiStreamingMessageRef.current }
          : msg
      ));
    }
  }

  // 🆕 AI streaming complete
  else if (data.type === 'ai_complete') {
    if (data.message_id === streamingMessageId) {
      console.log('[AI Streaming] Complete!', data.tokens);
      setIsAIStreaming(false);
      setStreamingMessageId(null);
      aiStreamingMessageRef.current = '';
      setAiStreamingMessage('');

      // Replace streaming message with final message
      setChannelMessages(prev => prev.map(msg =>
        msg.id === data.message_id
          ? {
              ...msg,
              text: data.final_text,
              tokens_input: data.tokens?.input,
              tokens_output: data.tokens?.output,
              isStreaming: false
            }
          : msg
      ));
    }
  }
}
```

**Step 3: Update UI to show streaming indicator**
```typescript
// In message rendering (already mostly exists)
{channelMessages.map(msg => (
  <div key={msg.id} className={`message ${msg.author}`}>
    <strong>{msg.author_name}</strong>
    <div className="message-text">
      {msg.author === 'ai' ? (
        <ReactMarkdown>{msg.text}</ReactMarkdown>
      ) : (
        msg.text
      )}
      {msg.isStreaming && <span className="streaming-cursor">▌</span>}
    </div>
  </div>
))}
```

**CSS for streaming cursor:**
```css
.streaming-cursor {
  display: inline-block;
  width: 2px;
  height: 1em;
  background: #666;
  margin-left: 2px;
  animation: blink 1s infinite;
}

@keyframes blink {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0; }
}
```

---

### Phase 3: Client-Side Streaming - analytics-app (30 min)

**File: `analytics-app/src/components/ChatPanel.tsx`**

Much simpler than comms-app!

**Step 1: Add state**
```typescript
const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null)
const streamingTextRef = useRef<string>('')
```

**Step 2: Add WebSocket handlers**
```typescript
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);

  if (data.type === 'channel_message' && data.channel_id === 'ch_general') {
    // ... existing handler ...
  }

  // 🆕 AI streaming handlers (same logic as comms-app)
  else if (data.type === 'ai_start') {
    setStreamingMessageId(data.message_id);
    streamingTextRef.current = '';
    setMessages(prev => [...prev, {
      id: data.message_id,
      channel_id: data.channel_id,
      author: 'ai',
      author_name: 'Cohere AI',
      text: '●●● Thinking...',
      timestamp: data.timestamp
    }]);
  }

  else if (data.type === 'ai_chunk') {
    if (data.message_id === streamingMessageId) {
      streamingTextRef.current += data.chunk;
      setMessages(prev => prev.map(msg =>
        msg.id === data.message_id
          ? { ...msg, text: streamingTextRef.current }
          : msg
      ));
    }
  }

  else if (data.type === 'ai_complete') {
    if (data.message_id === streamingMessageId) {
      setStreamingMessageId(null);
      streamingTextRef.current = '';
      setMessages(prev => prev.map(msg =>
        msg.id === data.message_id
          ? { ...msg, text: data.final_text, tokens: data.tokens }
          : msg
      ));
    }
  }
}
```

---

## Discord Considerations

### Challenge: Discord Doesn't Support Streaming

**Problem:** Discord webhooks are **fire-and-forget** - you can't edit a message after sending.

**Options:**

**Option A: Don't stream to Discord** (RECOMMENDED)
- Stream to comms-app and analytics-app in real-time
- Send complete response to Discord only when done
- Discord users see response ~2-5 seconds later (acceptable)

**Implementation:**
```typescript
// In ai-handler.ts
broadcast({
  type: 'ai_chunk',
  channel_id: channelId,
  message_id: aiMessageId,
  chunk: textChunk
});
// ✅ Streams to web apps

// ... at the end ...

if (channelName === 'general' && discordService?.isEnabled()) {
  // ✅ Send complete message to Discord once
  discordService.sendMessage(..., fullResponse, ...);
}
```

**Option B: Update Discord messages** (MORE COMPLEX)
- Use Discord bot API (not webhooks) to edit messages
- Send initial "Thinking..." message
- Edit message as chunks arrive
- Discord rate limits: max 5 edits per second

**Complexity:** Medium-High
**Value:** Low (Discord users won't mind waiting 2-5 seconds)
**Recommendation:** Skip for Phase 1, consider for Phase 2

---

## Edge Cases & Considerations

### 1. Multiple Simultaneous AI Requests

**Scenario:** User sends `%co test1`, then immediately sends `%co test2`

**Current behavior:** Both process in parallel (rate limit allows 10/min)

**With streaming:**
- Each has unique `message_id`
- Chunks won't conflict (matched by ID)
- UI shows both streaming simultaneously

**Status:** ✅ Already handled by design

---

### 2. User Disconnects Mid-Stream

**Scenario:** AI is streaming, user closes browser

**Current behavior:** Stream continues on server, client misses it

**Solution:**
- Server continues streaming (doesn't know client disconnected)
- When user reconnects, sees final complete message from DB
- No special handling needed

**Status:** ✅ Already handled

---

### 3. Slow Network / Chunk Delay

**Scenario:** Network is slow, chunks arrive with delay

**Client behavior:**
- Accumulates chunks in order (WebSocket guarantees order)
- UI updates progressively
- User sees "stuttering" but eventually gets full response

**Status:** ✅ Acceptable behavior

---

### 4. Empty Chunks

**Scenario:** Cohere sends empty chunk (`textChunk === ''`)

**Current code:**
```typescript
if (textChunk) {
  // Only process non-empty chunks
}
```

**Status:** ✅ Already handled

---

### 5. Rate Limiting During Streaming

**Scenario:** User hits rate limit while another AI is streaming

**Behavior:**
- Rate limit error message sent as complete message
- Streaming continues for other requests
- No conflict

**Status:** ✅ Already handled

---

## Performance Impact

### Server-Side

**Before:**
- Collect all chunks → One WebSocket broadcast

**After:**
- Broadcast each chunk → N WebSocket broadcasts (where N = number of chunks)

**Typical response:** ~50-100 chunks
**Broadcast overhead:** ~0.5ms per chunk
**Total overhead:** ~25-50ms (negligible)

**Verdict:** ✅ No significant performance impact

---

### Client-Side

**Before:**
- One message update → One React re-render

**After:**
- N chunk updates → N React re-renders

**Optimization:** Use `useRef` to avoid re-renders on every chunk
```typescript
// ✅ Efficient: Only re-render when needed
streamingTextRef.current += chunk; // No re-render
setMessages(...); // One re-render per chunk
```

**Verdict:** ✅ React handles this efficiently

---

### Network Bandwidth

**Before:**
- One WebSocket message: ~2-5 KB

**After:**
- N WebSocket messages: ~50 bytes × 100 chunks = ~5 KB total

**Overhead:** Minimal (~same total bytes, just split into chunks)

**Verdict:** ✅ No significant bandwidth impact

---

## Implementation Checklist

### Phase 1: Server-Side (1-1.5 hours)

- [ ] Update `src/lib/ai-handler.ts`:
  - [ ] Generate `aiMessageId` before streaming
  - [ ] Broadcast `ai_start` immediately
  - [ ] Broadcast `ai_chunk` for each chunk
  - [ ] Broadcast `ai_complete` at the end
  - [ ] Still save final message to DB
- [ ] Test: Verify chunks broadcast correctly
- [ ] Test: Verify final message saved to DB

### Phase 2: comms-app (30-45 min)

- [ ] Update `comms-app/src/App.tsx`:
  - [ ] Add `streamingMessageId` state
  - [ ] Add `ai_start` handler
  - [ ] Add `ai_chunk` handler
  - [ ] Add `ai_complete` handler
  - [ ] Add streaming cursor CSS
- [ ] Test: Send `%co test` from comms-app
- [ ] Test: Send `%co test` from analytics-app (see stream in comms-app)
- [ ] Test: Send `%co test` from Discord (see stream in comms-app)

### Phase 3: analytics-app (30 min)

- [ ] Update `analytics-app/src/components/ChatPanel.tsx`:
  - [ ] Add `streamingMessageId` state
  - [ ] Add streaming handlers (same as comms-app)
- [ ] Test: Send `%co test` from analytics-app (see stream)
- [ ] Test: Send `%co test` from comms-app (see stream in analytics-app)
- [ ] Test: Send `%co test` from Discord (see stream in analytics-app)

### Phase 4: Testing & Polish (30 min)

- [ ] Test multiple simultaneous requests
- [ ] Test error handling during streaming
- [ ] Test rate limiting during streaming
- [ ] Test slow network (throttle in DevTools)
- [ ] Add loading spinner or "typing" indicator
- [ ] Polish UI/UX

**Total Estimated Time:** 2.5-3.5 hours

---

## Example: What User Sees

### Before (Current)

```
User: %co what is 2+2?
[5 second pause...]
Cohere AI: The answer to 2+2 is 4. This is a basic arithmetic...
```

### After (With Streaming)

```
User: %co what is 2+2?
Cohere AI: ●●● Thinking...
[0.5 second pause]
Cohere AI: The▌
[chunks arriving]
Cohere AI: The answer▌
Cohere AI: The answer to▌
Cohere AI: The answer to 2+2▌
Cohere AI: The answer to 2+2 is 4▌
Cohere AI: The answer to 2+2 is 4. This is a basic▌
[continues streaming...]
Cohere AI: The answer to 2+2 is 4. This is a basic arithmetic...
42 in • 15 out
```

**User perception:** Instant response, feels much faster!

---

## Value Assessment

### User Experience Value: 🚀🚀🚀🚀🚀 (5/5)

**Why high value:**
- ✅ **Perceived performance:** Feels 10x faster (even though same total time)
- ✅ **Engagement:** User sees AI "thinking" in real-time
- ✅ **Transparency:** Clear when AI is working vs. idle
- ✅ **Professional:** Matches ChatGPT, Claude, etc. UX
- ✅ **Accessibility:** Screen readers can announce chunks progressively

---

### Implementation Effort: ⭐⭐⭐ (3/5 - Medium)

**Why not super hard:**
- ✅ Already have streaming from Cohere
- ✅ Already have WebSocket infrastructure
- ✅ comms-app already has streaming UI code (just unused)
- ✅ analytics-app is simple to update
- ✅ No database schema changes needed
- ✅ No new dependencies needed

**What makes it medium effort:**
- ⚠️ Need to update 2 client apps
- ⚠️ Need to handle 3 new WebSocket message types
- ⚠️ Need careful state management for streaming
- ⚠️ Need thorough testing (multiple apps, multiple sources)

---

## Recommendation

### Should We Implement This?

**YES! 🎉**

**Reasons:**
1. **High value** - Dramatically improves UX
2. **Medium effort** - 2.5-3.5 hours total
3. **Low risk** - Existing code already supports it
4. **Professional** - Matches industry standard UX
5. **Extensible** - Foundation for future features

### Implementation Priority

**Option A: Implement Now** (Recommended)
- Ride the momentum of "AI Everywhere" feature
- Fresh in your mind how everything works
- Complete the feature properly

**Option B: Implement Later**
- Tag as "Phase 2" enhancement
- Risk: Might never get to it
- Risk: Context switching cost later

**Recommendation:** Implement now while context is fresh!

---

## Alternative: Quick Win (30 min)

If 2.5 hours feels like too much right now, here's a **minimal viable streaming**:

**Just add "AI is thinking..." indicator:**

1. Server broadcasts `ai_start` immediately (5 min)
2. comms-app shows "●●● Thinking..." (10 min)
3. analytics-app shows "●●● Thinking..." (10 min)
4. Server broadcasts final message as before (no change)

**Result:**
- User sees instant feedback
- No streaming chunks, but still better UX
- Only 30 minutes of work

**Then add full streaming later when you have time.**

---

## Conclusion

**Is it super hard?** 🚫 **NO!**

**Is it high value?** ✅ **YES!**

**Should we do it?** ✅ **ABSOLUTELY!**

The infrastructure is already 80% there. We just need to:
1. Broadcast chunks instead of collecting them (server)
2. Listen for new message types (clients)
3. Update UI progressively (clients)

**Estimated time:** 2.5-3.5 hours for full implementation

**User impact:** Feels 10x faster, much more professional

Let me know if you want to proceed! 🚀
