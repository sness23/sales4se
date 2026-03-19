# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**login.doi.bio** is the unified Single Sign-On (SSO) portal for the entire doi.bio ecosystem. It provides centralized authentication and a Salesforce-style app launcher for accessing all doi.bio services (Earn, Leads, CRM, Analytics, etc.).

Key features include:
- Unified login/signup with email/password or Google OAuth
- Salesforce-style app launcher grid
- Seamless session sharing across all doi.bio platforms
- Profile management and account settings
- Single sign-out for all services

The SSO portal is the entry point for all users and eliminates the need for separate login pages on each platform.

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Build Tool**: Vite 7.1 with HMR (Hot Module Replacement)
- **Authentication**: Supabase Auth (shared instance)
- **State Management**: TanStack Query
- **UI**: Tailwind CSS + Lucide Icons
- **Linting**: ESLint 9 with TypeScript ESLint, React Hooks, and React Refresh plugins

## Development Commands

### Frontend (login-app/)

```bash
# Install dependencies
cd login-app && npm install

# Start development server with HMR (runs on port 9003)
npm run dev

# Build for production (TypeScript compilation + Vite build)
npm run build

# Lint code
npm run lint

# Preview production build (runs on port 9003)
npm run preview
```

## Project Structure

```
login/
├── login-app/               # React frontend application
│   ├── src/
│   │   ├── lib/
│   │   │   ├── supabase.ts      # Supabase client configuration
│   │   │   └── queryClient.ts   # TanStack Query setup
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx    # Login/signup form
│   │   │   └── AppLauncher.tsx  # Salesforce-style app grid
│   │   ├── App.tsx              # Main application component
│   │   ├── main.tsx             # Application entry point
│   │   └── index.css            # Global styles with Tailwind
│   ├── .env.example             # Environment variable template
│   ├── vite.config.ts           # Vite configuration (port 9003)
│   ├── tailwind.config.js       # Tailwind CSS configuration
│   └── package.json
├── CLAUDE.md                    # This file
└── README.md                    # Comprehensive documentation
```

## Key Files

### App.tsx
Main component that:
- Checks for Supabase session on load
- Shows LoginPage if not authenticated
- Shows AppLauncher if authenticated
- Listens for auth state changes

### LoginPage.tsx
Unified authentication page with:
- Email/password sign in and sign up
- Google OAuth button
- Toggle between sign in and sign up modes
- Password visibility toggle
- Form validation and error handling

### AppLauncher.tsx
Salesforce-style app launcher with:
- Grid of app cards (Earn, Leads, CRM, Analytics)
- User profile display
- Sign out button
- Quick stats (active services, coming soon)
- Settings card
- "Coming Soon" badges for future apps

## Configuration

### Environment Variables

```bash
# Supabase (shared across all doi.bio platforms)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# Platform URLs (for post-login redirects)
VITE_EARN_URL=http://localhost:9004      # earn.doi.bio
VITE_LEADS_URL=http://localhost:9005     # leads.doi.bio
```

### Port Configuration

- **SSO Portal**: Port 9003 (login.doi.bio)
- **Earn Platform**: Port 9004 (earn.doi.bio)
- **Leads Platform**: Port 9005 (leads.doi.bio)

All ports configured in `vite.config.ts` files.

## Authentication Flow

1. **User visits login.doi.bio** → LoginPage
2. **User signs in** → Supabase creates session
3. **Session stored** → Browser localStorage (JWT token)
4. **User sees AppLauncher** → Grid of available apps
5. **User clicks app** → Redirects to app URL (e.g., earn.doi.bio)
6. **App checks session** → If valid, user is authenticated
7. **App loads** → User can access app features

### Session Sharing

- All doi.bio apps use the SAME Supabase instance
- Sessions are stored in browser localStorage
- Apps check `supabase.auth.getSession()` on load
- Invalid/expired sessions redirect to login.doi.bio

## Design System

### Colors

- **Primary**: Indigo (buttons, links, focus states)
- **Background**: Gradient from blue-50 to indigo-50 to purple-50
- **Cards**: White with shadows
- **Text**: Gray-900 (headings), Gray-600 (body)

### App Card Gradients

Each app has a unique gradient:
- **Earn**: Emerald-500 → Teal-600 (green)
- **Leads**: Blue-500 → Indigo-600 (blue)
- **CRM**: Purple-500 → Pink-600 (purple)
- **Analytics**: Orange-500 → Red-600 (orange)

### Typography

- **Font**: Inter, system-ui fallback
- **Headings**: Bold, larger sizes
- **Body**: Regular weight, 14-16px
- **Labels**: Medium weight, 12-14px

## Current State

**Production Ready** ✅

### What's Implemented
- ✅ Email/password authentication
- ✅ Google OAuth sign-in
- ✅ Unified login/signup UI
- ✅ Salesforce-style app launcher
- ✅ Session management
- ✅ User profile display
- ✅ Sign out functionality
- ✅ Responsive design
- ✅ Loading states
- ✅ Error handling
- ✅ Password visibility toggle
- ✅ Form validation

### What's Planned
- ⏳ Forgot password flow
- ⏳ Account settings page
- ⏳ Profile editing
- ⏳ Security settings (2FA, sessions)
- ⏳ App usage analytics
- ⏳ Recently used apps
- ⏳ Notification center
- ⏳ Theme switcher (light/dark)

## Integration with Other Apps

### For earn-app and leads-app

To integrate SSO, update each app:

1. **Remove local auth pages** (SignIn.tsx, SignUp.tsx)
2. **Add session check on load:**
```typescript
useEffect(() => {
  supabase.auth.getSession().then(({ data: { session } }) => {
    if (!session) {
      window.location.href = 'http://localhost:9003'
    }
  })
}, [])
```

3. **Update sign out to redirect to SSO:**
```typescript
const handleSignOut = async () => {
  await supabase.auth.signOut()
  window.location.href = 'http://localhost:9003'
}
```

4. **Remove AuthContext providers** (auth handled by SSO)

## Adding New Apps

To add a new service to the app launcher:

1. Open `AppLauncher.tsx`
2. Add to `apps` array:
```typescript
{
  id: 'new-app',
  name: 'New App',
  description: 'Description of the new app',
  url: 'http://localhost:PORT',
  icon: <IconName className="w-8 h-8" />,
  color: 'from-color-500 to-color-600',
  status: 'coming-soon', // or 'active'
}
```

3. Add environment variable:
```bash
VITE_NEW_APP_URL=http://localhost:PORT
```

4. Update Supabase redirect URLs in dashboard

## Testing

### Local Testing Checklist

- [ ] Sign up with email/password
- [ ] Sign in with email/password
- [ ] Sign in with Google OAuth
- [ ] See app launcher after sign in
- [ ] Click on Earn app → redirects to localhost:9004
- [ ] Click on Leads app → redirects to localhost:9005
- [ ] Sign out → returns to login page
- [ ] Try accessing Earn directly → redirects to SSO if not logged in
- [ ] Session persists across browser tabs
- [ ] Session expires after inactivity

### Cross-Platform Testing

1. Start all apps:
```bash
# Terminal 1: SSO Portal
cd login-app && npm run dev  # Port 9003

# Terminal 2: Earn Platform
cd earn-app && npm run dev    # Port 9004

# Terminal 3: Leads Platform
cd leads-app && npm run dev  # Port 9005
```

2. Test complete flow:
   - Visit localhost:9003
   - Sign in
   - Click "Earn" → Should open localhost:9004 with auth
   - Return to localhost:9003
   - Click "Leads" → Should open localhost:9005 with auth

## Deployment

### Production Checklist

- [ ] Update environment variables with production URLs
- [ ] Configure custom domain (login.doi.bio)
- [ ] Add all subdomains to Supabase redirect URLs
- [ ] Enable Google OAuth with production redirect URI
- [ ] Test cross-domain session sharing
- [ ] Set up monitoring and error tracking
- [ ] Configure rate limiting for auth endpoints

See `/README.md` for detailed deployment instructions.

## Troubleshooting

### Session not persisting

- Check that all apps use the SAME Supabase URL and key
- Verify localStorage is enabled (not in private/incognito mode)
- Ensure Supabase redirect URLs include all app domains

### Redirect loops

- Make sure apps don't redirect to SSO if session is valid
- Check that SSO doesn't redirect to apps before authentication
- Verify session checking logic in each app

### Google OAuth not working

- Enable Google provider in Supabase dashboard
- Configure OAuth consent screen in Google Cloud Console
- Add authorized redirect URIs in Google OAuth settings

For more issues, see `/README.md` troubleshooting section.
