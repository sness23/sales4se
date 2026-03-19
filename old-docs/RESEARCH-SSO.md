# SSO Research: Single Sign-On Across Subdomain Apps

## Problem Statement

We have multiple apps running on different subdomains:
- `local.login.doi.bio` - Login/auth app
- `local.comms.doi.bio` - Chat app
- `local.tables.doi.bio` - Tables app
- `local.docs.doi.bio` - Docs app
- etc.

**Current Issue:** Logging into `login-app` doesn't automatically log you into the other apps. Each app requires separate authentication.

**Goal:** Implement Single Sign-On (SSO) so that logging into one app automatically authenticates all other apps on `*.doi.bio` subdomains.

---

## Architecture Overview

### Current Setup

```
login-app (local.login.doi.bio)
  ↓ Uses Supabase Auth
  ↓ Stores session in localStorage
  ↓ Session is domain-specific (login.doi.bio only)

comms-app (local.comms.doi.bio)
  ↓ Also uses Supabase Auth
  ↓ Has its own localStorage
  ↓ Cannot see login-app's session
  ↓ Requires separate login ❌
```

### Why It Doesn't Work

**Problem 1: localStorage is domain-specific**
- `localStorage` on `login.doi.bio` is isolated from `comms.doi.bio`
- Browsers enforce Same-Origin Policy
- Each subdomain has its own storage

**Problem 2: Cookies are domain-specific by default**
- Without proper configuration, cookies are scoped to specific subdomain
- `login.doi.bio` cookies don't transfer to `comms.doi.bio`

**Problem 3: Supabase client is initialized per-app**
- Each app creates its own Supabase client
- No shared session state

---

## SSO Approaches for Subdomain Apps

### Approach 1: Shared Cookie Domain ⭐ RECOMMENDED

**How it works:**
Set cookies at the parent domain level (`.doi.bio`) so all subdomains can access them.

**Pros:**
- Native browser support
- Secure (HttpOnly, Secure flags)
- Works with Supabase's built-in session management
- Most reliable across browsers

**Cons:**
- Requires backend API to set cookies
- Must configure Supabase to use cookie-based sessions

**Implementation:**
```typescript
// In backend API (src/api.ts)
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: {
      // Custom storage that uses cookies instead of localStorage
      getItem: (key) => getCookie(key),
      setItem: (key, value) => {
        setCookie(key, value, {
          domain: '.doi.bio',  // ← Parent domain!
          httpOnly: true,
          secure: true,
          sameSite: 'lax',
          maxAge: 60 * 60 * 24 * 7 // 7 days
        })
      },
      removeItem: (key) => deleteCookie(key)
    }
  }
})
```

**Frontend apps:**
```typescript
// Each app uses cookie-based session
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: cookieStorage,  // Custom cookie storage
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false
  }
})
```

---

### Approach 2: Central Auth Server with Token Exchange

**How it works:**
1. User logs in at `login.doi.bio`
2. Login app redirects to `comms.doi.bio?token=xyz`
3. Comms app exchanges token for session

**Pros:**
- No cookies needed
- Works across different domains (not just subdomains)
- Centralized auth logic

**Cons:**
- More complex
- Token in URL is less secure
- Need to implement token exchange endpoint

**Implementation:**
```typescript
// 1. Login app: After successful login
const { session } = await supabase.auth.signInWithPassword({ email, password })
const token = session.access_token

// Redirect with token
window.location.href = `http://local.comms.doi.bio?auth_token=${token}`

// 2. Comms app: On load
const urlParams = new URLSearchParams(window.location.search)
const token = urlParams.get('auth_token')

if (token) {
  await supabase.auth.setSession({
    access_token: token,
    refresh_token: refreshToken
  })
}
```

---

### Approach 3: postMessage API for Cross-Origin Communication

**How it works:**
Use `window.postMessage()` to share session between apps via iframes or popups.

**Pros:**
- No backend changes needed
- Works in browser only

**Cons:**
- Complex to implement
- Race conditions
- Security concerns (verify origins)
- Unreliable (popup blockers)

**Not recommended for production.**

---

### Approach 4: BroadcastChannel API

**How it works:**
Use `BroadcastChannel` to sync session across tabs/windows on same origin.

**Limitation:**
❌ **Only works on same origin** (e.g., same subdomain)
❌ Won't work across `login.doi.bio` and `comms.doi.bio`

**Not applicable for cross-subdomain SSO.**

---

## Recommended Solution: Cookie-Based SSO with Supabase

### Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Backend API (port 9500)                   │
│                                                               │
│  1. Handles Supabase authentication                          │
│  2. Sets session cookies with domain=.doi.bio             │
│  3. All subdomains can read these cookies                    │
└─────────────────────────────────────────────────────────────┘
                          ↓
        ┌─────────────────┴─────────────────┐
        ↓                                    ↓
┌───────────────────┐              ┌───────────────────┐
│   login-app       │              │   comms-app       │
│ login.doi.bio   │              │ comms.doi.bio   │
│                   │              │                   │
│ - Redirects to    │              │ - Reads cookie    │
│   API for auth    │              │ - Auto-logged in! │
└───────────────────┘              └───────────────────┘
```

### Step-by-Step Implementation

#### Step 1: Install Dependencies

```bash
npm install cookie cookie-parser
npm install -D @types/cookie @types/cookie-parser
```

#### Step 2: Add Cookie Storage Helpers

Create `src/lib/cookie-storage.ts`:

```typescript
import cookie from 'cookie'

/**
 * Cookie-based storage for Supabase auth
 * Works across all *.doi.bio subdomains
 */
export const cookieStorage = {
  getItem: (key: string): string | null => {
    if (typeof document === 'undefined') return null

    const cookies = cookie.parse(document.cookie)
    return cookies[key] || null
  },

  setItem: (key: string, value: string): void => {
    if (typeof document === 'undefined') return

    // Set cookie at parent domain level
    const cookieOptions = {
      domain: '.doi.bio',  // ← Works on all subdomains!
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      sameSite: 'lax' as const,
      secure: false // Set to true in production with HTTPS
    }

    document.cookie = cookie.serialize(key, value, cookieOptions)
  },

  removeItem: (key: string): void => {
    if (typeof document === 'undefined') return

    document.cookie = cookie.serialize(key, '', {
      domain: '.doi.bio',
      path: '/',
      maxAge: -1
    })
  }
}
```

#### Step 3: Update Each App's Supabase Client

In each app (comms-app, tables-app, docs-app, etc.):

**Before:**
```typescript
// src/supabaseClient.ts (or similar)
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)
```

**After:**
```typescript
import { createClient } from '@supabase/supabase-js'
import { cookieStorage } from './lib/cookie-storage'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
  {
    auth: {
      storage: cookieStorage,  // ← Use shared cookie storage!
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    }
  }
)

export { supabase }
```

#### Step 4: Update Login App

The login app needs to properly set the cookie after authentication:

```typescript
// login-app/src/Login.tsx (or similar)

const handleLogin = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })

  if (error) {
    console.error('Login error:', error.message)
    return
  }

  // Session is now stored in cookie at .doi.bio domain
  console.log('✓ Logged in! Session stored in cookie')

  // Redirect to main app (or stay on current page)
  window.location.href = 'http://local.comms.doi.bio'
}
```

#### Step 5: Update Other Apps to Check Session

Each app should check for session on mount:

```typescript
// comms-app/src/App.tsx (and other apps)

useEffect(() => {
  // Check if user is already logged in via cookie
  const checkSession = async () => {
    const { data: { session } } = await supabase.auth.getSession()

    if (session) {
      console.log('✓ Already logged in via SSO!')
      setUser(session.user)
    } else {
      // Redirect to login app
      window.location.href = 'http://local.login.doi.bio'
    }
  }

  checkSession()

  // Listen for auth state changes
  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    (event, session) => {
      if (event === 'SIGNED_IN') {
        setUser(session?.user || null)
      } else if (event === 'SIGNED_OUT') {
        setUser(null)
        window.location.href = 'http://local.login.doi.bio'
      }
    }
  )

  return () => subscription.unsubscribe()
}, [])
```

---

## Testing SSO

### Test Scenarios

1. **Basic Login Flow**
   ```
   1. Go to http://local.login.doi.bio
   2. Log in with email/password
   3. Should redirect to comms app
   4. Comms app should show user as logged in ✓
   ```

2. **Cross-App Navigation**
   ```
   1. Log in at login-app
   2. Navigate to http://local.tables.doi.bio
   3. Should be automatically logged in ✓
   4. Navigate to http://local.docs.doi.bio
   5. Should be automatically logged in ✓
   ```

3. **Session Persistence**
   ```
   1. Log in at any app
   2. Close browser
   3. Reopen browser
   4. Go to any app
   5. Should still be logged in ✓
   ```

4. **Logout Propagation**
   ```
   1. Log in at login-app
   2. Navigate to comms-app
   3. Log out from comms-app
   4. Navigate to tables-app
   5. Should be logged out ✓
   ```

### Debugging Tools

**1. Check Cookies in DevTools**
```javascript
// In browser console
document.cookie

// Should see:
// "sb-<project>-auth-token=...; domain=.doi.bio; ..."
```

**2. Verify Cookie Domain**
```javascript
// In DevTools → Application → Cookies
// Look for cookies with Domain = .doi.bio
```

**3. Test Cookie Access**
```javascript
// On any subdomain, run:
import { cookieStorage } from './lib/cookie-storage'

const token = cookieStorage.getItem('sb-<project>-auth-token')
console.log('Token:', token ? 'Found!' : 'Not found')
```

**4. Check Supabase Session**
```javascript
const { data: { session } } = await supabase.auth.getSession()
console.log('Session:', session)
```

---

## Common Issues & Solutions

### Issue 1: Cookies Not Sharing Across Subdomains

**Symptom:** Login works on `login.doi.bio` but not on `comms.doi.bio`

**Debug:**
```javascript
// Check cookie domain in DevTools
// Should be: .doi.bio (note the leading dot)
// If it's: login.doi.bio (no dot) → WRONG
```

**Solution:**
```typescript
// Make sure domain starts with dot
domain: '.doi.bio'  // ✓ Correct
domain: 'doi.bio'   // ❌ Wrong (missing dot)
```

---

### Issue 2: Cookies Not Persisting After Refresh

**Symptom:** Logged in, but after page refresh, logged out

**Debug:**
```javascript
// Check maxAge in cookie
console.log(document.cookie)
```

**Solution:**
```typescript
// Set longer maxAge
maxAge: 60 * 60 * 24 * 7  // 7 days in seconds
```

---

### Issue 3: HTTPS/Secure Flag Issues

**Symptom:** Works on localhost but not on production with HTTPS

**Solution:**
```typescript
// For local development (HTTP)
secure: false

// For production (HTTPS)
secure: true
```

Or make it dynamic:
```typescript
secure: window.location.protocol === 'https:'
```

---

### Issue 4: SameSite Cookie Restrictions

**Symptom:** Cookies not sent on cross-origin requests

**Solution:**
```typescript
sameSite: 'lax'  // Recommended for subdomains
// Or
sameSite: 'none' // If you need cross-origin (requires secure: true)
```

---

### Issue 5: Supabase Session Not Updating

**Symptom:** Cookie is set but Supabase doesn't detect session

**Debug:**
```javascript
const { data, error } = await supabase.auth.getSession()
console.log('Session:', data.session)
console.log('Error:', error)
```

**Solution:**
Call `supabase.auth.refreshSession()` after setting cookie:
```typescript
await supabase.auth.refreshSession()
```

---

## Alternative: Backend-Only Session Management

If cookie-based approach doesn't work, use backend-managed sessions:

### Architecture

```
1. User logs in at login-app
2. Backend creates session in database (sessions table)
3. Backend sends session_id cookie to client
4. All apps send session_id to backend for auth
5. Backend validates session_id and returns user info
```

### Implementation

**Backend (src/api.ts):**
```typescript
// Session table schema
// CREATE TABLE sessions (
//   id TEXT PRIMARY KEY,
//   user_id TEXT,
//   expires_at TIMESTAMP,
//   created_at TIMESTAMP
// )

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body

  // Authenticate with Supabase
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  })

  if (error) return res.status(401).json({ error: error.message })

  // Create session in database
  const sessionId = ulid()
  await db.prepare(`
    INSERT INTO sessions (id, user_id, expires_at, created_at)
    VALUES (?, ?, ?, ?)
  `).run(
    sessionId,
    data.user.id,
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    new Date()
  )

  // Set cookie
  res.cookie('session_id', sessionId, {
    domain: '.doi.bio',
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000
  })

  res.json({ user: data.user })
})

app.get('/api/auth/me', async (req, res) => {
  const sessionId = req.cookies.session_id

  if (!sessionId) {
    return res.status(401).json({ error: 'Not authenticated' })
  }

  // Look up session
  const session = await db.prepare(`
    SELECT * FROM sessions WHERE id = ? AND expires_at > ?
  `).get(sessionId, new Date())

  if (!session) {
    return res.status(401).json({ error: 'Invalid session' })
  }

  // Get user from Supabase
  const { data: { user } } = await supabase.auth.admin.getUserById(session.user_id)

  res.json({ user })
})
```

**Frontend:**
```typescript
// Check auth on app load
const checkAuth = async () => {
  const response = await fetch('http://localhost:9600/api/auth/me', {
    credentials: 'include' // Important! Sends cookies
  })

  if (response.ok) {
    const { user } = await response.json()
    setUser(user)
  } else {
    window.location.href = 'http://local.login.doi.bio'
  }
}
```

---

## Security Considerations

### 1. Cookie Security Flags

Always use these flags in production:
```typescript
{
  httpOnly: true,   // Prevents JavaScript access (XSS protection)
  secure: true,     // HTTPS only
  sameSite: 'lax',  // CSRF protection
  domain: '.doi.bio'
}
```

### 2. Token Expiration

Set reasonable expiration times:
```typescript
maxAge: 60 * 60 * 24 * 7  // 7 days
// Or
maxAge: 60 * 60           // 1 hour (more secure)
```

### 3. CORS Configuration

If using backend API:
```typescript
app.use(cors({
  origin: [
    'http://local.login.doi.bio',
    'http://local.comms.doi.bio',
    'http://local.tables.doi.bio'
    // etc.
  ],
  credentials: true  // ← Important for cookies!
}))
```

### 4. Logout Cleanup

Clear cookies on all domains:
```typescript
const handleLogout = async () => {
  await supabase.auth.signOut()

  // Clear cookie
  cookieStorage.removeItem('sb-<project>-auth-token')

  // Redirect to login
  window.location.href = 'http://local.login.doi.bio'
}
```

---

## Production Deployment

### nginx Configuration

For production with HTTPS:

```nginx
# All subdomains use HTTPS
server {
    listen 443 ssl;
    server_name *.doi.bio;

    ssl_certificate /etc/letsencrypt/live/doi.bio/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/doi.bio/privkey.pem;

    # ... rest of config
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name *.doi.bio;
    return 301 https://$host$request_uri;
}
```

### Environment Variables

```bash
# .env (all apps)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_COOKIE_DOMAIN=.doi.bio
VITE_COOKIE_SECURE=true  # Production
```

---

## Summary & Next Steps

### Recommended Approach

✅ **Use Cookie-Based SSO with Shared Domain**

**Why:**
- Simple to implement
- Secure (HttpOnly, Secure flags)
- Works with Supabase out of the box
- Reliable across all browsers

### Implementation Checklist

- [ ] Create `src/lib/cookie-storage.ts` helper
- [ ] Update each app's Supabase client to use `cookieStorage`
- [ ] Test login flow across apps
- [ ] Test session persistence
- [ ] Test logout propagation
- [ ] Add error handling
- [ ] Configure for production (HTTPS, secure cookies)
- [ ] Update nginx config for production

### Testing Checklist

- [ ] Login at login-app → auto-login at comms-app
- [ ] Login at login-app → auto-login at tables-app
- [ ] Login at login-app → auto-login at docs-app
- [ ] Refresh page → still logged in
- [ ] Close browser → reopen → still logged in
- [ ] Logout from any app → logged out everywhere

---

## References

- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Cookie SameSite Attribute](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Set-Cookie/SameSite)
- [HTTP Cookies - MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies)
- [Cross-Origin Resource Sharing (CORS)](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)

---

**Last Updated:** 2025-10-22
**Status:** Ready for implementation
