-- Earn.doi.bio.me Database Schema for Supabase
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table (extends auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  company TEXT,
  role TEXT CHECK (role IN ('contributor', 'buyer', 'both')),
  tier TEXT DEFAULT 'bronze' CHECK (tier IN ('bronze', 'silver', 'gold', 'platinum')),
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

-- Leads table
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,

  -- Contact Information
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
  seniority_level TEXT,
  department TEXT,
  lead_status TEXT DEFAULT 'cold' CHECK (lead_status IN ('cold', 'warm', 'hot')),
  lead_source TEXT,

  -- Enrichment Data
  company_funding_stage TEXT,
  company_funding_amount DECIMAL(12,2),
  tech_stack JSONB,
  buyer_intent_score INTEGER,
  ideal_customer_score INTEGER,
  enrichment_data JSONB,

  -- Visibility & Privacy
  visibility TEXT DEFAULT 'private' CHECK (visibility IN ('private', 'anonymized', 'public')),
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

-- Lead Views table
CREATE TABLE lead_views (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  viewer_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  view_type TEXT,
  viewed_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(lead_id, viewer_id)
);

-- Introductions table
CREATE TABLE introductions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  requester_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  owner_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'completed')),
  message TEXT,
  response TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  responded_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ
);

-- Deals table
CREATE TABLE deals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
  buyer_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  seller_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  deal_value DECIMAL(12,2),
  commission_amount DECIMAL(10,2),
  commission_paid BOOLEAN DEFAULT FALSE,
  status TEXT DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'won', 'lost')),
  closed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Transactions table
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  deal_id UUID REFERENCES deals(id) ON DELETE SET NULL,
  type TEXT NOT NULL CHECK (type IN ('view_fee', 'intro_fee', 'commission', 'payout')),
  amount DECIMAL(10,2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  stripe_payment_id TEXT,
  stripe_transfer_id TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  processed_at TIMESTAMPTZ
);

-- Lead Matches table
CREATE TABLE lead_matches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id UUID REFERENCES leads(id) ON DELETE CASCADE,
  buyer_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  match_score INTEGER,
  match_reasons JSONB,
  notified BOOLEAN DEFAULT FALSE,
  notified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- CSV Imports table
CREATE TABLE csv_imports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  row_count INTEGER,
  processed_count INTEGER DEFAULT 0,
  error_count INTEGER DEFAULT 0,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  error_log JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Leaderboard table
CREATE TABLE leaderboard (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  period TEXT NOT NULL CHECK (period IN ('weekly', 'monthly', 'all_time')),
  rank INTEGER,
  earnings DECIMAL(10,2),
  deals_closed INTEGER,
  leads_shared INTEGER,
  period_start DATE,
  period_end DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, period, period_start)
);

-- Create Indexes
CREATE INDEX idx_leads_owner ON leads(owner_id);
CREATE INDEX idx_leads_company ON leads(company_name);
CREATE INDEX idx_leads_visibility ON leads(visibility);
CREATE INDEX idx_leads_industry ON leads(industry);
CREATE INDEX idx_lead_views_lead ON lead_views(lead_id);
CREATE INDEX idx_lead_views_viewer ON lead_views(viewer_id);
CREATE INDEX idx_transactions_user ON transactions(user_id);
CREATE INDEX idx_deals_buyer ON deals(buyer_id);
CREATE INDEX idx_deals_seller ON deals(seller_id);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE introductions ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE csv_imports ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaderboard ENABLE ROW LEVEL SECURITY;

-- RLS Policies for Profiles
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Public profiles viewable" ON profiles
  FOR SELECT USING (true);

-- RLS Policies for Leads
CREATE POLICY "Users can view own leads" ON leads
  FOR SELECT USING (auth.uid() = owner_id);

CREATE POLICY "Users can view public/anonymized leads" ON leads
  FOR SELECT USING (visibility IN ('public', 'anonymized'));

CREATE POLICY "Users can insert own leads" ON leads
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update own leads" ON leads
  FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Users can delete own leads" ON leads
  FOR DELETE USING (auth.uid() = owner_id);

-- RLS Policies for Lead Views
CREATE POLICY "Users can view own lead views" ON lead_views
  FOR SELECT USING (auth.uid() = viewer_id);

CREATE POLICY "Lead owners can view their lead views" ON lead_views
  FOR SELECT USING (
    auth.uid() IN (SELECT owner_id FROM leads WHERE id = lead_id)
  );

CREATE POLICY "Users can insert lead views" ON lead_views
  FOR INSERT WITH CHECK (auth.uid() = viewer_id);

-- RLS Policies for Introductions
CREATE POLICY "Users can view introductions they're involved in" ON introductions
  FOR SELECT USING (
    auth.uid() = requester_id OR auth.uid() = owner_id
  );

CREATE POLICY "Users can create intro requests" ON introductions
  FOR INSERT WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Lead owners can update intros" ON introductions
  FOR UPDATE USING (auth.uid() = owner_id);

-- RLS Policies for Deals
CREATE POLICY "Users can view their deals" ON deals
  FOR SELECT USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

CREATE POLICY "Users can create deals as buyer" ON deals
  FOR INSERT WITH CHECK (auth.uid() = buyer_id);

CREATE POLICY "Users can update their deals" ON deals
  FOR UPDATE USING (auth.uid() = buyer_id OR auth.uid() = seller_id);

-- RLS Policies for Transactions
CREATE POLICY "Users can view own transactions" ON transactions
  FOR SELECT USING (auth.uid() = user_id);

-- RLS Policies for Lead Matches
CREATE POLICY "Users can view their matches" ON lead_matches
  FOR SELECT USING (auth.uid() = buyer_id);

-- RLS Policies for CSV Imports
CREATE POLICY "Users can view own imports" ON csv_imports
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own imports" ON csv_imports
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for Leaderboard
CREATE POLICY "Anyone can view leaderboard" ON leaderboard
  FOR SELECT USING (true);

-- Functions

-- Function to handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user creation
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at triggers
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_leads_updated_at BEFORE UPDATE ON leads
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_deals_updated_at BEFORE UPDATE ON deals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
