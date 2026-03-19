# FS-CRM System Documentation
**Date:** October 14, 2025
**Branch:** main
**Version:** 0.1.0

## Table of Contents
1. [System Overview](#system-overview)
2. [Core Architecture](#core-architecture)
3. [Data Model](#data-model)
4. [API Services](#api-services)
5. [Web Applications](#web-applications)
6. [Vault Structure](#vault-structure)
7. [Data Flows](#data-flows)
8. [Salesforce Integration](#salesforce-integration)
9. [Testing](#testing)
10. [Development Workflow](#development-workflow)

---

## System Overview

FS-CRM is a **filesystem-first, event-sourced AI CRM system** where Markdown files in a Git-backed vault are the single source of truth. The system is built around three key principles:

1. **Markdown as SSOT**: All CRM records (Accounts, Contacts, Opportunities, etc.) are stored as `.md` files with YAML frontmatter
2. **Event Sourcing**: All changes flow through an event log stored in markdown format
3. **SQLite Projection**: A worker process maintains a read-optimized SQLite database by processing events

### Key Technologies
- **Backend**: TypeScript/Node.js, Express, WebSocket
- **Frontend**: React 18, Vite, TypeScript
- **Database**: SQLite (better-sqlite3) with WAL mode
- **Storage**: Git-backed markdown vault with JSON Schema validation
- **Testing**: Vitest, Playwright, Supertest

### Architecture Style
- Event-sourced with append-only markdown logs
- CQRS: Write to vault via API, read from SQLite projection
- Real-time updates via WebSocket broadcasting
- Three specialized web applications for different use cases

---

## Core Architecture

### Component Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                          │
├─────────────────────────────────────────────────────────────┤
│  sf-app (port 5173)  │  slack-app (5174)  │  quip-app (5175)│
│   Salesforce-style   │  Activity Stream   │  Document Editor │
└───────────────┬──────────────┬─────────────────┬────────────┘
                │              │                 │
                └──────────────┴─────────────────┘
                               │
                    WebSocket + HTTP API
                               │
┌──────────────────────────────┴──────────────────────────────┐
│                     API SERVER (port 9500)                   │
├─────────────────────────────────────────────────────────────┤
│  • REST API (40+ endpoints)                                 │
│  • WebSocket broadcasting                                    │
│  • Event log management                                      │
│  • Query service (SQLite)                                    │
└───────────────┬──────────────────────────────┬──────────────┘
                │                              │
                ▼                              ▼
    ┌───────────────────┐          ┌──────────────────┐
    │   Event Log       │          │  SQLite Database │
    │  (_logs/*.md)     │          │   (crm.db)       │
    │                   │          │                  │
    │  • Append-only    │          │  • Read-optimized│
    │  • Markdown format│          │  • 15 tables     │
    │  • Date-partitioned│         │  • Projection    │
    └─────────┬─────────┘          └────────┬─────────┘
              │                             ▲
              │                             │
              ▼                             │
    ┌─────────────────────────────────────────┐
    │         WORKER PROCESS                   │
    │                                          │
    │  • Watches changes.log                   │
    │  • Processes events                      │
    │  • Updates SQLite projection             │
    └─────────────────┬────────────────────────┘
                      │
                      ▼
              ┌───────────────────┐
              │   VAULT (Git)     │
              │                   │
              │  • Markdown files │
              │  • JSON Schemas   │
              │  • Git hooks      │
              └───────────────────┘
```

### Core Services

#### 1. API Server (`src/api.ts`)
**Port:** 9500
**Lines:** ~1000
**Purpose:** REST API + WebSocket hub

**Key Features:**
- 40+ REST endpoints for CRUD operations
- WebSocket server for real-time updates
- Event log integration
- SQLite query service
- Entity validation
- File management
- Import/export services

**Major Endpoint Groups:**
```typescript
// Entities
GET    /api/entities/:type          // List entities with pagination
GET    /api/entities/:type/:id      // Get single entity
POST   /api/entities                // Create entity
PUT    /api/entities/:type/:id      // Update entity
DELETE /api/entities/:type/:id      // Delete entity

// Files
GET    /api/files                   // List vault files
GET    /api/files/*                 // Get file content with frontmatter
PUT    /api/files/*                 // Update file (async event logging)

// Documents
GET    /api/documents/by-entity/:type/:id  // Get document by entity

// Events
GET    /api/events                  // List events with filters
POST   /api/events                  // Create event
GET    /api/events/:id              // Get event details
PUT    /api/events/:id/status       // Update event status

// Messages (Activity Stream)
POST   /api/messages                // Send message to entity

// Search
GET    /api/search                  // Full-text search

// Relationships
GET    /api/relationships/:entity_type/:entity_id  // Get related entities

// Import/Export
POST   /api/import                  // Bulk import
GET    /api/export                  // Export entities
```

#### 2. Event Log (`src/lib/event-log.ts`)
**Purpose:** Append-only event storage in markdown format

**Data Structure:**
```typescript
interface Event {
  id: string;              // evt_<ulid>
  timestamp: string;       // ISO 8601
  type: EventType;         // create | update | delete | bulk
  entity_type?: string;    // Account, Contact, etc.
  entity_id?: string;      // acc_<ulid>, con_<ulid>, etc.
  data?: any;              // Event payload
  changes?: any;           // Update diffs
  operations?: any[];      // Bulk operations
  status: EventStatus;     // pending | applied | failed
  error?: string;          // Error message if failed
  file_path?: string;      // Related file path
  diff?: string;           // Git-style diff
}
```

**Log Format:**
```markdown
# CRM Event Log - 2025-10-14

## Event evt_01jbcd...

**Timestamp:** 2025-10-14T10:30:00.000Z
**Type:** create
**Entity:** Account
**Entity ID:** acc_01jbcd...
**Status:** applied

### Data

```json
{
  "id": "acc_01jbcd...",
  "name": "Acme Corp",
  "type": "Account",
  ...
}
```

---
```

**Key Methods:**
- `createEvent()`: Create and append event to log
- `readEvents()`: Parse events from markdown
- `updateEventStatus()`: Mark event as applied/failed
- `getRecentEvents()`: Query across multiple log files
- `getPendingEvents()`: Get unapplied events

**Log Partitioning:**
- Files: `_logs/events-YYYY-MM-DD.md`
- One file per day
- Search across 7 days by default

#### 3. Database (`src/lib/database.ts`)
**Purpose:** SQLite projection for fast reads

**Schema:**
- 15 entity tables (accounts, contacts, opportunities, leads, activities, tasks, quotes, products, campaigns, events, orders, contracts, assets, cases, knowledge)
- Foreign key constraints enabled
- Indexes on frequently queried fields
- WAL mode for performance

**Key Methods:**
```typescript
applyEvent(event: Event)      // Process event into database
applyCreate(event)            // INSERT OR REPLACE record
applyUpdate(event)            // UPDATE with dynamic SET clause
applyDelete(event)            // DELETE by ID
extractAccountId(link)        // Parse [[Account:slug]] links
getTableFromId(id)           // Map ID prefix to table name
```

**Entity ID Prefixes:**
```typescript
acc_ → accounts
con_ → contacts
opp_ → opportunities
led_ → leads
act_ → activities
tsk_ → tasks
quo_ → quotes
prd_ → products
cmp_ → campaigns
evt_ → calendar_events
ord_ → orders
ctr_ → contracts
ast_ → assets
cas_ → cases
kav_ → knowledge
```

**Wikilink Resolution:**
The database extracts foreign keys from typed wikilinks in frontmatter:
```yaml
account: "[[Account:acme-corp]]"  →  account_id = acc_01jbcd...
```

This is done by slug-based lookup: `lower(replace(name, ' ', '-'))`

#### 4. Worker Process (`src/worker.ts`)
**Purpose:** Sync vault changes to SQLite

**Workflow:**
```
1. Watch changes.log for new entries
2. Parse JSON lines: { filePath: "accounts/acme.md", action: "create" }
3. Read markdown file and parse frontmatter
4. Call CRMDatabase.applyEvent() to update SQLite
5. Log result to sync_log table
6. Repeat every 1 second
```

**changes.log Format:**
```json
{"filePath":"accounts/acme-corp.md","action":"create","timestamp":"2025-10-14T10:30:00.000Z"}
{"filePath":"contacts/jane-doe.md","action":"create","timestamp":"2025-10-14T10:31:00.000Z"}
```

**Entity Type Mapping:**
```typescript
const ENTITY_MAP = {
  accounts: 'accounts',
  contacts: 'contacts',
  opportunities: 'opportunities',
  leads: 'leads',
  activities: 'activities',
  tasks: 'tasks',
  quotes: 'quotes',
  products: 'products',
  campaigns: 'campaigns',
  events: 'events',
  orders: 'orders',
  contracts: 'contracts',
  assets: 'assets',
  cases: 'cases',
  knowledge: 'knowledge'
}
```

**Special Handling:**
- Deletes: Extract ID from filename, call `applyDelete()`
- Creates/Updates: Use `INSERT OR REPLACE` (idempotent)
- Frontmatter parsing: Uses `gray-matter` library
- Error logging: Writes to `sync_log` table

---

## Data Model

### Entity Types

The system supports 15 core entity types compatible with Salesforce:

| Entity | Prefix | Directory | Schema File |
|--------|--------|-----------|-------------|
| Account | `acc_` | accounts/ | Account.schema.json |
| Contact | `con_` | contacts/ | Contact.schema.json |
| Opportunity | `opp_` | opportunities/ | Opportunity.schema.json |
| Lead | `led_` | leads/ | Lead.schema.json |
| Activity | `act_` | activities/ | Activity.schema.json |
| Task | `tsk_` | tasks/ | Task.schema.json |
| Quote | `quo_` | quotes/ | Quote.schema.json |
| Product | `prd_` | products/ | Product.schema.json |
| Campaign | `cmp_` | campaigns/ | Campaign.schema.json |
| Event | `evt_` | events/ | Event.schema.json |
| Order | `ord_` | orders/ | Order.schema.json |
| Contract | `ctr_` | contracts/ | Contract.schema.json |
| Asset | `ast_` | assets/ | Asset.schema.json |
| Case | `cas_` | cases/ | Case.schema.json |
| Knowledge | `kav_` | knowledge/ | Knowledge.schema.json |

### Relationships

**Typed Wikilinks:**
```markdown
account: "[[Account:acme-corp]]"
opportunity: "[[Opportunity:big-deal-2025]]"
product: "[[Product:enterprise-license]]"
```

**Common Relationships:**
- Contacts → Account (N:1)
- Opportunities → Account (N:1)
- Opportunities → Contact (N:1)
- Quotes → Opportunity (N:1)
- Quotes → Account (N:1)
- Assets → Account (N:1)
- Assets → Product (N:1)
- Orders → Account (N:1)
- Contracts → Account (N:1)

### File Format

**Example: Account Record**
```markdown
---
id: acc_01jbcd1234567890abcdef
name: Acme Corporation
type: Account
lifecycle_stage: customer
industry: Technology
website: https://acme.com
owner: john@company.com
created: 2025-01-15
created_at: 2025-01-15T10:00:00.000Z
updated_at: 2025-10-14T09:30:00.000Z

# Salesforce extended fields
sf_id: "0011234567890ABC"
sf_account_number: "ACC-12345"
sf_annual_revenue: 5000000
sf_number_of_employees: 250
---

# Acme Corporation

Leading provider of enterprise software solutions.

## Recent Activity

- 2025-10-10: Contract renewal discussion
- 2025-09-15: Quarterly business review
```

**Frontmatter Requirements:**
- `id`: Required, ULID with type prefix
- `name`: Required, human-readable name
- `type`: Required, must match entity type
- `created_at`, `updated_at`: Timestamps
- Additional fields per entity type
- Salesforce fields prefixed with `sf_`

---

## API Services

### Query Service

**Location:** `src/lib/query.ts` (referenced in api.ts)

**Features:**
- SQL query builder
- Pagination
- Sorting
- Filtering
- Full-text search

**Example Queries:**
```typescript
// List accounts with pagination
GET /api/entities/accounts?page=1&limit=20&sort=name

// Filter opportunities by stage
GET /api/entities/opportunities?stage=negotiation

// Search across all entities
GET /api/search?q=acme&types=accounts,contacts
```

### Validation Service

**Location:** `src/lib/validator.ts` (referenced in api.ts)

**Features:**
- JSON Schema validation (AJV)
- Frontmatter validation
- Link integrity checking
- Git hook integration

**Validation Flow:**
1. Parse YAML frontmatter
2. Look up schema by `type` field
3. Validate against JSON Schema
4. Check typed links resolve
5. Return detailed errors

### WebSocket Service

**Protocol:** ws://localhost:9600

**Message Format:**
```typescript
interface WebSocketMessage {
  type: 'entity_created' | 'entity_updated' | 'entity_deleted' | 'entity_changed';
  entityType: string;
  entityId: string;
  filename?: string;
  data?: any;
}
```

**Broadcasting:**
- All connected clients receive updates
- Entity-specific channels (filter by entity_id)
- Used by all three web apps for real-time UI updates

**Client Integration:**
```typescript
const ws = new WebSocket('ws://localhost:9600');
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  if (data.type === 'entity_changed') {
    // Reload entity data
  }
};
```

### Import/Export Service

**Location:** `src/lib/import-export.ts` (referenced in api.ts)

**Features:**
- CSV import/export
- JSON import/export
- Bulk operations
- Field mapping
- Validation during import

---

## Web Applications

### 1. sf-app (Salesforce-Style CRM)

**Port:** 5173
**Location:** `sf-app/`
**Purpose:** Traditional CRM interface with table/detail views

**Key Components:**

#### AppSwitcher.tsx
- Dropdown to switch between three apps
- Deep linking: `http://localhost:5173/#/accounts/acc_123`

#### TabNav.tsx
- Entity type tabs (Accounts, Contacts, Opportunities, etc.)
- Shows entity counts
- Active tab highlighting

#### TableView.tsx
- Data grid with sorting
- Pagination
- Click row → open detail view
- Configurable columns per entity type

#### DetailView.tsx
- Two-column layout
- Left: Entity fields table
- Right (embedded):
  - **QuipSection**: Inline document editor
  - **SlackSection**: Activity feed with message input

#### QuipSection.tsx
- Fetches document via `GET /api/documents/by-entity/:type/:id`
- Inline MDEditor (@uiw/react-md-editor)
- Auto-save (2s debounce)
- "Open in Full Editor" button → deep link to quip-app
- WebSocket updates on external changes

**QuipSection.tsx Features:**
```typescript
- Inline markdown editing with live preview
- Auto-save after 2 seconds
- Real-time updates via WebSocket
- Deep linking to quip-app
- "No document" state handling
```

#### SlackSection.tsx
- Fetches events via `GET /api/events?entity_id=:id`
- Groups messages by date
- Shows system events (create/update/delete)
- Shows user messages (via POST /api/messages)
- Message input with send button
- Real-time updates via WebSocket
- Deep link button to slack-app

**SlackSection.tsx Features:**
```typescript
- Activity feed with date grouping
- User messages vs system events
- Message input (max 2000 chars)
- WebSocket real-time updates
- Deep linking to slack-app
- Avatar emoji per event type
```

**Entity Configuration:**
```typescript
interface EntityConfig {
  type: string;
  label: string;
  icon: string;
  fields: Array<{
    key: string;
    label: string;
    type: 'text' | 'currency' | 'percent' | 'date' | 'number';
  }>;
}
```

**Styling:**
- Dark purple theme (`#000030`, `#1a0040`)
- Responsive grid layouts
- CSS modules for component isolation

**Deep Linking:**
```
sf-app URL structure:
http://localhost:5173/#/accounts/acc_01jbcd...
http://localhost:5173/#/opportunities/opp_01jbcd...
```

### 2. slack-app (Activity Stream)

**Port:** 5174
**Location:** `slack-app/`
**Purpose:** Slack-style activity feed for all CRM events

**Architecture:**
```
┌─────────────────────────────────────────────────┐
│                  App.tsx                        │
├──────────────┬──────────────────────────────────┤
│  Sidebar     │  Main Content                    │
│              │                                  │
│  • Pinned    │  ┌──────────────────────────┐  │
│  • Recent    │  │   Channel Header         │  │
│  • Channels  │  ├──────────────────────────┤  │
│  • Entities  │  │   Messages (Scrollable)  │  │
│              │  │   • Date dividers        │  │
│              │  │   • System events        │  │
│              │  │   • User messages        │  │
│              │  ├──────────────────────────┤  │
│              │  │   Message Input          │  │
│              │  └──────────────────────────┘  │
└──────────────┴──────────────────────────────────┘
```

**Key Features:**

1. **Channel Navigation:**
   - `#general`: All events
   - Entity channels: Per-entity filtered view
   - Pinned channels (localStorage persistence)
   - Recent channels (last 5 with activity)
   - Expandable entity type sections

2. **Message Display:**
   - Chronological ordering (oldest first)
   - Date dividers ("Today", "Yesterday", specific dates)
   - System events: Create/Update/Delete with emoji
   - User messages: Avatar, author name, timestamp
   - Diff display for update events
   - Entity details expansion
   - Status badges (pending/applied/failed)

3. **Message Input:**
   - Textarea with auto-resize
   - Character limit: 2000 chars
   - Enter to send (Shift+Enter for newline)
   - Only available for entity channels (not #general)
   - Posts to `POST /api/messages`

4. **Real-Time Updates:**
   - Polling every 2 seconds
   - Auto-scroll to latest message
   - Event count badges on channels

**Data Flow:**
```
1. User types message
2. POST /api/messages
3. API creates "create" event with message_type: user_message
4. Event written to event log
5. Next poll picks up new event
6. Message appears in all three apps
```

**Channel Pinning:**
```typescript
// Stored in localStorage
pinned = ["acc_01jbcd...", "con_01jbxy..."]

// UI shows pin icon
<button onClick={togglePin}>
  {pinned ? '📌' : '📍'}
</button>
```

### 3. quip-app (Document Editor)

**Port:** 5175
**Location:** `quip-app/`
**Purpose:** Full-screen markdown document editor

**Architecture:**
```
┌─────────────────────────────────────────────────────────────┐
│                         App.tsx                             │
├──────────────┬────────────────────────────┬─────────────────┤
│  File Tree   │   Markdown Editor          │  Slack Section  │
│  (Sidebar)   │   (Main Content)           │  (Right Sidebar)│
│              │                            │                 │
│  • accounts/ │  ┌──────────────────────┐ │  • Activity Feed│
│  • contacts/ │  │  Editor Toolbar      │ │  • Message Input│
│  • opps/     │  ├──────────────────────┤ │  • Real-time    │
│  • ...       │  │  MDEditor            │ │                 │
│              │  │  • Live preview      │ │                 │
│              │  │  • Markdown toolbar  │ │                 │
│              │  │  • Auto-save         │ │                 │
│              │  └──────────────────────┘ │                 │
│              │                            │                 │
│  [Collapse]  │   Status: Saved at 2:45pm  │   [Collapse]    │
└──────────────┴────────────────────────────┴─────────────────┘
```

**Components:**

#### App.tsx (Main Layout)
```typescript
- Three-column layout
- Left sidebar: File tree (collapsible)
- Center: Markdown editor
- Right sidebar: Slack activity feed (collapsible)
- Toggle buttons in header
- Entity info lifted from editor to feed
```

#### FileTree.tsx
- Recursive directory rendering
- Entity folders (accounts, contacts, etc.)
- Click file → load in editor
- Selected file highlighting
- Expandable folders

#### MarkdownEditor.tsx
**Features:**
- MDEditor (@uiw/react-md-editor) integration
- Live preview mode
- Auto-save after 2 seconds of inactivity
- WebSocket updates from external changes
- Local change tracking (avoid reload loops)
- Frontmatter + content display
- Toolbar: Bold, italic, headers, lists, links, etc.

**Auto-Save Flow:**
```typescript
useEffect(() => {
  const timer = setTimeout(async () => {
    await handleSave();  // PUT /api/files/:path
  }, 2000);
  return () => clearTimeout(timer);
}, [content]);
```

**WebSocket Integration:**
```typescript
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  if (data.type === 'entity_changed' && data.filename === currentFile) {
    if (!isLocalChangeRef.current) {
      // Reload file content
      fetchFile(currentFile);
    }
    isLocalChangeRef.current = false;
  }
};
```

#### SlackSection.tsx (Right Sidebar)
- Same component as in sf-app
- Shows activity feed for current document's entity
- Message input for posting updates
- Deep link to slack-app
- Collapsible to maximize editor space

**Entity Info Passing:**
```typescript
// MarkdownEditor extracts from frontmatter
const entityId = frontmatter.id;
const entityType = frontmatter.type;
onEntityInfo(entityId, entityType);

// App passes to SlackSection
<SlackSection entityId={entityId} entityType={entityType} />
```

**File Operations:**
```typescript
// Save file
PUT /api/files/:path
Body: { content, frontmatter }
→ Creates "update" event asynchronously
→ Worker syncs to SQLite
→ WebSocket broadcasts change

// Load file
GET /api/files/:path
Response: { path, frontmatter, content, last_modified, content_length }
```

**Deep Linking:**
```
quip-app URL structure:
http://localhost:5175/?file=accounts/acme-corp.md
```

---

## Vault Structure

### Directory Layout

```
vault/
├── _logs/                    # Event logs
│   ├── events-2025-10-14.md
│   └── events-2025-10-13.md
│
├── _schemas/                 # JSON Schema definitions
│   ├── Account.schema.json
│   ├── Contact.schema.json
│   ├── Opportunity.schema.json
│   └── ... (15 total)
│
├── _hooks/                   # Git hooks (validation)
│   ├── validate_frontmatter.mjs
│   └── validate_links.py
│
├── _automation/              # AI agent configs (future)
│   └── prompts/
│
├── settings/                 # Configuration files
│   └── crm.yaml
│
├── accounts/                 # Account records
│   ├── acme-corp.md
│   └── globex.md
│
├── contacts/                 # Contact records
│   ├── jane-doe.md
│   └── john-smith.md
│
├── opportunities/            # Opportunity records
│   ├── big-deal-2025.md
│   └── expansion-q4.md
│
├── leads/                    # Lead records
├── activities/               # Activity records
├── tasks/                    # Task records
├── quotes/                   # Quote records
├── products/                 # Product records
├── campaigns/                # Campaign records
├── events/                   # Calendar event records
├── orders/                   # Order records
├── contracts/                # Contract records
├── assets/                   # Asset records
├── cases/                    # Case records
├── knowledge/                # Knowledge base articles
│
├── changes.log               # Worker change log
├── crm.db                    # SQLite database
└── .git/                     # Git repository
```

### Schema System

**Location:** `vault/_schemas/`

**Schema Features:**
- JSON Schema Draft 7
- AJV validation
- Required fields enforcement
- Type checking
- Pattern validation (ID prefixes)
- Additional properties allowed for flexibility

**Example Schema Structure:**
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["id", "type", "name"],
  "properties": {
    "id": {
      "type": "string",
      "pattern": "^acc_[0-9A-Z]{26}$"
    },
    "type": {
      "type": "string",
      "const": "Account"
    },
    "name": { "type": "string" },
    "lifecycle_stage": {
      "type": "string",
      "enum": ["suspect", "prospect", "customer", "churned"]
    }
  },
  "additionalProperties": true
}
```

### Git Hooks

**Pre-commit:**
- Validates all staged `.md` files
- Checks frontmatter against schemas
- Verifies typed links resolve
- Fails commit if errors found

**Pre-push:**
- Same validations as pre-commit
- Ensures no broken links reach remote

**Installation:**
```bash
npm run hooks:enable
npm run hooks:disable
npm run hooks:status
```

**Hook Scripts:**
- `vault/_hooks/validate_frontmatter.mjs`: AJV validation
- `vault/_hooks/validate_links.py`: Link integrity checking

---

## Data Flows

### 1. Create Entity Flow

```
User Action (sf-app)
    ↓
POST /api/entities
    ↓
API creates "create" event
    ↓
Event written to _logs/events-YYYY-MM-DD.md (status: pending)
    ↓
API writes markdown file to vault/accounts/new-account.md
    ↓
API writes to changes.log: {"filePath":"accounts/new-account.md","action":"create"}
    ↓
API updates event status: pending → applied
    ↓
WebSocket broadcasts: { type: 'entity_created', entityType: 'accounts', entityId: 'acc_...' }
    ↓
Worker detects changes.log update
    ↓
Worker reads markdown file, parses frontmatter
    ↓
Worker calls CRMDatabase.applyEvent() → INSERT OR REPLACE into accounts table
    ↓
All three web apps receive WebSocket message → UI updates
```

### 2. Update Entity Flow

```
User Action (sf-app or quip-app)
    ↓
PUT /api/files/:path  OR  PUT /api/entities/:type/:id
    ↓
API calculates diff (using 'diff' library)
    ↓
API creates "update" event with changes/diff (async, non-blocking)
    ↓
Event written to _logs/events-YYYY-MM-DD.md (status: pending)
    ↓
API updates markdown file in vault
    ↓
API writes to changes.log
    ↓
WebSocket broadcasts: { type: 'entity_changed', entityType, entityId, filename }
    ↓
Worker processes change → UPDATE in SQLite
    ↓
All connected clients reload affected data
```

### 3. Message Posting Flow

```
User types message in slack-app or sf-app
    ↓
POST /api/messages
    ↓
Body: { entity_id, entity_type, text, author, author_name }
    ↓
Validation: Check required fields, trim text, enforce 2000 char limit
    ↓
API creates "create" event with data.message_type = "user_message"
    ↓
Event written to event log
    ↓
API returns: { message_id: evt_..., timestamp, status: applied }
    ↓
WebSocket broadcasts event
    ↓
slack-app polls /api/events → sees new message
    ↓
Message appears in feed with user avatar and text
```

### 4. Document Editing Flow (quip-app)

```
User loads file in quip-app
    ↓
GET /api/files/accounts/acme-corp.md
    ↓
Response: { path, frontmatter, content, last_modified }
    ↓
MDEditor displays content
    ↓
User types...
    ↓
After 2 seconds of inactivity:
    ↓
PUT /api/files/accounts/acme-corp.md
    ↓
Body: { content, frontmatter }
    ↓
API writes file, creates "update" event (async)
    ↓
WebSocket broadcasts entity_changed
    ↓
Other quip-app clients reload (if not their own change)
    ↓
sf-app QuipSection auto-refreshes
```

### 5. Salesforce Import Flow (Two-Pass)

```
Pass 1: Import Records
    ↓
npx tsx scripts/sf-import.ts --objects=Account,Contact,Opportunity
    ↓
Load SF JSON exports from sf/data/
    ↓
For each SF record:
    ↓
Transform: SF fields → FS-CRM fields (using mappings/sf-to-fscrm.yaml)
    ↓
Generate ULID: acc_01jbcd...
    ↓
Store SF ID mapping: SF_ID → ULID
    ↓
Write markdown file to vault/accounts/
    ↓
Replace SF ID references with sf_id fields
    ↓
POST /api/events (create event)
    ↓

Pass 2: Resolve Relationships
    ↓
For each imported file:
    ↓
Read frontmatter
    ↓
Find *_sf_id fields
    ↓
Look up ULID from SF ID mapping
    ↓
Replace with typed wikilink: [[Account:slug]]
    ↓
Handle polymorphic fields (WhoId, WhatId)
    ↓
Write updated frontmatter
    ↓
POST /api/events (update event with resolved links)
```

---

## Salesforce Integration

### Import System

**Location:** `scripts/sf-import.ts`

**Architecture:**
```typescript
class SFImporter {
  // Core classes
  - SFDataLoader        // Load JSON exports
  - FieldTransformer    // SF → FS-CRM mapping
  - RecordTransformer   // Full record transformation
  - RelationshipResolver // Pass 2: Link resolution

  // Helper functions
  - generateId()        // Create ULIDs
  - slugify()           // Name → filename
  - toSnakeCase()       // Field name normalization
}
```

### Field Mappings

**Location:** `mappings/sf-to-fscrm.yaml`

**Structure:**
```yaml
Account:
  fields:
    Name: name
    Website: website
    Industry: industry
    AnnualRevenue: sf_annual_revenue
    NumberOfEmployees: sf_number_of_employees
  id_field: Id
  entity_type: Account
  directory: accounts

Contact:
  fields:
    FirstName: first_name
    LastName: last_name
    Email: email
    Phone: phone
    AccountId: account_sf_id
  relationships:
    account_sf_id:
      target_type: Account
      link_format: "[[Account:{slug}]]"
```

### Two-Pass Import

**Pass 1: Core Data Import**
1. Load SF JSON files
2. Transform field names
3. Generate ULIDs
4. Store SF ID → ULID mapping
5. Write markdown files
6. Leave SF IDs as `*_sf_id` fields

**Pass 2: Relationship Resolution**
1. Scan all imported files
2. Find fields matching `*_sf_id` pattern
3. Look up corresponding ULID
4. Replace with typed wikilink
5. Handle polymorphic relationships:
   - `WhoId` → Contact or Lead
   - `WhatId` → Account, Opportunity, Campaign, etc.
6. Update files and post events

**Example Transformation:**

Before Pass 2:
```yaml
---
id: opp_01jbcd...
name: Big Deal 2025
account_sf_id: "0011234567890ABC"
owner_sf_id: "0051234567890ABC"
---
```

After Pass 2:
```yaml
---
id: opp_01jbcd...
name: Big Deal 2025
account: "[[Account:acme-corp]]"
owner: "[[Contact:john-smith]]"
---
```

### SF Field Extensions

**Extended Schemas:**
All 15 entity schemas include Salesforce-specific fields with `sf_` prefix:

```json
{
  "sf_id": { "type": "string" },
  "sf_account_number": { "type": "string" },
  "sf_annual_revenue": { "type": "number" },
  "sf_number_of_employees": { "type": "integer" },
  "sf_last_modified_date": { "type": "string" },
  "sf_created_date": { "type": "string" }
}
```

### Import Usage

```bash
# Import specific objects
npx tsx scripts/sf-import.ts --objects=Account,Contact,Opportunity

# Import all objects
npx tsx scripts/sf-import.ts --objects=all

# Test Pass 2 only
npx tsx scripts/test-pass2.ts

# Full SF data dump (requires SF CLI)
./sf/get-sf.sh
```

### Import Statistics

**Tracking:**
```typescript
interface ImportStats {
  processed: number;
  created: number;
  failed: number;
  relationships_resolved: number;
  errors: Array<{ record: string; error: string }>;
}
```

**Output:**
```
✓ Loaded 1,250 Account records
✓ Loaded 3,400 Contact records
✓ Loaded 890 Opportunity records
✓ Pass 1 complete: 5,540 records imported
✓ Pass 2 complete: 8,123 relationships resolved
```

---

## Testing

### Test Structure

```
tests/
├── unit/                     # Unit tests
│   ├── event-log.test.ts     # EventLog class tests
│   ├── database.test.ts      # CRMDatabase tests
│   └── validator.test.ts     # Schema validation tests
│
├── integration/              # Integration tests
│   ├── activity-stream.test.ts  # API + Activity Stream (25 tests) ✅
│   └── api.test.ts           # General API tests
│
├── vault/                    # Vault validation tests
│   ├── schema.test.ts        # Schema compliance
│   └── links.test.ts         # Link integrity
│
└── validators/               # Git hook validator tests
    ├── frontmatter.test.ts
    └── links.test.ts
```

### Activity Stream Tests

**Location:** `tests/integration/activity-stream.test.ts`
**Status:** ✅ 25 tests passing
**Coverage:** Complete activity stream integration

**Test Groups:**

1. **Document API (`GET /api/documents/by-entity/:entity_type/:entity_id`)**
   - ✅ Return document for existing entity
   - ✅ Return 404 for non-existent entity
   - ✅ Return 400 for unknown entity type
   - ✅ Handle all supported entity types

2. **Messages API (`POST /api/messages`)**
   - ✅ Create new message for entity
   - ✅ Require entity_id
   - ✅ Require entity_type
   - ✅ Require text
   - ✅ Reject empty text
   - ✅ Enforce 2000 character limit
   - ✅ Trim whitespace from text
   - ✅ Store message_type metadata

3. **File API (`GET /api/files`, `GET /api/files/*`, `PUT /api/files/*`)**
   - ✅ Return file tree structure
   - ✅ Include test account file
   - ✅ Return file content with frontmatter
   - ✅ Return 404 for non-existent file
   - ✅ Prevent path traversal attacks
   - ✅ Handle special characters in paths
   - ✅ Update file content
   - ✅ Require content parameter
   - ✅ Create event log entry for file changes
   - ✅ Prevent path traversal in PUT
   - ✅ Handle empty content

4. **Event Stream (`GET /api/events`)**
   - ✅ List messages for an entity
   - ✅ Include all event metadata

**Security Tests:**
- Path traversal prevention: `../../../etc/passwd` → 403/404
- Input validation: Empty strings, character limits
- Required field enforcement

**Setup/Teardown:**
- Creates test entity before tests
- Cleans up test files and event log entries after tests
- Uses ULID generation for unique IDs

### Running Tests

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage

# Specific test suites
npm run test:unit
npm run test:integration
npm run test:validators
npm run test:vault
```

### Test Configuration

**Framework:** Vitest
**API Testing:** Supertest
**Browser Testing:** Playwright

**vitest.config.ts:**
```typescript
{
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html']
    }
  }
}
```

---

## Development Workflow

### Setup

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Start all services
npm run start:all
```

This starts:
- API server (port 9500)
- Worker process
- sf-app (port 5173)
- slack-app (port 5174)
- quip-app (port 5175)

### Development Commands

```bash
# Backend development
npm run api:dev              # Start API with hot reload
npm run worker:dev           # Start worker with hot reload

# Data management
npm run seed                 # Seed sample data
npm run reseed               # Reset + seed + process + sync
npm run reset                # Clear all data
npm run process-events       # Manually process event log
npm run sync-files           # Manually sync vault to SQLite

# Validation
npm run validate             # Validate all vault files
npm run hooks:enable         # Enable git hooks
npm run hooks:disable        # Disable git hooks
npm run hooks:status         # Check hook status

# Salesforce
npx tsx scripts/sf-import.ts --objects=Account,Contact
npx tsx scripts/test-pass2.ts
```

### Git Workflow

```bash
# Standard workflow
git add vault/accounts/new-account.md
git commit -m "Add new account"
# → Pre-commit hook validates file
# → Frontmatter schema check
# → Link integrity check

# If validation fails:
# → Commit is rejected
# → Fix errors and try again

# Push to remote
git push
# → Pre-push hook validates all files
```

### Debugging

**Event Log:**
```bash
# View today's events
cat vault/_logs/events-$(date +%Y-%m-%d).md

# Check event status
grep "Status: failed" vault/_logs/*.md
```

**Worker Log:**
```bash
# Worker outputs to stdout
npm run worker:dev

# Check sync log in SQLite
sqlite3 vault/crm.db "SELECT * FROM sync_log ORDER BY timestamp DESC LIMIT 10;"
```

**Database Inspection:**
```bash
sqlite3 vault/crm.db

# List tables
.tables

# Check account count
SELECT COUNT(*) FROM accounts;

# View recent changes
SELECT * FROM sync_log ORDER BY timestamp DESC LIMIT 20;
```

### Adding New Entity Types

1. **Create schema:** `vault/_schemas/NewEntity.schema.json`
2. **Add directory:** `mkdir vault/new_entities`
3. **Update database.ts:** Add table creation in `initSchema()`
4. **Update database.ts:** Add case in `applyCreate()`
5. **Update worker.ts:** Add to `ENTITY_MAP`
6. **Add web app config:** Update entity configs in sf-app
7. **Generate ID prefix:** Add to `getTableFromId()` in database.ts
8. **Test:** Create sample record and validate

### Common Issues

**Port conflicts:**
```bash
# Kill processes on specific ports
lsof -ti:9500 | xargs kill
lsof -ti:5173 | xargs kill
```

**SQLite locked:**
```bash
# Check for other connections
lsof vault/crm.db

# Restart worker
pkill -f worker.ts
npm run worker:dev
```

**WebSocket not connecting:**
- Check API server is running: `curl http://localhost:9600/api/events`
- Check WebSocket port: `ws://localhost:9600`
- Clear browser cache/restart browser

**Event not applied:**
- Check event status in log file
- Run worker manually: `npm run worker:dev`
- Check sync_log table for errors
- Validate file frontmatter: `npm run validate`

---

## Recent Achievements

### Activity Stream Integration ✅ (October 14, 2025)

**Phases 1-4 Complete:**

1. ✅ **Quip Event Logging**
   - File saves log events asynchronously
   - Events appear in event log
   - Events visible in slack-app feed

2. ✅ **Document API (Backend)**
   - `GET /api/documents/by-entity/:entity_type/:entity_id`
   - Returns document content + metadata
   - Handles "not found" gracefully
   - Supports all 15 entity types

3. ✅ **Quip Section (Frontend)**
   - QuipSection component in sf-app
   - Inline markdown editing with @uiw/react-md-editor
   - Auto-save with 2s debounce
   - WebSocket real-time updates
   - Deep linking to quip-app
   - Proper error/loading states

4. ✅ **Slack Section (Frontend)**
   - SlackSection component in sf-app
   - Activity feed with date grouping
   - Message input with send functionality
   - WebSocket real-time updates
   - Deep linking to slack-app
   - Integrated into quip-app right sidebar

5. ✅ **Comprehensive Testing**
   - 25 integration tests
   - Document API coverage
   - Messages API coverage
   - File API coverage
   - Security testing (path traversal, input validation)
   - All tests passing

**Implementation Highlights:**
- Messages are "first class citizens" visible across all three apps
- Real-time synchronization via WebSocket
- Clean component architecture with shared components
- Proper TypeScript typing throughout
- No build errors or TypeScript issues

### Salesforce Import (Pass 2) ✅ (October 14, 2025)

**Relationship Resolution Complete:**
- Load all imported records from vault
- Resolve `*_sf_id` fields to typed links
- Handle polymorphic fields (WhoId, WhatId)
- Post update events with resolved links
- Test script for validation
- Documentation with examples

**Ready for Production:**
- Run full SF data dump: `./sf/get-sf.sh`
- Import all core objects with relationships
- Validate imported data
- Commit to vault

---

## Next Priority Items

Based on `docs/TODO-oct1425.md`:

### High Priority
1. **Production SF Data Import**
   - Run complete SF data dump
   - Import all core objects
   - Validate imported data
   - Commit to vault

### Medium Priority
1. **Event Processing**
   - Implement update event processing (`scripts/process-events.ts:231`)
   - Implement delete event processing (`scripts/process-events.ts:235`)
   - Add comprehensive error handling

2. **Salesforce Auto-Sync Service**
   - Implement core sync service
   - Change detection (poll SF for updates)
   - Data transformation pipeline
   - Event emission
   - Batch processing
   - State management with watermarks
   - Health check endpoints
   - Monitoring and deployment

### Documentation & Testing
- Update main README with latest features
- Add examples for activity stream integration
- Write tests for SF relationship resolution
- Test WebSocket functionality across apps
- Performance testing for large documents

---

## Technology Stack Summary

### Backend
- **Runtime:** Node.js 20+
- **Language:** TypeScript 5.6 (ES2022 modules)
- **Web Framework:** Express 5.1
- **Database:** SQLite (better-sqlite3 12.4) with WAL mode
- **WebSocket:** ws 8.18
- **Schema Validation:** AJV 8.17 with ajv-formats
- **Markdown:** gray-matter 4.0
- **ID Generation:** ulidx 2.4
- **Diff:** diff 8.0

### Frontend
- **Framework:** React 18
- **Build Tool:** Vite 5
- **Language:** TypeScript 5.6
- **Markdown Editor:** @uiw/react-md-editor
- **Styling:** CSS Modules + Custom CSS

### Testing
- **Framework:** Vitest 3.2
- **Coverage:** @vitest/coverage-v8
- **API Testing:** Supertest 7.1
- **E2E:** Playwright 1.56

### DevTools
- **TypeScript Compiler:** tsc
- **Runtime (Dev):** tsx 4.16
- **Linting:** TypeScript strict mode
- **Package Manager:** npm

### Data Formats
- **Markdown:** CommonMark
- **YAML:** Frontmatter with js-yaml 4.1
- **JSON:** JSON Schema Draft 7
- **CSV:** csv-parse/csv-stringify 6.x

---

## File References

**Key Source Files:**
- `src/api.ts`: API server (~1000 lines) - 40+ endpoints
- `src/worker.ts`: SQLite sync worker (~180 lines)
- `src/lib/event-log.ts`: Event sourcing (~330 lines)
- `src/lib/database.ts`: SQLite projection (~860 lines)
- `scripts/sf-import.ts`: SF import system (~1000 lines)

**Web App Entry Points:**
- `sf-app/src/App.tsx`: Main CRM UI
- `slack-app/src/App.tsx`: Activity stream UI (~675 lines)
- `quip-app/src/App.tsx`: Document editor layout

**Shared Components:**
- `sf-app/src/components/QuipSection.tsx`: Inline doc editor
- `sf-app/src/components/SlackSection.tsx`: Activity feed
- `quip-app/src/components/MarkdownEditor.tsx`: Full editor (~183 lines)

**Configuration:**
- `package.json`: Dependencies and scripts
- `tsconfig.json`: TypeScript configuration
- `vault/_schemas/*.json`: 15 entity schemas
- `mappings/sf-to-fscrm.yaml`: SF field mappings

**Tests:**
- `tests/integration/activity-stream.test.ts`: 25 tests ✅

---

## Architecture Decisions

### Why Event Sourcing?
- **Audit trail**: Every change is logged
- **Time travel**: Reconstruct state at any point
- **Debugging**: See exactly what happened
- **AI training**: Rich data for ML models
- **Flexibility**: Easy to add new projections

### Why Markdown as SSOT?
- **Human-readable**: Can edit in any text editor
- **Version control**: Git integration for free
- **Obsidian native**: First-class graph view and backlinks
- **Portable**: No database lock-in
- **AI-friendly**: LLMs understand markdown natively

### Why SQLite Projection?
- **Performance**: Fast reads for web apps
- **Simplicity**: Single file, no server
- **ACID**: Reliable transactions
- **Standard SQL**: Easy to query
- **Rebuildable**: Can recreate from event log

### Why Three Apps?
- **Separation of concerns**: Each app optimized for its use case
- **sf-app**: Traditional CRM users (sales reps)
- **slack-app**: Activity monitoring (managers, support)
- **quip-app**: Document-centric work (note-taking, reporting)

### Why WebSocket + Polling?
- **WebSocket**: Real-time push for instant updates
- **Polling**: Fallback for reliability
- **Both**: Best of both worlds
- **Simple**: No complex message queue infrastructure

---

**Last Updated:** October 14, 2025
**Maintainer:** Development Team
**Status:** Active Development

For questions or issues, see `docs/TODO-oct1425.md` for current priorities.
