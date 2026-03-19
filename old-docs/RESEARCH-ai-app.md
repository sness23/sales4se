# RESEARCH: AI App Integration into doi.bio Ecosystem

**Date:** October 31, 2025
**Author:** Claude
**Status:** Research Complete

## Executive Summary

The **ai-app** (molecular viewer + chat interface written in March 2025) needs full integration into the doi.bio ecosystem. The key requirements are:

1. **Unified Backend**: Migrate from standalone Socket.io server (port 5002) to shared API server (port 9600) with WebSocket
2. **Visitor Sessions**: When users visit ai-app, create "Contact Requests" similar to contact-app visitor tracking
3. **Comms Integration**: Display ai-app visitors in comms-app sidebar for admin chat
4. **App Launcher**: Add ai-app icon to login-app launcher grid
5. **`npm start`**: Include ai-app in monorepo start script

## Current ai-app Architecture (March 2025)

### Tech Stack
- **Frontend**: React 19 + TypeScript + Vite (port 9200 in dev)
- **Backend**: Express + Socket.io standalone server (port 5002/9600)
- **AI**: Cohere API for chat streaming
- **3D Viewer**: Molstar for PDB molecular visualization
- **Features**:
  - Real-time streaming chat with Cohere AI
  - Molecular viewer with command system (load, color, style, reset, focus)
  - URL-based loading (e.g., `/1erm` loads PDB structure)
  - Markdown content fetching from backend
  - Collapsible chat panel (Ctrl+1)

### Current File Structure
```
ai-app/
├── src/
│   ├── App.tsx                    # Main app with chat + molstar
│   ├── components/
│   │   ├── Chat.tsx               # Socket.io chat component
│   │   ├── MolecularViewer.tsx    # Molstar 3D viewer
│   │   └── WikiLink.tsx           # Wiki link parser
│   ├── hooks/                     # (none currently)
│   ├── utils/
│   │   └── wikiLinkParser.ts      # [[wiki]] link parser
│   └── types/
│       └── events.d.ts            # Socket.io event types
├── package.json                   # Dependencies (socket.io, cohere-ai, molstar)
├── myserver                       # Nginx config (ai.doi.bio → 5002)
└── README.md                      # Original docs
```

### Current Backend (Standalone)
- **Location**: Likely `ai-app/server.js` or separate repo
- **Port**: 5002 (production), 9600 (dev, conflicts with main API!)
- **Socket.io**: Root namespace `/` with custom path `/api/socket.io` in production
- **Endpoints**:
  - `GET /api/markdown-content?path=<url>` - Fetches markdown with PDB commands
  - Socket.io events: `connect`, `stream-message`, `stream-complete`, `stream-error`

### Current WebSocket Flow
1. Client connects to `http://localhost:9600` (dev) or `https://ai.doi.bio` (prod)
2. Socket.io path: `/socket.io` (dev) or `/api/socket.io` (prod)
3. Client sends: `{ type: 'user_message', content: string, structureInfo: {...} }`
4. Server streams back: `{ type: 'stream-chunk', chunk: string }`
5. Server ends with: `{ type: 'stream-complete' }`

## Current Ecosystem Architecture

### Shared API Server (`src/api.ts`)
- **Port**: 9600 (REST + WebSocket)
- **WebSocket**: Native `ws` library (not Socket.io!)
- **Services**:
  - Event-sourced CRM (accounts, contacts, opportunities, etc.)
  - Channel messaging (comms-app)
  - Visitor session tracking (contact-app)
  - AI chat with Cohere (%co commands)
  - Discord integration
  - RSS feeds, metrics, webhooks

### WebSocket Client Detection
```typescript
// src/api.ts:3673-3686
const isVisitor =
  url.includes('client=visitor') ||
  pageUrl.includes('contact.doi.bio') ||
  pageUrl.includes('localhost:9007') ||
  origin.includes('contact.doi.bio') ||
  origin.includes('localhost:9007');

if (!isVisitor) {
  // Admin client (comms-app, etc.)
  console.log('📡 Admin client connected (no visitor session created)');
} else {
  // Create visitor session
  const sessionId = `vis_${ulid().toLowerCase()}`;
  visitorSessions.set(socketId, session);
  // Broadcast to admins
  broadcast({ type: 'visitor:connected', session });
}
```

### Visitor Session Data Model
```typescript
// src/api.ts:3705-3721
interface VisitorSession {
  id: string;                    // vis_<ulid>
  socketId: string;              // WebSocket ID
  name: string | null;
  email: string | null;
  phone: string | null;
  company: string | null;
  message: string | null;
  pageUrl: string;
  userAgent: string;
  ipAddress: string;
  connectedAt: string;
  disconnectedAt: string | null;
  lastActivity: string;
  status: 'browsing' | 'chatting' | 'submitted' | 'disconnected' | 'offline';
  messages: Message[];           // Chat history
  unreadCount: number;
}
```

### WebSocket Message Types (Visitor)
```typescript
// src/api.ts:3801-3920
switch (message.type) {
  case 'visitor:update':
    // Update name, email, phone, company, message
    // Broadcast to admins: { type: 'visitor:updated', sessionId, updates }

  case 'visitor:message':
    // Chat message from visitor
    // Broadcast to admins: { type: 'visitor:message', sessionId, message }

  case 'visitor:activity':
    // Form field activity (typing in fields)
    // Broadcast to admins: { type: 'visitor:activity', sessionId, message, field, value }

  case 'visitor:typing':
    // Typing indicator
    // Broadcast to admins: { type: 'visitor:typing', sessionId, isTyping }
}
```

### Admin → Visitor Messaging
```typescript
// POST /api/visitor-sessions/:id/messages
// src/api.ts:2354-2422
// Send message from admin to visitor
// Find visitor WebSocket by sessionId
// Send: { type: 'admin:message', message }
```

### Contact-app Integration Pattern

**contact-app** uses a similar visitor pattern:

1. **Connection**: `useWebSocket({ url: 'ws://localhost:9600?client=visitor' })`
2. **Session Creation**: Backend creates `vis_<ulid>` session
3. **Form Updates**: `visitor:update` messages with form data
4. **Chat**: `visitor:message` for chat messages
5. **Activity**: `visitor:activity` for field changes
6. **Comms Display**: comms-app shows visitors in "Contact Requests" section
7. **Admin Chat**: Admins can click visitor to open chat, send messages

## Proposed ai-app Integration Strategy

### Phase 1: Backend Migration (Week 1)

**Goal**: Replace ai-app's standalone Socket.io server with shared API server integration.

#### 1.1 Remove Standalone Server
- Delete `ai-app/server.js` (or separate backend repo)
- Remove Socket.io server code
- Keep Cohere AI logic (will move to `src/api.ts`)

#### 1.2 Add AI-App Endpoints to `src/api.ts`

**New Endpoints**:
```typescript
/**
 * GET /api/ai-app/markdown-content?path=<url>
 * Fetch markdown content for PDB structures
 */
app.get("/api/ai-app/markdown-content", async (req, res) => {
  const { path } = req.query;
  // Read from vault/ai-app/<path>.md or vault/_automation/ai-prompts/<path>.md
  // Parse frontmatter for PDB commands
  // Return: { content: string, commands: string[] }
});

/**
 * POST /api/ai-app/chat
 * Stream AI responses for molecular viewer context
 * Body: { message: string, structureInfo: {...}, history: Message[] }
 */
app.post("/api/ai-app/chat", async (req, res) => {
  // Similar to existing Cohere integration
  // Use Server-Sent Events (SSE) for streaming
  // Include structureInfo in system prompt
});
```

#### 1.3 WebSocket Message Types (ai-app)

**New message types** (add to `src/api.ts` WebSocket handler):

```typescript
switch (message.type) {
  case 'aiapp:connect':
    // Similar to visitor:connect
    // Create ai-app session: vis_aiapp_<ulid>
    // Store: { sessionId, socketId, currentStructure, chatHistory, ... }
    // Broadcast to admins: { type: 'aiapp:connected', session }

  case 'aiapp:load-structure':
    // User loaded a new PDB structure
    // Update session: currentStructure = { id, name, source }
    // Broadcast to admins: { type: 'aiapp:structure-loaded', sessionId, structure }

  case 'aiapp:message':
    // User sent chat message
    // Store in session.messages
    // Broadcast to admins: { type: 'aiapp:message', sessionId, message }

  case 'aiapp:command':
    // User executed viewer command (color, style, etc.)
    // Broadcast to admins: { type: 'aiapp:command', sessionId, command }
}
```

**Admin → AI-App Visitor**:
```typescript
// POST /api/aiapp-sessions/:id/messages
// Send message from admin to ai-app visitor
// Find visitor WebSocket by sessionId
// Send: { type: 'admin:message', message }
```

#### 1.4 Visitor Session Model Extension

```typescript
interface AIAppSession extends VisitorSession {
  // Additional ai-app specific fields
  currentStructure: {
    id: string;           // e.g., "1erm"
    name: string;         // e.g., "TEM beta-lactamase"
    source: string;       // PDB URL
    description: string;
  };
  commandHistory: Array<{
    command: string;
    timestamp: string;
  }>;
  chatHistory: Message[];
}
```

### Phase 2: Frontend Migration (Week 2)

**Goal**: Replace Socket.io client with native WebSocket, connect to shared API.

#### 2.1 Remove Socket.io Dependency
```bash
cd ai-app
npm uninstall socket.io-client
```

#### 2.2 Create `useWebSocket` Hook
```typescript
// ai-app/src/hooks/useWebSocket.ts
// Copy from contact-app/src/hooks/useWebSocket.ts
// Modify for ai-app message types
```

#### 2.3 Update Chat Component
```typescript
// ai-app/src/components/Chat.tsx

// BEFORE (Socket.io):
import { io, Socket } from 'socket.io-client';
const socketRef = useRef<Socket | null>(null);
socketRef.current = io('http://localhost:9600', {
  path: '/socket.io',
  transports: ['websocket', 'polling']
});

// AFTER (Native WebSocket):
import { useWebSocket } from '../hooks/useWebSocket';
const { isConnected, sendMessage } = useWebSocket({
  url: 'ws://localhost:9600?client=aiapp',
  onMessage: (data) => {
    if (data.type === 'connection') {
      setSessionId(data.sessionId);
    } else if (data.type === 'admin:message') {
      setChatMessages(prev => [...prev, data.message]);
    }
  }
});
```

#### 2.4 Update API Calls
```typescript
// BEFORE:
const apiUrl = import.meta.env.DEV
  ? 'http://localhost:9600/api/markdown-content'
  : 'https://ai.doi.bio/api/markdown-content';

// AFTER:
const API_BASE = 'http://localhost:9600/api';
const response = await fetch(`${API_BASE}/ai-app/markdown-content?path=${encodeURIComponent(urlPath)}`);
```

#### 2.5 Add Visitor Session Tracking

```typescript
// ai-app/src/App.tsx

// On mount, send aiapp:connect
useEffect(() => {
  sendMessage({
    type: 'aiapp:connect',
    data: {
      pageUrl: window.location.href,
      userAgent: navigator.userAgent,
      currentStructure: currentStructure
    }
  });
}, []);

// On structure load
const handleCommandReceived = (command: string) => {
  // ... existing logic ...

  if (cmdType === 'load') {
    // Send to backend
    sendMessage({
      type: 'aiapp:load-structure',
      structure: newStructure
    });
  }
};

// On chat message
const handleSendMessage = (text: string) => {
  sendMessage({
    type: 'aiapp:message',
    text
  });
};
```

### Phase 3: Comms-App Integration (Week 3)

**Goal**: Display ai-app visitors in comms-app sidebar for admin chat.

#### 3.1 Add "AI App Visitors" Section

```typescript
// comms-app/src/App.tsx (sidebar)

const [aiAppSessions, setAIAppSessions] = useState<AIAppSession[]>([]);

// Fetch ai-app sessions
useEffect(() => {
  const fetchAIAppSessions = async () => {
    const response = await fetch('http://localhost:9600/api/aiapp-sessions');
    const data = await response.json();
    setAIAppSessions(data.sessions);
  };

  fetchAIAppSessions();
  const interval = setInterval(fetchAIAppSessions, 5000);
  return () => clearInterval(interval);
}, []);

// WebSocket updates
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);

  switch (data.type) {
    case 'aiapp:connected':
      setAIAppSessions(prev => [data.session, ...prev]);
      break;
    case 'aiapp:message':
      // Update unread count
      setAIAppSessions(prev => prev.map(s =>
        s.id === data.sessionId
          ? { ...s, unreadCount: s.unreadCount + 1 }
          : s
      ));
      break;
    case 'aiapp:structure-loaded':
      // Update current structure
      setAIAppSessions(prev => prev.map(s =>
        s.id === data.sessionId
          ? { ...s, currentStructure: data.structure }
          : s
      ));
      break;
  }
};
```

#### 3.2 Sidebar UI

```typescript
{/* AI App Visitors Section */}
<div className="sidebar-section">
  <h3 className="sidebar-header">
    🧬 AI App Visitors ({aiAppSessions.filter(s => s.isOnline).length})
  </h3>
  {aiAppSessions.map(session => (
    <button
      key={session.id}
      onClick={() => handleSelectAIAppSession(session.id)}
      className={`sidebar-item ${selectedChannelId === session.id ? 'active' : ''}`}
    >
      <span className="session-name">
        {session.name || 'Anonymous'}
      </span>
      <span className="structure-info">
        Viewing: {session.currentStructure?.name || 'None'}
      </span>
      {session.unreadCount > 0 && (
        <span className="unread-badge">{session.unreadCount}</span>
      )}
      <span className={`status-indicator ${session.isOnline ? 'online' : 'offline'}`} />
    </button>
  ))}
</div>
```

#### 3.3 Chat Interface

**When admin selects ai-app visitor**:
- Display chat messages
- Show current PDB structure info in header
- Show recent commands in activity feed
- Allow admin to send messages (via `POST /api/aiapp-sessions/:id/messages`)

### Phase 4: App Launcher Integration (Week 4)

**Goal**: Add ai-app icon to login-app launcher.

#### 4.1 Add to App List

```typescript
// login-app/src/pages/AppLauncher.tsx

import { Atom } from 'lucide-react'; // Or custom molecular icon

const apps: App[] = [
  // ... existing apps ...
  {
    id: 'ai',
    name: 'AI Lab',
    description: 'Molecular viewer with AI-powered protein analysis',
    url: getAppUrl('ai'),
    icon: <Atom className="w-8 h-8" />,
    color: 'from-teal-500 to-cyan-600',
    status: 'active',
  },
];

// In getAppUrl function
const ports: Record<string, number> = {
  // ... existing ports ...
  ai: 9200,  // ai-app dev port
};
```

#### 4.2 Environment Variables

```bash
# .env (login-app)
VITE_AI_URL=http://localhost:9200  # Dev
# Production: https://ai.doi.bio
```

### Phase 5: Monorepo Integration (Week 5)

**Goal**: Add ai-app to `npm start` script.

#### 5.1 Update Root `package.json`

```json
{
  "scripts": {
    "start": "concurrently --names \"API,Worker,Comms,Login,Leads,Docs,Earn,Email,Tables,Search,Contact,Root,Vid,Party,AI\" -c \"bgBlue.bold,bgMagenta.bold,bgGreen.bold,bgYellow.bold,bgCyan.bold,bgWhite.bold,bgRed.bold,bgGray.bold,bgBlue.bold,bgMagenta.bold,bgGreen.bold,bgYellow.bold,bgCyan.bold,bgWhite.bold,bgRed.bold\" \"npm run api:dev\" \"npm run worker:dev\" \"cd comms-app && npm run dev\" \"cd login-app && npm run dev\" \"cd leads-app && npm run dev\" \"cd docs-app && npm run dev\" \"cd earn-app && npm run dev\" \"cd email-app && npm run dev\" \"cd tables-app && npm run dev\" \"cd search-app && npm run dev\" \"cd contact-app && npm run dev\" \"cd root-app && npm run dev\" \"cd vid-app && npm run dev\" \"cd party-app && npm run dev\" \"cd ai-app && npm run dev\""
  }
}
```

#### 5.2 Update ai-app Port

```typescript
// ai-app/vite.config.ts
export default defineConfig({
  plugins: [react()],
  server: {
    port: 9200,
    host: true,
    allowedHosts: [
      'local.ai.doi.bio',
      'localhost',
      '127.0.0.1'
    ],
  },
});
```

### Phase 6: Production Deployment (Week 6)

#### 6.1 Nginx Configuration

```nginx
# /etc/nginx/sites-available/doi.bio

server {
    server_name ai.doi.bio;

    root /home/ubuntu/doibio/ai-app/dist;
    index index.html;

    # Proxy /api requests to main API server
    location /api/ {
        proxy_pass http://127.0.0.1:9600/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 86400;
    }

    # Static files
    location / {
        try_files $uri /index.html;
    }

    listen 443 ssl;
    ssl_certificate /etc/letsencrypt/live/doi.bio/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/doi.bio/privkey.pem;
}
```

#### 6.2 Environment Variables

```bash
# ai-app/.env.production
VITE_API_URL=https://ai.doi.bio/api
VITE_WS_URL=wss://ai.doi.bio
```

#### 6.3 Build Script

```json
// ai-app/package.json
{
  "scripts": {
    "build:prod": "NODE_ENV=production vite build"
  }
}
```

## Database Schema Changes

### New Tables

```sql
-- ai_app_sessions (extends visitor_sessions)
CREATE TABLE IF NOT EXISTS ai_app_sessions (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,  -- vis_aiapp_<ulid>
  socket_id TEXT,
  current_structure_id TEXT,
  current_structure_name TEXT,
  current_structure_source TEXT,
  connected_at TEXT NOT NULL,
  disconnected_at TEXT,
  last_activity TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'browsing',

  -- Visitor info (optional)
  name TEXT,
  email TEXT,
  phone TEXT,
  company TEXT,

  -- Tracking
  page_url TEXT NOT NULL,
  user_agent TEXT NOT NULL,
  ip_address TEXT,

  FOREIGN KEY (session_id) REFERENCES visitor_sessions(id)
);

-- ai_app_commands
CREATE TABLE IF NOT EXISTS ai_app_commands (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  command TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  FOREIGN KEY (session_id) REFERENCES ai_app_sessions(id)
);

-- ai_app_messages (chat messages)
CREATE TABLE IF NOT EXISTS ai_app_messages (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  author TEXT NOT NULL,  -- 'visitor' | 'admin' | 'ai'
  author_name TEXT NOT NULL,
  text TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  tokens_input INTEGER,
  tokens_output INTEGER,
  FOREIGN KEY (session_id) REFERENCES ai_app_sessions(id)
);
```

## UI/UX Enhancements

### Comms-App "AI Lab Visitors" Section

**Sidebar Display**:
```
🧬 AI Lab Visitors (3)
├── 🟢 Sarah Chen
│   └── Viewing: Hemoglobin (4hhb)
│   └── 2 unread messages
├── 🟢 Anonymous
│   └── Viewing: Crambin (1crn)
│   └── Loaded 3 structures
└── 🔴 John Doe (offline)
    └── Last viewed: Ubiquitin (1ubq)
    └── 5 minutes ago
```

**Chat View** (when admin clicks ai-app visitor):
```
┌─────────────────────────────────────────────────┐
│ 🧬 Sarah Chen - AI Lab                          │
│ Viewing: Hemoglobin (4hhb)                      │
│ Connected: 5 minutes ago                        │
│ Commands: load 4hhb, color chain A red         │
└─────────────────────────────────────────────────┘

Chat History:
[System] Sarah connected and loaded 4hhb
[Visitor] Can you explain the structure of hemoglobin?
[AI] Hemoglobin is a tetrameric protein...
[Admin] Hi Sarah! I see you're exploring hemoglobin.
[Visitor] Yes! This is amazing. Can you show me...

┌─────────────────────────────────────────────────┐
│ Type your message...                            │
└─────────────────────────────────────────────────┘
```

### AI-App "Admin Chat" Indicator

**When admin sends message**:
```
┌─────────────────────────────────────────────────┐
│ Chat with AI Lab                                │
│ 💬 Admin is chatting with you                   │
└─────────────────────────────────────────────────┘

[Admin] Hi! I see you're exploring hemoglobin.
[You] Yes! Can you help me understand...
```

## Migration Checklist

### Backend
- [ ] Add `/api/ai-app/markdown-content` endpoint
- [ ] Add `/api/ai-app/chat` SSE endpoint
- [ ] Add WebSocket message handlers: `aiapp:connect`, `aiapp:load-structure`, `aiapp:message`, `aiapp:command`
- [ ] Add `/api/aiapp-sessions` endpoint (list sessions)
- [ ] Add `/api/aiapp-sessions/:id/messages` endpoint (get + post)
- [ ] Create database tables: `ai_app_sessions`, `ai_app_commands`, `ai_app_messages`
- [ ] Add session tracking in `visitorSessions` Map
- [ ] Test WebSocket connection with `?client=aiapp` query param

### Frontend (ai-app)
- [ ] Remove Socket.io dependency
- [ ] Create `hooks/useWebSocket.ts` hook
- [ ] Update `Chat.tsx` to use native WebSocket
- [ ] Update API calls to use `/api/ai-app/*` endpoints
- [ ] Add session tracking (send `aiapp:connect` on mount)
- [ ] Send `aiapp:load-structure` on structure change
- [ ] Send `aiapp:message` on chat messages
- [ ] Send `aiapp:command` on viewer commands
- [ ] Update vite config (port 9200, allowed hosts)
- [ ] Test connection with main API server

### Comms-App
- [ ] Add "AI Lab Visitors" section to sidebar
- [ ] Fetch `/api/aiapp-sessions` on mount + interval
- [ ] Handle WebSocket events: `aiapp:connected`, `aiapp:message`, `aiapp:structure-loaded`, `aiapp:disconnected`
- [ ] Create chat view for ai-app sessions
- [ ] Show current structure info in chat header
- [ ] Show command history in activity feed
- [ ] Implement admin → visitor messaging
- [ ] Test real-time updates

### Login-App
- [ ] Add ai-app to app launcher grid
- [ ] Add icon (Atom or custom molecular icon)
- [ ] Add description: "Molecular viewer with AI-powered protein analysis"
- [ ] Add `getAppUrl('ai')` logic (port 9200 dev, https://ai.doi.bio prod)
- [ ] Test app launch

### Monorepo
- [ ] Update root `package.json` scripts
- [ ] Add ai-app to `npm start` command
- [ ] Test `npm start` runs all apps including ai-app
- [ ] Verify no port conflicts

### Production
- [ ] Update Nginx config for ai.doi.bio
- [ ] Add SSL certificate
- [ ] Build ai-app for production
- [ ] Deploy to production server
- [ ] Test production deployment
- [ ] Update DNS (if needed)

## Testing Strategy

### Unit Tests
- [ ] Test WebSocket connection logic
- [ ] Test session creation/update/delete
- [ ] Test message routing (visitor ↔ admin)
- [ ] Test command tracking

### Integration Tests
- [ ] Test ai-app → API WebSocket connection
- [ ] Test comms-app → API WebSocket updates
- [ ] Test admin sending message to ai-app visitor
- [ ] Test session persistence across reconnects

### E2E Tests
- [ ] Test user visits ai.doi.bio
- [ ] Test session appears in comms-app
- [ ] Test admin chats with visitor
- [ ] Test structure loading updates in comms-app
- [ ] Test visitor receives admin messages
- [ ] Test session cleanup on disconnect

## Security Considerations

1. **Rate Limiting**: Add rate limits to `/api/ai-app/chat` endpoint (prevent abuse)
2. **Input Validation**: Validate PDB IDs, commands, chat messages
3. **XSS Protection**: Sanitize markdown content and chat messages
4. **WebSocket Auth**: Consider requiring auth token for admin clients
5. **CORS**: Ensure CORS policies allow ai.doi.bio → api.doi.bio
6. **PDB Source Validation**: Only allow loading from trusted PDB sources (rcsb.org)

## Performance Considerations

1. **WebSocket Scaling**: Consider Socket.io clusters for multiple API server instances
2. **Session Cleanup**: Periodic cleanup of old disconnected sessions (> 7 days)
3. **Message History**: Limit chat history per session (e.g., last 100 messages)
4. **Command History**: Limit command history per session (e.g., last 50 commands)
5. **Database Indexing**: Index `ai_app_sessions.status`, `ai_app_sessions.connected_at`

## Future Enhancements

1. **Screen Sharing**: Admin can see visitor's molecular viewer in real-time
2. **Co-browsing**: Admin can control visitor's viewer (with permission)
3. **Annotations**: Admin can annotate structures and send to visitor
4. **Session Recording**: Record viewer commands + chat for playback
5. **Analytics**: Track popular structures, common commands, chat patterns
6. **AI Context**: Include structure metadata in AI system prompts for better responses
7. **Multi-Structure Sessions**: Track multiple structures loaded in one session
8. **Export**: Export chat + structure commands as shareable link

## Dependencies

### New Dependencies (ai-app)
- None (removing socket.io-client)

### Existing Dependencies (maintain)
- `cohere-ai` - AI chat streaming
- `molstar` - 3D molecular viewer
- `react-markdown` - Markdown rendering

## Timeline

- **Week 1**: Backend migration (API endpoints, WebSocket handlers)
- **Week 2**: Frontend migration (remove Socket.io, add native WebSocket)
- **Week 3**: Comms-app integration (sidebar, chat view)
- **Week 4**: App launcher integration
- **Week 5**: Monorepo integration (`npm start`)
- **Week 6**: Production deployment + testing

**Total: 6 weeks**

## Success Criteria

1. ✅ ai-app uses shared API server (port 9600)
2. ✅ Visitor sessions created when users visit ai.doi.bio
3. ✅ Sessions appear in comms-app "AI Lab Visitors" section
4. ✅ Admins can chat with ai-app visitors in real-time
5. ✅ Structure changes + commands tracked and visible to admins
6. ✅ ai-app icon appears in login-app launcher
7. ✅ `npm start` runs ai-app alongside other apps
8. ✅ Production deployment works at https://ai.doi.bio

## Open Questions

1. **Cohere API Key**: Should ai-app use the same Cohere account as comms-app?
2. **Session Naming**: Should we call them "AI Lab Visitors" or "Molecular Viewer Sessions"?
3. **Anonymous Users**: Allow anonymous browsing or require email/name before chat?
4. **Structure Library**: Pre-populate vault with markdown for common PDB structures?
5. **Command Validation**: Validate viewer commands server-side before broadcasting?
6. **Multi-User Sessions**: Support collaborative viewing (multiple users on same structure)?

## References

- **contact-app Integration**: `contact-app/src/hooks/useWebSocket.ts`, `contact-app/src/App.tsx`
- **Visitor Session Logic**: `src/api.ts:3673-3975` (WebSocket handler, visitor detection)
- **Comms-App Sidebar**: `comms-app/src/App.tsx` (channel list, visitor sections)
- **Login-App Launcher**: `login-app/src/pages/AppLauncher.tsx` (app grid, URL generation)
- **ai-app Architecture**: `ai-app/src/App.tsx`, `ai-app/src/components/Chat.tsx`

---

**Next Steps**: Review this research document, ask clarifying questions, then proceed with Phase 1 (Backend Migration).
