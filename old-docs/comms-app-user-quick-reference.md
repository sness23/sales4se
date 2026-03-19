# Comms-App User Implementation - Quick Reference

## File Locations

| Component | Path |
|-----------|------|
| Auth Context | `/home/sness/data/dev/doibio/comms-app/src/contexts/AuthContext.tsx` |
| Login Form | `/home/sness/data/dev/doibio/comms-app/src/components/Login.tsx` |
| User Profile | `/home/sness/data/dev/doibio/comms-app/src/components/UserProfile.tsx` |
| Settings Modal | `/home/sness/data/dev/doibio/comms-app/src/components/SettingsModal.tsx` |
| Supabase Config | `/home/sness/data/dev/doibio/comms-app/src/lib/supabase.ts` |
| Cookie Storage | `/home/sness/data/dev/doibio/comms-app/src/lib/cookie-storage.ts` |
| Main App | `/home/sness/data/dev/doibio/comms-app/src/App.tsx` (3000+ lines) |

## User Data Structure

```typescript
// From Supabase auth
interface User {
  id: string                    // UUID
  email: string                 // Email address
  user_metadata?: {
    name: string                // Display name (set at signup)
  }
  created_at: string            // Account creation timestamp
}

// Message format
interface ChannelMessage {
  id: string
  channel_id: string
  author: string                // 'user' | 'ai' | 'system' | 'admin'
  author_name: string           // Display name (NOT user ID!)
  text: string
  timestamp: string
}
```

## Key Functions

### Get User Display Name (App.tsx:220)
```typescript
const getUserName = () => {
  return user?.user_metadata?.name || user?.email?.split('@')[0] || 'User'
}
```

### Send Message with User Info (App.tsx:2072+)
```typescript
// When sending to API:
body: JSON.stringify({
  text: trimmedText,
  author_name: getUserName()  // Display name only
})
```

### Render Message (App.tsx:3035+)
```typescript
{channelMessages.map(msg => (
  <div className={`message ${msg.author === 'ai' ? 'ai-message' : ...}`}>
    <span className="message-author">{msg.author_name}</span>
    <span className="message-time">{formatTime(msg.timestamp)}</span>
    <div className="message-text">{msg.text}</div>
  </div>
))}
```

## Authentication Methods

### Sign In
```typescript
const { error } = await supabase.auth.signInWithPassword({ email, password })
```

### Sign Up
```typescript
const { error } = await supabase.auth.signUp({
  email,
  password,
  options: { data: { name } }  // Stores name in user_metadata
})
```

### Sign Out
```typescript
await supabase.auth.signOut()
```

### Get Current User
```typescript
const { user, loading, isAuthenticated } = useAuth()
```

## Session Management

- **Storage:** Browser cookies (not localStorage)
- **Domain:** `.doi.bio` (enables cross-subdomain SSO)
- **Expiration:** 7 days
- **Refresh:** Automatic token refresh enabled
- **Key Pattern:** `sb-<project-ref>-auth-token`

## User Information Flow

```
Sign Up Form (email, password, name)
        ↓
Supabase Auth (creates user with user_metadata.name)
        ↓
Session Cookie (stored in .doi.bio domain)
        ↓
AuthContext (user object from Supabase)
        ↓
useAuth() hook (components consume user data)
        ↓
getUserName() (derive display name)
        ↓
Message sent with author_name
        ↓
Backend stores message with author_name only
        ↓
Frontend renders with author_name
```

## Settings Available

**Displayed to User:**
- Username (user_metadata.name or email prefix)
- Email
- User ID (UUID)
- Account Created date
- Sign Out button

**Not Implemented:**
- Profile picture/avatar
- User bio/description
- Presence/availability
- User roles/permissions
- Display name uniqueness

## Important Notes

1. **No User ID in Messages**
   - Messages store `author_name` (string), not Supabase `user.id`
   - Display names are not unique
   - Cannot trace message back to specific UUID

2. **Display Name Priority**
   1. `user.user_metadata.name` (from signup)
   2. `user.email.split('@')[0]` (email prefix)
   3. `'User'` (fallback)

3. **Message Author Types**
   - `'user'` — Regular user messages
   - `'ai'` — AI assistant (Cohere) responses
   - `'system'` — Shell command outputs
   - `'admin'` — System messages (not used)

4. **Cross-Domain SSO**
   - Uses custom cookie-storage for Supabase
   - Works across all `*.doi.bio` subdomains
   - Session shared automatically

5. **Status Hardcoded**
   - User status is hardcoded as "Online"
   - No real presence tracking implemented

## API Endpoints (Backend)

Messages are sent to:
- `POST /api/channels/{channelId}/messages`
- `POST /api/visitor-sessions/{visitorId}/messages`
- `POST /api/messages` (for entity messages)

All include: `{ text, author_name }`

## Testing Tips

1. **Sign Up:** Create account with email, password, and name
2. **Check Cookie:** Look for `sb-*-auth-token` in browser DevTools
3. **Check AuthContext:** Verify `user` object contains `user_metadata.name`
4. **Send Message:** Author name comes from `getUserName()`
5. **Settings:** Click gear icon to see user profile info

## Environment Variables

```env
VITE_SUPABASE_URL=https://jctniufluoqjguzzuxep.supabase.co
VITE_SUPABASE_ANON_KEY=<jwt-token>
```

## Dependencies

- `@supabase/supabase-js` v2.75.0
- React 19.1.1
- TypeScript ~5.9.3

