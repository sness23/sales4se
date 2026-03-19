# User System Implementation Plan

**Date:** 2025-11-01
**Purpose:** Add user authentication and identification to sales4
**Dependencies:** None
**Enables:** DMs, channel permissions, user profiles

## Overview

Implement a simple user system for sales4 that stores user IDs with messages, enables user login, and provides a foundation for DMs and channel-based features. This will be a **lightweight, file-based system** optimized for latency testing rather than production security.

## Design Decisions

### 1. No Supabase - Use Local File Storage
- Store users in `server/data/users.yml` (YML format)
- Simple username/password (bcrypt hashed)
- Session tokens stored in localStorage (client-side)
- Server validates session tokens via WebSocket

### 2. User ID + Display Name
- Every message includes both `userId` (UUID) and `userName` (display name)
- Display names can be changed without affecting message history
- Users can be uniquely identified even with duplicate display names

### 3. Session Management
- Client stores session token in localStorage
- Client sends session token on WebSocket connect
- Server validates token and assigns userId to connection
- Auto-login on page refresh if valid token exists

### 4. Simple Registration Flow
- Username + password (no email required for testing)
- Display name (can be different from username)
- Auto-generate avatar color from userId hash

## Data Structures

### User Record (server/data/users.yml)
```yaml
---
id: user-a7f3c8d9-4e2a-4b1e-9c3f-8d7e6f5a4b3c
username: alice
passwordHash: $2b$10$... # bcrypt hash
displayName: Alice Smith
createdAt: 2025-11-01T05:30:00.000000Z
avatarColor: "#8b5cf6"
status: online
lastSeen: 2025-11-01T05:30:00.000000Z
---
id: user-b8g4d9e0-5f3b-5c2f-0d4g-9e8f7g6h5i4j
username: bob
passwordHash: $2b$10$...
displayName: Bob Jones
createdAt: 2025-11-01T05:31:00.000000Z
avatarColor: "#6b21a8"
status: offline
lastSeen: 2025-11-01T05:35:00.000000Z
```

### Session Record (in-memory on server)
```typescript
interface Session {
  token: string;           // UUID session token
  userId: string;          // User UUID
  createdAt: string;       // Session creation time
  expiresAt: string;       // Expiration (7 days)
  lastActivity: string;    // Last activity timestamp
}
```

### Updated Message Types
```typescript
interface ChatMessage extends BaseMessage {
  type: 'chat';
  clientId: string;        // WebSocket client ID (keep for compatibility)
  userId: string;          // User UUID (NEW)
  userName: string;        // Display name (NEW)
  content: string;
  timestamp: string;
  senderRtlUs?: number;
  serverRecvTime?: string;
  serverBroadcastTime?: string;
}

interface TypingMessage extends BaseMessage {
  type: 'typing';
  clientId: string;
  userId: string;          // User UUID (NEW)
  userName: string;        // Display name (NEW)
  content: string;
  timestamp: string;
  senderRtlUs?: number;
  serverRecvTime?: string;
  serverBroadcastTime?: string;
}
```

### Login/Auth Messages
```typescript
interface LoginMessage extends BaseMessage {
  type: 'login';
  username: string;
  password: string;
}

interface LoginResponseMessage extends BaseMessage {
  type: 'login-response';
  success: boolean;
  token?: string;          // Session token (if success)
  userId?: string;         // User UUID (if success)
  userName?: string;       // Display name (if success)
  error?: string;          // Error message (if failed)
}

interface RegisterMessage extends BaseMessage {
  type: 'register';
  username: string;
  password: string;
  displayName: string;
}

interface RegisterResponseMessage extends BaseMessage {
  type: 'register-response';
  success: boolean;
  error?: string;
}

interface AuthMessage extends BaseMessage {
  type: 'auth';
  token: string;           // Session token from localStorage
}

interface AuthResponseMessage extends BaseMessage {
  type: 'auth-response';
  success: boolean;
  userId?: string;
  userName?: string;
  error?: string;
}
```

## Implementation Phases

### Phase 1: Server-Side User Storage

**Files to Create:**
- `server/src/services/user-manager.ts` - User CRUD operations
- `server/src/services/session-manager.ts` - Session token management
- `server/src/utils/crypto.ts` - Password hashing utilities
- `server/data/users.yml` - User data file

**Tasks:**
1. Install bcrypt: `npm install bcrypt @types/bcrypt`
2. Create UserManager class:
   - `createUser(username, password, displayName)` → User
   - `authenticateUser(username, password)` → User | null
   - `getUserById(userId)` → User | null
   - `getUserByUsername(username)` → User | null
   - `updateUser(userId, updates)` → User
   - `loadUsers()` - Load from YML file
   - `saveUser(user)` - Append to YML file
3. Create SessionManager class:
   - `createSession(userId)` → Session
   - `validateSession(token)` → Session | null
   - `deleteSession(token)` → void
   - `cleanExpiredSessions()` → void
4. Create crypto utilities:
   - `hashPassword(password)` → Promise<string>
   - `verifyPassword(password, hash)` → Promise<boolean>
   - `generateAvatarColor(userId)` → string

**Example Implementation:**
```typescript
// server/src/services/user-manager.ts
import * as fs from 'fs';
import * as yaml from 'js-yaml';
import { v4 as uuidv4 } from 'uuid';
import { hashPassword, verifyPassword, generateAvatarColor } from '../utils/crypto.js';

export interface User {
  id: string;
  username: string;
  passwordHash: string;
  displayName: string;
  createdAt: string;
  avatarColor: string;
  status: 'online' | 'offline';
  lastSeen: string;
}

export class UserManager {
  private users: Map<string, User> = new Map();
  private usersByUsername: Map<string, User> = new Map();
  private usersFilePath: string;

  constructor(dataDir: string = './data') {
    this.usersFilePath = `${dataDir}/users.yml`;
    this.loadUsers();
  }

  async createUser(username: string, password: string, displayName: string): Promise<User> {
    // Check if username exists
    if (this.usersByUsername.has(username)) {
      throw new Error('Username already exists');
    }

    const userId = `user-${uuidv4()}`;
    const passwordHash = await hashPassword(password);
    const now = new Date().toISOString();

    const user: User = {
      id: userId,
      username,
      passwordHash,
      displayName,
      createdAt: now,
      avatarColor: generateAvatarColor(userId),
      status: 'offline',
      lastSeen: now,
    };

    this.users.set(userId, user);
    this.usersByUsername.set(username, user);
    await this.saveUser(user);

    return user;
  }

  async authenticateUser(username: string, password: string): Promise<User | null> {
    const user = this.usersByUsername.get(username);
    if (!user) return null;

    const valid = await verifyPassword(password, user.passwordHash);
    return valid ? user : null;
  }

  // ... other methods
}
```

### Phase 2: WebSocket Auth Protocol

**Files to Modify:**
- `server/src/server/websocket-server.ts` - Handle auth messages
- `server/src/types/message.ts` - Add auth message types

**Tasks:**
1. Add UserManager and SessionManager to Sales4Server
2. Handle 'login' messages:
   - Validate credentials
   - Create session
   - Send login-response with token
3. Handle 'register' messages:
   - Create user
   - Send register-response
4. Handle 'auth' messages (auto-login):
   - Validate session token
   - Associate userId with WebSocket client
   - Send auth-response
5. Update Client interface to include userId:
   ```typescript
   interface Client {
     id: string;          // client-1, client-2, etc.
     ws: WebSocket;
     connectedAt: string;
     userId?: string;     // User UUID (after auth)
     userName?: string;   // Display name (after auth)
   }
   ```
6. Update handleChatMessage to include userId and userName
7. Update handleTypingMessage to include userId and userName

### Phase 3: Client-Side Auth UI

**Files to Create:**
- `comms-app/src/components/LoginScreen.tsx` - Login/register form
- `comms-app/src/contexts/AuthContext.tsx` - Auth state management
- `comms-app/src/hooks/useAuth.ts` - Auth hook

**Files to Modify:**
- `comms-app/src/App.tsx` - Show LoginScreen if not authenticated
- `comms-app/src/hooks/useWebSocket.ts` - Send auth token on connect
- `comms-app/src/types/message.ts` - Add auth message types

**Tasks:**
1. Create AuthContext:
   - Store: userId, userName, token, isAuthenticated
   - Actions: login(), register(), logout()
   - Persist token to localStorage
2. Create LoginScreen:
   - Tabs for "Sign In" and "Sign Up"
   - Username + password fields
   - Display name field (sign up only)
   - Submit → send login/register message via WebSocket
3. Update useWebSocket:
   - On connection, send 'auth' message if token exists
   - Handle 'login-response' → save token, update AuthContext
   - Handle 'register-response' → show success/error
   - Handle 'auth-response' → update AuthContext
4. Update App.tsx:
   - Show LoginScreen if !isAuthenticated
   - Show main chat UI if isAuthenticated
5. Update message sending:
   - Include userId and userName from AuthContext

**Example LoginScreen:**
```typescript
// comms-app/src/components/LoginScreen.tsx
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

export function LoginScreen() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const { login, register } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'login') {
      login(username, password);
    } else {
      register(username, password, displayName);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-card">
        <h1>sales4ce</h1>
        <div className="tabs">
          <button
            className={mode === 'login' ? 'active' : ''}
            onClick={() => setMode('login')}
          >
            Sign In
          </button>
          <button
            className={mode === 'register' ? 'active' : ''}
            onClick={() => setMode('register')}
          >
            Sign Up
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {mode === 'register' && (
            <input
              type="text"
              placeholder="Display Name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
            />
          )}
          <button type="submit">
            {mode === 'login' ? 'Sign In' : 'Sign Up'}
          </button>
        </form>
      </div>
    </div>
  );
}
```

### Phase 4: Update Message Display

**Files to Modify:**
- `comms-app/src/components/MessageList.tsx` - Show userName instead of clientId
- `comms-app/src/components/Sidebar.tsx` - Show current user info

**Tasks:**
1. Update MessageList to display userName
2. Show avatar with avatarColor
3. Update typing indicator to show userName
4. Update Sidebar workspace header to show current user

### Phase 5: User Presence

**Files to Modify:**
- `server/src/server/websocket-server.ts` - Track user status
- `comms-app/src/components/Sidebar.tsx` - Show online users

**Tasks:**
1. Set user status to 'online' on auth
2. Set user status to 'offline' on disconnect
3. Update lastSeen timestamp on activity
4. Broadcast user status changes to all clients
5. Add "Online Users" section to sidebar
6. Show green dot for online, gray for offline

## Testing Plan

### Unit Tests
1. UserManager:
   - Create user with valid credentials
   - Reject duplicate username
   - Authenticate with correct password
   - Reject incorrect password
2. SessionManager:
   - Create session
   - Validate valid token
   - Reject expired token
   - Reject invalid token
3. Crypto:
   - Hash password
   - Verify correct password
   - Reject incorrect password
   - Generate consistent avatar color

### Integration Tests
1. WebSocket auth flow:
   - Connect → send auth with valid token → receive auth-response success
   - Connect → send auth with invalid token → receive auth-response error
   - Send login with valid credentials → receive token
   - Send login with invalid credentials → receive error
   - Send register with new username → success
   - Send register with existing username → error
2. Message sending:
   - Authenticated user sends chat → other users receive with userId/userName
   - Unauthenticated user sends chat → rejected (optional)

### Manual Testing
1. Register new account
2. Login with account
3. Send messages, verify userName appears
4. Refresh page, verify auto-login
5. Logout, verify return to login screen
6. Open second browser, login as different user
7. Verify both users see each other's messages with correct names

## Migration Strategy

### Backward Compatibility
- Keep clientId in messages for now
- Gradually transition UI to show userName instead of clientId
- Later: remove clientId once DMs are implemented

### Existing Data
- No existing users to migrate (fresh start)
- Clear localStorage to reset sessions

## Security Considerations

**Note:** This is a **latency testing framework**, not a production app. Security is minimal:
- Passwords are bcrypt hashed (good practice)
- No email verification (not needed)
- No password reset (just create new account)
- No rate limiting (testing tool)
- No HTTPS requirement (localhost testing)
- Session tokens in localStorage (simpler than cookies)

**Production Upgrade Path:**
If sales4 becomes production-ready:
- Switch to Supabase or Auth0
- Add email verification
- Implement password reset
- Add rate limiting
- Require HTTPS
- Use httpOnly cookies for sessions
- Add 2FA support

## Success Criteria

- [ ] Users can register new accounts
- [ ] Users can login with username/password
- [ ] Sessions persist across page refresh
- [ ] Messages show userName instead of clientId
- [ ] User avatars display with consistent colors
- [ ] Online/offline status updates in real-time
- [ ] Multiple users can chat simultaneously
- [ ] User data persists in users.yml file
- [ ] All existing latency measurements still work

## Timeline Estimate

- Phase 1 (Server Storage): 2-3 hours
- Phase 2 (WebSocket Auth): 1-2 hours
- Phase 3 (Client Auth UI): 2-3 hours
- Phase 4 (Message Display): 1 hour
- Phase 5 (Presence): 1 hour
- Testing & Polish: 1-2 hours

**Total: 8-12 hours**

## Next Steps

After user system is complete:
1. Implement DMs (see PLAN-dms.md)
2. Add channel docs (see PLAN-channel-docs.md)
3. Add user profiles and settings
4. Add channel permissions
