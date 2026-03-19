# INTEGRATION PLAN: ci-app, ai-app, c-app into the Ecosystem

## Executive Summary

**The Challenge:** We're integrating 3 molecular visualization apps (ci-app, ai-app, c-app) into the doi.bio ecosystem simultaneously. They all have similar names, all run on port 3000 in dev mode, and all need to connect to the central API server at port 9500/9600.

**What Could Possibly Go Wrong?** Everything. But here's how we'll make it work.

## Current State Analysis

### The Three Apps

| App | Purpose | Current Port | Dependencies | Status |
|-----|---------|--------------|--------------|--------|
| **ci-app** | Molecular viz (unknown specifics) | 3000 | Cohere, Socket.IO, Molstar, Express | Needs integration |
| **ai-app** | Molecular viz (unknown specifics) | 3000 | Cohere, Socket.IO, Molstar, Express | Needs integration |
| **c-app** | Molecular chat + 3Dmol.js viewer | 3000 (frontend) + 5004 (backend) | Socket.IO, 3Dmol.js, custom server | Needs integration |

**Problems:**
1. All three use port 3000 (conflict!)
2. All have generic name "my-app" in package.json
3. c-app has its own backend server (port 5004)
4. ci-app and ai-app have Vite proxy to localhost:9600 (good!)
5. Not clear which app does what yet

### Existing Ecosystem Ports

```
API Server:        9500/9600  (REST + WebSocket)
comms-app:         9100
tables-app:        9101
docs-app:          9102
login-app:         9103
earn-app:          9104
leads-app:         9105
search-app:        9106
contact-app:       9107
root-app:          9108
vid-app:           9109
es-app:            9110
email-app:         9111
analytics-app:     9112
ads-app:           9113
blog-app:          9114
news-app:          9008

Available: 9115, 9116, 9117
```

## Integration Strategy

### Step 1: Understand What Each App Does

**Before we integrate, we need to know:**

1. **ci-app** — What does "ci" stand for?
   - Cohere Interface?
   - Chemical Informatics?
   - Continuous Integration? (unlikely)

2. **ai-app** — What's different from ci-app?
   - General AI interface?
   - Specific to protein AI?
   - Different visualization library?

3. **c-app** — Chat + molecular viewer
   - Already knows: Chat interface + 3Dmol.js
   - Has custom backend on port 5004
   - Supports commands like `open 1erm`, `style cartoon`

**Action: Document the purpose of each app before proceeding.**

### Step 2: Assign Unique Ports

**New port assignments:**

```
ci-app:  9115  (molecular viz - purpose TBD)
ai-app:  9116  (molecular viz - purpose TBD)
c-app:   9117  (chat + 3Dmol.js viewer)
```

**Update vite.config.ts for each:**

```typescript
// ci-app/vite.config.ts
export default defineConfig({
  plugins: [react()],
  server: {
    port: 9115,
    host: true,
    allowedHosts: [
      'local.ci.doi.bio',
      'localhost',
      '127.0.0.1'
    ],
    proxy: {
      '/api': {
        target: 'http://localhost:9600',  // Already configured!
        changeOrigin: true,
        secure: false,
        ws: true
      }
    }
  }
})

// ai-app/vite.config.ts
export default defineConfig({
  plugins: [react()],
  server: {
    port: 9116,
    host: true,
    allowedHosts: [
      'local.ai.doi.bio',
      'localhost',
      '127.0.0.1'
    ]
    // NOTE: ai-app might need its own API or use 9600
  }
})

// c-app/vite.config.ts
export default defineConfig({
  plugins: [react()],
  server: {
    port: 9117,
    host: true,
    allowedHosts: [
      'local.c.doi.bio',
      'localhost',
      '127.0.0.1'
    ]
    // NOTE: c-app uses its own backend on 5004, might keep it or migrate to 9600
  }
})
```

### Step 3: Update Package.json Names

**Current (all the same):**
```json
{
  "name": "my-app"
}
```

**New (unique):**
```json
// ci-app/package.json
{
  "name": "ci-app",
  "description": "Molecular visualization interface (purpose TBD)"
}

// ai-app/package.json
{
  "name": "ai-app",
  "description": "AI-powered molecular interface (purpose TBD)"
}

// c-app/package.json
{
  "name": "c-app",
  "description": "Chat + 3Dmol.js molecular viewer"
}
```

### Step 4: Choose Integration Path

**Two options for each app:**

#### Option A: Use Central API Server (9600)
- **Pros:** Unified backend, shared event log, Magic Bus integration
- **Cons:** Need to migrate custom backend logic

#### Option B: Keep Standalone Backend
- **Pros:** No migration needed, independent deployment
- **Cons:** Not integrated with event log, separate data silo

**Recommendation by app:**

1. **ci-app**: Integrate with 9600 (already proxies to it!)
2. **ai-app**: Integrate with 9600 (probably, unless it needs standalone)
3. **c-app**: CHOICE NEEDED
   - Migrate to 9600? (recommended for ecosystem integration)
   - Keep port 5004? (faster to ship, but isolated)

### Step 5: Authentication Integration

**All apps should use login-app (port 9103) for auth:**

```typescript
// In each app's main component
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://your-supabase-url.supabase.co'
const supabaseKey = 'your-supabase-anon-key'

const supabase = createClient(supabaseUrl, supabaseKey)

// Check for existing session
const { data: { session } } = await supabase.auth.getSession()

if (!session) {
  // Redirect to login-app
  const isDev = window.location.hostname.includes('local.')
  const isLocalhost = window.location.hostname === 'localhost'
  const protocol = window.location.protocol

  let loginUrl
  if (isLocalhost) {
    loginUrl = 'http://localhost:9103'
  } else if (isDev) {
    loginUrl = `${protocol}//local.login.doi.bio`
  } else {
    loginUrl = `${protocol}//login.doi.bio`
  }

  window.location.href = loginUrl
}
```

**Copy pattern from comms-app/src/App.tsx:102-116**

### Step 6: Add to Root NPM Scripts

**Update root package.json:**

```json
{
  "scripts": {
    // Add new scripts
    "ci:dev": "npm --prefix ci-app run dev",
    "ci:build": "npm --prefix ci-app run build",
    "ci:preview": "npm --prefix ci-app run preview",

    "ai:dev": "npm --prefix ai-app run dev",
    "ai:build": "npm --prefix ai-app run build",
    "ai:preview": "npm --prefix ai-app run preview",

    "c:dev": "npm --prefix c-app run dev",
    "c:build": "npm --prefix c-app run build",
    "c:preview": "npm --prefix c-app run preview",

    // Add to start script (if we want to launch all at once)
    "start:molecular": "concurrently \"npm run ci:dev\" \"npm run ai:dev\" \"npm run c:dev\""
  }
}
```

### Step 7: Connect to Magic Bus (Event Log)

**Each app should emit events to the Magic Bus:**

```typescript
// In each app, add event tracking

// Track page views
useEffect(() => {
  fetch('/api/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'create',
      entity_type: 'page_view',
      data: {
        app: 'ci-app',  // or 'ai-app', 'c-app'
        page: window.location.pathname,
        user_id: session?.user?.id,
        timestamp: new Date().toISOString()
      }
    })
  })
}, [])

// Track button clicks
const handleLoadStructure = (pdbId: string) => {
  fetch('/api/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'create',
      entity_type: 'button_click',
      data: {
        app: 'ci-app',
        action: 'load_structure',
        pdb_id: pdbId,
        user_id: session?.user?.id,
        timestamp: new Date().toISOString()
      }
    })
  })

  // Then actually load the structure
  loadStructure(pdbId)
}

// Track molecular commands (for c-app)
const sendCommand = (command: string) => {
  fetch('/api/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'create',
      entity_type: 'molecular_command',
      data: {
        app: 'c-app',
        command,
        user_id: session?.user?.id,
        timestamp: new Date().toISOString()
      }
    })
  })

  // Then execute command in viewer
  executeCommand(command)
}
```

**This feeds the Magic Bus so we can:**
- Track which structures scientists view most
- Detect patterns in visualization preferences
- Learn which commands are most common
- Auto-suggest structures based on behavior
- Feed Sherlock Holmes intelligence

### Step 8: Subdomain Routing (Production)

**DNS/Nginx setup:**

```nginx
# ci.doi.bio → port 9115
server {
  server_name ci.doi.bio local.ci.doi.bio;
  location / {
    proxy_pass http://localhost:9115;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
  }
}

# ai.doi.bio → port 9116
server {
  server_name ai.doi.bio local.ai.doi.bio;
  location / {
    proxy_pass http://localhost:9116;
    # ... same as above
  }
}

# c.doi.bio → port 9117
server {
  server_name c.doi.bio local.c.doi.bio;
  location / {
    proxy_pass http://localhost:9117;
    # ... same as above
  }
}

# API server (shared)
server {
  server_name api.doi.bio local.api.doi.bio;
  location / {
    proxy_pass http://localhost:9600;
    # ... with WebSocket support
  }
}
```

### Step 9: Documentation Updates

**Create CLAUDE.md for each app with:**

1. Purpose of the app
2. Port configuration (9115, 9116, 9117)
3. How it connects to API server (9600)
4. How it connects to login-app (9103)
5. Molecular visualization library used (Molstar, 3Dmol.js, etc.)
6. Event tracking integration
7. Development commands

**Example:**

```markdown
# ci-app/CLAUDE.md

## Overview
ci-app is a [PURPOSE TBD] molecular visualization interface using Molstar.

## Ports
- Development: 9115
- API Server: 9600 (proxied via Vite)
- Login: 9103 (redirect for auth)

## Commands
- `npm run dev` - Start on port 9115
- `npm run build` - Build for production
- `npm run preview` - Preview build

## Architecture
- **Frontend**: React + TypeScript + Vite
- **Visualization**: Molstar
- **Backend**: Central API server (9600)
- **Auth**: Supabase via login-app (9103)
- **Events**: Logs to Magic Bus (vault/_logs/events-*.md)

## Integration
- Proxies `/api` requests to localhost:9600
- Emits page_view, button_click, structure_load events
- Uses Supabase session from login-app
```

## Decision Matrix

### For Each App: Migrate to 9600 or Keep Standalone?

| Factor | Migrate to 9600 | Keep Standalone |
|--------|----------------|-----------------|
| **Event logging** | ✅ Automatic | ❌ Manual integration |
| **Shared auth** | ✅ Unified | ⚠️ Need to sync |
| **Deployment** | ✅ One backend | ⚠️ Multiple backends |
| **Development** | ⚠️ Need API running | ✅ Independent |
| **Magic Bus** | ✅ Built-in | ❌ Extra work |
| **Maintenance** | ✅ One codebase | ❌ Multiple codebases |
| **Speed to ship** | ⚠️ Migration needed | ✅ Already works |

**Recommendation:**
- **ci-app**: Migrate (already proxies to 9600!)
- **ai-app**: Migrate (likely similar to ci-app)
- **c-app**: DECIDE BASED ON URGENCY
  - If need to ship fast: Keep port 5004 for now, migrate later
  - If have time: Migrate to 9600 for ecosystem benefits

## c-app Specific: Migration vs. Standalone

### Option 1: Migrate c-app Backend to API Server (9600)

**What needs to move:**

```typescript
// c-app/server.js → src/api.ts

// 1. Socket.IO for chat
app.post('/api/molecular/chat', async (req, res) => {
  const { message, user } = req.body

  // Broadcast to all connected clients
  broadcast({
    type: 'molecular_chat',
    message,
    user,
    timestamp: new Date().toISOString()
  })

  res.json({ success: true })
})

// 2. PDB file loading
app.get('/api/molecular/structure/:pdbId', async (req, res) => {
  const { pdbId } = req.params
  const filePath = path.join(process.env.DATA_DIR || '/Users/sness/data/vaults/c', `${pdbId}.pdb`)

  if (fs.existsSync(filePath)) {
    res.sendFile(filePath)
  } else {
    // Fetch from RCSB
    const response = await fetch(`https://files.rcsb.org/download/${pdbId}.pdb`)
    const pdb = await response.text()
    res.send(pdb)
  }
})

// 3. Command execution (client-side, no backend needed)
// 4. User management (replace with Supabase)
```

**Migration steps:**

1. Add routes to `src/api.ts`
2. Update c-app to use `/api/molecular/*` endpoints
3. Remove c-app/server.js
4. Update npm scripts (remove server start)
5. Test that chat + structure loading still works

**Estimated time:** 2-4 hours

### Option 2: Keep c-app Standalone

**What to do:**

1. Change port from 5004 → 9118 (avoid conflicts)
2. Add event logging from frontend to 9600 API
3. Add Supabase auth (redirect to login-app)
4. Keep server.js as-is

**Estimated time:** 1 hour

**Downside:** c-app chat won't appear in comms-app, events won't go to Magic Bus automatically

## What Could Possibly Go Wrong?

### Problem 1: Port Conflicts

**Symptoms:**
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solution:**
- Ensure all apps use unique ports (9115, 9116, 9117)
- Run `lsof -i :3000` to find what's using port 3000
- Kill processes before starting new ones

### Problem 2: CORS Issues

**Symptoms:**
```
Access to fetch at 'http://localhost:9600/api/events' from origin 'http://localhost:9115' has been blocked by CORS policy
```

**Solution:**
- API server already has CORS enabled (check src/api.ts)
- Add ci-app, ai-app, c-app origins if needed:
```typescript
app.use(cors({
  origin: [
    'http://localhost:9100',  // comms-app
    'http://localhost:9115',  // ci-app
    'http://localhost:9116',  // ai-app
    'http://localhost:9117',  // c-app
    // ... etc
  ]
}))
```

### Problem 3: WebSocket Connection Fails

**Symptoms:**
```
WebSocket connection to 'ws://localhost:9600/' failed
```

**Solution:**
- Check Vite proxy config includes `ws: true`
- Check API server WebSocket setup (already done in src/api.ts)
- For c-app: May need to update Socket.IO client connection URL

### Problem 4: Auth Redirect Loop

**Symptoms:**
- User redirected to login-app
- Login succeeds
- Redirected back to app
- Redirected to login-app again (loop!)

**Solution:**
- Ensure app checks for session before redirecting:
```typescript
// Don't redirect if we're coming back from login
const urlParams = new URLSearchParams(window.location.search)
if (urlParams.has('from_login')) {
  // Give session time to load
  await new Promise(resolve => setTimeout(resolve, 1000))
}

const { data: { session } } = await supabase.auth.getSession()
if (!session) {
  window.location.href = loginUrl
}
```

### Problem 5: Molecular Viewers Don't Load

**Symptoms:**
- 3Dmol.js or Molstar fails to initialize
- Console errors about missing libraries

**Solution:**
- Check that libraries are installed:
```bash
npm install 3dmol  # for c-app
npm install molstar  # for ci-app, ai-app
```
- Ensure viewer container has proper dimensions:
```css
#viewer {
  width: 100%;
  height: 600px;  /* Must have explicit height */
}
```

### Problem 6: All Three Apps Look The Same

**Symptoms:**
- "Wait, which app am I in?"
- User confusion

**Solution:**
- Add app identifier to UI:
```typescript
<header>
  <h1>CI App</h1>  {/* Clear identifier */}
  <p>Molecular Visualization Interface</p>
</header>
```
- Different color schemes:
  - ci-app: Blue theme
  - ai-app: Purple theme
  - c-app: Green theme

## Rollout Plan

### Week 1: Setup & Discovery
- [ ] Document purpose of each app (ask user if unclear)
- [ ] Assign unique ports (9115, 9116, 9117)
- [ ] Update vite.config.ts for all three
- [ ] Update package.json names
- [ ] Add to root npm scripts

### Week 2: Authentication
- [ ] Add Supabase to each app
- [ ] Implement login-app redirect
- [ ] Test auth flow for all three
- [ ] Handle session persistence

### Week 3: API Integration
- [ ] Decide: Migrate c-app backend or keep standalone?
- [ ] If migrate: Move routes to src/api.ts
- [ ] If standalone: Keep but add event logging
- [ ] Verify ci-app proxy to 9600 works
- [ ] Verify ai-app proxy to 9600 works

### Week 4: Event Logging (Magic Bus)
- [ ] Add page_view events to all three
- [ ] Add button_click events
- [ ] Add structure_load events
- [ ] Add molecular_command events (c-app)
- [ ] Verify events appear in vault/_logs/events-*.md

### Week 5: Testing & Polish
- [ ] Test each app in isolation
- [ ] Test all three running simultaneously
- [ ] Test auth flow across apps
- [ ] Test event logging
- [ ] Update CLAUDE.md for each app
- [ ] Add integration tests

### Week 6: Deployment
- [ ] Build production bundles
- [ ] Set up Nginx subdomain routing
- [ ] Deploy to ci.doi.bio, ai.doi.bio, c.doi.bio
- [ ] Monitor logs for issues
- [ ] Celebrate or debug (probably both)

## Testing Checklist

### Per-App Tests

**For each of ci-app, ai-app, c-app:**

- [ ] App starts on correct port
- [ ] Can access at http://localhost:{port}
- [ ] Redirects to login if not authenticated
- [ ] Can log in via login-app
- [ ] Returns to app after login
- [ ] Can load molecular structure
- [ ] Can interact with 3D viewer
- [ ] Can execute commands (c-app)
- [ ] Events logged to Magic Bus
- [ ] No console errors

### Integration Tests

- [ ] All three apps run simultaneously
- [ ] No port conflicts
- [ ] No resource conflicts (memory, CPU)
- [ ] API server handles requests from all three
- [ ] WebSocket connections work for all three
- [ ] Events from all three appear in event log
- [ ] Can switch between apps (different tabs)
- [ ] Auth session persists across apps

### Performance Tests

- [ ] All three apps load in <3 seconds
- [ ] Molecular viewers render in <1 second
- [ ] API responses <100ms
- [ ] Event logging doesn't slow down UI
- [ ] No memory leaks after 1 hour of use

## Conclusion

**What we're doing:**
- Integrating 3 similar molecular viz apps
- Giving them unique ports (9115, 9116, 9117)
- Connecting to central API (9600)
- Using central auth (login-app, 9103)
- Logging everything to Magic Bus

**What could go wrong:**
- Port conflicts (fixed by unique ports)
- CORS issues (fixed by API config)
- Auth loops (fixed by session checks)
- Viewer failures (fixed by proper library setup)
- User confusion (fixed by clear UI labels)

**How we'll succeed:**
- Clear documentation (this doc!)
- Step-by-step rollout (6 weeks)
- Test at each step
- Ask user for clarification when needed
- Keep sense of humor when things break

**Next step:** Confirm the purpose of ci-app and ai-app, then proceed with Week 1 tasks.

---

**Note to future self:** Yes, doing three apps at once is ambitious. But if we do it right, we'll have a unified molecular visualization suite that feeds data to the Magic Bus and helps Sherlock Holmes find scientists. Worth it.
