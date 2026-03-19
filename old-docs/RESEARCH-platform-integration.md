# Platform Integration Research

## Executive Summary

**Question**: Can we integrate c-app, ci-app, and ai-app with the main CRM API server (port 9600)?

**Answer**: **Yes, absolutely!** In fact, many apps already use this pattern successfully. The integration difficulty is **LOW to MEDIUM** depending on the app's functionality.

**Benefits**:
- ✅ Single unified API layer
- ✅ Shared authentication (Supabase)
- ✅ Centralized business logic
- ✅ Easier deployment and scaling
- ✅ Consistent data access patterns
- ✅ Reduced code duplication

---

## Current Architecture

### Two Distinct Patterns

#### Pattern 1: Standalone Socket.IO Apps (Legacy Pattern)

These apps run **independent backend servers** with Socket.IO:

| App | Port | Backend | Purpose |
|-----|------|---------|---------|
| **c-app** | 5004 | server.js | 3D molecular viewer (3Dmol.js) + chat |
| **ci-app** | 5003 | server.js | Discord-style chat + markdown viewer |
| **ai-app** | 5002 | server.js | Molecular viewer (Molstar) + Cohere AI chat |

**Characteristics**:
- Each has its own Express server
- Each uses Socket.IO for real-time communication
- Each serves static React app + API routes
- Each manages its own user sessions
- Deployed to subdomains (c.doi.bio, ci.doi.bio, ai.doi.bio)

#### Pattern 2: API-Connected Apps (Modern Pattern)

These apps are **frontend-only** and connect to the main CRM API (port 9600):

| App | Purpose | API Connection |
|-----|---------|----------------|
| **comms-app** | Slack-like chat | WebSocket: ws://localhost:9600 |
| **leads-app** | Lead management | REST: http://localhost:9600/api/... |
| **contact-app** | Contact management | REST API |
| **earn-app** | Earnings tracking | REST API |
| **docs-app** | Documentation viewer | REST API |
| **tables-app** | Table/grid views | REST API |
| **search-app** | Search interface | REST API |
| **es-app** | Elasticsearch interface | REST API |
| **email-app** | Email integration | REST API |
| **analytics-app** | Analytics | REST API |
| **vid-app** | Video preview | REST API |
| **root-app** | Root landing page | REST API |
| **login-app** | Authentication | Supabase + API |

**Characteristics**:
- Frontend-only (React + Vite + TypeScript)
- No backend server code
- Connect to unified CRM API on port 9600
- Shared authentication via Supabase
- Deployed as static files served by nginx

### Main CRM API Server (Port 9600)

Located in `src/api.ts`, this is the **unified backend** that powers the modern apps:

**Features**:
- Express REST API + WebSocket Server
- Event-sourced CRM architecture
- SQLite database (`vault/crm.db`)
- Real-time messaging (channels + DMs)
- Cohere AI integration
- Metrics and analytics
- Import/export services
- Webhook handling
- Query service for complex queries

**Endpoints**:
```
GET  /health                        # Health check
GET  /api/metrics                   # System metrics
GET  /api/entities/:type            # Get entities (accounts, contacts, etc.)
POST /api/events                    # Create events
GET  /api/events                    # Get events
GET  /api/channels                  # Get channels
POST /api/channels                  # Create channel
GET  /api/channels/:id/messages     # Get messages
POST /api/channels/:id/messages     # Send message
POST /api/ai/chat                   # AI chat (SSE streaming)
...and many more
```

**WebSocket Events**:
```
message          # New chat message
user-joined      # User connected
user-left        # User disconnected
typing           # User typing indicator
```

---

## Integration Assessment

### Complexity Analysis

#### c-app (3D Molecular Viewer)

**Current Backend Functions**:
- Serve PDB files from filesystem (`get_pdb()`)
- Manage user sessions (auto-generated usernames)
- Broadcast chat messages via Socket.IO
- Handle `open <pdb_id>` commands
- Serve markdown content

**Migration Difficulty**: **MEDIUM**

**Required Changes**:
1. Add PDB file serving to main API
2. Move user session management to main API
3. Replace Socket.IO with WebSocket client (connects to port 9600)
4. Add molecular viewer commands to API

**Pros**:
- Shared authentication
- Centralized user management
- Can integrate with CRM (link structures to contacts/accounts)

**Cons**:
- PDB file serving is specific to this app
- 3Dmol.js viewer commands need custom handling

#### ci-app (Chat + Markdown Viewer)

**Current Backend Functions**:
- Serve markdown files from filesystem
- Save markdown content
- User session management
- Socket.IO chat broadcasting
- Handle `load <pdb_id>` commands (same as c-app)

**Migration Difficulty**: **LOW**

**Required Changes**:
1. Move markdown file serving to main API
2. Add markdown save endpoint to API
3. Replace Socket.IO with WebSocket client
4. Reuse existing chat infrastructure

**Pros**:
- Main API already has markdown/file handling
- Chat infrastructure already exists
- Very straightforward migration

**Cons**:
- Minimal - this is the easiest to migrate

#### ai-app (AI + Molecular Viewer)

**Current Backend Functions**:
- Serve PDB files from filesystem
- Serve markdown content from `/Users/sness/data/doi/ai/*.md`
- Cohere AI chat integration (tool calling)
- Socket.IO streaming responses
- Tools: `get_pdb()`, `get_markdown_content()`
- User session management

**Migration Difficulty**: **MEDIUM**

**Required Changes**:
1. Move Cohere AI integration to main API (it already has Cohere!)
2. Add PDB file serving to main API
3. Add markdown content serving from specific directory
4. Replace Socket.IO with WebSocket/SSE
5. Migrate tool calling to main API

**Pros**:
- Main API already has Cohere integration
- Can share AI context with other apps
- Centralized AI management

**Cons**:
- Streaming responses need SSE or WebSocket implementation
- Tool calling needs migration

---

## Recommended Integration Strategy

### Phase 1: Add Missing Endpoints to Main API

Add these endpoints to `src/api.ts`:

```typescript
// PDB file serving (for c-app, ai-app)
app.get('/api/pdb/:pdbId', (req, res) => {
  const dataDir = process.env.DATA_DIR || '/Users/sness/data';
  const pdbFilePath = path.join(dataDir, 'pdb/pdbheader', `pdb${req.params.pdbId}.smol.pdb`);
  // ... serve file
});

// Markdown content (for ci-app)
app.get('/api/markdown/:filename', (req, res) => {
  const dataDir = process.env.DATA_DIR || '/Users/sness/data/vaults/c';
  const markdownPath = path.join(dataDir, req.params.filename);
  // ... serve file
});

app.post('/api/markdown/:filename', (req, res) => {
  // ... save markdown file
});

// Molecular viewer commands
io.on('connection', (socket) => {
  socket.on('viewer-command', (command) => {
    // Handle: load <pdbId>, style <style>, surface <type>, etc.
    io.emit('viewer-command-broadcast', command);
  });
});
```

**Estimated Time**: 4-6 hours

### Phase 2: Migrate ci-app (Easiest)

1. Remove `ci-app/server.js`
2. Update Vite config to proxy to port 9600:
```typescript
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:9600',
        changeOrigin: true,
        ws: true  // Enable WebSocket proxy
      }
    }
  }
})
```

3. Update WebSocket connection:
```typescript
// Before
const socket = io('http://localhost:5003');

// After
const socket = io('http://localhost:9600', {
  path: '/socket.io'
});
```

4. Update package.json to remove server script
5. Test and verify

**Estimated Time**: 2-3 hours

### Phase 3: Migrate c-app

1. Remove `c-app/server.js`
2. Update Vite config (same as ci-app)
3. Update WebSocket connection
4. Test 3D viewer commands via new API endpoints
5. Verify PDB loading works

**Estimated Time**: 3-4 hours

### Phase 4: Migrate ai-app

1. Remove `ai-app/server.js`
2. Update Vite config (same as others)
3. Migrate Cohere tool calling to main API
4. Update AI chat to use SSE (like comms-app)
5. Test streaming responses
6. Verify tool calling works

**Estimated Time**: 4-6 hours

---

## Benefits of Integration

### 1. Unified Deployment

**Before**:
```nginx
# Separate nginx configs for each app
server { server_name c.doi.bio; proxy_pass http://localhost:5004; }
server { server_name ci.doi.bio; proxy_pass http://localhost:5003; }
server { server_name ai.doi.bio; proxy_pass http://localhost:5002; }
```

**After**:
```nginx
# Single API server + multiple static frontends
server { server_name c.doi.bio; root /path/to/c-app/dist; }
server { server_name ci.doi.bio; root /path/to/ci-app/dist; }
server { server_name ai.doi.bio; root /path/to/ai-app/dist; }

# Proxy API requests to single backend
location /api/ { proxy_pass http://localhost:9600; }
location /socket.io/ { proxy_pass http://localhost:9600; }
```

### 2. Shared Authentication

All apps use Supabase authentication:
```typescript
// In every app
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);
```

### 3. Reduced Process Management

**Before**:
```bash
# Need to run 4 separate processes
npm run api       # Port 9600
node c-app/server.js    # Port 5004
node ci-app/server.js   # Port 5003
node ai-app/server.js   # Port 5002
```

**After**:
```bash
# Only need API + worker
npm run api       # Port 9600 (handles all apps)
npm run worker    # Event processing
```

### 4. Centralized Business Logic

All Cohere AI interactions go through one service:
- Consistent system prompts
- Shared tool definitions
- Unified token tracking
- Centralized rate limiting

### 5. Better Development Experience

```bash
# Start all services
npm run start

# This already starts:
# - API server (port 9600)
# - Worker process
# - All frontend dev servers
```

---

## Technical Details

### WebSocket Migration Pattern

**Old Pattern (Socket.IO per app)**:
```typescript
// c-app/server.js
import { Server } from 'socket.io';

const io = new Server(server, {
  cors: { origin: '*' },
  path: '/socket.io'
});

io.on('connection', (socket) => {
  socket.on('chat-message', (msg) => {
    io.emit('chat-message-broadcast', msg);
  });
});
```

**New Pattern (Shared WebSocket server)**:
```typescript
// src/api.ts (already exists!)
const wss = new WebSocketServer({ server });

wss.on('connection', (ws, req) => {
  ws.on('message', (data) => {
    const parsed = JSON.parse(data.toString());

    // Route by message type
    if (parsed.type === 'chat-message') {
      broadcast({ type: 'message', ...parsed });
    } else if (parsed.type === 'viewer-command') {
      broadcast({ type: 'viewer-command', ...parsed });
    }
  });
});
```

### Cohere AI Integration

**Current (ai-app)**:
```typescript
// ai-app/server.js
import { CohereClientV2 } from 'cohere-ai';

const cohere = new CohereClientV2({
  token: process.env.COHERE_API_KEY
});

socket.on('chat-message', async (message) => {
  const stream = await cohere.chatStream({
    model: "command-a-03-2025",
    messages: [{ role: "user", content: message }],
    tools: tools
  });

  for await (const chunk of stream) {
    socket.emit('chat-response-chunk', chunk);
  }
});
```

**Unified (src/api.ts)**:
```typescript
// Already exists in src/api.ts!
import { cohere } from "./services/cohere.js";

app.post("/api/ai/chat", async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');

  const stream = await cohere.chatStream({
    model: AI_MODEL,
    messages: req.body.messages,
    tools: TOOLS
  });

  for await (const chunk of stream) {
    res.write(`data: ${JSON.stringify(chunk)}\n\n`);
  }

  res.end();
});
```

---

## Migration Checklist

### Prerequisites
- [ ] Backup all app data
- [ ] Ensure main API is running (port 9600)
- [ ] Verify Supabase credentials in `.env`

### ci-app Migration
- [ ] Add markdown endpoints to main API
- [ ] Update Vite proxy config
- [ ] Replace Socket.IO client with WebSocket
- [ ] Remove server.js
- [ ] Update package.json scripts
- [ ] Test locally
- [ ] Update nginx config
- [ ] Deploy and verify

### c-app Migration
- [ ] Add PDB endpoints to main API
- [ ] Add viewer command handling to WebSocket
- [ ] Update Vite proxy config
- [ ] Replace Socket.IO client
- [ ] Remove server.js
- [ ] Test 3D viewer functionality
- [ ] Update nginx config
- [ ] Deploy and verify

### ai-app Migration
- [ ] Verify Cohere integration in main API
- [ ] Add markdown content endpoints
- [ ] Migrate tool calling to main API
- [ ] Update to SSE for streaming
- [ ] Replace Socket.IO client
- [ ] Remove server.js
- [ ] Test AI responses and tools
- [ ] Update nginx config
- [ ] Deploy and verify

---

## Conclusion

**Integration Difficulty**: **LOW to MEDIUM**

**Total Estimated Time**: 13-19 hours (spread across 3 apps)

**Recommendation**: **Proceed with integration**

The benefits far outweigh the costs:
- ✅ Simpler deployment (1 API server vs 4 servers)
- ✅ Unified authentication and session management
- ✅ Centralized business logic (Cohere AI, file serving, etc.)
- ✅ Easier to maintain and scale
- ✅ Follows the pattern already established by comms-app and other modern apps

**Next Steps**:
1. Add missing endpoints to main API (PDB, markdown, viewer commands)
2. Migrate ci-app (easiest, good proof of concept)
3. Migrate c-app
4. Migrate ai-app
5. Update nginx configuration
6. Deploy to production

**Risks**:
- Low risk if done incrementally
- Can keep old servers running during migration
- Easy to rollback if issues arise

**Why This Makes Sense**:
You already have 12+ apps successfully using this pattern (comms-app, leads-app, contact-app, etc.). The three legacy apps (c-app, ci-app, ai-app) are outliers that predate the unified API architecture. Migrating them brings consistency and reduces operational complexity.
