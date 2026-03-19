# Implementation Plan: Object Chat (Option A)

## Overview

Implement chat/messaging functionality for CRM entities (accounts, contacts, opportunities, etc.) using **Option A: Same File with Activity Section**.

Messages will be:
- **Stored** in event log as source of truth
- **Projected** to entity markdown files in `## Activity` section
- **Queryable** via SQLite messages table
- **Real-time** via WebSocket broadcasting
- **Accessible** via REST API

## Goals

1. Allow users to add messages/notes to any CRM entity
2. Display activity chronologically in entity markdown files
3. View in Obsidian with full context
4. Support real-time updates in web UI
5. Maintain event-sourced architecture

## Architecture

```
User → REST API → Event Log (message event)
                       ↓
                  Worker Process
                       ↓
              ┌────────┴────────┐
              ↓                 ↓
         Markdown File      SQLite DB
         (## Activity)      (messages table)
              ↓
            Git Commit

         WebSocket ← Broadcast new message
```

## Schema Design

### 1. Event Schema

**Event Type:** `message`

```typescript
// src/types.ts
export interface MessageEvent {
  id: string;              // msg_01... (ULID)
  type: 'message';
  entityType: string;      // 'account', 'contact', 'opportunity', etc.
  entityId: string;        // acc_01..., con_01..., etc.
  author: string;          // User ID or name
  timestamp: string;       // ISO 8601
  content: string;         // Message text (markdown supported)
  threadId?: string;       // For future threading support
  metadata?: {
    channel?: string;      // Optional channel/context
    mentions?: string[];   // @mentions
    edited?: boolean;
    editedAt?: string;
  };
  status: 'pending' | 'applied' | 'failed';
  appliedAt?: string;
  error?: string;
}
```

### 2. SQLite Schema

```sql
-- Add to src/lib/database.ts:createTables()

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  author TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  content TEXT NOT NULL,
  thread_id TEXT,
  channel TEXT,
  metadata TEXT,  -- JSON blob
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_messages_entity
  ON messages(entity_type, entity_id, timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_messages_author
  ON messages(author, timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_messages_thread
  ON messages(thread_id)
  WHERE thread_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_messages_timestamp
  ON messages(timestamp DESC);
```

### 3. Markdown Template

**Entity file structure:**

```markdown
---
id: acc_01hmexz5kz2q9w3n0y7g8r6ktb
type: account
name: Acme Corp
---

# Acme Corp

## Overview
Enterprise customer since 2023...

## Activity

<!-- messages:start -->
<!-- This section is auto-generated. Do not edit manually. -->

**[2025-10-24 3:45 PM] Steven Sness**
Had a great call today about ESM3 integration. They're ready to move forward.

**[2025-10-23 2:30 PM] Sarah Johnson**
Sent proposal for Q4 2025. Waiting for feedback.

<!-- messages:end -->

## Notes
Internal notes and observations...
```

**Message format:**
```markdown
**[YYYY-MM-DD h:mm A] Author Name**
Message content goes here. Can be multiple lines.
Supports **markdown** formatting.
```

## Implementation Tasks

### Phase 1: Backend Foundation

#### Task 1.1: Add Message Event Type
**File:** `src/types.ts`

```typescript
export type EventType =
  | 'create'
  | 'update'
  | 'delete'
  | 'batch'
  | 'message';  // NEW

export interface MessageEvent {
  // ... (as defined above)
}

export type CRMEvent =
  | CreateEvent
  | UpdateEvent
  | DeleteEvent
  | BatchEvent
  | MessageEvent;  // NEW
```

#### Task 1.2: Add ID Generation for Messages
**File:** `src/index.ts`

```typescript
export function idFor(kind: string): string {
  const ulid = ulidx();
  const prefixes = {
    account: 'acc',
    contact: 'con',
    // ... existing prefixes ...
    message: 'msg',  // NEW
  };
  const prefix = prefixes[kind] || 'unk';
  return `${prefix}_${ulid}`;
}
```

#### Task 1.3: Create Messages Table
**File:** `src/lib/database.ts`

Add to `createTables()` method:
```typescript
db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    author TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    content TEXT NOT NULL,
    thread_id TEXT,
    channel TEXT,
    metadata TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_messages_entity
    ON messages(entity_type, entity_id, timestamp DESC);

  CREATE INDEX IF NOT EXISTS idx_messages_author
    ON messages(author, timestamp DESC);

  CREATE INDEX IF NOT EXISTS idx_messages_thread
    ON messages(thread_id)
    WHERE thread_id IS NOT NULL;

  CREATE INDEX IF NOT EXISTS idx_messages_timestamp
    ON messages(timestamp DESC);
`);
```

#### Task 1.4: Add Message Query Methods
**File:** `src/lib/database.ts`

```typescript
export class CRMDatabase {
  // ... existing methods ...

  /**
   * Get all messages for an entity
   */
  getMessages(entityType: string, entityId: string, limit = 100, offset = 0) {
    return this.db.prepare(`
      SELECT * FROM messages
      WHERE entity_type = ? AND entity_id = ?
      ORDER BY timestamp DESC
      LIMIT ? OFFSET ?
    `).all(entityType, entityId, limit, offset);
  }

  /**
   * Get recent messages across all entities
   */
  getRecentMessages(limit = 50) {
    return this.db.prepare(`
      SELECT m.*,
        CASE entity_type
          WHEN 'account' THEN a.name
          WHEN 'contact' THEN c.name
          WHEN 'opportunity' THEN o.name
          -- Add other entity types as needed
        END as entity_name
      FROM messages m
      LEFT JOIN accounts a ON m.entity_type = 'account' AND m.entity_id = a.id
      LEFT JOIN contacts c ON m.entity_type = 'contact' AND m.entity_id = c.id
      LEFT JOIN opportunities o ON m.entity_type = 'opportunity' AND m.entity_id = o.id
      ORDER BY timestamp DESC
      LIMIT ?
    `).all(limit);
  }

  /**
   * Get message count for entity
   */
  getMessageCount(entityType: string, entityId: string): number {
    const result = this.db.prepare(`
      SELECT COUNT(*) as count FROM messages
      WHERE entity_type = ? AND entity_id = ?
    `).get(entityType, entityId) as { count: number };
    return result.count;
  }

  /**
   * Insert message (called by applyEvent)
   */
  private insertMessage(event: MessageEvent) {
    this.db.prepare(`
      INSERT INTO messages (
        id, entity_type, entity_id, author, timestamp,
        content, thread_id, channel, metadata
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      event.id,
      event.entityType,
      event.entityId,
      event.author,
      event.timestamp,
      event.content,
      event.threadId || null,
      event.metadata?.channel || null,
      event.metadata ? JSON.stringify(event.metadata) : null
    );
  }
}
```

### Phase 2: Worker Message Handling

#### Task 2.1: Handle Message Events in Worker
**File:** `src/worker.ts`

```typescript
async function processEvent(event: CRMEvent, db: CRMDatabase) {
  if (event.type === 'message') {
    await handleMessageEvent(event as MessageEvent, db);
    return;
  }

  // ... existing event handling ...
}

async function handleMessageEvent(event: MessageEvent, db: CRMDatabase) {
  try {
    // 1. Insert into SQLite
    db.insertMessage(event);

    // 2. Append to entity markdown file
    const entityPath = getEntityPath(event.entityType, event.entityId);

    if (!fs.existsSync(entityPath)) {
      throw new Error(`Entity file not found: ${entityPath}`);
    }

    await appendMessageToEntity(entityPath, event);

    // 3. Commit to git
    const entityName = await getEntityName(entityPath);
    await gitCommit(
      `Add message to ${event.entityType}: ${entityName}`,
      [entityPath]
    );

    // 4. Mark event as applied
    await eventLog.markEventApplied(event.id);

    // 5. Broadcast via WebSocket
    broadcastMessage(event);

    console.log(`✓ Applied message event ${event.id}`);
  } catch (error) {
    console.error(`✗ Failed to apply message event ${event.id}:`, error);
    await eventLog.markEventFailed(event.id, error.message);
  }
}
```

#### Task 2.2: Implement Markdown Append Logic
**File:** `src/lib/markdown-utils.ts` (new file)

```typescript
import fs from 'fs';
import matter from 'gray-matter';
import { MessageEvent } from '../types.js';

const ACTIVITY_START = '<!-- messages:start -->';
const ACTIVITY_END = '<!-- messages:end -->';
const ACTIVITY_HEADER = '## Activity\n\n';
const ACTIVITY_NOTE = '<!-- This section is auto-generated. Do not edit manually. -->\n\n';

/**
 * Format a message event as markdown
 */
export function formatMessage(event: MessageEvent): string {
  const date = new Date(event.timestamp);
  const dateStr = date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  const timeStr = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });

  return `**[${dateStr} ${timeStr}] ${event.author}**  \n${event.content}\n`;
}

/**
 * Append a message to an entity file's Activity section
 */
export async function appendMessageToEntity(
  entityPath: string,
  event: MessageEvent
): Promise<void> {
  const content = fs.readFileSync(entityPath, 'utf-8');
  const { data: frontmatter, content: body } = matter(content);

  let newBody: string;

  if (body.includes(ACTIVITY_START)) {
    // Activity section exists - append to it
    const startIdx = body.indexOf(ACTIVITY_START);
    const endIdx = body.indexOf(ACTIVITY_END, startIdx);

    if (endIdx === -1) {
      throw new Error('Found messages:start but not messages:end');
    }

    const beforeSection = body.substring(0, endIdx);
    const afterSection = body.substring(endIdx);

    const messageText = formatMessage(event);
    newBody = beforeSection + messageText + '\n' + afterSection;
  } else {
    // No Activity section - create it
    const messageText = formatMessage(event);
    const activitySection =
      '\n\n' +
      ACTIVITY_HEADER +
      ACTIVITY_START + '\n' +
      ACTIVITY_NOTE +
      messageText + '\n' +
      ACTIVITY_END + '\n';

    newBody = body.trimEnd() + activitySection;
  }

  // Write back to file
  const newContent = matter.stringify(newBody, frontmatter);
  fs.writeFileSync(entityPath, newContent, 'utf-8');
}

/**
 * Get entity name from markdown file
 */
export async function getEntityName(entityPath: string): Promise<string> {
  const content = fs.readFileSync(entityPath, 'utf-8');
  const { data } = matter(content);
  return data.name || data.title || 'Unknown';
}

/**
 * Extract all messages from an entity file
 */
export function extractMessages(entityPath: string): string[] {
  const content = fs.readFileSync(entityPath, 'utf-8');
  const { content: body } = matter(content);

  if (!body.includes(ACTIVITY_START)) {
    return [];
  }

  const startIdx = body.indexOf(ACTIVITY_START);
  const endIdx = body.indexOf(ACTIVITY_END, startIdx);

  if (endIdx === -1) {
    return [];
  }

  const activityContent = body.substring(
    startIdx + ACTIVITY_START.length,
    endIdx
  ).trim();

  // Split by message delimiter (lines starting with **)
  const messages = activityContent
    .split(/\n(?=\*\*\[)/)
    .filter(m => m.trim().length > 0);

  return messages;
}
```

#### Task 2.3: Update Database ApplyEvent
**File:** `src/lib/database.ts`

```typescript
export class CRMDatabase {
  applyEvent(event: CRMEvent): void {
    if (event.type === 'message') {
      this.insertMessage(event as MessageEvent);
      return;
    }

    // ... existing event handling ...
  }
}
```

### Phase 3: REST API Endpoints

#### Task 3.1: Add Message Endpoints
**File:** `src/api.ts`

```typescript
// POST /api/messages - Create new message
app.post('/api/messages', async (req, res) => {
  try {
    const { entityType, entityId, content, author, channel } = req.body;

    // Validate required fields
    if (!entityType || !entityId || !content || !author) {
      return res.status(400).json({
        error: 'Missing required fields: entityType, entityId, content, author'
      });
    }

    // Validate entity exists
    const entityPath = getEntityPath(entityType, entityId);
    if (!fs.existsSync(entityPath)) {
      return res.status(404).json({ error: 'Entity not found' });
    }

    // Create message event
    const event: MessageEvent = {
      id: idFor('message'),
      type: 'message',
      entityType,
      entityId,
      author,
      timestamp: new Date().toISOString(),
      content,
      threadId: req.body.threadId,
      metadata: {
        channel,
        mentions: req.body.mentions,
      },
      status: 'pending',
    };

    // Write to event log
    await eventLog.createEvent(event);

    res.json({
      success: true,
      messageId: event.id,
      event
    });
  } catch (error) {
    console.error('Error creating message:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/messages?entityType=account&entityId=acc_01...
app.get('/api/messages', (req, res) => {
  try {
    const { entityType, entityId, limit = 100, offset = 0 } = req.query;

    if (!entityType || !entityId) {
      return res.status(400).json({
        error: 'Missing required query params: entityType, entityId'
      });
    }

    const messages = db.getMessages(
      entityType as string,
      entityId as string,
      Number(limit),
      Number(offset)
    );

    const count = db.getMessageCount(
      entityType as string,
      entityId as string
    );

    res.json({
      messages,
      total: count,
      limit: Number(limit),
      offset: Number(offset)
    });
  } catch (error) {
    console.error('Error fetching messages:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/messages/recent - Get recent messages across all entities
app.get('/api/messages/recent', (req, res) => {
  try {
    const { limit = 50 } = req.query;
    const messages = db.getRecentMessages(Number(limit));

    res.json({ messages });
  } catch (error) {
    console.error('Error fetching recent messages:', error);
    res.status(500).json({ error: error.message });
  }
});
```

### Phase 4: WebSocket Real-Time Updates

#### Task 4.1: Add Message Broadcasting
**File:** `src/api.ts`

```typescript
import { WebSocketServer, WebSocket } from 'ws';

// Extend WebSocket type to track subscriptions
interface ExtendedWebSocket extends WebSocket {
  subscriptions?: Set<string>; // Set of entity IDs
}

// ... existing WebSocket setup ...

const wss = new WebSocketServer({ server });

wss.on('connection', (ws: ExtendedWebSocket) => {
  ws.subscriptions = new Set();

  ws.on('message', (data) => {
    try {
      const msg = JSON.parse(data.toString());

      if (msg.type === 'subscribe') {
        // Subscribe to entity updates
        const entityKey = `${msg.entityType}:${msg.entityId}`;
        ws.subscriptions.add(entityKey);
        ws.send(JSON.stringify({
          type: 'subscribed',
          entityType: msg.entityType,
          entityId: msg.entityId
        }));
      } else if (msg.type === 'unsubscribe') {
        const entityKey = `${msg.entityType}:${msg.entityId}`;
        ws.subscriptions.delete(entityKey);
        ws.send(JSON.stringify({
          type: 'unsubscribed',
          entityType: msg.entityType,
          entityId: msg.entityId
        }));
      }
    } catch (error) {
      console.error('WebSocket message error:', error);
    }
  });

  ws.on('close', () => {
    ws.subscriptions?.clear();
  });
});

/**
 * Broadcast message to subscribed clients
 */
export function broadcastMessage(event: MessageEvent) {
  const entityKey = `${event.entityType}:${event.entityId}`;

  wss.clients.forEach((client: ExtendedWebSocket) => {
    if (
      client.readyState === WebSocket.OPEN &&
      client.subscriptions?.has(entityKey)
    ) {
      client.send(JSON.stringify({
        type: 'new_message',
        message: event
      }));
    }
  });
}
```

### Phase 5: Frontend Component

#### Task 5.1: Create EntityMessages Component
**File:** `comms-app/src/components/EntityMessages.tsx` (new)

```typescript
import React, { useState, useEffect, useRef } from 'react';

interface Message {
  id: string;
  author: string;
  timestamp: string;
  content: string;
}

interface EntityMessagesProps {
  entityType: string;
  entityId: string;
  entityName: string;
  currentUser: string;
}

export function EntityMessages({
  entityType,
  entityId,
  entityName,
  currentUser
}: EntityMessagesProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const wsRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch initial messages
  useEffect(() => {
    fetchMessages();
  }, [entityType, entityId]);

  // Setup WebSocket
  useEffect(() => {
    const ws = new WebSocket('ws://localhost:9500');

    ws.onopen = () => {
      ws.send(JSON.stringify({
        type: 'subscribe',
        entityType,
        entityId
      }));
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'new_message') {
        setMessages(prev => [data.message, ...prev]);
        scrollToBottom();
      }
    };

    wsRef.current = ws;

    return () => {
      ws.send(JSON.stringify({
        type: 'unsubscribe',
        entityType,
        entityId
      }));
      ws.close();
    };
  }, [entityType, entityId]);

  const fetchMessages = async () => {
    try {
      const response = await fetch(
        `http://localhost:9500/api/messages?entityType=${entityType}&entityId=${entityId}`
      );
      const data = await response.json();
      setMessages(data.messages.reverse()); // Oldest first
      setLoading(false);
      setTimeout(scrollToBottom, 100);
    } catch (error) {
      console.error('Error fetching messages:', error);
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    try {
      await fetch('http://localhost:9500/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entityType,
          entityId,
          author: currentUser,
          content: newMessage.trim()
        })
      });

      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (loading) {
    return <div className="p-4">Loading messages...</div>;
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold">{entityName}</h2>
        <p className="text-sm text-gray-500">
          {entityType.charAt(0).toUpperCase() + entityType.slice(1)}
        </p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map(msg => (
          <div key={msg.id} className="flex flex-col">
            <div className="flex items-baseline gap-2">
              <span className="font-semibold text-sm">{msg.author}</span>
              <span className="text-xs text-gray-500">
                {new Date(msg.timestamp).toLocaleString()}
              </span>
            </div>
            <div className="mt-1 text-sm whitespace-pre-wrap">
              {msg.content}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t">
        <div className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder={`Message ${entityName}...`}
            className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
          />
          <button
            onClick={sendMessage}
            disabled={!newMessage.trim()}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
```

### Phase 6: Testing

#### Task 6.1: Unit Tests
**File:** `tests/unit/messages.test.ts` (new)

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { formatMessage, appendMessageToEntity } from '../../src/lib/markdown-utils';
import { MessageEvent } from '../../src/types';
import fs from 'fs';
import path from 'path';

describe('Message Formatting', () => {
  it('should format message correctly', () => {
    const event: MessageEvent = {
      id: 'msg_01test',
      type: 'message',
      entityType: 'account',
      entityId: 'acc_01test',
      author: 'Test User',
      timestamp: '2025-10-24T15:45:00Z',
      content: 'Test message content',
      status: 'pending'
    };

    const formatted = formatMessage(event);
    expect(formatted).toContain('Test User');
    expect(formatted).toContain('Test message content');
    expect(formatted).toMatch(/\*\*\[.*\]\s+Test User\*\*/);
  });
});

describe('Message Appending', () => {
  const testFilePath = path.join(__dirname, '../fixtures/test-account.md');

  beforeEach(() => {
    const testContent = `---
id: acc_01test
type: account
name: Test Corp
---

# Test Corp

## Overview
Test account for testing.
`;
    fs.writeFileSync(testFilePath, testContent);
  });

  it('should create Activity section if not exists', async () => {
    const event: MessageEvent = {
      id: 'msg_01test',
      type: 'message',
      entityType: 'account',
      entityId: 'acc_01test',
      author: 'Test User',
      timestamp: '2025-10-24T15:45:00Z',
      content: 'First message',
      status: 'pending'
    };

    await appendMessageToEntity(testFilePath, event);

    const content = fs.readFileSync(testFilePath, 'utf-8');
    expect(content).toContain('## Activity');
    expect(content).toContain('<!-- messages:start -->');
    expect(content).toContain('First message');
    expect(content).toContain('<!-- messages:end -->');
  });

  it('should append to existing Activity section', async () => {
    // First message
    const event1: MessageEvent = {
      id: 'msg_01test1',
      type: 'message',
      entityType: 'account',
      entityId: 'acc_01test',
      author: 'User 1',
      timestamp: '2025-10-24T15:45:00Z',
      content: 'First message',
      status: 'pending'
    };

    await appendMessageToEntity(testFilePath, event1);

    // Second message
    const event2: MessageEvent = {
      id: 'msg_01test2',
      type: 'message',
      entityType: 'account',
      entityId: 'acc_01test',
      author: 'User 2',
      timestamp: '2025-10-24T16:00:00Z',
      content: 'Second message',
      status: 'pending'
    };

    await appendMessageToEntity(testFilePath, event2);

    const content = fs.readFileSync(testFilePath, 'utf-8');
    expect(content).toContain('First message');
    expect(content).toContain('Second message');
    expect(content.indexOf('First message')).toBeLessThan(
      content.indexOf('Second message')
    );
  });
});
```

#### Task 6.2: Integration Tests
**File:** `tests/integration/messages-api.test.ts` (new)

```typescript
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { spawn, ChildProcess } from 'child_process';

describe('Messages API Integration', () => {
  let apiProcess: ChildProcess;
  const API_URL = 'http://localhost:9500';

  beforeAll(async () => {
    // Start API server
    apiProcess = spawn('npm', ['run', 'api:dev'], {
      detached: true,
      stdio: 'ignore'
    });

    // Wait for server to start
    await new Promise(resolve => setTimeout(resolve, 2000));
  });

  afterAll(() => {
    if (apiProcess) {
      process.kill(-apiProcess.pid!);
    }
  });

  it('should create a message', async () => {
    const response = await request(API_URL)
      .post('/api/messages')
      .send({
        entityType: 'account',
        entityId: 'acc_01hmexz5kz2q9w3n0y7g8r6ktb',
        author: 'Test User',
        content: 'Integration test message'
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.messageId).toMatch(/^msg_/);
  });

  it('should retrieve messages for entity', async () => {
    const response = await request(API_URL)
      .get('/api/messages')
      .query({
        entityType: 'account',
        entityId: 'acc_01hmexz5kz2q9w3n0y7g8r6ktb'
      });

    expect(response.status).toBe(200);
    expect(response.body.messages).toBeInstanceOf(Array);
    expect(response.body.total).toBeGreaterThanOrEqual(0);
  });

  it('should return 404 for non-existent entity', async () => {
    const response = await request(API_URL)
      .post('/api/messages')
      .send({
        entityType: 'account',
        entityId: 'acc_nonexistent',
        author: 'Test User',
        content: 'Should fail'
      });

    expect(response.status).toBe(404);
  });
});
```

### Phase 7: Documentation

#### Task 7.1: Update CLAUDE.md
Add section about messaging:

```markdown
## Messaging / Activity Tracking

### Creating Messages
```bash
# Via API
curl -X POST http://localhost:9500/api/messages \
  -H "Content-Type: application/json" \
  -d '{
    "entityType": "account",
    "entityId": "acc_01...",
    "author": "Your Name",
    "content": "Message content"
  }'

# Messages are automatically appended to entity markdown files
# in the ## Activity section
```

### Viewing Messages
- **In Obsidian:** Open entity file, scroll to `## Activity` section
- **Via API:** `GET /api/messages?entityType=account&entityId=acc_01...`
- **In Web UI:** Use EntityMessages component

### Real-Time Updates
- WebSocket connection at `ws://localhost:9500`
- Subscribe to entity: `{"type": "subscribe", "entityType": "account", "entityId": "acc_01..."}`
- Receive updates: `{"type": "new_message", "message": {...}}`
```

#### Task 7.2: Create Usage Guide
**File:** `docs/GUIDE-messaging.md`

Document:
- How to send messages via API
- WebSocket subscription protocol
- Frontend component usage
- Message format in markdown
- Querying messages from SQLite

## Rollout Plan

### Step 1: Backend Setup (Day 1)
- [ ] Add MessageEvent type to types.ts
- [ ] Add message ID generation
- [ ] Create messages table in SQLite
- [ ] Add database query methods
- [ ] Write unit tests for database operations

### Step 2: Worker Implementation (Day 2)
- [ ] Create markdown-utils.ts with format/append functions
- [ ] Add message event handling to worker
- [ ] Test message appending to entity files
- [ ] Verify git commits working
- [ ] Write unit tests for markdown operations

### Step 3: REST API (Day 3)
- [ ] Add POST /api/messages endpoint
- [ ] Add GET /api/messages endpoint
- [ ] Add GET /api/messages/recent endpoint
- [ ] Test with curl/Postman
- [ ] Write integration tests

### Step 4: WebSocket Broadcasting (Day 4)
- [ ] Implement subscription mechanism
- [ ] Add broadcastMessage function
- [ ] Test with WebSocket client
- [ ] Verify real-time updates

### Step 5: Frontend Component (Day 5)
- [ ] Create EntityMessages component
- [ ] Add WebSocket connection
- [ ] Test real-time messaging
- [ ] Add to comms-app or create demo page

### Step 6: Testing & Polish (Day 6)
- [ ] Run full test suite
- [ ] Test with multiple concurrent users
- [ ] Check markdown file integrity
- [ ] Verify Obsidian rendering
- [ ] Update documentation

### Step 7: Production Deployment (Day 7)
- [ ] Run reseed to create fresh vault
- [ ] Test end-to-end workflow
- [ ] Deploy to production
- [ ] Monitor for issues

## Success Criteria

1. **Event Creation:** Messages successfully written to event log
2. **Worker Processing:** Messages appended to entity markdown files
3. **SQLite Sync:** Messages queryable via database
4. **Git Integration:** Changes committed automatically
5. **Real-Time Updates:** WebSocket broadcasts working
6. **Obsidian Rendering:** Activity section displays correctly
7. **API Performance:** < 100ms response time for message creation
8. **Concurrent Users:** Handles 10+ simultaneous connections

## Future Enhancements

- [ ] **Threading:** Reply to specific messages
- [ ] **Reactions:** Emoji reactions to messages
- [ ] **@Mentions:** Notify specific users
- [ ] **Editing:** Edit/delete messages (with event log trail)
- [ ] **Attachments:** File uploads linked to messages
- [ ] **Search:** Full-text search across all messages
- [ ] **Notifications:** Email/push notifications
- [ ] **Read Status:** Track which messages user has seen
- [ ] **Rich Text:** Markdown preview, code blocks
- [ ] **Message Types:** Differentiate notes, calls, emails, etc.

## Risks & Mitigations

### Risk: Large Files
**Problem:** Entity files could grow very large (> 1000 lines)
**Mitigation:**
- Monitor file sizes
- Add pagination in UI
- Consider companion files if > 500 messages

### Risk: Merge Conflicts
**Problem:** Multiple users adding messages simultaneously
**Mitigation:**
- Worker processes events sequentially
- Event log is append-only (no conflicts)
- Markdown regenerated from events if needed

### Risk: WebSocket Connection Drops
**Problem:** Users miss real-time updates
**Mitigation:**
- Implement reconnection logic
- Fetch missed messages on reconnect
- Show connection status in UI

### Risk: Message Order
**Problem:** Messages displayed out of order
**Mitigation:**
- Always sort by timestamp in queries
- Use ULID for message IDs (contains timestamp)
- Append to markdown in chronological order

## Open Questions

1. **Character limit per message?** (Suggest 5000 chars)
2. **Rate limiting?** (Suggest 10 messages/minute per user)
3. **Message retention?** (Keep all forever? Archive old ones?)
4. **Markdown in message content?** (Yes, but sanitize for XSS)
5. **Who can message what?** (All users can message all entities? Needs auth?)

## Resources

- Event log: `vault/_logs/*.md`
- Messages table: `vault/crm.db` (messages table)
- API: `http://localhost:9500/api/messages`
- WebSocket: `ws://localhost:9500`
- Component: `comms-app/src/components/EntityMessages.tsx`
