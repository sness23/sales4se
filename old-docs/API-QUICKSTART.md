# API Quickstart Guide

## Overview

The FS-CRM REST API provides an event-sourced architecture for managing CRM data. All changes are logged to an immutable event log before being applied to the vault.

## Architecture

```
Client → REST API → Event Log (markdown) → Worker → Vault (markdown files) → Git
```

1. **REST API** (`src/api.ts`): Receives requests and writes events to log
2. **Event Log** (`vault/_logs/events-YYYY-MM-DD.md`): Immutable append-only log
3. **Worker** (`src/worker.ts`): Reads events, validates, and applies to vault
4. **Vault**: Markdown files with git version control

## Quick Start

### 1. Build the Project

```bash
npm run build
```

### 2. Start the API Server

```bash
# Development mode (with auto-reload)
npm run api:dev

# Production mode
npm run api
```

Server runs on `http://localhost:3000`

### 3. Start the Worker (in separate terminal)

```bash
# Development mode
npm run worker:dev

# Production mode
npm run worker
```

The worker polls the event log every 1 second and applies pending events.

## API Endpoints

### Health Check

```bash
curl http://localhost:3000/health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2025-10-12T19:50:00.123Z"
}
```

### Create Entity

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

Response:
```json
{
  "event_id": "evt_01k7djy3vnezx59arwm93xs613",
  "status": "queued",
  "timestamp": "2025-10-12T19:50:00.123Z",
  "warnings": []
}
```

### Update Entity

```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "type": "update",
    "entity_id": "acc_01k7djy3vnezx59arwm93xs613",
    "changes": {
      "lifecycle_stage": "customer"
    }
  }'
```

### Delete Entity

```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "type": "delete",
    "entity_id": "acc_01k7djy3vnezx59arwm93xs613"
  }'
```

### Bulk Operations

```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "type": "bulk",
    "operations": [
      {
        "type": "create",
        "entity_type": "Account",
        "data": {"name": "Company A", "lifecycle_stage": "prospect"}
      },
      {
        "type": "create",
        "entity_type": "Account",
        "data": {"name": "Company B", "lifecycle_stage": "prospect"}
      }
    ]
  }'
```

### List Events

```bash
# Get recent events (last 7 days, limit 50)
curl http://localhost:3000/api/events

# Filter by status
curl "http://localhost:3000/api/events?status=pending"
curl "http://localhost:3000/api/events?status=applied"
curl "http://localhost:3000/api/events?status=failed"

# Custom limit and days
curl "http://localhost:3000/api/events?limit=100&days=30"
```

### Get Event Details

```bash
curl http://localhost:3000/api/events/evt_01k7djy3vnezx59arwm93xs613
```

Response:
```json
{
  "id": "evt_01k7djy3vnezx59arwm93xs613",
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

### List Entities

```bash
# List all accounts
curl http://localhost:3000/api/entities/accounts

# List contacts
curl http://localhost:3000/api/entities/contacts

# With limit
curl "http://localhost:3000/api/entities/accounts?limit=50"
```

### Get Entity by ID

```bash
curl http://localhost:3000/api/entities/accounts/acc_01k7djy3vnezx59arwm93xs613
```

Response:
```json
{
  "id": "acc_01k7djy3vnezx59arwm93xs613",
  "type": "Account",
  "name": "Acme Corporation",
  "lifecycle_stage": "prospect",
  "created": "2025-10-12",
  "content": "# Acme Corporation\n\n..."
}
```

### Validate Without Committing

```bash
curl -X POST http://localhost:3000/api/validate \
  -H "Content-Type: application/json" \
  -d '{
    "type": "create",
    "entity_type": "Account",
    "data": {
      "name": "Test Corp"
    }
  }'
```

Response:
```json
{
  "valid": true,
  "errors": [],
  "warnings": []
}
```

## Event Log Format

Events are stored in `vault/_logs/events-YYYY-MM-DD.md`:

```markdown
# CRM Event Log - 2025-10-12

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

---
```

## Worker Process

The worker:
1. Polls `vault/_logs/events-*.md` every 1 second
2. Finds events with `status: pending`
3. Validates each event against JSON schemas
4. Applies changes to vault markdown files
5. Commits and pushes to git
6. Updates event status to `applied` or `failed`

**Worker output:**
```
✓ Worker started
✓ Polling interval: 1000ms
✓ Vault path: /home/user/sales/vault

Processing 1 pending event(s)...

Event evt_01k7...: create Account
  Created: accounts/acme-corp.md
✓ Applied
```

## Validation

All events are validated before being applied:

### Schema Validation
- Checks frontmatter against JSON Schema
- Ensures required fields are present
- Validates field types and formats

### Business Rules
- ID prefixes match entity type (`acc_`, `con_`, etc.)
- No duplicate IDs
- Linked entities exist
- File paths are valid

### Example Validation Error

```json
{
  "valid": false,
  "errors": [
    " must have required property 'name'",
    "/lifecycle_stage must be equal to one of the allowed values"
  ],
  "warnings": []
}
```

## Entity Types

Supported entity types:
- `Account` → `accounts/`
- `Contact` → `contacts/`
- `Opportunity` → `opportunities/`
- `Activity` → `activities/`
- `Lead` → `leads/`
- `Task` → `tasks/`
- `Quote` → `quotes/`
- `Product` → `products/`
- `Campaign` → `campaigns/`

## Complete Example Workflow

### 1. Start API and Worker

```bash
# Terminal 1
npm run api

# Terminal 2
npm run worker
```

### 2. Create an Account

```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "type": "create",
    "entity_type": "Account",
    "data": {
      "name": "DataFlow Systems",
      "lifecycle_stage": "prospect"
    }
  }'
```

Response:
```json
{
  "event_id": "evt_01k7djy3vnezx59arwm93xs613",
  "status": "queued",
  "timestamp": "2025-10-12T19:50:00.123Z"
}
```

### 3. Worker Processes Event

Worker output:
```
Processing 1 pending event(s)...

Event evt_01k7...: create Account
  Created: accounts/dataflow-systems.md
✓ Applied
```

### 4. Check Event Status

```bash
curl http://localhost:3000/api/events/evt_01k7djy3vnezx59arwm93xs613
```

Response shows `status: "applied"`

### 5. Verify File Created

```bash
cat vault/accounts/dataflow-systems.md
```

```markdown
---
id: acc_01k7djy3vnezx59arwm93xs613
type: Account
name: DataFlow Systems
lifecycle_stage: prospect
---
# DataFlow Systems

```

### 6. Verify Git Commit

```bash
cd vault
git log --oneline -1
```

```
abc1234 Apply event evt_01k7...: create Account DataFlow Systems
```

## Error Handling

### Event Validation Fails

Event status is set to `failed` with error details:

```markdown
## Event evt_01k7...

**Status:** failed

### Error

must have required property 'name'
```

### Worker Errors

- Worker logs errors to console
- Event status updated to `failed`
- Worker continues processing next event

### Git Errors

- If vault is not a git repo, warning is logged
- Event is still applied to file
- Status is set to `applied`

## Configuration

### Environment Variables

```bash
# API server port (default: 3000)
PORT=3000

# Worker poll interval in milliseconds (default: 1000)
POLL_INTERVAL=1000
```

### Usage

```bash
PORT=4000 npm run api
POLL_INTERVAL=5000 npm run worker
```

## Testing

### Run All Tests

```bash
npm test
```

### Test Event Log

```bash
npm run test:unit
```

## Production Deployment

### Docker Compose

```yaml
version: '3.8'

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

### Start Services

```bash
docker-compose up -d
```

## Troubleshooting

### API Returns 404

- Check that API server is running: `curl http://localhost:3000/health`
- Check logs for errors

### Events Not Being Processed

- Verify worker is running
- Check `vault/_logs/events-*.md` for pending events
- Check worker logs for errors

### Validation Errors

- Use `/api/validate` endpoint to test before creating event
- Check JSON schema files in `vault/_schemas/`
- Verify required fields are present

### Git Errors

- Ensure vault is a git repository: `cd vault && git status`
- Configure remote: `git remote add origin <url>`
- Check git credentials

## Next Steps

- Review [DESIGN-rest-api-event-log.md](./DESIGN-rest-api-event-log.md) for architecture details
- Explore event log files in `vault/_logs/`
- Customize validation rules in `src/lib/validation.ts`
- Add authentication/authorization
- Implement webhooks for real-time notifications

---

**Status:** Fully implemented and ready for testing
