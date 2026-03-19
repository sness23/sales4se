# Plan: Topic-Based Conversations in Channels

## Overview

Transform comms-app from traditional Slack-style channels into topic-based conversations. Each channel (including DMs and AI chats) can contain multiple topics, with the main channel conversation acting as the "current" topic until archived.

## Core Concept

- Channels start with a single "main conversation"
- When user clicks "New Topic" button or presses Ctrl+Enter, the current conversation is:
  1. Summarized by AI into a 3-word title
  2. Saved to disk as a topic with timestamped filename
  3. Cleared from the main view
- Topics appear nested under their parent channel in the sidebar
- Users can switch between main conversation and archived topics

## User Experience Flow

### Creating a Topic

1. User is in #general channel with an active conversation
2. User clicks "New Topic" button or presses Ctrl+Enter
3. System sends current conversation to AI for summarization
4. AI returns 3-word summary (e.g., "Fix login bug")
5. Current conversation is saved as `vault/chats/topics/general_oct1525_0342_fix-login-bug.json`
6. Topic appears in sidebar under #general:
   ```
   📢 #general
     └─ Fix login bug (Oct 15, 3:42 AM)
   ```
7. Main conversation is cleared, ready for new messages
8. **All users currently viewing #general are automatically switched to the new topic**
9. User can now start a new conversation in the #general main channel

### Viewing Old Topics

1. User clicks on "Fix login bug" in sidebar
2. Message area shows the archived conversation
3. Topic indicator appears at top: "📌 Topic: Fix login bug"
4. User can still add messages to this topic
5. New messages append to the topic file
6. Topic remains in sidebar (sorted by creation time, not activity)

### Channel Behavior

- Clicking channel name (e.g., #general) shows the current main conversation
- Main conversation is ephemeral until archived as a topic
- Active channel/topic has inverted background color in sidebar

## Data Structures

### Topic ID Format
```typescript
topic_<ulid>
```

Example: `topic_01JQWXYZ9876543210ABCDEFGH`

### Topic File Naming Convention
```
vault/chats/topics/{channel}_{timestamp}_{slug}.json
```

Components:
- `{channel}`: Channel name (e.g., `general`, `dm-alice-bob`, `ai-cohere`)
- `{timestamp}`: `mmmddyy_hhmm` format (e.g., `oct1525_0342` for October 15, 2025, 3:42 AM)
- `{slug}`: Kebab-cased 3-word AI summary (e.g., `fix-login-bug`)

Examples:
- `vault/chats/topics/general_oct1525_0342_fix-login-bug.json`
- `vault/chats/topics/dm-alice-bob_nov0125_1523_weekend-plans-discussion.json`
- `vault/chats/topics/ai-cohere_dec2525_0901_refactor-api-code.json`

### Topic JSON Structure
```json
{
  "topicId": "topic_01JQWXYZ9876543210ABCDEFGH",
  "channelId": "general",
  "title": "Fix login bug",
  "createdAt": "2025-10-15T03:42:00.000Z",
  "messages": [
    {
      "id": "msg_...",
      "channel_id": "general",
      "author": "user",
      "author_name": "alice",
      "text": "The login page is broken",
      "timestamp": "2025-10-15T03:35:12.345Z"
    }
    // ... more messages
  ]
}
```

### Channel State Enhancement
Current channels maintain their existing structure, but the UI treats them as the "active/main" conversation until archived.

## UI Changes

### Sidebar Changes

**Before:**
```
📢 #general
👤 Alice
🤖 Cohere
```

**After:**
```
📢 #general
  └─ Fix login bug (Oct 15, 3:42 AM)
  └─ New feature ideas (Oct 14, 2:15 PM)
👤 Alice
  └─ Weekend plans discussion (Nov 1, 3:23 PM)
🤖 Cohere
  └─ Refactor API code (Dec 25, 9:01 AM)
```

**Visual Indicators:**
- Active channel/topic: Inverted background color
- Topics indented under parent channel
- Topics sorted by creation time (newest first)

### Message Area Changes

**Main Channel View:**
- Standard message view (no changes when in main conversation)
- "New Topic" button in header or toolbar
- Ctrl+Enter keyboard shortcut active

**Topic View:**
- Topic indicator at top: "📌 Topic: Fix login bug"
- Full conversation from topic file
- Can still send new messages (appends to topic)
- "New Topic" button disabled (Ctrl+Enter does nothing)

### New Topic Button

Location options:
1. In channel header next to channel name
2. As a toolbar button above message input
3. As floating action button

Design:
- Icon: ➕ or 📝
- Text: "New Topic"
- Tooltip: "Archive current conversation and start new topic (Ctrl+Enter)"

## Backend Changes

### API Endpoints

#### POST `/api/channels/:channelId/topics`
Create new topic from current conversation.

**Request:**
```json
{
  "messages": [...current conversation messages...]
}
```

**Response:**
```json
{
  "topicId": "topic_01JQW...",
  "title": "Fix login bug",
  "filename": "general_oct1525_0342_fix-login-bug.json",
  "createdAt": "2025-10-15T03:42:00.000Z"
}
```

**Process:**
1. Validate channel exists
2. Send messages to AI for summarization
3. Generate topic ID (ULID with `topic_` prefix)
4. Create filename with timestamp and slugified title
5. Write topic JSON to `vault/chats/topics/`
6. Return topic metadata

#### GET `/api/channels/:channelId/topics`
List all topics for a channel.

**Response:**
```json
{
  "topics": [
    {
      "topicId": "topic_01JQW...",
      "title": "Fix login bug",
      "createdAt": "2025-10-15T03:42:00.000Z",
      "messageCount": 15
    }
  ]
}
```

#### GET `/api/topics/:topicId`
Get topic details and messages.

**Response:**
```json
{
  "topicId": "topic_01JQW...",
  "channelId": "general",
  "title": "Fix login bug",
  "createdAt": "2025-10-15T03:42:00.000Z",
  "messages": [...]
}
```

#### POST `/api/topics/:topicId/messages`
Add message to existing topic.

**Request:**
```json
{
  "author": "user",
  "author_name": "alice",
  "text": "I think I found the fix!"
}
```

**Response:**
```json
{
  "id": "msg_...",
  "timestamp": "2025-10-15T04:12:34.567Z"
}
```

### AI Summarization Service

**Function:** `summarizeToThreeWords(messages: ChatMessage[]): Promise<string>`

**Input:** Array of chat messages
**Output:** 3-word summary (e.g., "Fix login bug")

**Implementation:**
- Use existing Cohere/Claude integration
- Prompt: "Summarize this conversation in exactly 3 words. Be concise and descriptive."
- Fallback: If AI fails or returns invalid format, use "New topic {timestamp}"

**Example Prompt:**
```
Summarize the following conversation in exactly 3 words.
The summary should be descriptive and capture the main topic.
Return only the 3 words, nothing else.

Conversation:
[Alice]: The login page is broken
[Bob]: I'm seeing the same issue
[Alice]: It started after the last deploy
[Bob]: Should we rollback?
```

**Expected Response:** "Login page broken" or "Fix login bug"

### File Management

**Directory Structure:**
```
vault/chats/
  ├── topics/
  │   ├── general_oct1525_0342_fix-login-bug.json
  │   ├── general_oct1425_1415_new-feature-ideas.json
  │   ├── dm-alice-bob_nov0125_1523_weekend-plans-discussion.json
  │   └── ai-cohere_dec2525_0901_refactor-api-code.json
  ├── chat_<id>.json (existing channel/DM files)
  └── chat_<id>.md (existing markdown mirrors)
```

**Markdown Mirror for Topics:**
Create matching `.md` files for topics:
```
vault/chats/topics/general_oct1525_0342_fix-login-bug.md
```

Format:
```markdown
# Topic: Fix login bug

**Channel:** #general
**Created:** October 15, 2025, 3:42 AM
**Topic ID:** topic_01JQWXYZ9876543210ABCDEFGH

---

## Alice (10/15/2025, 3:35:12 AM)

The login page is broken

---

## Bob (10/15/2025, 3:37:45 AM)

I'm seeing the same issue
```

## Frontend Changes

### New Components

#### `TopicList.tsx`
Display topics nested under channel in sidebar.

**Props:**
```typescript
interface TopicListProps {
  channelId: string
  topics: Topic[]
  activeTopicId?: string
  onTopicClick: (topicId: string) => void
}
```

#### `TopicIndicator.tsx`
Show topic title at top of message area when viewing a topic.

**Props:**
```typescript
interface TopicIndicatorProps {
  title: string
  createdAt: string
  onBackToChannel?: () => void
}
```

### Modified Components

#### `App.tsx`
- Add topic state management
- Handle Ctrl+Enter for new topic creation
- Distinguish between channel view and topic view
- Fetch topics on channel selection
- Update message fetching to support topics

#### `Sidebar.tsx`
- Render nested topic lists under channels
- Update active state logic (channel vs topic)
- Add expand/collapse for topic lists (if needed)

#### `MessageArea.tsx`
- Show TopicIndicator when viewing topic
- Disable "New Topic" button when in topic view
- Update message submission to post to correct endpoint

### State Management

**New State:**
```typescript
const [currentView, setCurrentView] = useState<{
  type: 'channel' | 'topic'
  id: string
}>({ type: 'channel', id: 'general' })

const [topicsByChannel, setTopicsByChannel] = useState<Record<string, Topic[]>>({})

interface Topic {
  topicId: string
  channelId: string
  title: string
  createdAt: string
  messageCount: number
}
```

**Navigation Logic:**
- `currentView.type === 'channel'` → Fetch messages from `/api/channels/:id/messages`
- `currentView.type === 'topic'` → Fetch messages from `/api/topics/:id`

## Implementation Steps

### Phase 1: Backend Foundation
1. ✅ Create `vault/chats/topics/` directory
2. ✅ Implement AI summarization service
3. ✅ Add `POST /api/channels/:channelId/topics` endpoint
4. ✅ Add `GET /api/channels/:channelId/topics` endpoint
5. ✅ Add `GET /api/topics/:topicId` endpoint
6. ✅ Add `POST /api/topics/:topicId/messages` endpoint
7. ✅ Implement topic file creation (JSON + Markdown)
8. ✅ Add timestamp formatting utility (`oct1525_0342`)

### Phase 2: Frontend UI
1. ✅ Create `TopicList` component
2. ✅ Create `TopicIndicator` component
3. ✅ Update `Sidebar` to show nested topics
4. ✅ Add "New Topic" button to UI
5. ✅ Implement Ctrl+Enter keyboard shortcut
6. ✅ Add topic state management to App.tsx
7. ✅ Update message fetching logic for topics

### Phase 3: Integration
1. ✅ Wire up "New Topic" button to API
2. ✅ Implement topic switching in sidebar
3. ✅ Update message posting to support topics
4. ✅ Add loading states for AI summarization
5. ✅ Add error handling (AI fails, network errors)
6. ✅ Test with channels, DMs, and AI chats

### Phase 4: Polish
1. ✅ Add expand/collapse for topic lists (optional)
2. ✅ Add topic search/filter (optional)
3. ✅ Add topic deletion (optional)
4. ✅ Add topic renaming (optional)
5. ✅ Add animations for topic creation
6. ✅ Performance optimization for large topic lists

## Migration Strategy

**Early Dev Mode:** Delete all existing conversations
- Clear `vault/chats/` directory (except `topics/` subdirectory)
- Start fresh with new topic-based system
- No migration needed

## Open Questions & Decisions

### Resolved
- ✅ Each topic in separate file
- ✅ ULID-based topic IDs
- ✅ Topics nested under channels in sidebar
- ✅ Active topic gets inverted background
- ✅ Clicking channel shows main conversation
- ✅ AI summarization on "New Topic" click
- ✅ Topics need first message before appearing
- ✅ DMs get topic support
- ✅ Delete existing conversations
- ✅ No limit on topics per channel
- ✅ Timestamp in filename (`oct1525_0342`)
- ✅ AI chats get topic support
- ✅ Topics sorted by creation time
- ✅ Ctrl+Enter only in main conversation
- ✅ Fallback naming if AI fails
- ✅ Topic indicator when viewing topic

### Still To Decide
- ❓ Should topics auto-collapse in sidebar after certain count (e.g., show last 10)?
- ❓ Should we show unread indicator on topics?
- ❓ Should we track "last viewed" timestamp for topics?
- ❓ Should there be a "pin" feature for important topics?
- ❓ Should topics be deletable, or archive-only?
- ❓ Should we support topic renaming (override AI summary)?
- ❓ Maximum conversation length before forcing topic creation?
- ❓ Should topic creation be undoable (undo last 30 seconds)?

## Technical Considerations

### Multi-User Synchronization
- When a user creates a new topic via "New Topic" button:
  1. Backend broadcasts `new_topic` event via WebSocket to all connected clients
  2. Event includes: `channelId`, `topic` metadata (topicId, title, createdAt)
  3. Each client receives the event and checks if they're currently viewing that channel
  4. If viewing the channel, client automatically switches to the new topic
  5. If viewing a different channel/topic, client only updates the sidebar topic list
- This ensures all users "follow" the conversation to the new topic seamlessly
- Users can manually navigate back to the main channel if desired

### Performance
- Topic lists could grow very large (100s per channel)
- Consider pagination or virtualization for sidebar
- Lazy-load topic messages (only fetch when clicked)
- Cache topic metadata in memory

### AI Rate Limiting
- Summarization calls AI on every "New Topic" click
- Could hit rate limits with heavy usage
- Consider: queue, debounce, or local summarization fallback

### Concurrent Topic Creation
- What if two users create topic simultaneously?
- Timestamps could collide within same minute
- Solution: ULID in filename ensures uniqueness

### File System Limits
- Thousands of files in `topics/` directory
- May need subdirectories by date: `topics/2025/10/`
- Or by channel: `topics/general/`, `topics/dm-alice-bob/`

## Success Metrics

- ✅ Can create new topic in any channel type
- ✅ AI summarization works 95%+ of the time
- ✅ Topics persist correctly to disk
- ✅ Can switch between topics and main channel
- ✅ Can post messages to both topics and main channel
- ✅ Sidebar correctly shows topic hierarchy
- ✅ Active state visually clear
- ✅ Ctrl+Enter works in main channel only
- ✅ "New Topic" button disabled in topic view

## Future Enhancements

- Topic analytics (most active, longest, etc.)
- Topic export (download as PDF/MD)
- Topic sharing (link to specific topic)
- Topic threading (sub-topics?)
- Topic tags/labels
- Topic full-text search
- Topic merge/split tools
- Topic templates (e.g., "Bug Report", "Feature Request")
