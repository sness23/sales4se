# DoiBio Comms-App: User Authentication & Implementation Research

## Overview

The **doibio/comms-app** is a Slack-like chat interface that integrates Supabase for authentication and user management. Users are authenticated and their profiles are managed through Supabase, with user information passed through the application via a React Context API.

---

## 1. Authentication Implementation

### 1.1 Authentication Backend: Supabase

**Location:** `/home/sness/data/dev/doibio/comms-app/src/lib/supabase.ts`

```typescript
import { createClient } from '@supabase/supabase-js'
import { cookieStorage } from './cookie-storage'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: cookieStorage,  // Use cookie storage for SSO!
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})
```

**Key Features:**
- Uses Supabase as the primary authentication provider
- Cookie-based session storage for cross-subdomain SSO
- Auto token refresh enabled
- Session persistence across page reloads

### 1.2 Configuration

**Environment Variables (.env):**
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

---

## 2. User Data Structure

### 2.1 User Object (Supabase)

The app uses Supabase's native `User` type from `@supabase/supabase-js`:

**User Properties:**
```typescript
interface User {
  id: string                    // UUID - unique user identifier
  email: string                 // User's email address
  user_metadata?: {
    name: string                // Display name (set during signup)
    [key: string]: any          // Additional metadata
  }
  created_at: string            // ISO timestamp of account creation
}
```

### 2.2 User Metadata Storage

User data is stored in Supabase's `user_metadata` object, which is passed during signup:

```typescript
// From AuthContext.tsx - Line 51-61
const signUp = async (email: string, password: string, name: string) => {
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name,  // Stored in user_metadata.name
      },
    },
  })
  return { error }
}
```

### 2.3 ChannelMessage Interface

Messages in channels include user attribution:

```typescript
interface ChannelMessage {
  id: string
  channel_id: string
  author: string              // 'user', 'ai', 'system', 'admin'
  author_name: string         // Display name of the sender
  text: string
  timestamp: string
  tokens?: {
    input: number
    output: number
  }
}
```

**Note:** Messages store `author_name` (display name) rather than `author_id`. The author type is tracked as a string category.

---

## 3. Authentication Context

**Location:** `/home/sness/data/dev/doibio/comms-app/src/contexts/AuthContext.tsx`

### 3.1 AuthContext Interface

```typescript
interface AuthContextType {
  user: User | null
  session: Session | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>
  signUp: (email: string, password: string, name: string) => Promise<{ error: AuthError | null }>
  signOut: () => Promise<void>
  isAuthenticated: boolean
}
```

### 3.2 Authentication Methods

**Sign In:**
```typescript
const signIn = async (email: string, password: string) => {
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })
  return { error }
}
```

**Sign Up:**
```typescript
const signUp = async (email: string, password: string, name: string) => {
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name,  // User display name
      },
    },
  })
  return { error }
}
```

**Sign Out:**
```typescript
const signOut = async () => {
  await supabase.auth.signOut()
}
```

### 3.3 Session Management

- **Initial Load:** Fetches session on component mount
- **Real-time Monitoring:** Listens for auth state changes
- **Automatic Updates:** Updates user and session state when auth status changes

```typescript
useEffect(() => {
  // Get initial session
  supabase.auth.getSession().then(({ data: { session } }) => {
    setSession(session)
    setUser(session?.user ?? null)
    setLoading(false)
  })

  // Listen for auth changes
  const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
    setSession(session)
    setUser(session?.user ?? null)
    setLoading(false)
  })

  return () => subscription.unsubscribe()
}, [])
```

---

## 4. User Profile Display

### 4.1 UserProfile Component

**Location:** `/home/sness/data/dev/doibio/comms-app/src/components/UserProfile.tsx`

Displays user information in the app header:

```typescript
export default function UserProfile({ onSettingsClick }: UserProfileProps) {
  const { user } = useAuth();

  const getUserInitials = () => {
    if (!user) return '?';
    const name = user.user_metadata?.name || user.email;
    if (!name) return '?';
    // Generate initials from name
    if (name.includes('@')) {
      return name.charAt(0).toUpperCase();
    }
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
    }
    return name.charAt(0).toUpperCase();
  };

  const getUserDisplayName = () => {
    return user?.user_metadata?.name || user?.email?.split('@')[0] || 'User';
  };

  const getUserStatus = () => {
    return 'Online';  // Hardcoded - not tied to actual presence tracking
  };

  return (
    <div className="user-profile">
      <div className="message-avatar">{getUserInitials()}</div>
      <div className="user-profile-info">
        <div className="user-profile-name">{getUserDisplayName()}</div>
        <div className="user-profile-status">
          <span className="status-indicator"></span>
          {getUserStatus()}
        </div>
      </div>
      <button className="user-profile-settings" onClick={onSettingsClick}>⚙️</button>
    </div>
  );
}
```

### 4.2 Display Name Hierarchy

User display names follow this priority order:

1. `user.user_metadata.name` (set during signup)
2. `user.email` split at '@' (email prefix)
3. Default fallback: 'User'

```typescript
// Line 220 in App.tsx
const getUserName = () => {
  return user?.user_metadata?.name || user?.email?.split('@')[0] || 'User'
}
```

---

## 5. Session Management: Cookie Storage

**Location:** `/home/sness/data/dev/doibio/comms-app/src/lib/cookie-storage.ts`

### 5.1 Implementation Details

Custom cookie-based storage enables cross-subdomain SSO for *.doi.bio domains:

```typescript
export const cookieStorage = {
  getItem: (key: string): string | null => {
    const cookies = parseCookies()
    return cookies[key] || null
  },

  setItem: (key: string, value: string): void => {
    setCookie(key, value)  // Domain: .doi.bio
  },

  removeItem: (key: string): void => {
    deleteCookie(key)
  }
}
```

### 5.2 Cookie Configuration

- **Domain:** `.doi.bio` (allows subdomain access)
- **Path:** `/`
- **Max Age:** 7 days (604,800 seconds)
- **SameSite:** `lax`
- **Secure:** `false` (set to `true` in production with HTTPS)

### 5.3 Auth Cookie Detection

Helper functions to identify Supabase session cookies:

```typescript
export function hasAuthCookie(): boolean {
  const cookies = parseCookies()
  // Supabase stores session with keys like: sb-<project-ref>-auth-token
  return Object.keys(cookies).some(key => key.startsWith('sb-') && key.includes('-auth-token'))
}

export function getAuthCookies(): Record<string, string> {
  const cookies = parseCookies()
  const authCookies: Record<string, string> = {}
  Object.entries(cookies).forEach(([key, value]) => {
    if (key.startsWith('sb-')) {
      authCookies[key] = value
    }
  })
  return authCookies
}
```

---

## 6. User Information in Messages

### 6.1 Message Sending with User Info

When a user sends a message, their display name is included:

```typescript
// Line 2072-2090 in App.tsx (visitor messages)
const response = await fetch(`http://localhost:9600/api/visitor-sessions/${selectedVisitorId}/messages`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    text: trimmedText,
    author_name: getUserName()  // Derived from user.user_metadata.name
  })
})
```

**Channel Messages:**
```typescript
// Line 1183-1184 in App.tsx
const newMessage: ChannelMessage = {
  id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
  channel_id: selectedChannel,
  author: 'user',
  author_name: getUserName(),  // Display name sent with message
  text: outputMessage,
  timestamp: new Date().toISOString()
}
```

**Entity/Object Messages:**
```typescript
// Line 2151-2157 in App.tsx
body: JSON.stringify({
  entity_id: selectedChannel,
  entity_type: 'message',
  text: trimmedText,
  author: 'user',
  author_name: getUserName()
})
```

### 6.2 Message Rendering

Messages are rendered with user attribution:

```typescript
// Line 3035-3044 in App.tsx
{channelMessages.map(msg => (
  <div key={msg.id} className={`message ${msg.author === 'ai' ? 'ai-message' : msg.author === 'system' ? 'system-message' : 'user-message'}`}>
    <div className="message-header-row">
      <div className="message-avatar">
        <span className="avatar-emoji">{msg.author === 'ai' ? '🤖' : msg.author === 'system' ? '⚙️' : '👤'}</span>
      </div>
      <div className="message-header">
        <span className="message-author">{msg.author_name}</span>  {/* Display name */}
        <span className="message-time">{formatTime(msg.timestamp)}</span>
      </div>
    </div>
    <div className="message-text">
      {renderMessage(msg.text)}
    </div>
  </div>
))}
```

---

## 7. User Settings & Profile Features

**Location:** `/home/sness/data/dev/doibio/comms-app/src/components/SettingsModal.tsx`

### 7.1 Settings Modal

Displays user account information and settings:

```typescript
export default function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { user, signOut } = useAuth();

  return (
    <div className="settings-modal-overlay" onClick={onClose}>
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
        {/* ... */}
        <div className="settings-content">
          <div className="settings-header">
            <h1>My Account</h1>
          </div>

          <div className="settings-body">
            <section className="settings-section">
              <div className="settings-info-card">
                {/* Username */}
                <div className="settings-info-row">
                  <div className="settings-info-label">Username</div>
                  <div className="settings-info-value">
                    {user?.user_metadata?.name || user?.email?.split('@')[0] || 'User'}
                  </div>
                </div>

                {/* Email */}
                <div className="settings-info-row">
                  <div className="settings-info-label">Email</div>
                  <div className="settings-info-value">{user?.email}</div>
                </div>

                {/* User ID */}
                <div className="settings-info-row">
                  <div className="settings-info-label">User ID</div>
                  <div className="settings-info-value settings-info-mono">
                    {user?.id}  {/* UUID from Supabase */}
                  </div>
                </div>

                {/* Account Created */}
                <div className="settings-info-row">
                  <div className="settings-info-label">Account Created</div>
                  <div className="settings-info-value">
                    {user?.created_at
                      ? new Date(user.created_at).toLocaleDateString(...)
                      : 'Unknown'}
                  </div>
                </div>
              </div>
            </section>

            {/* Sign Out */}
            <section className="settings-section">
              <button className="settings-logout-button" onClick={handleSignOut}>
                Log Out
              </button>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
```

### 7.2 Available User Information

**Displayed in Settings:**
- Username (from user_metadata.name)
- Email
- User ID (UUID)
- Account creation date

**Not Yet Implemented:**
- User profile customization
- Avatar/profile pictures
- Presence tracking (hardcoded as "Online")
- User status/away states

---

## 8. Login Component

**Location:** `/home/sness/data/dev/doibio/comms-app/src/components/Login.tsx`

Provides sign-up and sign-in forms:

```typescript
export default function Login() {
  const [isSignUp, setIsSignUp] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')  // For sign-up only
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn, signUp } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (isSignUp) {
        const { error } = await signUp(email, password, name)
        if (error) throw error
      } else {
        const { error } = await signIn(email, password)
        if (error) throw error
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-container">
      {/* Sign up has: Name field + Email + Password */}
      {/* Sign in has: Email + Password */}
    </div>
  )
}
```

---

## 9. Architecture Overview

### 9.1 Authentication Flow

```
1. User visits app → App.tsx renders
2. AuthProvider checks for existing session
3. If no session → Login component shown
4. User signs up/in with email, password, name
5. Supabase creates user and returns session
6. Session stored in cookies (cookie-storage)
7. AuthContext updated with User object
8. App.tsx renders main interface
9. getUserName() retrieves display name for messages
```

### 9.2 User Data Flow

```
Supabase Auth
    ↓
Session Cookies (.doi.bio domain)
    ↓
AuthContext (user, session, isAuthenticated)
    ↓
Components consume via useAuth()
    ↓
Display name sent with every message
    ↓
Messages rendered with author attribution
```

### 9.3 Component Dependencies

```
AuthProvider
  ├── AuthContext.tsx (provides useAuth hook)
  ├── Login.tsx (signup/signin forms)
  ├── App.tsx (main component)
  │   ├── UserProfile.tsx (header user display)
  │   └── SettingsModal.tsx (user settings)
  └── supabase.ts (client initialization)
      └── cookie-storage.ts (session persistence)
```

---

## 10. Key Implementation Details

### 10.1 User Identification

- **Primary ID:** Supabase User UUID (`user.id`)
- **Display Name:** Derived from `user.user_metadata.name` or email
- **Messages:** Only store `author_name` (display name), not `author_id`

### 10.2 Session Persistence

- Uses browser cookies (not localStorage)
- Cookies scoped to `.doi.bio` domain (subdomain sharing)
- 7-day expiration
- Auto token refresh

### 10.3 No Presence Tracking

- Status is hardcoded as "Online"
- No real-time presence system implemented
- User availability is not tracked

### 10.4 Message Attribution

- All messages include `author_name` (string)
- Messages categorized by `author` type: 'user', 'ai', 'system', 'admin'
- Display names are computed at render time from Supabase user object

---

## 11. Security Considerations

### 11.1 Current Implementation

- Supabase handles password hashing and storage
- Sessions managed via JWTs in cookies
- Cookie secure flag not enabled (dev-only)
- No CORS restrictions visible in frontend code

### 11.2 Missing Features

- No user roles/permissions system
- No channel access control per user
- No message encryption
- Display names not unique (could have collisions)
- All logged-in users can see all channels and entities

---

## 12. Dependencies

**Core Authentication:**
- `@supabase/supabase-js` v2.75.0 — Supabase client library

**Frontend Framework:**
- React 19.1.1
- TypeScript ~5.9.3
- React DOM 19.1.1

---

## Summary

The doibio comms-app uses **Supabase as the primary authentication provider** with:
- Email/password authentication
- Session persistence via cookies
- User metadata stored with profile names
- React Context API for state management
- Display names computed from `user.user_metadata.name` or email
- Basic user profile display (name, email, ID, creation date)
- Cross-subdomain SSO via `.doi.bio` cookie domain

**No user ID is transmitted with messages** — only the display name (`author_name`). This is simple but means display name uniqueness is not enforced and messages cannot be directly traced to a specific user UUID.

