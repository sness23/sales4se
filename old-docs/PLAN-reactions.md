# Emoji Reactions Implementation Plan

## Overview
Add emoji reactions to messages in the slack-app, similar to Slack/Discord. Users can react with a heart by default or open an emoji picker to select any emoji.

## Goals
- Allow users to add emoji reactions to any message
- Provide quick access to heart emoji (most common reaction)
- Support full emoji picker for any other emoji
- Show reaction counts and which users reacted
- Real-time updates via WebSocket when reactions are added/removed
- Support reactions on both channel messages and entity event messages

## Architecture

### Database Schema

#### New Table: `reactions`
```sql
CREATE TABLE reactions (
  id TEXT PRIMARY KEY,                    -- reaction_ulid
  message_id TEXT NOT NULL,               -- References messages.id or events.event_id
  message_type TEXT NOT NULL,             -- 'channel' or 'entity'
  user_id TEXT NOT NULL,                  -- User who reacted
  emoji TEXT NOT NULL,                    -- Emoji unicode or shortcode (e.g., "❤️" or ":heart:")
  timestamp TEXT NOT NULL,                -- ISO 8601 timestamp
  UNIQUE(message_id, user_id, emoji)      -- User can only react once per emoji per message
);

CREATE INDEX idx_reactions_message ON reactions(message_id);
CREATE INDEX idx_reactions_user ON reactions(user_id);
```

**Design Decisions:**
- One user can add multiple different emoji reactions to the same message
- Same user cannot add the same emoji twice (UNIQUE constraint)
- Reactions are tied to message_id (works for both channel messages and entity events)

### API Endpoints

#### POST `/api/reactions`
Add a reaction to a message.

**Request Body:**
```json
{
  "message_id": "msg_abc123",
  "message_type": "channel",  // or "entity"
  "emoji": "❤️"
}
```

**Response:**
```json
{
  "reaction": {
    "id": "reaction_ulid",
    "message_id": "msg_abc123",
    "message_type": "channel",
    "user_id": "user_123",
    "emoji": "❤️",
    "timestamp": "2025-10-17T12:00:00Z"
  }
}
```

#### DELETE `/api/reactions/:id`
Remove a reaction.

**Response:**
```json
{
  "success": true
}
```

#### GET `/api/reactions?message_id=msg_abc123`
Get all reactions for a specific message.

**Response:**
```json
{
  "reactions": [
    {
      "id": "reaction_ulid1",
      "message_id": "msg_abc123",
      "emoji": "❤️",
      "user_id": "user_123",
      "user_name": "John Doe",
      "timestamp": "2025-10-17T12:00:00Z"
    },
    {
      "id": "reaction_ulid2",
      "message_id": "msg_abc123",
      "emoji": "👍",
      "user_id": "user_456",
      "user_name": "Jane Smith",
      "timestamp": "2025-10-17T12:01:00Z"
    }
  ],
  "aggregated": {
    "❤️": {
      "count": 1,
      "users": ["John Doe"]
    },
    "👍": {
      "count": 1,
      "users": ["Jane Smith"]
    }
  }
}
```

### WebSocket Events

#### `reaction_added`
Broadcast when a user adds a reaction.

```json
{
  "type": "reaction_added",
  "reaction": {
    "id": "reaction_ulid",
    "message_id": "msg_abc123",
    "message_type": "channel",
    "emoji": "❤️",
    "user_id": "user_123",
    "user_name": "John Doe",
    "timestamp": "2025-10-17T12:00:00Z"
  }
}
```

#### `reaction_removed`
Broadcast when a user removes a reaction.

```json
{
  "type": "reaction_removed",
  "reaction_id": "reaction_ulid",
  "message_id": "msg_abc123",
  "message_type": "channel"
}
```

### Frontend Components

#### 1. `ReactionBar` Component
Display reactions under each message.

**Props:**
- `messageId: string` - The message ID
- `messageType: 'channel' | 'entity'` - Type of message
- `reactions: Reaction[]` - Array of reactions
- `currentUserId: string` - Current user's ID

**Features:**
- Group reactions by emoji with counts
- Highlight reactions from current user
- Click reaction to add/remove (toggle)
- Show tooltip with list of users who reacted
- Quick heart button always visible
- "+" button to open emoji picker

**Layout:**
```
[❤️ 3] [👍 1] [😂 2] [+ Add Reaction]
```

#### 2. `EmojiPicker` Component
Use `emoji-picker-react` library for emoji selection.

**Features:**
- Opens in a popover/modal when clicking "+ Add Reaction"
- Search emojis by name
- Recently used emojis section
- Categories (Smileys, People, Nature, Food, etc.)

#### 3. Integration with Message Components
Update existing message components to include `ReactionBar`:

```tsx
<div className="message">
  <div className="message-avatar">...</div>
  <div className="message-content">
    <div className="message-header">...</div>
    <div className="message-text">...</div>
    {/* NEW: Add reaction bar */}
    <ReactionBar
      messageId={msg.id}
      messageType="channel"
      reactions={msg.reactions || []}
      currentUserId={user.id}
    />
  </div>
</div>
```

## Implementation Steps

### Phase 1: Backend Setup (2-3 hours)

1. **Database Migration**
   - Create `reactions` table in SQLite
   - Add migration script in `api-app/migrations/`

2. **API Endpoints**
   - `POST /api/reactions` - Add reaction
   - `DELETE /api/reactions/:id` - Remove reaction
   - `GET /api/reactions?message_id=X` - Get reactions for message

3. **WebSocket Broadcasts**
   - Emit `reaction_added` when reaction is created
   - Emit `reaction_removed` when reaction is deleted

4. **Helper Functions**
   - `aggregateReactions(reactions)` - Group and count reactions
   - `getUserReaction(messageId, userId, emoji)` - Check if user already reacted

### Phase 2: Frontend Setup (2-3 hours)

1. **Install Dependencies**
   ```bash
   cd slack-app
   npm install emoji-picker-react
   ```

2. **Create ReactionBar Component**
   - File: `slack-app/src/components/ReactionBar.tsx`
   - Display grouped reactions with counts
   - Handle click to add/remove reaction
   - Show tooltip with user names

3. **Create EmojiPicker Integration**
   - Wrap `emoji-picker-react` in a popover
   - Position picker above/below reaction bar
   - Handle emoji selection

4. **Update Message Components**
   - Add `reactions?: Reaction[]` to message interfaces
   - Include `<ReactionBar />` in message rendering
   - Update App.tsx to fetch and store reactions

5. **State Management**
   - Add `reactions` state to App.tsx
   - Fetch reactions when loading messages
   - Update reactions on WebSocket events

### Phase 3: Styling & UX (1-2 hours)

1. **CSS Styling**
   - Style reaction pills/bubbles
   - Highlight current user's reactions
   - Hover effects and transitions
   - Emoji picker styling

2. **Tooltips**
   - Show user names on hover
   - "You and 2 others" format

3. **Animations**
   - Fade in new reactions
   - Bounce effect when adding reaction

### Phase 4: Testing & Edge Cases (1-2 hours)

1. **Testing Scenarios**
   - Add/remove reactions
   - Multiple users reacting simultaneously
   - React with same emoji as another user
   - Remove own reaction vs. others' reactions
   - Reactions persist across page reloads

2. **Edge Cases**
   - Maximum reactions per message?
   - Rate limiting to prevent spam?
   - Reactions on deleted messages?
   - Permissions (can guests react?)

## Data Flow Example

### Adding a Reaction

1. **User clicks heart button or emoji in picker**
2. **Frontend sends POST request:**
   ```
   POST /api/reactions
   { message_id: "msg_123", message_type: "channel", emoji: "❤️" }
   ```
3. **Backend:**
   - Validates user is authenticated
   - Checks if reaction already exists (UNIQUE constraint)
   - Creates reaction in database
   - Broadcasts via WebSocket: `reaction_added`
4. **All connected clients:**
   - Receive WebSocket event
   - Update reactions state
   - Re-render ReactionBar with new reaction

### Removing a Reaction

1. **User clicks their existing reaction**
2. **Frontend sends DELETE request:**
   ```
   DELETE /api/reactions/reaction_ulid
   ```
3. **Backend:**
   - Validates user owns the reaction
   - Deletes reaction from database
   - Broadcasts via WebSocket: `reaction_removed`
4. **All connected clients:**
   - Receive WebSocket event
   - Update reactions state
   - Re-render ReactionBar without that reaction

## UI/UX Design

### Reaction Bar Layout
```
┌──────────────────────────────────────────────────┐
│ 👤 John Doe                     12:34 PM        │
│ Hey team, great work on the demo!               │
│                                                  │
│ [❤️ 3] [👍 5] [🎉 1] [+ Add Reaction]          │
└──────────────────────────────────────────────────┘
```

### Reaction Pill States
- **Default:** Gray background, emoji + count
- **Hover:** Slight scale up, show tooltip
- **Active (user reacted):** Blue/colored background
- **Tooltip:** "John, Jane, and 1 other"

### Emoji Picker
- Opens as popover positioned below "+ Add Reaction" button
- Includes search bar at top
- Recently used section
- Categorized emoji grid
- Closes on outside click or emoji selection

## Open Questions

1. **Should we limit the number of different emojis per message?**
   - Suggestion: Limit to 10 different emoji types to keep UI clean

2. **Should we show who reacted in the UI?**
   - Yes - show tooltip on hover with user names

3. **Can users remove others' reactions?**
   - No - users can only remove their own reactions

4. **Should reactions work on AI messages?**
   - Yes - treat them like any other message

5. **Should we track analytics on reactions?**
   - Future enhancement - could be useful for engagement metrics

## Future Enhancements

1. **Custom Emoji**
   - Allow uploading custom workspace emojis
   - Store in `/vault/_assets/emojis/`

2. **Reaction Keyboard Shortcuts**
   - Hover message + press number key for quick reactions
   - Example: Hover + "1" = ❤️

3. **Reaction Notifications**
   - Notify users when their messages are reacted to
   - Configurable in settings

4. **Reaction Analytics**
   - Most used emojis
   - Most reacted messages
   - Reaction trends over time

5. **Reaction Permissions**
   - Admin can disable reactions in certain channels
   - Limit guests from reacting

## Libraries & Dependencies

### Frontend
- `emoji-picker-react` (^4.x) - Full-featured emoji picker
- Built-in React state management (no additional state library needed)

### Backend
- SQLite (existing) - Store reactions
- WebSocket (existing) - Real-time updates
- ULID (existing via ulidx) - Generate reaction IDs

## Success Metrics

- Users can add/remove reactions within 1 second (including network latency)
- Reactions appear in real-time for all connected users
- No duplicate reactions from same user with same emoji
- UI remains performant with 50+ reactions on a single message
- Emoji picker loads in < 500ms

## Timeline Estimate

- **Phase 1 (Backend):** 2-3 hours
- **Phase 2 (Frontend):** 2-3 hours
- **Phase 3 (Styling):** 1-2 hours
- **Phase 4 (Testing):** 1-2 hours

**Total:** 6-10 hours for complete implementation

## References

- Slack reactions: https://slack.com/help/articles/206870317-Use-emoji-reactions
- Discord reactions: https://support.discord.com/hc/en-us/articles/360041139231-Adding-Emojis-and-Reactions
- emoji-picker-react docs: https://github.com/ealush/emoji-picker-react
