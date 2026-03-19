# Real-Time Typing Visualization Research

## Concept

Create a new kind of chat where you can see what others are typing **as they type it**, keystroke by keystroke - similar to how you watch an AI response stream in. This applies to both humans and AIs, creating a more transparent and immediate communication experience.

## Goals

1. **Real-time keystroke streaming**: Every character appears on other clients as it's typed
2. **Latency measurement**: Track and display the latency of each keystroke reaching other clients
3. **Visual feedback**: Clear distinction between "drafting" and "sent" messages
4. **Performance**: Handle high-frequency updates without overwhelming the system

## Technical Challenges

### 1. Message Volume

**Problem**: A typical message might have 100+ keystrokes. If every keystroke is a WebSocket message, we could generate 100x more traffic than current chat.

**Example**:
```
Current: 1 message = 1 WebSocket send
Typing stream: "Hello world" = 11 WebSocket sends
```

**Considerations**:
- Server bandwidth and processing capacity
- WebSocket message queue management
- Network congestion on slower connections
- Server processing time will multiply

### 2. Message Protocol Design

**Option A: Full State Updates**
Send the entire current draft on every keystroke:

```typescript
interface TypingMessage {
  id: string;                    // Draft ID (persistent across keystrokes)
  type: 'typing';
  clientId: string;
  content: string;               // Full current content
  timestamp: string;             // Keystroke timestamp
  cursorPosition?: number;       // Where cursor is (optional)
  senderRtlUs?: number;
}
```

**Pros:**
- Simple to implement
- Self-correcting (lost messages don't corrupt state)
- Easy to display on receivers

**Cons:**
- Bandwidth grows with message length
- "Hello world" sends: "H", "He", "Hel", "Hell", "Hello", etc.

**Option B: Delta Updates**
Send only the change:

```typescript
interface TypingDelta {
  id: string;
  type: 'typing_delta';
  clientId: string;
  timestamp: string;
  operation: 'insert' | 'delete' | 'replace';
  position: number;
  char?: string;                 // For insert
  count?: number;                // For delete
  senderRtlUs?: number;
}
```

**Pros:**
- Minimal bandwidth per keystroke
- Scales better with long messages

**Cons:**
- More complex state management
- Lost messages corrupt the draft
- Requires Operational Transform or CRDT for concurrent edits
- Harder to implement correctly

**Recommendation**: Start with **Option A (Full State)** for MVP. Optimize to deltas later if needed.

### 3. State Management

**Client-Side State**:
Each client needs to track:
- **Own draft**: What I'm currently typing (not yet sent)
- **Others' drafts**: What each other user is currently typing (live preview)
- **Sent messages**: Final committed messages (existing functionality)

**Data Structure**:
```typescript
interface DraftMessage {
  id: string;                    // Draft ID
  clientId: string;
  content: string;               // Current content
  lastUpdated: string;           // Latest keystroke timestamp
  isTyping: boolean;             // Still active or abandoned?
}

// In component state
const [drafts, setDrafts] = useState<Map<string, DraftMessage>>(new Map());
const [messages, setMessages] = useState<DisplayMessage[]>([]);  // Existing
```

**When does a draft become a message?**
- User presses Enter → Send as final message, clear draft
- User abandons draft → Timeout after 5 seconds of inactivity, clear draft
- User deletes everything → Clear draft immediately

### 4. Visual Design

**Distinguishing Drafts from Sent Messages**:

```
┌─────────────────────────────────────┐
│ alice (typing...)               1ms │  ← Draft header (pulsing indicator)
│ I think we should ch              │  ← Lighter text, italic
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ bob                    📊2.1ms ⚡0.1ms │  ← Sent message header
│ I agree completely                │  ← Normal text
└─────────────────────────────────────┘
```

**CSS Approach**:
- Draft messages: lighter color, italic, pulsing cursor indicator
- Sent messages: normal styling (existing)
- Draft → Sent transition: smooth fade/animation

### 5. Performance Optimization Strategies

**A. Throttling (Trade latency for bandwidth)**
```typescript
// Send typing update maximum once per 50ms
const throttledSend = throttle((content) => {
  sendTypingUpdate(content);
}, 50);
```

**Pros:** Reduces message volume from 1000/sec to 20/sec max
**Cons:** Adds up to 50ms perceived latency

**B. Debouncing (Wait for pause)**
```typescript
// Send update 100ms after last keystroke
const debouncedSend = debounce((content) => {
  sendTypingUpdate(content);
}, 100);
```

**Pros:** Dramatically reduces messages during fast typing
**Cons:** High latency during active typing, only updates during pauses

**C. Adaptive Strategy**
```typescript
// Send immediately on first keystroke, then throttle
let firstKeystroke = true;

if (firstKeystroke) {
  sendTypingUpdate(content);  // Immediate
  firstKeystroke = false;
} else {
  throttledSend(content);     // Throttled
}
```

**Pros:** Fast initial response, controlled bandwidth
**Cons:** More complex logic

**Recommendation**: Start with **50ms throttle** for MVP. This gives 20 updates/sec max, which feels real-time while keeping load reasonable.

### 6. Latency Measurement

**Per-Keystroke Latency**:
Track latency for each typing update, similar to current chat messages.

**Metrics to Track**:
1. **Keystroke Latency**: Time from key press to display on other client
2. **Update Frequency**: How many updates per second
3. **Total Bandwidth**: Bytes sent for typing updates vs final messages
4. **Server Processing**: Time to broadcast each typing update

**Display Options**:

**Option 1: Live Latency Badge**
```
alice (typing...) ⚡0.12ms 📊1.8ms
```
Shows latency of most recent keystroke update.

**Option 2: Average Latency**
```
alice (typing...) avg 1.2ms
```
Shows average latency across all keystrokes in current draft.

**Option 3: No Display Until Sent**
Wait until message is sent, then show aggregate stats.

**Recommendation**: **Option 1 (Live Badge)** - Shows real-time performance, aligns with project goals.

### 7. Concurrency and Conflicts

**Problem**: What if two people type in the same "draft"?

**For this MVP**: Not a concern - each user has their own independent draft. Multiple people can type simultaneously and each draft is separate.

**Future**: If we want collaborative editing (Google Docs style), we'd need:
- Operational Transform (OT) or CRDTs
- Conflict resolution algorithms
- Position mapping for concurrent edits

### 8. Privacy and UX Considerations

**Privacy**:
- Users see ALL keystrokes, including typos and corrections
- More transparent but potentially uncomfortable
- Consider "composing mode" toggle?

**UX Questions**:
1. **What if user types then deletes everything?**
   - Draft appears then disappears
   - Could be confusing or annoying
   - Maybe don't clear until 2 seconds of empty state?

2. **What if 10 people are typing at once?**
   - Could fill up screen with drafts
   - Need smart ordering/priority
   - Consider collapsing older drafts

3. **Mobile keyboards?**
   - Autocorrect sends different events
   - May need mobile-specific handling

## Proposed Implementation Plan

### Phase 1: MVP (Separate Branch)

**Goal**: Get basic keystroke streaming working

1. **New Message Type**:
   - Add `typing` message type to protocol
   - Full state updates (Option A)
   - Include sender RTL for latency

2. **Client Changes**:
   - Add `onInput` handler to message input
   - Throttle sends to 50ms
   - Generate unique draft ID on first keystroke
   - Send typing update on each throttled interval

3. **Server Changes**:
   - Handle `typing` messages
   - Broadcast to other clients (not sender)
   - Add server timestamps
   - Log typing events separately (optional)

4. **Display**:
   - Show drafts above sent messages
   - Style differently (lighter, italic)
   - Display latency badge (⚡ server, 📊 E2E)
   - Clear draft when final message sent

5. **State Management**:
   - Track drafts per client
   - Timeout and clear after 5s inactivity
   - Smooth transition when sent

### Phase 2: Optimization

1. **Metrics Collection**:
   - Log keystroke latencies to CSV
   - Measure bandwidth usage
   - Compare throttle intervals (50ms vs 100ms vs 200ms)

2. **Performance Tuning**:
   - Adjust throttle interval based on data
   - Consider delta updates if bandwidth is issue
   - Optimize state updates

3. **UX Refinement**:
   - Better animations
   - Handle edge cases (rapid delete/retype)
   - Mobile keyboard support

### Phase 3: Advanced Features

1. **Smart Throttling**:
   - Faster updates for short messages
   - Slower for long messages
   - Burst detection

2. **Analytics**:
   - Per-character latency distribution
   - Typing speed correlation with latency
   - Network condition detection

## Expected Performance

**Assumptions**:
- Average typing speed: 60 WPM = ~5 characters/second
- With 50ms throttle: 20 updates/second max
- Average message: 50 characters

**Without Throttle**:
- 5 chars/sec × 2 clients = 10 messages/sec baseline
- Burst typing could hit 20+ chars/sec = 40+ messages/sec

**With 50ms Throttle**:
- Max 20 updates/sec per user
- 2 users typing simultaneously = 40 updates/sec
- Much more predictable load

**Server Processing**:
- Current: ~0.1-0.2ms per message
- Typing: Same processing per update
- Load scales linearly with update frequency

**Bandwidth**:
- Average typing update: ~200 bytes (JSON)
- 20 updates/sec = 4KB/sec per user
- Very manageable on modern networks

## Alternative Approaches

### 1. Coalescing Window
Collect keystrokes for 100ms, send as batch:
```typescript
interface TypingBatch {
  keystrokes: Array<{char: string, timestamp: string}>;
}
```
**Pros**: More latency data per message
**Cons**: More complex, harder to measure per-keystroke latency

### 2. WebRTC Data Channel
Use peer-to-peer WebRTC instead of WebSocket:
**Pros**: Lower latency (no server hop)
**Cons**: Much more complex, loses centralized logging

### 3. Server-Sent Events (SSE)
One-way streaming from server:
**Pros**: Efficient for one-way updates
**Cons**: Still need WebSocket for sending, added complexity

## Open Questions

1. **Should we measure latency for every keystroke or just sampled ones?**
   - Every keystroke: More data, more overhead
   - Sampled: Less accurate, lighter weight

2. **Should typing updates be logged to CSV?**
   - Useful for analysis
   - Could generate huge log files
   - Maybe separate log file or sampling?

3. **How to handle very fast typers (100+ WPM)?**
   - May exceed throttle rate
   - Could cause noticeable lag
   - Adaptive throttling?

4. **Should AIs use the same protocol?**
   - AIs could stream responses keystroke-by-keystroke
   - Or word-by-word for better semantics
   - Interesting symmetry

## Success Metrics

1. **Latency**: Per-keystroke latency < 5ms on localhost
2. **Smoothness**: No visible stuttering or lag in display
3. **Bandwidth**: < 10KB/sec per active typist
4. **Server Load**: Server processing stays < 1ms per update
5. **UX**: Feels immediate and responsive

## References

- Google Docs: Operational Transform
- Figma: CRDT for collaborative editing
- Teletype for Atom: Real-time collaborative editing
- SubEthaEdit: Early collaborative editor

## Next Steps

1. Create feature branch: `feature/realtime-typing`
2. Implement basic typing message protocol
3. Add throttled input handler
4. Update server to broadcast typing messages
5. Add draft message display
6. Test with 2 browsers
7. Measure latency and tune throttle interval
