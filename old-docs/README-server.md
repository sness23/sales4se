# Backend Servers Documentation

## Overview

FS-CRM uses an **event-sourced REST API architecture** where all CRM changes are logged to an immutable event log, then asynchronously applied to both Markdown files (Obsidian-compatible) and a SQLite database.

## Architecture

```
Client → REST API → Event Log (markdown) → Worker → Vault (markdown) + SQLite DB → Git
```

### Components

1. **REST API** (`src/api.ts`) - Receives HTTP requests, writes events to log
2. **Event Log** (`vault/_logs/events-YYYY-MM-DD.md`) - Immutable append-only markdown log
3. **Worker** (`src/worker.ts`) - Polls events, validates, applies to vault + database
4. **Vault** - Markdown files with YAML frontmatter and git version control
5. **SQLite** (`vault/crm.db`) - Normalized database with 9 Salesforce-like tables

### Key Features

- **Event Sourcing**: Complete audit trail of all operations
- **Dual Persistence**: Human-readable markdown + queryable SQLite
- **Git Integration**: All changes tracked in version control
- **Async Processing**: API writes events, worker applies them
- **Webhooks**: Real-time notifications to external systems
- **Analytics**: Rich SQL queries for reporting

## Quick Start

### 1. Start the API Server

```bash
npm run build

# Development (with auto-reload)
npm run api:dev

# Production
npm run api
```

Server runs on `http://localhost:3000` (default)

### 2. Start the Worker

In a separate terminal:

```bash
# Development (with auto-reload)
npm run worker:dev

# Production
npm run worker
```

Worker polls every 1 second and applies pending events.

## API Endpoints

### Core Operations

**Health Check**
```bash
curl http://localhost:3000/health
# {"status": "ok", "timestamp": "..."}
```

**Create Entity**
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

**Update Entity**
```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "type": "update",
    "entity_id": "acc_01k7...",
    "changes": {"lifecycle_stage": "customer"}
  }'
```

**Validate Before Creating**
```bash
curl -X POST http://localhost:3000/api/validate \
  -H "Content-Type: application/json" \
  -d '{"type": "create", "entity_type": "Account", "data": {...}}'
```

### Query Operations

**List Events**
```bash
curl "http://localhost:3000/api/events?status=pending&limit=50"
```

**Get Event Details**
```bash
curl http://localhost:3000/api/events/evt_01k7...
```

**List Entities**
```bash
curl http://localhost:3000/api/entities/accounts
curl "http://localhost:3000/api/entities/contacts?limit=10"
```

**Get Specific Entity**
```bash
curl http://localhost:3000/api/entities/accounts/acc_01k7...
```

### Supported Entity Types

- `Account` - Companies and organizations
- `Contact` - People
- `Opportunity` - Sales deals
- `Lead` - Unqualified prospects
- `Activity` - Meetings, calls, emails
- `Task` - To-do items
- `Quote` - Price quotes
- `Product` - Product catalog
- `Campaign` - Marketing campaigns

## Event Log System

### Event Format

Events stored as markdown in `vault/_logs/events-YYYY-MM-DD.md`:

```markdown
## Event evt_01k7djy3vnezx59arwm93xs613

**Timestamp:** 2025-10-12T19:50:00.123Z
**Type:** create
**Entity:** Account
**File:** vault/accounts/acme-corp.md
**Status:** pending

### Data

\`\`\`json
{
  "name": "Acme Corporation",
  "lifecycle_stage": "prospect"
}
\`\`\`
```

### Event Lifecycle

```
pending → applied
        ↘ failed
```

Worker updates status after processing each event.

## Worker Process

### Responsibilities

1. Polls event log every 1 second for pending events
2. Validates each event against JSON schemas
3. Applies changes to markdown files in `vault/`
4. Syncs to SQLite database (`vault/crm.db`)
5. Commits and pushes to git
6. Updates event status to `applied` or `failed`

### Validation

- **Schema Validation**: Frontmatter against JSON Schema
- **Business Rules**: ID prefixes, no duplicates, linked entities exist
- **Referential Integrity**: File paths valid, target files exist

## SQLite Database

### Tables

Worker maintains 9 normalized tables:
- `accounts`, `contacts`, `opportunities`, `leads`
- `activities`, `tasks`, `quotes`, `products`, `campaigns`

### Direct Queries

```bash
sqlite3 vault/crm.db

# Pipeline analysis
SELECT stage, COUNT(*), SUM(amount_acv), AVG(probability)
FROM opportunities
WHERE stage != 'closed_lost'
GROUP BY stage;

# Contacts with accounts
SELECT c.name, c.email, a.name as account_name
FROM contacts c
LEFT JOIN accounts a ON c.account_id = a.id;

# Overdue tasks
SELECT name, due_date, priority
FROM tasks
WHERE due_date < date('now') AND status != 'completed'
ORDER BY priority DESC;
```

## Webhooks

### Register Webhook

```bash
curl -X POST http://localhost:3000/api/webhooks \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://your-service.com/webhook",
    "events": ["create.*", "update.*"],
    "secret": "your-webhook-secret"
  }'
```

### Event Patterns

- `*` - All events
- `create.*` - All creates
- `update.*` - All updates
- `create.Account` - Specific entity type

### Webhook Payload

```json
{
  "event_id": "evt_01hqm8x1...",
  "event_type": "create.Account",
  "timestamp": "2025-01-15T12:45:00.000Z",
  "entity_type": "Account",
  "entity_id": "acc_01hqm8w9...",
  "data": {
    "id": "acc_01hqm8w9...",
    "name": "Acme Corporation",
    "lifecycle_stage": "customer"
  }
}
```

### Security

Webhooks include `X-Webhook-Signature` header with HMAC-SHA256 signature for verification.

### Management

```bash
# List webhooks
curl http://localhost:3000/api/webhooks

# Get webhook details
curl http://localhost:3000/api/webhooks/whk_01hqm7x2...

# Test webhook
curl -X POST http://localhost:3000/api/webhooks/whk_01hqm7x2.../test

# View delivery history
curl http://localhost:3000/api/webhooks/whk_01hqm7x2.../deliveries

# Update webhook
curl -X PUT http://localhost:3000/api/webhooks/whk_01hqm7x2... \
  -H "Content-Type: application/json" \
  -d '{"active": false}'

# Delete webhook
curl -X DELETE http://localhost:3000/api/webhooks/whk_01hqm7x2...
```

## Analytics API

### Pre-built Queries

**Pipeline Analytics**
```bash
curl http://localhost:3000/api/query/pipeline
curl http://localhost:3000/api/query/revenue-forecast?months=12
curl http://localhost:3000/api/query/closed-won-summary
```

**Account Analytics**
```bash
curl http://localhost:3000/api/query/accounts-by-stage
curl http://localhost:3000/api/query/top-accounts?limit=10
```

**Performance Metrics**
```bash
curl http://localhost:3000/api/query/win-rate
curl http://localhost:3000/api/query/sales-velocity
```

**Activities & Tasks**
```bash
curl http://localhost:3000/api/query/recent-activities?days=7
curl http://localhost:3000/api/query/contact-activity
curl http://localhost:3000/api/query/overdue-tasks
```

**Lead Analytics**
```bash
curl http://localhost:3000/api/query/lead-conversion
```

### Custom Queries

```bash
curl -X POST http://localhost:3000/api/query/custom \
  -H "Content-Type: application/json" \
  -d '{"sql": "SELECT COUNT(*) as total FROM accounts WHERE lifecycle_stage = '\''customer'\''"}'
```

**Security**: Only SELECT queries allowed. Multiple statements and destructive operations blocked.

## Configuration

### Environment Variables

```bash
# API server port (default: 3000)
PORT=3000

# Worker poll interval in ms (default: 1000)
POLL_INTERVAL=1000
```

### Usage

```bash
PORT=4000 npm run api
POLL_INTERVAL=5000 npm run worker
```

## Complete Workflow Example

### 1. Create an Account

```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "type": "create",
    "entity_type": "Account",
    "data": {"name": "DataFlow Systems", "lifecycle_stage": "prospect"}
  }'
```

**Response:**
```json
{"event_id": "evt_01k7...", "status": "queued"}
```

### 2. Worker Processes Event

After ~1-2 seconds:
```
Processing 1 pending event(s)...
Event evt_01k7...: create Account
  Created: accounts/dataflow-systems.md
✓ Applied
```

### 3. Verify Results

**Check event status:**
```bash
curl http://localhost:3000/api/events/evt_01k7...
# {"status": "applied", ...}
```

**Verify markdown file:**
```bash
cat vault/accounts/dataflow-systems.md
```

**Verify SQLite:**
```bash
sqlite3 vault/crm.db "SELECT * FROM accounts WHERE name = 'DataFlow Systems'"
```

**Check git commit:**
```bash
cd vault && git log --oneline -1
# abc1234 Apply event evt_01k7...: create Account DataFlow Systems
```

## Deployment

### Docker Compose

```yaml
services:
  api:
    build: .
    ports:
      - "3000:3000"
    volumes:
      - ./vault:/app/vault
    environment:
      - PORT=3000

  worker:
    build: .
    command: npm run worker
    volumes:
      - ./vault:/app/vault
    environment:
      - POLL_INTERVAL=1000
    depends_on:
      - api
```

```bash
docker-compose up -d
```

## Error Handling

### Validation Errors

API returns 400 with error details:
```json
{"error": "Validation failed", "errors": ["name is required"]}
```

### Event Processing Failures

Worker marks event as `failed` in log with error details.

### Git Errors

- Event still applied to files
- Warning logged
- Status set to `applied`

## Testing

```bash
# Run all tests
npm test

# Integration tests
npm run test:integration

# Unit tests
npm run test:unit
```

## Troubleshooting

**API Returns 404**
- Check API is running: `curl http://localhost:3000/health`
- Check logs for errors

**Events Not Processing**
- Verify worker is running
- Check `vault/_logs/events-*.md` for pending events
- Review worker logs

**Validation Errors**
- Use `/api/validate` endpoint before creating events
- Check JSON schemas in `vault/_schemas/`
- Verify required fields present

**Git Errors**
- Ensure vault is git repo: `cd vault && git status`
- Configure remote: `git remote add origin <url>`

## Related Documentation

- [DESIGN-rest-api-event-log.md](./DESIGN-rest-api-event-log.md) - Architecture deep dive
- [DESIGN-sqlite-sync.md](./DESIGN-sqlite-sync.md) - Database sync design
- [API-QUICKSTART.md](./API-QUICKSTART.md) - Detailed API guide
- [API-WEBHOOKS.md](./API-WEBHOOKS.md) - Webhook documentation
- [API-ANALYTICS.md](./API-ANALYTICS.md) - Analytics API reference

---

**Status**: Fully implemented and production-ready
