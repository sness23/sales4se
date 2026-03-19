# REST API Quick Start

Get started with the FS-CRM REST API for event-sourced CRM operations.

---

## Architecture Overview

The REST API uses an **event-sourced architecture** with an immutable event log:

```
Client → REST API → Event Log (single source of truth)
                         ↓
                    Worker Process
                         ↓
                   ┌─────┴─────┐
                   ↓           ↓
              Markdown      SQLite
               Files       Database
                   ↓
                  Git
```

1. **Client** sends HTTP requests to REST API
2. **REST API** validates and writes events to append-only log
3. **Event Log** stores all operations as markdown (human & machine readable)
4. **Worker** reads pending events, applies to BOTH:
   - Markdown files in `vault/` (human-readable, Obsidian-compatible)
   - SQLite database in `vault/crm.db` (queryable, normalized tables)
5. **Git** tracks all changes to markdown files

---

## Quick Start

### 1. Start the API Server

```bash
# Build the project
npm run build

# Start the API server (port 3000)
npm run api
```

The API will be available at `http://localhost:3000`

### 2. Start the Worker

In a **separate terminal**:

```bash
# Start the worker process
npm run worker
```

The worker will:
- Poll for new events every second
- Apply them to markdown files in `vault/`
- Apply them to SQLite database at `vault/crm.db`
- Commit changes to git

**Note:** The SQLite database is automatically created on first run.

---

## API Endpoints

### Health Check

```bash
curl http://localhost:3000/health
```

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-10-12T19:50:00.123Z"
}
```

---

### Create an Entity

**POST /api/events**

Create a new CRM record by posting a `create` event.

**Example: Create an Account**

```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "type": "create",
    "entity_type": "Account",
    "data": {
      "name": "Acme Corporation",
      "lifecycle_stage": "prospect"
    }
  }'
```

**Response:**
```json
{
  "event_id": "evt_01k7djy3vnezx59arwm93js613",
  "status": "queued",
  "timestamp": "2025-10-12T19:50:00.123Z"
}
```

**Example: Create a Contact**

```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "type": "create",
    "entity_type": "Contact",
    "data": {
      "name": "Jane Doe",
      "first_name": "Jane",
      "last_name": "Doe",
      "email": "jane@acme.co",
      "account": "[[accounts/acme-corporation]]"
    }
  }'
```

---

### Update an Entity

**POST /api/events**

Update an existing record.

```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "type": "update",
    "entity_id": "acc_01k7djy3vnezx59arwm93js613",
    "changes": {
      "lifecycle_stage": "customer"
    }
  }'
```

---

### Delete an Entity

**POST /api/events**

Delete a record.

```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "type": "delete",
    "entity_id": "acc_01k7djy3vnezx59arwm93js613"
  }'
```

---

### Validate Before Creating

**POST /api/validate**

Test if an operation is valid without committing it.

```bash
curl -X POST http://localhost:3000/api/validate \
  -H "Content-Type: application/json" \
  -d '{
    "type": "create",
    "entity_type": "Account",
    "data": {
      "name": "Test Corp",
      "lifecycle_stage": "prospect"
    }
  }'
```

**Response:**
```json
{
  "valid": true,
  "errors": [],
  "warnings": []
}
```

---

### List Events

**GET /api/events**

Get recent events from the log.

```bash
# Get last 50 events
curl http://localhost:3000/api/events

# Get pending events only
curl "http://localhost:3000/api/events?status=pending"

# Limit to 10 events
curl "http://localhost:3000/api/events?limit=10"
```

**Response:**
```json
{
  "events": [
    {
      "event_id": "evt_01k7djy3vnezx59arwm93js613",
      "type": "create",
      "entity_type": "Account",
      "status": "applied",
      "timestamp": "2025-10-12T19:50:00.123Z"
    }
  ],
  "count": 1
}
```

---

### Get Event Details

**GET /api/events/:event_id**

Get full details of a specific event.

```bash
curl http://localhost:3000/api/events/evt_01k7djy3vnezx59arwm93js613
```

**Response:**
```json
{
  "id": "evt_01k7djy3vnezx59arwm93js613",
  "timestamp": "2025-10-12T19:50:00.123Z",
  "type": "create",
  "entity_type": "Account",
  "status": "applied",
  "data": {
    "name": "Acme Corporation",
    "lifecycle_stage": "prospect"
  }
}
```

---

### List Entities

**GET /api/entities/:type**

Get all entities of a specific type.

```bash
# List all accounts
curl http://localhost:3000/api/entities/accounts

# List all contacts
curl http://localhost:3000/api/entities/contacts

# Limit results
curl "http://localhost:3000/api/entities/accounts?limit=10"
```

**Response:**
```json
{
  "entities": [
    {
      "id": "acc_01k7djy3vnezx59arwm93js613",
      "type": "Account",
      "name": "Acme Corporation",
      "lifecycle_stage": "prospect"
    }
  ],
  "count": 1
}
```

---

### Get a Specific Entity

**GET /api/entities/:type/:id**

Get details of a specific entity.

```bash
curl http://localhost:3000/api/entities/accounts/acc_01k7djy3vnezx59arwm93js613
```

**Response:**
```json
{
  "id": "acc_01k7djy3vnezx59arwm93js613",
  "type": "Account",
  "name": "Acme Corporation",
  "lifecycle_stage": "prospect",
  "created": "2025-10-12",
  "content": "# Acme Corporation\n\n"
}
```

---

## SQLite Database Queries

The worker automatically maintains a normalized SQLite database with 9 Salesforce-like tables. This allows for rich SQL queries and analytics.

### Query the Database Directly

```bash
# Open SQLite CLI
sqlite3 vault/crm.db

# List all tables
.tables

# Show table schema
.schema accounts

# Query examples
SELECT * FROM accounts WHERE lifecycle_stage = 'customer';
SELECT COUNT(*) FROM contacts;
SELECT * FROM opportunities WHERE close_date < date('now');
```

### Common Queries

**Join contacts with their accounts:**
```sql
SELECT
  c.name as contact_name,
  c.email,
  c.title,
  a.name as account_name,
  a.industry
FROM contacts c
LEFT JOIN accounts a ON c.account_id = a.id;
```

**Pipeline analysis:**
```sql
SELECT
  stage,
  COUNT(*) as count,
  SUM(amount_acv) as total_value,
  AVG(probability) as avg_probability
FROM opportunities
WHERE stage != 'closed_lost'
GROUP BY stage
ORDER BY total_value DESC;
```

**Overdue tasks:**
```sql
SELECT name, due_date, priority, status
FROM tasks
WHERE due_date < date('now') AND status != 'completed'
ORDER BY priority DESC, due_date ASC;
```

### Database Schema

The SQLite database includes these tables:
- `accounts` - Companies and organizations
- `contacts` - People (with FK to accounts)
- `opportunities` - Sales deals (with FK to accounts)
- `leads` - Unqualified prospects
- `activities` - Meetings, calls, emails
- `tasks` - To-do items
- `quotes` - Price quotes (with FK to opportunities and accounts)
- `products` - Product catalog
- `campaigns` - Marketing campaigns

All tables have proper indexes for efficient queries. See `src/lib/database.ts` for complete schema.

---

## Supported Entity Types

The API supports these entity types:

- `Account` → `/api/entities/accounts`
- `Contact` → `/api/entities/contacts`
- `Opportunity` → `/api/entities/opportunities`
- `Activity` → `/api/entities/activities`
- `Lead` → `/api/entities/leads`
- `Task` → `/api/entities/tasks`
- `Quote` → `/api/entities/quotes`
- `Product` → `/api/entities/products`
- `Campaign` → `/api/entities/campaigns`

---

## Event Log Format

Events are stored in `vault/_logs/events-YYYY-MM-DD.md` as markdown:

```markdown
## Event evt_01k7djy3vnezx59arwm93js613

**Timestamp:** 2025-10-12T19:50:00.123Z
**Type:** create
**Entity:** Account
**Status:** pending

### Data

\`\`\`json
{
  "name": "Acme Corporation",
  "lifecycle_stage": "prospect"
}
\`\`\`

---
```

**Benefits:**
- Human-readable in any editor
- Machine-parseable for automation
- Git-friendly for version control
- Full audit trail of all operations

---

## Development Workflow

### Terminal 1: API Server

```bash
npm run api:dev
# Uses tsx for live reload during development
```

### Terminal 2: Worker

```bash
npm run worker:dev
# Uses tsx for live reload during development
```

### Terminal 3: Make Requests

```bash
# Create an account
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{"type":"create","entity_type":"Account","data":{"name":"Test Corp","lifecycle_stage":"prospect"}}'

# Check if it was applied
curl http://localhost:3000/api/events?status=applied

# View the vault file
cat vault/accounts/test-corp.md

# Check git log
cd vault && git log --oneline -5
```

---

## Testing

Run integration tests:

```bash
npm run test:integration
```

Run all tests:

```bash
npm test
```

---

## Example: Complete Flow

### 1. Create an Account

```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "type": "create",
    "entity_type": "Account",
    "data": {
      "name": "DataFlow Systems",
      "lifecycle_stage": "prospect",
      "industry": "Technology"
    }
  }'
```

**Response:**
```json
{
  "event_id": "evt_01k7dkz1zv6mtgj65qab9n07sz",
  "status": "queued",
  "timestamp": "2025-10-12T19:50:00.123Z"
}
```

### 2. Wait for Worker to Process

The worker polls every second. After ~1-2 seconds:

```bash
# Check event status
curl http://localhost:3000/api/events/evt_01k7dkz1zv6mtgj65qab9n07sz
```

**Response shows status changed to "applied":**
```json
{
  "id": "evt_01k7dkz1zv6mtgj65qab9n07sz",
  "status": "applied",
  ...
}
```

### 3. Verify File Created

```bash
cat vault/accounts/dataflow-systems.md
```

**Output:**
```markdown
---
id: acc_01k7dkz1zv6mtgj65qab9n07sz
type: Account
name: DataFlow Systems
lifecycle_stage: prospect
industry: Technology
---
# DataFlow Systems

```

### 4. Verify SQLite Record Created

```bash
sqlite3 vault/crm.db "SELECT * FROM accounts WHERE name = 'DataFlow Systems'"
```

**Output:**
```
acc_01k7dkz1zv6mtgj65qab9n07sz|DataFlow Systems||Technology||prospect|2025-10-12|2025-10-12T19:50:00.123Z|2025-10-12T19:50:00.123Z
```

### 5. Check Git Commit

```bash
cd vault
git log --oneline -1
```

**Output:**
```
abc1234 Apply event evt_01k7dkz1zv6mtgj65qab9n07sz: create Account DataFlow Systems
```

### 6. Query via API

```bash
curl http://localhost:3000/api/entities/accounts/acc_01k7dkz1zv6mtgj65qab9n07sz
```

**Response:**
```json
{
  "id": "acc_01k7dkz1zv6mtgj65qab9n07sz",
  "type": "Account",
  "name": "DataFlow Systems",
  "lifecycle_stage": "prospect",
  "industry": "Technology"
}
```

---

## Error Handling

### Validation Errors

If validation fails, the API returns 400 with errors:

```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "type": "create",
    "entity_type": "Account",
    "data": {}
  }'
```

**Response:**
```json
{
  "error": "Validation failed",
  "errors": ["name is required"]
}
```

### Event Processing Failures

If the worker fails to apply an event, it marks it as "failed" in the log:

```markdown
## Event evt_xxx

**Status:** failed

### Error

Entity acc_01k7xxx not found
```

---

## Configuration

### Port

Default port is 3000. Override with environment variable:

```bash
PORT=8080 npm run api
```

### Worker Poll Interval

Default is 1000ms (1 second). Override with:

```bash
POLL_INTERVAL=5000 npm run worker
```

---

## Production Deployment

See `docs/DESIGN-rest-api-event-log.md` for Docker Compose configuration and production deployment guidance.

---

## Next Steps

- Read the full design docs:
  - `docs/DESIGN-rest-api-event-log.md` - Event log architecture
  - `docs/DESIGN-sqlite-sync.md` - SQLite sync architecture
- Explore event log: `vault/_logs/events-*.md`
- Query SQLite database: `sqlite3 vault/crm.db`
- Check git history: `cd vault && git log`
- Build integrations using the REST API
- Use Obsidian to browse markdown files visually
- Add webhooks for real-time notifications (future)

---

**You're ready to build event-sourced CRM applications!** 🚀
