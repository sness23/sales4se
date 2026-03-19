# DESIGN: SQLite Database Sync

Event log as single source of truth, with SQLite and Markdown as downstream projections.

---

## Architecture Philosophy

**The event log is the single source of truth.**

Everything else (markdown files, SQLite database) are just projections/views of that truth.

```
                      ┌─────────────────┐
                      │   Event Log     │ ← Single Source of Truth
                      │  (Append-Only)  │
                      └────────┬────────┘
                               │
                    ┌──────────┴──────────┐
                    ↓                     ↓
              ┌──────────┐          ┌──────────┐
              │ Worker 1 │          │ Worker 2 │
              │ (Vault)  │          │ (SQLite) │
              └─────┬────┘          └─────┬────┘
                    ↓                     ↓
              ┌──────────┐          ┌──────────┐
              │ Markdown │          │ SQLite   │
              │  Files   │          │ Database │
              └──────────┘          └──────────┘
```

**Why this is better:**
- Event log is immutable and auditable
- Can rebuild any projection from scratch by replaying events
- Can add new projections (Postgres, Elasticsearch, etc.) without changing core
- Time-travel queries possible
- Complete history preserved

---

## SQLite Schema

Salesforce-like normalized tables with proper relationships.

### Accounts Table

```sql
CREATE TABLE accounts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  website TEXT,
  industry TEXT,
  owner TEXT,
  lifecycle_stage TEXT,
  created_at TEXT,
  updated_at TEXT
);

CREATE INDEX idx_accounts_name ON accounts(name);
CREATE INDEX idx_accounts_lifecycle_stage ON accounts(lifecycle_stage);
```

### Contacts Table

```sql
CREATE TABLE contacts (
  id TEXT PRIMARY KEY,
  account_id TEXT,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  title TEXT,
  created_at TEXT,
  updated_at TEXT,
  FOREIGN KEY (account_id) REFERENCES accounts(id)
);

CREATE INDEX idx_contacts_account ON contacts(account_id);
CREATE INDEX idx_contacts_email ON contacts(email);
```

### Opportunities Table

```sql
CREATE TABLE opportunities (
  id TEXT PRIMARY KEY,
  account_id TEXT,
  name TEXT NOT NULL,
  stage TEXT,
  amount_acv REAL,
  close_date TEXT,
  probability REAL,
  next_action TEXT,
  created_at TEXT,
  updated_at TEXT,
  FOREIGN KEY (account_id) REFERENCES accounts(id)
);

CREATE INDEX idx_opportunities_account ON opportunities(account_id);
CREATE INDEX idx_opportunities_stage ON opportunities(stage);
CREATE INDEX idx_opportunities_close_date ON opportunities(close_date);
```

### Leads Table

```sql
CREATE TABLE leads (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  company TEXT,
  status TEXT,
  rating TEXT,
  created_at TEXT,
  updated_at TEXT
);

CREATE INDEX idx_leads_status ON leads(status);
CREATE INDEX idx_leads_email ON leads(email);
```

### Activities Table

```sql
CREATE TABLE activities (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  kind TEXT,
  when_timestamp TEXT,
  summary TEXT,
  duration_min INTEGER,
  created_at TEXT,
  updated_at TEXT
);

CREATE INDEX idx_activities_when ON activities(when_timestamp);
CREATE INDEX idx_activities_kind ON activities(kind);
```

### Tasks Table

```sql
CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  subject TEXT,
  status TEXT,
  priority TEXT,
  due_date TEXT,
  created_at TEXT,
  updated_at TEXT
);

CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
```

### Quotes Table

```sql
CREATE TABLE quotes (
  id TEXT PRIMARY KEY,
  opportunity_id TEXT,
  account_id TEXT,
  name TEXT NOT NULL,
  status TEXT,
  amount REAL,
  valid_until TEXT,
  created_at TEXT,
  updated_at TEXT,
  FOREIGN KEY (opportunity_id) REFERENCES opportunities(id),
  FOREIGN KEY (account_id) REFERENCES accounts(id)
);

CREATE INDEX idx_quotes_opportunity ON quotes(opportunity_id);
CREATE INDEX idx_quotes_status ON quotes(status);
```

### Products Table

```sql
CREATE TABLE products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price REAL,
  is_active INTEGER,
  created_at TEXT,
  updated_at TEXT
);

CREATE INDEX idx_products_is_active ON products(is_active);
```

### Campaigns Table

```sql
CREATE TABLE campaigns (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  status TEXT,
  campaign_type TEXT,
  start_date TEXT,
  budget REAL,
  num_leads INTEGER,
  created_at TEXT,
  updated_at TEXT
);

CREATE INDEX idx_campaigns_status ON campaigns(status);
CREATE INDEX idx_campaigns_start_date ON campaigns(start_date);
```

### Event Log Tracking Table

```sql
CREATE TABLE event_log_cursor (
  id INTEGER PRIMARY KEY,
  last_processed_event_id TEXT,
  last_processed_timestamp TEXT,
  updated_at TEXT
);
```

This tracks which events have been processed, allowing for idempotent replay.

---

## Worker Implementation

### Single Worker vs Dual Workers

**Option A: Single Worker** (Recommended)
- One worker reads events and updates both markdown + SQLite
- Simpler to reason about
- Guaranteed consistency

**Option B: Dual Workers**
- Separate workers for markdown and SQLite
- Can scale independently
- More complex coordination

**We'll use Option A for simplicity.**

### Worker Flow

```typescript
while (true) {
  const pendingEvents = readPendingEvents()

  for (const event of pendingEvents) {
    try {
      // 1. Validate
      const validation = validateEvent(event)
      if (!validation.valid) {
        markEventFailed(event.id, validation.errors)
        continue
      }

      // 2. Apply to markdown
      const filePath = applyEventToVault(event)

      // 3. Apply to SQLite
      applyEventToDatabase(event)

      // 4. Git commit (markdown)
      gitCommit(filePath, `Apply event ${event.id}`)

      // 5. Mark as applied
      markEventApplied(event.id)

    } catch (error) {
      markEventFailed(event.id, error.message)
    }
  }

  sleep(1000)
}
```

---

## SQLite Operations

### Create Operation

```typescript
function applyCreateToDatabase(event: Event): void {
  const { entity_type, data } = event

  // Auto-generate ID if not present
  const id = data.id || idFor(entity_type)
  const now = new Date().toISOString()

  switch (entity_type) {
    case 'Account':
      db.prepare(`
        INSERT INTO accounts (id, name, website, industry, owner, lifecycle_stage, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, data.name, data.website, data.industry, data.owner, data.lifecycle_stage, now, now)
      break

    case 'Contact':
      db.prepare(`
        INSERT INTO contacts (id, account_id, first_name, last_name, email, phone, title, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, extractAccountId(data.account), data.first_name, data.last_name, data.email, data.phone, data.title, now, now)
      break

    // ... other entity types
  }
}
```

### Update Operation

```typescript
function applyUpdateToDatabase(event: Event): void {
  const { entity_id, changes } = event

  // Determine table from ID prefix
  const table = getTableFromId(entity_id)

  // Build dynamic UPDATE query
  const fields = Object.keys(changes)
  const setClause = fields.map(f => `${f} = ?`).join(', ')
  const values = fields.map(f => changes[f])

  db.prepare(`
    UPDATE ${table}
    SET ${setClause}, updated_at = ?
    WHERE id = ?
  `).run(...values, new Date().toISOString(), entity_id)
}
```

### Delete Operation

```typescript
function applyDeleteToDatabase(event: Event): void {
  const { entity_id } = event
  const table = getTableFromId(entity_id)

  db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(entity_id)
}
```

---

## Link Extraction

Markdown files use wikilinks like `[[accounts/acme-corp]]`, but SQLite needs foreign keys.

### Extract Account ID from Link

```typescript
function extractAccountId(link: string | undefined): string | null {
  if (!link) return null

  // Parse [[accounts/slug]] format
  const match = link.match(/\[\[accounts\/([^\]]+)\]\]/)
  if (!match) return null

  const slug = match[1]

  // Look up account by slug in database
  const result = db.prepare(`
    SELECT id FROM accounts WHERE id IN (
      SELECT id FROM accounts WHERE lower(replace(name, ' ', '-')) = ?
    )
  `).get(slug)

  return result?.id || null
}
```

Or we could store a slug→ID mapping table:

```sql
CREATE TABLE entity_slugs (
  slug TEXT PRIMARY KEY,
  entity_id TEXT NOT NULL,
  entity_type TEXT NOT NULL
);
```

---

## Querying the Database

### API Endpoints

Add SQL-based query endpoints alongside the file-based ones:

```typescript
// Get accounts with opportunities
app.get('/api/db/accounts/:id/opportunities', (req, res) => {
  const { id } = req.params

  const opportunities = db.prepare(`
    SELECT * FROM opportunities
    WHERE account_id = ?
    ORDER BY close_date DESC
  `).all(id)

  res.json({ opportunities })
})

// Get contact count per account
app.get('/api/db/accounts/:id/stats', (req, res) => {
  const { id } = req.params

  const stats = db.prepare(`
    SELECT
      (SELECT COUNT(*) FROM contacts WHERE account_id = ?) as contact_count,
      (SELECT COUNT(*) FROM opportunities WHERE account_id = ?) as opportunity_count,
      (SELECT SUM(amount_acv) FROM opportunities WHERE account_id = ? AND stage = 'closed_won') as total_revenue
  `).get(id, id, id)

  res.json(stats)
})

// Search contacts by email
app.get('/api/db/contacts/search', (req, res) => {
  const { email } = req.query

  const contacts = db.prepare(`
    SELECT c.*, a.name as account_name
    FROM contacts c
    LEFT JOIN accounts a ON c.account_id = a.id
    WHERE c.email LIKE ?
  `).all(`%${email}%`)

  res.json({ contacts })
})
```

### Advanced Queries

```sql
-- Pipeline analysis
SELECT stage, COUNT(*) as count, SUM(amount_acv) as total_acv
FROM opportunities
WHERE stage NOT IN ('closed_lost', 'closed_won')
GROUP BY stage;

-- Top accounts by opportunity value
SELECT a.name, SUM(o.amount_acv) as total_acv, COUNT(o.id) as opp_count
FROM accounts a
JOIN opportunities o ON a.id = o.account_id
GROUP BY a.id, a.name
ORDER BY total_acv DESC
LIMIT 10;

-- Lead conversion rate
SELECT
  COUNT(*) as total_leads,
  SUM(CASE WHEN status = 'converted' THEN 1 ELSE 0 END) as converted,
  ROUND(100.0 * SUM(CASE WHEN status = 'converted' THEN 1 ELSE 0 END) / COUNT(*), 2) as conversion_rate
FROM leads;
```

---

## Rebuilding from Event Log

One of the key benefits: we can rebuild the entire database from scratch.

```typescript
async function rebuildDatabase() {
  console.log('Rebuilding database from event log...')

  // 1. Drop all tables
  await dropAllTables()

  // 2. Create fresh schema
  await createTables()

  // 3. Replay all events
  const allEvents = await eventLog.getAllEvents() // Read all event files

  let count = 0
  for (const event of allEvents) {
    if (event.status === 'applied') {
      await applyEventToDatabase(event)
      count++
    }
  }

  console.log(`Rebuilt database with ${count} events`)
}
```

Run with:
```bash
node dist/rebuild-db.js
```

---

## Data Consistency

### Ensuring Consistency

1. **Atomic Operations**: Update both markdown and SQLite in same transaction
2. **Event Status**: Only mark event as "applied" after both succeed
3. **Rollback on Error**: If SQLite fails, don't commit markdown changes
4. **Idempotent**: Re-running same event should be safe

### Example Transaction

```typescript
async function applyEvent(event: Event): Promise<void> {
  let filePath: string | undefined

  try {
    // 1. Apply to markdown
    filePath = await applyEventToVault(event)

    // 2. Apply to SQLite (in transaction)
    db.transaction(() => {
      applyEventToDatabase(event)
    })()

    // 3. Git commit
    gitCommit(filePath, `Apply event ${event.id}`)

    // 4. Mark as applied
    markEventApplied(event.id)

  } catch (error) {
    // Rollback markdown if needed
    if (filePath && fs.existsSync(filePath)) {
      // Could revert file, but probably better to leave for debugging
    }

    throw error
  }
}
```

---

## Testing Strategy

### Unit Tests

Test SQLite operations in isolation:

```typescript
describe('SQLite Sync', () => {
  it('should insert account into database', () => {
    const event = {
      type: 'create',
      entity_type: 'Account',
      data: { name: 'Test Corp', lifecycle_stage: 'prospect' }
    }

    applyCreateToDatabase(event)

    const account = db.prepare('SELECT * FROM accounts WHERE name = ?').get('Test Corp')
    expect(account).toBeDefined()
    expect(account.lifecycle_stage).toBe('prospect')
  })
})
```

### Integration Tests

Test full event → markdown + SQLite flow:

```typescript
describe('Full Event Flow', () => {
  it('should apply event to both markdown and SQLite', async () => {
    // Create event via API
    const response = await request(app)
      .post('/api/events')
      .send({ type: 'create', entity_type: 'Account', data: { name: 'Test' } })

    const eventId = response.body.event_id

    // Wait for worker to process
    await waitForEventApplied(eventId)

    // Check markdown file exists
    const markdownExists = fs.existsSync('vault/accounts/test.md')
    expect(markdownExists).toBe(true)

    // Check SQLite record exists
    const account = db.prepare('SELECT * FROM accounts WHERE name = ?').get('Test')
    expect(account).toBeDefined()
  })
})
```

---

## Performance Considerations

### Indexes

Critical indexes for performance:
- Foreign keys (account_id, opportunity_id, etc.)
- Query fields (email, status, stage, close_date)
- Composite indexes for common joins

### Bulk Operations

For initial load or large event replays:

```typescript
async function bulkApplyEvents(events: Event[]): Promise<void> {
  db.transaction(() => {
    for (const event of events) {
      applyEventToDatabase(event)
    }
  })()
}
```

### Database Size

SQLite performs well up to ~100GB, which is more than enough for a CRM:
- 1M accounts * 500 bytes = ~500MB
- 10M contacts * 300 bytes = ~3GB
- 1M opportunities * 400 bytes = ~400MB

Total: ~4GB for a large dataset.

---

## Deployment

### File Location

```
vault/
  _logs/          # Event log (source of truth)
  _schemas/       # JSON schemas
  accounts/       # Markdown projection
  contacts/       # Markdown projection
  ...
  crm.db          # SQLite projection
```

### Backup Strategy

1. **Event log**: Git-backed (already versioned)
2. **SQLite**: Periodic backups

```bash
# Backup SQLite
sqlite3 vault/crm.db ".backup vault/crm-backup-$(date +%Y%m%d).db"

# Or use event log to rebuild
node dist/rebuild-db.js
```

---

## Migration Path

If you have existing markdown files without event log:

1. **Generate events from files**: Scan vault and create "create" events for each file
2. **Populate event log**: Write all events to log
3. **Build SQLite**: Run rebuild from event log
4. **Going forward**: All changes via API → event log

```bash
node dist/migrate-existing-vault.js
```

---

## Summary

**Architecture:**
- Event log = single source of truth (append-only, immutable)
- Markdown files = human-readable projection
- SQLite = queryable projection

**Benefits:**
- Complete audit trail
- Can rebuild any projection from scratch
- Easy to add new projections (Postgres, Elasticsearch, etc.)
- Rich SQL queries on structured data
- Git-backed markdown for Obsidian

**Implementation:**
- Worker reads event log
- Applies to both markdown and SQLite
- Marks events as applied
- Transactional consistency

---

**Status:** Design complete, ready for implementation
**Next:** Create SQL schema and implement SQLite sync worker
