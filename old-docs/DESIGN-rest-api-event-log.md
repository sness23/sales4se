# DESIGN: REST API with Event-Sourced Architecture

Building a REST interface with an immutable event log for all CRM changes.

---

## Architecture Overview

```
┌─────────────┐
│ REST Client │
└──────┬──────┘
       │ POST /api/events
       ▼
┌──────────────────┐
│   REST API       │──┐
│   (Express.js)   │  │ Append event
└──────────────────┘  │
                      ▼
              ┌───────────────┐
              │  Event Log    │ (immutable, append-only)
              │  _logs/*.md   │
              └───────┬───────┘
                      │
                      │ Read & Process
                      ▼
              ┌───────────────┐
              │ Worker Process│
              │  (Daemon)     │
              └───────┬───────┘
                      │
         ┌────────────┼────────────┐
         │            │            │
         ▼            ▼            ▼
    Validate    Apply Diff    Git Commit
                      │
                      ▼
              ┌───────────────┐
              │   Vault/*.md  │
              └───────────────┘
```

---

## Event Log Format

**Location:** `vault/_logs/events-YYYY-MM-DD.md`

**Format:** Markdown with embedded JSON and unified diff

```markdown
# CRM Event Log - 2025-10-12

## Event evt_01k7djy3vnezx59arwm93xs613

**Timestamp:** 2025-10-12T19:50:00.123Z
**Type:** create
**Entity:** Account
**File:** vault/accounts/acme-corp.md
**Status:** pending

### Diff

\`\`\`diff
+---
+id: acc_01k7djy3vnezx59arwm93xs613
+type: Account
+name: Acme Corp
+lifecycle_stage: prospect
+created: 2025-10-12
+---
+# Acme Corp
+
\`\`\`

### Validation

- ✓ Schema valid
- ✓ ID format correct
- ✓ File path available

---

## Event evt_01k7djy3x30cc81b6b46b20319

**Timestamp:** 2025-10-12T19:52:15.456Z
**Type:** update
**Entity:** Account
**File:** vault/accounts/acme-corp.md
**Status:** pending

### Diff

\`\`\`diff
 ---
 id: acc_01k7djy3vnezx59arwm93xs613
 type: Account
 name: Acme Corp
-lifecycle_stage: prospect
+lifecycle_stage: customer
 created: 2025-10-12
 ---
 # Acme Corp
\`\`\`

### Validation

- ✓ Schema valid
- ✓ File exists
- ✓ ID unchanged

---
```

### Why This Format?

1. **Human-readable**: Markdown can be opened in any editor or Obsidian
2. **Machine-parseable**: Structured with clear delimiters
3. **Git-friendly**: Text diffs work well in version control
4. **Auditable**: Full history of all operations
5. **Debuggable**: Can manually inspect and replay events

---

## Event Types

### 1. Create Entity

```json
{
  "type": "create",
  "entity_type": "Account",
  "data": {
    "name": "Acme Corp",
    "lifecycle_stage": "prospect",
    ...
  }
}
```

### 2. Update Entity

```json
{
  "type": "update",
  "entity_id": "acc_01k7...",
  "changes": {
    "lifecycle_stage": "customer"
  }
}
```

### 3. Delete Entity

```json
{
  "type": "delete",
  "entity_id": "acc_01k7..."
}
```

### 4. Bulk Operation

```json
{
  "type": "bulk",
  "operations": [
    {"type": "create", "entity_type": "Account", ...},
    {"type": "update", "entity_id": "acc_01k7...", ...}
  ]
}
```

---

## REST API Endpoints

### POST /api/events

Create a new event in the log.

**Request:**
```json
{
  "type": "create",
  "entity_type": "Account",
  "data": {
    "name": "Acme Corp",
    "lifecycle_stage": "prospect"
  }
}
```

**Response:**
```json
{
  "event_id": "evt_01k7djy3vnezx59arwm93xs613",
  "status": "queued",
  "timestamp": "2025-10-12T19:50:00.123Z"
}
```

### GET /api/events

List recent events.

**Query params:**
- `limit`: Number of events to return (default: 50)
- `status`: Filter by status (pending, applied, failed)
- `since`: ISO timestamp

**Response:**
```json
{
  "events": [
    {
      "event_id": "evt_01k7...",
      "type": "create",
      "entity_type": "Account",
      "status": "applied",
      "timestamp": "2025-10-12T19:50:00.123Z"
    }
  ]
}
```

### GET /api/events/:event_id

Get details of a specific event.

**Response:**
```json
{
  "event_id": "evt_01k7...",
  "type": "create",
  "entity_type": "Account",
  "status": "applied",
  "timestamp": "2025-10-12T19:50:00.123Z",
  "diff": "+---\n+id: acc_...",
  "validation_results": {...}
}
```

### GET /api/entities/:type

List entities of a given type.

**Response:**
```json
{
  "entities": [
    {
      "id": "acc_01k7...",
      "type": "Account",
      "name": "Acme Corp",
      "lifecycle_stage": "prospect"
    }
  ]
}
```

### GET /api/entities/:type/:id

Get a specific entity.

**Response:**
```json
{
  "id": "acc_01k7...",
  "type": "Account",
  "name": "Acme Corp",
  "lifecycle_stage": "prospect",
  "created": "2025-10-12"
}
```

### POST /api/validate

Validate an operation without committing it.

**Request:**
```json
{
  "type": "create",
  "entity_type": "Account",
  "data": {...}
}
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

## Worker Process

**File:** `src/worker.ts`

### Responsibilities

1. **Watch event log** for new events (file watching or polling)
2. **Parse events** from markdown format
3. **Validate** each event against schemas
4. **Apply changes** to vault markdown files
5. **Git commit & push** with event reference
6. **Update event status** in log (pending → applied/failed)

### Processing Flow

```typescript
while (true) {
  const pendingEvents = readPendingEvents()

  for (const event of pendingEvents) {
    // 1. Validate
    const validation = await validateEvent(event)
    if (!validation.valid) {
      markEventFailed(event.id, validation.errors)
      continue
    }

    // 2. Apply
    try {
      const filePath = applyEventToVault(event)

      // 3. Git commit
      gitCommit(filePath, `Apply event ${event.id}: ${event.type} ${event.entity_type}`)

      // 4. Mark as applied
      markEventApplied(event.id)
    } catch (error) {
      markEventFailed(event.id, error.message)
    }
  }

  sleep(1000) // Poll every second
}
```

### Event Status Lifecycle

```
pending → applied
        ↘ failed
```

---

## Validation Layer

**File:** `src/validation.ts`

### Validation Checks

1. **Schema Validation**
   - Frontmatter matches JSON Schema for entity type
   - Required fields present
   - Field types correct

2. **Business Rules**
   - IDs have correct prefix
   - Linked entities exist (for updates)
   - No duplicate IDs (for creates)
   - File path is valid and available

3. **Diff Validation**
   - Diff is well-formed
   - Target file exists (for updates)
   - No conflicts with pending changes

### Validation API

```typescript
interface ValidationResult {
  valid: boolean
  errors: string[]
  warnings: string[]
}

async function validateEvent(event: Event): Promise<ValidationResult> {
  const result = {
    valid: true,
    errors: [],
    warnings: []
  }

  // Schema validation
  const schemaResult = validateAgainstSchema(event.data, event.entity_type)
  if (!schemaResult.valid) {
    result.valid = false
    result.errors.push(...schemaResult.errors)
  }

  // Business rules
  if (event.type === 'create') {
    const exists = await entityExists(event.data.id)
    if (exists) {
      result.valid = false
      result.errors.push(`Entity ${event.data.id} already exists`)
    }
  }

  return result
}
```

---

## Diff Format

Using **unified diff format** (git diff style):

```diff
--- vault/accounts/acme-corp.md
+++ vault/accounts/acme-corp.md
@@ -1,7 +1,7 @@
 ---
 id: acc_01k7djy3vnezx59arwm93xs613
 type: Account
 name: Acme Corp
-lifecycle_stage: prospect
+lifecycle_stage: customer
 created: 2025-10-12
 ---
```

### Why Unified Diff?

- Standard format, widely understood
- Shows context around changes
- Can be applied with `patch` command
- Human-readable
- Git-compatible

---

## Implementation Stack

### REST API

- **Framework:** Express.js (TypeScript)
- **Port:** 3000 (configurable)
- **Auth:** API key (future: JWT)
- **CORS:** Enabled for web clients

### Event Log

- **Format:** Markdown with embedded diffs
- **Storage:** `vault/_logs/events-YYYY-MM-DD.md`
- **Rotation:** New file per day
- **Indexing:** In-memory cache of pending events

### Worker

- **Runtime:** Node.js background process
- **Watching:** File system watcher or polling
- **Concurrency:** Single-threaded (sequential processing)
- **Error handling:** Retry logic with exponential backoff

---

## Error Handling

### Event Validation Failures

- Mark event as `failed` in log
- Include error details in event entry
- Do not apply to vault
- Client can retry with corrected data

### Git Operation Failures

- Mark event as `failed` in log
- Leave file changes in place
- Operator can manually resolve
- Retry on next worker cycle

### Worker Crashes

- Events remain in `pending` state
- Worker resumes from last checkpoint
- Idempotent operations prevent duplicates

---

## Testing Strategy

### Unit Tests

- Event log parsing
- Diff generation and application
- Validation logic
- API request/response handlers

### Integration Tests

- Full API → Worker → Git flow
- Multiple concurrent events
- Error scenarios (invalid data, git conflicts)

### End-to-End Tests

- Create entity via API
- Verify file created in vault
- Verify git commit made
- Query entity via API

---

## Security Considerations

### API Authentication

- API key in header: `Authorization: Bearer <key>`
- Rate limiting: 100 req/min per key
- CORS whitelist for trusted origins

### Event Log Integrity

- Append-only (no deletions)
- Git tracks all changes to log
- Event IDs are ULIDs (collision-resistant)

### Vault Protection

- Worker is the only writer to vault
- API has read-only access to vault files
- Validation before any writes

---

## Performance Considerations

### Event Log Size

- Rotate daily (new file per day)
- Archive old logs after 30 days
- Index recent events in memory

### Worker Throughput

- Process events sequentially (no concurrency conflicts)
- Batch git commits (e.g., 10 events per commit)
- Async I/O for file operations

### API Response Time

- Write to log is fast (append operation)
- Return immediately with `queued` status
- Client polls `/api/events/:id` for completion

---

## Deployment

### Local Development

```bash
# Terminal 1: Start API server
npm run api

# Terminal 2: Start worker
npm run worker

# Terminal 3: Test with curl
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{"type":"create","entity_type":"Account","data":{"name":"Test"}}'
```

### Production (Docker Compose)

```yaml
services:
  api:
    build: .
    ports:
      - "3000:3000"
    volumes:
      - ./vault:/app/vault
    environment:
      - API_KEY=secret

  worker:
    build: .
    command: npm run worker
    volumes:
      - ./vault:/app/vault
    depends_on:
      - api
```

---

## Future Enhancements

### 1. Event Replay

Rebuild entire vault from event log:

```bash
fscrm replay --from 2025-01-01 --to 2025-12-31
```

### 2. Event Snapshots

Periodic snapshots to avoid replaying entire history:

```bash
fscrm snapshot create --date 2025-10-01
```

### 3. Conflict Resolution

Handle concurrent updates to same entity:

- Last-write-wins (simple)
- Merge strategies (complex)
- Manual resolution UI

### 4. Pub/Sub

Real-time notifications when events are applied:

- WebSocket connections
- Server-Sent Events (SSE)
- Webhook callbacks

### 5. Event Sourcing Queries

Query the event log directly:

```bash
# All events for entity
GET /api/entities/acc_01.../events

# Events by type
GET /api/events?type=update

# Events by date range
GET /api/events?from=2025-10-01&to=2025-10-31
```

---

## Example Usage

### Create an Account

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
  "event_id": "evt_01k7djy3vnezx59arwm93xs613",
  "status": "queued",
  "timestamp": "2025-10-12T19:50:00.123Z"
}
```

### Check Event Status

```bash
curl http://localhost:3000/api/events/evt_01k7djy3vnezx59arwm93xs613
```

**Response:**
```json
{
  "event_id": "evt_01k7djy3vnezx59arwm93xs613",
  "status": "applied",
  "applied_at": "2025-10-12T19:50:01.456Z"
}
```

### Update the Account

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

---

## Summary

**Event-Sourced Architecture Benefits:**

- ✅ Complete audit trail of all changes
- ✅ Immutable log (append-only)
- ✅ Human-readable and machine-parseable
- ✅ Validation before application
- ✅ Git integration for version control
- ✅ Asynchronous processing
- ✅ Easy debugging and replay

**Implementation:**

- REST API writes events to markdown log
- Worker reads log and applies changes
- Validation layer prevents invalid data
- Git tracks all changes to vault

---

**Status:** Design complete, ready for implementation
**Next:** Implement REST API server and event log writer
