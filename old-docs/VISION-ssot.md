# VISION: Event Log as Single Source of Truth

## Overview

FS-CRM is built on a fundamental architectural principle: **the immutable, append-only event log is the single source of truth (SSOT)**. Everything else—markdown files, SQLite database, indexes, caches—are projections derived from this log.

This document explains why this matters, how it works, and what it enables.

---

## The Problem with Traditional Databases

### Typical CRM Architecture (Salesforce, HubSpot, etc.)

```
┌─────────────────────────────────────┐
│         Database (SSOT)             │
│   ┌──────────┐   ┌──────────┐      │
│   │ Accounts │   │ Contacts │      │
│   └──────────┘   └──────────┘      │
│                                     │
│   UPDATE accounts                   │
│   SET name = 'New Name'            │
│   WHERE id = 'acc_123'             │
│   ❌ Old value lost forever         │
└─────────────────────────────────────┘
```

**Problems:**
1. **History lost** — Can't answer "What was the account name last Tuesday?"
2. **No audit trail** — Don't know WHO changed it or WHY
3. **Can't replay** — Database corruption = start over
4. **Hard to migrate** — Schema changes require downtime
5. **Single representation** — Database schema dictates everything

### Our Event-Sourced Architecture

```
┌─────────────────────────────────────────────────────┐
│         Event Log (Immutable, Append-Only)         │
│                   vault/_logs/*.md                 │
│                                                     │
│  2025-10-29.md:                                    │
│  ┌─────────────────────────────────────────────┐  │
│  │ Event 1: CreateAccount(name="Acme Corp")    │  │
│  │ Event 2: UpdateAccount(name="Acme Co Inc")  │  │
│  │ Event 3: CreateContact(account=acc_01...)   │  │
│  │ Event 4: UpdateContact(email="new@...")     │  │
│  └─────────────────────────────────────────────┘  │
│                                                     │
│  ✅ Complete history preserved                      │
│  ✅ Every change documented                         │
│  ✅ Can rebuild everything from scratch             │
└─────────────────────────────────────────────────────┘
                        │
                        ↓ Worker reads & applies
        ┌───────────────┴────────────────┐
        ↓                                 ↓
┌──────────────────┐            ┌──────────────────┐
│  Markdown Files  │            │  SQLite Database │
│  (Human View)    │            │  (Query View)    │
│                  │            │                  │
│  vault/accounts/ │            │  accounts table  │
│  acme-corp.md    │            │  contacts table  │
│                  │            │  opportunities   │
│  Obsidian-native │            │  Fast queries    │
│  Git-tracked     │            │  Indexes         │
└──────────────────┘            └──────────────────┘
      ↓ Git                              ↓ Backups
```

**Benefits:**
1. **Complete audit trail** — Every change logged with timestamp + user
2. **Time travel** — Query state at any point in history
3. **Reproducibility** — Rebuild database from events
4. **Multi-representation** — Same events → different projections
5. **Schema evolution** — Add new projections without touching events

---

## Event Log Structure

### File Format

**Location:** `vault/_logs/YYYY-MM-DD.md`

Each day gets its own markdown file. Events are appended as markdown sections.

**Example:** `vault/_logs/2025-10-29.md`

```markdown
# Event Log: 2025-10-29

## Event: acc_01hmexz5kz2q9w3n0y7g8r6ktb
- **Timestamp:** 2025-10-29T09:15:32.123Z
- **Type:** create
- **Namespace:** @salesforce/v60
- **Version:** 60.0
- **Entity Type:** Account
- **Entity ID:** acc_01hmexz5kz2q9w3n0y7g8r6ktb
- **User ID:** user_01abc123
- **Status:** applied

**Data:**
\`\`\`json
{
  "id": "acc_01hmexz5kz2q9w3n0y7g8r6ktb",
  "type": "Account",
  "name": "Acme Corporation",
  "industry": "Technology",
  "website": "https://acme.example.com",
  "annual_revenue": 5000000
}
\`\`\`

**Applied At:** 2025-10-29T09:15:33.456Z

---

## Event: acc_01hmexz5kz2q9w3n0y7g8r6ktb
- **Timestamp:** 2025-10-29T11:22:15.789Z
- **Type:** update
- **Namespace:** @salesforce/v60
- **Version:** 60.0
- **Entity Type:** Account
- **Entity ID:** acc_01hmexz5kz2q9w3n0y7g8r6ktb
- **User ID:** user_01abc123
- **Status:** applied

**Changes:**
\`\`\`json
{
  "name": "Acme Corp Inc",
  "annual_revenue": 7500000
}
\`\`\`

**Applied At:** 2025-10-29T11:22:16.012Z

---

## Event: con_01xyz789def456
- **Timestamp:** 2025-10-29T14:30:00.000Z
- **Type:** create
- **Namespace:** @salesforce/v60
- **Version:** 60.0
- **Entity Type:** Contact
- **Entity ID:** con_01xyz789def456
- **User ID:** user_01abc123
- **Status:** applied

**Data:**
\`\`\`json
{
  "id": "con_01xyz789def456",
  "type": "Contact",
  "name": "Jane Doe",
  "email": "jane@acme.example.com",
  "account": "[[accounts/acme-corporation]]"
}
\`\`\`

**Applied At:** 2025-10-29T14:30:01.234Z

---
```

### Event Schema

```typescript
interface Event {
  // Identity
  id: string              // Event ID (ULID)
  timestamp: string       // ISO 8601 timestamp

  // Multi-version support
  namespace: string       // @salesforce/v60, @community/healthcare
  version: string         // 60.0, 1.2.3

  // Operation
  type: 'create' | 'update' | 'delete' | 'batch'
  entity_type: string     // Account, Contact, Opportunity
  entity_id: string       // acc_01abc..., con_01xyz...

  // Data
  data: Record<string, any>  // For create: full record
                             // For update: changed fields only
                             // For delete: empty or metadata

  // Audit
  user_id?: string        // Who made the change
  source?: string         // API, CLI, worker, import
  reason?: string         // Optional: why this change was made

  // Processing
  status: 'pending' | 'applied' | 'failed'
  applied_at?: string     // When worker applied this event
  error?: string          // If status=failed, why
}
```

---

## How It Works: Event Flow

### 1. Client Creates Event

**Via REST API:**
```bash
POST http://localhost:9500/api/events

{
  "namespace": "@salesforce/v60",
  "type": "create",
  "entity_type": "Account",
  "data": {
    "name": "Global Tech Inc",
    "industry": "Technology"
  }
}
```

**Via CLI:**
```bash
fscrm new account "Global Tech Inc" --industry Technology
```

Both result in the same event appended to `vault/_logs/2025-10-29.md`.

---

### 2. Worker Reads Event

The worker process (`npm run worker`) continuously polls the event log:

```typescript
// src/worker.ts
const eventLog = new EventLog(vaultPath)

function processEvents() {
  // Get all events with status=pending
  const pending = eventLog.getPendingEvents()

  for (const event of pending) {
    try {
      // Apply event to projections
      applyToDatabase(event)
      applyToMarkdown(event)

      // Mark as applied
      eventLog.markApplied(event.id)
    } catch (err) {
      // Mark as failed with error
      eventLog.markFailed(event.id, err.message)
    }
  }
}

setInterval(processEvents, 1000) // Poll every second
```

---

### 3. Worker Applies to Projections

#### Projection 1: SQLite Database

```typescript
// src/lib/database.ts
function applyToDatabase(event: Event) {
  switch (event.type) {
    case 'create':
      db.prepare(`
        INSERT INTO accounts (id, name, industry, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?)
      `).run(
        event.data.id,
        event.data.name,
        event.data.industry,
        event.timestamp,
        event.timestamp
      )
      break

    case 'update':
      db.prepare(`
        UPDATE accounts
        SET name = ?, industry = ?, updated_at = ?
        WHERE id = ?
      `).run(
        event.data.name,
        event.data.industry,
        event.timestamp,
        event.entity_id
      )
      break

    case 'delete':
      db.prepare(`DELETE FROM accounts WHERE id = ?`)
        .run(event.entity_id)
      break
  }
}
```

**Result:** SQLite database updated in `vault/crm.db`

---

#### Projection 2: Markdown Files

```typescript
// src/lib/markdown-writer.ts
function applyToMarkdown(event: Event) {
  const { entity_type, data } = event

  // Determine file path
  const directory = KIND_DIR[entity_type.toLowerCase()]
  const slug = slugify(data.name)
  const filePath = `vault/${directory}/${slug}.md`

  // Serialize to markdown with frontmatter
  const content = matter.stringify(
    `# ${data.name}\n\nCreated: ${event.timestamp}`,
    {
      id: data.id,
      type: entity_type,
      name: data.name,
      industry: data.industry,
      created_at: event.timestamp,
      updated_at: event.timestamp
    }
  )

  writeFileSync(filePath, content)

  // Git commit
  await gitCommit(filePath, `Create ${entity_type}: ${data.name}`)
}
```

**Result:** Markdown file created at `vault/accounts/global-tech-inc.md`

```markdown
---
id: acc_01abc123
type: Account
name: Global Tech Inc
industry: Technology
created_at: 2025-10-29T15:45:00Z
updated_at: 2025-10-29T15:45:00Z
---

# Global Tech Inc

Created: 2025-10-29T15:45:00Z
```

---

### 4. Event Marked as Applied

```markdown
## Event: acc_01abc123
- **Status:** applied  ← Changed from "pending"
- **Applied At:** 2025-10-29T15:45:01.234Z
```

---

## Key Properties of Event Sourcing

### 1. Immutability

**Events are never modified or deleted.**

Once written, an event exists forever. This provides:
- **Audit compliance** — Can't hide changes
- **Debugging** — Can replay to find bugs
- **Trust** — Complete transparency

**Example:**
```markdown
# Wrong: Don't do this
## Event: acc_01abc
- **Status:** ~~pending~~ applied  ❌ Modified existing event

# Right: Do this
## Event: acc_01abc
- **Status:** applied  ✅ Updated status field only
```

---

### 2. Append-Only

**New events are always added to the end.**

No insertions, no reordering, no deletions. Just append.

**Benefits:**
- **Simple** — No complex update logic
- **Fast** — O(1) append performance
- **Conflict-free** — Multiple writers can append simultaneously (with locking)

**Example:**
```markdown
# vault/_logs/2025-10-29.md

## Event 1 (09:00)
...

## Event 2 (10:00)
...

## Event 3 (11:00)  ← Always appended at end
...
```

---

### 3. Single Source of Truth

**The event log is the only source of truth.**

If SQLite and markdown disagree, **the event log is correct**.

**Recovery scenario:**
```bash
# SQLite corrupted
rm vault/crm.db

# Rebuild from events
npm run process-events

# Result: SQLite restored exactly to event log state
```

**Markdown lost:**
```bash
# Accidentally deleted markdown files
rm -rf vault/accounts/

# Rebuild from events
npm run process-events

# Result: All markdown files recreated from event log
```

---

### 4. Time Travel

**Query state at any point in history.**

Want to know what the database looked like last Tuesday? Replay events up to that timestamp.

**Implementation:**
```typescript
function getStateAt(timestamp: string): Database {
  const db = new Database(':memory:') // In-memory database
  db.initSchema()

  const events = eventLog.getEventsUntil(timestamp)
  for (const event of events) {
    applyEvent(db, event)
  }

  return db // Database state as of timestamp
}

// Usage
const lastTuesdayDB = getStateAt('2025-10-22T23:59:59Z')
const accounts = lastTuesdayDB.query('SELECT * FROM accounts')
console.log(accounts) // Accounts as they were last Tuesday
```

---

### 5. Reproducibility

**Anyone can rebuild the system from scratch.**

Given the event log, any developer can reconstruct:
- The exact SQLite database
- All markdown files
- Git commit history
- State at any timestamp

**This enables:**
- **Onboarding** — New dev clones vault, runs `npm run reseed`
- **Testing** — CI runs on reproducible data
- **Debugging** — "Checkout event log from Oct 15, replay locally"

---

## Projections: Multiple Views of Truth

The event log enables **multiple projections** of the same data.

### Current Projections

#### 1. SQLite Database
- **Purpose:** Fast queries, relationships, aggregations
- **Storage:** `vault/crm.db` (not tracked in git)
- **Rebuild:** `npm run process-events`

**Use Cases:**
- API queries: `GET /api/entities/accounts?industry=Technology`
- Reports: "Top 10 accounts by revenue"
- Relationships: "All contacts for account X"

#### 2. Markdown Files
- **Purpose:** Human-readable, Obsidian-compatible, git-tracked
- **Storage:** `vault/{entity-type}/*.md` (tracked in git)
- **Rebuild:** `npm run process-events` or `npm run sync-files`

**Use Cases:**
- Obsidian visualization (graph view, backlinks)
- Text search (grep, ripgrep)
- Git history per record
- Human editing (with validation hooks)

### Future Projections (Possible)

#### 3. Elasticsearch Index
- **Purpose:** Full-text search, fuzzy matching
- **Storage:** External Elasticsearch cluster
- **Rebuild:** Read events, index documents

**Use Cases:**
- Search: "Find accounts mentioning 'enterprise software'"
- Autocomplete: Suggest contacts as you type
- Analytics: Trending keywords

#### 4. PostgreSQL (Multi-Tenant)
- **Purpose:** Multi-tenant SaaS deployment
- **Storage:** Postgres with `tenant_id` column
- **Rebuild:** Read events, apply per tenant

**Use Cases:**
- Cloud-hosted FS-CRM
- Multi-customer isolation
- Advanced queries (CTEs, window functions)

#### 5. Redis Cache
- **Purpose:** Hot data, session state
- **Storage:** In-memory Redis
- **Rebuild:** Load recent events (last 24h)

**Use Cases:**
- API response caching
- Real-time dashboards
- Rate limiting

#### 6. Data Warehouse (Snowflake)
- **Purpose:** Analytics, BI, machine learning
- **Storage:** Cloud data warehouse
- **Rebuild:** Batch load events nightly

**Use Cases:**
- Revenue forecasting
- Customer lifetime value
- Churn prediction

---

## Event Sourcing Patterns

### Pattern 1: Optimistic Concurrency

**Problem:** Two users update the same account simultaneously.

**Solution:** Version numbers in events.

```typescript
interface Event {
  // ... other fields
  expected_version?: number  // Expected current version
  new_version: number        // Version after this event
}

// User A: Update account (expects v1, sets v2)
{
  entity_id: "acc_01abc",
  type: "update",
  expected_version: 1,
  new_version: 2,
  data: { name: "Acme Corp" }
}

// User B: Update account (expects v1, sets v2)
{
  entity_id: "acc_01abc",
  type: "update",
  expected_version: 1,  // Conflict! Current version is now 2
  new_version: 2,
  data: { industry: "Technology" }
}

// Worker detects conflict, rejects User B's event
```

---

### Pattern 2: Command-Query Responsibility Segregation (CQRS)

**Separate write model from read model.**

**Write Model (Commands):**
- Create account
- Update contact
- Delete opportunity

→ Append events to log

**Read Model (Queries):**
- List accounts
- Search contacts
- Get opportunity by ID

→ Query SQLite/Elasticsearch/etc

**Benefits:**
- Optimize writes separately from reads
- Scale reads independently
- Different schemas for writes vs reads

---

### Pattern 3: Event Upcasting

**Problem:** Event schema changes over time.

**V1 Event:**
```json
{
  "type": "create",
  "entity_type": "Account",
  "data": {
    "name": "Acme",
    "revenue": 1000000
  }
}
```

**V2 Event (renamed field):**
```json
{
  "type": "create",
  "entity_type": "Account",
  "schema_version": 2,
  "data": {
    "name": "Acme",
    "annual_revenue": 1000000  // Renamed from "revenue"
  }
}
```

**Upcasting:** Convert old events to new schema on read.

```typescript
function upcastEvent(event: Event): Event {
  if (event.schema_version === 1) {
    return {
      ...event,
      schema_version: 2,
      data: {
        ...event.data,
        annual_revenue: event.data.revenue,  // Upcast
      }
    }
  }
  return event
}
```

---

### Pattern 4: Snapshots

**Problem:** Replaying 1 million events is slow.

**Solution:** Periodic snapshots.

```
vault/_snapshots/
  2025-10-01-snapshot.db  ← SQLite snapshot (all events up to Oct 1)
  2025-10-15-snapshot.db  ← SQLite snapshot (all events up to Oct 15)
  2025-10-29-snapshot.db  ← Latest snapshot

Rebuild process:
1. Load latest snapshot (Oct 15)
2. Replay events from Oct 16 to today
3. Much faster than replaying from day 1
```

**Trade-offs:**
- **Faster rebuild** — Only replay recent events
- **More storage** — Snapshots take disk space
- **Complexity** — Snapshot management logic

---

## Advantages of Event Sourcing

### 1. Complete Audit Trail

**Traditional:**
```sql
SELECT * FROM accounts WHERE id = 'acc_01abc'
-- Result: Current state only
{ name: "Acme Corp Inc", industry: "Technology" }
```

**Event-Sourced:**
```bash
grep "acc_01abc" vault/_logs/*.md
```

**Result:** Full history
```
2025-10-29 09:15 - Created: name="Acme Corporation"
2025-10-29 11:22 - Updated: name="Acme Corp Inc"
2025-10-30 14:00 - Updated: annual_revenue=7500000
2025-11-01 10:30 - Updated: industry="Technology"
```

---

### 2. Regulatory Compliance

**GDPR, SOX, HIPAA** require audit trails.

- **Who** changed what
- **When** did they change it
- **Why** did they change it (optional reason field)

Event log provides this automatically.

---

### 3. Debugging

**Bug:** "Account revenue was corrupted last week."

**Traditional Database:**
- Check backups (if they exist)
- Hope you can restore the right version
- Lost intermediate states

**Event-Sourced:**
1. Replay events up to last week
2. Inspect database state
3. Identify the corrupt event
4. Fix and replay forward

---

### 4. Schema Evolution

**Traditional Database:**
```sql
ALTER TABLE accounts ADD COLUMN lifecycle_stage TEXT;
-- Downtime required
-- Must backfill existing rows
-- Can't easily undo
```

**Event-Sourced:**
1. Add new field to metadata
2. Worker automatically applies on next event
3. Old events still valid (upcast on read)
4. No downtime
5. Can easily add new projections

---

### 5. Multi-Tenancy

**SaaS Scenario:** 100 customers using FS-CRM.

**Traditional:** Separate database per customer OR shared database with `tenant_id`.

**Event-Sourced:**
- All customers append to shared event log (with `tenant_id`)
- Each customer's projection rebuilt independently
- Customer 1 can be on Postgres, Customer 2 on SQLite, Customer 3 on Elasticsearch
- Easy to migrate: just change projection target

---

### 6. Testing

**Unit Tests:**
```typescript
test('updating account changes name', () => {
  const events = [
    { type: 'create', entity_type: 'Account', data: { id: 'acc_01', name: 'Old Name' } },
    { type: 'update', entity_id: 'acc_01', data: { name: 'New Name' } }
  ]

  const db = replayEvents(events)
  const account = db.query('SELECT * FROM accounts WHERE id = ?', 'acc_01')

  expect(account.name).toBe('New Name')
})
```

**Reproducible:** Same events always produce same state.

---

## Disadvantages & Trade-offs

### 1. Complexity

Event sourcing adds complexity:
- Need worker process
- Event schema versioning
- Upcasting logic
- Snapshot management

**Mitigation:** Good tooling, clear documentation, abstractions.

---

### 2. Eventual Consistency

**Traditional:** Write to database, immediately query result.

**Event-Sourced:**
1. Append event to log
2. Return success
3. Worker processes event (1-2 seconds later)
4. Query shows new state

**Mitigation:**
- Real-time updates via WebSockets
- Optimistic UI updates
- Show "processing..." state

---

### 3. Event Log Growth

Event log grows forever. After 5 years, millions of events.

**Mitigations:**
- **Snapshots** — Archive old events, keep snapshots
- **Compaction** — Merge multiple updates into one
- **Partitioning** — Separate logs per year
- **Cheap storage** — Markdown files compress well (gzip, S3 Glacier)

**Real numbers:**
- 1,000 events/day = 365K events/year
- 1KB per event = 365MB/year (compressed: ~50MB)
- 5 years = 250MB compressed

**Acceptable for most use cases.**

---

### 4. Projections Can Diverge

If worker crashes mid-event, projections might be inconsistent.

**Example:**
- Event applied to SQLite ✅
- Worker crashes before writing markdown ❌

**Result:** SQLite has new account, markdown doesn't.

**Mitigations:**
- **Transactions** — Apply to both projections in transaction
- **Idempotency** — Replay same event multiple times safely
- **Event status** — Mark event as applied only after both projections succeed

---

## FS-CRM Event Log Implementation

### EventLog Class

**File:** `src/lib/event-log.ts`

```typescript
export class EventLog {
  constructor(private vaultPath: string) {}

  /**
   * Create a new event (append to today's log)
   */
  createEvent(event: Omit<Event, 'id' | 'timestamp' | 'status'>): Event {
    const id = ulid()
    const timestamp = new Date().toISOString()

    const fullEvent: Event = {
      id,
      timestamp,
      status: 'pending',
      ...event
    }

    // Append to today's log file
    const logFile = this.getTodayLogFile()
    const markdown = this.eventToMarkdown(fullEvent)

    appendFileSync(logFile, `\n${markdown}\n---\n`)

    return fullEvent
  }

  /**
   * Get all pending events
   */
  getPendingEvents(): Event[] {
    const logFiles = this.getLogFiles()
    const events: Event[] = []

    for (const file of logFiles) {
      const content = readFileSync(file, 'utf-8')
      const parsed = this.parseLogFile(content)

      events.push(...parsed.filter(e => e.status === 'pending'))
    }

    return events
  }

  /**
   * Mark event as applied
   */
  markApplied(eventId: string): void {
    this.updateEventStatus(eventId, 'applied', new Date().toISOString())
  }

  /**
   * Mark event as failed
   */
  markFailed(eventId: string, error: string): void {
    this.updateEventStatus(eventId, 'failed', new Date().toISOString(), error)
  }

  private getTodayLogFile(): string {
    const date = new Date().toISOString().split('T')[0] // YYYY-MM-DD
    return join(this.vaultPath, '_logs', `${date}.md`)
  }

  private getLogFiles(): string[] {
    const logsDir = join(this.vaultPath, '_logs')
    return readdirSync(logsDir)
      .filter(f => f.endsWith('.md') && f.match(/\d{4}-\d{2}-\d{2}\.md/))
      .map(f => join(logsDir, f))
      .sort()
  }

  private eventToMarkdown(event: Event): string {
    return `
## Event: ${event.entity_id || event.id}
- **Timestamp:** ${event.timestamp}
- **Type:** ${event.type}
- **Namespace:** ${event.namespace || '@salesforce/v60'}
- **Version:** ${event.version || 'v60'}
- **Entity Type:** ${event.entity_type}
- **Entity ID:** ${event.entity_id || 'N/A'}
- **Status:** ${event.status}

**Data:**
\`\`\`json
${JSON.stringify(event.data, null, 2)}
\`\`\`
    `.trim()
  }

  private parseLogFile(content: string): Event[] {
    // Parse markdown sections into events
    // (Implementation uses markdown parser like remark or simple regex)
    // Returns Event[]
  }

  private updateEventStatus(
    eventId: string,
    status: Event['status'],
    timestamp: string,
    error?: string
  ): void {
    // Find event in log files, update status field
    // (Implementation uses markdown rewriting)
  }
}
```

---

## Comparison to Other Systems

### Salesforce Platform Events

**Salesforce:**
- Event bus for real-time integrations
- Not a source of truth (database is SSOT)
- Events expire after 3 days

**FS-CRM:**
- Event log IS the source of truth
- Events never expire
- Complete history preserved

---

### Apache Kafka

**Kafka:**
- Distributed event streaming platform
- Topic-based, partitioned
- Typically 7-30 day retention

**FS-CRM:**
- Markdown files in git repo
- Single append-only log
- Infinite retention
- Human-readable

**When to use Kafka:** High-throughput (millions of events/sec), distributed systems.

**When to use FS-CRM:** Single-tenant, human-readable, git-backed, moderate scale.

---

### Git Itself

**Git is event-sourced!**

- Commits are immutable events
- History never rewritten (ideally)
- Can checkout any point in time
- Multiple branches = multiple projections

**FS-CRM event log = Git for data changes**

---

## Best Practices

### 1. Event Granularity

**Too coarse:**
```json
{
  "type": "update",
  "entity_id": "acc_01abc",
  "data": {
    "name": "New Name",
    "industry": "New Industry",
    "revenue": 9999999,
    "website": "https://new.example.com"
  }
}
```

Hard to understand WHAT changed.

**Too fine:**
```json
{ "type": "update", "entity_id": "acc_01abc", "data": { "name": "New Name" } }
{ "type": "update", "entity_id": "acc_01abc", "data": { "industry": "New Industry" } }
{ "type": "update", "entity_id": "acc_01abc", "data": { "revenue": 9999999 } }
{ "type": "update", "entity_id": "acc_01abc", "data": { "website": "https://new.example.com" } }
```

Too many events, clutters log.

**Just right:**
```json
{
  "type": "update",
  "entity_id": "acc_01abc",
  "reason": "Quarterly data refresh",
  "data": {
    "name": "New Name",
    "industry": "New Industry"
  }
}
```

Group related changes, include reason.

---

### 2. Event Naming

**Bad:**
- `type: "change"` (vague)
- `type: "modify"` (what kind of modify?)
- `type: "do_something"` (not descriptive)

**Good:**
- `type: "create"` (clear action)
- `type: "update"` (specific operation)
- `type: "delete"` (unambiguous)

For custom events:
- `type: "account_merged"` (domain event)
- `type: "opportunity_won"` (business event)
- `type: "lead_converted"` (workflow event)

---

### 3. Include Context

```json
{
  "type": "update",
  "entity_id": "acc_01abc",
  "user_id": "user_01xyz",        // Who
  "source": "api",                 // How
  "reason": "Annual review",       // Why
  "ip_address": "203.0.113.42",   // From where
  "user_agent": "Mozilla/5.0 ...", // What client
  "data": { ... }
}
```

**Helps with:**
- Debugging: "Which API call caused this?"
- Compliance: "Who accessed this record?"
- Analytics: "How do users interact with our system?"

---

### 4. Validate Before Appending

```typescript
// Bad: Append invalid event
eventLog.createEvent({
  type: 'create',
  entity_type: 'Account',
  data: { name: '' } // Empty name! Should fail validation
})

// Good: Validate first
const validator = new Validator()
const valid = validator.validateEvent({
  type: 'create',
  entity_type: 'Account',
  data: { name: '' }
})

if (!valid) {
  throw new Error('Invalid event: name is required')
}

eventLog.createEvent({ ... })
```

**Prevents:** Corrupt events in log that break projections.

---

## Future Enhancements

### 1. Event Log Compression

Currently markdown (verbose). Future: binary format for efficiency.

**Trade-off:** Less human-readable, more efficient.

---

### 2. Distributed Event Log

Currently single file. Future: Sharded across multiple files/servers.

**Use case:** High-throughput (10K+ events/sec).

---

### 3. Event Replay UI

Web UI to visualize and replay events.

**Features:**
- Timeline slider: "Show me Oct 15 at 3pm"
- Diff view: "What changed between versions?"
- Event search: "Find all updates to acc_01abc"

---

### 4. Event-Driven Webhooks

Trigger webhooks on specific events.

```yaml
# vault/_automation/webhooks.yml
- event: "opportunity.won"
  webhook: "https://example.com/api/opportunity-won"
  payload:
    account_id: "{{event.data.account_id}}"
    amount: "{{event.data.amount}}"
```

---

### 5. Event Sourcing as a Service

Offer event log as a standalone service (like Kafka but simpler).

**API:**
```bash
POST https://events.fscrm.com/append
Authorization: Bearer <token>

{
  "stream": "my-app",
  "event": { ... }
}
```

**Use case:** Microservices need shared event log.

---

## Conclusion

**The immutable, append-only event log is the foundation of FS-CRM.**

It provides:
- ✅ **Complete audit trail** — Every change documented
- ✅ **Time travel** — Query any historical state
- ✅ **Reproducibility** — Rebuild from scratch anytime
- ✅ **Flexibility** — Multiple projections from one source
- ✅ **Compliance** — GDPR/SOX/HIPAA audit requirements
- ✅ **Debugging** — Replay events to find bugs
- ✅ **Schema evolution** — Add projections without changing events

**Everything else is just a view.**

Markdown files, SQLite database, Elasticsearch indexes—these are all projections. If they get corrupted, deleted, or out of sync, we rebuild them from the event log.

**The event log is truth. Everything else is convenience.**

---

## Further Reading

- [Event Sourcing - Martin Fowler](https://martinfowler.com/eaaDev/EventSourcing.html)
- [CQRS Documents - Greg Young](https://cqrs.files.wordpress.com/2010/11/cqrs_documents.pdf)
- [Event Sourcing Patterns - Confluent](https://www.confluent.io/blog/event-sourcing-cqrs-stream-processing-apache-kafka-whats-connection/)
- [Designing Data-Intensive Applications - Martin Kleppmann](https://dataintensive.net/) (Chapter 11: Stream Processing)

---

**Document Status:** v1.0
**Author:** Claude + Human (vibing)
**Last Updated:** 2025-10-29
**Related Docs:**
- `VISION-entities-metadata.md` — Metadata-driven entities
- `DESIGN-rest-api-event-log.md` — REST API + Event log integration
- `DESIGN-sqlite-sync.md` — SQLite projection details
