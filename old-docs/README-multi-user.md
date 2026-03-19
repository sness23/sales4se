# Multi-User Support Implementation Guide

## Current State

FS-CRM is currently a **single-user system** with no authentication or authorization infrastructure:

- ❌ No user database tables
- ❌ No authentication middleware
- ❌ No session management or JWT tokens
- ❌ No password hashing
- ❌ No access control or permissions
- ❌ No user registration/login endpoints
- ⚠️ Placeholder `author` fields in messages (hardcoded strings, not real users)

This guide outlines how to add **production-ready multi-user support** while preserving the event-sourced, filesystem-first architecture.

---

## Architecture Overview

### Event-Sourced Design Principles

The system follows an event-sourced pattern where:

```
Client → REST API → Event Log (SSOT, immutable)
                         ↓
                    Worker Process
                         ↓
                   ┌─────┴─────┐
                   ↓           ↓
              Markdown      SQLite
               Files       Database
```

**Key Constraint**: User operations must be captured as events in `vault/_logs/*.md` before being projected to the database and markdown files.

---

## Implementation Plan

### Phase 1: Database Schema

Add user tables to the SQLite database (`vault/crm.db`).

#### 1.1 Users Table

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,              -- ulid with 'usr_' prefix
  email TEXT UNIQUE NOT NULL,       -- Login identifier
  password_hash TEXT NOT NULL,      -- Bcrypt hash
  name TEXT NOT NULL,               -- Display name
  role TEXT NOT NULL DEFAULT 'user', -- 'admin' | 'user' | 'read_only'
  status TEXT NOT NULL DEFAULT 'active', -- 'active' | 'suspended' | 'deactivated'
  created_at TEXT NOT NULL,         -- ISO 8601 timestamp
  updated_at TEXT NOT NULL,
  last_login_at TEXT,
  metadata TEXT                     -- JSON blob for custom fields
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
```

#### 1.2 Sessions Table (if using session-based auth)

```sql
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,              -- Session token (UUID or ULID)
  user_id TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);
```

#### 1.3 User Activity Log

```sql
CREATE TABLE user_activity (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  action TEXT NOT NULL,             -- 'login', 'logout', 'create', 'update', 'delete'
  entity_type TEXT,                 -- 'account', 'contact', 'opportunity', etc.
  entity_id TEXT,
  timestamp TEXT NOT NULL,
  ip_address TEXT,
  metadata TEXT,                    -- JSON blob for action details
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_user_activity_user_id ON user_activity(user_id);
CREATE INDEX idx_user_activity_timestamp ON user_activity(timestamp);
```

#### 1.4 Update Existing Tables

Add `created_by` and `updated_by` to all entity tables:

```sql
-- Example for accounts table (repeat for all 15+ entity types)
ALTER TABLE accounts ADD COLUMN created_by TEXT REFERENCES users(id);
ALTER TABLE accounts ADD COLUMN updated_by TEXT REFERENCES users(id);

-- Update messages table to use real user IDs
ALTER TABLE messages ADD COLUMN user_id TEXT REFERENCES users(id);
-- Keep author_name for display purposes, derive from users table
```

### Phase 2: Authentication Layer

#### 2.1 Dependencies

```bash
npm install bcrypt jsonwebtoken express-session cookie-parser
npm install --save-dev @types/bcrypt @types/jsonwebtoken @types/express-session @types/cookie-parser
```

#### 2.2 Password Utilities

Create `src/lib/auth.ts`:

```typescript
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const SALT_ROUNDS = 12;
const JWT_SECRET = process.env.JWT_SECRET || 'CHANGE_ME_IN_PRODUCTION';
const JWT_EXPIRY = '7d'; // 7 days

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

export function signToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRY });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch (err) {
    return null;
  }
}
```

#### 2.3 Authentication Middleware

Create `src/middleware/auth.ts`:

```typescript
import { Request, Response, NextFunction } from 'express';
import { verifyToken, JWTPayload } from '../lib/auth.js';

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

/**
 * Middleware to verify JWT token from Authorization header
 */
export function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid authorization header' });
    return;
  }

  const token = authHeader.substring(7); // Remove 'Bearer ' prefix
  const payload = verifyToken(token);

  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired token' });
    return;
  }

  req.user = payload;
  next();
}

/**
 * Middleware to require specific roles
 */
export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Insufficient permissions' });
      return;
    }

    next();
  };
}
```

### Phase 3: API Endpoints

#### 3.1 Authentication Endpoints

Add to `src/api.ts`:

```typescript
import { authenticate, requireRole } from './middleware/auth.js';
import { hashPassword, verifyPassword, signToken } from './lib/auth.js';
import { idFor } from './lib/ids.js'; // Assuming you have ULID generator

// POST /api/auth/register
app.post('/api/auth/register', async (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  // Check if user exists
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ error: 'Email already registered' });
  }

  // Hash password
  const passwordHash = await hashPassword(password);

  // Create user
  const userId = idFor('user'); // 'usr_...'
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO users (id, email, password_hash, name, role, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, 'user', 'active', ?, ?)
  `).run(userId, email, passwordHash, name, now, now);

  // Log event
  await appendEvent({
    type: 'user.created',
    userId,
    data: { email, name, role: 'user' },
    timestamp: now
  });

  // Generate token
  const token = signToken({ userId, email, role: 'user' });

  res.status(201).json({
    token,
    user: { id: userId, email, name, role: 'user' }
  });
});

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Missing email or password' });
  }

  // Find user
  const user = db.prepare(`
    SELECT id, email, password_hash, name, role, status
    FROM users WHERE email = ?
  `).get(email);

  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  if (user.status !== 'active') {
    return res.status(403).json({ error: 'Account is not active' });
  }

  // Verify password
  const valid = await verifyPassword(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  // Update last login
  const now = new Date().toISOString();
  db.prepare('UPDATE users SET last_login_at = ? WHERE id = ?').run(now, user.id);

  // Generate token
  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role
  });

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    }
  });
});

// GET /api/auth/me (verify token and get current user)
app.get('/api/auth/me', authenticate, (req, res) => {
  const user = db.prepare(`
    SELECT id, email, name, role, created_at, last_login_at
    FROM users WHERE id = ?
  `).get(req.user!.userId);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({ user });
});
```

#### 3.2 Protect Existing Endpoints

Add authentication to all CRM endpoints:

```typescript
// Example: Protect account creation
app.post('/api/accounts', authenticate, async (req, res) => {
  const { name, industry, ...rest } = req.body;
  const userId = req.user!.userId; // Access authenticated user

  const accountId = idFor('account');
  const now = new Date().toISOString();

  // Create account with created_by
  db.prepare(`
    INSERT INTO accounts (id, name, industry, created_by, updated_by, created_at, updated_at, ...)
    VALUES (?, ?, ?, ?, ?, ?, ?, ...)
  `).run(accountId, name, industry, userId, userId, now, now, ...);

  // Log event with user context
  await appendEvent({
    type: 'account.created',
    userId,
    accountId,
    data: { name, industry, ...rest },
    timestamp: now
  });

  res.status(201).json({ id: accountId, name, industry, ...rest });
});
```

#### 3.3 User Management Endpoints (Admin Only)

```typescript
// GET /api/users (list all users - admin only)
app.get('/api/users', authenticate, requireRole('admin'), (req, res) => {
  const users = db.prepare(`
    SELECT id, email, name, role, status, created_at, last_login_at
    FROM users ORDER BY created_at DESC
  `).all();

  res.json({ users });
});

// PATCH /api/users/:id (update user - admin only)
app.patch('/api/users/:id', authenticate, requireRole('admin'), async (req, res) => {
  const { id } = req.params;
  const { role, status } = req.body;

  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const updates: string[] = [];
  const values: any[] = [];

  if (role) {
    updates.push('role = ?');
    values.push(role);
  }
  if (status) {
    updates.push('status = ?');
    values.push(status);
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No valid fields to update' });
  }

  updates.push('updated_at = ?');
  values.push(new Date().toISOString());
  values.push(id);

  db.prepare(`
    UPDATE users SET ${updates.join(', ')} WHERE id = ?
  `).run(...values);

  // Log event
  await appendEvent({
    type: 'user.updated',
    userId: req.user!.userId,
    targetUserId: id,
    data: { role, status },
    timestamp: new Date().toISOString()
  });

  res.json({ success: true });
});
```

### Phase 4: Frontend Integration

#### 4.1 Auth Context (React)

Create `src/contexts/AuthContext.tsx` in each web app:

```typescript
import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(
    localStorage.getItem('auth_token')
  );

  useEffect(() => {
    if (token) {
      // Verify token on mount
      fetch('http://localhost:9600/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(data => setUser(data.user))
        .catch(() => {
          // Token invalid, clear
          localStorage.removeItem('auth_token');
          setToken(null);
        });
    }
  }, [token]);

  const login = async (email: string, password: string) => {
    const res = await fetch('http://localhost:9600/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    if (!res.ok) {
      throw new Error('Login failed');
    }

    const data = await res.json();
    setToken(data.token);
    setUser(data.user);
    localStorage.setItem('auth_token', data.token);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('auth_token');
  };

  return (
    <AuthContext.Provider
      value={{ user, token, login, logout, isAuthenticated: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
```

#### 4.2 API Client with Auth

Update API calls to include token:

```typescript
// src/lib/api.ts
export async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('auth_token');

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
    ...(token && { Authorization: `Bearer ${token}` })
  };

  const res = await fetch(`http://localhost:9600${endpoint}`, {
    ...options,
    headers
  });

  if (res.status === 401) {
    // Token expired, redirect to login
    localStorage.removeItem('auth_token');
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }

  return res;
}
```

#### 4.3 Login Component

```typescript
// src/components/Login.tsx
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
      // Redirect handled by auth context
    } catch (err) {
      setError('Invalid email or password');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Login</h2>
      {error && <div className="error">{error}</div>}
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        required
      />
      <button type="submit">Login</button>
    </form>
  );
}
```

### Phase 5: WebSocket Authentication

Update WebSocket server to verify tokens:

```typescript
// In src/api.ts
import { verifyToken } from './lib/auth.js';

wss.on('connection', (ws: WebSocket, req: http.IncomingMessage) => {
  // Extract token from query string or headers
  const url = new URL(req.url!, `http://${req.headers.host}`);
  const token = url.searchParams.get('token');

  if (!token) {
    ws.close(1008, 'Missing authentication token');
    return;
  }

  const payload = verifyToken(token);
  if (!payload) {
    ws.close(1008, 'Invalid or expired token');
    return;
  }

  // Store user info with connection
  (ws as any).userId = payload.userId;
  (ws as any).userEmail = payload.email;

  // Rest of WebSocket logic...
});
```

### Phase 6: Permissions & Access Control

#### 6.1 Permission Model

Define role-based permissions:

```typescript
// src/lib/permissions.ts
export type Permission =
  | 'accounts:read'
  | 'accounts:write'
  | 'accounts:delete'
  | 'contacts:read'
  | 'contacts:write'
  | 'opportunities:read'
  | 'opportunities:write'
  | 'users:manage'
  | 'settings:manage';

const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  admin: [
    'accounts:read', 'accounts:write', 'accounts:delete',
    'contacts:read', 'contacts:write',
    'opportunities:read', 'opportunities:write',
    'users:manage', 'settings:manage'
  ],
  user: [
    'accounts:read', 'accounts:write',
    'contacts:read', 'contacts:write',
    'opportunities:read', 'opportunities:write'
  ],
  read_only: [
    'accounts:read',
    'contacts:read',
    'opportunities:read'
  ]
};

export function hasPermission(role: string, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}
```

#### 6.2 Permission Middleware

```typescript
// src/middleware/permissions.ts
import { Request, Response, NextFunction } from 'express';
import { Permission, hasPermission } from '../lib/permissions.js';

export function requirePermission(permission: Permission) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    if (!hasPermission(req.user.role, permission)) {
      res.status(403).json({ error: 'Insufficient permissions' });
      return;
    }

    next();
  };
}
```

Usage:

```typescript
import { requirePermission } from './middleware/permissions.js';

app.delete('/api/accounts/:id',
  authenticate,
  requirePermission('accounts:delete'),
  async (req, res) => {
    // Handle deletion
  }
);
```

---

## Security Considerations

### 1. Environment Variables

Create `.env` file (add to `.gitignore`):

```bash
JWT_SECRET=your-random-256-bit-secret-here
SESSION_SECRET=another-random-secret
NODE_ENV=production
```

**Generate secrets**:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2. Password Requirements

Enforce strong passwords:

```typescript
export function validatePassword(password: string): string | null {
  if (password.length < 8) {
    return 'Password must be at least 8 characters';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain an uppercase letter';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must contain a lowercase letter';
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must contain a number';
  }
  return null; // Valid
}
```

### 3. Rate Limiting

Prevent brute force attacks:

```bash
npm install express-rate-limit
```

```typescript
import rateLimit from 'express-rate-limit';

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts
  message: 'Too many login attempts, please try again later'
});

app.post('/api/auth/login', authLimiter, async (req, res) => {
  // Login logic
});
```

### 4. HTTPS in Production

Always use HTTPS in production. Update CORS settings:

```typescript
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? 'https://your-domain.com'
    : 'http://localhost:5173',
  credentials: true
}));
```

### 5. Input Validation

Validate all inputs:

```bash
npm install zod
```

```typescript
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

app.post('/api/auth/login', async (req, res) => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: result.error.issues });
  }
  // Proceed with validated data
});
```

---

## Migration Strategy

### Step 1: Create Migration Script

```typescript
// scripts/migrate-add-users.ts
import Database from 'better-sqlite3';

const db = new Database('vault/crm.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    status TEXT NOT NULL DEFAULT 'active',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    last_login_at TEXT,
    metadata TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
  CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);

  -- Add created_by/updated_by to existing tables
  ALTER TABLE accounts ADD COLUMN created_by TEXT REFERENCES users(id);
  ALTER TABLE accounts ADD COLUMN updated_by TEXT REFERENCES users(id);
  -- Repeat for all entity tables...
`);

console.log('Migration complete');
```

Run with:
```bash
npx tsx scripts/migrate-add-users.ts
```

### Step 2: Create Default Admin User

```typescript
// scripts/create-admin.ts
import { hashPassword } from '../src/lib/auth.js';
import { idFor } from '../src/lib/ids.js';
import Database from 'better-sqlite3';

const db = new Database('vault/crm.db');

async function createAdmin() {
  const email = 'admin@example.com';
  const password = 'ChangeMe123!'; // Change this!
  const passwordHash = await hashPassword(password);

  const userId = idFor('user');
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO users (id, email, password_hash, name, role, status, created_at, updated_at)
    VALUES (?, ?, ?, 'Admin User', 'admin', 'active', ?, ?)
  `).run(userId, email, passwordHash, now, now);

  console.log(`Admin user created: ${email}`);
}

createAdmin();
```

### Step 3: Gradual Rollout

1. **Phase A**: Deploy database changes + auth endpoints (no enforcement)
2. **Phase B**: Add authentication UI to web apps
3. **Phase C**: Require authentication on new endpoints only
4. **Phase D**: Require authentication on all endpoints
5. **Phase E**: Enable fine-grained permissions

---

## Testing

### Unit Tests

```typescript
// __tests__/auth.test.ts
import { hashPassword, verifyPassword, signToken, verifyToken } from '../src/lib/auth';

describe('Auth utilities', () => {
  test('hashPassword creates valid bcrypt hash', async () => {
    const hash = await hashPassword('password123');
    expect(hash).toMatch(/^\$2[aby]\$.{56}$/);
  });

  test('verifyPassword validates correct password', async () => {
    const hash = await hashPassword('password123');
    const valid = await verifyPassword('password123', hash);
    expect(valid).toBe(true);
  });

  test('JWT token roundtrip', () => {
    const payload = { userId: 'usr_123', email: 'test@example.com', role: 'user' };
    const token = signToken(payload);
    const decoded = verifyToken(token);
    expect(decoded).toMatchObject(payload);
  });
});
```

### Integration Tests

```typescript
// __tests__/api/auth.test.ts
import request from 'supertest';
import app from '../src/api';

describe('POST /api/auth/register', () => {
  test('creates new user and returns token', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'newuser@example.com',
        password: 'SecurePass123',
        name: 'New User'
      });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe('newuser@example.com');
  });
});
```

---

## Monitoring & Observability

### 1. Log User Actions

All authenticated requests should log:

```typescript
app.use((req, res, next) => {
  if (req.user) {
    console.log({
      timestamp: new Date().toISOString(),
      userId: req.user.userId,
      method: req.method,
      path: req.path,
      ip: req.ip
    });
  }
  next();
});
```

### 2. Track Failed Login Attempts

Store in database for security monitoring:

```typescript
// After failed login
db.prepare(`
  INSERT INTO user_activity (id, user_id, action, timestamp, ip_address, metadata)
  VALUES (?, NULL, 'login_failed', ?, ?, ?)
`).run(
  ulid(),
  new Date().toISOString(),
  req.ip,
  JSON.stringify({ email })
);
```

---

## Future Enhancements

### 1. OAuth/SSO Integration

Add Google, GitHub, or SAML authentication using Passport.js:

```bash
npm install passport passport-google-oauth20
```

### 2. Two-Factor Authentication (2FA)

Add TOTP-based 2FA using `speakeasy`:

```bash
npm install speakeasy qrcode
```

### 3. Team/Organization Support

Add multi-tenancy with organization hierarchy:

```sql
CREATE TABLE organizations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE organization_members (
  organization_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  role TEXT NOT NULL, -- 'owner', 'admin', 'member'
  PRIMARY KEY (organization_id, user_id),
  FOREIGN KEY (organization_id) REFERENCES organizations(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### 4. Audit Logs

Immutable audit trail for compliance:

```sql
CREATE TABLE audit_log (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  before TEXT, -- JSON snapshot before change
  after TEXT,  -- JSON snapshot after change
  timestamp TEXT NOT NULL,
  ip_address TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

---

## Resources

- [Express.js Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [Bcrypt for Node.js](https://github.com/kelektiv/node.bcrypt.js)

---

## Summary Checklist

- [ ] Add users, sessions, and user_activity tables
- [ ] Implement password hashing with bcrypt
- [ ] Create JWT-based authentication
- [ ] Add authentication middleware
- [ ] Create auth endpoints (register, login, me)
- [ ] Protect all CRM endpoints with authentication
- [ ] Add role-based access control
- [ ] Update frontend with auth context and login UI
- [ ] Secure WebSocket connections with token auth
- [ ] Add rate limiting to prevent brute force
- [ ] Configure environment variables for secrets
- [ ] Write migration scripts
- [ ] Create default admin user
- [ ] Add comprehensive tests
- [ ] Implement logging and monitoring
- [ ] Document API authentication in existing docs
- [ ] Plan gradual rollout strategy
