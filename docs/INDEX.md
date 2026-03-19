# Sales4ce Documentation Index

**Last Updated:** 2025-11-01

## Overview

This directory contains research, planning, and implementation documents for sales4ce - a real-time latency testing framework with AI chat capabilities.

## Quick Start

**VISION** - Read these FIRST to understand the philosophy:
1. `VISION-minimal-salesforce.md` - ⭐ **START HERE** - Why we minimize structured fields
2. `VISION-minimal-salesforce-field-selection.md` - What goes in frontmatter vs Markdown
3. `VISION-minimal-salesforce-markdown-search.md` - Proof that Markdown search is fast

**ARCHITECTURE** - Then read the foundational architecture plans:
4. `PLAN-event-log-architecture.md` - The "Magic Bus" event log system (foundational)
5. `PLAN-vault-implementation.md` - Vault entity storage (Markdown + YAML + wikilinks)
6. `PLAN-party-implementation.md` - Party model & object-channel pattern (Salesforce-inspired)

**FEATURES** - Then implement features in this order:
7. `RESEARCH-users.md` - Understand user system from doibio
8. `PLAN-users.md` - Implement users first
9. `PLAN-dms.md` - Then add DMs
10. `PLAN-channel-docs.md` - Then add channel instructions

## Feature Planning Documents

### 1. User System
**Status:** ✅ Implemented (local SQLite + bcrypt)
**Dependencies:** None

- **`PLAN-users.md`** - Implementation plan for adding users to sales4
- Research docs moved to `old-docs/`

**What it adds:**
- Username/password authentication
- User profiles with display names
- Session management with localStorage
- User IDs stored with messages
- Online/offline presence tracking
- File-based storage (YML format)

### 2. Direct Messages (DMs)
**Status:** 📋 Planned
**Dependencies:** User system (PLAN-users.md)
**Estimate:** 13-17 hours

- **`PLAN-dms.md`** - Implementation plan for DM channels with AI assistants

**What it adds:**
- DM section in sidebar (like Discord/Slack)
- Create AI assistant DMs with random names
- 88 unique AI personalities ("Crazy 88s")
- Per-DM conversation persistence (YML logs)
- Separate history for each DM
- Future: user-to-user DMs

### 3. Channel Documentation
**Status:** 📋 Planned
**Dependencies:** Users, DMs
**Estimate:** 8 hours (12-14 with rich editor)

- **`PLAN-channel-docs.md`** - Per-channel markdown instruction files

**What it adds:**
- `instructions.md` file per channel
- Editable markdown in modal UI
- AI system prompts from instructions
- Channel purpose/guidelines display
- Future: rich markdown editor

### 4. AI Streaming
**Status:** ✅ Implemented
**Dependencies:** None

- **`RESEARCH-ai-streaming.md`** - Research on Cohere streaming implementation
- **`PLAN-ai-streaming.md`** - Implementation plan (completed)

**Features:**
- `.co` command for AI chat in #general
- Cohere command-a-03-2025 model
- Character-by-character streaming
- Full latency tracking on streamed chunks
- Markdown rendering for AI responses

## Foundational Architecture Plans (NEW! 🎯)

### 5. Event Log Architecture ("Magic Bus")
**Status:** 📋 Planning
**Dependencies:** None (foundational)
**Estimate:** 12-16 hours

- **`PLAN-event-log-architecture.md`** - ⭐ **READ FIRST** - Immutable append-only event logs

**What it adds:**
- Immutable append-only log files on disk
- Text files as Single Source of Truth
- ALL events logged: object changes, messages, metrics, typing
- One log file per object, one directory per entity
- Event sourcing architecture (rebuild state from logs)
- Time-travel debugging (replay to any point in time)
- Complete audit trail of all system actions
- JSONL + Markdown log formats

**Philosophy:**
- Event logs = Facts (what happened)
- Vault entities = State (current state derived from events)
- Can delete vault and rebuild from logs
- Git-versioned history of all events
- AI-native (LLMs can read logs directly)

### 6. Vault Implementation
**Status:** 📋 Planning
**Dependencies:** Event Log Architecture
**Estimate:** 10-14 hours

- **`PLAN-vault-implementation.md`** - Markdown + YAML entity storage system

**What it adds:**
- Entities stored as Markdown files with YAML frontmatter
- One file per entity (not database tables)
- Wikilinks for relationships (`[[entity-type/slug]]`)
- ULID IDs with type prefixes (`tch_`, `dm_`, `usr_`, `pty_`)
- Obsidian compatible (graph view, backlinks, search)
- Git versioned (full history with rollback)
- VaultReader and VaultWriter services
- Master changes.log tracks all file writes
- Event processor updates vault from logs

**Philosophy:**
- Vault entities = Materialized views from event logs
- Human-readable data (open in any text editor)
- No database migrations (just add fields)
- AI-native (LLMs can read/write Markdown)

### 7. Party Model & Object-Channel Pattern
**Status:** 📋 Planning
**Dependencies:** Event Log Architecture, Vault Implementation
**Estimate:** 14-18 hours

- **`PLAN-party-implementation.md`** - Universal identity with automatic channels

**What it adds:**
- **Party entity** (universal identity for person OR organization)
- **Automatic channel creation** (every Party gets a channel)
- **Object-channel pattern** (like Salesforce Chatter)
- **Party channels** in sidebar (PARTIES section)
- **Identity resolution** (merge duplicates across ORCID, GitHub, etc.)
- **Contextual AI** (AI knows which Party you're discussing)
- **PartyIdentification** (link external IDs to Party)
- Individual and Organization subtypes

**Philosophy:**
- Party is first-class (not `Party__c` custom object)
- Every object is a collaborative workspace
- AI knows what you're discussing (Party context)
- Team collaborates in context (#roshan-rao channel)
- Stable identity even as relationships change
- "Perfected version of Salesforce"

**Sidebar Structure:**
```
TEXT CHANNELS (#general)
DIRECT MESSAGES (Alice ↔ Codex)
PARTIES
  👤 Roshan Rao → #roshan-rao
  👤 Alex Rives → #alex-rives
  🏢 EvolutionaryScale → #evolutionaryscale
```

## Vision Documents (NEW! 🎯)

### Minimal Salesforce - Field Strategy
**Location:** Critical lessons learned from previous implementations

- **`VISION-minimal-salesforce.md`** - ⭐ **READ FIRST** - Core philosophy: minimal fields, rich Markdown
- **`VISION-minimal-salesforce-field-selection.md`** - Decision criteria for frontmatter vs Markdown
- **`VISION-minimal-salesforce-markdown-search.md`** - Proof that Markdown search is fast (benchmarks)

**Key Principles:**
- **Minimal frontmatter**: Only what's essential for indexing/querying (id, name, type, timestamps, relationships)
- **Rich Markdown**: Everything else (industry, descriptions, notes, meetings, publications)
- **No picklist hell**: Industry is free-text in Markdown, not constrained picklist
- **No null proliferation**: Only include fields with values
- **Markdown is searchable**: ripgrep is 10-50x faster than unindexed DB queries
- **Hybrid approach**: Frontmatter → SQLite cache for filtering, Markdown → ripgrep for full-text search

**Learned from Pain Points:**
- ❌ Salesforce `Industry` field (picklist) - 50+ values, everyone uses "Other"
- ❌ 100+ fields per object, 90% are null
- ❌ Schema migrations for every new field
- ❌ Complex validation rules
- ❌ Over-structured data that should be free-form

**Our Approach:**
- ✅ ~10 frontmatter fields per entity (vs 100+)
- ✅ Rich context in Markdown
- ✅ No schema changes to add info (just edit Markdown)
- ✅ Fast full-text search (< 20ms for 10K files)
- ✅ Git-versioned, human-readable, AI-friendly

## Research Documents

### Party Model & Object-Channel Pattern (NEW! 🎯)
**Location:** Core architecture for intelligent entity management

- **`RESEARCH-party-model.md`** - ⭐ **START HERE** - Party entity, identity resolution, sidebar structure
- **`RESEARCH-party-channel-pattern.md`** - Every object has a channel (Salesforce Chatter model)

**Key Findings:**
- **Party = Universal identity:** Person OR organization (not Contact/Account)
- **Object-Channel Pattern:** Every Party has its own channel (`#roshan-rao`)
- **Identity resolution:** Merge duplicates across ORCID, Scholar, GitHub, LinkedIn
- **Contextual AI:** AI knows which Party conversation is about
- **Sidebar structure:**
  - TEXT CHANNELS (#general)
  - DIRECT MESSAGES (DMs with users/AI)
  - PARTIES (Roshan Rao, Alex Rives, EvolutionaryScale)

**Architecture Inspiration:**
- Salesforce Cloud Information Model (CIM)
- Salesforce Chatter (object feeds)
- doibio Party implementation
- **Perfected version:** Party is first-class, not `Party__c` custom object

### Vault Architecture
**Location:** Entity storage system research

- **`RESEARCH-vault-summary.md`** - ⭐ **START HERE** - Executive summary with sales4 examples
- **`RESEARCH-vault-architecture.md`** - Complete architecture, design principles, directory structure
- **`RESEARCH-entity-storage.md`** - Markdown + YAML frontmatter format, file conventions
- **`RESEARCH-relationships.md`** - Wikilink patterns for entity relationships

**Key Findings:**
- **File-system first:** Entities = Markdown files with YAML frontmatter
- **One file per entity:** `vault/{entity-type}/{slug}.md`
- **Wikilinks for relationships:** `[[entity-type/slug]]` instead of foreign keys
- **Obsidian compatible:** Graph view, backlinks, search
- **Git versioned:** Full history, rollback, audit trail
- **ULID IDs:** `{prefix}_{26-char-ulid}` (e.g., `tch_01k8...`)
- **Dual-layer optional:** Markdown files + SQLite cache for queries

### doibio/comms-app User Research
**Location:** Moved to `old-docs/` (historical Supabase-based research from doibio project)

- `old-docs/COMMS-APP-USER-RESEARCH-INDEX.md`
- `old-docs/comms-app-user-research.md`
- `old-docs/comms-app-user-quick-reference.md`
- `old-docs/comms-app-user-architecture.md`
- `old-docs/RESEARCH-users.md`

## Implementation Roadmap

### Phase 0: Foundational Architecture (REQUIRED FIRST)
**Why First:** Everything else depends on this architecture

**0.1 Event Log Architecture**
1. EventLogger service (JSONL + Markdown logging)
2. EventReader service (read and tail logs)
3. Master changes.log (track all file writes)
4. EventWatcher service (detect new events)
5. EventProcessor service (update projections from events)

**Deliverables:**
- All events logged to immutable files
- Event processing pipeline working
- Can replay events to rebuild state

**0.2 Vault Implementation**
1. VaultWriter service (create/update entities)
2. VaultReader service (read entities, resolve wikilinks)
3. Entity schemas (TypeScript + JSON Schema)
4. Wikilink utilities (parse, generate, resolve)
5. Integration with event processor

**Deliverables:**
- Entities stored as Markdown + YAML files
- Wikilinks working
- Event processor updates vault
- Obsidian compatible

**0.3 Party Model**
1. Party entity (universal identity)
2. Individual and Organization subtypes
3. Automatic channel creation for Parties
4. PartyIdentification (external ID linking)
5. Sidebar PARTIES section
6. Contextual AI with Party context

**Deliverables:**
- Create Parties (Individual/Organization)
- Every Party has a channel
- PARTIES sidebar section
- AI knows Party context

### Phase 1: User System
**Why Next:** Required for authentication and sessions

1. User entities in vault
2. Session management
3. WebSocket authentication protocol
4. Login/register UI
5. User presence tracking

**Deliverables:**
- Users can register and login
- Sessions persist across refresh
- Online/offline status tracking

### Phase 2: Direct Messages
**Why Next:** Provides context for AI conversations

1. DirectMessage entities in vault
2. AI name generator (88 unique names)
3. WebSocket DM protocol
4. DM list UI in sidebar
5. AI response integration with DM context

**Deliverables:**
- Create AI DMs from sidebar
- Multiple independent AI conversations
- Persistent DM history
- Full AI context per DM

### Phase 3: Channel Documentation
**Why Last:** Enhances both channels and DMs

1. Instructions in channel Markdown body
2. WebSocket protocol for get/update
3. Instructions modal UI
4. AI uses instructions as system prompt
5. Default templates for channels

**Deliverables:**
- View/edit channel instructions
- Customize AI personalities
- Channel purpose documentation
- Instructions persist to vault

### Phase 4: Future Enhancements
**Optional improvements:**

- Rich markdown editor for instructions
- User-to-user DMs
- Channel permissions and roles
- Unread message badges
- DM search and archiving
- User profiles and avatars
- Embedded document editor
- Template library for AI personalities
- Opportunity entities with channels
- Project entities with channels

## File Organization

```
docs/
├── INDEX.md                                    # This file
│
├── Foundational Architecture Plans (NEW!)
│   ├── PLAN-event-log-architecture.md         # Magic Bus (event logs)
│   ├── PLAN-vault-implementation.md           # Vault (Markdown entities)
│   └── PLAN-party-implementation.md           # Party model (object channels)
│
├── Feature Planning
│   ├── RESEARCH-users.md                      # User system research
│   ├── PLAN-users.md                          # User implementation plan
│   ├── PLAN-dms.md                            # DM implementation plan
│   └── PLAN-channel-docs.md                   # Channel docs plan
│
├── Implemented Features
│   ├── RESEARCH-ai-streaming.md               # AI streaming research
│   └── PLAN-ai-streaming.md                   # AI streaming plan
│
├── Vision Documents (NEW!)
│   ├── VISION-minimal-salesforce.md                    # Core philosophy
│   ├── VISION-minimal-salesforce-field-selection.md    # Field strategy
│   └── VISION-minimal-salesforce-markdown-search.md    # Search benchmarks
│
├── Research Documents
│   ├── RESEARCH-party-model.md                # Party entity research
│   ├── RESEARCH-party-channel-pattern.md      # Object-channel pattern
│   ├── RESEARCH-vault-summary.md              # Vault summary
│   ├── RESEARCH-vault-architecture.md         # Vault architecture
│   ├── RESEARCH-entity-storage.md             # Markdown + YAML format
│   └── RESEARCH-relationships.md              # Wikilink patterns
│
└── old-docs/                                   # Archived docs (doibio research, old plans)
```

## Technical Architecture

### Two-Layer Data Architecture (NEW!)

```
┌─────────────────────────────────────────────────────────────┐
│ Layer 1: EVENT LOGS (append-only, immutable)                │
│ - Source of Truth for WHAT HAPPENED                         │
│ - All events recorded forever                               │
│ - JSONL + Markdown formats                                  │
└──────────────────┬──────────────────────────────────────────┘
                   │ Event Processing Pipeline
                   │ (reads logs, updates projections)
                   ▼
┌─────────────────────────────────────────────────────────────┐
│ Layer 2: VAULT ENTITIES (derived, mutable)                  │
│ - Materialized views of CURRENT STATE                       │
│ - Markdown + YAML frontmatter                               │
│ - Wikilink relationships                                    │
└─────────────────────────────────────────────────────────────┘
```

### Data Storage (New Architecture)

```
vault/
├── _logs/                          # Event logs (Source of Truth)
│   ├── channels/
│   │   ├── general/
│   │   │   ├── 2025-11-01.md      # Daily message log (Markdown)
│   │   │   ├── events.jsonl       # Channel lifecycle events
│   │   │   └── metrics.jsonl      # Latency metrics
│   │   └── ...
│   ├── direct-messages/
│   ├── parties/
│   ├── system/
│   └── users/
│
├── changes.log                     # Master change log (all file writes)
│
├── text-channels/                  # Channel entities (materialized)
│   ├── general.md
│   └── engineering.md
│
├── direct-messages/                # DM entities
│   └── dm-{uuid}.md
│
├── parties/                        # Party entities (universal identity)
│   ├── roshan-rao.md
│   └── evolutionaryscale.md
│
├── channels/                       # Party channels (object-channel pattern)
│   ├── party-roshan-rao.md        # Channel for Party: Roshan Rao
│   └── party-evolutionaryscale.md
│
├── users/                          # User entities
│   ├── alice.md
│   └── bob.md
│
└── crm.db                          # SQLite cache (optional, derived)
```

### Event-Driven Message Flow (NEW!)

```
1. User sends message
   ↓
2. APPEND to event log
   vault/_logs/channels/general/2025-11-01.md
   ↓
3. Event Watcher detects new event
   ↓
4. Event Processor reads event
   - Updates vault/text-channels/general.md (message_count++)
   - Updates crm.db (optional SQLite cache)
   - Broadcasts to WebSocket clients
   ↓
5. Client receives message
   - Renders in UI
   - Tracks latency

AI Response (if Party channel):
   ↓
6. Load Party context
   - Read vault/parties/roshan-rao.md
   - Read vault/individuals/roshan-rao.md
   - Generate AI system prompt from Party data
   ↓
7. Stream from Cohere with Party context
   - AI knows who conversation is about
   - Broadcast typing updates
   - Save response to message log
```

### Key Technologies
- **Server:** Node.js + TypeScript + oclif + WebSockets
- **Client:** React 19 + TypeScript + Vite
- **AI:** Cohere API (command-a-03-2025)
- **Storage:**
  - **Event Logs:** JSONL + Markdown (append-only)
  - **Vault:** Markdown + YAML frontmatter
  - **Optional Cache:** SQLite (derived from logs)
- **IDs:** ULID with type prefixes
- **Relationships:** Wikilinks (Obsidian-compatible)
- **Parsing:** gray-matter (YAML frontmatter)
- **Auth:** bcrypt + session tokens
- **UI:** Custom CSS with purple gradient theme

## Time Estimates

| Feature | Estimate | Dependencies |
|---------|----------|--------------|
| **Foundational Architecture** | | |
| Event Log Architecture | 12-16 hours | None (foundational) |
| Vault Implementation | 10-14 hours | Event Logs |
| Party Model | 14-18 hours | Event Logs, Vault |
| **Features** | | |
| User System | 8-12 hours | Event Logs, Vault |
| DMs | 13-17 hours | Users |
| Channel Docs | 8 hours | Users, DMs |
| **Total** | **65-95 hours** | Sequential |

## Design Principles

1. **Event-Driven First:** Everything flows through immutable event logs
2. **Text Files as Truth:** Markdown files are Single Source of Truth (not databases)
3. **Latency First:** Microsecond-precision timing on all events
4. **Append-Only:** Immutable logs, never modify history
5. **AI-Native:** LLMs can read/write Markdown and YAML directly
6. **Git-Versioned:** Full history with rollback for all data
7. **Obsidian-Compatible:** Graph view, backlinks, wikilinks
8. **Human-Readable:** Open any file in a text editor
9. **Object-Centric:** Every entity is a collaborative workspace
10. **Perfected Salesforce:** Party-first, channels auto-created, AI-native

## Next Steps

**Phase 0: Architecture (REQUIRED FIRST)**
1. ✅ Review all planning documents
2. 🔄 Implement Event Log Architecture (PLAN-event-log-architecture.md)
3. ⏳ Implement Vault (PLAN-vault-implementation.md)
4. ⏳ Implement Party Model (PLAN-party-implementation.md)

**Phase 1: Features**
5. ⏳ Implement user system (PLAN-users.md)
6. ⏳ Implement DMs (PLAN-dms.md)
7. ⏳ Implement channel docs (PLAN-channel-docs.md)

**Phase 2: Testing & Polish**
8. ⏳ Test full workflow
9. ⏳ Test in Obsidian
10. ⏳ Add enhancements

## Questions or Issues?

Refer to the specific PLAN document for detailed implementation steps, code examples, and testing procedures.

Each plan includes:
- Data structures
- Implementation phases
- Code examples
- Testing plan
- Migration strategy
- Success criteria
- Time estimates
