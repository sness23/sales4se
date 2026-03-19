# SSO Testing Guide

## ✅ SSO Implementation Complete!

All apps have been updated to use cookie-based SSO across `*.doi.bio` subdomains.

### Updated Apps

- ✅ login-app
- ✅ comms-app
- ✅ tables-app
- ✅ docs-app
- ✅ leads-app
- ✅ earn-app
- ✅ vid-app

---

## Testing SSO

### Prerequisites

1. **Make sure nginx is in DEV mode:**
   ```bash
   ./switch-nginx-mode.sh
   # Choose option 1 (DEV mode)
   ```

2. **Start all services:**
   ```bash
   npm start
   ```
   This starts API, worker, and all frontend apps.

3. **Verify apps are running:**
   ```bash
   # Open in browser:
   http://local.login.doi.bio
   http://local.comms.doi.bio
   http://local.tables.doi.bio
   http://local.docs.doi.bio
   http://local.leads.doi.bio
   ```

---

## Test Scenarios

### Test 1: Basic Login Flow

1. Open http://local.login.doi.bio
2. Sign up or log in with your credentials
3. **Expected:** Login successful, session cookie set
4. **Verify cookie:**
   - Open DevTools → Application → Cookies
   - Look for cookies starting with `sb-`
   - Domain should be `.doi.bio` (note the leading dot!)

### Test 2: Auto-Login on Other Apps

1. After logging in at login-app
2. Open http://local.comms.doi.bio in same browser
3. **Expected:** Automatically logged in! No login prompt
4. Open http://local.tables.doi.bio
5. **Expected:** Also automatically logged in!
6. Try http://local.docs.doi.bio
7. **Expected:** Still logged in!

### Test 3: Session Persistence

1. Log in at any app
2. Close the browser completely
3. Reopen browser
4. Go to http://local.comms.doi.bio
5. **Expected:** Still logged in (cookie persists for 7 days)

### Test 4: Logout Propagation

1. Log in at login-app
2. Navigate to comms-app (should be logged in)
3. Log out from comms-app
4. Navigate to tables-app
5. **Expected:** Should be logged out (cookie deleted across all apps)

### Test 5: Cross-App Navigation

1. Log in at login-app
2. Click around to different apps:
   - http://local.comms.doi.bio
   - http://local.tables.doi.bio
   - http://local.docs.doi.bio
3. **Expected:** All apps show you as logged in, no additional prompts

---

## Debugging Tools

### Check Cookies in Browser Console

```javascript
// See all cookies
document.cookie

// Should show something like:
// "sb-xxxxxxxx-auth-token=...; domain=.doi.bio"
```

### Verify Cookie Domain

1. Open DevTools
2. Go to Application tab
3. Click Cookies in sidebar
4. Select `local.comms.doi.bio`
5. Look for cookies with Domain = `.doi.bio`

**✅ Correct:** Domain is `.doi.bio` (with leading dot)
**❌ Wrong:** Domain is `local.comms.doi.bio` (specific subdomain only)

### Test Cookie Access Across Subdomains

```javascript
// Run this on http://local.comms.doi.bio
const cookies = document.cookie
console.log('Cookies:', cookies)

// Then run on http://local.tables.doi.bio
const cookies = document.cookie
console.log('Cookies:', cookies)

// Should see the SAME cookies on both!
```

### Check Supabase Session

```javascript
// In browser console on any app:
import { supabase } from './src/lib/supabase'

const { data: { session } } = await supabase.auth.getSession()
console.log('Session:', session)
console.log('User:', session?.user)
```

---

## Common Issues & Solutions

### Issue: "Not logged in" on other apps

**Debug:**
1. Check cookie domain in DevTools
2. Should be `.doi.bio` (with dot)
3. If it's `local.comms.doi.bio` (no dot), cookie is not shared

**Solution:**
- Cookie storage helper should set `domain: '.doi.bio'`
- Check `/src/lib/cookie-storage.ts` has correct domain
- Restart dev servers

### Issue: Cookies not persisting after refresh

**Debug:**
```javascript
document.cookie
// Check if cookies have max-age set
```

**Solution:**
- Cookie storage sets `maxAge: 60 * 60 * 24 * 7` (7 days)
- Verify in cookie-storage.ts

### Issue: Login works on localhost but not local.doi.bio

**Debug:**
- Check `/etc/hosts` has correct entries
- Flush DNS cache:
  ```bash
  sudo dscacheutil -flushcache
  sudo killall -HUP mDNSResponder
  ```

**Solution:**
- Ensure `/etc/hosts` has:
  ```
  127.0.0.1  local.doi.bio local.comms.doi.bio local.tables.doi.bio ...
  ```

### Issue: TypeScript errors about cookieStorage

**Error:**
```
Cannot find module './cookie-storage'
```

**Solution:**
- Make sure `cookie-storage.ts` exists in `src/lib/` folder
- Run `npm install` to ensure dependencies are installed
- Restart TypeScript server in your IDE

---

## Advanced Testing

### Test Cookie Sharing with Network Tab

1. Log in at login-app
2. Open DevTools → Network tab
3. Navigate to comms-app
4. Look at request headers
5. **Expected:** See `Cookie: sb-...` in request headers

### Test Logout Cleanup

```javascript
// After logout, check cookies are cleared:
document.cookie
// Should NOT see any sb-* cookies
```

### Test Multiple Users

1. Open login-app in regular browser
2. Log in as User A
3. Open login-app in incognito window
4. Log in as User B
5. Both sessions should be independent

---

## Production Deployment Notes

### Update Cookie Settings for HTTPS

In `cookie-storage.ts`, when deploying to production:

```typescript
const {
  domain = '.doi.bio',
  secure = true,  // ← Change to true for HTTPS!
  sameSite = 'lax'
} = options
```

Or make it dynamic:
```typescript
secure = window.location.protocol === 'https:'
```

### nginx HTTPS Configuration

For production, update nginx config:

```nginx
server {
    listen 443 ssl;
    server_name *.doi.bio;

    ssl_certificate /path/to/cert;
    ssl_certificate_key /path/to/key;

    # ... rest of config
}
```

---

## Summary

### What Was Changed

1. **Created cookie storage helper** in each app's `src/lib/cookie-storage.ts`
2. **Updated Supabase client** in each app's `src/lib/supabase.ts` to use cookie storage
3. **Cookies now use domain `.doi.bio`** so all subdomains can access them

### How It Works

```
Login at login.doi.bio
    ↓
Supabase sets session
    ↓
Cookie storage saves to .doi.bio domain
    ↓
Navigate to comms.doi.bio
    ↓
Supabase reads cookie from .doi.bio
    ↓
Automatically logged in! ✓
```

### Files Modified

Each app now has:
- `src/lib/cookie-storage.ts` (new file)
- `src/lib/supabase.ts` (updated to use cookie storage)

---

## Next Steps

1. ✅ Test basic login flow
2. ✅ Test cross-app navigation
3. ✅ Test session persistence
4. ✅ Test logout propagation
5. 🔄 Update for production (HTTPS, secure cookies)
6. 🔄 Monitor and fix any edge cases

---

**SSO Status:** ✅ Implemented and ready for testing!
**Last Updated:** 2025-10-22
