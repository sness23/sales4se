# Vault Implementation Plan

**Date:** 2025-11-01
**Status:** 📋 Planning
**Dependencies:** Event Log Architecture (PLAN-event-log-architecture.md)
**Estimate:** 10-14 hours

## Executive Summary

The **Vault** is sales4's entity storage system built on **Markdown files with YAML frontmatter** and **wikilink relationships**. The vault stores the **materialized views** of current system state, derived from the immutable event logs (Magic Bus).

This document plans the implementation of the vault system that makes sales4 data:
- **Human-readable** (Markdown files, not binary databases)
- **Git-versioned** (full history with rollback)
- **Obsidian-compatible** (graph view, backlinks, search)
- **AI-native** (LLMs can read/write directly)
- **Relationship-rich** (wikilinks instead of foreign keys)

## Philosophy: Event Logs vs Vault Entities

### The Two-Layer Architecture

```
┌─────────────────────────────────────────────────────────────┐
│ Layer 1: EVENT LOGS (append-only, immutable)                │
│ - Source of Truth for WHAT HAPPENED                         │
│ - All events recorded forever                               │
│ - Chronological order                                       │
│ - JSONL + Markdown formats                                  │
└──────────────────┬──────────────────────────────────────────┘
                   │ Event Processing Pipeline
                   │ (reads logs, updates projections)
                   ▼
┌─────────────────────────────────────────────────────────────┐
│ Layer 2: VAULT ENTITIES (derived, mutable)                  │
│ - Materialized views of CURRENT STATE                       │
│ - One file per entity                                       │
│ - Markdown + YAML frontmatter                               │
│ - Wikilink relationships                                    │
└─────────────────────────────────────────────────────────────┘
```

### Event Logs = Facts, Vault = State

**Event Logs** answer: "What happened?"

```jsonl
{"event":"channel.created","timestamp":"2025-11-01T06:00:00Z","channelId":"tch_abc"}
{"event":"message.sent","timestamp":"2025-11-01T06:15:00Z","channelId":"tch_abc"}
{"event":"message.sent","timestamp":"2025-11-01T06:16:00Z","channelId":"tch_abc"}
{"event":"channel.updated","timestamp":"2025-11-01T06:30:00Z","channelId":"tch_abc","description":"New desc"}
```

**Vault Entities** answer: "What is the current state?"

```yaml
# vault/text-channels/general.md
---
id: tch_abc
type: text-channel
name: general
description: New desc              # Latest value from events
created_at: 2025-11-01T06:00:00Z   # From channel.created
message_count: 2                   # Counted from message.sent events
last_message_at: 2025-11-01T06:16:00Z
---
```

### Why Both?

| Question | Answer From |
|----------|-------------|
| What's in #general right now? | **Vault entity** (fast, current state) |
| What was in #general yesterday? | **Event logs** (replay to that time) |
| Who sent messages in #general? | **Event logs** (filter message.sent events) |
| How many members in #general? | **Vault entity** (member_count field) |
| When was #general created? | **Both** (created_at field, or channel.created event) |

**Key Insight**: Vault entities can be **deleted and rebuilt** from event logs!

```bash
# Delete all vault entities
rm -rf vault/text-channels/*.md
rm -rf vault/parties/*.md

# Rebuild from event logs
node bin/run.js replay

# All entities recreated perfectly!
```

## Core Concepts

### 1. One File Per Entity

**Pattern**: Each entity is ONE markdown file

```
vault/
├── text-channels/
│   ├── general.md          # One channel
│   ├── engineering.md      # One channel
│   └── random.md           # One channel
├── parties/
│   ├── roshan-rao.md       # One party
│   └── evolutionaryscale.md
└── users/
    ├── alice.md            # One user
    └── bob.md              # One user
```

**NOT** like traditional databases:
```sql
-- Traditional: All entities in one table
SELECT * FROM channels WHERE id = 'tch_abc';

-- Vault: Each entity is a separate file
cat vault/text-channels/general.md
```

### 2. Markdown + YAML Frontmatter

**Format**: Structured data in frontmatter, human notes in body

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

## AI Instructions
This channel is for general testing and discussion.
Provide helpful responses and track all latency measurements.
```

**Benefits**:
- **Frontmatter** = Machine-readable (YAML)
- **Body** = Human-readable (Markdown)
- **One file** = Both data and documentation
- **AI-friendly** = LLMs understand both parts

### 3. Wikilinks for Relationships

**Instead of foreign keys**:

```yaml
# Traditional database
created_by: "usr_01k8z0sgz60d4s7r54d1dfvzxz"  # Just an ID

# Vault with wikilinks
created_by: '[[users/alice]]'  # Click-through link in Obsidian!
```

**Relationship patterns**:

```yaml
# Single reference
channel: '[[text-channels/general]]'

# Array of references
members:
  - '[[users/alice]]'
  - '[[users/bob]]'
  - '[[users/charlie]]'

# Nested object with reference
participants:
  - id: '[[users/alice]]'
    name: Alice Smith
    role: owner
```

**Obsidian superpowers**:
- Click wikilink → jump to entity
- Backlinks panel → see all references to this entity
- Graph view → visualize relationships

### 4. ULID IDs with Prefixes

**Format**: `{prefix}_{26-char-ulid}`

```typescript
// Entity type prefixes
tch_  // TextChannel
dm_   // DirectMessage
msg_  // Message
usr_  // User
pty_  // Party
ind_  // Individual
org_  // Organization
opp_  // Opportunity
```

**Example IDs**:
```
tch_01k8z0sgz90e5t8s65e2egwaye  // #general channel
usr_01k8z0sgz60d4s7r54d1dfvzxz  // Alice user
pty_01k8z0sgzf2258hpac7jtv43j4  // Roshan Rao party
```

**Benefits**:
- **Time-ordered**: Earlier ULIDs < later ULIDs
- **Globally unique**: No collisions
- **Type-prefixed**: Know entity type from ID
- **URL-safe**: No special characters

### 5. Slugs for Filenames

**Pattern**: Human-readable slugs, not IDs

```
# Good: Slug-based filenames
vault/parties/roshan-rao.md
vault/text-channels/general.md

# Bad: ID-based filenames (not human-friendly)
vault/parties/pty_01k8z0sgzf2258hpac7jtv43j4.md
vault/text-channels/tch_01k8z0sgz90e5t8s65e2egwaye.md
```

**Slug generation**:
```typescript
function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')  // Replace non-alphanumeric with -
    .replace(/^-+|-+$/g, '');     // Trim leading/trailing -
}

slugify('Roshan Rao') // → 'roshan-rao'
slugify('#general')   // → 'general'
slugify('ESM-2 Paper') // → 'esm-2-paper'
```

### 6. Denormalization for Performance

**Strategy**: Store both wikilink AND display value

```yaml
# Denormalized (fast display)
created_by: '[[users/alice]]'
created_by_name: Alice Smith      # Don't need to load user to show name

# Array denormalization
members:
  - id: '[[users/alice]]'
    name: Alice Smith             # Display name cached
    avatar_color: '#8b5cf6'       # Avatar cached
  - id: '[[users/bob]]'
    name: Bob Johnson
    avatar_color: '#10b981'
```

**Why denormalize?**
- **Fast rendering**: Don't load 10 files to show member list
- **Fewer disk reads**: Display name without loading entity
- **WebSocket efficiency**: Send full data in one message

**Trade-off**: Data might be stale if user changes name
- **Solution**: Event processor updates denormalized data on user.updated event

## Directory Structure

```
vault/
├── _logs/                          # Event logs (Source of Truth)
│   ├── channels/
│   │   ├── general/
│   │   │   ├── 2025-11-01.md      # Daily message log
│   │   │   ├── events.jsonl       # Channel lifecycle events
│   │   │   └── metrics.jsonl      # Latency metrics
│   │   └── ...
│   ├── direct-messages/
│   ├── parties/
│   ├── system/
│   └── users/
│
├── _schemas/                       # JSON Schema validation (optional)
│   ├── TextChannel.schema.json
│   ├── DirectMessage.schema.json
│   ├── Party.schema.json
│   └── User.schema.json
│
├── changes.log                     # Master change log (all file writes)
│
├── text-channels/                  # Channel entities (materialized views)
│   ├── general.md
│   ├── engineering.md
│   └── random.md
│
├── direct-messages/                # DM entities
│   ├── dm-alice-codex.md
│   ├── dm-alice-bob.md
│   └── ...
│
├── parties/                        # Party entities (universal identity)
│   ├── roshan-rao.md
│   ├── alex-rives.md
│   ├── evolutionaryscale.md
│   └── ...
│
├── individuals/                    # Individual (person) details
│   ├── roshan-rao.md
│   └── alex-rives.md
│
├── organizations/                  # Organization (company) details
│   ├── evolutionaryscale.md
│   └── meta-ai.md
│
├── party-identifications/          # External IDs linked to parties
│   ├── roshan-rao-orcid.md
│   ├── roshan-rao-github.md
│   └── ...
│
├── users/                          # User entities (sales4 accounts)
│   ├── alice.md
│   ├── bob.md
│   └── ...
│
├── channels/                       # Channel entities (for Party channels)
│   ├── party-roshan-rao.md        # Channel for Party: Roshan Rao
│   ├── party-evolutionaryscale.md
│   └── ...
│
└── crm.db                          # SQLite cache (optional, derived)
```

## Entity Schemas

### TextChannel Entity

```yaml
# vault/text-channels/general.md
---
# Identity
id: tch_01k8z0sgz90e5t8s65e2egwaye
type: text-channel
name: general
slug: general

# Display
description: Main discussion channel
topic: null

# Metadata
created_at: 2025-11-01T00:00:00.000000Z
created_by: '[[users/admin]]'
created_by_name: Admin

# State
is_default: true
is_archived: false
archived_at: null

# Relationships
members:
  - id: '[[users/alice]]'
    name: Alice Smith
    joined_at: 2025-11-01T00:00:00.000000Z
  - id: '[[users/bob]]'
    name: Bob Johnson
    joined_at: 2025-11-01T01:00:00.000000Z

# Counts (derived from logs)
member_count: 2
message_count: 127
last_message_at: 2025-11-01T06:00:00.000000Z
last_message_by: '[[users/alice]]'

# Event log reference
event_log: _logs/channels/general/events.jsonl
message_log: _logs/channels/general/2025-11-01.md
---
# #general

Welcome to the general channel!

## Purpose
Main discussion area for sales4ce testing.

## Guidelines
- Be respectful
- Stay on topic
- Test latency measurements

## AI Instructions
This channel is for general testing and discussion.
Provide helpful responses and track all latency measurements.

## Recent Activity
- 2025-11-01 06:00 - Alice joined
- 2025-11-01 06:15 - 127 messages sent
- 2025-11-01 06:30 - Bob joined
```

### DirectMessage Entity

```yaml
# vault/direct-messages/dm-alice-codex.md
---
# Identity
id: dm_01k8z0sgza1f6u9t76f3fhxbzf
type: direct-message
slug: dm-alice-codex

# DM Type
dm_type: ai-dm  # ai-dm | user-dm

# Participants
participants:
  - id: '[[users/alice]]'
    name: Alice Smith
    type: user
  - id: '[[ai-assistants/codex]]'
    name: Codex
    type: ai
    ai_model: command-a-03-2025

# Metadata
created_at: 2025-11-01T05:30:00.000000Z
created_by: '[[users/alice]]'

# Counts
message_count: 42
last_message_at: 2025-11-01T06:45:00.000000Z
last_message_by: '[[ai-assistants/codex]]'

# Event log reference
event_log: _logs/direct-messages/dm-alice-codex/events.jsonl
message_log: _logs/direct-messages/dm-alice-codex/2025-11-01.md
---
# DM: Alice ↔ Codex

Private conversation with AI assistant Codex.

## AI Instructions
You are Codex, a helpful coding assistant specializing in React and TypeScript.

Be concise, provide code examples, and focus on best practices.

## Conversation Summary
Alice is asking for help with React hooks and state management.

## Recent Messages
- 42 messages exchanged
- Last message: 2025-11-01 06:45
- Topics: React hooks, TypeScript types, WebSocket integration
```

### Party Entity

```yaml
# vault/parties/roshan-rao.md
---
# Identity
id: pty_01k8z0sgzf2258hpac7jtv43j4
type: party
name: Roshan Rao
canonical_name: roshan rao  # Normalized for matching
party_type: Individual      # Individual | Organization | Household

# Subtypes
individual_id: '[[individuals/roshan-rao]]'
organization_id: null

# Channel (object-channel pattern)
channel_id: '[[channels/party-roshan-rao]]'

# Identity Resolution
unified_score: 1.0          # Confidence this is correct merge
merge_source_party_ids: []  # If merged from duplicates
global_party_id: null       # Cross-system master ID

# Relationships
primary_organization: '[[parties/evolutionaryscale]]'

# Metadata
created_at: 2025-11-01T00:00:00.000000Z
updated_at: 2025-11-01T06:00:00.000000Z

# Event log reference
event_log: _logs/parties/roshan-rao/events.jsonl
activity_log: _logs/parties/roshan-rao/2025-11-01.md
---
# Roshan Rao

Research scientist at EvolutionaryScale, expert in protein language models.

## Background
Former Meta AI researcher, co-developed ESM-2 and ESMFold.

## Research Areas
- Protein language models
- Structural biology
- Machine learning for biology

## Key Publications
1. ESM-2 (2022)
2. ESMFold (2023)
3. Biological structure and function emerge from scaling (Nature 2021)

## Contact Information
- Email: roshan@evolutionaryscale.ai
- ORCID: 0000-0001-2345-6789
- GitHub: rmrao

## Opportunities
- Potential collaboration on protein design platform
- Speaker for company webinar?
- Beta tester for new tools

## Activity Feed
See [[channels/party-roshan-rao]] for all discussions about Roshan.
```

### User Entity

```yaml
# vault/users/alice.md
---
# Identity
id: usr_01k8z0sgz60d4s7r54d1dfvzxz
type: user
username: alice
slug: alice

# Profile
display_name: Alice Smith
email: alice@example.com
avatar_url: null
avatar_color: '#8b5cf6'

# Authentication
password_hash: $2b$10$...  # bcrypt hash
session_token: null
last_login: 2025-11-01T05:00:00.000000Z

# Status
status: online  # online | offline | away
last_seen: 2025-11-01T06:45:00.000000Z

# Memberships (wikilinks)
text_channels:
  - '[[text-channels/general]]'
  - '[[text-channels/engineering]]'

dm_channels:
  - '[[direct-messages/dm-alice-codex]]'
  - '[[direct-messages/dm-alice-bob]]'

# Counts
message_count: 127
channels_joined: 2
dms_created: 2

# Metadata
created_at: 2025-11-01T05:00:00.000000Z

# Event log reference
event_log: _logs/users/alice/events.jsonl
activity_log: _logs/users/alice/2025-11-01.md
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

## Recent Activity
- 2025-11-01 06:45 - Last seen
- 2025-11-01 06:30 - Sent message in #general
- 2025-11-01 06:00 - Joined #general
```

## CRUD Operations

### Create Entity

```typescript
// src/services/vault-writer.ts
import * as fs from 'fs/promises';
import * as path from 'path';
import matter from 'gray-matter';
import { ulid } from 'ulid';

export class VaultWriter {
  constructor(private readonly vaultPath: string) {}

  /**
   * Create a TextChannel entity
   */
  async createTextChannel(data: {
    name: string;
    description?: string;
    created_by: string;
    is_default?: boolean;
  }): Promise<string> {
    // Generate ID and slug
    const id = `tch_${ulid().toLowerCase()}`;
    const slug = this.slugify(data.name);

    // Frontmatter
    const frontmatter = {
      id,
      type: 'text-channel',
      name: data.name,
      slug,
      description: data.description || '',
      created_at: new Date().toISOString(),
      created_by: `[[users/${data.created_by}]]`,
      is_default: data.is_default || false,
      is_archived: false,
      members: [],
      member_count: 0,
      message_count: 0,
      last_message_at: null,
    };

    // Body
    const body = `# #${data.name}\n\n${data.description || 'Channel description.'}\n`;

    // Write file
    const filePath = path.join(this.vaultPath, 'text-channels', `${slug}.md`);
    const content = matter.stringify(body, frontmatter);
    await fs.writeFile(filePath, content, 'utf-8');

    // Log to changes.log
    await this.logChange('write', `text-channels/${slug}.md`);

    return id;
  }

  private slugify(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  private async logChange(action: string, filePath: string): Promise<void> {
    const changeLog = path.join(this.vaultPath, 'changes.log');
    const entry = JSON.stringify({
      timestamp: new Date().toISOString(),
      action,
      filePath,
    }) + '\n';
    await fs.appendFile(changeLog, entry, 'utf-8');
  }
}
```

### Read Entity

```typescript
// src/services/vault-reader.ts
import * as fs from 'fs/promises';
import * as path from 'path';
import matter from 'gray-matter';

export class VaultReader {
  constructor(private readonly vaultPath: string) {}

  /**
   * Read entity by type and slug
   */
  async readEntity(entityType: string, slug: string): Promise<any> {
    const filePath = path.join(this.vaultPath, entityType, `${slug}.md`);

    try {
      const content = await fs.readFile(filePath, 'utf-8');
      const parsed = matter(content);

      return {
        ...parsed.data,
        body: parsed.content,
        _filePath: filePath,
      };
    } catch (error) {
      if ((error as any).code === 'ENOENT') {
        return null;
      }
      throw error;
    }
  }

  /**
   * Read all entities of a type
   */
  async readAllEntities(entityType: string): Promise<any[]> {
    const dirPath = path.join(this.vaultPath, entityType);

    try {
      const files = await fs.readdir(dirPath);
      const mdFiles = files.filter(f => f.endsWith('.md'));

      const entities = [];
      for (const file of mdFiles) {
        const slug = file.replace('.md', '');
        const entity = await this.readEntity(entityType, slug);
        if (entity) {
          entities.push(entity);
        }
      }

      return entities;
    } catch (error) {
      if ((error as any).code === 'ENOENT') {
        return [];
      }
      throw error;
    }
  }

  /**
   * Resolve wikilink to entity
   */
  async resolveWikilink(wikilink: string): Promise<any | null> {
    // Parse wikilink: [[entity-type/slug]]
    const match = wikilink.match(/\[\[([^\/]+)\/([^\]]+)\]\]/);
    if (!match) return null;

    const [_, entityType, slug] = match;
    return this.readEntity(entityType, slug);
  }
}
```

### Update Entity

```typescript
/**
 * Update entity fields
 */
async updateEntity(
  entityType: string,
  slug: string,
  updates: Partial<any>
): Promise<void> {
  const filePath = path.join(this.vaultPath, entityType, `${slug}.md`);

  // Read current content
  const content = await fs.readFile(filePath, 'utf-8');
  const parsed = matter(content);

  // Update frontmatter
  parsed.data = {
    ...parsed.data,
    ...updates,
    updated_at: new Date().toISOString(),
  };

  // Write back
  const updated = matter.stringify(parsed.content, parsed.data);
  await fs.writeFile(filePath, updated, 'utf-8');

  // Log to changes.log
  await this.logChange('write', `${entityType}/${slug}.md`);
}

/**
 * Increment a counter field
 */
async incrementField(
  entityType: string,
  slug: string,
  field: string,
  amount: number = 1
): Promise<void> {
  const entity = await this.readEntity(entityType, slug);
  const currentValue = entity[field] || 0;

  await this.updateEntity(entityType, slug, {
    [field]: currentValue + amount,
  });
}
```

### Delete Entity (Soft Delete)

```typescript
/**
 * Soft delete entity (mark as archived)
 */
async archiveEntity(entityType: string, slug: string): Promise<void> {
  await this.updateEntity(entityType, slug, {
    is_archived: true,
    archived_at: new Date().toISOString(),
  });
}

/**
 * Hard delete entity (actually remove file)
 */
async deleteEntity(entityType: string, slug: string): Promise<void> {
  const filePath = path.join(this.vaultPath, entityType, `${slug}.md`);
  await fs.unlink(filePath);

  // Log to changes.log
  await this.logChange('delete', `${entityType}/${slug}.md`);
}
```

## Implementation Phases

### Phase 1: Core Vault Services (3-4 hours)

**Goal**: Basic read/write operations for vault entities

**Tasks**:
1. Create `VaultWriter` service
   - `createTextChannel()`
   - `createDirectMessage()`
   - `createUser()`
   - `updateEntity()`
   - `archiveEntity()`

2. Create `VaultReader` service
   - `readEntity(entityType, slug)`
   - `readAllEntities(entityType)`
   - `resolveWikilink(wikilink)`

3. Implement slug generation
   - `slugify(name)` helper

4. Implement ULID ID generation
   - Prefixes for each entity type

**Deliverables**:
- `src/services/vault-writer.ts`
- `src/services/vault-reader.ts`
- `src/utils/slugify.ts`
- `src/utils/ulid-prefixes.ts`

### Phase 2: Entity Schemas (2-3 hours)

**Goal**: TypeScript interfaces and JSON schemas for all entities

**Tasks**:
1. TypeScript interfaces
   - `TextChannel`, `DirectMessage`, `User`, `Party`, etc.

2. JSON Schemas (optional)
   - `vault/_schemas/TextChannel.schema.json`
   - Validation with Ajv library

3. Schema validation in VaultWriter
   - Validate before writing

**Deliverables**:
- `src/types/entities.ts`
- `vault/_schemas/*.schema.json`
- Schema validation in VaultWriter

### Phase 3: Wikilink Utilities (2-3 hours)

**Goal**: Helper functions for working with wikilinks

**Tasks**:
1. Wikilink parser
   - `parseWikilink(link)` → `{entityType, slug}`

2. Wikilink generator
   - `toWikilink(entityType, slug)` → `'[[entityType/slug]]'`

3. Wikilink resolver
   - `resolveWikilink(link)` → load entity

4. Backlink finder
   - `findBacklinks(entityType, slug)` → all entities referencing this one

**Deliverables**:
- `src/utils/wikilinks.ts`
- Wikilink resolver in VaultReader

### Phase 4: Integration with Event Processing (3-4 hours)

**Goal**: Event processor updates vault entities

**Tasks**:
1. Update `EventProcessor` to use `VaultWriter`
   - `message.sent` → increment message_count in channel
   - `channel.created` → create channel entity
   - `user.registered` → create user entity

2. Denormalize data in entities
   - Store user names with wikilinks
   - Cache frequently accessed data

3. Handle entity deletions
   - `channel.deleted` → archive entity

**Deliverables**:
- Updated `EventProcessor` with vault integration
- All events update vault entities correctly

### Phase 5: Obsidian Compatibility (1-2 hours)

**Goal**: Ensure vault works in Obsidian

**Tasks**:
1. Create `.obsidian/` config (optional)
   - Workspace settings
   - Graph view settings

2. Test in Obsidian
   - Open `vault/` as Obsidian vault
   - Verify wikilinks work
   - Check graph view
   - Test backlinks

**Deliverables**:
- Obsidian-compatible vault structure
- Documentation on using vault in Obsidian

## Benefits for sales4

### 1. Human-Readable Data

```bash
# Open any entity in text editor
cat vault/text-channels/general.md

# Or in VS Code
code vault/parties/roshan-rao.md
```

### 2. Git-Versioned Entities

```bash
# See entity history
git log vault/text-channels/general.md

# See what changed
git diff HEAD~1 vault/text-channels/general.md

# Rollback entity
git checkout HEAD~1 vault/text-channels/general.md
```

### 3. Obsidian Graph View

Open `vault/` in Obsidian:
- See visual graph of all entities and relationships
- Click wikilinks to navigate
- Backlinks show all references
- Search across all entities

### 4. AI-Native Data

LLMs can read vault directly:

```
User: What channels exist?
AI: Let me read the vault.
→ readdir('vault/text-channels')
→ ['general.md', 'engineering.md', 'random.md']
AI: There are 3 channels: #general, #engineering, #random
```

### 5. No Database Migrations

```typescript
// Add new field - no migration needed!
await vaultWriter.updateEntity('text-channels', 'general', {
  new_feature: 'some value',  // Just add it!
});
```

## Success Criteria

✅ All entities stored as Markdown + YAML files
✅ One file per entity (no consolidation)
✅ Wikilinks work in Obsidian
✅ ULID IDs with type prefixes
✅ Slug-based filenames
✅ Event processor updates vault entities
✅ Can read/write entities with VaultReader/VaultWriter
✅ changes.log tracks all file writes
✅ Git history shows entity changes
✅ Can rebuild vault from event logs

## Next Steps

1. ✅ Read this plan
2. 🔄 Implement Phase 1 (Core Services)
3. ⏳ Implement Phase 2 (Entity Schemas)
4. ⏳ Implement Phase 3 (Wikilink Utilities)
5. ⏳ Implement Phase 4 (Event Integration)
6. ⏳ Implement Phase 5 (Obsidian Compatibility)
7. ⏳ Test full vault workflow
8. ⏳ Open vault in Obsidian and verify

## Conclusion

The Vault provides **human-readable entity storage** that complements the event log architecture:

- **Event logs** = Source of Truth (what happened)
- **Vault entities** = Materialized views (current state)
- **Markdown + YAML** = Human AND machine readable
- **Wikilinks** = Rich relationships with Obsidian support
- **Git-versioned** = Full history with rollback

Together, event logs and vault make sales4 a **transparent, auditable, AI-native intelligence platform** where every piece of data is readable, queryable, and version-controlled.
