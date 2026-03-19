# Implementation Checklist

Use this checklist to track your progress setting up and launching Leads.doi.bio.

## Phase 1: MVP Core Setup

### Backend Setup (Supabase)
- [ ] Create Supabase account at https://supabase.com
- [ ] Create new Supabase project
- [ ] Copy project URL and anon key
- [ ] Navigate to SQL Editor in Supabase dashboard
- [ ] Run `/supabase/schema.sql` to create database schema
- [ ] Verify tables created successfully
- [ ] Run `/supabase/seed.sql` to add sample data
- [ ] Verify 5 lead lists were created
- [ ] Create Storage bucket named `lead-csvs` (private)
- [ ] Configure Email authentication provider
- [ ] (Optional for dev) Disable email confirmation requirement

### Stripe Setup
- [ ] Create Stripe account at https://stripe.com
- [ ] Switch to Test Mode in dashboard
- [ ] Navigate to Developers → API Keys
- [ ] Copy Publishable Key (pk_test_...)
- [ ] Copy Secret Key (sk_test_...) - save securely
- [ ] (Later) Set up webhook endpoint for production

### Frontend Setup
- [ ] Clone/download repository
- [ ] Navigate to `leads-react/` directory
- [ ] Run `npm install` to install dependencies
- [ ] Copy `.env.example` to `.env`
- [ ] Add Supabase URL to `.env`
- [ ] Add Supabase Anon Key to `.env`
- [ ] Add Stripe Publishable Key to `.env`
- [ ] Run `npm run build` to verify it compiles
- [ ] Run `npm run dev` to start development server
- [ ] Open http://localhost:5173 in browser

### Testing the MVP
- [ ] Homepage loads correctly
- [ ] Navigate to Marketplace page
- [ ] Verify 5 lead lists are displayed
- [ ] Click on a lead list to view details
- [ ] Verify preview table shows 5 sample leads
- [ ] Click "Sign Up" in navigation
- [ ] Create test account
- [ ] Verify redirect to Dashboard
- [ ] Check Dashboard stats are visible
- [ ] Navigate to Purchases page (should be empty)
- [ ] Navigate to Settings page
- [ ] Log out and log back in
- [ ] Verify authentication persists across page refreshes

## Phase 1: Complete Stripe Integration

### Stripe Checkout Implementation
- [ ] Install Stripe SDK: `npm install @stripe/stripe-js`
- [ ] Create checkout session handler
- [ ] Update `LeadListDetailPage.tsx` purchase button
- [ ] Test checkout flow in test mode
- [ ] Verify redirect after payment
- [ ] Handle checkout cancellation

### Webhook Handler (Supabase Edge Function)
- [ ] Install Supabase CLI
- [ ] Create Edge Function: `supabase functions new stripe-webhook`
- [ ] Implement webhook signature verification
- [ ] Handle `payment_intent.succeeded` event
- [ ] Create purchase record in database
- [ ] Generate CSV from lead data
- [ ] Upload CSV to Storage bucket
- [ ] Update purchase status to 'completed'
- [ ] Send confirmation email (optional)
- [ ] Deploy Edge Function to Supabase
- [ ] Configure webhook URL in Stripe dashboard
- [ ] Test webhook with Stripe CLI
- [ ] Verify purchase appears in Purchases page

### CSV Download Implementation
- [ ] Implement CSV generation function
- [ ] Query leads for purchased lead_list_id
- [ ] Format data as CSV string
- [ ] Upload to Supabase Storage
- [ ] Generate signed URL (60 second expiry)
- [ ] Update download button handler
- [ ] Test CSV download from Purchases page
- [ ] Verify CSV contains correct lead data

## Phase 2: CRM Integration

### Salesforce Integration
- [ ] Create Salesforce Developer account
- [ ] Set up OAuth2 Connected App
- [ ] Implement OAuth flow in frontend
- [ ] Create Edge Function for token exchange
- [ ] Store encrypted tokens in database
- [ ] Implement Salesforce API lead creation
- [ ] Map lead fields to Salesforce schema
- [ ] Test end-to-end export
- [ ] Add error handling and retry logic

### HubSpot Integration
- [ ] Create HubSpot Developer account
- [ ] Set up OAuth2 app
- [ ] Implement OAuth flow in frontend
- [ ] Create Edge Function for token exchange
- [ ] Implement HubSpot API contact creation
- [ ] Map fields to HubSpot schema
- [ ] Test end-to-end export
- [ ] Add error handling

### Settings Page Updates
- [ ] Add CRM connection buttons
- [ ] Show connection status
- [ ] Implement disconnect functionality
- [ ] Add connection instructions/help text

## Phase 3: Subscriptions

### Stripe Subscriptions
- [ ] Define subscription plans in Stripe
- [ ] Create pricing page
- [ ] Implement subscription checkout
- [ ] Handle subscription webhooks
- [ ] Create subscription management UI
- [ ] Implement cancellation flow
- [ ] Add monthly refresh logic
- [ ] Send renewal notifications

## Phase 4: Admin Dashboard

### Content Management
- [ ] Create admin role/permission system
- [ ] Build lead list creation form
- [ ] Implement CSV bulk import
- [ ] Add lead list editing
- [ ] Add activate/deactivate toggle
- [ ] Build user management interface
- [ ] Implement refund handling

### Analytics
- [ ] Track key metrics in database
- [ ] Build analytics dashboard
- [ ] Add charts for revenue
- [ ] Add charts for user growth
- [ ] Track popular lead lists
- [ ] Monitor conversion rates

## Phase 5: Polish & Features

### Enhanced UX
- [ ] Add loading skeletons
- [ ] Implement toast notifications
- [ ] Add error boundaries
- [ ] Improve mobile responsiveness
- [ ] Add search autocomplete
- [ ] Implement favorites/bookmarks
- [ ] Add lead list reviews/ratings

### Performance
- [ ] Implement route-based code splitting
- [ ] Add lazy loading for images
- [ ] Optimize bundle size
- [ ] Add service worker for offline support
- [ ] Implement caching strategy
- [ ] Add CDN for static assets

## Phase 6: Production Launch

### Pre-Launch
- [ ] Enable email verification
- [ ] Switch Stripe to live mode
- [ ] Set up custom domain
- [ ] Configure SSL/HTTPS
- [ ] Set up monitoring (Sentry)
- [ ] Add analytics (PostHog/Mixpanel)
- [ ] Create Terms of Service
- [ ] Create Privacy Policy
- [ ] Create Cookie Policy
- [ ] GDPR compliance review
- [ ] Security audit
- [ ] Performance testing
- [ ] Load testing
- [ ] Cross-browser testing
- [ ] Accessibility audit (WCAG)

### Deployment
- [ ] Deploy frontend to Vercel/Netlify
- [ ] Configure environment variables
- [ ] Set up CI/CD pipeline
- [ ] Configure domain DNS
- [ ] Test production deployment
- [ ] Set up staging environment
- [ ] Configure backup strategy
- [ ] Set up status page (StatusPage.io)

### Marketing & Launch
- [ ] Create landing page copy
- [ ] Design marketing assets
- [ ] Set up email marketing (Mailchimp)
- [ ] Create social media accounts
- [ ] Prepare launch announcement
- [ ] Reach out to beta users
- [ ] Submit to Product Hunt
- [ ] Post on relevant communities
- [ ] Set up customer support (Intercom/Zendesk)

### Post-Launch
- [ ] Monitor error rates
- [ ] Track user feedback
- [ ] Analyze conversion funnel
- [ ] A/B test pricing
- [ ] Optimize checkout flow
- [ ] Add more lead lists
- [ ] Implement feature requests
- [ ] Scale infrastructure as needed

## Ongoing Maintenance

### Weekly
- [ ] Review error logs
- [ ] Check system health
- [ ] Monitor revenue metrics
- [ ] Review user feedback
- [ ] Update lead lists

### Monthly
- [ ] Security updates
- [ ] Dependency updates
- [ ] Performance review
- [ ] Cost optimization
- [ ] User survey
- [ ] Content refresh

### Quarterly
- [ ] Feature roadmap review
- [ ] Competitive analysis
- [ ] UX/UI refresh
- [ ] Database optimization
- [ ] Full security audit

---

**Current Status**: Phase 1 MVP Core Complete ✅

**Next Milestone**: Complete Stripe Integration

**Timeline**: 2-3 weeks to full MVP launch with payments

---

Good luck! 🚀
