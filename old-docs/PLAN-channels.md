# Plan: Add Proper Channels to Slack-App

**Date**: October 14, 2025
**Status**: Planning
**Goal**: Add Slack-like channels (#general, #public) with messaging, separate from entity-specific Object channels

---

## Current Architecture

### Slack-App Structure
```typescript
Sidebar:
  - Pinned (entities with activity)
  - Recent (entities with recent events)
  - Objects (was "Channels")
    - # all (shows all events)
    - Entity sections (Accounts, Contacts, etc.)
      - Individual entity channels

Messages:
  - System events (create, update, delete)
  - User messages (via /api/messages endpoint)
```

### Data Storage
- **Events**: Written to `vault/_logs/events-{date}.md` (markdown files)
- **Messages**: Posted to `/api/messages` endpoint, creates events
- **No database**: Everything is file-based (SSOT principle)

### Current Flow
1. User types message in entity channel
2. POST to `/api/messages` with `entity_id`, `entity_type`, `text`
3. API creates event in log file
4. Slack-app polls `/api/events` every 2 seconds
5. Events displayed in channel

---

## Proposed Feature: Proper Channels

### Two Types of Channels

**1. Object Channels** (existing, renamed)
- Entity-specific channels (Accounts, Contacts, etc.)
- Shows system events + user messages for that entity
- Filtered by `entity_id`

**2. Chat Channels** (new)
- General-purpose chat channels like Slack
- Not tied to any entity
- Multiple channels: `#general`, `#public`, etc.
- Users can create new channels

### Default Channels
- `#general` - General discussion (default on load)
- `#public` - Public announcements

### UI Changes

```
Sidebar:
  Channels (new section)
    # general
    # public
    # engineering (user-created)
    # sales-team (user-created)
    [+ Add Channel] button

  Pinned (existing)
    ... pinned entities ...

  Recent (existing)
    ... recent entities ...

  Objects (renamed from "Channels")
    # all
    Entity sections...
```

---

## Data Model Options

### Option 1: Markdown Files Only (SSOT Principle)

**Storage**: `vault/_logs/channels/{channel-name}.md`

```markdown
---
channel: general
created_at: 2025-10-14T10:00:00Z
---

# Channel: general

## 2025-10-14

### 10:30 AM - @user
Hello everyone!

### 10:31 AM - @alice
Hi there!
```

**Pros**:
- Stays consistent with filesystem-first principle
- Human-readable, searchable in Obsidian
- Git-trackable
- No new dependencies

**Cons**:
- Parsing markdown is slower than SQL
- No fast lookups by timestamp/user
- Polling file system every 2 seconds
- Harder to implement pagination

### Option 2: SQLite Database (Hybrid Approach)

**Storage**: `vault/_logs/channels.db`

**Schema**:
```sql
CREATE TABLE channels (
  id TEXT PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  created_at TEXT NOT NULL,
  created_by TEXT,
  description TEXT
);

CREATE TABLE messages (
  id TEXT PRIMARY KEY,
  channel_id TEXT NOT NULL,
  author TEXT NOT NULL,
  author_name TEXT NOT NULL,
  text TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  FOREIGN KEY (channel_id) REFERENCES channels(id)
);

CREATE INDEX idx_messages_channel_timestamp
  ON messages(channel_id, timestamp);
```

**Pros**:
- Fast queries with indexes
- Easy pagination and filtering
- Efficient polling (only new messages)
- Supports features like search, reactions, threads

**Cons**:
- New dependency (better-sqlite3)
- Not human-readable
- Requires database migrations
- Diverges from markdown SSOT principle

### Option 3: Hybrid (SQLite + Markdown Export)

**Storage**:
- Primary: `vault/_logs/channels.db` (SQLite)
- Export: `vault/_logs/channels/{channel-name}.md` (nightly export)

**Strategy**:
- API writes to SQLite for fast access
- Nightly job exports to markdown for archival
- Git commits markdown exports
- SQLite is cache, markdown is SSOT

**Pros**:
- Fast queries + human-readable archives
- Best of both worlds
- Scalable for large channels

**Cons**:
- Most complex to implement
- Need export job
- Two sources of truth (requires sync)

---

## Recommended Approach: Option 2 (SQLite)

**Rationale**:
- Channels are inherently chat-like (high frequency, need pagination)
- Markdown files work great for CRM entities but not chat logs
- SQLite is single-file, portable, no server needed
- Can still export to markdown periodically for backup

**Compromise**:
- Use SQLite for channels only
- Keep entity events in markdown (`vault/_logs/events-{date}.md`)
- Two separate systems coexist

---

## Implementation Plan

### Phase 1: Database Setup (30 minutes)

**Files to Create**:
- `src/db/channels.ts` - Database connection and schema
- `src/db/migrations/001-initial.sql` - Initial schema

**Dependencies**:
```bash
npm install better-sqlite3
npm install --save-dev @types/better-sqlite3
```

**Schema**:
```sql
CREATE TABLE channels (
  id TEXT PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  created_at TEXT NOT NULL,
  created_by TEXT DEFAULT 'system',
  description TEXT
);

CREATE TABLE messages (
  id TEXT PRIMARY KEY,
  channel_id TEXT NOT NULL,
  author TEXT NOT NULL,
  author_name TEXT NOT NULL,
  text TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  FOREIGN KEY (channel_id) REFERENCES channels(id)
);

CREATE INDEX idx_messages_channel_timestamp
  ON messages(channel_id, timestamp);

-- Seed default channels
INSERT INTO channels (id, name, created_at, description) VALUES
  ('ch_general', 'general', datetime('now'), 'General discussion'),
  ('ch_public', 'public', datetime('now'), 'Public announcements');
```

**Database Location**: `vault/_logs/channels.db`

### Phase 2: API Endpoints (1 hour)

**Add to `src/api.ts`**:

```typescript
// GET /api/channels - List all channels
app.get('/api/channels', (req, res) => {
  const channels = db.prepare('SELECT * FROM channels ORDER BY name').all();
  res.json({ channels });
});

// POST /api/channels - Create new channel
app.post('/api/channels', (req, res) => {
  const { name, description } = req.body;
  const id = `ch_${ulid()}`;
  const created_at = new Date().toISOString();

  db.prepare(`
    INSERT INTO channels (id, name, created_at, description)
    VALUES (?, ?, ?, ?)
  `).run(id, name, created_at, description);

  res.json({ channel: { id, name, created_at, description } });
});

// GET /api/channels/:id/messages - Get messages for channel
app.get('/api/channels/:id/messages', (req, res) => {
  const { id } = req.params;
  const { limit = 100, before } = req.query;

  let query = `
    SELECT * FROM messages
    WHERE channel_id = ?
    ORDER BY timestamp DESC
    LIMIT ?
  `;

  const messages = db.prepare(query).all(id, limit);
  res.json({ messages: messages.reverse() });
});

// POST /api/channels/:id/messages - Send message to channel
app.post('/api/channels/:id/messages', (req, res) => {
  const { id } = req.params;
  const { text, author = 'user', author_name = 'User' } = req.body;

  const message_id = `msg_${ulid()}`;
  const timestamp = new Date().toISOString();

  db.prepare(`
    INSERT INTO messages (id, channel_id, author, author_name, text, timestamp)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(message_id, id, author, author_name, text, timestamp);

  // Broadcast via WebSocket
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({
        type: 'channel_message',
        channel_id: id,
        message: { id: message_id, channel_id: id, author, author_name, text, timestamp }
      }));
    }
  });

  res.json({ message: { id: message_id, channel_id: id, text, timestamp } });
});
```

### Phase 3: Slack-App UI Changes (2 hours)

**Update `slack-app/src/App.tsx`**:

```typescript
interface Channel {
  id: string;
  name: string;
  created_at: string;
  description?: string;
}

interface ChannelMessage {
  id: string;
  channel_id: string;
  author: string;
  author_name: string;
  text: string;
  timestamp: string;
}

// Add state
const [channels, setChannels] = useState<Channel[]>([]);
const [channelMessages, setChannelMessages] = useState<ChannelMessage[]>([]);
const [selectedChannelType, setSelectedChannelType] = useState<'channel' | 'object'>('channel');

// Fetch channels
const fetchChannels = async () => {
  const response = await fetch('http://localhost:9600/api/channels');
  const data = await response.json();
  setChannels(data.channels || []);
};

// Fetch channel messages
const fetchChannelMessages = async (channelId: string) => {
  const response = await fetch(`http://localhost:9600/api/channels/${channelId}/messages`);
  const data = await response.json();
  setChannelMessages(data.messages || []);
};

// Send channel message
const sendChannelMessage = async (channelId: string, text: string) => {
  await fetch(`http://localhost:9600/api/channels/${channelId}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, author: 'user', author_name: 'User' })
  });
};

// WebSocket for real-time updates
useEffect(() => {
  const ws = new WebSocket('ws://localhost:9600');

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);

    if (data.type === 'channel_message' && data.channel_id === selectedChannel) {
      setChannelMessages(prev => [...prev, data.message]);
    }
  };

  return () => ws.close();
}, [selectedChannel]);
```

**Sidebar Structure**:
```jsx
<div className="channels">
  {/* Channels Section (new) */}
  <div className="channels-header">
    <span>Channels</span>
    <button onClick={openNewChannelModal}>+</button>
  </div>

  {channels.map(channel => (
    <div
      className={`channel ${selectedChannelType === 'channel' && selectedChannel === channel.id ? 'active' : ''}`}
      onClick={() => {
        setSelectedChannelType('channel');
        setSelectedChannel(channel.id);
        fetchChannelMessages(channel.id);
      }}
    >
      <span className="channel-icon">#</span>
      <span className="channel-name">{channel.name}</span>
    </div>
  ))}

  {/* Pinned Section (existing) */}
  {/* ... */}

  {/* Objects Section (renamed) */}
  <div className="channels-header">
    <span>Objects</span>
  </div>
  {/* ... existing entity channels ... */}
</div>
```

**Message Display**:
```jsx
{selectedChannelType === 'channel' ? (
  // Display channel messages
  channelMessages.map(msg => (
    <div className="message user-message">
      <div className="message-avatar">
        <span className="avatar-emoji">👤</span>
      </div>
      <div className="message-content">
        <div className="message-header">
          <span className="message-author">{msg.author_name}</span>
          <span className="message-time">{formatTime(msg.timestamp)}</span>
        </div>
        <div className="message-text">{msg.text}</div>
      </div>
    </div>
  ))
) : (
  // Display entity events (existing)
  {/* ... existing event display ... */}
)}
```

### Phase 4: New Channel Modal (1 hour)

**Create `slack-app/src/components/NewChannelModal.tsx`**:
```tsx
interface NewChannelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateChannel: (name: string, description: string) => void;
}

export default function NewChannelModal({ isOpen, onClose, onCreateChannel }: NewChannelModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = () => {
    if (name.trim()) {
      onCreateChannel(name.trim(), description.trim());
      setName('');
      setDescription('');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>Create a channel</h2>
        <p>Channels are where conversations happen around a topic.</p>

        <label>Name</label>
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="e.g. engineering"
          autoFocus
        />

        <label>Description (optional)</label>
        <input
          type="text"
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="What's this channel about?"
        />

        <div className="modal-actions">
          <button onClick={onClose}>Cancel</button>
          <button onClick={handleSubmit} disabled={!name.trim()}>
            Create
          </button>
        </div>
      </div>
    </div>
  );
}
```

### Phase 5: Initialize Database (30 minutes)

**Add to `src/api.ts` startup**:
```typescript
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// Initialize database
const dbPath = path.join(process.cwd(), 'vault', '_logs', 'channels.db');
const dbDir = path.dirname(dbPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbPath);
db.pragma('journal_mode = WAL'); // Better concurrency

// Run migrations
const schema = fs.readFileSync(
  path.join(__dirname, 'db', 'migrations', '001-initial.sql'),
  'utf8'
);
db.exec(schema);

console.log('✓ Database initialized:', dbPath);
```

---

## Testing Plan

### Manual Testing
1. **Start services**:
   ```bash
   npm run start:all
   ```

2. **Test default channels**:
   - Open slack-app
   - Verify `#general` is selected by default
   - Verify `#public` is visible in sidebar
   - Type message in `#general`
   - Verify message appears

3. **Test create channel**:
   - Click "+ Add Channel" button
   - Enter name "engineering"
   - Enter description "Engineering team chat"
   - Click "Create"
   - Verify channel appears in sidebar
   - Select channel and send message

4. **Test real-time updates**:
   - Open slack-app in two browser tabs
   - Send message in tab 1
   - Verify message appears in tab 2 (WebSocket)

5. **Test persistence**:
   - Restart API server
   - Verify channels and messages persist
   - Check `vault/_logs/channels.db` exists

### Integration Test (Optional)
Create `tests/integration/slack-channels.spec.ts`:
```typescript
test('should create channel and send message', async () => {
  // POST /api/channels
  const createResponse = await fetch('http://localhost:9600/api/channels', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'test-channel', description: 'Test' })
  });
  const { channel } = await createResponse.json();
  expect(channel.name).toBe('test-channel');

  // POST /api/channels/:id/messages
  const msgResponse = await fetch(`http://localhost:9600/api/channels/${channel.id}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'Hello!' })
  });
  const { message } = await msgResponse.json();
  expect(message.text).toBe('Hello!');

  // GET /api/channels/:id/messages
  const getResponse = await fetch(`http://localhost:9600/api/channels/${channel.id}/messages`);
  const { messages } = await getResponse.json();
  expect(messages).toHaveLength(1);
  expect(messages[0].text).toBe('Hello!');
});
```

---

## File Changes Summary

### New Files
- `src/db/channels.ts` - Database connection
- `src/db/migrations/001-initial.sql` - Schema
- `slack-app/src/components/NewChannelModal.tsx` - Create channel UI
- `vault/_logs/channels.db` - SQLite database (auto-created)

### Modified Files
- `src/api.ts` - Add 4 new endpoints, database init
- `slack-app/src/App.tsx` - Add channel state, WebSocket, UI sections
- `slack-app/src/App.css` - Add modal styles
- `package.json` - Add `better-sqlite3` dependency

### No Changes
- Entity events still logged to `vault/_logs/events-{date}.md`
- Existing object channels work as before
- CRM entities unchanged

---

## Timeline

| Phase | Task | Time | Total |
|-------|------|------|-------|
| 1 | Database setup & migrations | 30 min | 0.5h |
| 2 | API endpoints | 1 hour | 1.5h |
| 3 | Slack-app UI changes | 2 hours | 3.5h |
| 4 | New channel modal | 1 hour | 4.5h |
| 5 | Testing & debugging | 1 hour | 5.5h |

**Total Estimate**: 5.5 hours

---

## Future Enhancements

### Phase 2 Features (not in this plan)
- **Channel search**: Search messages across all channels
- **Mentions**: `@user` mentions with notifications
- **Reactions**: Emoji reactions to messages (👍, ❤️, etc.)
- **Threads**: Reply threads on messages
- **Message editing**: Edit/delete your own messages
- **Private channels**: Invite-only channels
- **Direct messages**: 1-on-1 messaging
- **File uploads**: Share files in channels
- **Channel archive**: Archive old channels

### Integration Ideas
- Link channels to entities: `#account-acme-co` auto-created for Account
- Slack webhook integration: Forward messages to real Slack
- Markdown export: Nightly export to `vault/_logs/channels/general.md`

---

## Risks & Mitigations

### Risk 1: SQLite Diverges from SSOT Principle
**Mitigation**:
- SQLite is for transient chat only
- Can export to markdown for archival
- CRM entities stay in markdown

### Risk 2: Database Corruption
**Mitigation**:
- Use WAL mode for better concurrency
- Regular backups (copy `channels.db`)
- Git-ignore the DB file

### Risk 3: Performance with Large Channels
**Mitigation**:
- Index on `(channel_id, timestamp)`
- Pagination (load 100 messages at a time)
- Virtual scrolling in UI

### Risk 4: WebSocket Connection Issues
**Mitigation**:
- Fall back to polling if WebSocket fails
- Auto-reconnect on disconnect
- Show connection status in UI

---

## Success Criteria

**Must Have**:
- ✅ Two default channels: `#general`, `#public`
- ✅ Create new channels via UI
- ✅ Send messages to channels
- ✅ Real-time message updates (WebSocket)
- ✅ Persist messages in SQLite
- ✅ Separate "Channels" and "Objects" sections

**Nice to Have**:
- ✅ Message timestamps
- ✅ User avatars
- ✅ Channel descriptions
- ⏳ Message search (future)
- ⏳ Reactions (future)
- ⏳ Threads (future)

---

## Questions to Resolve

1. **Default selection**: Always start in `#general` or remember last channel?
   - **Recommendation**: Always `#general` (predictable)

2. **Channel names**: Allow spaces or force kebab-case?
   - **Recommendation**: Force lowercase, no spaces (like Slack)

3. **Who can create channels**: Everyone or only admins?
   - **Recommendation**: Everyone (it's a local app)

4. **Delete channels**: Allow deleting channels?
   - **Recommendation**: No delete in v1 (just stop using it)

5. **Global log**: Should channel messages also go to `events-{date}.md`?
   - **Recommendation**: No, keep separate (SQLite only)

---

## Next Steps

1. ✅ Review this plan
2. ⏳ Confirm SQLite approach
3. ⏳ Install `better-sqlite3` dependency
4. ⏳ Implement Phase 1 (database)
5. ⏳ Implement Phase 2 (API endpoints)
6. ⏳ Implement Phase 3 (UI changes)
7. ⏳ Implement Phase 4 (modal)
8. ⏳ Test end-to-end

---

**Status**: Ready for review
**Estimated Effort**: 5.5 hours
**Risk**: Medium (new database layer)
**Value**: High (unlocks real-time collaboration)
