# Setup Guide for Leads.doi.bio

This guide will walk you through setting up the Leads.doi.bio application from scratch.

## Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier works fine)
- A Stripe account (test mode is sufficient for development)

## Step 1: Supabase Setup

### 1.1 Create a New Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Fill in:
   - **Project Name**: leads-doi.bio-me
   - **Database Password**: (choose a strong password and save it)
   - **Region**: Choose closest to you
4. Click "Create new project"
5. Wait for the project to finish setting up (~2 minutes)

### 1.2 Get Your API Keys

1. In your Supabase project dashboard, go to **Settings** → **API**
2. Copy these values (you'll need them soon):
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - **Anon/Public Key** (looks like `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`)

### 1.3 Run Database Schema

1. In your Supabase project dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy the entire contents of `/supabase/schema.sql` from this repo
4. Paste it into the SQL Editor
5. Click **Run** (bottom right)
6. You should see "Success. No rows returned" - this is correct!

### 1.4 Configure Storage

1. Go to **Storage** in the Supabase dashboard
2. Click **New bucket**
3. Name it `lead-csvs`
4. Set it to **Private**
5. Click **Create bucket**

### 1.5 Enable Email Authentication

1. Go to **Authentication** → **Providers**
2. Make sure **Email** is enabled
3. Scroll down to **Email Templates**
4. Optionally customize the confirmation email template
5. For development, you might want to disable email confirmation:
   - Go to **Authentication** → **Settings**
   - Uncheck "Enable email confirmations" (development only!)

## Step 2: Stripe Setup

### 2.1 Create a Stripe Account

1. Go to [stripe.com](https://stripe.com) and sign up
2. Complete account verification (you can skip for test mode)
3. Switch to **Test Mode** (toggle in the top right)

### 2.2 Get Your API Keys

1. Go to **Developers** → **API Keys**
2. Copy these values:
   - **Publishable key** (starts with `pk_test_`)
   - **Secret key** (starts with `sk_test_`)

### 2.3 Set Up Webhook (Optional for MVP, but recommended)

1. Go to **Developers** → **Webhooks**
2. Click **Add endpoint**
3. For now, use a placeholder URL: `https://your-future-domain.com/webhook/stripe`
4. Select these events:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
5. Copy the **Signing secret** (starts with `whsec_`)

## Step 3: Frontend Setup

### 3.1 Install Dependencies

```bash
cd leads-app
npm install
```

### 3.2 Configure Environment Variables

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Edit `.env` and fill in your values:
```bash
# Supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# Stripe
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

### 3.3 Start Development Server

```bash
npm run dev
```

Your app should now be running at `http://localhost:5173`

## Step 4: Seed Test Data

To test the application, you'll need some sample lead lists. Run the seed script:

### 4.1 Create Sample Lead Lists

1. In your Supabase project, go to **SQL Editor**
2. Create a new query
3. Copy the contents of `/supabase/seed.sql` (we'll create this next)
4. Click **Run**

This will create:
- 5 sample lead lists in different categories
- Preview data for each list
- Sample leads (hidden until purchased)

## Step 5: Test the Application

### 5.1 Create an Account

1. Go to http://localhost:5173/signup
2. Create a test account with your email
3. Check your email for confirmation (or skip if disabled)

### 5.2 Browse the Marketplace

1. Go to the Marketplace page
2. You should see the 5 sample lead lists
3. Click on one to view details and preview leads

### 5.3 Test Purchase Flow (Manual for MVP)

For the MVP, we haven't fully integrated Stripe checkout yet. To manually test purchases:

1. In Supabase SQL Editor, manually insert a purchase:
```sql
INSERT INTO purchases (user_id, lead_list_id, amount_cents, status)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'your-email@example.com'),
  (SELECT id FROM lead_lists LIMIT 1),
  9900,
  'completed'
);
```

2. Go to http://localhost:5173/purchases
3. You should see your test purchase

## Next Steps

Now that your MVP is running, you can:

1. **Add More Lead Lists**: Insert more sample data into the `lead_lists` table
2. **Implement Stripe Checkout**: Follow the Stripe integration guide in `/docs/PLAN.md`
3. **Deploy to Production**:
   - Frontend: Deploy to Vercel, Netlify, or similar
   - Backend: Supabase handles everything!
4. **Configure Custom Domain**: Point your domain to your deployment
5. **Enable Email Confirmations**: For production, turn on email verification

## Troubleshooting

### "Missing Supabase environment variables" Error

Make sure your `.env` file exists in the `leads-app/` directory and contains valid values.

### Can't Sign Up / No Confirmation Email

- Check that Email authentication is enabled in Supabase
- For development, disable email confirmation requirement
- Check your spam folder

### Lead Lists Not Showing

- Make sure you ran the seed script
- Check that `is_active` is set to `true` for your lead lists
- Verify RLS policies are correctly set up

### TypeScript Errors

- Run `npm install` to ensure all dependencies are installed
- Make sure you're using Node.js 18+
- Try deleting `node_modules` and running `npm install` again

## Support

For issues or questions:
- Check the `/docs/PLAN.md` for detailed architecture
- Review the Supabase logs in your dashboard
- Check browser console for frontend errors

Good luck building! 🚀
