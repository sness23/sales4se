# login.doi.bio - Single Sign-On Portal

> **Unified authentication hub for the entire doi.bio ecosystem**

The SSO portal provides a centralized login experience with a Salesforce-style app launcher for accessing all doi.bio services.

## 🎯 What Is This?

login.doi.bio is the central authentication portal where users:
- **Sign in once** - Access all doi.bio services with one login
- **Launch apps** - Salesforce-style grid to open earn, leads, CRM, and more
- **Manage account** - Unified profile and security settings
- **Switch services** - Seamless navigation between platforms

## 🚀 Quick Start

```bash
# 1. Navigate to the app
cd login-app

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your Supabase credentials

# 4. Start the dev server
npm run dev
```

Visit `http://localhost:9003` to see the SSO portal!

## 📂 Project Structure

```
login/
├── login-app/              # React frontend application
│   ├── src/
│   │   ├── lib/            # Supabase client, query setup
│   │   ├── pages/          # LoginPage, AppLauncher
│   │   ├── App.tsx         # Main application component
│   │   └── main.tsx        # Application entry point
│   ├── .env.example        # Environment variable template
│   └── package.json
├── CLAUDE.md               # AI assistant instructions
└── README.md               # This file
```

## 🛠️ Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Auth**: Supabase (shared instance with all platforms)
- **State**: TanStack Query
- **UI**: Tailwind CSS + Lucide Icons
- **Port**: 9003 (login.doi.bio)

## 🔐 How SSO Works

### Authentication Flow

1. **User visits login.doi.bio**
   - Sees unified login/signup page
   - Can sign in with email/password or Google OAuth

2. **Supabase creates session**
   - Session stored in browser localStorage
   - JWT token with user ID and metadata
   - Auto-refresh enabled for persistent login

3. **User sees App Launcher**
   - Grid of available services (Earn, Leads, CRM, etc.)
   - User profile and quick stats
   - Sign out button

4. **User clicks app (e.g., Earn)**
   - Redirects to `earn.doi.bio`
   - Earn app checks Supabase session
   - If valid, user is authenticated automatically
   - If expired, redirects back to login.doi.bio

### Session Sharing

All doi.bio platforms share the same:
- ✅ **Supabase instance** - Same database, same auth
- ✅ **Domain** - All subdomains of `doi.bio`
- ✅ **localStorage** - Session persists across tabs
- ✅ **Profiles table** - Unified user data

### Security

- Sessions expire after 1 hour of inactivity
- Refresh tokens valid for 30 days
- All apps check session validity on load
- Invalid sessions redirect to login.doi.bio

## 🎨 App Launcher Features

### Salesforce-Style Grid

The app launcher displays cards for each service:

```typescript
interface App {
  id: string
  name: string           // "Earn", "Leads", "CRM"
  description: string    // Brief description
  url: string           // App URL (e.g., http://localhost:9003)
  icon: React.ReactNode // Lucide icon
  color: string         // Tailwind gradient
  status: 'active' | 'coming-soon'
}
```

### Active Apps

**Earn** (earn.doi.bio)
- Monetize your network with lead-to-earn marketplace
- Color: Emerald → Teal gradient
- Port: 9004

**Leads** (leads.doi.bio)
- Premium biotech leads marketplace
- Color: Blue → Indigo gradient
- Port: 9005

### Coming Soon

**CRM** (crm.doi.bio)
- Collaborative CRM for startups
- Color: Purple → Pink gradient

**Analytics** (analytics.doi.bio)
- Cross-platform insights and metrics
- Color: Orange → Red gradient

## 🔧 Development

### Environment Variables

```bash
# .env file
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# App URLs (for post-login redirects)
VITE_EARN_URL=http://localhost:9004
VITE_LEADS_URL=http://localhost:9005
```

### Available Scripts

```bash
# Start development server (port 9003)
npm run dev

# Build for production
npm run build

# Preview production build (port 9003)
npm run preview

# Lint code
npm run lint
```

### Port Configuration

- **SSO Portal**: Port 9003 (`login.doi.bio`)
- **Earn Platform**: Port 9004 (`earn.doi.bio`)
- **Leads Platform**: Port 9005 (`leads.doi.bio`)

## 🔗 Integration with Other Apps

### Updating earn-app and leads-app

To integrate SSO into existing apps:

1. **Check for session on load:**
```typescript
// In App.tsx or main layout
useEffect(() => {
  supabase.auth.getSession().then(({ data: { session } }) => {
    if (!session) {
      // Redirect to SSO portal
      window.location.href = 'http://localhost:9003'
    }
  })
}, [])
```

2. **Add sign out that returns to SSO:**
```typescript
const handleSignOut = async () => {
  await supabase.auth.signOut()
  window.location.href = 'http://localhost:9003'
}
```

3. **Remove local login/signup pages:**
- Delete SignIn/SignUp components
- Remove authentication forms
- Keep only session checking logic

### Cross-Domain Considerations

**Local Development:**
- All apps on `localhost` with different ports
- Sessions work because localStorage is shared

**Production:**
- All apps on `*.doi.bio` subdomains
- Need to configure Supabase site URL
- Add all subdomains to Supabase allowed redirects

**Supabase Configuration:**
```
Site URL: https://login.doi.bio
Redirect URLs:
  - https://login.doi.bio
  - https://earn.doi.bio
  - https://leads.doi.bio
  - https://crm.doi.bio
```

## 🎯 User Experience

### First-Time User

1. Visits `login.doi.bio`
2. Clicks "Sign Up"
3. Creates account with email + password (or Google)
4. Sees App Launcher with available services
5. Clicks "Earn" → Opens `earn.doi.bio`
6. Already authenticated in Earn app

### Returning User

1. Visits `earn.doi.bio` directly
2. Earn app checks for session
3. If valid → User is logged in
4. If expired → Redirects to `login.doi.bio`
5. User logs in → Returns to Earn app

### Switching Apps

1. User in Earn app
2. Wants to access Leads
3. Clicks logo/menu → Returns to App Launcher
4. Clicks "Leads" → Opens `leads.doi.bio`
5. Already authenticated

## 📊 Features

### Implemented

- ✅ Email/password authentication
- ✅ Google OAuth sign-in
- ✅ Unified login/signup page
- ✅ App launcher grid (Salesforce-style)
- ✅ Session management
- ✅ User profile display
- ✅ Sign out functionality
- ✅ Responsive design
- ✅ Loading states
- ✅ Error handling

### Planned

- ⏳ Forgot password flow
- ⏳ Account settings page
- ⏳ Profile editing
- ⏳ Security settings (2FA, sessions)
- ⏳ App usage analytics
- ⏳ Recently used apps
- ⏳ Notification center
- ⏳ Theme switcher (light/dark)

## 🚢 Deployment

### Vercel (Recommended)

```bash
# In login-app/
vercel --prod

# Set environment variables in Vercel dashboard:
VITE_SUPABASE_URL=your-production-url
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_EARN_URL=https://earn.doi.bio
VITE_LEADS_URL=https://leads.doi.bio
```

### Custom Domain Setup

1. Add CNAME record: `login.doi.bio` → `cname.vercel-dns.com`
2. Configure in Vercel project settings
3. Update Supabase redirect URLs
4. Test login flow on production domain

## 🐛 Troubleshooting

### "Missing Supabase environment variables"

Make sure `.env` file exists with valid credentials:
```bash
cp .env.example .env
# Edit .env with your Supabase URL and key
```

### Session not persisting across apps

- Check that all apps use the SAME Supabase URL and key
- Verify localStorage is accessible (not in incognito mode)
- Ensure Supabase redirect URLs include all app domains

### App redirect loops

- Make sure apps don't redirect to SSO if session is valid
- Check that SSO doesn't redirect to apps before authentication
- Verify session checking logic in each app

### Google OAuth not working

- Enable Google provider in Supabase dashboard
- Configure OAuth consent screen in Google Cloud Console
- Add authorized redirect URIs in Google OAuth settings

## 📖 Best Practices

### For App Developers

1. **Don't duplicate auth UI** - Always redirect to SSO portal
2. **Check session on every route** - Not just on app load
3. **Handle expired sessions gracefully** - Redirect to SSO, preserve intended destination
4. **Use shared Supabase client** - Same configuration across all apps
5. **Test cross-app navigation** - Ensure seamless experience

### For Users

1. **Bookmark the App Launcher** - Easy access to all services
2. **Sign out from SSO portal** - Logs out of all apps at once
3. **Use "Remember Me"** - Stay signed in across browser sessions
4. **Enable 2FA** (coming soon) - Extra security for your account

## 🤝 Contributing

When adding new apps to the ecosystem:

1. Add app to `apps` array in `AppLauncher.tsx`
2. Choose unique color gradient
3. Select appropriate icon from Lucide
4. Set `status: 'active'` when ready to launch
5. Update environment variables with app URL
6. Add redirect URL to Supabase dashboard

## 📄 License

Proprietary - All rights reserved

## 📧 Support

For issues with SSO:
- Email: hello@doi.bio
- GitHub Issues: https://github.com/sness23/sales/issues

---

**Status:** Production Ready ✅
**Port:** 9003
**URL:** http://localhost:9003 (dev), https://login.doi.bio (prod)
**Last Updated:** October 18, 2025

> _login.doi.bio - One login for all your tools_
