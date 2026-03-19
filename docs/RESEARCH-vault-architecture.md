# Vault Architecture Research

**Date:** 2025-11-01
**Source:** `/home/sness/data/dev/doibio/`
**Purpose:** Understand vault/ entity storage system for sales4 implementation

## Executive Summary

The doibio project implements a **file-system-first architecture** using Obsidian-compatible Markdown files stored in a `vault/` directory. Each entity is a single Markdown file with YAML frontmatter for structured data and Markdown body for human notes. This creates a hybrid system that is:

- **Human-readable** (Markdown + YAML)
- **Version-controlled** (Git)
- **Graph-connected** (Wikilinks)
- **Fast-queryable** (SQLite cache layer)
- **Schema-validated** (JSON Schema)

## Core Design Principles

### 1. File-System First
- **Source of Truth:** Markdown files on disk
- **Not Database-First:** SQLite is a cache, not primary storage
- **Benefit:** Human-readable, version-controlled, portable

### 2. One File Per Entity
- **Pattern:** Each entity = one Markdown file
- **NOT:** Collections or arrays in single files
- **Naming:** Slugified filenames (e.g., `alex-rives.md`)

### 3. Markdown + YAML Frontmatter
```markdown
---
id: rsp_01k8z0sgz7f349bc9rvvcyws80
type: researcher-profile
name: Alex Rives
party_id: '[[parties/alex-rives]]'
institution: '[[organizations/evolutionaryscale-ai]]'
h_index: 25
lead_score: 95
---
# Alex Rives

## Notes
- Research scientist at EvolutionaryScale
- Expert in protein language models
```

**Structure:**
- **Frontmatter:** Structured data (JSON Schema validated)
- **Body:** Free-form Markdown for notes, context, links

### 4. Wikilinks for Relationships
- **Pattern:** `[[entity-type/slug]]`
- **Example:** `party_id: '[[parties/alex-rives]]'`
- **Benefit:** Obsidian graph view, bidirectional navigation
- **Not Foreign Keys:** Links are by slug, not database ID

### 5. Git as History
- **Auto-commit:** Every entity change is committed
- **Auto-push:** Synced to remote repository
- **Audit Trail:** Full history via `git log`
- **Rollback:** `git revert` any change

### 6. Dual-Layer Architecture
```
┌─────────────────────────────────────┐
│  Source of Truth: Markdown Files   │
│  (vault/*.md)                       │
│  - Human-readable                   │
│  - Git-versioned                    │
│  - Obsidian-compatible              │
└─────────────┬───────────────────────┘
              │ Sync
              ↓
┌─────────────────────────────────────┐
│  Query Layer: SQLite Database       │
│  (vault/crm.db)                     │
│  - Fast queries                     │
│  - Joins across entities            │
│  - Analytics                        │
└─────────────────────────────────────┘
```

**Sync Mechanism:**
1. File watcher monitors `vault/` changes
2. Writes changes to `vault/_logs/changes.log` (JSON lines)
3. Worker process reads `changes.log`
4. Worker syncs to SQLite database
5. Both layers stay in sync

### 7. ULID for IDs
- **Format:** `{prefix}_{26-char-ulid}`
- **Example:** `rsp_01k8z0sgz7f349bc9rvvcyws80`
- **Prefixes:**
  - `pty_` = Party
  - `ind_` = Individual
  - `org_` = Organization
  - `rsp_` = ResearcherProfile
  - `opp_` = Opportunity
  - `con_` = Contact

**Benefits:**
- Time-ordered (sortable by creation time)
- Case-insensitive
- Globally unique
- Type-safe (prefix identifies entity type)

### 8. Schema Validation
- **Location:** `vault/_schemas/*.schema.json`
- **Format:** JSON Schema
- **Validation:** On every create/update
- **Enforcement:** Worker rejects invalid entities

### 9. Event Log
- **Location:** `vault/_logs/events-YYYY-MM-DD.md`
- **Format:** Markdown with frontmatter
- **Purpose:** Append-only audit trail
- **Contents:**
  ```markdown
  ---
  timestamp: 2025-11-01T05:30:00.000000Z
  event_type: create
  entity_type: ResearcherProfile
  entity_id: rsp_01k8z0sgz7f349bc9rvvcyws80
  user: system
  ---
  # Create ResearcherProfile: Alex Rives

  Created new researcher profile for Alex Rives.
  ```

### 10. Obsidian Integration
- **Graph View:** Visualize entity relationships
- **Backlinks:** Automatic reverse link tracking
- **Search:** Full-text search across all notes
- **Tags:** Markdown tags for categorization
- **Templates:** Quick entity creation

## Directory Structure

```
vault/
├── _schemas/                 # JSON Schema definitions
│   ├── Individual.schema.json
│   ├── Organization.schema.json
│   ├── ResearcherProfile.schema.json
│   └── ...
│
├── _logs/                    # Event logs (by date)
│   ├── events-2025-11-01.md
│   ├── changes.log           # JSON lines for worker sync
│   └── ...
│
├── _indexes/                 # Index files
│   └── ...
│
├── _hooks/                   # Git hooks
│   └── pre-commit            # Validate schemas before commit
│
├── _automation/              # Automation scripts
│   └── ...
│
├── settings/                 # Configuration
│   └── ...
│
├── {entity-type}/            # One directory per entity type
│   ├── {slug}.md            # One file per entity
│   ├── {slug}.md
│   └── ...
│
├── parties/                  # Universal entities
│   ├── alex-rives.md
│   └── ...
│
├── individuals/              # Person details
│   ├── alex-rives.md
│   └── ...
│
├── organizations/            # Company/institution details
│   ├── evolutionaryscale-ai.md
│   └── ...
│
├── researcher-profiles/      # Academic intelligence hub
│   ├── alex-rives-researcher-profile.md
│   └── ...
│
├── opportunities/            # Sales opportunities
│   ├── esm3-integration.md
│   └── ...
│
└── crm.db                    # SQLite cache (generated)
```

## Entity Types

### Core CRM Entities
- **Account** - Companies/institutions
- **Contact** - Individual contacts
- **Opportunity** - Sales opportunities
- **Lead** - Prospective customers
- **Activity** - Meetings, calls, emails
- **Task** - To-do items
- **Quote** - Price quotes
- **Product** - Product catalog
- **Campaign** - Marketing campaigns

### Party Model (Identity Resolution)
- **Party** - Universal entity (person or org)
- **Individual** - Person demographic data
- **Organization** - Company/institution data
- **Household** - Family unit

### Research Intelligence
- **ResearcherProfile** - Academic intelligence hub
- **OrganizationProfile** - Institution intelligence hub
- **PartySource** - Data provenance tracking
- **PartyEngagement** - Lead scoring
- **PartyIdentification** - External IDs (ORCID, etc.)

### Contact Points
- **ContactPointEmail** - Email addresses
- **ContactPointPhone** - Phone numbers
- **ContactPointAddress** - Physical addresses

## Key Architectural Patterns

### Pattern 1: Hub-and-Spoke

**ResearcherProfile as Hub:**
```yaml
---
id: rsp_01k8z0sgz7f349bc9rvvcyws80
type: researcher-profile
name: Alex Rives
party_id: '[[parties/alex-rives]]'              # Core identity
individual_id: '[[individuals/alex-rives]]'     # Demographics
current_institution: '[[organizations/evolutionaryscale-ai]]'
orcid_profile: '[[orcid-profiles/alex-rives]]'
scholar_profile: '[[scholars/alex-rives]]'
github_profile: '[[github-profiles/alexrives]]'
pubmed_profile: '[[pubmed-profiles/alex-rives]]'
h_index: 25
citation_count: 3500
lead_score: 95
lead_temperature: Hot
---
```

All data sources (ORCID, Scholar, GitHub, etc.) link back to the ResearcherProfile hub.

### Pattern 2: Parent-Child (Up-References)

```yaml
# individuals/alex-rives.md
---
id: ind_01k8z0sgz50c3jhq448eepe10c
party_id: '[[parties/alex-rives]]'  # Links UP to party
person_given_name: Alex
person_family_name: Rives
---
```

Child entities reference their parent via wikilink.

### Pattern 3: Denormalized References

```yaml
# opportunities/esm3-integration.md
---
id: opp_01k8z0sh033xbq5rebxv2vsw8v
name: ESM3 Protein Design Platform Integration
account: '[[accounts/evolutionaryscale]]'       # Denormalized
contact: '[[contacts/alex-rives]]'              # Denormalized
stage: Proposal/Price Quote
amount: 50000
close_date: 2025-12-31
---
```

No cascading updates needed - links are by slug, not ID.

### Pattern 4: Event Sourcing

```
1. Entity created → Event log entry
2. Entity updated → Event log entry
3. Entity deleted → Event log entry
4. Full history in git + event logs
5. Can replay events to rebuild state
```

## Comparison to Traditional Database

| Aspect | Traditional DB | Vault Architecture |
|--------|---------------|-------------------|
| **Storage** | Database tables | Markdown files |
| **Primary Key** | Auto-increment ID | ULID with prefix |
| **Relationships** | Foreign keys | Wikilinks |
| **Schema** | DDL migrations | JSON Schema files |
| **History** | Audit tables | Git commits |
| **Queries** | SQL | SQLite cache layer |
| **Human-readable** | No | Yes (Markdown) |
| **Version control** | Difficult | Native (Git) |
| **Graph view** | Requires tool | Obsidian built-in |
| **Notes/context** | Separate tables | Markdown body |

## Benefits

### 1. Human-Readable
- Open any entity file in text editor
- Read and understand without tools
- Markdown formatting for rich notes

### 2. Version-Controlled
- Full history via Git
- See who changed what, when
- Rollback to any point in time
- Branch/merge for experimentation

### 3. Graph-Connected
- Obsidian graph view visualizes relationships
- Backlinks show all references to entity
- Navigate bidirectionally
- Discover hidden connections

### 4. Fast Queries
- SQLite cache for analytics
- Join across entities
- Aggregate queries
- Full-text search

### 5. Schema-Validated
- JSON Schema ensures data quality
- Validation before commit
- Type safety
- Documentation via schema

### 6. AI-Native
- LLMs can read/write Markdown easily
- Frontmatter is structured for AI parsing
- Body notes provide context for AI
- Git history shows AI-generated changes

### 7. Portable
- No vendor lock-in
- Plain text files
- Works with any tool
- Easy backup/restore

### 8. Obsidian Integration
- Use Obsidian as UI
- Graph view out of the box
- Backlinks panel
- Search and tags
- Daily notes integration

## Trade-offs

### Pros
- ✅ Human-readable and editable
- ✅ Full version history via Git
- ✅ Graph relationships via wikilinks
- ✅ Fast queries via SQLite cache
- ✅ Schema validation
- ✅ Obsidian compatible
- ✅ AI-native architecture
- ✅ No vendor lock-in

### Cons
- ❌ Two layers to keep in sync (markdown + SQLite)
- ❌ File system has limits (millions of files)
- ❌ Git can be slow with large repos
- ❌ SQLite needs rebuilding if corrupted
- ❌ No built-in access control (filesystem only)
- ❌ Concurrent writes need file locking
- ❌ Wikilinks require slug lookup for queries

## Applicability to sales4

### What to Adopt

1. **One File Per Entity**
   - `vault/text-channels/general.md`
   - `vault/direct-messages/dm-{uuid}.md`
   - `vault/users/user-{uuid}.md`

2. **Markdown + YAML Frontmatter**
   - Frontmatter: Structured channel data
   - Body: Channel description, instructions

3. **ULID with Prefixes**
   - `tch_` = TextChannel
   - `dm_` = DirectMessage
   - `msg_` = Message
   - `usr_` = User

4. **Wikilinks for Relationships**
   - `author: '[[users/alice]]'`
   - `channel: '[[text-channels/general]]'`

5. **Event Log**
   - `vault/_logs/events-YYYY-MM-DD.md`
   - Append-only audit trail

6. **JSON Schema Validation**
   - `vault/_schemas/TextChannel.schema.json`
   - `vault/_schemas/DirectMessage.schema.json`

### What to Simplify

1. **No SQLite Cache (Initially)**
   - Start with just Markdown files
   - Add SQLite later if needed for analytics

2. **No Git Auto-Commit (Initially)**
   - Manual Git commits for testing
   - Add automation later

3. **Simpler Entity Types**
   - Just: TextChannel, DirectMessage, Message, User
   - No complex party model

## Next Steps

1. Read `RESEARCH-entity-storage.md` - How entities are stored
2. Read `RESEARCH-relationships.md` - Wikilink patterns
3. Read `RESEARCH-crud-operations.md` - Create/read/update/delete
4. Read `RESEARCH-indexing-sync.md` - Dual-layer sync
5. Read `RESEARCH-schemas.md` - JSON Schema validation

## Conclusion

The vault architecture provides a **file-system-first, human-readable, version-controlled** entity storage system that balances:
- **Simplicity** (Markdown files)
- **Structure** (YAML frontmatter + JSON Schema)
- **Relationships** (Wikilinks)
- **Performance** (SQLite cache)
- **History** (Git)
- **Usability** (Obsidian)

This architecture is ideal for **AI-native applications** where entities need to be both machine-readable and human-editable, with full audit trails and relationship graphs.
