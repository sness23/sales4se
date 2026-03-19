# Implementation Plan: Future Startup Features

This document outlines how to implement the features from `README-future-startups.md` in our markdown-first, vault-based CRM architecture.

## Architecture Principles

1. **Markdown as Source of Truth**: All entities remain as `.md` files in `vault/` with YAML frontmatter
2. **Event-Driven**: Every change creates an append-only event in `vault/_logs/`
3. **Real-time Sync**: WebSocket broadcasts keep all apps (quip, slack, sf) in sync
4. **Three-App Model**:
   - **quip-app**: Document editing, properties, entity management
   - **slack-app**: Communications, activity feed, real-time updates
   - **sf-app**: Salesforce integration (future: full business logic UI)

---

## 0. Foundations (Do This First)

### 0.1 Unified Identity & RBAC

**New Vault Structure:**
```
vault/
  users/              # User profiles
    user-jane-doe.md
  roles/              # Role definitions
    owner.md
    sales.md
    cs.md
  _schemas/
    User.schema.json
    Role.schema.json
```

**User Schema:**
```yaml
id: usr_01HXXX
type: User
email: jane@company.com
name: Jane Doe
role: sales
workspace_id: ws_01HXXX
status: active
created_at: 2025-10-16T...
```

**Implementation:**
- Update Supabase auth in all apps to include role/workspace
- Add middleware to `src/api.ts` for auth checks on all endpoints
- Create `vault/users/` and `vault/roles/` folders
- Add RBAC rules to API endpoints (owner sees all, sales sees their owned records)

**Apps:**
- quip-app: User management UI in Settings
- slack-app: Show user roles in profile
- API: `/api/auth/user`, `/api/users`, `/api/roles`

### 0.2 Audit Log (Enhanced)

**Current State:** We have `vault/_logs/events/` - enhance this

**Schema Updates:**
```yaml
# In event logs
event_id: evt_01HXXX
type: update
actor_id: usr_01HXXX     # NEW: who made the change
actor_email: jane@company.com
workspace_id: ws_01HXXX  # NEW: for multi-tenant
entity_type: Account
entity_id: acc_01HXXX
before: {...}            # NEW: snapshot before change
after: {...}             # NEW: snapshot after change
timestamp: 2025-10-16T...
```

**Implementation:**
- Enhance event logging in `src/api.ts` to capture `actor_id`, `before`, `after`
- Add `/api/audit` endpoint to query full audit trail
- Store actor context in request headers from Supabase auth

**Apps:**
- slack-app: Already shows events - enhance to show "who changed what"
- quip-app: Add "History" tab to entity viewer showing all changes

### 0.3 Dedupe/Merge Engine

**New Vault Structure:**
```
vault/
  _duplicates/        # Detected duplicates
    dup-contacts-001.md
  _schemas/
    Duplicate.schema.json
```

**Duplicate Detection Schema:**
```yaml
id: dup_01HXXX
type: Duplicate
entity_type: Contact
candidates:
  - id: con_01HXXX
    match_score: 0.95
    match_keys: [email, name]
  - id: con_01HYYY
    match_score: 0.85
    match_keys: [email]
status: pending  # pending, reviewed, merged
reviewed_by: usr_01HXXX
created_at: 2025-10-16T...
```

**Implementation:**
- Create `/api/dedupe/scan` endpoint that runs fuzzy matching
- Algorithm:
  1. Exact match: email domain + normalized name
  2. Fuzzy: Levenshtein distance on name + email similarity
- `/api/dedupe/merge` endpoint that:
  1. Combines frontmatter (keeping non-null values)
  2. Merges markdown content
  3. Updates all references (links in other files)
  4. Archives duplicate file to `vault/_archived/`

**Apps:**
- quip-app: Add "Duplicates" section in sidebar
- quip-app: Merge preview UI showing side-by-side comparison
- API: `/api/dedupe/scan`, `/api/dedupe/{id}/merge`

### 0.4 Consent & Email Health

**Schema Updates to Contact:**
```yaml
# In vault/contacts/*.md frontmatter
id: con_01HXXX
consent_status: opted_in  # opted_in, opted_out, unknown
consent_source: form_signup  # form_signup, import, manual
consent_date: 2025-10-16T...
lawful_basis: legitimate_interest  # contract, consent, legitimate_interest
email_status: valid  # valid, bounced, complained, suppressed
```

**New Vault Structure:**
```
vault/
  _email_health/
    domain-health.json  # SPF/DKIM/DMARC status per domain
    suppression-list.json
```

**Implementation:**
- Add consent fields to Contact schema
- Create `/api/email/health/check` that validates SPF/DKIM/DMARC
- Create `/api/email/consent` endpoints for managing consent
- Email send checks consent before allowing send

**Apps:**
- quip-app: Consent status in Contact properties
- quip-app: Email health dashboard in Settings
- API: `/api/email/health`, `/api/contacts/{id}/consent`

---

## 1. GTM Core (The Daily Driver)

### 1.1 Leads → Accounts/Contacts → Opps Pipeline

**Current State:** We have these entities - enhance UX

**New Views:**
- Kanban board for Opportunities (by stage)
- List view with filters
- Single entity 360 view

**Implementation:**
- Add `stage` picklist to Opportunity (Prospecting, Qualification, Proposal, Negotiation, Closed Won, Closed Lost)
- Create `/api/opportunities/pipeline` that returns grouped by stage
- Create `/api/leads/convert` that:
  1. Creates Contact from Lead
  2. Links to Account (existing or new)
  3. Optionally creates Opportunity
  4. Updates Lead status to "converted"

**Apps:**
- quip-app: Add "Pipeline" view (Kanban + List toggle)
- quip-app: Lead conversion wizard
- slack-app: Pipeline stage changes show in activity feed

### 1.2 Tasks/Inbox

**Current State:** We have `vault/tasks/`

**Enhancement - Unified Inbox:**
```yaml
# Task schema addition
id: tsk_01HXXX
type: Task
source: manual  # manual, email_reply, slack_ping, sequence
related_email_thread_id: eml_01HXXX
due_date: 2025-10-20
owner_id: usr_01HXXX
status: todo  # todo, in_progress, done
priority: high  # high, medium, low
```

**Implementation:**
- Create `/api/inbox` that aggregates:
  1. Overdue tasks
  2. Email replies needing follow-up
  3. Slack mentions (@user)
  4. Upcoming meetings (from calendar sync)
- Sort by priority/due date

**Apps:**
- slack-app: Add "Inbox" channel showing unified task queue
- quip-app: Inbox dashboard as home screen

### 1.3 Email/Calendar Sync (Gmail)

**New Vault Structure:**
```
vault/
  emails/
    eml-thread-xyz.md
  meetings/
    mtg-calendar-abc.md
  _schemas/
    Email.schema.json
    Meeting.schema.json
```

**Email Schema:**
```yaml
id: eml_01HXXX
type: Email
thread_id: thread_xyz
subject: "Re: Demo request"
from: jane@customer.com
to: [sales@company.com]
account_id: acc_01HXXX
contact_id: con_01HXXX
opportunity_id: opp_01HXXX  # optional
timestamp: 2025-10-16T...
direction: inbound  # inbound, outbound
```

**Implementation:**
- Gmail API integration: OAuth flow in quip-app Settings
- Background worker syncs emails every 5 minutes
- Email parser:
  1. Extract participants → match to Contacts
  2. Find Account by domain
  3. Link to Opportunity if subject contains opp name
- Store full email body as markdown content
- Simple templates in `vault/_templates/emails/`

**Apps:**
- quip-app: Gmail connect in Settings
- quip-app: Email list view per Account/Contact/Opp
- API: `/api/email/sync`, `/api/email/send-template`

### 1.4 Sequences (Cadences)

**New Vault Structure:**
```
vault/
  sequences/
    demo-outreach.md
  sequence_enrollments/
    enr-john-doe-demo.md
  _schemas/
    Sequence.schema.json
    SequenceEnrollment.schema.json
```

**Sequence Schema:**
```yaml
id: seq_01HXXX
type: Sequence
name: Demo Outreach
steps:
  - day: 1
    action: email
    template_id: tpl_01HXXX
    subject: "Quick question about {{company_name}}"
  - day: 3
    action: task
    description: "LinkedIn connection request"
  - day: 5
    action: email
    template_id: tpl_01HYYY
auto_pause_on_reply: true
status: active
```

**Enrollment Schema:**
```yaml
id: enr_01HXXX
type: SequenceEnrollment
sequence_id: seq_01HXXX
contact_id: con_01HXXX
owner_id: usr_01HXXX
current_step: 2
status: active  # active, paused, completed
enrolled_at: 2025-10-16T...
next_action_at: 2025-10-19T...
```

**Implementation:**
- Daily cron job checks `next_action_at`
- Execute step: send email or create task
- Auto-pause if email reply detected (check thread_id)
- `/api/sequences/enroll` to add contact

**Apps:**
- quip-app: Sequence builder UI
- quip-app: Enrollment management (enroll, pause, resume)
- slack-app: Sequence notifications

### 1.5 Meeting Links (Scheduler)

**New Vault Structure:**
```
vault/
  meeting_links/
    sales-demo.md
  _schemas/
    MeetingLink.schema.json
```

**Meeting Link Schema:**
```yaml
id: lnk_01HXXX
type: MeetingLink
name: Sales Demo
slug: sales-demo
duration_minutes: 30
buffer_minutes: 15
availability:
  - day: monday
    start: "09:00"
    end: "17:00"
  - day: tuesday
    start: "09:00"
    end: "17:00"
owners:  # round-robin
  - usr_01HXXX
  - usr_01HYYY
calendar_id: cal_primary
```

**Implementation:**
- Public booking page: `https://yourcrm.com/meet/sales-demo`
- Check owner calendars via Google Calendar API
- Find available slots considering buffer
- Round-robin assignment
- Create calendar event + send confirmations
- Store booked meeting in `vault/meetings/`

**Apps:**
- quip-app: Meeting link builder
- Public page: Standalone booking widget

---

## 2. Marketing "Just Enough"

### 2.1 Forms & Landing Pages

**New Vault Structure:**
```
vault/
  forms/
    demo-request.md
  landing_pages/
    product-launch.md
  _schemas/
    Form.schema.json
    LandingPage.schema.json
```

**Form Schema:**
```yaml
id: frm_01HXXX
type: Form
name: Demo Request
fields:
  - name: email
    type: email
    required: true
  - name: company
    type: text
    required: true
  - name: message
    type: textarea
utm_tracking: true
create_lead: true
assign_to: usr_01HXXX  # or round_robin
```

**Implementation:**
- Form embed code: `<script src="/embed/form/demo-request"></script>`
- Form submission → creates Lead with UTM params
- Hosted landing page with form + hero + CTA
- Template variables for personalization

**Apps:**
- quip-app: Form builder (drag-drop fields)
- quip-app: Landing page editor (basic blocks)
- Public: Form embed + hosted pages

### 2.2 Newsletter & Drip

**New Vault Structure:**
```
vault/
  campaigns/  # Already exists - enhance
    newsletter-oct.md
  drip_campaigns/
    onboarding-series.md
  _schemas/
    Campaign.schema.json (enhance)
    DripCampaign.schema.json
```

**Campaign Schema Updates:**
```yaml
id: cmp_01HXXX
type: Campaign
campaign_type: newsletter  # newsletter, drip
name: October Newsletter
subject: "Product updates this month"
from_name: Company Team
from_email: news@company.com
segment_id: seg_01HXXX
scheduled_at: 2025-10-20T10:00:00Z
status: scheduled  # draft, scheduled, sending, sent
throttle_per_hour: 1000
```

**Drip Campaign:**
```yaml
id: drp_01HXXX
type: DripCampaign
name: Onboarding Series
emails:
  - day: 0
    subject: "Welcome to {{product_name}}"
    template_id: tpl_01HXXX
  - day: 3
    subject: "Getting started tips"
    template_id: tpl_01HYYY
  - day: 7
    subject: "Success stories"
    template_id: tpl_01HZZZ
```

**Implementation:**
- Segment engine: `/api/segments` with dynamic filters
- Email queue with throttling (respect send caps)
- Track opens/clicks → store in contact activity
- Unsubscribe link auto-updates consent

**Apps:**
- quip-app: Campaign composer + segment builder
- API: Background worker for sending

### 2.3 Attribution v1

**Schema Updates to Lead/Opportunity:**
```yaml
# In Lead
id: led_01HXXX
utm_source: google
utm_medium: cpc
utm_campaign: demo-oct
utm_term: crm software
utm_content: ad-variant-a
first_touch_campaign: cmp_01HXXX
first_touch_date: 2025-10-15T...
last_touch_campaign: cmp_01HYYY
last_touch_date: 2025-10-16T...

# In Opportunity
id: opp_01HXXX
source_touch_id: tch_01HXXX  # Link to campaign_touch
attribution_type: last_non_direct
```

**New Table/Files:**
```
vault/
  campaign_touches/
    tch-lead-123.md
```

**Implementation:**
- Form submissions capture UTM params
- Store as campaign_touch linked to Lead
- On Lead → Contact conversion, copy first_touch to Contact
- On Opportunity creation, link to attribution touch
- `/api/attribution/report` shows campaign ROI

**Apps:**
- quip-app: Attribution report in Analytics
- slack-app: Show source when Opp is created

### 2.4 List Management

**New Vault Structure:**
```
vault/
  segments/
    trial-users.md
  suppression_lists/
    bounced.md
    unsubscribed.md
```

**Segment Schema:**
```yaml
id: seg_01HXXX
type: Segment
name: Trial Users
entity_type: Contact
filters:
  - field: account.plan
    operator: equals
    value: trial
  - field: created_at
    operator: after
    value: 2025-10-01
dynamic: true  # Re-evaluate on each use
```

**Implementation:**
- Dynamic segments: query-time evaluation
- Static segments: snapshot of contacts
- Suppression lists: auto-exclude from all sends
- `/api/segments/{id}/contacts` returns matching IDs

**Apps:**
- quip-app: Segment builder with filter UI

### 2.5 Deliverability Guardrails

**Config in:**
```
vault/
  settings/
    email-config.yaml
```

```yaml
deliverability:
  daily_send_cap: 5000
  warmup_mode: true
  warmup_schedule:
    - day: 1-7
      max_per_day: 50
    - day: 8-14
      max_per_day: 200
    - day: 15-21
      max_per_day: 500
  bounce_threshold: 0.05  # 5%
  complaint_threshold: 0.001  # 0.1%
```

**Implementation:**
- Track sends/bounces/complaints per day
- Auto-pause sending if thresholds exceeded
- Warmup schedule enforces gradual ramp
- Alert admin via Slack when limits hit

---

## 3. Product-Led Growth (Tiny but Mighty)

### 3.1 Event SDK

**New Vault Structure:**
```
vault/
  product_events/
    evt-account-123.md
  _schemas/
    ProductEvent.schema.json
```

**Event Schema:**
```yaml
id: pev_01HXXX
type: ProductEvent
account_id: acc_01HXXX
user_id: usr_01HXXX
event: feature_used
properties:
  feature_name: dashboard
  duration_seconds: 45
timestamp: 2025-10-16T14:30:00Z
```

**JavaScript SDK:**
```javascript
// Client-side tracking
window.crm.track('feature_used', {
  feature_name: 'dashboard',
  duration_seconds: 45
});
```

**Implementation:**
- `/api/events/track` endpoint receives events
- Store in `vault/product_events/` grouped by account
- Index events for fast querying
- Real-time stream to analytics

**Apps:**
- Public: JavaScript SDK snippet
- quip-app: Event stream viewer per Account

### 3.2 PQL Scoring

**New Vault Structure:**
```
vault/
  pql_rules/
    trial-activation.md
  _schemas/
    PQLRule.schema.json
```

**PQL Rule Schema:**
```yaml
id: pql_01HXXX
type: PQLRule
name: Trial Activation
conditions:
  - type: account_field
    field: plan
    operator: equals
    value: trial
  - type: event
    event: feature_used
    count: ">= 3"
    within_days: 7
  - type: event
    event: user_login
    count: ">= 3"
    within_days: 7
score: 85
action: create_opportunity
notify: [usr_sales_owner]
```

**Implementation:**
- Daily cron evaluates all rules
- Query product events + account fields
- When threshold crossed:
  1. Update account.pql_score
  2. Create Opportunity if action = create_opportunity
  3. Send Slack notification to owner
- `/api/pql/score/{account_id}` shows breakdown

**Apps:**
- quip-app: PQL rule builder
- slack-app: PQL alerts in dedicated channel

### 3.3 In-App Nudges

**New Vault Structure:**
```
vault/
  nudges/
    feature-announcement.md
  _schemas/
    Nudge.schema.json
```

**Nudge Schema:**
```yaml
id: ndg_01HXXX
type: Nudge
name: Feature Announcement
style: banner  # banner, checklist
message: "Check out our new dashboard!"
cta_text: "Learn More"
cta_link: "/help/dashboard"
trigger:
  segment_id: seg_trial
  event: user_login
  show_after_days: 3
dismissible: true
```

**Implementation:**
- `/api/nudges/active` returns nudges for current user
- Client-side SDK renders banner/checklist
- Track dismissals in user preferences
- Checklist items stored per user

**Apps:**
- quip-app: Nudge builder
- Public: SDK shows nudges in product

---

## 4. Revenue & Billing

### 4.1 Stripe Integration

**New Vault Structure:**
```
vault/
  subscriptions/
    sub-stripe-xyz.md
  invoices/
    inv-stripe-abc.md
  _schemas/
    Subscription.schema.json
    Invoice.schema.json
```

**Subscription Schema:**
```yaml
id: sub_01HXXX
type: Subscription
account_id: acc_01HXXX
provider: stripe
external_id: sub_1ABC123
status: active  # active, canceled, past_due
plan: pro
mrr: 99.00
billing_period: monthly
period_start: 2025-10-01
period_end: 2025-11-01
created_at: 2025-10-01T...
```

**Implementation:**
- Webhook endpoint: `/api/webhooks/stripe`
- Handle events:
  - `customer.subscription.created` → create Subscription
  - `customer.subscription.updated` → update Subscription
  - `invoice.paid` → create Invoice + update MRR
  - `customer.subscription.deleted` → cancel Subscription
- Link Stripe customer to Account via metadata
- Update Account.arr = sum(subscriptions.mrr * 12)

**Apps:**
- quip-app: Subscription list per Account
- slack-app: Subscription changes in activity feed

### 4.2 Quotes/Invoices Lite

**New Vault Structure:**
```
vault/
  price_book/
    product-pro-plan.md
  quotes/  # Already exists - enhance
    quo-abc.md
  _schemas/
    Product.schema.json (enhance)
    Quote.schema.json (enhance)
```

**Quote Schema Enhancement:**
```yaml
id: quo_01HXXX
type: Quote
opportunity_id: opp_01HXXX
account_id: acc_01HXXX
line_items:
  - product_id: prd_01HXXX
    quantity: 1
    unit_price: 99.00
    total: 99.00
total_amount: 99.00
status: draft  # draft, sent, accepted, declined
sent_at: 2025-10-16T...
accepted_at: 2025-10-18T...
stripe_invoice_id: inv_stripe_xyz
```

**Implementation:**
- `/api/quotes/{id}/send` emails quote PDF
- `/api/quotes/{id}/accept` creates Stripe invoice
- When Stripe invoice paid, update Quote status
- Auto-link Invoice to Quote via metadata

**Apps:**
- quip-app: Quote builder with product picker
- quip-app: Quote PDF generator

### 4.3 ARR/MRR & Renewals

**Schema Updates to Account:**
```yaml
# In Account
id: acc_01HXXX
mrr: 99.00
arr: 1188.00
renewal_date: 2026-01-01
churn_risk: low  # low, medium, high
```

**Renewal Automation:**
- Daily cron: `SELECT * FROM accounts WHERE renewal_date = DATE_ADD(NOW(), INTERVAL 90 DAY)`
- For each account:
  1. Create Renewal Opportunity
  2. Link to current Subscription
  3. Assign to CS owner
  4. Create CS checklist (Success Plan)
  5. Slack notify CS team

**Churn Capture:**
- On subscription cancel:
  1. Prompt for churn reason (API or manual)
  2. Store in Account.churn_reason
  3. Update Opportunity to Closed Lost with reason

**Apps:**
- slack-app: Renewal alerts
- quip-app: Renewals dashboard

---

## 5. Customer Success & Support

### 5.1 Success Plans / Mutual Action Plans

**New Vault Structure:**
```
vault/
  success_plans/
    plan-account-abc.md
  _schemas/
    SuccessPlan.schema.json
```

**Success Plan Schema:**
```yaml
id: spl_01HXXX
type: SuccessPlan
account_id: acc_01HXXX
opportunity_id: opp_01HXXX  # Post-win opp
owner_id: usr_01HXXX
checklist:
  - task: Kickoff call
    due_date: 2025-10-20
    status: completed
  - task: Data import
    due_date: 2025-10-25
    status: in_progress
  - task: Team training
    due_date: 2025-11-01
    status: pending
status: active
created_at: 2025-10-16T...
```

**Implementation:**
- Auto-create on Opp close (won)
- Template per product/plan
- `/api/success-plans/{id}/task/{task_id}` to update
- Slack reminders for overdue tasks

**Apps:**
- quip-app: Success Plan viewer/editor
- slack-app: Task reminders

### 5.2 NPS/CSAT

**New Vault Structure:**
```
vault/
  surveys/
    nps-q4-2025.md
  survey_responses/
    res-contact-abc.md
  _schemas/
    Survey.schema.json
    SurveyResponse.schema.json
```

**Survey Schema:**
```yaml
id: srv_01HXXX
type: Survey
survey_type: nps  # nps, csat
question: "How likely are you to recommend us?"
segment_id: seg_customers
delivery: email  # email, in_app
scheduled_at: 2025-11-01T...
```

**Response Schema:**
```yaml
id: srs_01HXXX
type: SurveyResponse
survey_id: srv_01HXXX
contact_id: con_01HXXX
account_id: acc_01HXXX
score: 9  # NPS: 0-10, CSAT: 1-5
verbatim: "Great product!"
timestamp: 2025-11-02T...
```

**Implementation:**
- Email survey: link to hosted page with single question
- In-app: modal with same question
- Store response → calculate Account NPS (avg last 90 days)
- Trending chart in Account 360

**Apps:**
- quip-app: Survey builder + results dashboard
- Public: Survey response page

### 5.3 Tickets (Simple)

**New Vault Structure:**
```
vault/
  cases/  # Already exists - enhance
    case-abc.md
  _schemas/
    Case.schema.json (enhance)
```

**Case Schema Enhancement:**
```yaml
id: cas_01HXXX
type: Case
subject: "Cannot log in"
description: "..."
account_id: acc_01HXXX
contact_id: con_01HXXX
subscription_id: sub_01HXXX
status: new  # new, in_progress, waiting, resolved, closed
priority: high
sla_due: 2025-10-17T10:00:00Z
assignee_id: usr_01HXXX
source: email  # email, web, slack
thread_id: eml_thread_xyz  # Link to email thread
```

**Implementation:**
- Inbound email → `/api/cases/email` creates Case
- Parse email: subject → case subject, from → contact
- SLA calculation: priority = high → 4 hours
- Auto-assign round-robin or by account owner
- Email replies update Case timeline

**Apps:**
- quip-app: Case list + detail view
- slack-app: Case notifications

### 5.4 Health Score v1

**Schema Update to Account:**
```yaml
# In Account
health_score: 78  # 0-100
health_components:
  product_usage: 85
  support_load: 60
  billing_status: 95
health_trend: improving  # improving, stable, declining
```

**Health Calculation:**
```javascript
health_score =
  (product_usage * 0.4) +
  (support_load * 0.3) +
  (billing_status * 0.3)

product_usage = avg(daily_active_users / total_seats) * 100
support_load = 100 - (open_cases / 10) * 100  // inverse
billing_status = is_current ? 100 : (is_past_due ? 50 : 0)
```

**Implementation:**
- Daily cron calculates health score
- Store in Account frontmatter
- Trend = compare to 30 days ago
- Alert if score drops below 60

**Apps:**
- quip-app: Health score widget in Account 360
- slack-app: Low health alerts

---

## 6. Analytics (What Tiny Teams Watch)

### 6.1 Dashboards

**Implementation - Three Dashboards:**

**Founder Dashboard:**
- API: `/api/analytics/founder`
- Metrics:
  - ARR/MRR (current + trend)
  - Pipeline value by stage
  - New trials this week
  - PQL count
  - Churn rate
- Data sources: Aggregates from Accounts, Opportunities, Events

**AE Dashboard:**
- API: `/api/analytics/ae/{user_id}`
- Metrics:
  - My pipeline by stage
  - Win rate (closed won / total closed)
  - Avg deal velocity (days to close)
  - Quota attainment
- Filters: owner_id = current user

**CS Dashboard:**
- API: `/api/analytics/cs`
- Metrics:
  - Upcoming renewals (next 90 days)
  - Accounts by health score
  - Average NPS
  - Open cases by priority
- Data sources: Accounts, Subscriptions, Surveys, Cases

**Apps:**
- quip-app: Dashboard picker in nav (Founder / AE / CS)
- Charts: Recharts library with real-time data

### 6.2 Cohorts

**Implementation:**
- `/api/analytics/cohorts?cohort_by=signup_month`
- Group accounts by signup month
- Metrics per cohort:
  - % converted to paid (30/60/90 days)
  - Retention at 90 days
  - Average LTV
- Return matrix: rows = cohorts, cols = time periods

**Apps:**
- quip-app: Cohort table + heatmap visualization

### 6.3 Funnel

**Implementation:**
- `/api/analytics/funnel`
- Stages:
  1. Visitor (website pageview event)
  2. Lead (form submit)
  3. PQL (score threshold)
  4. Meeting (calendar event booked)
  5. Opportunity (created)
  6. Win (closed won)
- Calculate conversion rates between stages
- Time to convert per stage

**Apps:**
- quip-app: Funnel visualization with drop-off rates

---

## 7. Integrations That Matter

### 7.1 Gmail & Google Calendar

*Already covered in 1.3 Email/Calendar Sync*

### 7.2 Stripe

*Already covered in 4.1 Stripe Integration*

### 7.3 PostHog / Event SDK

*Already covered in 3.1 Event SDK*

### 7.4 Slack

**Current State:** slack-app exists - enhance

**Enhancements:**
- Two-way sync: Slack messages → CRM notes
- Slash commands:
  - `/crm account acme` - Show account summary
  - `/crm create lead email@company.com` - Quick lead capture
- Notifications:
  - High-value opp created
  - PQL crossed threshold
  - Renewal coming due
  - Health score dropped

**Implementation:**
- Slack bot with slash command handler
- Webhook from CRM → Slack channel
- Store Slack thread_id in Activity for linking

### 7.5 Docs/E-sign

**Phase 1: File Upload + Link-out**
- Add `attachments` to Opportunity/Quote
- Upload to `vault/_attachments/`
- Link to DocuSign/PandaDoc for signing

**Phase 2: Native E-sign (Future)**
- Implement simple signature capture
- PDF generation with signature field
- Email for signing → webhook on complete

**Apps:**
- quip-app: File upload in Opportunity/Quote
- quip-app: E-sign status tracking

### 7.6 Webhooks + REST API

**Outbound Webhooks:**
```
vault/
  webhooks/
    webhook-to-zapier.md
```

**Webhook Schema:**
```yaml
id: whk_01HXXX
type: Webhook
name: Send to Zapier
url: https://hooks.zapier.com/...
events: [lead.created, opportunity.won]
secret: whsec_xxx
status: active
```

**Implementation:**
- On entity change, check webhook subscriptions
- POST event payload to webhook URL
- Sign with HMAC secret
- Retry on failure (exponential backoff)
- Store logs in `vault/_logs/webhooks/`

**Inbound API:**
- POST `/api/leads` - Create lead from external form
- POST `/api/contacts` - Sync contact from external system
- GET `/api/opportunities` - Query pipeline
- All endpoints require API key authentication

**Apps:**
- quip-app: Webhook management UI
- API: Webhook delivery logs

---

## 8. Skinny Stack: Schema & Screens

### Core Tables (Vault Mapping)

Our vault already has most of these - here's the mapping:

1. **accounts** ✅ → `vault/accounts/*.md`
2. **contacts** ✅ → `vault/contacts/*.md`
3. **leads** ✅ → `vault/leads/*.md`
4. **opportunities** ✅ → `vault/opportunities/*.md`
5. **activities** ✅ → `vault/activities/*.md`
6. **events** ✅ → `vault/events/*.md`
7. **subscriptions** 🆕 → `vault/subscriptions/*.md`
8. **campaign_touches** 🆕 → `vault/campaign_touches/*.md`

### Must-Have Screens

#### 1. Account 360 (quip-app)
**Components:**
- Header: Name, health score, MRR/ARR, owner
- Tabs:
  - Overview: Key metrics + recent activity
  - Timeline: All activities, emails, events, NPS responses
  - Opportunities: Open + closed opps
  - Subscription: Billing info, invoices
  - Team: Contacts list
  - Success Plan: Checklist (if post-sale)

**Implementation:**
- `/api/accounts/{id}/360` aggregates all data
- Real-time updates via WebSocket
- Inline editing of properties

#### 2. Pipeline (quip-app)
**Components:**
- Toggle: Kanban / List view
- Kanban: Columns = stages, cards = opps
- List: Table with filters (owner, stage, amount, close_date)
- Drag-drop to change stage

**Implementation:**
- `/api/opportunities/pipeline` grouped by stage
- PATCH `/api/opportunities/{id}` on drag

#### 3. Leads (quip-app)
**Components:**
- Inbox view: New leads + activity
- Filters: Source, score, status
- Actions: Convert, assign, merge
- Convert wizard: Create contact → link account → create opp

**Implementation:**
- `/api/leads` with filters
- `/api/leads/{id}/convert` multi-step flow

#### 4. Sequences (quip-app)
**Components:**
- Sequence list
- Builder: Add steps (email/task/delay)
- Performance: Sent, opened, replied, opted out
- Enrollments: Who's in sequence + current step

**Implementation:**
- Drag-drop step builder
- `/api/sequences/{id}/performance` metrics

#### 5. Campaigns (quip-app)
**Components:**
- Campaign list
- Composer: Subject, body (WYSIWYG), segment
- Scheduler: Date/time + throttle settings
- Results: Sent, opened, clicked, unsubscribed

**Implementation:**
- Rich text editor for email body
- `/api/campaigns/{id}/send` triggers send job

#### 6. Billing (quip-app)
**Components:**
- Subscriptions table: Account, plan, MRR, renewal date
- Invoice list: Date, amount, status
- Renewals: Upcoming in next 90 days
- Metrics: Total ARR, churn rate, expansion

**Implementation:**
- `/api/subscriptions` aggregated view
- `/api/invoices` with filters

### Three Automations (Background Workers)

#### 1. Lead Routing
**Trigger:** New lead created
**Logic:**
```javascript
// Round-robin by default
const owners = await getActiveOwners('sales')
const nextOwner = owners[leadCount % owners.length]

// Or rules-based
if (lead.company_size > 500) {
  owner = 'enterprise_ae'
} else if (lead.industry === 'healthcare') {
  owner = 'vertical_specialist'
}

// Assign & create task
await updateLead(lead.id, { owner_id: nextOwner })
await createTask({
  type: 'call',
  description: 'Qualify new lead',
  due_date: tomorrow(),
  owner_id: nextOwner
})
```

**Implementation:**
- File watcher on `vault/leads/` triggers on create
- Run assignment logic
- Update lead file + create task file
- Slack notify owner

#### 2. PQL Surfacing
**Trigger:** Daily cron (3am)
**Logic:**
```javascript
// Evaluate all PQL rules
for (const rule of pqlRules) {
  const accounts = await evaluateRule(rule)

  for (const account of accounts) {
    if (account.pql_score < rule.threshold) continue

    // Create opportunity
    await createOpportunity({
      account_id: account.id,
      name: `${account.name} - PQL`,
      stage: 'Qualification',
      amount: rule.expected_value,
      source: 'PQL'
    })

    // Notify owner
    await slackNotify(account.owner_id,
      `🎯 ${account.name} crossed PQL threshold!`)
  }
}
```

**Implementation:**
- Cron job in `src/api.ts`
- Query product events + account fields
- Create opportunity file
- Broadcast via WebSocket

#### 3. Renewal Sweep
**Trigger:** Daily cron (6am)
**Logic:**
```javascript
// Find subscriptions renewing in 90 days
const renewals = await db.query(`
  SELECT * FROM subscriptions
  WHERE period_end = DATE_ADD(NOW(), INTERVAL 90 DAY)
`)

for (const sub of renewals) {
  // Create renewal opportunity
  await createOpportunity({
    account_id: sub.account_id,
    name: `${sub.account.name} - Renewal`,
    stage: 'Renewal',
    amount: sub.mrr * 12,
    close_date: sub.period_end,
    source: 'Renewal'
  })

  // Create CS checklist
  await createSuccessPlan({
    account_id: sub.account_id,
    template: 'renewal_checklist'
  })

  // Notify CS owner
  await slackNotify('#renewals',
    `📅 Renewal opp created for ${sub.account.name}`)
}
```

**Implementation:**
- Cron job queries subscription files
- Create opp + success plan files
- Slack notification to #renewals channel

---

## Opinionated Choices

### What We Won't Build (Initially)

1. **No CPQ:** 3 standard plans + add-ons only
2. **No custom objects:** Fixed schema, extensible via webhooks
3. **No attribution chooser:** First + Last touch only
4. **No data warehouse:** Postgres + nightly CSV export

### What We Keep Simple

1. **Email editor:** Markdown + basic variables, no drag-drop
2. **Reporting:** Pre-built dashboards, no custom report builder
3. **Automation:** 3 automations above, no visual workflow builder
4. **API:** REST only, no GraphQL

---

## Implementation Roadmap

### Phase 1: Foundations (Weeks 1-2)
- [ ] RBAC: Users, roles, workspace
- [ ] Enhanced audit log with actor tracking
- [ ] Dedupe engine + merge UI
- [ ] Email consent + health checks
- [ ] Gmail/Calendar OAuth + sync

### Phase 2: GTM Core (Weeks 3-4)
- [ ] Pipeline Kanban view
- [ ] Lead conversion flow
- [ ] Unified inbox (tasks + emails)
- [ ] Email templates + sending
- [ ] Sequence builder + enrollment
- [ ] Meeting scheduler

### Phase 3: Marketing (Weeks 5-6)
- [ ] Form builder + embed code
- [ ] Landing page templates
- [ ] Newsletter composer + sending
- [ ] Drip campaign builder
- [ ] UTM tracking + attribution
- [ ] Segment builder
- [ ] Deliverability monitoring

### Phase 4: PLG (Week 7)
- [ ] Event tracking SDK
- [ ] PQL rules engine
- [ ] In-app nudge system

### Phase 5: Revenue (Week 8)
- [ ] Stripe webhook handlers
- [ ] Subscription management
- [ ] Quote → Invoice flow
- [ ] Renewal automation
- [ ] ARR/MRR dashboards

### Phase 6: CS & Support (Week 9)
- [ ] Success plan templates
- [ ] NPS/CSAT surveys
- [ ] Ticket system (email → case)
- [ ] Health score calculation

### Phase 7: Analytics (Week 10)
- [ ] Founder/AE/CS dashboards
- [ ] Cohort analysis
- [ ] Funnel reporting

### Phase 8: Integrations (Week 11)
- [ ] Slack bot + slash commands
- [ ] Outbound webhooks
- [ ] Public REST API
- [ ] API documentation

### Phase 9: Polish (Week 12)
- [ ] Mobile responsive UI
- [ ] Keyboard shortcuts
- [ ] Onboarding tour
- [ ] Help docs

---

## Technical Implementation Notes

### Database Strategy
- Keep markdown as source of truth
- Add SQLite indexes for fast queries:
  - Events table for product usage
  - Metrics table for pre-calculated aggregates
  - Cache table for dashboard data
- Nightly sync: Markdown → SQLite for analytics

### File Organization
```
vault/
  accounts/
  contacts/
  leads/
  opportunities/
  activities/
  tasks/
  campaigns/
  sequences/
  subscriptions/
  invoices/
  cases/
  success_plans/
  surveys/
  product_events/
  users/
  roles/
  segments/
  webhooks/
  _schemas/
  _logs/
  _templates/
  _attachments/
  _archived/
```

### API Endpoints (New)
```
# Auth & Users
POST   /api/auth/login
GET    /api/users
POST   /api/users
GET    /api/roles

# Dedupe
GET    /api/dedupe/scan
POST   /api/dedupe/{id}/merge

# Email & Calendar
POST   /api/email/sync
POST   /api/email/send
GET    /api/calendar/events
POST   /api/calendar/book

# Sequences
GET    /api/sequences
POST   /api/sequences
POST   /api/sequences/{id}/enroll

# Campaigns
GET    /api/campaigns
POST   /api/campaigns
POST   /api/campaigns/{id}/send

# Segments
GET    /api/segments
POST   /api/segments
GET    /api/segments/{id}/contacts

# PLG
POST   /api/events/track
GET    /api/pql/rules
POST   /api/pql/rules
GET    /api/nudges/active

# Billing
POST   /api/webhooks/stripe
GET    /api/subscriptions
GET    /api/invoices

# CS
GET    /api/success-plans
POST   /api/success-plans
GET    /api/surveys
POST   /api/surveys/{id}/respond
GET    /api/cases
POST   /api/cases

# Analytics
GET    /api/analytics/founder
GET    /api/analytics/ae/{user_id}
GET    /api/analytics/cs
GET    /api/analytics/cohorts
GET    /api/analytics/funnel

# Webhooks
GET    /api/webhooks
POST   /api/webhooks
GET    /api/webhooks/{id}/logs
```

### Background Jobs (Cron)
```javascript
// src/jobs/index.ts
cron.schedule('0 3 * * *', async () => {
  await runPQLScoring()
  await runHealthScoreUpdate()
})

cron.schedule('0 6 * * *', async () => {
  await runRenewalSweep()
})

cron.schedule('*/5 * * * *', async () => {
  await syncGmailEmails()
  await processSequenceSteps()
})

cron.schedule('0 * * * *', async () => {
  await processCampaignQueue()
})
```

---

## Success Metrics

Track these to validate we're building the right thing:

### Product Metrics
- Time to first value: Lead created → Opp created (target: < 1 day)
- Pipeline visibility: % of deals with activities logged (target: > 80%)
- Email engagement: Open rate on sequences (target: > 25%)
- PQL accuracy: PQL → Opp conversion (target: > 40%)
- Renewal retention: % of renewals won (target: > 90%)

### Technical Metrics
- API latency: p95 < 200ms
- WebSocket uptime: > 99.9%
- Email deliverability: < 2% bounce rate
- Sync lag: Gmail → CRM < 5 minutes
- Health score freshness: Updated daily

### User Adoption
- Daily active users: AEs, CSMs logging in daily
- Features used per session: > 3
- Slack notifications clicked: > 50%
- Dashboard views: Founder checks weekly

---

## Next Steps

1. **Review this plan** with team
2. **Prioritize phases** based on customer feedback
3. **Set up feature flags** for gradual rollout
4. **Create user stories** for each feature
5. **Build prototypes** for complex UIs (Pipeline, Sequence Builder)
6. **Start with Phase 1** (Foundations) - block out 2 weeks

---

## Questions to Resolve

- [ ] Which email provider? (SendGrid, Postmark, AWS SES)
- [ ] Self-hosted vs. cloud for product events? (PostHog vs. custom)
- [ ] Multi-workspace from day 1 or add later?
- [ ] Mobile app or just responsive web?
- [ ] White-label support for agencies?
