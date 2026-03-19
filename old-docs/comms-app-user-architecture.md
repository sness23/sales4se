# Comms-App User Architecture - Visual Guide

## 1. Authentication Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER AUTHENTICATION FLOW                      │
└─────────────────────────────────────────────────────────────────┘

                          ┌──────────────┐
                          │ User Opens   │
                          │ Application  │
                          └──────┬───────┘
                                 │
                    ┌────────────▼────────────┐
                    │ AuthProvider mounts     │
                    │ Checks for session      │
                    └────────────┬────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │ Session exists?         │
                    └────────┬────────────┬───┘
                             │            │
                    ┌────────▼──┐    ┌────▼──────┐
                    │ YES:       │    │ NO:        │
                    │ Load user  │    │ Show Login │
                    └────────┬──┘    │ Component  │
                             │       └────┬───────┘
                             │            │
                             │     ┌──────▼────────┐
                             │     │ User enters:   │
                             │     │ • email        │
                             │     │ • password     │
                             │     │ • name (signup)│
                             │     └──────┬────────┘
                             │            │
                             │     ┌──────▼──────────────┐
                             │     │ POST to Supabase:   │
                             │     │ auth/signUp or      │
                             │     │ auth/signIn         │
                             │     └──────┬──────────────┘
                             │            │
                    ┌────────┴────────────▼──────┐
                    │ Session created + JWT      │
                    │ Stored in cookie:          │
                    │ sb-<proj>-auth-token       │
                    └────────┬───────────────────┘
                             │
                    ┌────────▼─────────────┐
                    │ AuthContext updates: │
                    │ • user object        │
                    │ • session token      │
                    │ • isAuthenticated=✓  │
                    └────────┬─────────────┘
                             │
                    ┌────────▼──────────────┐
                    │ App renders main UI   │
                    │ useAuth() available   │
                    │ in all components     │
                    └───────────────────────┘
```

## 2. User Data Structure in Supabase

```
┌──────────────────────────────────────────────────────────┐
│              SUPABASE USER OBJECT                        │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  {                                                       │
│    "id": "550e8400-e29b-41d4-a716-446655440000",       │ UUID
│    "email": "john@example.com",                        │
│    "email_confirmed_at": "2024-10-31T...",            │
│    "phone": null,                                      │
│    "confirmed_at": "2024-10-31T...",                  │
│    "last_sign_in_at": "2024-10-31T22:00:00Z",        │
│    "app_metadata": { ... },                            │
│    "user_metadata": {                                   │
│      "name": "John Doe"                                │  ◄── Set at signup
│    },                                                   │
│    "identities": [ ... ],                              │
│    "created_at": "2024-10-31T20:00:00Z",              │
│    "updated_at": "2024-10-31T22:00:00Z"               │
│  }                                                      │
│                                                          │
└──────────────────────────────────────────────────────────┘

Display Name Priority:
  1. user.user_metadata.name  (if set)
  2. user.email.split('@')[0] (email prefix)
  3. 'User'                    (fallback)
```

## 3. Component Dependency Tree

```
┌──────────────────────────────────────────────────────────────┐
│                    COMPONENT HIERARCHY                       │
└──────────────────────────────────────────────────────────────┘

        ┌───────────────────────────────────────────┐
        │ main.tsx                                  │
        │ <AuthProvider>                            │
        │   <App>                                   │
        └───────────────────────────────────────────┘
                        │
        ┌───────────────┼───────────────────────────────┐
        │               │                               │
        ▼               ▼                               ▼
    ┌────────────┐  ┌──────────────┐         ┌──────────────────┐
    │   Login    │  │  AppContent  │         │   AuthProvider   │
    │ Component  │  │ (Main UI)    │         │  (Context)       │
    └────────────┘  └──────────────┘         └──────────────────┘
                            │                         │
            ┌───────────────┬┼────────────┐          │
            │               ││            │          │
            ▼               ▼▼            ▼          │
        ┌──────────┐  ┌────────────┐  ┌──────────┐   │
        │  Header  │  │  Messages  │  │ Sidebar  │   │
        └──────────┘  │  Display   │  └──────────┘   │
                      └────────────┘                 │
                            │                        │
            ┌───────────────┴────────────┬───────────┴──┐
            │                            │              │
            ▼                            ▼              ▼
        ┌────────────┐  ┌───────────────────────┐  ┌──────────────┐
        │ UserProfile│  │  Hooks & Utils:       │  │ supabase.ts  │
        │ Component  │  │ • useAuth()           │  │ (Client init)│
        │            │  │ • useAIChat()         │  └──────────────┘
        │ Uses:      │  │                       │         │
        │ useAuth()  │  └───────────────────────┘         │
        │ to get     │                                   │
        │ user data  │                    ┌──────────────▼──────────┐
        └────────────┘                    │  cookie-storage.ts     │
                                          │  (Custom SSO storage)   │
         ┌──────────────────────────────┐ └────────────────────────┘
         │  SettingsModal Component     │
         │ • Shows user.id (UUID)       │
         │ • Shows user.email           │
         │ • Shows user.user_metadata   │
         │ • Sign Out button            │
         └──────────────────────────────┘
```

## 4. Message Creation & Transmission

```
┌──────────────────────────────────────────────────────────────┐
│              MESSAGE CREATION & TRANSMISSION                 │
└──────────────────────────────────────────────────────────────┘

User Types Message
        │
        ▼
┌──────────────────────────────────────┐
│ User clicks "Send" button            │
│ Triggers: sendMessage()              │
│ OR sendChannelMessage()              │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│ Retrieve Display Name:               │
│ getUserName() returns:               │
│ user?.user_metadata?.name            │
│ OR user?.email.split('@')[0]         │
│ OR 'User'                            │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│ Create Message Object:               │
│ {                                    │
│   id: "msg_...",                     │
│   channel_id: "ch_general",          │
│   author: "user",                    │
│   author_name: "John Doe",      ◄─── Display Name
│   text: "Hello",                     │
│   timestamp: "2024-10-31T..."        │
│ }                                    │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│ POST to Backend API:                 │
│ POST /api/channels/{id}/messages     │
│ {                                    │
│   text: "Hello",                     │
│   author_name: "John Doe"       ◄─── Not user ID!
│ }                                    │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│ Backend stores message in DB         │
│ • Keeps author_name as string        │
│ • No foreign key to Users table      │
│ • Message cannot be directly tied    │
│   to specific user UUID              │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│ WebSocket broadcasts to all          │
│ connected clients:                   │
│ {                                    │
│   type: "channel_message",           │
│   channel_id: "ch_general",          │
│   message: {                         │
│     id: "msg_...",                   │
│     author: "user",                  │
│     author_name: "John Doe",         │
│     text: "Hello",                   │
│     timestamp: "..."                 │
│   }                                  │
│ }                                    │
└──────┬───────────────────────────────┘
       │
       ▼
┌──────────────────────────────────────┐
│ Other clients receive message        │
│ React re-renders with:               │
│ <div className="message user-message">
│   <span className="avatar">👤</span>
│   <span className="author">John D.</span>
│   <span className="text">Hello</span>
│ </div>                               │
└──────────────────────────────────────┘
```

## 5. State Management

```
┌──────────────────────────────────────────────────────────────┐
│                    STATE MANAGEMENT                          │
└──────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│   GLOBAL STATE (AuthContext)                │
├─────────────────────────────────────────────┤
│  user: User | null                          │
│  session: Session | null                    │
│  loading: boolean                           │
│  isAuthenticated: boolean                   │
│                                             │
│  Methods:                                   │
│  • signIn(email, password)                  │
│  • signUp(email, password, name)            │
│  • signOut()                                │
└─────────────────────────────────────────────┘
              │
              │ useAuth()
              │
              ├─► App.tsx (main component)
              │       │
              │       ├─► getUserName()
              │       │   (derives display name)
              │       │
              │       ├─► sendMessage()
              │       │   (includes author_name)
              │       │
              │       └─► renderMessages()
              │           (shows author_name)
              │
              ├─► UserProfile.tsx
              │       │
              │       ├─► user.id
              │       ├─► user.email
              │       └─► user.user_metadata.name
              │
              └─► SettingsModal.tsx
                      │
                      ├─► Displays user info
                      └─► signOut() button

┌─────────────────────────────────────────────┐
│   LOCAL STATE (Components)                  │
├─────────────────────────────────────────────┤
│  messageText: string                        │
│  channelMessages: ChannelMessage[]          │
│  selectedChannel: string                    │
│  sending: boolean                           │
│  ... (other UI state)                       │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│   PERSISTENT STATE (Cookies)                │
├─────────────────────────────────────────────┤
│  sb-<proj>-auth-token (JWT)                │
│  sb-<proj>-auth-token-code-verifier        │
│  Domain: .doi.bio                           │
│  Max Age: 7 days                            │
│  Auto-refresh: enabled                      │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│   BROWSER STORAGE                           │
├─────────────────────────────────────────────┤
│  localStorage:                              │
│  • comms-app-pinned-channels                │
│  • comms-app-collapsed-sections             │
│  • comms-app-message-history                │
│  WebSocket:                                 │
│  • Real-time message subscription           │
│  • ws://localhost:9600                      │
└─────────────────────────────────────────────┘
```

## 6. Security Model

```
┌──────────────────────────────────────────────────────────────┐
│                    SECURITY MODEL                            │
└──────────────────────────────────────────────────────────────┘

AUTHENTICATION:
  ✓ Email/password (Supabase handles hashing)
  ✓ JWT tokens in cookies
  ✓ Token auto-refresh
  ✓ Session persistence
  ✓ Logout clears cookies

AUTHORIZATION:
  ✗ No role-based access control
  ✗ No channel permissions
  ✗ No message-level permissions
  ✗ All logged-in users see all channels/entities

USER IDENTITY IN MESSAGES:
  • Messages store author_name (string) only
  • No user_id foreign key
  • Display names NOT unique
  • Cannot trace message to specific user UUID
  • Potential for impersonation if names can be changed

SESSION SHARING:
  ✓ Cookie domain: .doi.bio (enables SSO)
  ✓ Automatic across subdomains
  ✗ No secure flag in development
  ✓ SameSite=lax protection

MISSING SECURITY:
  • No display name change protection
  • No audit log of message authorship
  • No message signing/verification
  • No encryption at rest or in transit
```

## 7. Data Flow Diagram: End-to-End

```
┌──────────────────────────────────────────────────────────────┐
│              COMPLETE USER DATA FLOW                         │
└──────────────────────────────────────────────────────────────┘

SIGNUP:
┌─────────────────────────────────────────────────────────────┐
│ 1. User fills Login form:                                   │
│    [email input] [password input] [name input]              │
│    ↓                                                         │
│ 2. handleSubmit() calls signUp(email, pwd, name)           │
│    ↓                                                         │
│ 3. Supabase creates user:                                   │
│    POST /auth/v1/signup                                     │
│    Body: { email, password, data: { name } }               │
│    ↓                                                         │
│ 4. Returns session + user object:                           │
│    {                                                         │
│      "user": {                                              │
│        "id": "550e...",                                     │
│        "email": "john@ex.com",                              │
│        "user_metadata": { "name": "John Doe" }             │
│      },                                                      │
│      "session": { "access_token": "...", ... }             │
│    }                                                         │
│    ↓                                                         │
│ 5. cookieStorage.setItem() stores token in cookie:         │
│    document.cookie = "sb-...-auth-token=<jwt>"             │
│    Domain: .doi.bio                                         │
│    ↓                                                         │
│ 6. AuthContext updates state:                              │
│    setUser(user_object)                                     │
│    setSession(session)                                      │
│    ↓                                                         │
│ 7. App.tsx renders (user logged in)                        │
└─────────────────────────────────────────────────────────────┘

SENDING A MESSAGE:
┌─────────────────────────────────────────────────────────────┐
│ 1. User types message and clicks Send                        │
│    ↓                                                         │
│ 2. sendChannelMessage() called                              │
│    ↓                                                         │
│ 3. displayName = getUserName()                              │
│    Returns: user.user_metadata.name || user.email.split('@')[0]
│    Example: "John Doe"                                      │
│    ↓                                                         │
│ 4. POST /api/channels/{ch_id}/messages                     │
│    {                                                         │
│      "text": "Hello world",                                 │
│      "author": "user",                                      │
│      "author_name": "John Doe"         ◄─── NOT user.id!  │
│    }                                                         │
│    ↓                                                         │
│ 5. Backend stores in DB:                                    │
│    INSERT INTO messages (channel_id, author, author_name,   │
│                          text, timestamp)                    │
│    VALUES ('ch_general', 'user', 'John Doe', ...)          │
│    ↓                                                         │
│ 6. WebSocket broadcasts to all connected clients:          │
│    {                                                         │
│      "type": "channel_message",                             │
│      "channel_id": "ch_general",                            │
│      "message": {                                           │
│        "id": "msg_12345",                                   │
│        "author": "user",                                    │
│        "author_name": "John Doe",                           │
│        "text": "Hello world",                               │
│        "timestamp": "2024-10-31T..."                        │
│      }                                                       │
│    }                                                         │
│    ↓                                                         │
│ 7. Receiving clients:                                       │
│    ws.onmessage = (event) => {                              │
│      const msg = JSON.parse(event.data)                     │
│      setChannelMessages(prev => [...prev, msg.message])    │
│    }                                                         │
│    ↓                                                         │
│ 8. React renders message:                                   │
│    <div className="message user-message">                  │
│      <div className="avatar">👤</div>                       │
│      <div className="header">                               │
│        <span className="author">John Doe</span>            │
│        <span className="time">10:30 PM</span>              │
│      </div>                                                  │
│      <div className="text">Hello world</div>               │
│    </div>                                                    │
└─────────────────────────────────────────────────────────────┘

SETTINGS VIEW:
┌─────────────────────────────────────────────────────────────┐
│ 1. User clicks settings gear icon (UserProfile)             │
│    ↓                                                         │
│ 2. SettingsModal opens                                      │
│    ↓                                                         │
│ 3. Component calls useAuth() to get user data               │
│    const { user, signOut } = useAuth()                      │
│    ↓                                                         │
│ 4. Displays:                                                │
│    • Username: user.user_metadata.name || "User"           │
│    • Email: user.email                                      │
│    • User ID: user.id (UUID)                               │
│    • Created: user.created_at                               │
│    • [Sign Out] button                                      │
│    ↓                                                         │
│ 5. User clicks Sign Out                                     │
│    ↓                                                         │
│ 6. signOut() calls supabase.auth.signOut()                 │
│    ↓                                                         │
│ 7. Supabase clears cookies:                                 │
│    document.cookie = "sb-...-auth-token=; max-age=-1"      │
│    ↓                                                         │
│ 8. AuthContext updates:                                     │
│    setUser(null)                                            │
│    setSession(null)                                         │
│    ↓                                                         │
│ 9. App.tsx re-renders → shows Login component               │
└─────────────────────────────────────────────────────────────┘
```

---

## Summary

The architecture uses:
- **Supabase** for authentication and user storage
- **Cookies** for session persistence (cross-domain SSO)
- **React Context** for global state
- **Display names** only in messages (no user IDs)
- **WebSocket** for real-time message broadcast

**Key limitation:** Messages only contain author display names, not unique user IDs, making authentication less verifiable.
