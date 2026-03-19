# Earn.doi.bio

> **Turn Your CRM Into Cash** - The world's first lead-to-earn platform for B2B sales professionals.

## 🎯 What Is This?

Earn.doi.bio is a marketplace that allows sales professionals to monetize their network. Share leads, earn money when they convert, and discover warm introductions from other users' networks.

## 🚀 Quick Start

```bash
# 1. Navigate to the React app
cd earn-app

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your Supabase credentials

# 4. Start the dev server
npm run dev
```

Visit `http://localhost:9003` to see the app!

## 📚 Documentation

- **[CLAUDE.md](./CLAUDE.md)** - Quick overview and development commands
- **[BUILD_SUMMARY.md](./BUILD_SUMMARY.md)** - Complete build status and feature list
- **[docs/IDEA.md](./docs/IDEA.md)** - Original vision and requirements
- **[docs/PLAN.md](./docs/PLAN.md)** - Full implementation plan (8 phases)
- **[earn-app/README_SETUP.md](./earn-app/README_SETUP.md)** - Detailed setup instructions

## 🏗️ Project Status

**MVP Phase Complete** - Foundation is ready! ✅

### ✅ What's Built (40% Complete)
- Beautiful landing page with marketing copy
- Complete authentication (email + Google OAuth)
- Dashboard with metrics and quick actions
- Lead management interface
- Marketplace for browsing leads
- Earnings tracking dashboard
- Leaderboard with rankings
- Settings and profile management
- Full database schema with security
- Responsive design for all pages

### 🔨 What's Next (60% Remaining)
- Connect UI to real Supabase data
- CSV upload and parsing
- AI-powered lead enrichment
- Introduction request flow
- Stripe payment integration
- Real-time notifications
- Deal tracking and analytics

## 🛠️ Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS
- **Backend:** Supabase (PostgreSQL, Auth, Storage, Edge Functions)
- **State:** TanStack Query, Zustand
- **UI:** Lucide Icons, Custom Components
- **Charts:** Recharts (installed)
- **Payments:** Stripe Connect (planned)

## 📂 Project Structure

```
earn/
├── docs/                    # Documentation
│   ├── IDEA.md             # Vision document
│   └── PLAN.md             # Implementation roadmap
├── earn-app/               # React frontend application
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── contexts/       # React contexts (Auth)
│   │   ├── lib/            # Supabase client, query setup
│   │   └── types/          # TypeScript definitions
│   └── package.json
├── supabase-schema.sql     # Complete database schema
├── BUILD_SUMMARY.md        # Detailed build report
├── CLAUDE.md               # Project documentation
└── README.md               # This file
```

## 🔧 Development Commands

```bash
# Start development server (runs on port 9003)
npm run dev

# Build for production
npm run build

# Preview production build (runs on port 9003)
npm run preview

# Run linter
npm run lint
```

## 🔌 Port Configuration

- **Frontend (React):** Port 9003
- **Backend API:** Port 9501 (reserved for Supabase Edge Functions/custom APIs)

See [PORTS.md](./PORTS.md) for detailed port configuration.

## 🗄️ Database Setup

1. Create a [Supabase](https://supabase.com) account
2. Create a new project
3. Run `supabase-schema.sql` in the SQL Editor
4. Copy your project URL and anon key to `.env`

The schema includes:
- User profiles with tier system
- Leads with privacy controls
- Introduction requests
- Deal tracking
- Transaction history
- Leaderboard rankings
- CSV import tracking
- AI match scores

## 🎨 Key Features

### For Lead Contributors
- Upload leads from CRM or CSV
- Set visibility (private/anonymized/public)
- Earn from views, intros, and closed deals
- Track earnings in real-time
- Climb the leaderboard

### For Lead Buyers
- Browse high-quality leads
- AI-powered matching
- Request warm introductions
- View enriched company data
- Track deal pipeline

## 🔐 Security

- Row Level Security (RLS) on all tables
- Secure authentication via Supabase
- User data isolation
- Privacy controls on leads
- Encrypted sensitive data

## 📈 Roadmap

**Phase 1: Foundation (Complete)** ✅
- UI/UX design and implementation
- Authentication system
- Database architecture
- Navigation and routing

**Phase 2: Core Features (Next)**
- Real data integration
- CSV upload
- Lead forms
- Search and filters

**Phase 3: AI & Intelligence**
- OpenAI integration
- Lead enrichment
- Match algorithm
- Notifications

**Phase 4: Monetization**
- Stripe Connect
- Payment processing
- Commission calculation
- Payout system

**Phase 5: Social & Growth**
- Introduction requests
- Deal tracking
- Activity feeds
- Referral system

**Phase 6: Launch**
- Analytics & insights
- Legal pages
- Performance optimization
- Production deployment

## 🤝 Contributing

This is currently an MVP project. Key areas for contribution:

1. Connect React Query to Supabase
2. Implement CSV upload with validation
3. Build lead creation forms
4. Create Supabase Edge Functions
5. Add comprehensive error handling
6. Write unit and integration tests
7. Optimize database queries
8. Improve mobile responsiveness

## 📄 License

Proprietary - All rights reserved

## 🙋 Support

For setup issues, see:
- `earn-app/README_SETUP.md` - Detailed setup guide
- `BUILD_SUMMARY.md` - Troubleshooting tips
- `docs/PLAN.md` - Implementation details

## 🎉 Achievements

- ✅ 3,000+ lines of code
- ✅ 25+ React components
- ✅ 9 database tables
- ✅ 20+ security policies
- ✅ Full TypeScript coverage
- ✅ Responsive design
- ✅ Production-ready build

---

**Status:** MVP Complete, Ready for Development
**Build:** ✅ Passing
**Last Updated:** October 2025
**Made with:** React, TypeScript, Supabase, Tailwind CSS
