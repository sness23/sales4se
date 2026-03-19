# DoiBio Comms-App User Implementation Research - Complete Index

## Research Documents Overview

This directory contains comprehensive research on user authentication and management in the **doibio/comms-app** codebase. Three detailed documents cover different aspects:

### 1. **comms-app-user-research.md** (17 KB)
Comprehensive technical research document with detailed code examples and explanations.

**Contents:**
- Full authentication implementation details
- User data structure breakdown
- AuthContext interface and methods
- Session management via cookies
- User information in messages
- User settings & profile features
- Login component walkthrough
- Complete architecture overview
- Security considerations
- Dependencies list

**When to use:** For thorough understanding of how everything works together, understanding implementation decisions, and seeing actual code examples.

**Key sections:** 12 main sections covering every aspect of user management

---

### 2. **comms-app-user-quick-reference.md** (5.1 KB)
Quick lookup guide for developers who need specific information fast.

**Contents:**
- File location table
- User data structure (TypeScript interfaces)
- Key functions with line numbers
- Authentication methods (sign in/up/out)
- Session management details
- User information flow diagram
- Settings available vs. not implemented
- Important notes and API endpoints
- Testing tips
- Environment variables and dependencies

**When to use:** Quick lookups during development, implementing similar features, or troubleshooting specific issues.

**Best for:** Copy-paste code examples, finding file locations, understanding interfaces quickly

---

### 3. **comms-app-user-architecture.md** (30 KB)
Visual diagrams and flowcharts showing system architecture and data flows.

**Contents:**
- 7 ASCII-art diagrams:
  1. Authentication flow diagram (top-to-bottom flowchart)
  2. Supabase user object structure
  3. Component dependency tree
  4. Message creation & transmission flow
  5. State management architecture
  6. Security model assessment
  7. End-to-end data flows (signup, message, settings)

**When to use:** Understanding the big picture, explaining to others, visualizing how components interact.

**Best for:** Presentations, documentation, system design discussions

---

## Key Findings Summary

### Authentication System
- **Provider:** Supabase (email/password)
- **Session Storage:** Browser cookies (not localStorage)
- **Cookie Domain:** `.doi.bio` (enables cross-domain SSO)
- **Refresh:** Automatic token refresh enabled
- **Expiration:** 7 days

### User Data
- **Unique ID:** Supabase UUID (`user.id`)
- **Display Name:** Stored in `user.user_metadata.name`
- **Email:** From Supabase `user.email`
- **Account Created:** From `user.created_at`

### Message Attribution
- **Messages store:** `author_name` (string) only
- **No user ID in messages:** Display names, not UUIDs
- **Author types:** 'user', 'ai', 'system', 'admin'
- **Display name priority:**
  1. `user.user_metadata.name`
  2. `user.email.split('@')[0]`
  3. 'User' (fallback)

### Components
- **AuthContext:** Global state management
- **Login:** Sign up/sign in forms
- **UserProfile:** Header user display
- **SettingsModal:** User settings & profile
- **Supabase client:** Configured with cookie storage
- **Cookie storage:** Custom SSO implementation

### State Management
- **Global:** AuthContext (user, session, auth methods)
- **Local:** Component useState (messages, UI state)
- **Persistent:** Cookies (7-day JWT tokens)
- **Browser Storage:** localStorage (pinned channels, history)
- **Real-time:** WebSocket (`ws://localhost:9600`)

---

## File Structure in Codebase

```
/home/sness/data/dev/doibio/comms-app/
├── src/
│   ├── contexts/
│   │   └── AuthContext.tsx          ← Auth state management
│   ├── components/
│   │   ├── Login.tsx                ← Sign up/sign in forms
│   │   ├── UserProfile.tsx          ← Header user display
│   │   ├── SettingsModal.tsx        ← User settings
│   │   ├── AppLauncher.tsx
│   │   ├── NewChannelModal.tsx
│   │   └── App.tsx                  ← Main app (3000+ lines)
│   ├── lib/
│   │   ├── supabase.ts              ← Supabase client
│   │   └── cookie-storage.ts        ← Custom SSO storage
│   ├── hooks/
│   │   └── useAIChat.ts
│   ├── App.css
│   ├── index.css
│   ├── main.tsx
│   └── assets/
├── .env                             ← Supabase credentials
├── package.json
└── tsconfig.json
```

---

## How to Use This Research

### For Implementing Similar Features
1. Start with **quick-reference.md** to understand the data structures
2. Check **architecture.md** diagram 2 to see user object structure
3. Use code examples from **research.md** for implementation

### For Understanding the System
1. Read **research.md** sections 1-5 for fundamentals
2. Study **architecture.md** diagram 1 for auth flow
3. Review **architecture.md** diagram 7 for complete data flow

### For Troubleshooting
1. Check **quick-reference.md** file locations table
2. Look at "Important Notes" in **quick-reference.md**
3. Review "Security Considerations" in **research.md** section 11

### For Presenting to Others
1. Use **architecture.md** diagrams
2. Show code snippets from **research.md**
3. Reference findings in **quick-reference.md**

---

## Important Limitations Found

1. **No User ID in Messages**
   - Messages only store display name (`author_name`)
   - Cannot definitively trace message to specific user UUID
   - Display names are not unique

2. **No Presence Tracking**
   - Status is hardcoded as "Online"
   - No real-time availability system

3. **No Authorization**
   - All logged-in users see all channels/entities
   - No role-based access control
   - No per-channel permissions

4. **No User Profile Customization**
   - Cannot change display name after signup
   - No avatar/profile pictures
   - No bio or other user information

5. **Session Shared Across Subdomains**
   - SSO enabled via `.doi.bio` cookies
   - Session shared automatically to all subdomains
   - Cannot have per-subdomain sessions

---

## Implementation Recommendations

### For Sales4 Project
Since you're building a similar messaging system for **sales4**, consider:

1. **User ID in Messages:** Store both `author_id` (UUID) and `author_name`
   - Allows tracing messages to specific users
   - Prevents display name impersonation

2. **Presence Tracking:** Implement real-time presence
   - Track user online/offline/away status
   - Could use WebSocket subscriptions

3. **Authorization:** Add role-based access control
   - Admin, moderator, member roles
   - Per-channel permissions

4. **Display Name Management:** Allow updating
   - Let users change their display name
   - Ensure uniqueness per channel/workspace

5. **Audit Trail:** Log message authorship
   - Store original user ID with message
   - Track changes to user profiles

---

## File Locations Reference

| Item | Path |
|------|------|
| Research Index | `/home/sness/github/sness23/sales4/server/COMMS-APP-USER-RESEARCH-INDEX.md` (this file) |
| Full Research | `/home/sness/github/sness23/sales4/server/comms-app-user-research.md` |
| Quick Reference | `/home/sness/github/sness23/sales4/server/comms-app-user-quick-reference.md` |
| Architecture | `/home/sness/github/sness23/sales4/server/comms-app-user-architecture.md` |
| Source Code | `/home/sness/data/dev/doibio/comms-app/` |

---

## Dependencies Referenced

- `@supabase/supabase-js` v2.75.0 — Authentication and user management
- React 19.1.1 — UI framework
- TypeScript ~5.9.3 — Type safety
- Vite 7.1.7 — Build tool

---

## Next Steps

To apply this knowledge to your **sales4** project:

1. Decide on user identification strategy (UUID-based or name-based)
2. Plan authorization system (all-access or per-channel)
3. Design presence tracking if needed
4. Consider backend changes to store user IDs with messages
5. Plan audit trail for message authorship

---

## Questions Answered by This Research

- How are users authenticated in comms-app?
- Where are user profiles stored?
- How are display names managed?
- How is user info passed in messages?
- What user components exist?
- How does session persistence work?
- What's the security model?
- How does cross-domain SSO work?

All answered with code examples and diagrams in the three research documents.

---

**Research Date:** October 31, 2024
**Codebase:** DoiBio Comms-App
**Source Location:** `/home/sness/data/dev/doibio/comms-app/`
