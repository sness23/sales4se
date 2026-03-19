# User System Research

**Date:** 2025-11-01
**Purpose:** Research user authentication and management from doibio/comms-app
**Status:** Complete

## Executive Summary

The doibio/comms-app uses **Supabase** for authentication with email/password login. Sessions are stored in browser cookies with 7-day expiration and cross-domain SSO support. However, the implementation has a critical limitation: **messages only store display names, not user IDs**, making it impossible to trace authorship or prevent impersonation.

## Full Research Documents

The complete research is available in the following documents:

1. **COMMS-APP-USER-RESEARCH-INDEX.md** - Master navigation guide
2. **comms-app-user-research.md** - Complete technical deep-dive (12 sections)
3. **comms-app-user-quick-reference.md** - Quick lookup guide
4. **comms-app-user-architecture.md** - Architecture diagrams and flows

## Key Findings Summary

### Authentication System
- **Provider:** Supabase Auth
- **Method:** Email/password
- **Session Storage:** Browser cookies (not localStorage)
- **Cookie Domain:** `.doi.bio` (cross-domain SSO)
- **Session Duration:** 7 days with auto-refresh
- **Client Library:** `@supabase/supabase-js`

### User Data Structure
```typescript
{
  id: string;              // Supabase UUID (primary identifier)
  email: string;           // User email
  user_metadata: {
    name: string;          // Display name (chosen at signup)
  };
  created_at: string;      // Account creation timestamp
}
```

### Message Data Structure
```typescript
{
  id: number;              // Message ID
  channel_id: number;      // Channel ID
  content: string;         // Message content
  author_name: string;     // Display name ONLY (no user ID!)
  created_at: string;      // Timestamp
  embedding?: number[];    // Vector embedding (optional)
}
```

### Critical Limitations

1. **No User ID in Messages**
   - Messages only store `author_name` (display name)
   - Display names are not unique
   - Cannot trace messages to specific user accounts
   - Potential for impersonation

2. **No Presence Tracking**
   - User status hardcoded as "Online"
   - No real-time presence updates

3. **No Authorization System**
   - No role-based access control
   - No permissions for channels or features

4. **No Profile Customization**
   - Display name set at signup, cannot be changed
   - No avatar support
   - No profile settings

5. **No Audit Trail**
   - Cannot determine true message author from display name alone
   - No deletion/edit tracking

## Architecture Components

### Frontend Components
- `AuthContext.tsx` - Global authentication state provider
- `Login.tsx` - Sign up/sign in forms
- `UserProfile.tsx` - Header user display dropdown
- `SettingsModal.tsx` - User settings and profile view

### Core Files
- `supabase.ts` - Supabase client configuration
- `cookie-storage.ts` - Custom SSO cookie storage implementation
- `types/database.ts` - TypeScript database schema types

### Key Hooks
- `useAuth()` - Access authentication context
- `useSupabase()` - Access Supabase client

### Authentication Flow

```
1. User enters email/password
2. Supabase.auth.signUp() or signInWithPassword()
3. Supabase returns session with JWT tokens
4. Session stored in cookies (access_token, refresh_token)
5. AuthContext provides user state globally
6. Protected routes check user !== null
```

### Session Management

```
- Cookie expiration: 7 days
- Auto-refresh: Before token expires
- Cross-domain: Works across *.doi.bio subdomains
- Persistence: Survives browser restart
- Logout: Calls supabase.auth.signOut(), clears cookies
```

## Recommendations for Sales4

Based on the research, here are the improvements we should make for sales4:

### 1. Store User ID with Messages
```typescript
interface ChatMessage {
  id: string;
  type: 'chat';
  clientId: string;        // Keep for backward compatibility
  userId: string;          // ADD: User UUID
  userName: string;        // ADD: Display name
  content: string;
  timestamp: string;
}
```

### 2. Add Presence Tracking
- Real-time online/offline status
- "Last seen" timestamps
- Typing indicators per user (not per client)

### 3. Implement Authorization
- Role-based access control (admin, moderator, user)
- Channel permissions (public, private, DM)
- Feature flags per role

### 4. Enable Profile Customization
- Allow display name changes
- Add avatar support
- User bio/status messages
- Theme preferences

### 5. Create Audit Trail
- Log all user actions (message send, edit, delete)
- Include user ID in all audit logs
- Track channel membership changes
- Export audit logs for compliance

### 6. Simplify for Sales4 (No Supabase)
Since sales4 is a latency testing framework, we should:
- Use **local file-based user storage** instead of Supabase
- Store users in `server/data/users.yml`
- Use **simple username/password** (or username only for testing)
- Session storage in **localStorage** (simpler than cookies for testing)
- Focus on **functionality over security** (this is a testing tool)

## Implementation Strategy for Sales4

### Phase 1: Basic User System
1. Add user login screen
2. Store user info in localStorage
3. Send userId + userName in all messages
4. Display userName in message list

### Phase 2: User Persistence
1. Create server-side user storage (`data/users.yml`)
2. Sync user list across clients
3. Allow user creation from UI

### Phase 3: Presence & Profiles
1. Add online/offline status
2. User profile modal
3. Display name customization
4. Avatar support (optional)

### Phase 4: DMs & Channels
1. Private DM channels per user pair
2. Channel membership tracking
3. User list in sidebar
4. DM notification badges

## Related Documents

- `PLAN-users.md` - Implementation plan for sales4 user system
- `PLAN-dms.md` - DM channels implementation plan
- `PLAN-channel-docs.md` - Channel documentation files plan

## Appendix: Code Examples

See the full research documents for complete code examples:
- User login flow
- Auth context implementation
- Message sending with user info
- Profile display components
- Settings modal implementation

## Conclusion

The doibio/comms-app provides a good foundation but has critical gaps in message authorship tracking. For sales4, we'll implement a **simplified user system** with proper user ID tracking, local file storage, and focus on latency testing use cases rather than production security.
