# PLAN.md - Full Build Plan for Earn.doi.bio

This document outlines the complete technical implementation plan for building the Earn.doi.bio platform using Supabase as the primary backend infrastructure.

---

## Tech Stack Overview

### Frontend
- **React 19** with TypeScript
- **Vite** for build tooling (runs on port 9003)
- **Tailwind CSS** for styling
- **React Router** for navigation
- **TanStack Query** (React Query) for data fetching and caching
- **Zustand** or **Jotai** for client-side state management
- **Recharts** or **Victory** for data visualization (earnings, analytics)

### Backend (Supabase)
- **Supabase Auth** - OAuth (Google, LinkedIn), email/password
- **Supabase Database (PostgreSQL)** - All data storage with Row Level Security (RLS)
- **Supabase Storage** - CSV file uploads, user documents
- **Supabase Edge Functions** - Serverless functions for complex operations (port 9501 for local dev)
- **Supabase Realtime** - Live updates for lead matching, notifications

### External Services
- **Stripe Connect** - Payouts and payment processing
- **OpenAI API** - AI lead enrichment and matching
- **Salesforce API** - CRM data import
- **HubSpot API** - Alternative CRM integration
- **Clearbit/Apollo/ZoomInfo** - Lead enrichment (choose based on pricing)
- **SendGrid/Resend** - Transactional emails
- **Vercel** or **Netlify** - Frontend hosting

---

## Database Schema (Supabase PostgreSQL)

### Core Tables

#### `profiles`
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  company TEXT,
  role TEXT, -- 'contributor', 'buyer', 'both'
  tier TEXT DEFAULT 'bronze', -- 'bronze', 'silver', 'gold', 'platinum'
  total_earnings DECIMAL(10,2) DEFAULT 0,
  total_leads_shared INTEGER DEFAULT 0,
  total_deals_closed INTEGER DEFAULT 0,
  reputation_score INTEGER DEFAULT 0,
  stripe_connect_id TEXT,
  salesforce_connected BOOLEAN DEFAULT FALSE,
  hubspot_connected BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### `leads`
```sql
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,

  -- Contact Information (encrypted)
  first_name TEXT,
  last_name TEXT,
  email TEXT,
  phone TEXT,
  linkedin_url TEXT,

  -- Company Information
  company_name TEXT NOT NULL,
  company_domain TEXT,
  company_size TEXT,
  industry TEXT,
  location TEXT,

  -- Lead Details
  title TEXT,
  seniority_level TEXT, -- 'IC', 'Manager', 'Director', 'VP', 'C-Level'
  department TEXT,
  lead_status TEXT, -- 'cold', 'warm', 'hot'
  lead_source TEXT,

  -- Enrichment Data (AI-generated)
  company_funding_stage TEXT,
  company_funding_amount DECIMAL(12,2),
  tech_stack JSONB,
  buyer_intent_score INTEGER,
  ideal_customer_score INTEGER,
  enrichment_data JSONB,

  -- Visibility & Privacy
  visibility TEXT DEFAULT 'private', -- 'private', 'anonymized', 'public'
  email_visible BOOLEAN DEFAULT FALSE,
  phone_visible BOOLEAN DEFAULT FALSE,

  -- Monetization
  price_per_view DECIMAL(6,2) DEFAULT 0,
  price_per_intro DECIMAL(6,2) DEFAULT 0,
  revenue_share_percent DECIMAL(5,2) DEFAULT 10,

  -- Tracking
  view_count INTEGER DEFAULT 0,
  intro_count INTEGER DEFAULT 0,
  conversion_count INTEGER DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_leads_owner ON leads(owner_id);
CREATE INDEX idx_leads_company ON leads(company_name);
CREATE INDEX idx_leads_visibility ON leads(visibility);
CREATE INDEX idx_leads_industry ON leads(industry);
```

#### `lead_views`
```sql
CREATE TABLE lead_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  viewer_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  view_type TEXT, -- 'anonymized', 'full', 'intro_requested'
  viewed_at TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(lead_id, viewer_id)
);
```

#### `introductions`
```sql
CREATE TABLE introductions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  requester_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,

  status TEXT DEFAULT 'pending', -- 'pending', 'accepted', 'declined', 'completed'
  message TEXT,
  response TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  responded_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);
```

#### `deals`
```sql
CREATE TABLE deals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
  buyer_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  seller_id UUID REFERENCES profiles(id) ON DELETE CASCADE,

  deal_value DECIMAL(12,2),
  commission_amount DECIMAL(10,2),
  commission_paid BOOLEAN DEFAULT FALSE,

  status TEXT DEFAULT 'in_progress', -- 'in_progress', 'won', 'lost'
  closed_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### `transactions`
```sql
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  deal_id UUID REFERENCES deals(id) ON DELETE SET NULL,

  type TEXT NOT NULL, -- 'view_fee', 'intro_fee', 'commission', 'payout'
  amount DECIMAL(10,2) NOT NULL,
  currency TEXT DEFAULT 'USD',

  stripe_payment_id TEXT,
  stripe_transfer_id TEXT,

  status TEXT DEFAULT 'pending', -- 'pending', 'completed', 'failed'

  created_at TIMESTAMPTZ DEFAULT NOW(),
  processed_at TIMESTAMPTZ
);
```

#### `lead_matches`
```sql
CREATE TABLE lead_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  buyer_id UUID REFERENCES profiles(id) ON DELETE CASCADE,

  match_score INTEGER, -- AI-calculated match score (0-100)
  match_reasons JSONB, -- Why this is a good match

  notified BOOLEAN DEFAULT FALSE,
  notified_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### `csv_imports`
```sql
CREATE TABLE csv_imports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,

  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  row_count INTEGER,
  processed_count INTEGER DEFAULT 0,
  error_count INTEGER DEFAULT 0,

  status TEXT DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'failed'
  error_log JSONB,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);
```

#### `leaderboard`
```sql
CREATE TABLE leaderboard (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  period TEXT NOT NULL, -- 'weekly', 'monthly', 'all_time'

  rank INTEGER,
  earnings DECIMAL(10,2),
  deals_closed INTEGER,
  leads_shared INTEGER,

  period_start DATE,
  period_end DATE,

  created_at TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(user_id, period, period_start)
);
```

---

## Row Level Security (RLS) Policies

### Enable RLS on all tables
```sql
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE introductions ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE csv_imports ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaderboard ENABLE ROW LEVEL SECURITY;
```

### Example Policies

#### Profiles
```sql
-- Users can view their own profile
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

-- Public profiles are viewable (for leaderboard)
CREATE POLICY "Public profiles viewable"
  ON profiles FOR SELECT
  USING (true);
```

#### Leads
```sql
-- Users can view their own leads
CREATE POLICY "Users can view own leads"
  ON leads FOR SELECT
  USING (auth.uid() = owner_id);

-- Users can view public/anonymized leads from others
CREATE POLICY "Users can view public leads"
  ON leads FOR SELECT
  USING (visibility IN ('public', 'anonymized'));

-- Users can insert their own leads
CREATE POLICY "Users can insert own leads"
  ON leads FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

-- Users can update their own leads
CREATE POLICY "Users can update own leads"
  ON leads FOR UPDATE
  USING (auth.uid() = owner_id);
```

---

## Supabase Edge Functions

### 1. `enrich-lead`
**Purpose**: Enrich lead data using AI and external APIs
- Call OpenAI to analyze company fit
- Call Clearbit/Apollo for enrichment
- Update lead with enrichment data
- Calculate buyer intent score

### 2. `match-leads`
**Purpose**: AI-powered lead matching
- Find potential buyers for a lead
- Calculate match scores
- Create `lead_matches` records
- Send notifications

### 3. `process-csv-import`
**Purpose**: Process uploaded CSV files
- Parse CSV data
- Validate and clean data
- Create lead records
- Update import status
- Trigger enrichment for each lead

### 4. `salesforce-sync`
**Purpose**: Sync data from Salesforce
- OAuth token refresh
- Fetch contacts/leads from Salesforce
- Map fields to our schema
- Create/update leads
- Track sync status

### 5. `calculate-commission`
**Purpose**: Calculate and process commissions
- Verify deal closure
- Calculate commission based on revenue share
- Create transaction records
- Trigger Stripe payout

### 6. `update-leaderboard`
**Purpose**: Update leaderboard rankings (cron job)
- Calculate earnings for period
- Update rankings
- Identify tier upgrades

---

## Implementation Phases

### Phase 1: Foundation (Weeks 1-2)

#### Backend Setup
- [ ] Set up Supabase project
- [ ] Create database schema and migrations
- [ ] Configure RLS policies
- [ ] Set up Supabase Auth with Google OAuth
- [ ] Create initial Edge Functions structure

#### Frontend Setup
- [ ] Set up React Router with routes structure
- [ ] Configure Supabase client
- [ ] Set up TanStack Query
- [ ] Add Tailwind CSS and component library (shadcn/ui or similar)
- [ ] Create layout components (Header, Sidebar, Footer)

#### Core Features
- [ ] Landing page with hero section
- [ ] Sign up / Sign in flow
- [ ] User profile page
- [ ] Basic dashboard layout

---

### Phase 2: Lead Management (Weeks 3-4)

#### Lead Upload
- [ ] CSV upload component with drag-and-drop
- [ ] CSV parser and validator
- [ ] Lead preview table with column mapping
- [ ] Privacy controls (choose what to share)
- [ ] Manual lead entry form
- [ ] Bulk operations (select all, delete, edit)

#### Lead Dashboard
- [ ] Lead list view with filters
- [ ] Lead detail modal/page
- [ ] Edit lead functionality
- [ ] Delete lead functionality
- [ ] Search and sorting
- [ ] Export leads to CSV

#### Edge Functions
- [ ] Implement `process-csv-import` function
- [ ] Implement basic `enrich-lead` function (OpenAI integration)

---

### Phase 3: AI Enrichment & Matching (Weeks 5-6)

#### Enrichment Pipeline
- [ ] Integrate OpenAI API for company analysis
- [ ] Integrate Clearbit or Apollo API
- [ ] Company data enrichment (funding, size, tech stack)
- [ ] Buyer intent scoring algorithm
- [ ] ICP (Ideal Customer Profile) matching

#### Lead Matching
- [ ] Implement `match-leads` Edge Function
- [ ] Match algorithm based on:
  - Industry alignment
  - Company size fit
  - Budget indicators
  - Buyer persona match
- [ ] Create match notification system
- [ ] Build "Recommended Leads" UI component

#### Lead Marketplace
- [ ] Browse leads page with filters:
  - Industry
  - Company size
  - Location
  - Seniority level
  - Match score
- [ ] Lead cards showing anonymized data
- [ ] "Unlock" lead functionality (payment required)
- [ ] Lead detail view for buyers

---

### Phase 4: Monetization & Payments (Weeks 7-8)

#### Stripe Integration
- [ ] Set up Stripe Connect account
- [ ] Implement Stripe Connect onboarding flow
- [ ] Connect user profiles to Stripe accounts
- [ ] Create payment processing for lead views
- [ ] Create payment processing for introductions

#### Transaction System
- [ ] View tracking system
- [ ] Intro request payment flow
- [ ] Commission calculation on deal closure
- [ ] Transaction history page
- [ ] Earnings dashboard with charts
- [ ] Payout request functionality
- [ ] Automated payout processing (Edge Function)

#### Pricing Configuration
- [ ] Lead owner sets pricing:
  - Price per view
  - Price per intro
  - Revenue share percentage
- [ ] Dynamic pricing recommendations based on lead quality
- [ ] Bulk pricing for lead packages

---

### Phase 5: Introductions & Deal Tracking (Weeks 9-10)

#### Introduction System
- [ ] Request intro button
- [ ] Intro request form (message, context)
- [ ] Notification to lead owner
- [ ] Accept/decline intro flow
- [ ] Email notifications (SendGrid)
- [ ] Intro conversation thread (optional)

#### Deal Tracking
- [ ] Mark intro as "Deal in Progress"
- [ ] Deal stages: In Progress → Won / Lost
- [ ] Deal value input
- [ ] Commission auto-calculation
- [ ] Deal tracking dashboard
- [ ] Deal history and analytics

#### CRM Integration
- [ ] Salesforce OAuth connection
- [ ] Fetch contacts from Salesforce
- [ ] Map Salesforce fields to our schema
- [ ] Two-way sync (optional for MVP)
- [ ] HubSpot integration (similar flow)

---

### Phase 6: Gamification & Community (Weeks 11-12)

#### Leaderboard
- [ ] Weekly leaderboard component
- [ ] Monthly leaderboard component
- [ ] All-time leaderboard component
- [ ] User rank badges
- [ ] Tier system (Bronze, Silver, Gold, Platinum)
- [ ] Tier benefits display
- [ ] Leaderboard calculation Edge Function (cron)

#### Achievements & Rewards
- [ ] Achievement system:
  - First lead uploaded
  - First deal closed
  - 10 deals closed
  - $10k earned
  - Top 10 for the month
- [ ] Referral bonus system
- [ ] Network multiplier calculation
- [ ] Bonus payout tracking

#### Social Features
- [ ] User profiles (public view)
- [ ] Follow other users
- [ ] Activity feed (optional)
- [ ] Comments on leads (optional)
- [ ] Slack/Discord webhook notifications

---

### Phase 7: Compliance & Security (Week 13)

#### Legal Compliance
- [ ] Terms of Service page
- [ ] Privacy Policy page
- [ ] GDPR compliance features:
  - Data export
  - Data deletion
  - Cookie consent banner
- [ ] CAN-SPAM compliance
- [ ] User agreement during onboarding
- [ ] Data sharing consent checkboxes

#### Security Features
- [ ] Email/phone obfuscation for anonymized leads
- [ ] Encrypted storage for sensitive data
- [ ] Rate limiting on API calls
- [ ] Fraud detection (multiple accounts, fake deals)
- [ ] User reputation scoring
- [ ] Report abuse functionality
- [ ] Admin dashboard for moderation

---

### Phase 8: Polish & Launch Prep (Week 14-15)

#### UI/UX Polish
- [ ] Responsive design for mobile
- [ ] Loading states and skeletons
- [ ] Error handling and user feedback
- [ ] Empty states
- [ ] Onboarding tutorial/walkthrough
- [ ] Help documentation
- [ ] FAQ page

#### Performance & Optimization
- [ ] Database query optimization
- [ ] Add database indexes
- [ ] Image optimization
- [ ] Code splitting
- [ ] Caching strategy
- [ ] CDN setup
- [ ] Monitoring and analytics (PostHog/Mixpanel)

#### Testing
- [ ] Unit tests for critical functions
- [ ] Integration tests for Edge Functions
- [ ] E2E tests for critical flows
- [ ] Load testing
- [ ] Security audit

#### Deployment
- [ ] Set up production environment on Vercel
- [ ] Configure custom domain
- [ ] Set up environment variables
- [ ] Database backup strategy
- [ ] CI/CD pipeline
- [ ] Error tracking (Sentry)
- [ ] Launch! 🚀

---

## Environment Variables

### Frontend (.env)
```bash
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_xxx
VITE_APP_PORT=9003
VITE_API_PORT=9501
```

### Supabase Edge Functions
```bash
OPENAI_API_KEY=sk-xxx
CLEARBIT_API_KEY=xxx
STRIPE_SECRET_KEY=sk_test_xxx
SENDGRID_API_KEY=SG.xxx
SALESFORCE_CLIENT_ID=xxx
SALESFORCE_CLIENT_SECRET=xxx
HUBSPOT_API_KEY=xxx
```

---

## Key Technical Decisions

### Why Supabase?
- **Auth**: Built-in OAuth with Google, LinkedIn
- **Database**: PostgreSQL with powerful RLS for data security
- **Storage**: Easy file uploads for CSV imports
- **Edge Functions**: Serverless functions for AI enrichment, matching
- **Realtime**: WebSocket connections for live updates
- **Cost**: Generous free tier, scales with usage

### Data Privacy Strategy
1. **Three visibility levels**:
   - Private: Only owner sees full data
   - Anonymized: Company + title visible, contact info hidden
   - Public: Full data visible (rare, high intent)

2. **Encryption**: Use PostgreSQL `pgcrypto` for email/phone encryption

3. **Progressive disclosure**: Pay to unlock contact info

### AI Enrichment Strategy
1. **OpenAI**: Company analysis, ICP scoring
2. **Clearbit/Apollo**: Firmographic data, tech stack
3. **Caching**: Store enrichment results to avoid re-processing
4. **Batch processing**: Process leads in background jobs

---

## Suggested Development Order

1. **Start with Phase 1** - Get basic auth and dashboard working
2. **Then Phase 2** - Lead upload and management (core value)
3. **Add Phase 3** - AI enrichment (differentiator)
4. **Build Phase 4** - Payments (monetization)
5. **Complete Phase 5** - Introductions (network effects)
6. **Layer Phase 6** - Gamification (retention)
7. **Ensure Phase 7** - Compliance (must-have)
8. **Polish Phase 8** - Launch prep

---

## Success Metrics

### MVP Launch Goals (First 3 Months)
- 100 users signed up
- 1,000 leads uploaded
- 50 successful introductions
- $5,000 in total transactions
- 80% user satisfaction score

### Growth Metrics
- Monthly Active Users (MAU)
- Leads uploaded per user
- Average lead quality score
- Intro acceptance rate
- Deal close rate
- Revenue per user
- User retention rate

---

## Future Enhancements (Post-MVP)

- **Mobile app** (React Native)
- **Chrome extension** for LinkedIn prospecting
- **API access** for power users
- **White-label** for agencies
- **Advanced analytics** dashboard
- **AI-powered lead scoring** improvements
- **Team accounts** with role-based access
- **Integration marketplace** (more CRMs)
- **Lead nurturing** workflows
- **Automated email sequences**

---

## Notes

- Use **TypeScript** strictly throughout
- Follow **React best practices** (hooks, composition)
- Keep **Edge Functions lightweight** (< 2MB)
- Use **database functions** for complex queries
- Implement **comprehensive error handling**
- Add **logging** for debugging and monitoring
- Document all **API endpoints** and functions
- Consider **feature flags** for gradual rollout
