# Slack Channels Architecture

## Overview

The Slack Channels feature provides a Slack-like chat interface for real-time collaboration around CRM entities. It supports:

- **Chat Channels**: Team conversation spaces (e.g., #general, #public)
- **Object Channels**: Entity-specific channels for Accounts, Contacts, Opportunities, etc.
- **Real-time messaging**: WebSocket-based live updates
- **Persistent storage**: SQLite database for chat history

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (React)                         │
│                      slack-app/src/App.tsx                       │
│                                                                   │
│  ┌────────────┐  ┌──────────────┐  ┌─────────────────────────┐ │
│  │  Sidebar   │  │   Messages   │  │    Message Input        │ │
│  │            │  │   Display    │  │                         │ │
│  │ - Channels │  │              │  │ - Text Input            │ │
│  │ - Pinned   │  │ - Channel    │  │ - Send Button           │ │
│  │ - Recent   │  │ - Object     │  │ - Enter to Send         │ │
│  │ - Objects  │  │              │  │                         │ │
│  └────────────┘  └──────────────┘  └─────────────────────────┘ │
│                                                                   │
│  State Management:                                               │
│  - selectedChannel (string): Current channel ID                 │
│  - selectedChannelType ('channel' | 'object')                   │
│  - channelMessages (ChannelMessage[]): Current messages         │
│  - channels (Channel[]): All channels                           │
│  - entitySections (EntitySection[]): CRM entities               │
└───────────────────────────────────────────────────────────────────┘
                              │
                              │ REST API + WebSocket
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Backend API (Express)                         │
│                       src/api.ts                                 │
│                                                                   │
│  REST Endpoints:                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ GET  /api/channels                  List all channels    │  │
│  │ POST /api/channels                  Create channel       │  │
│  │ GET  /api/channels/:id/messages     Get messages         │  │
│  │ POST /api/channels/:id/messages     Send message         │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                   │
│  WebSocket Server (ws://localhost:9600):                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ - Maintains connected client set                         │  │
│  │ - Broadcasts 'channel_message' events                    │  │
│  │ - Broadcasts 'entity_changed' events                     │  │
│  └──────────────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────────────────┘
                              │
                              │ SQL Queries
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                SQLite Database (better-sqlite3)                  │
│                  vault/_logs/channels.db                         │
│                                                                   │
│  Tables:                                                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ channels                                                  │  │
│  │   - id (TEXT PRIMARY KEY)       ch_<ulid>               │  │
│  │   - name (TEXT UNIQUE)          channel-name            │  │
│  │   - created_at (TEXT)           ISO timestamp           │  │
│  │   - created_by (TEXT)           'system' | user_id      │  │
│  │   - description (TEXT)          Optional description    │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ messages                                                  │  │
│  │   - id (TEXT PRIMARY KEY)       msg_<ulid>              │  │
│  │   - channel_id (TEXT FK)        References channels.id  │  │
│  │   - author (TEXT)               user | system           │  │
│  │   - author_name (TEXT)          Display name            │  │
│  │   - text (TEXT)                 Message content         │  │
│  │   - timestamp (TEXT)            ISO timestamp           │  │
│  │                                                          │  │
│  │   INDEX: idx_messages_channel_timestamp                 │  │
│  │          ON (channel_id, timestamp)                     │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                   │
│  Default Channels:                                               │
│  - ch_general: General discussion                               │
│  - ch_public: Public announcements                              │
└───────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Channel Message Flow

```
User types message → Frontend State Update → POST /api/channels/:id/messages
                                                        │
                                                        ▼
                                          Backend validates & saves
                                                        │
                                ┌───────────────────────┴──────────────────────┐
                                ▼                                              ▼
                    INSERT into messages table                   WebSocket broadcast()
                                                                              │
                                                                              ▼
                                                            All connected clients receive
                                                                              │
                                                                              ▼
                                                            Frontend adds to channelMessages[]
                                                                              │
                                                                              ▼
                                                                      UI updates in real-time
```

### 2. Channel Selection Flow

```
User clicks channel → setSelectedChannel(id) + setSelectedChannelType('channel')
                                    │
                                    ▼
                        useEffect triggers (line 109-113)
                                    │
                                    ▼
                      fetchChannelMessages(channelId)
                                    │
                                    ▼
                 GET /api/channels/:id/messages?limit=100
                                    │
                                    ▼
              SELECT FROM messages WHERE channel_id = ? ORDER BY timestamp DESC
                                    │
                                    ▼
                      setChannelMessages(messages)
                                    │
                                    ▼
                          Messages display in UI
```

### 3. Real-time Update Flow

```
Message sent by ANY user/client
        │
        ▼
POST /api/channels/:id/messages
        │
        ▼
Backend saves to DB
        │
        ▼
broadcast({ type: 'channel_message', channel_id, message })
        │
        ├─────────────────────────────┬─────────────────────────────┐
        ▼                             ▼                             ▼
   Client A                      Client B                      Client C
WebSocket receives            WebSocket receives            WebSocket receives
        │                             │                             │
        ▼                             ▼                             ▼
Check: data.channel_id       Check: data.channel_id        Check: data.channel_id
   === selectedChannel           === selectedChannel           === selectedChannel
        │                             │                             │
        ▼                             ▼                             ▼
setChannelMessages(prev =>   setChannelMessages(prev =>    (skipped if not viewing
  [...prev, data.message])     [...prev, data.message])      this channel)
```

## Component Structure

### Frontend Components

#### App.tsx (Main Component)
- **State Variables**:
  - `channels`: List of all chat channels
  - `channelMessages`: Messages for currently selected channel
  - `selectedChannel`: ID of active channel (default: 'ch_general')
  - `selectedChannelType`: 'channel' or 'object'
  - `entitySections`: CRM entity data for object channels
  - `pinnedChannels`: User-pinned channel IDs (localStorage)
  - `messageText`: Current input field text
  - `sending`: Boolean flag for send in progress

- **Key Effects**:
  ```typescript
  // Line 94-106: Initial data load + polling
  useEffect(() => {
    fetchEvents()
    fetchAllEntities()
    fetchChannels()

    // Poll every 2 seconds
    const interval = setInterval(() => {
      fetchEvents()
      fetchAllEntities()
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  // Line 108-113: Fetch messages on channel change
  useEffect(() => {
    if (selectedChannelType === 'channel') {
      fetchChannelMessages(selectedChannel)
    }
  }, [selectedChannel, selectedChannelType])

  // Line 115-147: WebSocket connection
  useEffect(() => {
    const ws = new WebSocket('ws://localhost:9600')

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data)

      if (data.type === 'channel_message') {
        if (selectedChannelType === 'channel' &&
            data.channel_id === selectedChannel) {
          setChannelMessages(prev => [...prev, data.message])
        }
      }
    }

    return () => ws.close()
  }, [selectedChannel, selectedChannelType])
  ```

- **Key Functions**:
  - `fetchChannels()`: GET /api/channels
  - `fetchChannelMessages(channelId)`: GET /api/channels/:id/messages
  - `sendChannelMessage()`: POST /api/channels/:id/messages
  - `createChannel(name, description)`: POST /api/channels
  - `togglePinChannel(channelId)`: Add/remove from pinnedChannels
  - `getChannelInfo()`: Get display name and description for selected channel

#### NewChannelModal.tsx
- Modal for creating new channels
- Input fields: name, description
- Validates and submits to createChannel()

### Backend Implementation

#### src/db/channels.ts
```typescript
export function initializeDatabase(): Database.Database {
  // Database path: vault/_logs/channels.db
  const dbPath = path.join(process.cwd(), 'vault', '_logs', 'channels.db')

  // Create connection with WAL mode for better concurrency
  db = new Database(dbPath)
  db.pragma('journal_mode = WAL')

  // Run migrations from 001-initial.sql
  const schema = fs.readFileSync(schemaPath, 'utf8')
  db.exec(schema)

  return db
}
```

#### src/db/migrations/001-initial.sql
```sql
CREATE TABLE IF NOT EXISTS channels (
  id TEXT PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  created_at TEXT NOT NULL,
  created_by TEXT DEFAULT 'system',
  description TEXT
);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  channel_id TEXT NOT NULL,
  author TEXT NOT NULL,
  author_name TEXT NOT NULL,
  text TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  FOREIGN KEY (channel_id) REFERENCES channels(id)
);

CREATE INDEX IF NOT EXISTS idx_messages_channel_timestamp
  ON messages(channel_id, timestamp);

-- Seed default channels
INSERT OR IGNORE INTO channels (id, name, created_at, description) VALUES
  ('ch_general', 'general', datetime('now'), 'General discussion'),
  ('ch_public', 'public', datetime('now'), 'Public announcements');
```

#### src/api.ts Endpoints

**GET /api/channels** (Line 1183-1191)
```typescript
app.get("/api/channels", (req, res) => {
  const channels = channelsDb
    .prepare('SELECT * FROM channels ORDER BY name')
    .all();
  res.json({ channels });
});
```

**POST /api/channels** (Line 1197-1228)
```typescript
app.post("/api/channels", (req, res) => {
  const { name, description } = req.body;

  // Normalize channel name (lowercase, hyphenated)
  const channelName = name.trim().toLowerCase().replace(/\s+/g, '-');

  // Check for duplicates
  const existing = channelsDb
    .prepare('SELECT id FROM channels WHERE name = ?')
    .get(channelName);
  if (existing) {
    return res.status(409).json({ error: "Channel already exists" });
  }

  const id = `ch_${ulid()}`;
  const created_at = new Date().toISOString();

  channelsDb.prepare(`
    INSERT INTO channels (id, name, created_at, description)
    VALUES (?, ?, ?, ?)
  `).run(id, channelName, created_at, description || null);

  res.status(201).json({ channel: { id, name: channelName, created_at, description } });
});
```

**GET /api/channels/:id/messages** (Line 1234-1256)
```typescript
app.get("/api/channels/:id/messages", (req, res) => {
  const { id } = req.params;
  const { limit = "100", before } = req.query;

  let query = `
    SELECT * FROM messages
    WHERE channel_id = ?
    ${before ? 'AND timestamp < ?' : ''}
    ORDER BY timestamp DESC
    LIMIT ?
  `;

  const params = before
    ? [id, before, parseInt(limit)]
    : [id, parseInt(limit)];

  const messages = channelsDb.prepare(query).all(...params);

  // Reverse for chronological order (oldest first)
  res.json({ messages: messages.reverse() });
});
```

**POST /api/channels/:id/messages** (Line 1262-1307)
```typescript
app.post("/api/channels/:id/messages", (req, res) => {
  const { id } = req.params;
  const { text, author = 'user', author_name = 'User' } = req.body;

  // Validate
  if (!text || !text.trim()) {
    return res.status(400).json({ error: "text is required" });
  }

  // Verify channel exists
  const channel = channelsDb
    .prepare('SELECT id FROM channels WHERE id = ?')
    .get(id);
  if (!channel) {
    return res.status(404).json({ error: "Channel not found" });
  }

  const message_id = `msg_${ulid()}`;
  const timestamp = new Date().toISOString();
  const trimmedText = text.trim();

  // Save to database
  channelsDb.prepare(`
    INSERT INTO messages (id, channel_id, author, author_name, text, timestamp)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(message_id, id, author, author_name, trimmedText, timestamp);

  const message = {
    id: message_id,
    channel_id: id,
    author,
    author_name,
    text: trimmedText,
    timestamp
  };

  // Broadcast via WebSocket
  broadcast({
    type: 'channel_message',
    channel_id: id,
    message
  });

  res.status(201).json({ message });
});
```

#### WebSocket Server (Line 1309-1334)
```typescript
const server = createServer(app);
const wss = new WebSocketServer({ server });
const clients = new Set();

wss.on('connection', (ws) => {
  console.log('📡 WebSocket client connected');
  clients.add(ws);

  ws.on('close', () => {
    console.log('📡 WebSocket client disconnected');
    clients.delete(ws);
  });

  ws.send(JSON.stringify({
    type: 'connected',
    message: 'Connected to FS-CRM updates'
  }));
});

function broadcast(message: any) {
  const data = JSON.stringify(message);
  clients.forEach((client: any) => {
    if (client.readyState === 1) { // OPEN state
      client.send(data);
    }
  });
}
```

## Key Design Decisions

### 1. Dual Channel Types
- **Chat Channels**: Persistent team collaboration spaces
  - Stored in SQLite database
  - Real-time WebSocket delivery
  - Infinite history

- **Object Channels**: Temporary views of CRM entity events
  - Displayed from event log (vault/_logs/events/)
  - Shows CRUD operations on entities
  - 7-day retention by default

### 2. Storage Location
- **Database**: `vault/_logs/channels.db`
- **Why**: Keeps channel data separate from markdown vault, allows for fast queries
- **Alternative considered**: Store in markdown files (rejected due to performance concerns)

### 3. ID Format
- Channels: `ch_<ulid>` (e.g., `ch_01HDQE9X2K3M7Z8P1Q4R5S6T7V`)
- Messages: `msg_<ulid>` (e.g., `msg_01HDQE9X2K3M7Z8P1Q4R5S6T7V`)
- **Why ULID**: Lexicographically sortable, collision-resistant, timestamp-embedded

### 4. Real-time Architecture
- **Push-based**: WebSocket broadcasts to all connected clients
- **No polling**: Clients don't repeatedly query for new messages
- **Selective updates**: Only clients viewing the specific channel update their UI

### 5. Message Limits
- Default fetch limit: 100 messages
- No hard limit on total messages per channel
- Uses indexed query for fast pagination: `ORDER BY timestamp DESC LIMIT ?`

## API Request/Response Examples

### List Channels
```http
GET /api/channels
```
```json
{
  "channels": [
    {
      "id": "ch_general",
      "name": "general",
      "created_at": "2025-10-14T12:00:00.000Z",
      "created_by": "system",
      "description": "General discussion"
    },
    {
      "id": "ch_01HDQE9X2K",
      "name": "sales-team",
      "created_at": "2025-10-14T14:30:00.000Z",
      "created_by": "user_123",
      "description": "Sales team coordination"
    }
  ]
}
```

### Create Channel
```http
POST /api/channels
Content-Type: application/json

{
  "name": "Engineering Team",
  "description": "Technical discussions"
}
```
```json
{
  "channel": {
    "id": "ch_01HDQF1Y3N",
    "name": "engineering-team",
    "created_at": "2025-10-14T15:00:00.000Z",
    "description": "Technical discussions"
  }
}
```

### Get Messages
```http
GET /api/channels/ch_general/messages?limit=50
```
```json
{
  "messages": [
    {
      "id": "msg_01HDQE9X2K",
      "channel_id": "ch_general",
      "author": "user",
      "author_name": "Alice Smith",
      "text": "Hey team, quick sync at 3pm?",
      "timestamp": "2025-10-14T14:45:00.000Z"
    },
    {
      "id": "msg_01HDQE9Y3L",
      "channel_id": "ch_general",
      "author": "user",
      "author_name": "Bob Jones",
      "text": "Works for me!",
      "timestamp": "2025-10-14T14:46:00.000Z"
    }
  ]
}
```

### Send Message
```http
POST /api/channels/ch_general/messages
Content-Type: application/json

{
  "text": "Great, see you all then!",
  "author": "user",
  "author_name": "Alice Smith"
}
```
```json
{
  "message": {
    "id": "msg_01HDQE9Z4M",
    "channel_id": "ch_general",
    "author": "user",
    "author_name": "Alice Smith",
    "text": "Great, see you all then!",
    "timestamp": "2025-10-14T14:47:00.000Z"
  }
}
```

### WebSocket Message (Broadcast)
```json
{
  "type": "channel_message",
  "channel_id": "ch_general",
  "message": {
    "id": "msg_01HDQE9Z4M",
    "channel_id": "ch_general",
    "author": "user",
    "author_name": "Alice Smith",
    "text": "Great, see you all then!",
    "timestamp": "2025-10-14T14:47:00.000Z"
  }
}
```

## UI Features

### Sidebar Organization
1. **Channels Section**
   - Lists all chat channels
   - "+" button to create new channels
   - Active channel highlighted in blue

2. **Pinned Section** (if any pinned items)
   - User-pinned entity channels
   - Quick access to frequently viewed entities
   - Pin/unpin buttons (📌/📍)

3. **Recent Section**
   - Top 5 entities with recent events
   - Sorted by most recent event timestamp
   - Shows event count badges

4. **Objects Section**
   - Collapsible entity type sections
   - Shows all CRM entities (Accounts, Contacts, etc.)
   - Event count badges for entities with activity

### Message Display
- **Chat Channels**: Shows user messages with avatars and timestamps
- **Object Channels**: Shows CRM events with:
  - Event type emoji (✨ create, ✏️ update, 🗑️ delete)
  - Entity details in expandable cards
  - Diff view for document changes
  - Status badges (pending, applied, failed)

### Message Input
- Multi-line textarea (expands with content)
- Send button (disabled when empty or sending)
- Enter to send, Shift+Enter for new line
- Disabled for "all" object channel (read-only)

## Performance Considerations

### Database Indexing
```sql
CREATE INDEX idx_messages_channel_timestamp
ON messages(channel_id, timestamp);
```
- **Why**: Fast retrieval of messages for a specific channel
- **Query pattern**: `WHERE channel_id = ? ORDER BY timestamp DESC LIMIT ?`
- **Performance**: O(log n) lookup + sequential scan of limit rows

### WebSocket Connection Management
- Single persistent connection per client
- Automatic reconnection on disconnect (built into browser WebSocket API)
- Graceful cleanup on client disconnect
- Broadcast only to clients in OPEN state

### Polling Strategy
- Events/entities: Polled every 2 seconds (Line 100)
- Messages: Real-time via WebSocket (no polling)
- **Trade-off**: Polling for entity updates is simpler than maintaining entity subscriptions

### State Management
- Local React state (no Redux/MobX)
- localStorage for pinned channels (persists across sessions)
- No message caching (fetches on channel switch)

## Security Considerations

### Input Validation
- Channel names: Normalized to lowercase, alphanumeric + hyphens
- Message text: Must be non-empty after trimming
- Channel ID: Verified to exist before accepting messages

### SQL Injection Prevention
- All queries use prepared statements
- Parameters passed separately from SQL strings
- Example: `.prepare('SELECT * FROM messages WHERE channel_id = ?').all(id)`

### WebSocket Security
- Currently: No authentication (localhost only)
- **TODO**: Add authentication token in WebSocket handshake for production

### CORS
- Enabled for all origins (development mode)
- **TODO**: Restrict to specific origins in production

## Future Enhancements

### Short-term
- [ ] Message editing and deletion
- [ ] File/image attachments
- [ ] @mentions and notifications
- [ ] Emoji reactions
- [ ] Thread replies
- [ ] Search within channels

### Medium-term
- [ ] Private channels (invite-only)
- [ ] Direct messages between users
- [ ] Channel permissions and roles
- [ ] Message read receipts
- [ ] Typing indicators

### Long-term
- [ ] Message encryption
- [ ] Voice/video calls
- [ ] Screen sharing
- [ ] AI assistant bot integration
- [ ] Mobile app (React Native)

## Troubleshooting

### Messages not appearing on initial load
**Symptom**: When opening #general, no messages show until clicking another channel and back.

**Root cause**: `fetchChannelMessages()` was only called on channel click, not on initial mount.

**Fix**: Added useEffect to fetch messages whenever `selectedChannel` or `selectedChannelType` changes (line 108-113).

### WebSocket connection fails
**Symptom**: Console shows "WebSocket connection failed"

**Check**:
1. Is API server running? `npm run dev`
2. Is it listening on port 9500? `lsof -i :9500`
3. Are there CORS issues? (Check browser console)

### Database locked error
**Symptom**: "SQLITE_BUSY: database is locked"

**Solution**: WAL mode enabled in `initializeDatabase()` for better concurrency. If still occurring, check for:
- Long-running transactions
- Multiple processes accessing DB simultaneously
- Insufficient filesystem locking support

## File Locations

```
sales/
├── src/
│   ├── api.ts                        # REST API + WebSocket server
│   └── db/
│       ├── channels.ts               # Database initialization
│       └── migrations/
│           └── 001-initial.sql       # Schema definition
├── slack-app/
│   └── src/
│       ├── App.tsx                   # Main React component
│       ├── App.css                   # Slack-like styling
│       └── components/
│           └── NewChannelModal.tsx   # Channel creation modal
├── vault/
│   └── _logs/
│       └── channels.db               # SQLite database (generated)
└── docs/
    └── ARCH-slack-channels.md        # This document
```

## Testing

### Manual Testing
```bash
# 1. Start API server
npm run api

# 2. In another terminal, build and open slack-app
npm --prefix slack-app run build
# Open slack-app/index.html in browser

# 3. Test scenarios:
# - Create a new channel
# - Send messages
# - Open multiple browser tabs and verify real-time sync
# - Switch channels and verify message history loads
# - Pin/unpin channels
# - Refresh page and verify pinned channels persist
```

### Integration Tests
```bash
# Run integration tests (if available)
npm run test:integration
```

### Database Inspection
```bash
# Open SQLite CLI
sqlite3 vault/_logs/channels.db

# List channels
SELECT * FROM channels;

# List messages
SELECT * FROM messages ORDER BY timestamp DESC LIMIT 20;

# Count messages per channel
SELECT channel_id, COUNT(*) as count
FROM messages
GROUP BY channel_id;
```

## Related Documentation

- [API Quickstart](./API-QUICKSTART.md) - REST API overview
- [PLAN-channels.md](./PLAN-channels.md) - Original planning document
- [DESIGN-rest-api-event-log.md](./DESIGN-rest-api-event-log.md) - Event logging architecture
