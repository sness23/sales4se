# Event Log Architecture (Magic Bus) - Implementation Plan

**Date:** 2025-11-01
**Status:** 📋 Planning
**Dependencies:** None (foundational)
**Estimate:** 12-16 hours

## Executive Summary

The **Magic Bus** is the foundational architecture of sales4 - a system built on **immutable append-only event logs** where text files are the Single Source of Truth. Every action in the system (object changes, chat messages, metrics, typing events) flows through event logs before materializing as entities in the vault.

This document plans the implementation of this event-driven, log-first architecture that makes sales4 a **perfected version of Salesforce** with complete audit trails, time-travel debugging, and AI-native data access.

## Philosophy: Why Event Logs?

### The Problem with Database-First Architecture

Traditional applications store **current state** in databases:

```
User sends message
  ↓
INSERT INTO messages (content, user_id, channel_id, timestamp)
  ↓
Message appears in chat
```

**Problems**:
- ❌ **Lost history**: No record of HOW state changed
- ❌ **No audit trail**: Can't answer "who changed what when"
- ❌ **No time-travel**: Can't see system state at any point in time
- ❌ **Hard to debug**: Can't replay events to reproduce bugs
- ❌ **Schema migrations**: Changing DB structure is painful
- ❌ **Not AI-friendly**: LLMs can't read binary DB files

### The Event Log Solution

Event-first architecture stores **all events** in immutable logs:

```
User sends message
  ↓
APPEND to vault/_logs/channels/general/2025-11-01.md:
  "2025-11-01T06:15:23.456Z - Alice: Hello world!"
  ↓
Read log → Update vault/text-channels/general.md
  ↓
Read log → Update crm.db (optional SQLite cache)
  ↓
Message appears in chat
```

**Benefits**:
- ✅ **Complete history**: Every event recorded forever
- ✅ **Full audit trail**: WHO did WHAT and WHEN
- ✅ **Time-travel**: Replay logs to any point in time
- ✅ **Easy debugging**: Reproduce any bug by replaying events
- ✅ **No migrations**: Just add new event types
- ✅ **AI-native**: LLMs can read text logs directly
- ✅ **Git-versioned**: Full history with rollback
- ✅ **Human-readable**: Open logs in any text editor

### Event Sourcing vs CRUD

| Traditional CRUD | Event Sourcing |
|-----------------|----------------|
| Store current state | Store all events |
| `UPDATE users SET name='Bob'` | `{"event": "user.name_changed", "from": "Robert", "to": "Bob"}` |
| Lost history | Complete history |
| Can't undo | Replay without change event |
| No audit trail | Full audit trail |
| Database schema | Event schema |

**Key Insight**: Events are **facts** that happened, they never change!

```
# Traditional: Mutable state
users.name = "Bob"  # Overwrites "Robert", history lost

# Event Sourcing: Immutable facts
Event 1: user.created(name="Robert")
Event 2: user.name_changed(from="Robert", to="Bob")
Event 3: user.name_changed(from="Bob", to="Robert")  # Changed back!

Current state = replay all events
History = read events log
```

## Core Concepts

### 1. Everything is an Event

**ALL actions** in sales4 are events:

```yaml
# Object lifecycle events
- channel.created
- channel.updated
- channel.deleted (soft delete)
- channel.archived

# Message events
- message.sent
- message.edited
- message.deleted
- message.reaction_added

# User events
- user.registered
- user.logged_in
- user.logged_out
- user.presence_changed (online/offline)

# Typing events
- user.typing_started
- user.typing_stopped
- user.keystroke (optional - for latency research)

# AI events
- ai.response_started
- ai.chunk_streamed
- ai.response_completed
- ai.error

# Metrics events
- latency.measured
- connection.established
- connection.dropped

# System events
- server.started
- server.stopped
- error.occurred
```

### 2. Immutable Append-Only Logs

**Rule**: Events are NEVER modified or deleted

```bash
# Correct: Append new event
echo '{"event": "message.sent", "content": "Hello"}' >> events.log

# WRONG: Never edit existing events
sed -i 's/Hello/Hi/' events.log  # NEVER DO THIS!

# To "delete" a message, append a deletion event
echo '{"event": "message.deleted", "id": "msg_123"}' >> events.log
```

**Why immutable?**
- Complete audit trail
- Can replay from any point
- Git-friendly (no merge conflicts on appends)
- Safe for concurrent writes (append-only)

### 3. Text Files as Single Source of Truth

**Architecture Decision**: Text files (not databases) are the authoritative source

```
Priority:
1. Event logs (.md, .jsonl) = Source of Truth
2. Vault entities (.md) = Materialized views
3. SQLite (crm.db) = Read-only cache (optional)
```

**Why text files?**
- Human-readable (open in any editor)
- Git-versioned (full history, rollback)
- AI-native (LLMs can read directly)
- Platform-independent (no vendor lock-in)
- Grep-able (search with standard tools)
- Composable (combine with Unix tools)

### 4. One Log File Per Object

**Granularity**: Logs are organized by entity, not globally

```
vault/
├── _logs/
│   ├── channels/
│   │   ├── general/
│   │   │   ├── 2025-11-01.md      # Daily message log for #general
│   │   │   ├── 2025-11-02.md
│   │   │   └── events.jsonl       # Lifecycle events for #general
│   │   ├── engineering/
│   │   │   ├── 2025-11-01.md
│   │   │   └── events.jsonl
│   │   └── random/
│   │       ├── 2025-11-01.md
│   │       └── events.jsonl
│   ├── direct-messages/
│   │   ├── dm-alice-codex/
│   │   │   ├── 2025-11-01.md
│   │   │   └── events.jsonl
│   │   └── dm-alice-bob/
│   │       ├── 2025-11-01.md
│   │       └── events.jsonl
│   ├── parties/
│   │   ├── roshan-rao/
│   │   │   ├── 2025-11-01.md      # Activity feed for Roshan
│   │   │   └── events.jsonl       # Changes to Party entity
│   │   └── evolutionaryscale/
│   │       ├── 2025-11-01.md
│   │       └── events.jsonl
│   └── system/
│       ├── 2025-11-01.md           # System-wide events
│       └── metrics.jsonl           # Latency metrics
└── changes.log                     # Master change log (all file writes)
```

**Benefits**:
- Logs stay small and manageable
- Easy to find relevant events
- Can process logs in parallel
- Natural archive strategy (old logs)

### 5. Multiple Log Formats

Different log formats for different purposes:

#### Format 1: JSONL (JSON Lines) - Machine-readable

**Use for**: High-volume events, metrics, structured data

```jsonl
{"timestamp":"2025-11-01T06:15:23.456Z","event":"message.sent","userId":"usr_abc","channelId":"tch_xyz","content":"Hello","latencyUs":1250}
{"timestamp":"2025-11-01T06:15:24.789Z","event":"message.sent","userId":"usr_def","channelId":"tch_xyz","content":"Hi!","latencyUs":1180}
```

**Pros**:
- Fast to parse
- Streaming-friendly
- Easy to query with `jq`
- One event per line

**Cons**:
- Not human-friendly
- No rich formatting

#### Format 2: Markdown with YAML - Human-readable

**Use for**: Chat messages, activity feeds, narrative logs

```markdown
---
date: 2025-11-01
channel: general
type: message-log
---
# #general - 2025-11-01

## 06:15:23 - Alice
Hello world!

**Metadata**: latency=1250μs, e2e=2340μs

## 06:15:24 - Bob
Hi Alice!

**Metadata**: latency=1180μs, e2e=2210μs

## 06:16:00 - Codex (AI)
How can I help you today?

**Metadata**: model=command-a-03-2025, tokens=12, latency=45000μs
```

**Pros**:
- Very human-readable
- Rich formatting (bold, links, code blocks)
- Natural for chat messages
- AI-friendly (LLMs can parse easily)

**Cons**:
- Slower to parse
- Harder to query programmatically

#### Format 3: Hybrid - YAML frontmatter + Markdown body

**Use for**: Events with structured metadata + narrative

```markdown
---
timestamp: 2025-11-01T06:15:23.456Z
event: channel.created
actor: usr_alice
channel_id: tch_xyz
channel_name: general
metadata:
  is_default: true
  member_count: 0
status: pending
---
# Channel Created: #general

Alice created the #general channel.

**Details**:
- Channel ID: `tch_xyz`
- Created at: 2025-11-01 06:15:23 UTC
- Default channel: Yes
```

**Pros**:
- Structured metadata (easy to query)
- Human-readable narrative (context)
- Best of both worlds

**Cons**:
- Slightly more complex to parse

### 6. Event Processing Flow

**The Magic Bus workflow**:

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. Event Occurs (user action, system event)                     │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│ 2. Append to Event Log (immutable, append-only)                 │
│    - JSONL for high-volume (metrics, keystrokes)                │
│    - Markdown for human-readable (messages, activities)         │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│ 3. Log Watcher Detects New Events                               │
│    - File system watch (fs.watch or chokidar)                   │
│    - Tail mode (read new lines continuously)                    │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│ 4. Event Processor Reads Event                                  │
│    - Parse JSONL or Markdown                                    │
│    - Validate event schema                                      │
│    - Extract metadata                                           │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│ 5. Update Projections (derived state)                           │
│    ├─ Vault entities (.md files) - Human view                   │
│    ├─ SQLite cache (crm.db) - Fast queries (optional)           │
│    └─ In-memory state - WebSocket broadcast                     │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────────────────┐
│ 6. Broadcast to Clients (if needed)                             │
│    - WebSocket message to connected clients                     │
│    - Update UI in real-time                                     │
└─────────────────────────────────────────────────────────────────┘
```

**Example: User sends message**

```typescript
// 1. Event occurs
const event = {
  timestamp: getTimestamp(),
  event: 'message.sent',
  userId: 'usr_alice',
  channelId: 'tch_general',
  content: 'Hello world!',
  latencyUs: 1250,
};

// 2. Append to log
appendToLog('vault/_logs/channels/general/2025-11-01.md', event);

// 3. Watcher detects change
logWatcher.on('change', (filePath) => {
  // 4. Processor reads event
  const newEvents = readNewEvents(filePath);

  for (const event of newEvents) {
    // 5. Update projections
    updateVaultEntity('text-channels/general.md', event);
    updateSQLiteCache('messages', event);

    // 6. Broadcast to clients
    broadcastToChannel(event.channelId, event);
  }
});
```

## Directory Structure

```
vault/
├── _logs/                          # All event logs (append-only)
│   ├── channels/                   # Channel-specific logs
│   │   ├── general/
│   │   │   ├── 2025-11-01.md      # Daily message log (Markdown)
│   │   │   ├── 2025-11-02.md
│   │   │   ├── events.jsonl       # Lifecycle events (JSONL)
│   │   │   └── metrics.jsonl      # Latency metrics (JSONL)
│   │   └── engineering/
│   │       └── ...
│   ├── direct-messages/            # DM logs
│   │   ├── dm-{uuid}/
│   │   │   ├── 2025-11-01.md
│   │   │   └── events.jsonl
│   │   └── ...
│   ├── parties/                    # Party activity feeds
│   │   ├── roshan-rao/
│   │   │   ├── 2025-11-01.md      # Activity feed
│   │   │   └── events.jsonl       # Entity changes
│   │   └── ...
│   ├── system/                     # System-wide logs
│   │   ├── 2025-11-01.md          # System events log
│   │   ├── errors.jsonl           # Error log
│   │   └── metrics.jsonl          # Global metrics
│   └── users/                      # User activity logs
│       ├── alice/
│       │   ├── 2025-11-01.md      # User activity feed
│       │   ├── sessions.jsonl     # Login/logout events
│       │   └── presence.jsonl     # Online/offline events
│       └── ...
│
├── changes.log                     # MASTER change log (all file writes)
│
├── text-channels/                  # Channel entities (materialized views)
│   ├── general.md
│   └── engineering.md
│
├── direct-messages/                # DM entities
│   └── dm-{uuid}.md
│
├── parties/                        # Party entities
│   ├── roshan-rao.md
│   └── evolutionaryscale.md
│
├── users/                          # User entities
│   ├── alice.md
│   └── bob.md
│
└── crm.db                          # SQLite cache (optional, derived)
```

## Event Schema Design

### Base Event Schema

All events share common fields:

```typescript
interface BaseEvent {
  // Required
  timestamp: string;           // ISO 8601 with microseconds
  event: string;               // Event type (e.g., "message.sent")

  // Optional common fields
  actor?: string;              // Who triggered event (user ID, system)
  object_id?: string;          // What object event relates to
  object_type?: string;        // Type of object (channel, user, party)

  // Event-specific data
  data?: Record<string, any>;  // Event payload

  // Metadata
  metadata?: {
    request_id?: string;       // For tracing
    client_id?: string;        // Which client
    latency_us?: number;       // Latency measurement
    [key: string]: any;
  };
}
```

### Event Type Examples

#### Message Events

```typescript
interface MessageSentEvent extends BaseEvent {
  event: 'message.sent';
  actor: string;               // User ID who sent message
  object_id: string;           // Channel ID
  object_type: 'text-channel' | 'direct-message';
  data: {
    message_id: string;
    content: string;
    reply_to?: string;         // Message ID if reply
    mentions?: string[];       // User IDs mentioned
  };
  metadata: {
    client_id: string;
    e2e_latency_us: number;
    server_processing_us: number;
    rtl_us: number;
  };
}
```

#### Channel Events

```typescript
interface ChannelCreatedEvent extends BaseEvent {
  event: 'channel.created';
  actor: string;               // User who created channel
  object_id: string;           // Channel ID
  object_type: 'text-channel';
  data: {
    channel_name: string;
    channel_slug: string;
    description?: string;
    is_default: boolean;
  };
}
```

#### Presence Events

```typescript
interface PresenceChangedEvent extends BaseEvent {
  event: 'user.presence_changed';
  actor: string;               // User ID
  object_id: string;           // User ID (same as actor)
  object_type: 'user';
  data: {
    from: 'online' | 'offline' | 'away';
    to: 'online' | 'offline' | 'away';
    last_seen?: string;        // ISO timestamp
  };
}
```

#### Typing Events

```typescript
interface TypingEvent extends BaseEvent {
  event: 'user.typing_started' | 'user.typing_stopped';
  actor: string;               // User ID
  object_id: string;           // Channel ID
  object_type: 'text-channel' | 'direct-message';
  data: {
    is_typing: boolean;
  };
}
```

#### Latency Metrics Events

```typescript
interface LatencyMeasuredEvent extends BaseEvent {
  event: 'latency.measured';
  object_id: string;           // Message or channel ID
  data: {
    measurement_type: 'e2e' | 'rtl' | 'server_processing' | 'ai_streaming';
    latency_us: number;
    sender_rtl_us?: number;
    receiver_rtl_us?: number;
    server_processing_us?: number;
  };
}
```

## Implementation Phases

### Phase 1: Core Event Log Infrastructure (4-6 hours)

**Goal**: Basic event logging and reading

**Tasks**:
1. Create `EventLogger` service
   - Append JSONL events to log files
   - Append Markdown events to daily logs
   - Rotate logs daily (create new file per day)
   - Handle concurrent writes safely

2. Create `EventReader` service
   - Read JSONL events (parse line by line)
   - Read Markdown events (parse frontmatter + body)
   - Tail mode (watch for new events)
   - Filter events by type, time range

3. Create event schemas
   - TypeScript interfaces for all event types
   - JSON Schema validation (optional)
   - Event type registry

**Deliverables**:
- `src/services/event-logger.ts`
- `src/services/event-reader.ts`
- `src/types/events.ts`
- Unit tests for logging and reading

**Test**:
```typescript
// Log an event
eventLogger.log({
  event: 'message.sent',
  actor: 'usr_alice',
  data: { content: 'Hello' },
});

// Read events
const events = eventReader.read('vault/_logs/channels/general/2025-11-01.md');
console.log(events);
```

### Phase 2: Master Change Log (2-3 hours)

**Goal**: Track ALL file writes to vault

**Tasks**:
1. Create `ChangeLogger` service
   - Append to `vault/changes.log` on every file write
   - Track file path, action (write/delete), timestamp
   - Simple JSONL format

2. Wrap file system operations
   - `vaultWrite(path, content)` → log to changes.log
   - `vaultDelete(path)` → log to changes.log
   - All vault operations go through wrapper

**Deliverables**:
- `src/services/change-logger.ts`
- Update all file write operations to use wrapper

**Test**:
```typescript
// Write entity (automatically logged)
vaultWrite('text-channels/general.md', entityContent);

// Check changes.log
const changes = fs.readFileSync('vault/changes.log', 'utf-8');
// Should contain: {"action":"write","filePath":"text-channels/general.md",...}
```

### Phase 3: Event Processing Pipeline (4-5 hours)

**Goal**: Watch logs and update projections

**Tasks**:
1. Create `EventWatcher` service
   - Watch log files with `fs.watch` or `chokidar`
   - Detect new events in real-time
   - Emit events to processors

2. Create `EventProcessor` service
   - Handle each event type
   - Update vault entities (markdown files)
   - Update SQLite cache (optional)
   - Broadcast to WebSocket clients

3. Integrate with existing WebSocket server
   - Events flow: Log → Processor → Broadcast
   - Replace direct DB writes with event logging

**Deliverables**:
- `src/services/event-watcher.ts`
- `src/services/event-processor.ts`
- Update WebSocket server to use event pipeline

**Test**:
```typescript
// Start watcher
eventWatcher.start();

// Append event to log (manually or via logger)
eventLogger.log({ event: 'message.sent', ... });

// Watcher detects → processor updates → WebSocket broadcasts
// Verify entity file updated and clients received message
```

### Phase 4: Migrate Existing Features (3-4 hours)

**Goal**: Convert current message flow to event-driven

**Tasks**:
1. Message sending flow
   - User sends message → append to message log
   - Processor reads → updates channel entity
   - Processor broadcasts to WebSocket clients

2. Channel creation flow
   - Create channel → log channel.created event
   - Processor reads → creates channel entity file

3. User presence flow
   - User connects → log user.connected event
   - User disconnects → log user.disconnected event

**Deliverables**:
- All existing features using event pipeline
- Remove direct file writes (use event logging)

**Test**:
- Send message via WebSocket → verify event logged → verify broadcast
- Create channel → verify event logged → verify entity created
- User connects/disconnects → verify presence logged

### Phase 5: Time-Travel and Replay (2-3 hours)

**Goal**: Rebuild state from logs (event sourcing)

**Tasks**:
1. Create `EventReplayer` service
   - Read all events from logs (oldest to newest)
   - Apply each event to rebuild state
   - Can replay up to specific timestamp

2. Create replay command
   - `npm run replay` or `node bin/run.js replay`
   - Clears derived state (entities, SQLite)
   - Replays logs to rebuild

**Deliverables**:
- `src/services/event-replayer.ts`
- Replay CLI command

**Test**:
```bash
# Delete all derived state
rm -rf vault/text-channels/*.md vault/crm.db

# Replay events to rebuild
node bin/run.js replay

# Verify all entities recreated correctly
```

## Code Examples

### EventLogger Service

```typescript
// src/services/event-logger.ts
import * as fs from 'fs/promises';
import * as path from 'path';
import { BaseEvent } from '../types/events';

export class EventLogger {
  constructor(private readonly vaultPath: string) {}

  /**
   * Log event to JSONL file
   */
  async logJSON(filePath: string, event: BaseEvent): Promise<void> {
    const fullPath = path.join(this.vaultPath, filePath);
    const line = JSON.stringify(event) + '\n';

    await this.ensureDirectory(path.dirname(fullPath));
    await fs.appendFile(fullPath, line, 'utf-8');
  }

  /**
   * Log event to Markdown file (daily log)
   */
  async logMarkdown(
    dirPath: string,
    event: BaseEvent & { content: string }
  ): Promise<void> {
    const date = new Date().toISOString().split('T')[0];  // YYYY-MM-DD
    const filePath = path.join(this.vaultPath, dirPath, `${date}.md`);

    const timestamp = new Date(event.timestamp).toISOString();
    const time = timestamp.split('T')[1].split('.')[0];  // HH:MM:SS

    const entry = `\n## ${time} - ${event.actor}\n${event.content}\n`;

    await this.ensureDirectory(path.dirname(filePath));

    // Create file with frontmatter if doesn't exist
    try {
      await fs.access(filePath);
    } catch {
      const frontmatter = `---\ndate: ${date}\ntype: event-log\n---\n# Event Log - ${date}\n`;
      await fs.writeFile(filePath, frontmatter, 'utf-8');
    }

    await fs.appendFile(filePath, entry, 'utf-8');
  }

  /**
   * Log to master changes.log
   */
  async logChange(action: 'write' | 'delete', filePath: string): Promise<void> {
    const event = {
      timestamp: new Date().toISOString(),
      action,
      filePath,
    };

    await this.logJSON('changes.log', event as any);
  }

  private async ensureDirectory(dirPath: string): Promise<void> {
    await fs.mkdir(dirPath, { recursive: true });
  }
}
```

### EventReader Service

```typescript
// src/services/event-reader.ts
import * as fs from 'fs/promises';
import * as path from 'path';
import { BaseEvent } from '../types/events';

export class EventReader {
  constructor(private readonly vaultPath: string) {}

  /**
   * Read all events from JSONL file
   */
  async readJSON(filePath: string): Promise<BaseEvent[]> {
    const fullPath = path.join(this.vaultPath, filePath);

    try {
      const content = await fs.readFile(fullPath, 'utf-8');
      const lines = content.trim().split('\n').filter(line => line.length > 0);
      return lines.map(line => JSON.parse(line));
    } catch (error) {
      if ((error as any).code === 'ENOENT') {
        return [];
      }
      throw error;
    }
  }

  /**
   * Read events from JSONL file starting from line number
   * Useful for tailing logs
   */
  async readJSONFrom(filePath: string, fromLine: number): Promise<BaseEvent[]> {
    const allEvents = await this.readJSON(filePath);
    return allEvents.slice(fromLine);
  }

  /**
   * Filter events by type
   */
  filterByType(events: BaseEvent[], eventType: string): BaseEvent[] {
    return events.filter(e => e.event === eventType);
  }

  /**
   * Filter events by time range
   */
  filterByTimeRange(
    events: BaseEvent[],
    startTime: string,
    endTime: string
  ): BaseEvent[] {
    return events.filter(e => e.timestamp >= startTime && e.timestamp <= endTime);
  }
}
```

### EventWatcher Service

```typescript
// src/services/event-watcher.ts
import * as fs from 'fs';
import * as path from 'path';
import { EventEmitter } from 'events';
import { BaseEvent } from '../types/events';
import { EventReader } from './event-reader';

export class EventWatcher extends EventEmitter {
  private watchers: Map<string, fs.FSWatcher> = new Map();
  private lastPositions: Map<string, number> = new Map();

  constructor(
    private readonly vaultPath: string,
    private readonly eventReader: EventReader
  ) {
    super();
  }

  /**
   * Watch a JSONL log file for new events
   */
  watchJSON(filePath: string): void {
    const fullPath = path.join(this.vaultPath, filePath);

    // Initialize position
    this.lastPositions.set(filePath, 0);

    // Create watcher
    const watcher = fs.watch(fullPath, async (eventType) => {
      if (eventType === 'change') {
        await this.processNewEvents(filePath);
      }
    });

    this.watchers.set(filePath, watcher);
  }

  /**
   * Process new events since last read
   */
  private async processNewEvents(filePath: string): Promise<void> {
    const lastPos = this.lastPositions.get(filePath) || 0;
    const events = await this.eventReader.readJSONFrom(filePath, lastPos);

    if (events.length > 0) {
      this.lastPositions.set(filePath, lastPos + events.length);

      for (const event of events) {
        this.emit('event', event);
      }
    }
  }

  /**
   * Stop all watchers
   */
  stopAll(): void {
    for (const watcher of this.watchers.values()) {
      watcher.close();
    }
    this.watchers.clear();
  }
}
```

### EventProcessor Service

```typescript
// src/services/event-processor.ts
import { BaseEvent } from '../types/events';
import { VaultWriter } from './vault-writer';
import { WebSocketServer } from '../server/websocket-server';

export class EventProcessor {
  constructor(
    private readonly vaultWriter: VaultWriter,
    private readonly wsServer: WebSocketServer
  ) {}

  /**
   * Process a single event
   */
  async process(event: BaseEvent): Promise<void> {
    console.log(`[EventProcessor] Processing: ${event.event}`);

    // Route to appropriate handler
    switch (event.event) {
      case 'message.sent':
        await this.handleMessageSent(event as any);
        break;
      case 'channel.created':
        await this.handleChannelCreated(event as any);
        break;
      case 'user.presence_changed':
        await this.handlePresenceChanged(event as any);
        break;
      // Add more handlers...
    }
  }

  private async handleMessageSent(event: MessageSentEvent): Promise<void> {
    // 1. Update channel entity (message count, last message time)
    await this.vaultWriter.updateChannel(event.object_id, {
      message_count: '+1',  // Increment
      last_message_at: event.timestamp,
    });

    // 2. Broadcast to WebSocket clients
    this.wsServer.broadcastToChannel(event.object_id, {
      type: 'message',
      data: event.data,
    });
  }

  private async handleChannelCreated(event: ChannelCreatedEvent): Promise<void> {
    // 1. Create channel entity file
    await this.vaultWriter.createChannel({
      id: event.object_id,
      name: event.data.channel_name,
      slug: event.data.channel_slug,
      description: event.data.description,
      created_at: event.timestamp,
      created_by: event.actor,
      is_default: event.data.is_default,
    });

    // 2. Broadcast to all clients (new channel available)
    this.wsServer.broadcastToAll({
      type: 'channel.created',
      data: event.data,
    });
  }

  private async handlePresenceChanged(event: PresenceChangedEvent): Promise<void> {
    // 1. Update user entity
    await this.vaultWriter.updateUser(event.actor, {
      status: event.data.to,
      last_seen: event.data.last_seen,
    });

    // 2. Broadcast presence update
    this.wsServer.broadcastToAll({
      type: 'presence',
      data: {
        userId: event.actor,
        status: event.data.to,
      },
    });
  }
}
```

## Benefits for sales4

### 1. Complete Audit Trail

**Every action** is recorded forever:

```bash
# Who created the #general channel?
grep 'channel.created' vault/_logs/system/2025-11-01.md

# What messages did Alice send today?
grep 'actor.*alice' vault/_logs/channels/general/2025-11-01.md

# When did Bob go offline?
grep 'user.presence_changed.*offline' vault/_logs/users/bob/presence.jsonl
```

### 2. Time-Travel Debugging

Reproduce any bug by replaying events:

```bash
# Replay events up to the time bug occurred
node bin/run.js replay --until "2025-11-01T06:15:23.456Z"

# System state is now exactly as it was when bug occurred
# Debug with full context
```

### 3. AI-Native Data Access

LLMs can read logs directly:

```
AI: Show me the conversation in #general today
→ Read vault/_logs/channels/general/2025-11-01.md
→ Parse Markdown
→ Return formatted conversation
```

### 4. Latency Research

All latency measurements logged for analysis:

```bash
# Extract all e2e latency measurements
jq -r 'select(.event=="latency.measured" and .data.measurement_type=="e2e") | .data.latency_us' \
  vault/_logs/system/metrics.jsonl \
  | stats  # Mean, median, p95, p99
```

### 5. Git-Versioned History

```bash
# Full history with rollback
git log vault/_logs/channels/general/2025-11-01.md

# See what messages were sent in last commit
git diff HEAD~1 vault/_logs/channels/general/2025-11-01.md

# Rollback to yesterday
git checkout HEAD~1 vault/_logs/
```

## Trade-offs and Considerations

### Pros

✅ **Complete history** - Never lose data
✅ **Full audit trail** - WHO did WHAT and WHEN
✅ **Time-travel** - Replay to any point in time
✅ **Easy debugging** - Reproduce bugs by replaying events
✅ **AI-native** - LLMs can read text logs
✅ **Git-versioned** - Full version control
✅ **Human-readable** - Open in any editor
✅ **No migrations** - Just add new event types
✅ **Concurrent-safe** - Append-only logs
✅ **Platform-independent** - No vendor lock-in

### Cons

❌ **Disk space** - Logs grow forever (mitigate: archive old logs)
❌ **Slower queries** - Not as fast as indexed DB (mitigate: SQLite cache)
❌ **No referential integrity** - Must validate manually
❌ **Log replay time** - Can be slow for large logs (mitigate: snapshots)
❌ **Concurrent writes** - Need file locking (mitigate: single writer process)

### Mitigations

**Disk space**: Archive old logs to S3/cold storage
**Slow queries**: Add SQLite cache for fast reads (derived from logs)
**Long replay**: Create periodic snapshots (state at point in time)
**Concurrency**: Single event writer process (all events queued)

## Success Criteria

✅ All events logged to immutable append-only files
✅ Master changes.log tracks all vault file writes
✅ Event watcher detects new events in real-time
✅ Event processor updates vault entities from logs
✅ WebSocket broadcasts use event pipeline
✅ Can replay logs to rebuild full state
✅ Human-readable logs (Markdown for messages)
✅ Machine-readable logs (JSONL for metrics)
✅ Complete latency measurements logged
✅ Git history shows all log changes

## Next Steps

1. ✅ Read this plan
2. 🔄 Implement Phase 1 (Core Infrastructure)
3. ⏳ Implement Phase 2 (Master Change Log)
4. ⏳ Implement Phase 3 (Event Processing Pipeline)
5. ⏳ Implement Phase 4 (Migrate Existing Features)
6. ⏳ Implement Phase 5 (Time-Travel and Replay)
7. ⏳ Test full event-driven workflow
8. ⏳ Document event schema and log formats

## Conclusion

The **Magic Bus** event log architecture is the foundation of sales4 - transforming it from a simple chat app into a **perfected version of Salesforce** with:

- Complete audit trails
- Time-travel debugging
- AI-native data access
- Immutable history
- Human-readable logs
- Git-versioned data

**Text files as Single Source of Truth** means anyone can open logs in a text editor and understand the system. LLMs can read logs directly. Git tracks every change. And we can replay events to any point in time.

This is the architecture that makes sales4 not just a chat app, but an **intelligence platform** built on an unshakeable foundation of immutable facts.
