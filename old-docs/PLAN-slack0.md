# Plan: Transform Slack-App into Real Chat Interface

## Overview

Convert slack-app from a reverse-chronological event feed into a proper chat application where each entity (Account, Contact, Opportunity, etc.) has an associated discussion thread. Users can type messages that appear in both slack-app and sf-app.

## Current State

**slack-app:**
- Displays events in reverse-chronological order (newest at top)
- Date dividers separate events by day
- Events include system-generated updates (create, update, delete) and document diffs
- Read-only display - no user interaction beyond viewing

**sf-app DetailView:**
- SlackSection shows event feed for the entity
- Currently displays same system events
- No user-generated messages

## Desired State

**slack-app:**
- Chat-style interface with messages at bottom
- Text input at bottom of each channel
- Auto-scroll to latest message
- Mix of system events and user messages
- Real-time updates
- Message composition with simple formatting

**sf-app DetailView:**
- SlackSection shows discussion thread
- Mix of system events and user chat messages
- Chronological order (oldest to newest)
- "View in Slack" opens slack-app to that channel

## Architecture

### 1. Message Storage

**Option A: Extend Event System (Recommended)**
- Add new event type: `type: 'message'`
- Store in existing event log infrastructure
- Benefits:
  - Reuses existing event infrastructure
  - Maintains chronological ordering with system events
  - Single source of truth for all activity
  - Already has entity_id association

**Event structure:**
```typescript
{
  id: "evt_...",
  type: "message",
  entity_type: "Account", // or Contact, Opportunity, etc.
  entity_id: "acc_01...",
  status: "applied",
  timestamp: "2025-10-13T...",
  data: {
    author: "user", // vs "system"
    text: "This is my message",
    author_name: "Current User", // Could be from env/config
  }
}
```

**Option B: Separate Messages Table**
- Create new SQLite table for messages
- Separate from events
- Benefits:
  - Cleaner separation of concerns
  - Different schema optimized for messages
- Drawbacks:
  - Need to merge/interleave with events for display
  - More complex to query chronologically

**Decision: Go with Option A** - simpler, reuses infrastructure, maintains single timeline

### 2. API Endpoints

#### POST /api/messages
Create a new message for an entity.

**Request:**
```json
{
  "entity_id": "acc_01k7fpbvjh6yb337y96q1ttyd2",
  "entity_type": "Account",
  "text": "Just had a great call with them!",
  "author": "user",
  "author_name": "Sales Rep"
}
```

**Response:**
```json
{
  "message_id": "evt_01...",
  "timestamp": "2025-10-13T22:45:00.000Z",
  "status": "applied"
}
```

**Implementation:**
- Validate entity exists
- Validate text is not empty (trim whitespace)
- Create event with type='message'
- Return immediately (non-blocking)
- Broadcast via WebSocket for real-time updates

### 3. Display Changes

#### Message Ordering

**Current:** Newest first (reverse chronological)
```
Today
- Event 3 (latest)
- Event 2
- Event 1
```

**New:** Oldest first (chronological, chat-style)
```
Yesterday
- Event 1
- Event 2

Today
- Event 3
- Message 1
- Message 2 (latest)
```

#### Auto-scroll Behavior

**On mount:**
- Scroll to bottom to show latest messages

**On new message:**
- If user is near bottom (within 100px): auto-scroll to bottom
- If user scrolled up: show "New messages" indicator, don't auto-scroll

**Implementation:**
```typescript
const messagesEndRef = useRef<HTMLDivElement>(null);
const messagesContainerRef = useRef<HTMLDivElement>(null);

const scrollToBottom = () => {
  messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
};

const isNearBottom = () => {
  const container = messagesContainerRef.current;
  if (!container) return true;

  const threshold = 100; // pixels from bottom
  return container.scrollHeight - container.scrollTop - container.clientHeight < threshold;
};

useEffect(() => {
  // On new messages
  if (isNearBottom()) {
    scrollToBottom();
  } else {
    setShowNewMessageIndicator(true);
  }
}, [events]);
```

### 4. UI Components

#### Message Input Component

**Location:** Bottom of messages area, fixed position

**Features:**
- Text input (textarea for multi-line)
- Send button
- Enter to send, Shift+Enter for new line
- Disabled state while sending
- Character limit (e.g., 2000 chars)
- Loading indicator

**Component structure:**
```tsx
<div className="message-input-container">
  <textarea
    className="message-input"
    placeholder="Type a message..."
    value={messageText}
    onChange={(e) => setMessageText(e.target.value)}
    onKeyDown={handleKeyDown}
    disabled={sending}
  />
  <button
    className="send-button"
    onClick={handleSend}
    disabled={!messageText.trim() || sending}
  >
    Send
  </button>
</div>
```

#### Message Display

**System events (existing):**
```tsx
<div className="message system-event">
  <div className="message-avatar">✏️</div>
  <div className="message-content">
    <div className="message-header">
      <span className="message-author">System Updated</span>
      <span className="message-time">03:43 PM</span>
    </div>
    <div className="message-text">Update Account</div>
    {diff && <div className="diff-container">...</div>}
  </div>
</div>
```

**User messages (new):**
```tsx
<div className="message user-message">
  <div className="message-avatar">👤</div>
  <div className="message-content">
    <div className="message-header">
      <span className="message-author">Sales Rep</span>
      <span className="message-time">03:45 PM</span>
    </div>
    <div className="message-text">
      Just had a great call with them!
    </div>
  </div>
</div>
```

### 5. Real-time Updates

**WebSocket integration:**
- Listen for message events
- Append to local state when received
- Trigger scroll/indicator logic

```typescript
useEffect(() => {
  const ws = new WebSocket('ws://localhost:9600');

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);

    if (data.type === 'new_message') {
      // Append to events list
      setEvents(prev => [...prev, data.message]);
    }
  };

  return () => ws.close();
}, []);
```

### 6. SF-App Integration

**SlackSection changes:**
- Display messages in chronological order (same as slack-app)
- Mix user messages with system events
- User messages show author name
- "View in Slack" button opens slack-app to channel

**Message rendering:**
```tsx
{event.type === 'message' ? (
  <div className="event-message user-message">
    <div className="event-avatar">
      <span className="avatar-emoji">👤</span>
    </div>
    <div className="event-content">
      <div className="event-header">
        <span className="event-author">{event.data.author_name}</span>
        <span className="event-time">{formatTime(event.timestamp)}</span>
      </div>
      <div className="event-text">{event.data.text}</div>
    </div>
  </div>
) : (
  // Existing system event rendering
)}
```

## Implementation Plan

### Phase 1: Backend - Message API
1. Add POST /api/messages endpoint
2. Validate entity exists before creating message
3. Create event with type='message'
4. Update WebSocket broadcast to include new messages
5. Test message creation via curl

**Files to modify:**
- `src/api.ts` - add message endpoint

### Phase 2: Slack-App - Message Input
1. Create MessageInput component
2. Add to bottom of messages area
3. Implement send functionality (POST to /api/messages)
4. Handle loading states and errors
5. Clear input after send

**Files to modify:**
- `slack-app/src/App.tsx` - add message input
- `slack-app/src/App.css` - style message input

### Phase 3: Slack-App - Display Reordering
1. Reverse event order (oldest first)
2. Add ref to messages end
3. Implement auto-scroll logic
4. Add "New messages" indicator
5. Update date dividers for chronological order

**Files to modify:**
- `slack-app/src/App.tsx` - reverse order, scroll logic

### Phase 4: Slack-App - Message Display
1. Add message type detection
2. Render user messages differently from system events
3. Style user messages distinctly
4. Test with mix of messages and events

**Files to modify:**
- `slack-app/src/App.tsx` - conditional rendering
- `slack-app/src/App.css` - user message styles

### Phase 5: SF-App - Slack Section Updates
1. Update SlackSection to display messages
2. Render user messages with proper styling
3. Ensure chronological order
4. Test integration

**Files to modify:**
- `sf-app/src/components/SlackSection.tsx` - message rendering
- `sf-app/src/components/SlackSection.css` - message styles

### Phase 6: Real-time Updates (Optional Enhancement)
1. Add WebSocket listener in slack-app
2. Append new messages to state
3. Trigger scroll on new messages
4. Add typing indicators (future enhancement)

**Files to modify:**
- `slack-app/src/App.tsx` - WebSocket integration

## Design Considerations

### User Identity

**Problem:** We don't have user authentication yet.

**Solution (for now):**
- Hardcode author as "User" or "Sales Rep"
- Add author_name field to message API
- Future: Add proper auth and user management

### Message Persistence

**Current:** Events stored in daily JSON files in `vault/_logs/YYYY-MM-DD.json`

**Considerations:**
- Messages mixed with system events
- Query performance for long histories
- Need to load multiple days for long threads

**Future enhancements:**
- Add message indexing
- Cache recent messages in memory
- Paginate old messages (load more button)

### Empty States

**No messages yet:**
```
<div className="empty-state">
  <p>No messages yet. Start the conversation!</p>
</div>
```

**Loading:**
```
<div className="loading-state">
  <p>Loading messages...</p>
</div>
```

### Error Handling

**Message send failure:**
- Show error toast/notification
- Keep text in input (don't clear)
- Allow retry

**Connection lost:**
- Show banner at top: "Disconnected - trying to reconnect..."
- Queue messages locally
- Send when reconnected

## Testing Strategy

### Manual Testing

1. **Message creation:**
   - Type message and send
   - Verify appears in slack-app
   - Verify appears in sf-app SlackSection
   - Check event log file

2. **Ordering:**
   - Create several messages
   - Verify chronological order (oldest first)
   - Check date dividers are correct

3. **Auto-scroll:**
   - Scroll up in long thread
   - Send new message
   - Verify doesn't auto-scroll
   - Scroll to bottom
   - Send another message
   - Verify auto-scrolls

4. **Mixed content:**
   - Create message
   - Edit document (system event)
   - Create another message
   - Verify proper interleaving

### Edge Cases

- Empty message (whitespace only) - should be rejected
- Very long message - should truncate or reject
- Special characters in message - should escape properly
- Rapid succession of messages - should handle gracefully
- Entity doesn't exist - should return 404

## Future Enhancements

### Short-term:
- Markdown support in messages (bold, italic, links)
- @mentions of other entities
- Emoji picker
- Edit/delete messages
- Message reactions
- File attachments

### Long-term:
- Typing indicators
- Read receipts
- User avatars
- User presence (online/offline)
- Message search
- Thread replies
- Direct messages between users
- Message notifications

## Visual Design

### Color Scheme (consistent with existing dark theme)

**User messages:**
- Background: `#1a0060` (slightly lighter than system events)
- Border: `#4a1a70` (purple accent)
- Text: `#e0e0e0`
- Author: `#a855f7` (purple for users)

**System events:**
- Keep existing styling
- Background: `#0f0055`
- Border: none (or subtle)
- Text: `#d0d0d0`

**Message input:**
- Background: `#0a0040`
- Border: `#2a0070`
- Focus border: `#6b21a8` (bright purple)
- Text: `#e0e0e0`
- Placeholder: `#808080`

### Layout

```
┌─────────────────────────────────────┐
│ Channel Header                       │
├─────────────────────────────────────┤
│                                      │
│  Messages Area (scrollable)          │
│                                      │
│  Yesterday                           │
│  [System Event]                      │
│  [User Message]                      │
│                                      │
│  Today                               │
│  [System Event]                      │
│  [User Message]                      │
│  [User Message] ← latest             │
│                                      │
├─────────────────────────────────────┤
│ Message Input                        │
│ ┌─────────────────────────────┐     │
│ │ Type a message...           │[Send]│
│ └─────────────────────────────┘     │
└─────────────────────────────────────┘
```

## Success Criteria

✅ Users can type messages in slack-app
✅ Messages appear immediately after sending
✅ Messages display chronologically (oldest first)
✅ Auto-scroll works correctly
✅ Messages appear in sf-app SlackSection
✅ System events and user messages are visually distinct
✅ "View in Slack" button works from sf-app
✅ Empty/loading states display properly
✅ Error handling works (failed sends, etc.)

## Risk & Mitigation

**Risk:** Performance with very long message threads
**Mitigation:** Implement pagination/virtual scrolling if needed

**Risk:** Messages not appearing in real-time
**Mitigation:** Add polling fallback if WebSocket fails

**Risk:** Lost messages during network issues
**Mitigation:** Implement retry logic with exponential backoff

**Risk:** Confusing mix of system events and messages
**Mitigation:** Clear visual distinction between types

## Timeline Estimate

- Phase 1 (Backend): 30 minutes
- Phase 2 (Input): 30 minutes
- Phase 3 (Reordering): 30 minutes
- Phase 4 (Display): 30 minutes
- Phase 5 (SF-App): 20 minutes
- Testing & Polish: 20 minutes

**Total: ~3 hours**

## Open Questions

1. Should we show avatar images or just emoji/initials?
   - **Decision:** Start with emoji (👤 for users), can add images later

2. Should messages be editable/deletable?
   - **Decision:** Not in v1, add later if needed

3. How to handle very long messages?
   - **Decision:** 2000 char limit, show character count

4. Should we support markdown formatting?
   - **Decision:** Plain text for v1, add markdown later

5. How to identify the current user?
   - **Decision:** Use "User" or env variable for now, add auth later
