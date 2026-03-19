# Contact App Implementation Plan

**Project:** The Ultimate "Contact Us" Experience
**Code Name:** Blue (for blue iMessage bubbles)
**Status:** Planning Phase
**Target Timeline:** 6 weeks
**Priority:** Ultra High - Competitive Differentiator

---

## Executive Summary

Transform the traditional "Contact Us" form into a mind-blowing real-time engagement platform where prospects feel instantly connected the moment they show interest. The core innovation is **instant blue iMessage delivery** when a visitor enters their phone number - delivered in 1-2 seconds before they even submit the form.

### The Vision

A contact experience where:
- Visitor types phone number → **instant blue bubble text arrives on their phone**
- Admin sees visitors in real-time dashboard
- Real-time chat via WebSocket
- Face-to-face video calls via WebRTC
- Admin can "pop into" visitor's browser with video

### Key Differentiator

While competitors wait hours/days to respond, we respond **before the form is even submitted**. This creates a "How is that even possible?!" moment that dramatically increases conversion.

---

## Architecture: Event-Sourced & Filesystem-Backed

**Critical Design Principle:** The Contact App follows the same event-sourced architecture as the rest of FS-CRM:

- **Event Log = Source of Truth** — All contact events written to `vault/_logs/events-YYYY-MM-DD.md`
- **Markdown Files = Human-Readable Projection** — Visitor sessions and chats stored as markdown in vault
- **SQLite = Queryable Projection** — Database synchronized by worker from event log
- **Git-Backed** — All markdown files version-controlled in vault

### Event Flow

```
Frontend → REST API → Event Log (append-only)
                           ↓
                      Worker Process
                           ↓
                    ┌──────┴──────┐
                    ↓             ↓
               Markdown        SQLite
                Files         Database
                    ↓
                   Git
```

## Current State Assessment

### What Exists ✅

| Component | Status | Location |
|-----------|--------|----------|
| Contact app skeleton | ✅ Exists | `contact-app/` |
| Port configuration | ✅ Port 9007 | `vite.config.ts` |
| WebSocket server | ✅ Running | `src/api.ts:2522` |
| REST API | ✅ Port 9500 | `src/api.ts` |
| Event log system | ✅ Working | `src/lib/event-log.ts` |
| Worker process | ✅ Working | `src/worker.ts` |
| SQLite database | ✅ Working | `vault/crm.db` |
| Channels DB | ✅ Working | `vault/_logs/channels.db` |

### New Entity Types & Vault Structure

**New Entity Types to Add:**

| Entity Type | Prefix | Directory | Description |
|-------------|--------|-----------|-------------|
| visitor-session | `vis_` | visitors/ | Contact page visitor sessions |
| contact-chat | `cht_` | contact-chats/ | Chat conversations and transcripts |
| imessage-log | `ims_` | imessages/ | iMessage delivery logs |

**Vault Directory Structure (additions):**

```
vault/
  visitors/                  # Visitor session markdown files
    vis_abc123.md           # Individual visitor session
  contact-chats/            # Chat transcript markdown files
    cht_xyz789.md           # Chat conversation
  imessages/                # iMessage log markdown files (optional, could be in visitors/)
    ims_def456.md           # iMessage delivery record
  _logs/
    events-YYYY-MM-DD.md    # Event log (includes contact events)
```

**Note:** Following FS-CRM conventions, these directories will be auto-created by `ensureVault()` and all records will have markdown files with YAML frontmatter.

### What's Missing ❌

| Component | Priority | Phase |
|-----------|----------|-------|
| Contact form UI | Critical | Phase 1 |
| New entity types in code | Critical | Phase 1 |
| Visitor session tracking (events) | Critical | Phase 1 |
| Admin dashboard | Critical | Phase 1 |
| Worker event handlers | Critical | Phase 1 |
| iMCP integration | High | Phase 2 |
| Phone number auto-capture | High | Phase 2 |
| Chat system (event-sourced) | High | Phase 3 |
| WebRTC video | Medium | Phase 4 |
| Pop-in feature | Low | Phase 5 |
| Analytics | Medium | Phase 6 |

---

## Phase 1: Foundation (Week 1)

**Goal:** Build core infrastructure for real-time visitor tracking and admin monitoring

**Status:** ⏳ Not Started
**Priority:** 🔴 Critical - Everything depends on this
**Estimated Time:** 5-7 days

### 1.1 Contact Form UI Component

**File:** `contact-app/src/components/ContactForm.tsx`

**Requirements:**
- Salesforce-inspired design (clean, professional, modern)
- Responsive layout (mobile-first approach)
- Form fields:
  - Full Name (required, text input)
  - Email (required, email validation)
  - Phone Number (required, format validation)
  - Company (optional, text input)
  - Message (required, textarea)
- Real-time validation as user types
- Visual feedback on field validation
- Clean error messaging
- Accessible (ARIA labels, keyboard navigation)

**Technical Specs:**
```typescript
interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  company?: string;
  message: string;
}

interface ContactFormProps {
  onPhoneBlur: (phone: string) => void;
  onFieldChange: (field: string, value: string) => void;
  onSubmit: (data: ContactFormData) => void;
}
```

**Design Guidelines:**
- Color scheme: Blue primary (#0176D3 - Salesforce blue)
- Typography: Clean sans-serif (Inter or Roboto)
- Spacing: Generous padding, clear visual hierarchy
- Button: Bold CTA "Get In Touch" or "Contact Us"
- Subtle animations on focus/hover

**Deliverable:** Fully functional, beautifully designed contact form

---

### 1.2 WebSocket Integration

**Files:**
- `contact-app/src/hooks/useWebSocket.ts` - WebSocket hook
- `contact-app/src/lib/WebSocketManager.tsx` - Connection manager
- `contact-app/src/types/websocket.ts` - Type definitions

**Requirements:**
- Auto-connect on component mount
- Heartbeat every 30 seconds to keep connection alive
- Auto-reconnect on disconnect (exponential backoff)
- Connection state management (connecting, connected, disconnected, error)
- Event-based message handling
- Type-safe message sending/receiving

**WebSocket Hook Interface:**
```typescript
interface UseWebSocketReturn {
  isConnected: boolean;
  connectionState: 'connecting' | 'connected' | 'disconnected' | 'error';
  send: (event: WebSocketEvent) => void;
  on: (eventType: string, handler: (data: any) => void) => void;
  off: (eventType: string, handler: (data: any) => void) => void;
}

function useWebSocket(url: string): UseWebSocketReturn;
```

**Connection Flow:**
1. Component mounts → initiate WebSocket connection
2. On connect → send `visitor_connected` event with metadata
3. Start heartbeat interval (every 30s send `ping`)
4. Listen for server messages
5. On disconnect → attempt reconnect (3 retries with backoff)
6. On component unmount → clean disconnect

**Error Handling:**
- Network errors → show "Connection lost" indicator
- Retry logic → exponential backoff (1s, 2s, 4s)
- Max retries → 3 attempts, then show error

**Deliverable:** Robust WebSocket connection that maintains state

---

### 1.3 Visitor Session Tracking (Event-Sourced)

**Files:**
- `src/api.ts` - Add new endpoints (create events)
- `src/index.ts` - Add new entity types to KIND_DIR and idFor()
- `src/lib/database.ts` - Add visitor_sessions table (as projection)
- `src/worker.ts` - Add event handlers for contact entities
- `src/types/visitor.ts` - Type definitions

**Core Architecture Changes:**

1. **Add to `src/index.ts`:**
```typescript
type Kind =
  | "account" | "contact" | "opportunity" | "activity"
  | "lead" | "task" | "quote" | "product" | "campaign"
  | "line-item" | "quote-line" | "event" | "order"
  | "contract" | "asset" | "case" | "knowledge"
  | "visitor-session"    // NEW
  | "contact-chat"       // NEW
  | "imessage-log";      // NEW

const KIND_DIR = {
  // ... existing mappings ...
  "visitor-session": "visitors",
  "contact-chat": "contact-chats",
  "imessage-log": "imessages"
};

// Update idFor() function
function idFor(kind: Kind) {
  const prefix = {
    // ... existing prefixes ...
    "visitor-session": "vis_",
    "contact-chat": "cht_",
    "imessage-log": "ims_"
  }[kind];
  return prefix + ulid().toLowerCase();
}

// Update ensureVault() to create new directories
const dirs = [
  "accounts", "contacts", "opportunities", "activities",
  "leads", "tasks", "quotes", "products", "campaigns",
  "line-items", "quote-lines", "events", "orders",
  "contracts", "assets", "cases", "knowledge",
  "visitors",        // NEW
  "contact-chats",   // NEW
  "imessages",       // NEW
  "settings",
  "_schemas", "_hooks", "_automation",
  "_logs", "_indexes"
];
```

2. **Markdown File Format (Visitor Session):**

`vault/visitors/vis_01hmexz5kz2q9w3n0y7g8r6ktb.md`:
```markdown
---
id: vis_01hmexz5kz2q9w3n0y7g8r6ktb
type: visitor-session
socket_id: abc123
name: Jane Doe
email: jane@example.com
phone: "+15551234567"
company: TechCorp
connected_at: "2025-10-22T10:30:00Z"
last_activity: "2025-10-22T10:32:15Z"
disconnected_at: null
page_url: "http://local.contact.doi.bio"
referrer: "https://google.com"
user_agent: "Mozilla/5.0..."
ip_address: "192.168.1.1"
location:
  city: San Francisco
  region: CA
  country: US
status: active
imessage_sent: true
imessage_sent_at: "2025-10-22T10:30:02Z"
admin_engaged: false
admin_user_id: null
---

# Visitor Session: Jane Doe

**Company:** TechCorp
**Status:** Active
**Connected:** 2025-10-22 10:30 AM

## Timeline

- 10:30:00 - Connected to contact page
- 10:30:15 - Entered name: "Jane Doe"
- 10:30:25 - Entered email: jane@example.com
- 10:30:35 - Entered phone: +15551234567
- 10:30:37 - iMessage sent automatically
- 10:32:15 - Last activity

## Message

(Initial inquiry will be captured here when form is submitted)
```

3. **Database Schema (SQLite Projection):**
```sql
-- Note: This is a PROJECTION synced by worker from event log
CREATE TABLE IF NOT EXISTS visitor_sessions (
  id TEXT PRIMARY KEY,
  socket_id TEXT UNIQUE NOT NULL,
  phone TEXT,
  email TEXT,
  name TEXT,
  company TEXT,
  message TEXT,
  connected_at TEXT NOT NULL,
  last_activity TEXT NOT NULL,
  disconnected_at TEXT,
  page_url TEXT NOT NULL,
  referrer TEXT,
  user_agent TEXT,
  ip_address TEXT,
  location_city TEXT,
  location_region TEXT,
  location_country TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  imessage_sent BOOLEAN DEFAULT 0,
  imessage_sent_at TEXT,
  admin_engaged BOOLEAN DEFAULT 0,
  admin_user_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX idx_visitor_sessions_socket_id ON visitor_sessions(socket_id);
CREATE INDEX idx_visitor_sessions_status ON visitor_sessions(status);
CREATE INDEX idx_visitor_sessions_connected_at ON visitor_sessions(connected_at);
CREATE INDEX idx_visitor_sessions_phone ON visitor_sessions(phone);
```

**API Endpoints (Event-Based):**

#### `POST /api/contact/visitor-connect`
Connect new visitor and create session **via event log**.

**Request:**
```json
{
  "socket_id": "abc123",
  "page_url": "http://local.contact.doi.bio",
  "referrer": "https://google.com",
  "user_agent": "Mozilla/5.0..."
}
```

**Implementation:**
```typescript
app.post("/api/contact/visitor-connect", async (req: Request, res: Response) => {
  const { socket_id, page_url, referrer, user_agent } = req.body;

  // GeoIP lookup
  const ip_address = req.ip;
  const location = geoip.lookup(ip_address);

  const sessionId = idFor("visitor-session");

  // Create event (appends to event log)
  const event = await eventLog.createEvent("create", {
    entity_type: "visitor-session",
    entity_id: sessionId,
    data: {
      id: sessionId,
      type: "visitor-session",
      socket_id,
      connected_at: new Date().toISOString(),
      last_activity: new Date().toISOString(),
      page_url,
      referrer,
      user_agent,
      ip_address,
      location_city: location?.city,
      location_region: location?.region,
      location_country: location?.country,
      status: "active"
    }
  });

  // Worker will process this event and create:
  // 1. vault/visitors/vis_*.md (markdown file)
  // 2. Row in visitor_sessions table (SQLite)

  res.status(201).json({
    session_id: sessionId,
    event_id: event.id,
    status: "queued",
    timestamp: event.timestamp
  });
});
```

**Response:**
```json
{
  "session_id": "vis_01hmexz5kz2q9w3n0y7g8r6ktb",
  "event_id": "evt_01hmexz5kz2q9w3n0y7g8r6kta",
  "status": "queued",
  "timestamp": "2025-10-22T10:30:00Z"
}
```

**Note:** The worker process will pick up the event and create both the markdown file and database record. WebSocket will notify admin when event is applied.

#### `GET /api/contact/active-visitors`
Get all currently active visitor sessions (admin only).

**Response:**
```json
{
  "visitors": [
    {
      "id": "vis_01hmexz5kz2q9w3n0y7g8r6ktb",
      "name": "Jane Doe",
      "email": "jane@example.com",
      "phone": "+15551234567",
      "company": "TechCorp",
      "connected_at": "2025-10-22T10:30:00Z",
      "last_activity": "2025-10-22T10:32:15Z",
      "status": "active",
      "location": {
        "city": "San Francisco",
        "region": "CA",
        "country": "US"
      },
      "imessage_sent": true,
      "admin_engaged": false
    }
  ],
  "count": 1
}
```

#### `PATCH /api/contact/visitor/:session_id`
Update visitor session (capture form fields in real-time) **via event log**.

**Request:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "phone": "+15551234567",
  "company": "TechCorp"
}
```

**Implementation:**
```typescript
app.patch("/api/contact/visitor/:session_id", async (req: Request, res: Response) => {
  const { session_id } = req.params;
  const updates = req.body; // { name, email, phone, company }

  // Create update event
  const event = await eventLog.createEvent("update", {
    entity_type: "visitor-session",
    entity_id: session_id,
    changes: {
      ...updates,
      last_activity: new Date().toISOString()
    }
  });

  // Worker will update:
  // 1. vault/visitors/vis_*.md frontmatter
  // 2. visitor_sessions table row

  res.json({
    session_id,
    event_id: event.id,
    status: "queued"
  });
});
```

**Response:**
```json
{
  "session_id": "vis_01hmexz5kz2q9w3n0y7g8r6ktb",
  "event_id": "evt_01hmexz5kz2q9w3n0y7g8r6ktc",
  "status": "queued"
}
```

**TypeScript Types:**
```typescript
interface VisitorSession {
  id: string;
  socket_id: string;
  phone?: string;
  email?: string;
  name?: string;
  company?: string;
  message?: string;
  connected_at: string;
  last_activity: string;
  disconnected_at?: string;
  page_url: string;
  referrer?: string;
  user_agent?: string;
  ip_address?: string;
  location?: {
    city?: string;
    region?: string;
    country?: string;
  };
  status: 'active' | 'chatting' | 'on_call' | 'disconnected';
  imessage_sent: boolean;
  imessage_sent_at?: string;
  admin_engaged: boolean;
  admin_user_id?: string;
}
```

**Implementation Notes:**
- Use `idFor("visitor-session")` for generating IDs with prefix `vis_`
- Track `last_activity` on every WebSocket message/event
- Auto-disconnect sessions inactive for 30+ minutes (via cron event)
- GeoIP lookup using `geoip-lite` package
- Store IP address for security/analytics
- All operations via events - no direct database writes!

**Deliverable:** Event-sourced visitor session tracking

---

### 1.4 Worker Event Handlers (Critical)

**File:** `src/worker.ts` (extend existing worker)

**Purpose:** Process contact app events and sync to markdown + SQLite

**Implementation:**

```typescript
// Add to worker's applyEvent() switch statement
async function applyEvent(event: Event): Promise<void> {
  switch (event.entity_type) {
    // ... existing cases (account, contact, etc.) ...

    case "visitor-session":
      await applyVisitorSessionEvent(event);
      break;

    case "contact-chat":
      await applyContactChatEvent(event);
      break;

    case "imessage-log":
      await applyIMessageLogEvent(event);
      break;
  }
}

// Handler for visitor-session events
async function applyVisitorSessionEvent(event: Event): Promise<void> {
  const { entity_id, type, data, changes } = event;
  const dir = path.join(VAULT, "visitors");

  if (type === "create") {
    // Create markdown file
    const slug = slugify(data.socket_id || entity_id);
    const filename = `${slug}.md`;

    const frontmatter = {
      id: entity_id,
      type: "visitor-session",
      socket_id: data.socket_id,
      name: data.name || null,
      email: data.email || null,
      phone: data.phone || null,
      company: data.company || null,
      connected_at: data.connected_at,
      last_activity: data.last_activity,
      disconnected_at: data.disconnected_at || null,
      page_url: data.page_url,
      referrer: data.referrer || null,
      user_agent: data.user_agent || null,
      ip_address: data.ip_address || null,
      location: data.location_city ? {
        city: data.location_city,
        region: data.location_region,
        country: data.location_country
      } : null,
      status: data.status || "active",
      imessage_sent: data.imessage_sent || false,
      imessage_sent_at: data.imessage_sent_at || null,
      admin_engaged: data.admin_engaged || false,
      admin_user_id: data.admin_user_id || null
    };

    const body = `# Visitor Session${data.name ? ': ' + data.name : ''}

**Company:** ${data.company || 'N/A'}
**Status:** ${data.status || 'Active'}
**Connected:** ${new Date(data.connected_at).toLocaleString()}

## Timeline

- ${new Date(data.connected_at).toLocaleTimeString()} - Connected to contact page

## Message

(Will be captured when form is submitted)
`;

    writeMarkdown(dir, filename, frontmatter, body);

    // Insert into SQLite
    await database.insertVisitorSession(data);

    // Git commit
    const filePath = path.join(dir, filename);
    gitCommitAndPush(filePath, "Create", "visitor-session", data.name || data.socket_id, {});

  } else if (type === "update") {
    // Find and update markdown file
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.md'));
    const targetFile = files.find(f => {
      const content = fs.readFileSync(path.join(dir, f), 'utf8');
      const parsed = matter(content);
      return parsed.data.id === entity_id;
    });

    if (targetFile) {
      const filePath = path.join(dir, targetFile);
      const content = fs.readFileSync(filePath, 'utf8');
      const parsed = matter(content);

      // Update frontmatter
      const updatedFrontmatter = {
        ...parsed.data,
        ...changes,
        last_activity: changes.last_activity || new Date().toISOString()
      };

      // Update timeline in body
      let updatedBody = parsed.content;
      if (changes.name) {
        updatedBody = `# Visitor Session: ${changes.name}\n` + updatedBody.split('\n').slice(1).join('\n');
      }

      // Append to timeline
      const timestamp = new Date().toLocaleTimeString();
      const timelineAdditions = [];
      if (changes.name) timelineAdditions.push(`- ${timestamp} - Entered name: "${changes.name}"`);
      if (changes.email) timelineAdditions.push(`- ${timestamp} - Entered email: ${changes.email}`);
      if (changes.phone) timelineAdditions.push(`- ${timestamp} - Entered phone: ${changes.phone}`);
      if (changes.imessage_sent) timelineAdditions.push(`- ${timestamp} - iMessage sent automatically`);

      if (timelineAdditions.length > 0) {
        updatedBody = updatedBody.replace(
          '## Timeline',
          '## Timeline\n\n' + timelineAdditions.join('\n')
        );
      }

      writeMarkdown(dir, targetFile, updatedFrontmatter, updatedBody);

      // Update SQLite
      await database.updateVisitorSession(entity_id, changes);

      // Git commit
      gitCommitAndPush(filePath, "Update", "visitor-session", updatedFrontmatter.name || entity_id, {});
    }
  }
}

// Handler for contact-chat events (Phase 3)
async function applyContactChatEvent(event: Event): Promise<void> {
  // Will be implemented in Phase 3
}

// Handler for imessage-log events (Phase 2)
async function applyIMessageLogEvent(event: Event): Promise<void> {
  // Will be implemented in Phase 2
}
```

**Database Methods to Add:**

```typescript
// In src/lib/database.ts
class CRMDatabase {
  // ... existing methods ...

  async insertVisitorSession(data: any): Promise<void> {
    const stmt = this.db.prepare(`
      INSERT INTO visitor_sessions (
        id, socket_id, phone, email, name, company, message,
        connected_at, last_activity, disconnected_at,
        page_url, referrer, user_agent, ip_address,
        location_city, location_region, location_country,
        status, imessage_sent, imessage_sent_at,
        admin_engaged, admin_user_id,
        created_at, updated_at
      ) VALUES (
        @id, @socket_id, @phone, @email, @name, @company, @message,
        @connected_at, @last_activity, @disconnected_at,
        @page_url, @referrer, @user_agent, @ip_address,
        @location_city, @location_region, @location_country,
        @status, @imessage_sent, @imessage_sent_at,
        @admin_engaged, @admin_user_id,
        @created_at, @updated_at
      )
    `);

    stmt.run({
      id: data.id,
      socket_id: data.socket_id,
      phone: data.phone || null,
      email: data.email || null,
      name: data.name || null,
      company: data.company || null,
      message: data.message || null,
      connected_at: data.connected_at,
      last_activity: data.last_activity,
      disconnected_at: data.disconnected_at || null,
      page_url: data.page_url,
      referrer: data.referrer || null,
      user_agent: data.user_agent || null,
      ip_address: data.ip_address || null,
      location_city: data.location_city || null,
      location_region: data.location_region || null,
      location_country: data.location_country || null,
      status: data.status || 'active',
      imessage_sent: data.imessage_sent ? 1 : 0,
      imessage_sent_at: data.imessage_sent_at || null,
      admin_engaged: data.admin_engaged ? 1 : 0,
      admin_user_id: data.admin_user_id || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
  }

  async updateVisitorSession(id: string, changes: any): Promise<void> {
    const fields = Object.keys(changes).map(key => `${key} = @${key}`).join(', ');
    const stmt = this.db.prepare(`
      UPDATE visitor_sessions
      SET ${fields}, updated_at = @updated_at
      WHERE id = @id
    `);

    stmt.run({
      id,
      ...changes,
      updated_at: new Date().toISOString()
    });
  }

  async getActiveVisitors(): Promise<any[]> {
    const stmt = this.db.prepare(`
      SELECT * FROM visitor_sessions
      WHERE status IN ('active', 'chatting', 'on_call')
      ORDER BY connected_at DESC
    `);

    return stmt.all();
  }
}
```

**Deliverable:** Worker processes contact events and syncs to markdown + SQLite

---

### 1.5 Admin Dashboard Structure

**Files:**
- `contact-app/src/pages/AdminDashboard.tsx` - Main dashboard
- `contact-app/src/components/admin/VisitorList.tsx` - Visitor grid
- `contact-app/src/components/admin/VisitorCard.tsx` - Individual card
- `contact-app/src/components/admin/AdminNav.tsx` - Navigation
- `contact-app/src/styles/admin.css` - Dashboard styles

**Route Structure:**
```
/                       → Contact form (public)
/admin                  → Admin dashboard (protected)
/admin/analytics        → Analytics page (phase 6)
/admin/settings         → Settings page (phase 6)
```

**Admin Dashboard Layout:**

```
┌─────────────────────────────────────────────────┐
│  Admin Dashboard      🟢 aum: connected  [Settings] │
├─────────────────────────────────────────────────┤
│                                                 │
│  📊 Active Visitors: 3    💬 Chats: 1   📞 Calls: 0 │
│                                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ │
│  │ Visitor #1  │  │ Visitor #2  │  │ Visitor #3  │ │
│  │ Jane Doe    │  │ John Smith  │  │ Sarah Lee   │ │
│  │ TechCorp    │  │ StartupXYZ  │  │ BigCo Inc   │ │
│  │ 📧 ✓ 📱 ✓   │  │ 📧 ✓ 📱 ✗   │  │ 📧 ✓ 📱 ✓   │ │
│  │ 2 min ago   │  │ 30 sec ago  │  │ Just now    │ │
│  │             │  │             │  │             │ │
│  │ [Chat] [📞] │  │ [Chat] [📞] │  │ [Chat] [📞] │ │
│  └─────────────┘  └─────────────┘  └─────────────┘ │
│                                                 │
└─────────────────────────────────────────────────┘
```

**Connection Status Indicator:**
- 🟢 `aum: connected` - iMessage service available
- 🟡 `aum: connecting...` - Attempting connection
- 🔴 `aum: offline` - iMessage unavailable (fallback to email)

**VisitorCard Component:**
```typescript
interface VisitorCardProps {
  visitor: VisitorSession;
  onStartChat: (sessionId: string) => void;
  onVideoCall: (sessionId: string) => void;
  onSendIMessage: (sessionId: string) => void;
}

function VisitorCard({ visitor, onStartChat, onVideoCall, onSendIMessage }: VisitorCardProps) {
  return (
    <div className="visitor-card">
      <div className="visitor-header">
        <h3>{visitor.name || 'Anonymous'}</h3>
        <span className="time-indicator">{formatTimeAgo(visitor.connected_at)}</span>
      </div>

      <div className="visitor-info">
        <p className="company">{visitor.company}</p>
        <div className="contact-indicators">
          <span className={visitor.email ? 'captured' : 'missing'}>📧</span>
          <span className={visitor.phone ? 'captured' : 'missing'}>📱</span>
        </div>
      </div>

      {visitor.location && (
        <p className="location">
          📍 {visitor.location.city}, {visitor.location.region}
        </p>
      )}

      <div className="visitor-actions">
        <button onClick={() => onStartChat(visitor.id)}>💬 Chat</button>
        <button onClick={() => onVideoCall(visitor.id)}>📞 Call</button>
        {visitor.phone && !visitor.imessage_sent && (
          <button onClick={() => onSendIMessage(visitor.id)}>📱 Text</button>
        )}
      </div>

      {visitor.imessage_sent && (
        <div className="status-badge">✅ Text sent</div>
      )}
    </div>
  );
}
```

**Features:**
- Grid layout (3 columns on desktop, 1 on mobile)
- Real-time updates when visitors connect/disconnect
- Color-coded status indicators
- Time-since-connected indicator
- Quick action buttons
- Visual feedback for captured fields

**Deliverable:** Functional admin dashboard showing live visitors

---

### 1.5 Real-Time Visitor List Updates

**WebSocket Events (Phase 1):**

#### `visitor_connected` (Server → Admin)
New visitor arrived on contact page.

```json
{
  "type": "visitor_connected",
  "data": {
    "session_id": "vis_01hmexz5kz2q9w3n0y7g8r6ktb",
    "connected_at": "2025-10-22T10:30:00Z",
    "page_url": "http://local.contact.doi.bio",
    "referrer": "https://google.com",
    "location": {
      "city": "San Francisco",
      "region": "CA",
      "country": "US"
    }
  }
}
```

#### `visitor_disconnected` (Server → Admin)
Visitor left the page.

```json
{
  "type": "visitor_disconnected",
  "data": {
    "session_id": "vis_01hmexz5kz2q9w3n0y7g8r6ktb",
    "disconnected_at": "2025-10-22T10:35:00Z",
    "duration_seconds": 300
  }
}
```

#### `visitor_field_updated` (Server → Admin)
Visitor filled in a form field.

```json
{
  "type": "visitor_field_updated",
  "data": {
    "session_id": "vis_01hmexz5kz2q9w3n0y7g8r6ktb",
    "field": "name",
    "value": "Jane Doe"
  }
}
```

**Admin Dashboard WebSocket Handler:**
```typescript
useEffect(() => {
  if (!ws.isConnected) return;

  ws.on('visitor_connected', (data) => {
    setVisitors(prev => [...prev, data]);
    showNotification(`New visitor: ${data.location?.city || 'Unknown location'}`);
  });

  ws.on('visitor_disconnected', (data) => {
    setVisitors(prev => prev.filter(v => v.session_id !== data.session_id));
  });

  ws.on('visitor_field_updated', (data) => {
    setVisitors(prev => prev.map(v =>
      v.session_id === data.session_id
        ? { ...v, [data.field]: data.value }
        : v
    ));
  });

  return () => {
    ws.off('visitor_connected');
    ws.off('visitor_disconnected');
    ws.off('visitor_field_updated');
  };
}, [ws.isConnected]);
```

**Deliverable:** Admin sees visitors appear/disappear in real-time

---

### Phase 1 Testing Checklist

- [ ] Open contact page → WebSocket connects successfully
- [ ] Admin dashboard shows new visitor within 1 second
- [ ] Fill in form fields → admin sees updates in real-time
- [ ] Close contact page → visitor disappears from admin dashboard
- [ ] Open multiple tabs → each gets separate session
- [ ] Refresh admin dashboard → visitor list persists
- [ ] WebSocket disconnects → auto-reconnect works
- [ ] Mobile responsive → works on phone screen

**Phase 1 Deliverables:**
1. ✅ Beautiful, functional contact form
2. ✅ Robust WebSocket connection
3. ✅ Visitor session tracking in database
4. ✅ Admin dashboard with live visitor list
5. ✅ Real-time updates via WebSocket

---

## Phase 2: iMessage Magic (Week 2)

**Goal:** Send instant blue bubble iMessage when visitor enters phone number

**Status:** ⏳ Not Started
**Priority:** 🔴 High - Core differentiator
**Estimated Time:** 5-7 days
**Dependencies:** Phase 1 complete, iMCP server running

### 2.1 Phone Number Field Detection

**File:** `contact-app/src/components/PhoneInput.tsx`

**Requirements:**
- Smart phone number input with formatting
- Real-time validation (US + international formats)
- Visual feedback (green checkmark on valid number)
- `onBlur` event triggers iMessage send
- Rate limiting (don't send multiple times for same number)

**Phone Validation:**
```typescript
import { parsePhoneNumber, isValidPhoneNumber } from 'libphonenumber-js';

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  onValidPhoneBlur: (phone: string, formatted: string) => void;
}

function PhoneInput({ value, onChange, onValidPhoneBlur }: PhoneInputProps) {
  const [isValid, setIsValid] = useState(false);
  const [formatted, setFormatted] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    onChange(raw);

    // Validate and format
    try {
      if (isValidPhoneNumber(raw, 'US')) {
        const phoneNumber = parsePhoneNumber(raw, 'US');
        setFormatted(phoneNumber.formatInternational());
        setIsValid(true);
      } else {
        setIsValid(false);
      }
    } catch {
      setIsValid(false);
    }
  };

  const handleBlur = () => {
    if (isValid && formatted) {
      onValidPhoneBlur(value, formatted);
    }
  };

  return (
    <div className="phone-input-container">
      <input
        type="tel"
        value={value}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder="+1 (555) 123-4567"
        className={isValid ? 'valid' : ''}
      />
      {isValid && <span className="check-icon">✓</span>}
    </div>
  );
}
```

**Features:**
- Auto-formatting as user types: `5551234567` → `+1 555-123-4567`
- Support US and international numbers
- Visual indicator (green checkmark) when valid
- Prevent duplicate sends (track in component state)

**Deliverable:** Smart phone input that validates and triggers events

---

### 2.2 iMCP Integration Endpoint

**Deployment Architecture:**
- iMCP server runs on **"aum"** device (Mac with Messages.app)
- Connected via **Tailscale** mesh VPN
- Contact App API connects to `http://aum:3000` (or Tailscale IP)
- Secure communication over Tailscale network

**Research Required:**
- [ ] iMCP protocol documentation
- [ ] MCP server setup on "aum" Mac
- [ ] Messages.app configuration on "aum"
- [ ] Tailscale hostname resolution
- [ ] Authentication/authorization
- [ ] Rate limits and quotas

**File:** `src/lib/imessage.ts`

**iMCP Service Interface:**
```typescript
interface IMessageRequest {
  phone: string;          // E.164 format: +15551234567
  message: string;        // Text content
  template_id?: string;   // Optional template ID
}

interface IMessageResponse {
  success: boolean;
  message_id?: string;
  delivery_status: 'sent' | 'failed';
  error?: string;
  timestamp: string;
}

class IMessageService {
  private mcpClient: MCPClient;
  private aumEndpoint: string;

  constructor(mcpEndpoint: string) {
    this.aumEndpoint = mcpEndpoint;
    this.mcpClient = new MCPClient(mcpEndpoint);
  }

  async sendMessage(request: IMessageRequest): Promise<IMessageResponse> {
    try {
      // Call iMCP server on "aum" device via Tailscale
      const response = await this.mcpClient.call('messages.send', {
        recipient: request.phone,
        body: request.message,
      });

      console.log(`✅ iMessage sent via aum: ${request.phone}`);

      return {
        success: true,
        message_id: response.id,
        delivery_status: 'sent',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('❌ iMessage send failed (aum unreachable?):', error);
      return {
        success: false,
        delivery_status: 'failed',
        error: error.message,
        timestamp: new Date().toISOString(),
      };
    }
  }

  async getDeliveryStatus(messageId: string): Promise<string> {
    // Query iMCP for delivery status
    const status = await this.mcpClient.call('messages.getStatus', {
      message_id: messageId,
    });
    return status.delivery_status;
  }

  // Health check for aum connection
  async checkConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${this.aumEndpoint}/health`);
      return response.ok;
    } catch {
      return false;
    }
  }
}

export const imessageService = new IMessageService(
  process.env.IMCP_ENDPOINT || 'http://aum:3000'  // Tailscale hostname
);
```

**API Endpoint:**

#### `POST /api/contact/send-imessage`

**Request:**
```json
{
  "session_id": "vis_01hmexz5kz2q9w3n0y7g8r6ktb",
  "phone": "+15551234567",
  "template_id": "first_contact"
}
```

**Response:**
```json
{
  "success": true,
  "message_id": "imsg_01hmexz5kz2q9w3n0y7g8r6ktb",
  "delivery_status": "sent",
  "timestamp": "2025-10-22T10:30:02Z"
}
```

**Implementation:**
```typescript
app.post("/api/contact/send-imessage", async (req: Request, res: Response) => {
  try {
    const { session_id, phone, template_id } = req.body;

    if (!session_id || !phone) {
      return res.status(400).json({ error: "session_id and phone required" });
    }

    // Get visitor session
    const session = await database.getVisitorSession(session_id);
    if (!session) {
      return res.status(404).json({ error: "Session not found" });
    }

    // Check if already sent
    if (session.imessage_sent) {
      return res.status(400).json({ error: "iMessage already sent to this visitor" });
    }

    // Get message template
    const message = getMessageTemplate(template_id, session);

    // Send via iMCP
    const result = await imessageService.sendMessage({
      phone,
      message,
      template_id,
    });

    // Log to database
    await database.logIMessage({
      id: ulid(),
      session_id,
      phone,
      message,
      sent_at: result.timestamp,
      delivery_status: result.delivery_status,
      imcp_response: JSON.stringify(result),
    });

    // Update session
    await database.updateVisitorSession(session_id, {
      imessage_sent: true,
      imessage_sent_at: result.timestamp,
    });

    // Notify admin via WebSocket
    broadcastToAdmins({
      type: 'imessage_sent',
      data: {
        session_id,
        phone,
        success: result.success,
      },
    });

    res.json(result);
  } catch (error) {
    console.error('Send iMessage error:', error);
    res.status(500).json({ error: error.message });
  }
});
```

**Environment Variables:**
```bash
# iMCP server on "aum" device via Tailscale
IMCP_ENDPOINT=http://aum:3000
# Alternative: Use Tailscale IP if hostname doesn't resolve
# IMCP_ENDPOINT=http://100.x.x.x:3000

IMCP_API_KEY=your_api_key_here
```

**Tailscale Setup Notes:**
- Ensure "aum" device is connected to Tailscale network
- Verify hostname resolution: `ping aum` from API server
- Alternative: Use Tailscale IP address directly
- Check Tailscale status: `tailscale status`
- Port 3000 must be open on "aum" for iMCP server

#### `GET /api/imessage/health`
Check if "aum" device and iMCP server are reachable.

**Response:**
```json
{
  "status": "connected",
  "device": "aum",
  "endpoint": "http://aum:3000",
  "latency_ms": 15,
  "last_check": "2025-10-23T10:30:00Z"
}
```

**Implementation:**
```typescript
app.get("/api/imessage/health", async (req: Request, res: Response) => {
  const startTime = Date.now();

  try {
    const isConnected = await imessageService.checkConnection();
    const latency = Date.now() - startTime;

    if (isConnected) {
      res.json({
        status: "connected",
        device: "aum",
        endpoint: process.env.IMCP_ENDPOINT || "http://aum:3000",
        latency_ms: latency,
        last_check: new Date().toISOString()
      });
    } else {
      res.status(503).json({
        status: "offline",
        device: "aum",
        endpoint: process.env.IMCP_ENDPOINT || "http://aum:3000",
        error: "Unable to reach aum device",
        last_check: new Date().toISOString()
      });
    }
  } catch (error) {
    res.status(503).json({
      status: "error",
      device: "aum",
      error: error.message,
      last_check: new Date().toISOString()
    });
  }
});
```

**Frontend Usage (Admin Dashboard):**
```typescript
// Poll aum status every 30 seconds
useEffect(() => {
  const checkAumStatus = async () => {
    try {
      const response = await fetch('/api/imessage/health');
      const data = await response.json();
      setAumStatus(data.status); // 'connected', 'offline', 'error'
      setAumLatency(data.latency_ms);
    } catch {
      setAumStatus('error');
    }
  };

  checkAumStatus();
  const interval = setInterval(checkAumStatus, 30000);
  return () => clearInterval(interval);
}, []);

// Display in header
<div className="aum-status">
  {aumStatus === 'connected' && <span>🟢 aum: connected ({aumLatency}ms)</span>}
  {aumStatus === 'offline' && <span>🔴 aum: offline</span>}
  {aumStatus === 'error' && <span>🔴 aum: error</span>}
</div>
```

**Deliverable:** Working iMessage sending via iMCP on "aum"

---

### 2.3 Auto-Send iMessage on Phone Blur

**Flow:**
1. Visitor types phone number: `(555) 123-4567`
2. Visitor tabs to next field (blur event)
3. Frontend validates format → ✓ Valid
4. WebSocket event: `phone_captured`
5. Backend receives event
6. Backend calls `/api/contact/send-imessage`
7. iMCP sends blue bubble iMessage
8. Visitor's phone buzzes (1-2 seconds later)
9. WebSocket event to admin: `imessage_sent`

**Frontend Implementation:**
```typescript
// In ContactForm.tsx
const [phoneSent, setPhoneSent] = useState(false);

const handlePhoneBlur = async (phone: string, formatted: string) => {
  if (phoneSent) return; // Prevent duplicate sends

  // Send to backend via WebSocket
  ws.send({
    type: 'phone_captured',
    data: {
      session_id: sessionId,
      phone: formatted,
      raw_phone: phone,
    },
  });

  setPhoneSent(true);

  // Show feedback to user
  showToast('Thanks! We\'ll text you shortly.');
};
```

**Backend WebSocket Handler:**
```typescript
ws.on('message', async (message) => {
  const event = JSON.parse(message.toString());

  if (event.type === 'phone_captured') {
    const { session_id, phone } = event.data;

    // Update session with phone
    await database.updateVisitorSession(session_id, { phone });

    // Auto-send iMessage
    try {
      await sendIMessageToVisitor(session_id, phone);
    } catch (error) {
      console.error('Auto-send iMessage failed:', error);
    }
  }
});

async function sendIMessageToVisitor(sessionId: string, phone: string) {
  const session = await database.getVisitorSession(sessionId);
  const message = getMessageTemplate('auto_phone_capture', session);

  const result = await imessageService.sendMessage({
    phone,
    message,
  });

  // Log and update session
  await database.logIMessage({
    id: ulid(),
    session_id: sessionId,
    phone,
    message,
    sent_at: new Date().toISOString(),
    delivery_status: result.delivery_status,
    imcp_response: JSON.stringify(result),
  });

  await database.updateVisitorSession(sessionId, {
    imessage_sent: true,
    imessage_sent_at: new Date().toISOString(),
  });

  // Notify admin
  broadcastToAdmins({
    type: 'imessage_sent',
    data: { session_id: sessionId, phone },
  });
}
```

**Deliverable:** Automatic iMessage send on phone entry

---

### 2.4 Message Template System

**File:** `src/config/imessage-templates.json`

**Template Structure:**
```json
{
  "templates": {
    "auto_phone_capture": {
      "id": "auto_phone_capture",
      "name": "Auto Phone Capture",
      "message": "👋 Hey{name}! I saw you just entered your number on our contact page. I'm {admin_name} - here if you need anything!",
      "variables": ["name", "admin_name"],
      "active": true,
      "ab_group": "A"
    },
    "quick_question": {
      "id": "quick_question",
      "name": "Quick Question",
      "message": "Quick question - what brings you to our contact page today? 😊",
      "variables": [],
      "active": true,
      "ab_group": "B"
    },
    "live_now": {
      "id": "live_now",
      "name": "Live Now",
      "message": "I'm live right now if you want to jump on a quick call! 📞 {call_link}",
      "variables": ["call_link"],
      "active": true,
      "ab_group": "C"
    },
    "after_hours": {
      "id": "after_hours",
      "name": "After Hours",
      "message": "Thanks for reaching out! I'm away right now but I'll get back to you first thing tomorrow morning at 9am. - {admin_name}",
      "variables": ["admin_name"],
      "active": true,
      "time_condition": "outside_business_hours"
    }
  }
}
```

**Template Selection Logic:**
```typescript
interface MessageTemplate {
  id: string;
  name: string;
  message: string;
  variables: string[];
  active: boolean;
  ab_group?: string;
  time_condition?: 'business_hours' | 'outside_business_hours';
}

function getMessageTemplate(
  templateId: string | undefined,
  session: VisitorSession
): string {
  const templates = loadTemplates();

  // If specific template requested
  if (templateId) {
    const template = templates[templateId];
    return interpolateTemplate(template, session);
  }

  // Auto-select based on time
  const currentHour = new Date().getHours();
  const isBusinessHours = currentHour >= 9 && currentHour < 17;

  if (!isBusinessHours) {
    const template = templates['after_hours'];
    return interpolateTemplate(template, session);
  }

  // A/B testing - randomly select
  const activeTemplates = Object.values(templates).filter(t =>
    t.active && !t.time_condition
  );
  const template = activeTemplates[Math.floor(Math.random() * activeTemplates.length)];

  return interpolateTemplate(template, session);
}

function interpolateTemplate(
  template: MessageTemplate,
  session: VisitorSession
): string {
  let message = template.message;

  // Replace variables
  if (session.name) {
    message = message.replace('{name}', ` ${session.name}`);
  } else {
    message = message.replace('{name}', '');
  }

  message = message.replace('{admin_name}', 'Alex'); // TODO: Get from config
  message = message.replace('{call_link}', 'http://local.contact.doi.bio/call');

  return message;
}
```

**Deliverable:** Flexible template system with variables

---

### 2.5 Delivery Status Tracking

**Database Schema:**
```sql
CREATE TABLE IF NOT EXISTS imessage_log (
  id TEXT PRIMARY KEY,                          -- ULID
  session_id TEXT NOT NULL,                     -- FK to visitor_sessions
  phone TEXT NOT NULL,                          -- E.164 format
  message TEXT NOT NULL,                        -- Text content sent
  template_id TEXT,                             -- Template used
  sent_at TEXT NOT NULL,                        -- ISO timestamp
  delivery_status TEXT NOT NULL CHECK(delivery_status IN ('sent', 'delivered', 'failed', 'read')),
  delivery_updated_at TEXT,                     -- Last status update
  imcp_response TEXT,                           -- Raw iMCP response
  error_message TEXT,                           -- Error if failed
  created_at TEXT NOT NULL,
  FOREIGN KEY (session_id) REFERENCES visitor_sessions(id)
);

CREATE INDEX idx_imessage_log_session_id ON imessage_log(session_id);
CREATE INDEX idx_imessage_log_phone ON imessage_log(phone);
CREATE INDEX idx_imessage_log_sent_at ON imessage_log(sent_at);
```

**TypeScript Types:**
```typescript
interface IMessageLog {
  id: string;
  session_id: string;
  phone: string;
  message: string;
  template_id?: string;
  sent_at: string;
  delivery_status: 'sent' | 'delivered' | 'failed' | 'read';
  delivery_updated_at?: string;
  imcp_response?: string;
  error_message?: string;
}
```

**Admin Dashboard Delivery Status:**
```typescript
function VisitorCard({ visitor }: { visitor: VisitorSession }) {
  const [imessageStatus, setImessageStatus] = useState<string | null>(null);

  useEffect(() => {
    if (visitor.imessage_sent) {
      // Fetch delivery status
      fetch(`/api/contact/imessage-status/${visitor.id}`)
        .then(res => res.json())
        .then(data => setImessageStatus(data.delivery_status));
    }
  }, [visitor.imessage_sent]);

  return (
    <div className="visitor-card">
      {/* ... other content ... */}

      {visitor.imessage_sent && (
        <div className="imessage-status">
          {imessageStatus === 'sent' && '📤 Text sent'}
          {imessageStatus === 'delivered' && '✅ Text delivered'}
          {imessageStatus === 'read' && '👀 Text read'}
          {imessageStatus === 'failed' && '❌ Text failed'}
        </div>
      )}
    </div>
  );
}
```

**API Endpoint:**
```typescript
app.get("/api/contact/imessage-status/:session_id", async (req: Request, res: Response) => {
  const { session_id } = req.params;

  const log = await database.getLatestIMessageLog(session_id);

  if (!log) {
    return res.status(404).json({ error: "No iMessage found" });
  }

  res.json({
    delivery_status: log.delivery_status,
    sent_at: log.sent_at,
    delivered_at: log.delivery_updated_at,
  });
});
```

**Deliverable:** Complete audit trail of all iMessages

---

### 2.6 Real Phone Number Testing

**Test Plan:**
1. Set up iMCP server on Mac
2. Configure Messages.app with iMessage account
3. Test with 10+ different phone numbers (team members)
4. Measure delivery latency for each
5. Verify blue bubble appearance (not green SMS)
6. Test error handling (invalid numbers, offline devices)

**Test Cases:**

| Test Case | Phone Number | Expected Result | Latency Target |
|-----------|--------------|-----------------|----------------|
| US mobile | +1 555-123-4567 | Blue bubble | < 2 seconds |
| International | +44 7700 900000 | Blue bubble or SMS fallback | < 3 seconds |
| Invalid format | 555-1234 | Error handled gracefully | N/A |
| Duplicate send | Same number twice | Second blocked | N/A |
| Offline device | Valid but offline | Delivered when online | N/A |

**Metrics to Track:**
- Average delivery time
- Success rate (% delivered)
- Blue bubble vs green SMS ratio
- Error rate
- User response rate

**Deliverable:** Latency report showing <2 sec average delivery

---

### Phase 2 Testing Checklist

- [ ] Phone input validates correctly (US format)
- [ ] Phone input validates correctly (international format)
- [ ] Blur event triggers iMessage send
- [ ] iMessage delivered in < 2 seconds
- [ ] Blue bubble appears (not green SMS)
- [ ] Admin dashboard shows delivery status
- [ ] Duplicate sends are prevented
- [ ] Message templates work with variables
- [ ] After-hours template activates correctly
- [ ] iMessage log stores all attempts

**Phase 2 Deliverables:**
1. ✅ Smart phone input with validation
2. ✅ iMCP integration working
3. ✅ Auto-send on phone blur
4. ✅ Message template system
5. ✅ Delivery status tracking
6. ✅ <2 second delivery confirmed

---

## Phase 3: Chat System (Week 3)

**Goal:** Build real-time chat between visitor and admin

**Status:** ⏳ Not Started
**Priority:** 🔴 High - Core engagement feature
**Estimated Time:** 5-7 days
**Dependencies:** Phase 1 complete

### 3.1 In-Browser Chat Widget (Visitor Side)

**File:** `contact-app/src/components/ChatWidget.tsx`

**Requirements:**
- Minimizable chat bubble (bottom-right corner)
- Message list with scrolling
- Text input + send button
- Typing indicator ("Admin is typing...")
- Unread message badge
- Sound notification on new message
- Message timestamps
- Auto-scroll to latest message

**Component Interface:**
```typescript
interface ChatMessage {
  id: string;
  session_id: string;
  author: 'visitor' | 'admin';
  author_name: string;
  text: string;
  timestamp: string;
  read: boolean;
}

interface ChatWidgetProps {
  sessionId: string;
  websocket: WebSocket;
  isMinimized: boolean;
  onToggleMinimize: () => void;
}
```

**UI Design:**

```
┌────────────────────────────┐
│ Chat with Support       [─][×] │
├────────────────────────────┤
│                            │
│ Admin: Hi! How can I help?│
│         10:30 AM  ✓✓      │
│                            │
│              You: Hello!   │
│              10:31 AM  ✓   │
│                            │
│ Admin is typing...         │
│                            │
├────────────────────────────┤
│ [Type a message...]  [Send]│
└────────────────────────────┘

When minimized:
┌───────────┐
│ 💬 Chat (2)│ ← Unread count badge
└───────────┘
```

**Implementation:**
```typescript
function ChatWidget({ sessionId, websocket, isMinimized, onToggleMinimize }: ChatWidgetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [adminTyping, setAdminTyping] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load chat history on mount
  useEffect(() => {
    loadChatHistory();
  }, [sessionId]);

  // WebSocket message listener
  useEffect(() => {
    websocket.on('chat_message', (data: ChatMessage) => {
      setMessages(prev => [...prev, data]);

      if (data.author === 'admin' && isMinimized) {
        setUnreadCount(prev => prev + 1);
        playNotificationSound();
      }

      scrollToBottom();
    });

    websocket.on('admin_typing', (data: { typing: boolean }) => {
      setAdminTyping(data.typing);
    });

    return () => {
      websocket.off('chat_message');
      websocket.off('admin_typing');
    };
  }, [websocket, isMinimized]);

  // Auto-scroll to bottom on new message
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadChatHistory = async () => {
    const response = await fetch(`/api/contact/chat/${sessionId}`);
    const data = await response.json();
    setMessages(data.messages);
    scrollToBottom();
  };

  const sendMessage = () => {
    if (!inputText.trim()) return;

    const message: ChatMessage = {
      id: ulid(),
      session_id: sessionId,
      author: 'visitor',
      author_name: 'You',
      text: inputText,
      timestamp: new Date().toISOString(),
      read: false,
    };

    // Send via WebSocket
    websocket.send({
      type: 'chat_message',
      data: message,
    });

    // Optimistic update
    setMessages(prev => [...prev, message]);
    setInputText('');
    scrollToBottom();
  };

  const handleTyping = () => {
    // Debounced typing indicator
    websocket.send({
      type: 'visitor_typing',
      data: { session_id: sessionId, typing: true },
    });

    setTimeout(() => {
      websocket.send({
        type: 'visitor_typing',
        data: { session_id: sessionId, typing: false },
      });
    }, 1000);
  };

  if (isMinimized) {
    return (
      <div className="chat-bubble" onClick={onToggleMinimize}>
        💬 Chat
        {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
      </div>
    );
  }

  return (
    <div className="chat-widget">
      <div className="chat-header">
        <h3>Chat with Support</h3>
        <button onClick={onToggleMinimize}>─</button>
      </div>

      <div className="chat-messages">
        {messages.map(msg => (
          <div key={msg.id} className={`message ${msg.author}`}>
            <div className="message-content">{msg.text}</div>
            <div className="message-time">
              {formatTime(msg.timestamp)}
              {msg.author === 'visitor' && (msg.read ? ' ✓✓' : ' ✓')}
            </div>
          </div>
        ))}

        {adminTyping && (
          <div className="typing-indicator">Admin is typing...</div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input">
        <input
          type="text"
          value={inputText}
          onChange={(e) => {
            setInputText(e.target.value);
            handleTyping();
          }}
          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          placeholder="Type a message..."
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}
```

**Deliverable:** Fully functional chat widget for visitors

---

### 3.2 Admin Multi-Chat Interface

**File:** `contact-app/src/components/admin/ChatPanel.tsx`

**Requirements:**
- Tabbed interface for multiple conversations
- Unread message badges per conversation
- Quick reply templates
- Message search/filter
- Chat history for each session
- Sound notifications

**UI Design:**

```
┌─────────────────────────────────────────────┐
│ Chats                                    [×]│
├─────────────────────────────────────────────┤
│ [Jane Doe (2)] [John Smith] [Sarah Lee]    │ ← Tabs with unread
├─────────────────────────────────────────────┤
│                                             │
│ You: Hi Jane! Thanks for your interest.    │
│      10:30 AM                               │
│                                             │
│ Jane: Thanks! Can you tell me more about   │
│       pricing?                              │
│       10:31 AM                              │
│                                             │
│ You is typing...                            │
│                                             │
├─────────────────────────────────────────────┤
│ Quick Replies: [Pricing] [Demo] [Call]     │
├─────────────────────────────────────────────┤
│ [Type a message...]               [Send]   │
└─────────────────────────────────────────────┘
```

**Implementation:**
```typescript
interface ChatSession {
  session_id: string;
  visitor_name: string;
  unread_count: number;
  last_message: ChatMessage;
  messages: ChatMessage[];
}

function ChatPanel() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const ws = useWebSocket('ws://localhost:9600');

  const activeSession = sessions.find(s => s.session_id === activeSessionId);

  const sendMessage = (text: string) => {
    if (!activeSessionId) return;

    const message: ChatMessage = {
      id: ulid(),
      session_id: activeSessionId,
      author: 'admin',
      author_name: 'Support',
      text,
      timestamp: new Date().toISOString(),
      read: false,
    };

    ws.send({
      type: 'chat_message',
      data: message,
    });

    setInputText('');
  };

  const quickReply = (template: string) => {
    const templates = {
      pricing: "Our pricing starts at $99/month. Would you like me to send you our detailed pricing guide?",
      demo: "I'd love to show you a demo! Are you available for a quick 15-min call right now?",
      call: "I'm available for a call right now if you'd like to discuss further. Would that work for you?",
    };

    sendMessage(templates[template]);
  };

  return (
    <div className="chat-panel">
      <div className="chat-tabs">
        {sessions.map(session => (
          <div
            key={session.session_id}
            className={`chat-tab ${session.session_id === activeSessionId ? 'active' : ''}`}
            onClick={() => setActiveSessionId(session.session_id)}
          >
            {session.visitor_name}
            {session.unread_count > 0 && (
              <span className="badge">{session.unread_count}</span>
            )}
          </div>
        ))}
      </div>

      {activeSession && (
        <>
          <div className="chat-messages">
            {activeSession.messages.map(msg => (
              <div key={msg.id} className={`message ${msg.author}`}>
                <strong>{msg.author_name}:</strong> {msg.text}
                <span className="time">{formatTime(msg.timestamp)}</span>
              </div>
            ))}
          </div>

          <div className="quick-replies">
            <button onClick={() => quickReply('pricing')}>💰 Pricing</button>
            <button onClick={() => quickReply('demo')}>🎥 Demo</button>
            <button onClick={() => quickReply('call')}>📞 Call</button>
          </div>

          <div className="chat-input">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendMessage(inputText)}
              placeholder="Type a message..."
            />
            <button onClick={() => sendMessage(inputText)}>Send</button>
          </div>
        </>
      )}
    </div>
  );
}
```

**Deliverable:** Multi-chat admin interface

---

### 3.3 Typing Indicators

**WebSocket Events:**

```typescript
// Visitor → Server → Admin
{
  type: 'visitor_typing',
  data: {
    session_id: 'vis_123',
    typing: true
  }
}

// Admin → Server → Visitor
{
  type: 'admin_typing',
  data: {
    session_id: 'vis_123',
    typing: true
  }
}
```

**Backend Handler:**
```typescript
wss.on('message', (ws, message) => {
  const event = JSON.parse(message);

  if (event.type === 'visitor_typing') {
    // Forward to admin
    broadcastToAdmins({
      type: 'visitor_typing',
      data: event.data,
    });
  }

  if (event.type === 'admin_typing') {
    // Forward to specific visitor
    const visitorWs = findVisitorSocket(event.data.session_id);
    if (visitorWs) {
      visitorWs.send(JSON.stringify({
        type: 'admin_typing',
        data: { typing: event.data.typing },
      }));
    }
  }
});
```

**Debouncing:**
```typescript
let typingTimeout: NodeJS.Timeout;

function handleTyping() {
  clearTimeout(typingTimeout);

  ws.send({
    type: 'admin_typing',
    data: { session_id: activeSessionId, typing: true },
  });

  typingTimeout = setTimeout(() => {
    ws.send({
      type: 'admin_typing',
      data: { session_id: activeSessionId, typing: false },
    });
  }, 1000);
}
```

**Deliverable:** Real-time typing awareness

---

### 3.4 Message Persistence

**Database Schema:**
```sql
CREATE TABLE IF NOT EXISTS contact_chat_messages (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  author TEXT NOT NULL CHECK(author IN ('visitor', 'admin')),
  author_name TEXT NOT NULL,
  text TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'web' CHECK(channel IN ('web', 'imessage')),
  read BOOLEAN DEFAULT 0,
  created_at TEXT NOT NULL,
  FOREIGN KEY (session_id) REFERENCES visitor_sessions(id)
);

CREATE INDEX idx_chat_messages_session_id ON contact_chat_messages(session_id);
CREATE INDEX idx_chat_messages_timestamp ON contact_chat_messages(timestamp);
CREATE INDEX idx_chat_messages_read ON contact_chat_messages(read);
```

**Backend WebSocket Handler:**
```typescript
wss.on('message', async (ws, message) => {
  const event = JSON.parse(message);

  if (event.type === 'chat_message') {
    const msg = event.data;

    // Save to database
    await database.saveChatMessage({
      id: msg.id,
      session_id: msg.session_id,
      author: msg.author,
      author_name: msg.author_name,
      text: msg.text,
      timestamp: msg.timestamp,
      channel: 'web',
      read: false,
    });

    // Forward to recipient
    if (msg.author === 'visitor') {
      // Send to admin
      broadcastToAdmins({
        type: 'chat_message',
        data: msg,
      });
    } else {
      // Send to visitor
      const visitorWs = findVisitorSocket(msg.session_id);
      if (visitorWs) {
        visitorWs.send(JSON.stringify({
          type: 'chat_message',
          data: msg,
        }));
      }
    }
  }
});
```

**Deliverable:** All messages saved to database

---

### 3.5 Chat History Retrieval

**API Endpoint:**

#### `GET /api/contact/chat/:session_id`

**Response:**
```json
{
  "session_id": "vis_01hmexz5kz2q9w3n0y7g8r6ktb",
  "messages": [
    {
      "id": "msg_01hmexz5kz2q9w3n0y7g8r6ktb",
      "author": "admin",
      "author_name": "Support",
      "text": "Hi! How can I help you?",
      "timestamp": "2025-10-22T10:30:00Z",
      "read": true
    },
    {
      "id": "msg_01hmexz5kz2q9w3n0y7g8r6ktc",
      "author": "visitor",
      "author_name": "Jane Doe",
      "text": "I have a question about pricing.",
      "timestamp": "2025-10-22T10:31:00Z",
      "read": true
    }
  ],
  "count": 2
}
```

**Implementation:**
```typescript
app.get("/api/contact/chat/:session_id", async (req: Request, res: Response) => {
  const { session_id } = req.params;
  const limit = parseInt(req.query.limit as string) || 100;
  const offset = parseInt(req.query.offset as string) || 0;

  const messages = await database.getChatMessages(session_id, limit, offset);

  res.json({
    session_id,
    messages,
    count: messages.length,
  });
});
```

**Deliverable:** Chat history API endpoint

---

### 3.6 Read Receipts

**Read Receipt Flow:**
1. Visitor receives message from admin
2. Visitor scrolls message into view
3. Frontend sends `message_read` event via WebSocket
4. Backend updates `read: true` in database
5. Backend notifies admin via WebSocket
6. Admin sees "✓✓" (double checkmark)

**Frontend Implementation:**
```typescript
useEffect(() => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const messageId = entry.target.getAttribute('data-message-id');
        markAsRead(messageId);
      }
    });
  });

  document.querySelectorAll('.message[data-unread="true"]').forEach(el => {
    observer.observe(el);
  });

  return () => observer.disconnect();
}, [messages]);

function markAsRead(messageId: string) {
  ws.send({
    type: 'message_read',
    data: { message_id: messageId },
  });
}
```

**Backend Handler:**
```typescript
wss.on('message', async (ws, message) => {
  const event = JSON.parse(message);

  if (event.type === 'message_read') {
    const { message_id } = event.data;

    // Update database
    await database.markMessageAsRead(message_id);

    // Notify admin
    broadcastToAdmins({
      type: 'message_read',
      data: { message_id },
    });
  }
});
```

**Deliverable:** Working read receipts

---

### Phase 3 Testing Checklist

- [ ] Visitor can send message → admin receives instantly
- [ ] Admin can reply → visitor receives instantly
- [ ] Typing indicators work both ways
- [ ] Chat history loads on reconnect
- [ ] Multiple simultaneous chats work
- [ ] Read receipts update correctly
- [ ] Unread badges show correct count
- [ ] Sound notification plays on new message
- [ ] Messages persist in database
- [ ] WebSocket reconnection preserves chat

**Phase 3 Deliverables:**
1. ✅ Chat widget for visitors
2. ✅ Multi-chat admin panel
3. ✅ Typing indicators
4. ✅ Message persistence
5. ✅ Chat history retrieval
6. ✅ Read receipts

---

## Phase 4: WebRTC Video (Week 4)

**Goal:** Enable face-to-face video calls between admin and visitor

**Status:** ⏳ Not Started
**Priority:** 🟡 Medium - Advanced feature
**Estimated Time:** 7-10 days
**Dependencies:** Phase 1, Phase 3 (chat for signaling)

### 4.1 WebRTC Signaling Server

**WebSocket Events for WebRTC:**

```typescript
// Admin initiates call → Visitor
{
  type: 'video_call_request',
  data: {
    session_id: 'vis_123',
    admin_name: 'Alex',
    admin_id: 'admin_456'
  }
}

// Visitor accepts call → Admin
{
  type: 'video_call_accept',
  data: {
    session_id: 'vis_123',
    accepted: true
  }
}

// Visitor declines call → Admin
{
  type: 'video_call_decline',
  data: {
    session_id: 'vis_123',
    declined: true
  }
}

// WebRTC SDP Offer (Admin → Visitor)
{
  type: 'webrtc_offer',
  data: {
    session_id: 'vis_123',
    sdp: '...'  // SDP offer string
  }
}

// WebRTC SDP Answer (Visitor → Admin)
{
  type: 'webrtc_answer',
  data: {
    session_id: 'vis_123',
    sdp: '...'  // SDP answer string
  }
}

// ICE Candidate exchange (bidirectional)
{
  type: 'ice_candidate',
  data: {
    session_id: 'vis_123',
    candidate: {...}  // ICE candidate object
  }
}

// Call ended (either party)
{
  type: 'video_call_ended',
  data: {
    session_id: 'vis_123',
    ended_by: 'admin' | 'visitor'
  }
}
```

**Backend Signaling Handler:**
```typescript
wss.on('message', (ws, message) => {
  const event = JSON.parse(message);

  switch (event.type) {
    case 'video_call_request':
      // Forward to visitor
      const visitorWs = findVisitorSocket(event.data.session_id);
      if (visitorWs) {
        visitorWs.send(JSON.stringify(event));
      }
      break;

    case 'video_call_accept':
    case 'video_call_decline':
      // Forward to admin
      broadcastToAdmins(event);
      break;

    case 'webrtc_offer':
      // Forward offer to visitor
      const visitorWs = findVisitorSocket(event.data.session_id);
      if (visitorWs) {
        visitorWs.send(JSON.stringify(event));
      }
      break;

    case 'webrtc_answer':
      // Forward answer to admin
      broadcastToAdmins(event);
      break;

    case 'ice_candidate':
      // Forward ICE candidate to appropriate party
      if (event.data.from === 'admin') {
        const visitorWs = findVisitorSocket(event.data.session_id);
        if (visitorWs) visitorWs.send(JSON.stringify(event));
      } else {
        broadcastToAdmins(event);
      }
      break;

    case 'video_call_ended':
      // Notify both parties
      const visitorWs = findVisitorSocket(event.data.session_id);
      if (visitorWs) visitorWs.send(JSON.stringify(event));
      broadcastToAdmins(event);
      break;
  }
});
```

**Deliverable:** WebRTC signaling infrastructure

---

### 4.2 STUN/TURN Server Configuration

**WebRTC Configuration:**
```typescript
const rtcConfig: RTCConfiguration = {
  iceServers: [
    // Public Google STUN servers
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },

    // Optional: TURN server for NAT traversal
    // {
    //   urls: 'turn:turnserver.example.com:3478',
    //   username: 'username',
    //   credential: 'password'
    // }
  ],
  iceCandidatePoolSize: 10,
};
```

**TURN Server Setup (Optional):**
- Use coturn open-source TURN server
- Or use managed service (Twilio, Vonage)
- Required for restrictive NAT environments
- Fallback if STUN fails

**Environment Variables:**
```bash
TURN_SERVER_URL=turn:turnserver.example.com:3478
TURN_USERNAME=username
TURN_PASSWORD=password
```

**Deliverable:** STUN/TURN configuration

---

### 4.3 Admin Video Call UI

**File:** `contact-app/src/components/admin/VideoCallPanel.tsx`

**Requirements:**
- "Video Call" button on each visitor card
- Initiate call request
- Video preview (local camera)
- Remote video stream (visitor)
- Call controls: mute, camera off, end call
- Connection status indicator

**Implementation:**
```typescript
interface VideoCallPanelProps {
  sessionId: string;
  visitorName: string;
  onEndCall: () => void;
}

function VideoCallPanel({ sessionId, visitorName, onEndCall }: VideoCallPanelProps) {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [peerConnection, setPeerConnection] = useState<RTCPeerConnection | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [connectionState, setConnectionState] = useState<string>('new');

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const ws = useWebSocket('ws://localhost:9600');

  // Initialize media and peer connection
  useEffect(() => {
    initializeCall();

    return () => {
      cleanupCall();
    };
  }, []);

  const initializeCall = async () => {
    try {
      // Get user media (camera + mic)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      setLocalStream(stream);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      // Create peer connection
      const pc = new RTCPeerConnection(rtcConfig);

      // Add local tracks to peer connection
      stream.getTracks().forEach(track => {
        pc.addTrack(track, stream);
      });

      // Handle remote stream
      pc.ontrack = (event) => {
        setRemoteStream(event.streams[0]);
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0];
        }
      };

      // Handle ICE candidates
      pc.onicecandidate = (event) => {
        if (event.candidate) {
          ws.send({
            type: 'ice_candidate',
            data: {
              session_id: sessionId,
              candidate: event.candidate,
              from: 'admin',
            },
          });
        }
      };

      // Monitor connection state
      pc.onconnectionstatechange = () => {
        setConnectionState(pc.connectionState);
        if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
          onEndCall();
        }
      };

      setPeerConnection(pc);

      // Create and send offer
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      ws.send({
        type: 'webrtc_offer',
        data: {
          session_id: sessionId,
          sdp: offer.sdp,
        },
      });

    } catch (error) {
      console.error('Failed to initialize call:', error);
      alert('Failed to access camera/microphone');
    }
  };

  // Listen for WebRTC answer
  useEffect(() => {
    ws.on('webrtc_answer', async (data) => {
      if (data.session_id === sessionId && peerConnection) {
        const answer = new RTCSessionDescription({
          type: 'answer',
          sdp: data.sdp,
        });
        await peerConnection.setRemoteDescription(answer);
      }
    });

    ws.on('ice_candidate', async (data) => {
      if (data.session_id === sessionId && peerConnection) {
        await peerConnection.addIceCandidate(new RTCIceCandidate(data.candidate));
      }
    });

    return () => {
      ws.off('webrtc_answer');
      ws.off('ice_candidate');
    };
  }, [peerConnection, ws]);

  const toggleMute = () => {
    if (localStream) {
      localStream.getAudioTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsMuted(!isMuted);
    }
  };

  const toggleCamera = () => {
    if (localStream) {
      localStream.getVideoTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsCameraOff(!isCameraOff);
    }
  };

  const endCall = () => {
    ws.send({
      type: 'video_call_ended',
      data: {
        session_id: sessionId,
        ended_by: 'admin',
      },
    });

    cleanupCall();
    onEndCall();
  };

  const cleanupCall = () => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
    }
    if (peerConnection) {
      peerConnection.close();
    }
  };

  return (
    <div className="video-call-panel">
      <div className="video-container">
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className="remote-video"
        />
        <video
          ref={localVideoRef}
          autoPlay
          playsInline
          muted
          className="local-video-preview"
        />
      </div>

      <div className="call-controls">
        <button onClick={toggleMute}>
          {isMuted ? '🔇 Unmute' : '🔊 Mute'}
        </button>
        <button onClick={toggleCamera}>
          {isCameraOff ? '📹 Camera On' : '📷 Camera Off'}
        </button>
        <button onClick={endCall} className="end-call">
          📞 End Call
        </button>
      </div>

      <div className="connection-status">
        Status: {connectionState}
      </div>
    </div>
  );
}
```

**Deliverable:** Admin video call interface

---

### 4.4 Visitor Incoming Call UI

**File:** `contact-app/src/components/IncomingCallModal.tsx`

**Requirements:**
- Modal appears when admin initiates call
- Show admin name/photo
- Accept/Decline buttons
- Ring sound effect
- Timeout after 30 seconds (auto-decline)

**Implementation:**
```typescript
interface IncomingCallModalProps {
  adminName: string;
  onAccept: () => void;
  onDecline: () => void;
}

function IncomingCallModal({ adminName, onAccept, onDecline }: IncomingCallModalProps) {
  const [timeLeft, setTimeLeft] = useState(30);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    // Play ring sound
    audioRef.current?.play();

    // Countdown timer
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          onDecline(); // Auto-decline after timeout
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(interval);
      audioRef.current?.pause();
    };
  }, []);

  return (
    <div className="modal-overlay">
      <div className="incoming-call-modal">
        <h2>📞 Incoming Call</h2>
        <p className="caller-name">{adminName} is calling...</p>
        <p className="timer">{timeLeft} seconds</p>

        <div className="call-actions">
          <button onClick={onAccept} className="accept-btn">
            ✅ Accept
          </button>
          <button onClick={onDecline} className="decline-btn">
            ❌ Decline
          </button>
        </div>
      </div>

      <audio ref={audioRef} loop>
        <source src="/sounds/ring.mp3" type="audio/mpeg" />
      </audio>
    </div>
  );
}
```

**Visitor Call Handling:**
```typescript
// In main App component
const [incomingCall, setIncomingCall] = useState<any>(null);
const [isOnCall, setIsOnCall] = useState(false);

useEffect(() => {
  ws.on('video_call_request', (data) => {
    setIncomingCall(data);
  });

  return () => ws.off('video_call_request');
}, []);

const acceptCall = () => {
  ws.send({
    type: 'video_call_accept',
    data: {
      session_id: sessionId,
      accepted: true,
    },
  });

  setIncomingCall(null);
  setIsOnCall(true);
};

const declineCall = () => {
  ws.send({
    type: 'video_call_decline',
    data: {
      session_id: sessionId,
      declined: true,
    },
  });

  setIncomingCall(null);
};

// Render
{incomingCall && (
  <IncomingCallModal
    adminName={incomingCall.admin_name}
    onAccept={acceptCall}
    onDecline={declineCall}
  />
)}

{isOnCall && (
  <VideoCall
    sessionId={sessionId}
    onEndCall={() => setIsOnCall(false)}
  />
)}
```

**Deliverable:** Incoming call modal for visitors

---

### 4.5 VideoCall Component (Visitor)

**File:** `contact-app/src/components/VideoCall.tsx`

**Similar to admin implementation but as visitor (answerer):**

```typescript
function VideoCall({ sessionId, onEndCall }: VideoCallProps) {
  // ... similar setup to admin ...

  // Listen for WebRTC offer
  useEffect(() => {
    ws.on('webrtc_offer', async (data) => {
      if (data.session_id === sessionId && peerConnection) {
        // Set remote description (offer)
        const offer = new RTCSessionDescription({
          type: 'offer',
          sdp: data.sdp,
        });
        await peerConnection.setRemoteDescription(offer);

        // Create answer
        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);

        // Send answer back
        ws.send({
          type: 'webrtc_answer',
          data: {
            session_id: sessionId,
            sdp: answer.sdp,
          },
        });
      }
    });

    return () => ws.off('webrtc_offer');
  }, [peerConnection]);

  // ... rest similar to admin ...
}
```

**Deliverable:** Video call component for visitors

---

### 4.6 Screen Sharing (Optional)

**Add Screen Share Capability:**
```typescript
const startScreenShare = async () => {
  try {
    const screenStream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: false,
    });

    // Replace video track
    const screenTrack = screenStream.getVideoTracks()[0];
    const sender = peerConnection
      .getSenders()
      .find(s => s.track?.kind === 'video');

    if (sender) {
      sender.replaceTrack(screenTrack);
    }

    // Stop screen share when track ends
    screenTrack.onended = () => {
      stopScreenShare();
    };

    setIsScreenSharing(true);
  } catch (error) {
    console.error('Screen share failed:', error);
  }
};

const stopScreenShare = async () => {
  // Switch back to camera
  const cameraTrack = localStream?.getVideoTracks()[0];
  const sender = peerConnection
    .getSenders()
    .find(s => s.track?.kind === 'video');

  if (sender && cameraTrack) {
    sender.replaceTrack(cameraTrack);
  }

  setIsScreenSharing(false);
};
```

**Deliverable:** Screen sharing feature

---

### 4.7 Call Recording (Optional)

**MediaRecorder Implementation:**
```typescript
const [recorder, setRecorder] = useState<MediaRecorder | null>(null);
const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);

const startRecording = () => {
  if (!remoteStream) return;

  const mediaRecorder = new MediaRecorder(remoteStream);

  mediaRecorder.ondataavailable = (event) => {
    if (event.data.size > 0) {
      setRecordedChunks(prev => [...prev, event.data]);
    }
  };

  mediaRecorder.start();
  setRecorder(mediaRecorder);
};

const stopRecording = () => {
  if (recorder) {
    recorder.stop();

    recorder.onstop = async () => {
      const blob = new Blob(recordedChunks, { type: 'video/webm' });

      // Upload to server
      const formData = new FormData();
      formData.append('recording', blob, `call_${sessionId}.webm`);

      await fetch('/api/contact/upload-recording', {
        method: 'POST',
        body: formData,
      });
    };
  }
};
```

**Deliverable:** Call recording capability

---

### Phase 4 Testing Checklist

- [ ] Admin can initiate call successfully
- [ ] Visitor receives call request within 3 seconds
- [ ] Accept call → video/audio connection establishes
- [ ] Decline call → admin receives notification
- [ ] Both parties see video streams
- [ ] Mute/unmute works correctly
- [ ] Camera on/off works correctly
- [ ] End call works from either side
- [ ] Connection survives brief network issues
- [ ] Works on Chrome, Firefox, Safari
- [ ] Works on mobile browsers
- [ ] STUN servers provide connectivity
- [ ] Screen sharing works (optional)
- [ ] Call recording works (optional)

**Phase 4 Deliverables:**
1. ✅ WebRTC signaling server
2. ✅ STUN/TURN configuration
3. ✅ Admin video call UI
4. ✅ Visitor incoming call modal
5. ✅ Video call component
6. ✅ Screen sharing (optional)
7. ✅ Call recording (optional)

---

## Phase 5: Admin "Pop-In" (Week 5)

**Goal:** Admin can appear in visitor's browser without explicit accept

**Status:** ⏳ Not Started
**Priority:** 🟢 Low - Nice-to-have feature
**Estimated Time:** 3-5 days
**Dependencies:** Phase 4 (WebRTC)

### 5.1 Auto-Accept Mechanism

**Strategy:**
- Admin clicks "Pop In" button
- Visitor sees small notification: "Your agent is joining..."
- Video automatically starts (no accept dialog)
- Visitor can close/minimize at any time

**Privacy Considerations:**
- Must have clear privacy policy
- Visitor sees notification before video starts
- Visitor has full control to close
- No recording without explicit consent

**Implementation:**
```typescript
// Admin clicks "Pop In"
function popInToVisitor(sessionId: string) {
  ws.send({
    type: 'admin_pop_in',
    data: {
      session_id: sessionId,
      admin_name: 'Alex',
      admin_id: 'admin_123',
    },
  });
}

// Visitor receives pop-in event
ws.on('admin_pop_in', (data) => {
  // Show brief notification (2 seconds)
  showNotification(`${data.admin_name} is joining...`);

  setTimeout(() => {
    // Auto-start video connection
    initiateVideoCall(data);
  }, 2000);
});
```

**Deliverable:** Auto-accept pop-in mechanism

---

### 5.2 Corner Video Overlay

**File:** `contact-app/src/components/PopInOverlay.tsx`

**Requirements:**
- Small video window (200x150px)
- Bottom-right corner placement
- Draggable to other corners
- Minimize/maximize buttons
- Close button (X)
- Smooth animations

**UI Design:**
```
┌──────────────────┐
│  [─] [□] [×]     │
│                  │
│   Admin Video    │
│                  │
│    👤            │
│                  │
└──────────────────┘
     ^ Draggable
```

**Implementation:**
```typescript
function PopInOverlay({ adminName, stream, onClose, onMinimize }: PopInOverlayProps) {
  const [position, setPosition] = useState({ x: window.innerWidth - 220, y: window.innerHeight - 200 });
  const [isDragging, setIsDragging] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const handleDragStart = (e: React.MouseEvent) => {
    setIsDragging(true);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  const handleDrag = (e: React.MouseEvent) => {
    if (isDragging) {
      setPosition({
        x: e.clientX,
        y: e.clientY,
      });
    }
  };

  if (isMinimized) {
    return (
      <div className="pop-in-minimized" style={{ left: position.x, top: position.y }}>
        <button onClick={() => setIsMinimized(false)}>
          👤 {adminName}
        </button>
      </div>
    );
  }

  return (
    <div
      className="pop-in-overlay"
      style={{ left: position.x, top: position.y }}
      onMouseDown={handleDragStart}
      onMouseUp={handleDragEnd}
      onMouseMove={handleDrag}
    >
      <div className="pop-in-header">
        <button onClick={() => setIsMinimized(true)}>─</button>
        <button onClick={onClose}>×</button>
      </div>

      <video
        ref={videoRef}
        autoPlay
        playsInline
        className="pop-in-video"
      />

      <div className="pop-in-name">{adminName}</div>
    </div>
  );
}
```

**CSS Animations:**
```css
.pop-in-overlay {
  position: fixed;
  width: 200px;
  height: 150px;
  border: 2px solid #0176D3;
  border-radius: 8px;
  background: #000;
  z-index: 9999;
  animation: slideIn 0.5s ease-out;
}

@keyframes slideIn {
  from {
    transform: translateY(100px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}
```

**Deliverable:** Draggable pop-in video overlay

---

### 5.3 Smooth Entrance Animation

**Animation Sequence:**
1. Notification appears: "Your agent is joining..."
2. Small video box slides in from bottom-right
3. Subtle bounce effect
4. Admin waves (optional - could detect gesture)

**Implementation:**
```typescript
function PopInOverlay() {
  const [animationState, setAnimationState] = useState<'entering' | 'visible' | 'exiting'>('entering');

  useEffect(() => {
    // Entrance animation
    setTimeout(() => setAnimationState('visible'), 500);
  }, []);

  return (
    <div className={`pop-in-overlay ${animationState}`}>
      {/* ... video content ... */}
    </div>
  );
}
```

**CSS:**
```css
.pop-in-overlay.entering {
  animation: popIn 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
}

@keyframes popIn {
  0% {
    transform: scale(0) translateY(100px);
    opacity: 0;
  }
  50% {
    transform: scale(1.1) translateY(-10px);
  }
  100% {
    transform: scale(1) translateY(0);
    opacity: 1;
  }
}
```

**Sound Effect:**
```typescript
function playPopInSound() {
  const audio = new Audio('/sounds/pop-in.mp3');
  audio.volume = 0.3;
  audio.play();
}
```

**Deliverable:** Polished entrance animation

---

### 5.4 Visitor Controls

**Requirements:**
- Close button (X) - ends call completely
- Minimize button (─) - shrinks to icon
- Restore button - expand from minimized
- Drag to reposition
- Optional: Resize handle

**Minimized State:**
```typescript
function MinimizedPopIn({ adminName, onClick }: MinimizedPopInProps) {
  return (
    <div className="pop-in-minimized" onClick={onClick}>
      <div className="avatar">👤</div>
      <span>{adminName}</span>
      <span className="pulse">●</span> {/* Live indicator */}
    </div>
  );
}
```

**CSS:**
```css
.pop-in-minimized {
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: #0176D3;
  color: white;
  padding: 10px 15px;
  border-radius: 25px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.pulse {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
```

**Deliverable:** Full visitor controls

---

### 5.5 Screen Share During Pop-In

**Implementation:**
- Admin can share screen while in pop-in mode
- Video switches from camera to screen
- Visitor sees admin's screen in pop-in window
- Auto-resize to fit screen content

**Button in Admin UI:**
```typescript
<button onClick={startScreenShareInPopIn}>
  📺 Share Screen
</button>
```

**Auto-Resize:**
```typescript
function PopInOverlay({ stream }: PopInOverlayProps) {
  const [isScreenShare, setIsScreenShare] = useState(false);

  useEffect(() => {
    // Detect if stream is screen share
    const videoTrack = stream?.getVideoTracks()[0];
    if (videoTrack) {
      const settings = videoTrack.getSettings();
      setIsScreenShare(settings.displaySurface === 'monitor');
    }
  }, [stream]);

  return (
    <div
      className="pop-in-overlay"
      style={{
        width: isScreenShare ? '400px' : '200px',
        height: isScreenShare ? '300px' : '150px',
      }}
    >
      {/* ... video ... */}
    </div>
  );
}
```

**Deliverable:** Screen sharing in pop-in

---

### Phase 5 Testing Checklist

- [ ] Admin clicks "Pop In" → visitor sees notification
- [ ] Video appears in 2 seconds
- [ ] Entrance animation is smooth
- [ ] Visitor can close pop-in
- [ ] Visitor can minimize pop-in
- [ ] Visitor can restore from minimized
- [ ] Dragging works smoothly
- [ ] Screen share in pop-in works
- [ ] Pop-in doesn't block important page content
- [ ] Works on mobile (responsive)

**Phase 5 Deliverables:**
1. ✅ Auto-accept mechanism
2. ✅ Corner video overlay
3. ✅ Smooth entrance animation
4. ✅ Visitor controls (close/minimize)
5. ✅ Screen share in pop-in

---

## Phase 6: Polish & Production (Week 6)

**Goal:** Production-ready with analytics and integrations

**Status:** ⏳ Not Started
**Priority:** 🟡 Medium - Makes it production-grade
**Estimated Time:** 5-7 days
**Dependencies:** Phases 1-3 complete

### 6.1 Analytics Dashboard

**File:** `contact-app/src/pages/AnalyticsDashboard.tsx`

**Metrics to Track:**

**Visitor Metrics:**
- Total visitors (today, this week, this month)
- Average session duration
- Bounce rate (% who leave immediately)
- Phone capture rate (% who enter phone)
- Email capture rate (% who enter email)
- Form completion rate (% who submit)

**Engagement Metrics:**
- iMessage send rate (% who get texted)
- iMessage response rate (% who reply)
- Chat initiation rate (% who start chat)
- Video call acceptance rate (% who accept)
- Admin response time (average time to first message)

**Conversion Metrics:**
- Visitor → Lead conversion (%)
- Visitor → Opportunity conversion (%)
- Same-day close rate (%)
- Revenue per visitor

**Database Schema:**
```sql
CREATE TABLE IF NOT EXISTS analytics_events (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,  -- 'visitor_connected', 'phone_captured', 'imessage_sent', etc.
  session_id TEXT,
  timestamp TEXT NOT NULL,
  metadata TEXT,  -- JSON metadata
  created_at TEXT NOT NULL
);

CREATE INDEX idx_analytics_events_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_events_timestamp ON analytics_events(timestamp);
```

**Analytics API:**
```typescript
app.get("/api/analytics/summary", async (req: Request, res: Response) => {
  const { start_date, end_date } = req.query;

  const stats = await database.getAnalyticsSummary(
    start_date as string,
    end_date as string
  );

  res.json({
    visitors: {
      total: stats.total_visitors,
      with_phone: stats.visitors_with_phone,
      with_email: stats.visitors_with_email,
      phone_capture_rate: stats.visitors_with_phone / stats.total_visitors,
    },
    engagement: {
      imessages_sent: stats.imessages_sent,
      imessage_response_rate: stats.imessage_responses / stats.imessages_sent,
      chats_initiated: stats.chats_initiated,
      video_calls: stats.video_calls_accepted,
    },
    conversion: {
      leads_created: stats.leads_created,
      opportunities_created: stats.opportunities_created,
      conversion_rate: stats.leads_created / stats.total_visitors,
    },
    performance: {
      avg_response_time: stats.avg_response_time_seconds,
      avg_imessage_delivery_time: stats.avg_imessage_delivery_seconds,
    },
  });
});
```

**Dashboard UI:**
```typescript
function AnalyticsDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month'>('today');

  useEffect(() => {
    loadStats();
  }, [dateRange]);

  const loadStats = async () => {
    const response = await fetch(`/api/analytics/summary?range=${dateRange}`);
    const data = await response.json();
    setStats(data);
  };

  if (!stats) return <div>Loading...</div>;

  return (
    <div className="analytics-dashboard">
      <h1>Contact App Analytics</h1>

      <div className="date-range-selector">
        <button onClick={() => setDateRange('today')}>Today</button>
        <button onClick={() => setDateRange('week')}>This Week</button>
        <button onClick={() => setDateRange('month')}>This Month</button>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Visitors"
          value={stats.visitors.total}
          icon="👥"
        />
        <StatCard
          title="Phone Capture Rate"
          value={`${(stats.visitors.phone_capture_rate * 100).toFixed(1)}%`}
          icon="📱"
          target={60}
        />
        <StatCard
          title="iMessage Response Rate"
          value={`${(stats.engagement.imessage_response_rate * 100).toFixed(1)}%`}
          icon="💬"
          target={70}
        />
        <StatCard
          title="Conversion Rate"
          value={`${(stats.conversion.conversion_rate * 100).toFixed(1)}%`}
          icon="🎯"
          target={80}
        />
        <StatCard
          title="Avg Response Time"
          value={`${stats.performance.avg_response_time}s`}
          icon="⚡"
          target={10}
        />
        <StatCard
          title="iMessage Delivery"
          value={`${stats.performance.avg_imessage_delivery_time.toFixed(1)}s`}
          icon="📤"
          target={2}
        />
      </div>

      <div className="charts">
        <Chart
          title="Visitors Over Time"
          data={stats.visitors_by_day}
          type="line"
        />
        <Chart
          title="Conversion Funnel"
          data={stats.funnel}
          type="funnel"
        />
      </div>
    </div>
  );
}
```

**Deliverable:** Complete analytics dashboard

---

### 6.2 A/B Testing Framework

**Test Message Templates:**
- Randomly assign visitors to template groups (A, B, C)
- Track response rates per template
- Calculate statistical significance
- Auto-promote winning template

**Database Schema:**
```sql
CREATE TABLE IF NOT EXISTS ab_tests (
  id TEXT PRIMARY KEY,
  test_name TEXT NOT NULL,
  variant_a TEXT NOT NULL,
  variant_b TEXT NOT NULL,
  variant_c TEXT,
  start_date TEXT NOT NULL,
  end_date TEXT,
  status TEXT DEFAULT 'active' CHECK(status IN ('active', 'completed', 'paused'))
);

CREATE TABLE IF NOT EXISTS ab_test_assignments (
  session_id TEXT PRIMARY KEY,
  test_id TEXT NOT NULL,
  variant TEXT NOT NULL,  -- 'A', 'B', 'C'
  assigned_at TEXT NOT NULL,
  FOREIGN KEY (test_id) REFERENCES ab_tests(id)
);

CREATE TABLE IF NOT EXISTS ab_test_results (
  id TEXT PRIMARY KEY,
  test_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  variant TEXT NOT NULL,
  responded BOOLEAN DEFAULT 0,
  response_time_seconds INTEGER,
  converted BOOLEAN DEFAULT 0,
  created_at TEXT NOT NULL,
  FOREIGN KEY (test_id) REFERENCES ab_tests(id)
);
```

**Assignment Logic:**
```typescript
function assignABTestVariant(sessionId: string): string {
  const activeTest = getActiveABTest();
  if (!activeTest) return 'A'; // Default

  // Random assignment (33.3% each for A, B, C)
  const random = Math.random();
  let variant: string;

  if (random < 0.33) variant = 'A';
  else if (random < 0.66) variant = 'B';
  else variant = 'C';

  // Save assignment
  database.saveABTestAssignment({
    session_id: sessionId,
    test_id: activeTest.id,
    variant,
    assigned_at: new Date().toISOString(),
  });

  return variant;
}

function getMessageTemplateForVariant(variant: string): string {
  const templates = {
    A: "👋 Hey{name}! I saw you just entered your number. I'm {admin_name} - here if you need anything!",
    B: "Quick question - what brings you to our contact page today? 😊",
    C: "I'm live right now if you want to jump on a quick call! 📞",
  };

  return templates[variant];
}
```

**Statistical Significance:**
```typescript
function calculateABTestResults(testId: string) {
  const results = database.getABTestResults(testId);

  const variantStats = {
    A: { total: 0, responses: 0, conversions: 0 },
    B: { total: 0, responses: 0, conversions: 0 },
    C: { total: 0, responses: 0, conversions: 0 },
  };

  results.forEach(r => {
    variantStats[r.variant].total++;
    if (r.responded) variantStats[r.variant].responses++;
    if (r.converted) variantStats[r.variant].conversions++;
  });

  // Calculate response rates
  const responseRates = {
    A: variantStats.A.responses / variantStats.A.total,
    B: variantStats.B.responses / variantStats.B.total,
    C: variantStats.C.responses / variantStats.C.total,
  };

  // Chi-square test for significance
  const pValue = chiSquareTest(variantStats);
  const isSignificant = pValue < 0.05;

  return {
    variant_stats: variantStats,
    response_rates: responseRates,
    winner: Object.keys(responseRates).reduce((a, b) =>
      responseRates[a] > responseRates[b] ? a : b
    ),
    is_significant: isSignificant,
    p_value: pValue,
  };
}
```

**Deliverable:** A/B testing system

---

### 6.3 Auto-Responses Based on Time

**Business Hours Configuration:**
```json
{
  "business_hours": {
    "timezone": "America/Los_Angeles",
    "monday": { "start": "09:00", "end": "17:00" },
    "tuesday": { "start": "09:00", "end": "17:00" },
    "wednesday": { "start": "09:00", "end": "17:00" },
    "thursday": { "start": "09:00", "end": "17:00" },
    "friday": { "start": "09:00", "end": "17:00" },
    "saturday": null,
    "sunday": null
  },
  "auto_responses": {
    "outside_hours": "Thanks for reaching out! We're away right now but we'll get back to you first thing tomorrow morning at 9am PT.",
    "weekend": "Thanks for your interest! Our team will respond on Monday morning.",
    "busy": "We're currently assisting other visitors. We'll be with you shortly!",
    "instant": "Hi! I'm here and available. How can I help?"
  }
}
```

**Auto-Response Logic:**
```typescript
function getAutoResponse(): string {
  const now = new Date();
  const config = loadBusinessHoursConfig();

  const dayOfWeek = now.toLocaleDateString('en-US', { weekday: 'lowercase' });
  const currentHour = now.getHours();
  const currentMinutes = now.getMinutes();
  const currentTime = currentHour * 60 + currentMinutes;

  const todayHours = config.business_hours[dayOfWeek];

  // Weekend check
  if (!todayHours) {
    return config.auto_responses.weekend;
  }

  // Parse business hours
  const [startHour, startMin] = todayHours.start.split(':').map(Number);
  const [endHour, endMin] = todayHours.end.split(':').map(Number);
  const startTime = startHour * 60 + startMin;
  const endTime = endHour * 60 + endMin;

  // Outside hours check
  if (currentTime < startTime || currentTime > endTime) {
    return config.auto_responses.outside_hours;
  }

  // Check admin availability
  const activeAdmins = getActiveAdmins();
  if (activeAdmins.length === 0) {
    return config.auto_responses.busy;
  }

  return config.auto_responses.instant;
}
```

**Chat Widget Auto-Response:**
```typescript
// When visitor first opens chat
useEffect(() => {
  if (messages.length === 0) {
    const autoResponse = getAutoResponse();

    // Send auto-response
    ws.send({
      type: 'chat_message',
      data: {
        id: ulid(),
        session_id: sessionId,
        author: 'admin',
        author_name: 'Auto-Response',
        text: autoResponse,
        timestamp: new Date().toISOString(),
      },
    });
  }
}, []);
```

**Deliverable:** Time-based auto-responses

---

### 6.4 CRM Integration

**Auto-Create Lead on Form Submit:**
```typescript
app.post("/api/contact/submit", async (req: Request, res: Response) => {
  const { session_id, name, email, phone, company, message } = req.body;

  // Create Lead entity
  const leadId = idFor('lead');
  const leadEvent = await eventLog.createEvent('create', {
    entity_type: 'lead',
    entity_id: leadId,
    data: {
      id: leadId,
      type: 'lead',
      name,
      email,
      phone,
      company,
      description: message,
      status: 'New',
      source: 'Contact Form',
      rating: 'Hot', // Came through contact form = hot lead
    },
  });

  // Link chat history to lead
  await database.linkChatToLead(session_id, leadId);

  // Create Activity for form submission
  const activityId = idFor('activity');
  await eventLog.createEvent('create', {
    entity_type: 'activity',
    entity_id: activityId,
    data: {
      id: activityId,
      type: 'activity',
      subject: 'Contact Form Submitted',
      description: message,
      related_to: leadId,
      activity_date: new Date().toISOString(),
    },
  });

  res.json({
    success: true,
    lead_id: leadId,
  });
});
```

**Convert Lead to Opportunity:**
```typescript
async function convertLeadToOpportunity(leadId: string, sessionId: string) {
  const lead = await database.getLead(leadId);

  // Create Account
  const accountId = idFor('account');
  await eventLog.createEvent('create', {
    entity_type: 'account',
    entity_id: accountId,
    data: {
      id: accountId,
      type: 'account',
      name: lead.company || lead.name,
      phone: lead.phone,
      website: lead.website,
    },
  });

  // Create Contact
  const contactId = idFor('contact');
  await eventLog.createEvent('create', {
    entity_type: 'contact',
    entity_id: contactId,
    data: {
      id: contactId,
      type: 'contact',
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      account_id: accountId,
    },
  });

  // Create Opportunity
  const opportunityId = idFor('opportunity');
  await eventLog.createEvent('create', {
    entity_type: 'opportunity',
    entity_id: opportunityId,
    data: {
      id: opportunityId,
      type: 'opportunity',
      name: `${lead.company || lead.name} - Deal`,
      account_id: accountId,
      stage: 'Prospecting',
      close_date: addDays(new Date(), 30).toISOString(),
      probability: 10,
    },
  });

  // Update lead status to converted
  await eventLog.createEvent('update', {
    entity_type: 'lead',
    entity_id: leadId,
    changes: {
      status: 'Converted',
      converted_account_id: accountId,
      converted_contact_id: contactId,
      converted_opportunity_id: opportunityId,
    },
  });

  return { accountId, contactId, opportunityId };
}
```

**Deliverable:** CRM integration with auto-lead creation

---

### 6.5 Email Follow-Up Automation

**Trigger Email if No iMessage Response:**
```typescript
// Background job (runs every 5 minutes)
async function checkForFollowUpEmails() {
  // Find visitors who:
  // 1. Were sent iMessage > 30 minutes ago
  // 2. Haven't responded
  // 3. Haven't been sent follow-up email yet

  const visitors = await database.query(`
    SELECT vs.*, iml.sent_at
    FROM visitor_sessions vs
    JOIN imessage_log iml ON vs.id = iml.session_id
    WHERE iml.sent_at < datetime('now', '-30 minutes')
      AND vs.email IS NOT NULL
      AND NOT EXISTS (
        SELECT 1 FROM contact_chat_messages ccm
        WHERE ccm.session_id = vs.id
          AND ccm.author = 'visitor'
          AND ccm.timestamp > iml.sent_at
      )
      AND NOT EXISTS (
        SELECT 1 FROM follow_up_emails fe
        WHERE fe.session_id = vs.id
      )
  `);

  for (const visitor of visitors) {
    await sendFollowUpEmail(visitor);
  }
}

async function sendFollowUpEmail(visitor: VisitorSession) {
  const emailContent = `
    Hi ${visitor.name || 'there'},

    I noticed you were interested in learning more about our services.
    I tried reaching out via text but wanted to follow up here too.

    Here's a quick summary of our chat:
    ${await getChatTranscript(visitor.id)}

    Would you like to schedule a quick call to discuss further?

    Best,
    Your Sales Team
  `;

  await emailService.send({
    to: visitor.email,
    subject: 'Following up on your inquiry',
    body: emailContent,
  });

  // Log email sent
  await database.logFollowUpEmail({
    session_id: visitor.id,
    email: visitor.email,
    sent_at: new Date().toISOString(),
  });
}
```

**Email Template with Chat Transcript:**
```typescript
async function getChatTranscript(sessionId: string): Promise<string> {
  const messages = await database.getChatMessages(sessionId);

  return messages.map(msg =>
    `${msg.author_name}: ${msg.text}`
  ).join('\n');
}
```

**Deliverable:** Email automation system

---

### Phase 6 Testing Checklist

- [ ] Analytics dashboard shows accurate metrics
- [ ] A/B test assigns visitors randomly
- [ ] A/B test calculates winner correctly
- [ ] Auto-responses trigger outside business hours
- [ ] Weekend auto-response works
- [ ] Lead created automatically on form submit
- [ ] Lead conversion to opportunity works
- [ ] Email follow-up sent after 30 min no response
- [ ] Email includes chat transcript
- [ ] All integrations work end-to-end

**Phase 6 Deliverables:**
1. ✅ Analytics dashboard
2. ✅ A/B testing framework
3. ✅ Time-based auto-responses
4. ✅ CRM integration
5. ✅ Email automation

---

## Technical Specifications

### WebSocket Event Reference

Complete list of all WebSocket events:

| Event Type | Direction | Description | Data |
|------------|-----------|-------------|------|
| `visitor_connected` | Client → Server | Visitor lands on page | `{ session_id, page_url, referrer }` |
| `visitor_connected` | Server → Admin | Notify admin of new visitor | `{ session_id, location, ... }` |
| `visitor_disconnected` | Server → Admin | Visitor left page | `{ session_id, duration }` |
| `visitor_field_updated` | Server → Admin | Form field changed | `{ session_id, field, value }` |
| `phone_captured` | Client → Server | Phone number entered | `{ session_id, phone }` |
| `imessage_sent` | Server → Admin | iMessage delivered | `{ session_id, phone, success }` |
| `chat_message` | Bidirectional | Chat message sent | `{ id, session_id, author, text, timestamp }` |
| `visitor_typing` | Client → Server | Visitor typing indicator | `{ session_id, typing: boolean }` |
| `admin_typing` | Server → Client | Admin typing indicator | `{ typing: boolean }` |
| `message_read` | Client → Server | Message read receipt | `{ message_id }` |
| `video_call_request` | Server → Client | Admin initiating call | `{ session_id, admin_name }` |
| `video_call_accept` | Client → Server | Visitor accepted call | `{ session_id, accepted: true }` |
| `video_call_decline` | Client → Server | Visitor declined call | `{ session_id, declined: true }` |
| `webrtc_offer` | Server → Client | WebRTC SDP offer | `{ session_id, sdp }` |
| `webrtc_answer` | Client → Server | WebRTC SDP answer | `{ session_id, sdp }` |
| `ice_candidate` | Bidirectional | WebRTC ICE candidate | `{ session_id, candidate }` |
| `video_call_ended` | Bidirectional | Call terminated | `{ session_id, ended_by }` |
| `admin_pop_in` | Server → Client | Admin pop-in initiated | `{ session_id, admin_name }` |

---

### Database Schema Complete

**Full SQLite Schema:**

```sql
-- Visitor sessions
CREATE TABLE IF NOT EXISTS visitor_sessions (
  id TEXT PRIMARY KEY,
  socket_id TEXT UNIQUE NOT NULL,
  phone TEXT,
  email TEXT,
  name TEXT,
  company TEXT,
  message TEXT,
  connected_at TEXT NOT NULL,
  last_activity TEXT NOT NULL,
  disconnected_at TEXT,
  page_url TEXT NOT NULL,
  referrer TEXT,
  user_agent TEXT,
  ip_address TEXT,
  location_city TEXT,
  location_region TEXT,
  location_country TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  imessage_sent BOOLEAN DEFAULT 0,
  imessage_sent_at TEXT,
  admin_engaged BOOLEAN DEFAULT 0,
  admin_user_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Chat messages
CREATE TABLE IF NOT EXISTS contact_chat_messages (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  author TEXT NOT NULL,
  author_name TEXT NOT NULL,
  text TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'web',
  read BOOLEAN DEFAULT 0,
  created_at TEXT NOT NULL,
  FOREIGN KEY (session_id) REFERENCES visitor_sessions(id)
);

-- iMessage log
CREATE TABLE IF NOT EXISTS imessage_log (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  phone TEXT NOT NULL,
  message TEXT NOT NULL,
  template_id TEXT,
  sent_at TEXT NOT NULL,
  delivery_status TEXT NOT NULL,
  delivery_updated_at TEXT,
  imcp_response TEXT,
  error_message TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (session_id) REFERENCES visitor_sessions(id)
);

-- Analytics events
CREATE TABLE IF NOT EXISTS analytics_events (
  id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  session_id TEXT,
  timestamp TEXT NOT NULL,
  metadata TEXT,
  created_at TEXT NOT NULL
);

-- A/B tests
CREATE TABLE IF NOT EXISTS ab_tests (
  id TEXT PRIMARY KEY,
  test_name TEXT NOT NULL,
  variant_a TEXT NOT NULL,
  variant_b TEXT NOT NULL,
  variant_c TEXT,
  start_date TEXT NOT NULL,
  end_date TEXT,
  status TEXT DEFAULT 'active'
);

CREATE TABLE IF NOT EXISTS ab_test_assignments (
  session_id TEXT PRIMARY KEY,
  test_id TEXT NOT NULL,
  variant TEXT NOT NULL,
  assigned_at TEXT NOT NULL,
  FOREIGN KEY (test_id) REFERENCES ab_tests(id)
);

CREATE TABLE IF NOT EXISTS ab_test_results (
  id TEXT PRIMARY KEY,
  test_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  variant TEXT NOT NULL,
  responded BOOLEAN DEFAULT 0,
  response_time_seconds INTEGER,
  converted BOOLEAN DEFAULT 0,
  created_at TEXT NOT NULL,
  FOREIGN KEY (test_id) REFERENCES ab_tests(id)
);

-- Follow-up emails
CREATE TABLE IF NOT EXISTS follow_up_emails (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  sent_at TEXT NOT NULL,
  opened BOOLEAN DEFAULT 0,
  clicked BOOLEAN DEFAULT 0,
  FOREIGN KEY (session_id) REFERENCES visitor_sessions(id)
);

-- Indexes
CREATE INDEX idx_visitor_sessions_socket_id ON visitor_sessions(socket_id);
CREATE INDEX idx_visitor_sessions_status ON visitor_sessions(status);
CREATE INDEX idx_visitor_sessions_connected_at ON visitor_sessions(connected_at);
CREATE INDEX idx_chat_messages_session_id ON contact_chat_messages(session_id);
CREATE INDEX idx_chat_messages_timestamp ON contact_chat_messages(timestamp);
CREATE INDEX idx_imessage_log_session_id ON imessage_log(session_id);
CREATE INDEX idx_analytics_events_type ON analytics_events(event_type);
CREATE INDEX idx_analytics_events_timestamp ON analytics_events(timestamp);
```

---

### NPM Dependencies

**New packages to install:**

```bash
# WebRTC and real-time
npm install simple-peer          # WebRTC wrapper
npm install socket.io            # Alternative WebSocket (optional)

# Phone number validation
npm install libphonenumber-js    # Phone formatting/validation

# Video/audio
npm install react-webcam         # Camera access helper

# Date/time utilities
npm install date-fns             # Date manipulation

# Charts and analytics
npm install recharts             # Chart library
npm install chart.js react-chartjs-2  # Alternative charts

# Email
npm install nodemailer           # Email sending

# Statistical testing
npm install jstat                # Statistical functions

# GeoIP
npm install geoip-lite           # IP geolocation
```

**Update package.json:**
```json
{
  "dependencies": {
    "simple-peer": "^9.11.1",
    "libphonenumber-js": "^1.10.51",
    "react-webcam": "^7.2.0",
    "date-fns": "^2.30.0",
    "recharts": "^2.10.3",
    "nodemailer": "^6.9.7",
    "jstat": "^1.9.6",
    "geoip-lite": "^1.4.7"
  }
}
```

---

## Risk Assessment & Mitigation

### High-Risk Items

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| "aum" device offline | High | Medium | Health checks, graceful degradation, SMS fallback (Twilio) |
| Tailscale connectivity issues | High | Low | Monitor connection, retry logic, alert on disconnect |
| iMCP unreliable | High | Medium | Fallback to SMS (Twilio), comprehensive testing |
| WebRTC NAT issues | High | Medium | Setup TURN server, test various networks |
| Privacy concerns | High | Low | Clear consent, privacy policy, GDPR compliance |
| Browser permissions | Medium | Medium | Clear instructions, graceful fallbacks |
| High latency | Medium | Low | CDN, WebSocket optimizations, caching |
| Spam/abuse | Medium | Medium | Rate limiting, phone verification, blocklist |

**"aum" Device Monitoring:**
- Implement health check endpoint: `GET /api/imessage/health`
- Check `imessageService.checkConnection()` before sending
- Log all connection failures
- Admin dashboard shows "aum" status indicator
- Fallback to email if "aum" offline for >5 minutes

### Dependencies

**External Services:**
- **iMCP server on "aum"** (Mac with Messages.app)
  - Device: "aum" Mac connected via Tailscale
  - Network: Tailscale mesh VPN
  - Port: 3000 (iMCP server)
  - Hostname: `http://aum:3000` or Tailscale IP
  - Requirement: "aum" must be powered on and connected
- **Tailscale Network**
  - API server must be connected to same Tailscale network
  - Verify connectivity: `ping aum`
  - Check status: `tailscale status`
- STUN/TURN servers (for WebRTC)
- GeoIP service (geoip-lite package)
- Email service (SMTP/nodemailer)

**Infrastructure Requirements:**
- Node.js 20+ on API server
- Tailscale installed and authenticated on API server
- Tailscale installed and authenticated on "aum"
- "aum" device must remain online for iMessage functionality

**Browser Support:**
- Chrome 90+ (recommended)
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Mobile)

---

## Success Metrics & Targets

### Performance Targets

| Metric | Target | Critical? |
|--------|--------|-----------|
| iMessage delivery time | < 2 seconds | ✅ Yes |
| WebSocket latency | < 50ms | ✅ Yes |
| Video call setup time | < 3 seconds | No |
| Admin response time | < 10 seconds | ✅ Yes |
| Page load time | < 1 second | No |

### Engagement Targets

| Metric | Target | Baseline |
|--------|--------|----------|
| Phone capture rate | 60% | Industry: 20% |
| iMessage response rate | 70% | Industry: 30% |
| Video call acceptance | 30% | Industry: 5% |
| Chat engagement | 50% | Industry: 15% |

### Conversion Targets

| Metric | Target | Baseline |
|--------|--------|----------|
| Visitor → Lead | 80% | Industry: 40% |
| Lead → Opportunity | 20% | Industry: 10% |
| Same-day close | 10% | Industry: 2% |

---

## Timeline & Milestones

### Week-by-Week Breakdown

**Week 1: Foundation**
- Day 1-2: Contact form UI + WebSocket
- Day 3-4: Visitor tracking + Admin dashboard
- Day 5: Testing + bug fixes

**Week 2: iMessage Magic**
- Day 1-2: Phone validation + iMCP integration
- Day 3: Auto-send implementation
- Day 4: Message templates
- Day 5: Testing with real phones

**Week 3: Chat System**
- Day 1-2: Chat widget + admin interface
- Day 3: Typing indicators + persistence
- Day 4: Read receipts + history
- Day 5: Testing + polish

**Week 4: WebRTC Video**
- Day 1-2: Signaling server + STUN/TURN
- Day 3-4: Video call UI (both sides)
- Day 5-7: Testing + troubleshooting

**Week 5: Pop-In (Optional)**
- Day 1-2: Auto-accept + overlay
- Day 3: Animations + controls
- Day 4-5: Testing + refinement

**Week 6: Production Polish**
- Day 1-2: Analytics dashboard
- Day 3: A/B testing + auto-responses
- Day 4: CRM integration
- Day 5: Email automation + final testing

### Go-Live Checklist

- [ ] All Phase 1-3 features complete and tested
- [ ] iMCP server running reliably
- [ ] STUN/TURN servers configured
- [ ] Database migrations complete
- [ ] Analytics tracking working
- [ ] Privacy policy updated
- [ ] Admin training completed
- [ ] Monitoring/alerting configured
- [ ] Backup/restore tested
- [ ] Load testing passed (100+ concurrent visitors)
- [ ] Security audit completed
- [ ] Documentation complete

---

## Future Enhancements (Post-Launch)

### Phase 7+: Advanced Features

**AI Assistant Integration:**
- Auto-respond to common questions
- Route complex queries to human admin
- Sentiment analysis on messages
- Smart lead scoring

**Mobile Admin App:**
- iOS/Android app for admins
- Push notifications for new visitors
- Quick reply from phone
- Video calls from mobile

**Advanced Analytics:**
- Heatmaps of form interactions
- Session recordings
- Funnel analysis
- Cohort analysis

**Multi-Language Support:**
- Detect visitor language
- Auto-translate messages
- Multilingual templates

**Integration Expansions:**
- WhatsApp integration
- Slack integration
- Salesforce direct sync
- Zapier/Make.com webhooks

**Co-Browsing:**
- Admin can see visitor's screen
- Guide them through website
- Highlight elements
- Click-through assistance

---

## Event-Sourced Architecture Summary

**IMPORTANT:** This Contact App follows the same event-sourced, filesystem-backed architecture as the rest of FS-CRM.

### Key Principles

1. **Event Log = Single Source of Truth**
   - All actions append events to `vault/_logs/events-YYYY-MM-DD.md`
   - Events are immutable and append-only
   - Complete audit trail of all contact interactions

2. **Markdown Files = Human-Readable Projection**
   - Visitor sessions: `vault/visitors/vis_*.md`
   - Chat transcripts: `vault/contact-chats/cht_*.md`
   - iMessage logs: `vault/imessages/ims_*.md`
   - All files have YAML frontmatter + markdown body
   - Obsidian-compatible for viewing in graph

3. **SQLite Database = Queryable Projection**
   - Database is synced by worker from event log
   - Never write to database directly from API
   - Database can be rebuilt from events anytime

4. **Worker Process = Sync Engine**
   - Watches event log for new events
   - Applies events to both markdown and SQLite
   - Handles git commits for markdown files
   - Single point of truth application

### Event Flow Example

**Visitor connects:**
```
1. Frontend → POST /api/contact/visitor-connect
2. API creates event → vault/_logs/events-2025-10-22.md
3. Worker picks up event
4. Worker creates:
   - vault/visitors/vis_abc123.md (markdown)
   - Row in visitor_sessions table (SQLite)
   - Git commit
5. WebSocket notifies admin dashboard
```

**Visitor enters phone number:**
```
1. Frontend → onBlur → WebSocket message
2. API creates update event → event log
3. Worker picks up event
4. Worker updates:
   - vault/visitors/vis_abc123.md frontmatter
   - visitor_sessions table
   - Appends to timeline in markdown body
   - Git commit
5. WebSocket notifies admin
6. Auto-trigger iMessage send (Phase 2)
```

**Chat message sent:**
```
1. Frontend → WebSocket message
2. API creates event → event log
3. Worker picks up event
4. Worker creates/updates:
   - vault/contact-chats/cht_xyz789.md
   - contact_chat_messages table
   - Git commit
5. WebSocket delivers to recipient
```

### Benefits of This Architecture

✅ **Complete Audit Trail** — Every interaction logged forever
✅ **Time-Travel Queries** — Rebuild state from any point
✅ **Human-Readable** — Markdown files viewable in Obsidian
✅ **Version Controlled** — Git history of all changes
✅ **Rebuildable** — SQLite can be regenerated from events
✅ **Portable** — Markdown files are portable data format
✅ **Consistent** — Same architecture as rest of FS-CRM

### Implementation Checklist

Phase 1 must include:
- [ ] Add new entity types to `src/index.ts` (visitor-session, contact-chat, imessage-log)
- [ ] Update `KIND_DIR` mapping
- [ ] Update `idFor()` with new prefixes
- [ ] Update `ensureVault()` to create new directories
- [ ] Add worker event handlers in `src/worker.ts`
- [ ] Add database methods in `src/lib/database.ts`
- [ ] Create JSON schemas in `vault/_schemas/`
- [ ] Test event creation → worker sync → markdown/SQLite

**Remember:** Never write directly to database from API endpoints. Always create events!

---

## Conclusion

This plan transforms a traditional contact form into a revolutionary real-time engagement platform. The key innovation—instant iMessage delivery before form submission—creates a "wow" moment that dramatically increases conversion.

**The event-sourced architecture ensures:**
- Complete audit trail of all visitor interactions
- Human-readable records in Obsidian-compatible markdown
- Queryable database for admin dashboard
- Version-controlled history via git

**Recommended Approach:**
1. Start with Phase 1 (Foundation) - ASAP
   - Include entity type setup and worker handlers
2. Move immediately to Phase 2 (iMessage) - Core differentiator
3. Parallel Phase 3 (Chat) while finalizing Phase 2
   - Chat will also be event-sourced with markdown transcripts
4. Phase 4 (WebRTC) if time permits
5. Skip Phase 5 (Pop-In) initially - nice-to-have
6. Phase 6 (Polish) before production launch

**Total Timeline:** 4-6 weeks to MVP (Phases 1-3 + 6)

**Let's build the contact form that makes people say "How is that even possible?!"**

---

**Document Version:** 1.1 (Updated for Event-Sourced Architecture)
**Last Updated:** 2025-10-23
**Author:** Implementation Planning Team
**Status:** Ready for Development
