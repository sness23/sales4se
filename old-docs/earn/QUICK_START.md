# 🚀 Quick Start Guide - Earn.doi.bio

Your Supabase credentials are already configured! Follow these steps to get started.

## ✅ Prerequisites (Already Done)
- ✅ Supabase project created
- ✅ Environment variables configured
- ✅ Dependencies installed
- ✅ Port configuration set (9003 for frontend, 9501 for backend)
- ✅ CSS fixed (Tailwind v4 properly configured)

## 📋 Next Steps

### Step 1: Set Up Database Schema

Your Supabase database needs the schema. Run this SQL in your Supabase SQL Editor:

1. Go to [Supabase Dashboard](https://app.supabase.com/project/jctniufluoqjguzzuxep)
2. Click **SQL Editor** in the left sidebar
3. Click **New Query**
4. Copy the contents of `supabase-schema.sql` from the project root
5. Paste into the SQL editor
6. Click **Run** or press `Ctrl/Cmd + Enter`

This will create:
- 9 tables (profiles, leads, deals, transactions, etc.)
- All security policies (Row Level Security)
- Database triggers for auto-profile creation
- Indexes for performance

### Step 2: Enable Google OAuth (Optional but Recommended)

1. In Supabase Dashboard, go to **Authentication > Providers**
2. Enable **Google** provider
3. Get OAuth credentials from [Google Cloud Console](https://console.cloud.google.com/)
4. Add authorized redirect URL:
   ```
   https://jctniufluoqjguzzuxep.supabase.co/auth/v1/callback
   ```

### Step 3: Start the Development Server

```bash
cd earn-react
npm run dev
```

**Your app will be running at:** `http://localhost:9003`

### Step 4: Test the App

1. **Visit the landing page:** `http://localhost:9003`
2. **Click "Sign Up"** to create an account
3. **Use your email** or click "Continue with Google"
4. **You'll be redirected to the dashboard** after successful signup

## 🎯 What You Can Do Now

### Test These Features:

✅ **Landing Page** - See the marketing page
- Beautiful hero section
- Feature highlights
- Call-to-action buttons

✅ **Authentication**
- Sign up with email/password
- Sign in with Google OAuth
- Secure session management

✅ **Dashboard**
- View overview stats (currently mock data)
- Quick action cards
- Recent activity feed

✅ **My Leads Page**
- Browse your leads list
- Search and filter (UI ready)
- View lead details

✅ **Marketplace**
- Browse available leads
- See match scores
- Request introductions (UI ready)

✅ **Earnings**
- View transaction history
- Track earnings
- Export data (button ready)

✅ **Leaderboard**
- See top earners
- View your ranking
- Tier system display

✅ **Settings**
- Update profile
- Connect CRM (placeholders)
- Payment setup (placeholder)

## 🔧 Important Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

## 🗄️ Database Access

**Supabase Studio:** https://app.supabase.com/project/jctniufluoqjguzzuxep

Here you can:
- View and edit data in tables
- Run SQL queries
- Monitor API requests
- Manage authentication users
- View logs and analytics

## 📱 Test on Mobile

The dev server is configured with `host: true`, so you can access it from other devices:

**From your phone/tablet on the same network:**
```
http://<your-computer-ip>:9003
```

Find your IP:
```bash
# On macOS/Linux
ifconfig | grep inet

# On Windows
ipconfig
```

## 🐛 Troubleshooting

### Port 9003 already in use?
```bash
# Find and kill the process
lsof -i :9003
kill -9 <PID>

# Or change the port in vite.config.ts
```

### Missing Supabase environment variables?
- Check that `.env` exists in `earn-react/` directory
- Make sure it has `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- Restart the dev server after changing `.env`

### Database errors?
- Make sure you've run `supabase-schema.sql` in Supabase SQL Editor
- Check that tables are created in **Database > Tables**
- Verify RLS is enabled on all tables

### Build errors?
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
npm run build
```

## 📚 Next Development Steps

### Phase 1: Connect Real Data (This Week)
1. Replace mock data with TanStack Query
2. Fetch real profiles from Supabase
3. Create/read/update leads
4. Test authentication flow end-to-end

### Phase 2: Lead Management (Next Week)
1. Build CSV upload component
2. Create lead forms (add/edit)
3. Implement search and filters
4. Add form validation

### Phase 3: Features (Week 3-4)
1. AI enrichment with OpenAI
2. Introduction request flow
3. Stripe Connect integration
4. Real-time notifications

See `docs/PLAN.md` for the complete 15-week roadmap!

## 🎓 Learning Resources

- **Supabase Docs:** https://supabase.com/docs
- **React Query Docs:** https://tanstack.com/query
- **Tailwind CSS:** https://tailwindcss.com/docs
- **React Router:** https://reactrouter.com

## 🎉 You're Ready!

Everything is configured and ready to go. Just:

1. Run the SQL schema in Supabase
2. Start the dev server: `npm run dev`
3. Visit `http://localhost:9003`
4. Start coding!

The foundation is solid - now build something amazing! 🚀

---

**Need Help?**
- See `BUILD_SUMMARY.md` for detailed feature list
- See `earn-react/README_SETUP.md` for full setup guide
- See `PORTS.md` for port configuration details
