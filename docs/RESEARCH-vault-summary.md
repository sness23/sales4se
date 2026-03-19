# Vault Architecture - Complete Research Summary

**Date:** 2025-11-01
**Source:** `/home/sness/data/dev/doibio/`
**Purpose:** Executive summary of all vault research for sales4 implementation

## Document Index

Complete vault research is split across multiple focused documents:

1. **RESEARCH-vault-architecture.md** - Overview, design principles, directory structure
2. **RESEARCH-entity-storage.md** - Markdown + YAML frontmatter format
3. **RESEARCH-relationships.md** - Wikilink relationship patterns
4. **This document** - Summary and sales4 application guide

## Quick Reference

### Core Concepts

**File-System First**
- Entities = Markdown files with YAML frontmatter
- One file per entity in `vault/{entity-type}/{slug}.md`
- Git for version control
- SQLite cache for fast queries (optional)

**Wikilinks for Relationships**
- Format: `[[entity-type/slug]]`
- Example: `author: '[[users/alice]]'`
- Obsidian provides graph view + backlinks automatically

**ULID IDs with Prefixes**
- Format: `{prefix}_{26-char-ulid}`
- Examples: `tch_01k8...` (TextChannel), `dm_01k8...` (DirectMessage)
- Time-ordered, globally unique

### Directory Structure for sales4

```
vault/
├── _schemas/              # JSON Schema validation (optional)
│   ├── TextChannel.schema.json
│   ├── DirectMessage.schema.json
│   ├── Message.schema.json
│   └── User.schema.json
│
├── _logs/                 # Event logs (optional)
│   └── events-YYYY-MM-DD.md
│
├── text-channels/         # Public channels
│   ├── general.md
│   ├── engineering.md
│   └── random.md
│
├── direct-messages/       # DM channels
│   ├── dm-{uuid-1}.md
│   ├── dm-{uuid-2}.md
│   └── ...
│
├── messages/              # Messages (if storing separately)
│   ├── msg-{uuid-1}.md
│   ├── msg-{uuid-2}.md
│   └── ...
│
└── users/                 # User entities
    ├── alice.md
    ├── bob.md
    └── ...
```

## Entity Examples for sales4

### TextChannel Entity

```markdown
---
id: tch_01k8z0sgz90e5t8s65e2egwaye
type: text-channel
name: general
slug: general
description: Main discussion channel
created_at: 2025-11-01T00:00:00.000000Z
created_by: '[[users/admin]]'
is_default: true
members:
  - '[[users/alice]]'
  - '[[users/bob]]'
member_count: 2
message_count: 127
last_message_at: 2025-11-01T06:00:00.000000Z
---
# #general

Welcome to the general channel!

## Purpose
Main discussion area for sales4ce testing.

## Guidelines
- Be respectful
- Stay on topic
- Test latency measurements

## Instructions (for AI)
This channel is for general testing and discussion.
```

### DirectMessage Entity

```markdown
---
id: dm_01k8z0sgza1f6u9t76f3fhxbzf
type: direct-message
participants:
  - id: '[[users/alice]]'
    name: Alice Smith
  - id: '[[ai-assistants/codex]]'
    name: Codex
    ai_model: command-a-03-2025
created_at: 2025-11-01T05:30:00.000000Z
created_by: '[[users/alice]]'
dm_type: ai-dm
message_count: 42
last_message_at: 2025-11-01T06:45:00.000000Z
---
# DM: Alice ↔ Codex

Private conversation with AI assistant Codex.

## AI Instructions
You are Codex, a helpful coding assistant specializing in React and TypeScript.

Be concise, provide code examples, and focus on best practices.
```

### Message Entity

**Option A: Embedded in Channel** (Recommended for small volumes)
Store messages in the channel's Markdown body or as separate section:

```markdown
# vault/text-channels/general.md
---
id: tch_...
name: general
---
# #general

## Messages

### 2025-11-01 06:00:00 - Alice
Hello everyone!

### 2025-11-01 06:01:00 - Bob
Hi Alice!
```

**Option B: Separate Files** (Recommended for large volumes)

```markdown
# vault/messages/msg-{uuid}.md
---
id: msg_01k8z0sgzb2g7v0u87g4giycag
type: message
channel: '[[text-channels/general]]'
author: '[[users/alice]]'
author_name: Alice Smith
content: Hello everyone!
timestamp: 2025-11-01T06:00:00.000000Z
e2e_latency_us: 1250
server_processing_us: 45
rtl_based_e2e_us: 980
---
# Message from Alice in #general

Hello everyone!
```

### User Entity

```markdown
---
id: usr_01k8z0sgz60d4s7r54d1dfvzxz
type: user
username: alice
display_name: Alice Smith
email: alice@example.com
avatar_color: '#8b5cf6'
created_at: 2025-11-01T05:00:00.000000Z
status: online
last_seen: 2025-11-01T06:45:00.000000Z

# Memberships
text_channels:
  - '[[text-channels/general]]'
  - '[[text-channels/engineering]]'

dm_channels:
  - '[[direct-messages/dm-{uuid-1}]]'
  - '[[direct-messages/dm-{uuid-2}]]'
---
# Alice Smith

Software engineer testing sales4ce latency framework.

## Bio
React and TypeScript developer interested in real-time systems.

## Activity
- Joined: 2025-11-01
- Messages sent: 127
- Channels: 2
- DMs: 2
```

## CRUD Operations

### Create Entity

```typescript
import * as fs from 'fs';
import matter from 'gray-matter';
import { ulid } from 'ulid';

function createTextChannel(name: string, description: string, createdBy: string): string {
  // Generate ID
  const id = `tch_${ulid().toLowerCase()}`;
  const slug = slugify(name);

  // Frontmatter
  const frontmatter = {
    id,
    type: 'text-channel',
    name,
    slug,
    description,
    created_at: new Date().toISOString(),
    created_by: `[[users/${createdBy}]]`,
    is_default: false,
    members: [],
    member_count: 0,
    message_count: 0,
  };

  // Body
  const body = `# #${name}\n\n${description}\n\n## Messages\n`;

  // Write file
  const filePath = `vault/text-channels/${slug}.md`;
  const content = matter.stringify(body, frontmatter);
  fs.writeFileSync(filePath, content, 'utf-8');

  return id;
}
```

### Read Entity

```typescript
function readTextChannel(slug: string): any {
  const filePath = `vault/text-channels/${slug}.md`;
  const content = fs.readFileSync(filePath, 'utf-8');
  const parsed = matter(content);

  return {
    ...parsed.data,
    body: parsed.content,
  };
}
```

### Update Entity

```typescript
function updateTextChannel(slug: string, updates: Partial<any>): void {
  const filePath = `vault/text-channels/${slug}.md`;
  const content = fs.readFileSync(filePath, 'utf-8');
  const parsed = matter(content);

  // Update frontmatter
  parsed.data = {
    ...parsed.data,
    ...updates,
    updated_at: new Date().toISOString(),
  };

  // Write back
  const updated = matter.stringify(parsed.content, parsed.data);
  fs.writeFileSync(filePath, updated, 'utf-8');
}
```

### Delete Entity

```typescript
function deleteTextChannel(slug: string): void {
  const filePath = `vault/text-channels/${slug}.md`;

  // Option 1: Actually delete
  fs.unlinkSync(filePath);

  // Option 2: Archive (recommended)
  const content = fs.readFileSync(filePath, 'utf-8');
  const parsed = matter(content);
  parsed.data.status = 'archived';
  parsed.data.archived_at = new Date().toISOString();

  const updated = matter.stringify(parsed.content, parsed.data);
  fs.writeFileSync(filePath, updated, 'utf-8');
}
```

## Implementation Recommendations for sales4

### Phase 1: Start Simple

**What to implement:**
1. ✅ Markdown + YAML frontmatter for entities
2. ✅ One file per TextChannel, DirectMessage, User
3. ✅ Wikilinks for relationships
4. ✅ ULID IDs with prefixes
5. ✅ Basic CRUD operations

**What to skip (for now):**
- ❌ SQLite cache layer
- ❌ JSON Schema validation
- ❌ Git auto-commit
- ❌ Event logs
- ❌ File watcher

**Why start simple:**
- sales4 is a testing tool, not production CRM
- Focus on latency measurement, not data management
- Add complexity later if needed

### Phase 2: Decide on Message Storage

**Option A: Embed messages in channel files**
```markdown
# vault/text-channels/general.md
---
id: tch_...
message_count: 127
---
# #general

## Messages Log (YAML)

```yaml
---
id: msg_001
author: alice
content: Hello!
timestamp: 2025-11-01T06:00:00Z
e2e_latency_us: 1250
---
id: msg_002
author: bob
content: Hi!
timestamp: 2025-11-01T06:01:00Z
e2e_latency_us: 1180
```

**Pros:**
- All channel data in one place
- Easy to browse conversation history
- No need to join across files

**Cons:**
- Large files for active channels
- Harder to query individual messages
- Git diffs get messy

**Option B: Separate message files**
```
vault/messages/msg-{uuid}.md
```

**Pros:**
- Scalable to millions of messages
- Easy to query individual messages
- Clean Git diffs

**Cons:**
- More files to manage
- Need to load multiple files for channel history
- More complex queries

**Recommendation for sales4:**
- **Start with Option A** (embedded messages)
- **Switch to Option B** if channels get > 1000 messages

### Phase 3: Add Features Incrementally

1. **Basic vault** (Phase 1)
   - TextChannel, DirectMessage, User entities
   - Wikilinks for relationships
   - Manual file editing

2. **WebSocket sync** (Phase 2)
   - Load entities on server startup
   - Update files when messages sent
   - Broadcast changes to clients

3. **Obsidian integration** (Phase 3)
   - Open vault in Obsidian
   - Use graph view
   - Edit entities manually

4. **SQLite cache** (Phase 4 - if needed)
   - Fast queries for analytics
   - Latency statistics
   - User activity reports

5. **JSON Schema validation** (Phase 5 - if needed)
   - Ensure data quality
   - Type safety
   - Auto-complete in editors

## Benefits for sales4

### 1. Human-Readable Data
- Open `vault/text-channels/general.md` in any editor
- See channel description, members, messages
- Edit directly without tools

### 2. Version Control
- Full message history via Git
- See who changed what, when
- Rollback to any point in time

### 3. Obsidian Integration
- Visualize channel relationships
- Graph of users, channels, DMs
- Search across all entities

### 4. AI-Native
- LLMs can read/write Markdown easily
- Use vault as context for AI
- AI instructions in Markdown body

### 5. Flexible Schema
- Add custom fields anytime
- No database migrations
- Experiment freely

## Trade-offs to Consider

### Pros
- ✅ Human-readable and editable
- ✅ Version-controlled via Git
- ✅ Graph relationships via Obsidian
- ✅ Simple to implement
- ✅ AI-native format
- ✅ No vendor lock-in

### Cons
- ❌ File system limits (millions of files)
- ❌ No referential integrity
- ❌ Slower queries than database
- ❌ Manual sync between markdown and runtime
- ❌ Concurrent writes need file locking

## Next Steps

1. ✅ Read all RESEARCH-vault-*.md documents
2. 🔄 Create PLAN-vault-implementation.md
3. ⏳ Implement VaultManager service
4. ⏳ Update entity types (TextChannel, DirectMessage, etc.)
5. ⏳ Test with Obsidian

## Conclusion

The vault architecture provides a **simple, human-readable, version-controlled** entity storage system perfect for sales4's needs:

- Store channels, DMs, users as Markdown files
- Use wikilinks for relationships
- Enable Obsidian graph view
- Maintain full Git history
- Keep AI instructions in Markdown

Start simple (just Markdown files), add complexity later (SQLite cache, validation) only if needed.

---

**For complete details, see:**
- RESEARCH-vault-architecture.md
- RESEARCH-entity-storage.md
- RESEARCH-relationships.md
