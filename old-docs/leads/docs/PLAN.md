# 🧬 Leads.doi.bio — Implementation Plan

This document outlines the full technical implementation plan for Leads.doi.bio, a marketplace for premium biotech leads with Supabase as the backend.

---

## Technology Stack

### Frontend
- **React 19.1.1** with TypeScript
- **Vite 7.1.7** for build tooling
- **React Router** for navigation
- **TanStack Query** for server state management
- **Tailwind CSS** for styling
- **Stripe Elements** for payment UI

### Backend
- **Supabase** (PostgreSQL + Auth + Storage + Edge Functions)
- **Supabase Auth** for authentication
- **Row Level Security (RLS)** for data access control
- **Supabase Storage** for CSV file storage
- **Edge Functions** for serverless business logic

### External Services
- **Stripe** for payment processing
- **Salesforce API** for CRM integration
- **HubSpot API** for CRM integration
- **Resend** or **SendGrid** for transactional emails

---

## Database Schema

### Tables

#### `profiles`
User profile information extending Supabase Auth.
```sql
- id (uuid, FK to auth.users)
- email (text)
- full_name (text)
- company_name (text)
- role (text)
- created_at (timestamp)
- updated_at (timestamp)
```

#### `lead_lists`
Curated lead list products available for purchase.
```sql
- id (uuid, PK)
- name (text) - e.g., "Oncology Startups (US/EU)"
- description (text)
- category (text) - e.g., "oncology", "drug_discovery", "genomics"
- lead_count (integer)
- price_cents (integer)
- tags (text[]) - searchable tags
- is_active (boolean)
- created_at (timestamp)
- updated_at (timestamp)
- preview_data (jsonb) - sample leads for preview
```

#### `leads`
Individual lead records (the actual contact data).
```sql
- id (uuid, PK)
- lead_list_id (uuid, FK to lead_lists)
- company_name (text)
- contact_name (text)
- email (text)
- title (text)
- role (text)
- location (text)
- funding_stage (text)
- team_size (text)
- domain_tags (text[])
- linkedin_url (text)
- company_url (text)
- verified_at (timestamp)
- enrichment_data (jsonb) - PubMed, patents, funding, etc.
- created_at (timestamp)
```

#### `purchases`
Records of user purchases.
```sql
- id (uuid, PK)
- user_id (uuid, FK to profiles)
- lead_list_id (uuid, FK to lead_lists)
- stripe_payment_intent_id (text)
- amount_cents (integer)
- status (text) - "pending", "completed", "failed", "refunded"
- purchased_at (timestamp)
- csv_file_path (text) - path in Supabase Storage
```

#### `subscriptions`
Subscription plans for monthly lead refreshes.
```sql
- id (uuid, PK)
- user_id (uuid, FK to profiles)
- stripe_subscription_id (text)
- plan_type (text) - "starter", "pro", "growth"
- status (text) - "active", "cancelled", "past_due"
- current_period_start (timestamp)
- current_period_end (timestamp)
- created_at (timestamp)
- cancelled_at (timestamp)
```

#### `crm_integrations`
User CRM connection settings.
```sql
- id (uuid, PK)
- user_id (uuid, FK to profiles)
- provider (text) - "salesforce", "hubspot"
- access_token (text, encrypted)
- refresh_token (text, encrypted)
- instance_url (text)
- is_active (boolean)
- created_at (timestamp)
- updated_at (timestamp)
```

#### `lead_exports`
History of lead exports to CRM.
```sql
- id (uuid, PK)
- user_id (uuid, FK to profiles)
- purchase_id (uuid, FK to purchases)
- crm_integration_id (uuid, FK to crm_integrations)
- export_format (text) - "csv", "salesforce", "hubspot"
- status (text) - "pending", "completed", "failed"
- exported_at (timestamp)
- error_message (text)
```

---

## Authentication & Authorization

### User Roles
- **Customer** - Can browse and purchase lead lists
- **Admin** - Can manage lead lists, view analytics, handle support

### Supabase Auth Setup
1. Enable email/password authentication
2. Enable Google OAuth (optional)
3. Email verification required before purchase
4. Password reset flow via email

### Row Level Security (RLS) Policies

**profiles**
- Users can read their own profile
- Users can update their own profile

**lead_lists**
- Anyone can read active lead lists (public marketplace)
- Only admins can create/update/delete

**leads**
- Only admins can read/write
- Customers get access via Edge Functions after purchase

**purchases**
- Users can read their own purchases
- Users can create purchases (validated via Edge Function)

**crm_integrations**
- Users can read/write their own integrations

---

## API Design (Supabase Edge Functions)

### Public Functions

#### `GET /lead-lists`
List all available lead lists with filtering.
- Query params: `category`, `min_leads`, `max_price`, `tags`
- Returns: Paginated list of lead_lists

#### `GET /lead-lists/:id`
Get detailed information about a specific lead list.
- Returns: Lead list details + preview data (5-10 sample leads)

#### `POST /checkout`
Create Stripe checkout session for purchasing leads.
- Body: `{ lead_list_id, success_url, cancel_url }`
- Returns: `{ checkout_url }`

#### `POST /webhook/stripe`
Handle Stripe webhook events.
- Validates webhook signature
- On `payment_intent.succeeded`: create purchase record, generate CSV
- On `subscription.created`: create subscription record

### Authenticated Functions

#### `GET /my-purchases`
Get user's purchase history.
- Returns: List of purchases with download links

#### `POST /export-to-crm`
Export purchased leads to connected CRM.
- Body: `{ purchase_id, crm_integration_id }`
- Returns: `{ export_id, status }`

#### `GET /download-csv/:purchase_id`
Generate signed URL for CSV download.
- Returns: `{ download_url, expires_at }`

#### `POST /crm-integrations/salesforce/connect`
Initiate Salesforce OAuth flow.
- Returns: `{ authorization_url }`

#### `POST /crm-integrations/salesforce/callback`
Handle Salesforce OAuth callback.
- Body: `{ code }`
- Stores encrypted tokens in crm_integrations

#### `POST /crm-integrations/hubspot/connect`
Initiate HubSpot OAuth flow.
- Returns: `{ authorization_url }`

### Admin Functions

#### `POST /admin/lead-lists`
Create new lead list.
- Body: Lead list data + CSV file upload

#### `POST /admin/leads/bulk-import`
Import leads from CSV into a lead list.
- Body: `{ lead_list_id, csv_data }`

#### `GET /admin/analytics`
Get platform analytics.
- Returns: Sales metrics, popular lists, user stats

---

## Frontend Pages & Components

### Public Pages

#### `/` - Homepage
- Hero section with value proposition
- Featured lead lists
- Pricing table
- Testimonials
- CTA to browse marketplace

#### `/marketplace` - Lead List Marketplace
- Filter sidebar (category, price range, lead count, tags)
- Grid of lead list cards with:
  - Name, description, lead count, price
  - Preview button (shows sample leads)
  - Add to cart button
- Search functionality

#### `/lead-list/:id` - Lead List Detail Page
- Full description
- Preview table (5-10 sample leads)
- Detailed statistics (industries, roles, locations)
- Purchase button
- Related lead lists

#### `/pricing` - Pricing Page
- Pricing tiers (Starter, Pro, Growth, Custom)
- Feature comparison table
- Subscription options

#### `/login` - Login Page
- Email/password form
- Google OAuth button
- Link to signup

#### `/signup` - Signup Page
- Registration form (email, password, company info)
- Terms acceptance
- Email verification flow

### Authenticated Pages

#### `/dashboard` - User Dashboard
- Recent purchases
- Quick actions (download CSV, export to CRM)
- Active subscriptions
- Usage stats

#### `/purchases` - Purchase History
- Table of all purchases with:
  - Lead list name, date, amount
  - Download CSV button
  - Export to CRM button
  - Status indicator

#### `/settings` - User Settings
- Profile information
- Password change
- CRM integrations
  - Connect Salesforce
  - Connect HubSpot
  - View connection status
- Billing & subscriptions

### Admin Pages

#### `/admin/dashboard` - Admin Dashboard
- Sales analytics
- User metrics
- Popular lead lists

#### `/admin/lead-lists` - Manage Lead Lists
- CRUD interface for lead lists
- Bulk import leads from CSV
- Activate/deactivate listings

#### `/admin/users` - User Management
- View all users
- Handle refunds
- Customer support

---

## Implementation Phases

### Phase 1: MVP Core (Weeks 1-3)
**Goal:** Basic marketplace with CSV download

- [ ] Set up Supabase project
- [ ] Create database schema with RLS policies
- [ ] Implement Supabase Auth (email/password)
- [ ] Build public marketplace page
- [ ] Build lead list detail page with preview
- [ ] Implement Stripe checkout flow
- [ ] Create Edge Function for payment webhook
- [ ] Generate and store CSV files in Supabase Storage
- [ ] Build purchase history page with download links
- [ ] Seed database with 5-10 initial lead lists

**Deliverable:** Users can browse, purchase, and download lead lists as CSV

### Phase 2: CRM Integration (Weeks 4-5)
**Goal:** Salesforce and HubSpot direct exports

- [ ] Implement OAuth flow for Salesforce
- [ ] Create Edge Function for Salesforce API integration
- [ ] Build Salesforce export feature
- [ ] Implement OAuth flow for HubSpot
- [ ] Create Edge Function for HubSpot API integration
- [ ] Build HubSpot export feature
- [ ] Add CRM settings page
- [ ] Create export history tracking

**Deliverable:** Users can connect CRM and export leads directly

### Phase 3: Subscriptions (Week 6)
**Goal:** Recurring revenue with monthly lead refreshes

- [ ] Set up Stripe subscriptions
- [ ] Create subscription plans UI
- [ ] Implement subscription webhook handling
- [ ] Build auto-refresh logic for monthly lead updates
- [ ] Add subscription management to settings
- [ ] Create email notifications for renewals

**Deliverable:** Users can subscribe for monthly lead refreshes

### Phase 4: Admin Dashboard (Week 7)
**Goal:** Content management and analytics

- [ ] Build admin authentication/authorization
- [ ] Create lead list management UI
- [ ] Implement bulk CSV import for leads
- [ ] Build analytics dashboard
- [ ] Add user management interface
- [ ] Create refund handling flow

**Deliverable:** Admins can manage content and monitor platform

### Phase 5: Enhanced Features (Weeks 8-10)
**Goal:** Improve UX and add advanced features

- [ ] Implement advanced search and filtering
- [ ] Add lead scoring display
- [ ] Build ICP alignment indicators
- [ ] Create email notification system
- [ ] Add lead list recommendations
- [ ] Implement saved searches/favorites
- [ ] Add customer reviews/ratings
- [ ] Build custom lead list request form

**Deliverable:** Enhanced marketplace experience

### Phase 6: Polish & Launch (Weeks 11-12)
**Goal:** Production-ready platform

- [ ] Performance optimization
- [ ] Security audit
- [ ] Mobile responsive testing
- [ ] SEO optimization
- [ ] Documentation and help center
- [ ] Beta user testing
- [ ] Marketing site content
- [ ] Launch preparation

**Deliverable:** Production launch

---

## Key Technical Decisions

### Why Supabase?
- **Rapid development**: Built-in auth, database, storage, and functions
- **PostgreSQL**: Powerful relational database with JSONB support
- **Row Level Security**: Fine-grained access control at database level
- **Real-time subscriptions**: Future feature for live updates
- **Edge Functions**: Serverless API endpoints close to users
- **Cost-effective**: Generous free tier, scales with usage

### Data Flow: Purchase to Download
1. User selects lead list, clicks purchase
2. Frontend creates Stripe checkout session via Edge Function
3. User completes payment on Stripe
4. Stripe sends webhook to `/webhook/stripe`
5. Edge Function validates webhook signature
6. Creates purchase record in database
7. Queries leads for purchased lead_list_id
8. Generates CSV file
9. Uploads CSV to Supabase Storage (private bucket)
10. Stores file path in purchase record
11. Sends confirmation email to user
12. User can download via signed URL (expires in 7 days)

### Data Flow: CRM Export
1. User connects CRM via OAuth (one-time)
2. Access/refresh tokens stored encrypted in database
3. User selects purchase to export
4. Edge Function retrieves leads from database
5. Maps lead fields to CRM fields
6. Refreshes OAuth token if expired
7. Batches API calls to CRM (Salesforce/HubSpot)
8. Creates records in CRM as new leads/contacts
9. Records export in lead_exports table
10. Sends success/failure notification

### Security Considerations
- **PII Protection**: Leads table not directly accessible via API
- **Encrypted Tokens**: CRM tokens encrypted at rest
- **Signed URLs**: CSV downloads use time-limited signed URLs
- **Webhook Validation**: All Stripe webhooks validated with signature
- **Rate Limiting**: Edge Functions rate-limited per user
- **GDPR Compliance**: User data deletion flow, privacy policy
- **Payment Security**: PCI compliance via Stripe (no card data stored)

---

## Environment Variables

### Supabase
```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY= (server-side only)
```

### Stripe
```
VITE_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY= (server-side only)
STRIPE_WEBHOOK_SECRET= (server-side only)
```

### CRM Integrations
```
SALESFORCE_CLIENT_ID=
SALESFORCE_CLIENT_SECRET=
SALESFORCE_REDIRECT_URI=

HUBSPOT_CLIENT_ID=
HUBSPOT_CLIENT_SECRET=
HUBSPOT_REDIRECT_URI=
```

### Email
```
RESEND_API_KEY= (or SENDGRID_API_KEY)
FROM_EMAIL=hello@doi.bio
```

---

## Next Steps

1. **Set up Supabase project** at supabase.com
2. **Create Stripe account** and get API keys
3. **Run database migrations** to create schema
4. **Configure authentication** providers in Supabase
5. **Start with Phase 1** implementation
6. **Deploy Edge Functions** to Supabase
7. **Test payment flow** in Stripe test mode
8. **Seed initial lead data** for testing
9. **Deploy frontend** to Vercel/Netlify
10. **Go live** with MVP

---

## Success Metrics

### MVP Launch Goals
- 10 curated lead lists available
- 50 beta users signed up
- 10 paying customers
- $1,000 in revenue
- 100% payment success rate

### 3-Month Goals
- 50 curated lead lists
- 500 active users
- 100 paying customers
- $25,000 in revenue
- 20% conversion rate (visitor to purchaser)
- 5 CRM integrations per week

### 6-Month Goals
- 150+ curated lead lists
- 2,000 active users
- 500 paying customers
- 50 subscription customers
- $100,000 in revenue
- Profitability

---

> **Ready to build?** Start with Phase 1 and iterate based on user feedback. Ship early, ship often.
