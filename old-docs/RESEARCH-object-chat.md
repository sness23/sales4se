# Object Chat Storage Research

## Problem Statement

Where should chat messages/activity related to an entity (account, contact, opportunity, etc.) be stored in our event-sourced, Obsidian-native, git-backed CRM system?

**Context:**
- We have an event log as source of truth (`vault/_logs/*.md`)
- Entities stored as markdown files (`vault/accounts/*.md`)
- SQLite database as queryable projection
- Obsidian used for visualization and navigation
- Git tracks all changes

## Approaches

### 1. Same File - Append to Body Section

**Structure:**
```markdown
---
id: acc_01...
name: Acme Corp
---
# Acme Corp

## Overview
...

## Activity / Messages
**[2025-10-24 3:45 PM] Steven:** Had a great call about ESM3
**[2025-10-23 2:30 PM] Sarah:** Sent proposal

## Notes
...
```

**Used by:**
- Notion (everything in one page)
- GitHub Issues (comments inline)

**Pros:**
- Single source of truth
- See everything in Obsidian when viewing entity
- Git tracks full history in context
- Simple implementation
- Obsidian search works across messages

**Cons:**
- File can grow very large over time
- Potential merge conflicts with multiple writers
- Harder to paginate/query just messages
- Frontmatter stays clean but body gets long

**Implementation Notes:**
- Use sentinel comments to mark insertion points:
  ```markdown
  ## Activity
  <!-- messages-start -->
  **[timestamp] author:** message
  <!-- messages-end -->
  ```

### 2. Separate Companion File (Same Directory)

**Structure:**
```
accounts/
  acme-corp.md
  acme-corp.activity.md  (or .messages.md)
```

**Used by:**
- Some static site generators
- Documentation systems with page variants

**Pros:**
- Keeps main entity file clean
- Messages can grow independently
- Easy to find (same directory, sorted together)
- Can still link with `[[acme-corp.activity]]`
- Separate git history for messages

**Cons:**
- Directory gets cluttered with 2x files per entity
- Need to keep names in sync if entity renamed
- Two files to manage per entity

**Implementation Notes:**
- Add link in main file: "See [[acme-corp.messages|Activity]]"
- Naming convention: `{slug}.messages.md` or `{slug}.activity.md`

### 3. Subdirectory per Entity (Page Bundle)

**Structure:**
```
accounts/
  acme-corp/
    index.md        # Main entity
    activity.md     # Messages/activity feed
    attachments/    # Files, images, etc.
    notes.md        # Internal notes
```

**Used by:**
- Hugo (page bundles)
- VuePress
- Some wiki systems

**Pros:**
- Very organized, room to grow
- Can add attachments, related files naturally
- Everything for entity in one logical folder
- Clean namespace per entity

**Cons:**
- Changes directory structure significantly
- Obsidian links become `[[acme-corp/index]]` (less clean)
- More complex file operations
- Migration required for existing entities

**Implementation Notes:**
- Consider for future v2 architecture
- Works well if entities accumulate many related files

### 4. Centralized Activity Log

**Structure:**
```
accounts/acme-corp.md
_activity/
  accounts/
    acme-corp.md
```

**Used by:**
- Some event-sourcing systems
- Audit log systems
- Centralized logging architectures

**Pros:**
- Clean separation of concerns
- All activity in one dedicated area
- Can query/aggregate across all entities
- Doesn't pollute entity directories

**Cons:**
- Disconnected from entity (harder to discover)
- Need to maintain parallel directory structure
- Harder to view in Obsidian (not co-located)
- Extra navigation required

### 5. Event Log + Obsidian Backlinks (Novel Approach)

**Structure:**
Keep messages in event log with entity references:

```markdown
## Event evt_01...
**Type:** message
**Entity:** [[accounts/acme-corp]]
**Author:** Steven
**Timestamp:** 2025-10-24T15:45:00Z

Had a great call today about ESM3 integration.
```

Then use Obsidian's backlinks panel to see all messages for that entity.

**Pros:**
- Events remain true source of truth (no duplication)
- Obsidian graph/backlinks show relationships naturally
- No duplication between event log and entity files
- Chronological ordering maintained in daily event logs

**Cons:**
- Messages scattered across daily event logs
- Need to open backlinks panel to see (not inline)
- Not great for reading chronologically in one place
- Requires Obsidian to view effectively

**Implementation Notes:**
- Could generate rollup/summary views periodically
- Best for low-volume messaging
- Leverages existing event infrastructure

## What Other Systems Do

### Salesforce
- **Separate related tables:** Activities, Tasks, Notes, Chatter Feed
- **Linked by:** ParentId / WhatId foreign keys
- **Display:** "Related Lists" on record detail page
- **Architecture:** Essentially approach #3 - separate storage, linked references
- **Scale:** Handles millions of related records per object

### Quip
- **Documents are primary objects**
- **Comments stored separately** but linked to document + selection range
- **Display:** Inline or in sidebar depending on context
- **Storage:** Likely JSON structure: `{ document_id, thread_id, messages: [...] }`
- **Features:** Threaded conversations, @mentions, notifications

### Notion
- **Everything in one page** (similar to approach #1)
- **Comments are threaded** but part of the page object
- **Database views** query across pages
- **Storage:** Blocks model - everything is a block with a parent
- **Scale:** Pages can contain thousands of blocks

### Slack
- **Channels are primary containers**
- **Messages stored in channel** with thread support
- **Search:** Full-text search across all channels
- **Storage:** Message table with channel_id + thread_ts references
- **Scale:** Designed for millions of messages

### GitHub Issues
- **Issue is primary object**
- **Comments appended inline** to issue view
- **Storage:** Separate comments table, displayed chronologically
- **Features:** Markdown support, @mentions, reactions
- **Git integration:** Issues can reference commits/PRs

## Recommendations

### Option A: Same File with ## Activity Section
**Best for: Obsidian-native workflow, low-to-medium volume**

```markdown
---
id: acc_01...
name: Acme Corp
---
# Acme Corp

## Overview
Enterprise customer since 2023...

## Activity
<!-- messages-start -->
**[2025-10-24 3:45 PM] Steven:** Had a great call about ESM3
**[2025-10-23 2:30 PM] Sarah:** Sent proposal
<!-- messages-end -->
```

**When to choose:**
- Entities will have < 100 messages each
- Users primarily work in Obsidian
- Want single-file simplicity
- Git history context is valuable

### Option B: Companion File
**Best for: High volume, performance concerns**

```
accounts/acme-corp.md          # Main entity
accounts/acme-corp.messages.md # Activity log
```

**When to choose:**
- Entities may have hundreds/thousands of messages
- Need to paginate message history
- Want to keep entity files fast to load
- Separate git history preferred

**Implementation:**
- Add link in main file: "See [[acme-corp.messages|Activity]]"
- Worker syncs messages to companion file
- SQLite stores all messages for querying

### Option C: Hybrid - Event Log + Generated Summaries
**Best for: Audit trail + readable summaries**

**Structure:**
- Events stay in `_logs/events-*.md` (source of truth)
- Generate `accounts/acme-corp.activity.md` daily/weekly
- Summary/rollup rather than every message

**When to choose:**
- Want immutable event log
- Also want human-readable activity feed
- Need both granular events and summarized view
- Can tolerate slight delay in summaries

## Implementation Considerations

### Event Schema
Regardless of approach, events should include:

```typescript
{
  type: "message",
  entityType: "account",
  entityId: "acc_01...",
  author: "user_id",
  timestamp: "2025-10-24T15:45:00Z",
  content: "Message text...",
  threadId?: "msg_01...",  // For threaded replies
  metadata: {
    channel?: "general",
    mentions?: ["user_123"],
    attachments?: [...]
  }
}
```

### SQLite Schema
```sql
CREATE TABLE messages (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  author TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  content TEXT NOT NULL,
  thread_id TEXT,
  channel TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (entity_id) REFERENCES {entity_table}(id)
);

CREATE INDEX idx_messages_entity ON messages(entity_type, entity_id);
CREATE INDEX idx_messages_timestamp ON messages(timestamp DESC);
CREATE INDEX idx_messages_thread ON messages(thread_id);
```

### Worker Behavior
```typescript
// src/worker.ts
async function applyMessageEvent(event: MessageEvent) {
  // 1. Insert into SQLite
  db.run(`INSERT INTO messages (id, entity_type, entity_id, ...)
          VALUES (?, ?, ?, ...)`, event.id, event.entityType, ...);

  // 2. Update markdown (Option A: append to entity, Option B: companion file)
  const entityPath = getEntityPath(event.entityType, event.entityId);
  const message = formatMessage(event);

  if (OPTION_A) {
    appendToEntityFile(entityPath, message, '<!-- messages-start -->');
  } else if (OPTION_B) {
    appendToCompanionFile(entityPath.replace('.md', '.messages.md'), message);
  }

  // 3. Commit to git
  gitCommit(`Add message to ${event.entityType} ${event.entityId}`);
}
```

### API Endpoints
```typescript
// POST /api/messages
router.post('/messages', async (req, res) => {
  const event = {
    type: 'message',
    entityType: req.body.entityType,
    entityId: req.body.entityId,
    author: req.user.id,
    timestamp: new Date().toISOString(),
    content: req.body.content,
    threadId: req.body.threadId,
  };

  await eventLog.createEvent(event);
  res.json({ success: true, eventId: event.id });
});

// GET /api/messages?entityType=account&entityId=acc_01...
router.get('/messages', async (req, res) => {
  const messages = db.prepare(`
    SELECT * FROM messages
    WHERE entity_type = ? AND entity_id = ?
    ORDER BY timestamp DESC
    LIMIT ? OFFSET ?
  `).all(req.query.entityType, req.query.entityId, limit, offset);

  res.json({ messages });
});
```

### WebSocket Real-Time Updates
```typescript
// Broadcast new messages to connected clients
wss.on('connection', (ws) => {
  ws.on('message', (data) => {
    const msg = JSON.parse(data);
    if (msg.type === 'subscribe') {
      ws.entityId = msg.entityId;
    }
  });
});

// In worker after processing message event
function broadcastMessage(event: MessageEvent) {
  wss.clients.forEach(client => {
    if (client.entityId === event.entityId) {
      client.send(JSON.stringify({
        type: 'new_message',
        message: event
      }));
    }
  });
}
```

## Volume Considerations

### Low Volume (< 10 messages/day per entity)
- **Use:** Option A (same file)
- **Reasoning:** Simplicity wins, files stay manageable

### Medium Volume (10-100 messages/day)
- **Use:** Option B (companion file)
- **Reasoning:** Keep entity file clean, messages in dedicated file

### High Volume (> 100 messages/day)
- **Use:** SQLite + API only, markdown summaries
- **Reasoning:** Markdown not designed for high-frequency updates
- **Generate:** Daily/weekly rollup files for Obsidian viewing

## Migration Path

If starting with Option A and needing to scale:

```bash
# Script to split messages into companion files
for entity in vault/*/*.md; do
  # Extract ## Activity section
  messages=$(extract_activity_section "$entity")

  # Write to companion file
  echo "$messages" > "${entity%.md}.messages.md"

  # Remove from original
  remove_activity_section "$entity"

  # Add link
  add_activity_link "$entity"
done
```

## Questions to Consider

1. **Expected message volume per entity?**
   - < 100: Same file works
   - 100-1000: Companion file better
   - > 1000: Consider SQLite-primary

2. **Primary interface for viewing?**
   - Obsidian: Favor markdown approaches
   - Web app: SQLite + API is fine
   - Both: Hybrid approach

3. **Git merge conflicts acceptable?**
   - Yes: Same file okay
   - No: Separate files or no markdown sync

4. **Need threaded conversations?**
   - Yes: Needs proper data model (SQLite)
   - No: Simple append is fine

5. **Real-time updates required?**
   - Yes: WebSocket + SQLite primary
   - No: Markdown sync sufficient

## Recommended Starting Point

**Start with Option A (same file) because:**
1. Simplest to implement
2. Best Obsidian experience
3. Easy to migrate later if needed
4. Fits event-sourced model
5. Git history stays contextual

**Upgrade to Option B if:**
- Files exceed 1000 lines
- Performance degrades
- Merge conflicts become frequent
- Message volume > 50/day per entity

## Next Steps

1. Implement basic message event type
2. Add message handling to worker
3. Create SQLite messages table
4. Build REST API endpoints
5. Add WebSocket broadcasting
6. Build frontend chat component
7. Test with 10-100 messages per entity
8. Monitor file sizes and performance
9. Migrate to companion files if needed
