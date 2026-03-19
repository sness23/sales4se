# RESEARCH: Missing Features for Salesforce Parity

**Date:** October 29, 2025
**Scope:** Feature gap analysis vs Salesforce Marketing Cloud, Sales Cloud, and Data Cloud 360
**Status:** Research / Planning

---

## Executive Summary

This document analyzes the feature gap between FS-CRM (current state) and a full Salesforce deployment with Marketing Cloud, Sales Cloud, and Data Cloud 360. Our goal: identify what apps/modules we need to build to achieve feature parity.

**Current State:**
- ✅ 17 core entities (Account, Contact, Opportunity, Lead, etc.)
- ✅ Event-sourced architecture
- ✅ REST API + WebSocket real-time updates
- ✅ Markdown files + SQLite projections
- ✅ Git-backed vault
- ✅ Basic CLI tooling

**Target State:**
- 🎯 Marketing Cloud parity (email campaigns, journey builder, analytics)
- 🎯 Sales Cloud parity (full sales lifecycle, forecasting, AI insights)
- 🎯 Data Cloud 360 parity (unified customer profiles, data integration, identity resolution)

---

## Salesforce Product Breakdown

### 1. Sales Cloud (Core CRM)

Salesforce's foundational product for sales teams.

#### Features We Have ✅

| Feature | FS-CRM Status | Notes |
|---------|---------------|-------|
| Accounts | ✅ Complete | 17 entities including accounts |
| Contacts | ✅ Complete | With relationships to accounts |
| Opportunities | ✅ Complete | With stages, amounts, dates |
| Leads | ✅ Complete | Lead capture and qualification |
| Activities | ✅ Complete | Meetings, calls, notes |
| Tasks | ✅ Complete | To-do items with due dates |
| Events (Calendar) | ✅ Complete | Calendar events entity |
| Products | ✅ Complete | Product catalog |
| Quotes | ✅ Complete | Price quotes |
| Opportunity Line Items | ✅ Complete | Products on opportunities |
| Campaigns | ✅ Complete | Marketing campaigns entity |
| Cases | ✅ Complete | Support cases |
| REST API | ✅ Complete | Full CRUD via events |
| Real-time Updates | ✅ Complete | WebSocket push |

#### Features We're Missing ❌

| Feature | Priority | Complexity | Notes |
|---------|----------|------------|-------|
| **Sales Processes** | | | |
| Opportunity Stages (customizable) | High | Medium | Hardcoded stages, need metadata-driven picklists |
| Sales Path UI | High | High | Visual stage progression with guidance |
| Opportunity Teams | High | Medium | Multiple owners per opportunity |
| Opportunity Splits | Medium | Medium | Revenue/credit splitting |
| **Forecasting** | | | |
| Forecasting Categories | High | Medium | Pipeline, Best Case, Commit, Closed |
| Forecast Rollups | High | High | Manager hierarchy rollups |
| Collaborative Forecasts | Medium | High | Team-based forecast submissions |
| Forecast Adjustments | Medium | Medium | Manual overrides with audit |
| **Territory Management** | | | |
| Territory Hierarchy | Medium | High | Geo-based or product-based territories |
| Assignment Rules | Medium | High | Auto-assign accounts to territories |
| Territory Quotas | Low | Medium | Revenue targets per territory |
| **Approvals** | | | |
| Approval Processes | High | High | Multi-step approval workflows |
| Approval History | Medium | Low | Audit trail (event log gives us this) |
| Email Approvals | Low | Medium | Approve via email link |
| **Collaboration** | | | |
| Chatter (Activity Feed) | High | High | Social collaboration on records |
| @Mentions | Medium | Medium | Tag users in posts |
| File Attachments | High | Medium | Attach files to records |
| Record Following | Medium | Low | Subscribe to record updates |
| **Mobile** | | | |
| Mobile App (iOS/Android) | High | Very High | Native mobile apps |
| Offline Mode | Medium | High | Work offline, sync later |
| Mobile-Optimized UI | High | High | Responsive design |
| **Reports & Dashboards** | | | |
| Report Builder | High | Very High | Drag-and-drop report creation |
| Dashboard Builder | High | Very High | Visual dashboards with charts |
| Scheduled Reports | Medium | Medium | Email reports on schedule |
| Report Folders | Low | Low | Organize reports |
| **Einstein AI (Sales Cloud)** | | | |
| Lead Scoring | High | High | ML-based lead prioritization |
| Opportunity Scoring | High | High | Win probability predictions |
| Forecasting Insights | Medium | High | AI-powered forecast accuracy |
| Email Insights | Medium | Medium | Best time to send, open predictions |
| Activity Capture | Medium | Medium | Auto-log emails/calendar from Gmail/Outlook |
| **Integrations** | | | |
| Outlook Integration | High | High | Sync with Outlook email/calendar |
| Gmail Integration | High | High | Sync with Gmail |
| LinkedIn Sales Navigator | Medium | High | Import LinkedIn profile data |
| DocuSign Integration | Medium | Medium | E-signature workflows |
| Slack Integration | High | Medium | Notifications to Slack |

**Missing Apps/Modules:**

1. **sales-forecasting-app** (Priority: High)
   - Forecast submission UI
   - Manager rollups
   - Forecast vs actual reports

2. **sales-collaboration-app** (Priority: High)
   - Chatter-like activity feed
   - @Mentions, file attachments
   - Record following

3. **sales-mobile-app** (Priority: High)
   - React Native mobile app
   - Offline-first sync
   - Mobile-optimized layouts

4. **reports-app** (Priority: High)
   - Report builder UI
   - Dashboard creator
   - Chart visualizations (Victory, Recharts)

5. **sales-ai-app** (Priority: Medium)
   - Lead scoring engine
   - Opportunity win probability
   - Email insights

6. **approvals-app** (Priority: High)
   - Approval workflow engine
   - Approval request UI
   - Email approval links

---

### 2. Marketing Cloud (Email, Journey Builder, Analytics)

Salesforce's marketing automation platform.

#### What Marketing Cloud Does

**Core Functions:**
- Email marketing (campaigns, templates, personalization)
- Customer journeys (multi-touch, event-triggered)
- SMS/Push notifications
- Social media marketing
- Advertising (Google, Facebook, LinkedIn)
- Analytics & attribution

#### Features We Have ✅

| Feature | FS-CRM Status | Notes |
|---------|---------------|-------|
| Campaign Entity | ✅ Complete | Basic campaign metadata |
| Contact Lists | ⚠️ Partial | Can query contacts, no list management UI |

#### Features We're Missing ❌

| Feature | Priority | Complexity | Estimated Timeline |
|---------|----------|------------|-------------------|
| **Email Studio** | | | |
| Email Templates | High | Medium | 2-3 weeks |
| Drag-and-Drop Email Builder | High | Very High | 6-8 weeks |
| Email Sends | High | Medium | 2-3 weeks |
| Email Tracking (opens, clicks) | High | Medium | 2-3 weeks |
| A/B Testing | Medium | Medium | 2-3 weeks |
| Dynamic Content (personalization) | High | High | 3-4 weeks |
| Unsubscribe Management | High | Low | 1 week |
| Bounce/Spam Handling | High | Medium | 2 weeks |
| **Journey Builder** | | | |
| Visual Journey Designer | High | Very High | 8-12 weeks |
| Entry Sources (form submit, API, list) | High | Medium | 2-3 weeks |
| Decision Splits | High | High | 3-4 weeks |
| Wait/Delay Steps | Medium | Medium | 2 weeks |
| Multi-Channel (email, SMS, push) | Medium | High | 4-6 weeks |
| Journey Analytics | High | High | 3-4 weeks |
| **Automation Studio** | | | |
| Scheduled Sends | Medium | Medium | 2 weeks |
| Import Automation | Medium | Medium | 2 weeks |
| Data Extract | Low | Low | 1 week |
| SQL Queries | Medium | Low | 1 week (we have SQLite) |
| **Mobile Studio** | | | |
| SMS Sends | Medium | Medium | 2-3 weeks |
| Push Notifications | Medium | High | 3-4 weeks |
| Mobile Keyword Management | Low | Medium | 2 weeks |
| **Social Studio** | | | |
| Social Post Scheduling | Low | Medium | 2-3 weeks |
| Social Listening | Low | Very High | 8+ weeks |
| Social Engagement | Low | Medium | 2-3 weeks |
| **Advertising Studio** | | | |
| Facebook Ads Integration | Low | High | 4-6 weeks |
| Google Ads Integration | Low | High | 4-6 weeks |
| LinkedIn Ads Integration | Low | High | 4-6 weeks |
| Audience Sync | Medium | High | 3-4 weeks |
| **Marketing Cloud Intelligence** | | | |
| Campaign ROI Analytics | High | High | 4-6 weeks |
| Attribution Modeling | Medium | Very High | 8-12 weeks |
| Marketing Spend Tracking | Medium | Medium | 2-3 weeks |
| **Contact Builder** | | | |
| Unified Contact Model | High | High | 4-6 weeks |
| Attribute Groups | Medium | Medium | 2-3 weeks |
| Contact History | Medium | Low | 1 week (event log) |
| **Audience Studio (CDP)** | | | |
| Data Ingestion | High | High | 4-6 weeks |
| Identity Resolution | High | Very High | 8-12 weeks |
| Segment Builder | High | High | 4-6 weeks |
| Activation (to channels) | Medium | High | 4-6 weeks |

**Missing Apps/Modules:**

1. **email-app** (Priority: High, Timeline: 8-10 weeks)
   - Email template builder (drag-and-drop with GrapeJS or Unlayer)
   - Email send engine (integration with SendGrid, AWS SES, or Postmark)
   - Tracking (opens, clicks, bounces)
   - List management UI
   - Unsubscribe/preference center

2. **journey-app** (Priority: High, Timeline: 12-16 weeks)
   - Visual journey builder (React Flow or similar)
   - Journey execution engine (state machine)
   - Multi-channel orchestration
   - Journey analytics dashboard
   - Entry/exit criteria

3. **sms-app** (Priority: Medium, Timeline: 3-4 weeks)
   - SMS send engine (Twilio integration)
   - SMS templates
   - SMS tracking (delivery, replies)
   - Keyword management

4. **marketing-analytics-app** (Priority: High, Timeline: 6-8 weeks)
   - Campaign performance dashboard
   - Attribution modeling (first-touch, last-touch, multi-touch)
   - ROI calculator
   - A/B test results

5. **segments-app** (Priority: High, Timeline: 4-6 weeks)
   - Segment builder UI (drag-and-drop criteria)
   - Real-time segment evaluation
   - Segment exports (to email, ads, etc.)

6. **social-app** (Priority: Low, Timeline: 6-8 weeks)
   - Post scheduling
   - Social listening
   - Engagement tracking

---

### 3. Data Cloud 360 (Customer Data Platform)

Salesforce's unified customer data platform (formerly Customer 360 Audiences).

#### What Data Cloud Does

**Core Functions:**
- Ingest data from all sources (CRM, web, mobile, IoT, etc.)
- Identity resolution (merge duplicate profiles)
- Unified customer profiles (360° view)
- Real-time segmentation
- Data activation (to marketing, sales, service)
- Data harmonization (map fields across systems)

#### Features We Have ✅

| Feature | FS-CRM Status | Notes |
|---------|---------------|-------|
| Event Ingestion | ✅ Complete | Event log is our ingestion pipeline |
| Unified Schema | ⚠️ Partial | Metadata-driven entities (Phase 1-6) |
| Real-time Data | ✅ Complete | WebSocket updates |

#### Features We're Missing ❌

| Feature | Priority | Complexity | Estimated Timeline |
|---------|----------|------------|-------------------|
| **Data Ingestion** | | | |
| CSV Upload | High | Low | 1 week |
| API Connectors (REST) | High | Medium | 2-3 weeks |
| Database Connectors (Postgres, MySQL) | Medium | Medium | 2-3 weeks |
| Cloud Storage (S3, GCS) | Medium | Medium | 2 weeks |
| Streaming Ingestion (Kafka) | Low | High | 4-6 weeks |
| Web SDKs (JavaScript tracking) | High | Medium | 2-3 weeks |
| Mobile SDKs (iOS, Android) | Medium | High | 4-6 weeks |
| **Identity Resolution** | | | |
| Fuzzy Matching (name, email) | High | High | 4-6 weeks |
| Probabilistic Matching | Medium | Very High | 8-12 weeks |
| Match Rules (configurable) | High | Medium | 2-3 weeks |
| Manual Merge UI | High | Medium | 2-3 weeks |
| Merge History | Medium | Low | 1 week (event log) |
| **Unified Profiles** | | | |
| Profile Stitching | High | High | 4-6 weeks |
| Profile Timeline | High | Medium | 2-3 weeks |
| Cross-Device Tracking | Medium | High | 4-6 weeks |
| Household/Account Grouping | Medium | Medium | 2-3 weeks |
| **Data Harmonization** | | | |
| Field Mapping UI | High | Medium | 2-3 weeks |
| Data Transformation (ETL) | High | High | 4-6 weeks |
| Data Quality Rules | Medium | Medium | 2-3 weeks |
| Duplicate Detection | High | Medium | 2-3 weeks |
| **Segmentation** | | | |
| Real-time Segment Evaluation | High | High | 4-6 weeks |
| Segment Builder UI | High | High | 4-6 weeks |
| Segment Streaming (pub/sub) | Medium | High | 3-4 weeks |
| Lookalike Audiences | Low | Very High | 8+ weeks |
| **Activation** | | | |
| Destination Connectors (email, ads) | High | Medium | 2-3 weeks per destination |
| Scheduled Activations | Medium | Medium | 2 weeks |
| Real-time Activations | Medium | High | 3-4 weeks |
| Activation History | Medium | Low | 1 week |
| **Data Governance** | | | |
| Data Lineage | Medium | High | 4-6 weeks |
| Data Catalog | Medium | Medium | 2-3 weeks |
| Privacy Controls (GDPR, CCPA) | High | High | 4-6 weeks |
| Consent Management | High | Medium | 2-3 weeks |
| Data Retention Policies | Medium | Medium | 2-3 weeks |
| **Analytics** | | | |
| Profile Analytics | High | High | 3-4 weeks |
| Data Quality Dashboard | Medium | Medium | 2-3 weeks |
| Activation Metrics | Medium | Medium | 2 weeks |
| **Calculated Insights** | | | |
| Customer Lifetime Value (CLV) | High | High | 4-6 weeks |
| Engagement Scores | High | High | 3-4 weeks |
| Churn Prediction | Medium | Very High | 8-12 weeks |
| Next Best Action | Medium | Very High | 8-12 weeks |

**Missing Apps/Modules:**

1. **data-ingestion-app** (Priority: High, Timeline: 6-8 weeks)
   - CSV upload UI
   - API connector framework
   - Database connectors (Postgres, MySQL, MongoDB)
   - S3/GCS file ingestion
   - Web tracking SDK (JavaScript pixel)
   - Ingestion monitoring dashboard

2. **identity-app** (Priority: High, Timeline: 8-10 weeks)
   - Identity resolution engine (fuzzy matching with Jaro-Winkler, Levenshtein)
   - Match rules UI
   - Manual merge UI
   - Duplicate detection
   - Merge audit log

3. **profiles-app** (Priority: High, Timeline: 6-8 weeks)
   - Unified profile viewer (360° view)
   - Profile timeline (all events for a customer)
   - Cross-device graph
   - Household/account grouping
   - Profile search

4. **data-governance-app** (Priority: High, Timeline: 6-8 weeks)
   - Data lineage visualization
   - Privacy controls (GDPR right to erasure, access)
   - Consent management UI
   - Data retention policies
   - Audit log viewer

5. **activation-app** (Priority: Medium, Timeline: 4-6 weeks)
   - Destination connector framework
   - Scheduled activation jobs
   - Activation monitoring
   - Destination catalog (email, ads, webhooks)

6. **insights-app** (Priority: Medium, Timeline: 8-10 weeks)
   - CLV calculator
   - Engagement scoring engine
   - Churn prediction model (ML with TensorFlow.js or scikit-learn)
   - Next best action recommendations

---

## Cross-Cutting Concerns

These features span multiple products:

### 1. Administration & Setup

| Feature | Priority | Complexity | Notes |
|---------|----------|------------|-------|
| User Management | High | Medium | Create/edit users, roles |
| Role-Based Access Control (RBAC) | High | High | Field-level, record-level security |
| Permission Sets | Medium | Medium | Additive permissions |
| Profiles | Medium | Medium | Base permission templates |
| Org-Wide Defaults (OWD) | Medium | High | Default record visibility |
| Sharing Rules | Medium | High | Criteria-based sharing |
| Object Manager | High | High | UI to manage entity metadata |
| Field Management | High | Medium | Add/edit fields via UI |
| Page Layouts | Medium | High | Customize record detail pages |
| Record Types | Medium | Medium | Different views per type |
| Picklist Management | High | Low | Global picklists (metadata-driven) |
| Validation Rules | High | Medium | Field-level validation |
| Formula Fields | Medium | High | Calculated fields |
| Workflow Rules | Medium | High | IF-THEN automation |
| Process Builder | Medium | Very High | Visual workflow designer |
| Flow Builder | Low | Very High | Complex automation |

**Missing App:**

- **admin-app** (Priority: High, Timeline: 12-16 weeks)
  - User/role management
  - Permission configuration
  - Object/field manager (metadata UI)
  - Validation rules UI
  - Workflow automation

---

### 2. Security & Compliance

| Feature | Priority | Complexity | Notes |
|---------|----------|------------|-------|
| Two-Factor Authentication (2FA) | High | Medium | TOTP via Authenticator apps |
| SSO (SAML, OAuth) | High | High | Enterprise SSO |
| IP Restrictions | Medium | Low | Whitelist IPs |
| Session Management | High | Low | Timeout, concurrent sessions |
| Field Encryption | High | High | Encrypt PII at rest |
| Shield Platform Encryption | Low | Very High | Transparent encryption |
| Event Monitoring | High | Medium | Security audit logs |
| Health Check | Medium | Medium | Security posture score |
| Transaction Security Policies | Low | High | Real-time threat detection |

**Missing App:**

- **security-app** (Priority: High, Timeline: 4-6 weeks)
  - 2FA setup UI
  - SSO configuration
  - Audit log viewer
  - Encryption key management

---

### 3. Data Management

| Feature | Priority | Complexity | Notes |
|---------|----------|------------|-------|
| Data Import Wizard | High | Medium | CSV import with field mapping |
| Data Export | High | Low | Export all data (CSV, JSON) |
| Data Loader (bulk API) | Medium | Medium | Bulk import/export tool |
| Duplicate Management | High | High | Find and merge duplicates |
| Mass Update | Medium | Medium | Update multiple records |
| Mass Delete | Low | Low | Delete multiple records |
| Mass Transfer | Low | Medium | Change ownership in bulk |
| Backup & Restore | High | Medium | Automated backups |

**Missing App:**

- **data-mgmt-app** (Priority: High, Timeline: 4-6 weeks)
  - Import wizard UI
  - Export builder
  - Duplicate finder
  - Mass update/delete tools

---

### 4. Integration & APIs

| Feature | Priority | Complexity | Notes |
|---------|----------|------------|-------|
| REST API | ✅ Complete | - | We have this |
| Bulk API | Medium | Medium | Large data operations |
| Streaming API (pub/sub) | Medium | High | Real-time event streaming |
| GraphQL API | Low | Medium | Flexible queries |
| Webhooks (Outbound) | High | Medium | Event-triggered webhooks |
| Webhooks (Inbound) | Medium | Low | Receive webhooks |
| API Rate Limiting | Medium | Medium | Prevent abuse |
| API Keys/Tokens | High | Low | Authentication |
| OAuth 2.0 | High | High | Secure delegated access |
| Connected Apps | Medium | High | OAuth app management |

**Missing App:**

- **integrations-app** (Priority: Medium, Timeline: 4-6 weeks)
  - Webhook configuration UI
  - API key management
  - OAuth app registry
  - API usage dashboard

---

## Feature Parity Roadmap

### Phase 1: Core Sales Features (Q1 2026)
**Duration:** 12 weeks
**Focus:** Make FS-CRM a viable Sales Cloud replacement

**Apps to Build:**
1. ✅ **reports-app** (6 weeks)
   - Report builder
   - Dashboard creator
   - Scheduled reports

2. ✅ **sales-collaboration-app** (4 weeks)
   - Activity feed (Chatter-like)
   - File attachments
   - @Mentions

3. ✅ **approvals-app** (2 weeks)
   - Approval workflows
   - Approval UI

**Success Metrics:**
- Sales reps can create reports without SQL
- Teams can collaborate on records
- Approval processes enforced

---

### Phase 2: Marketing Automation (Q2 2026)
**Duration:** 16 weeks
**Focus:** Email marketing and journey automation

**Apps to Build:**
1. ✅ **email-app** (8 weeks)
   - Email builder
   - Send engine
   - Tracking

2. ✅ **journey-app** (8 weeks)
   - Journey designer
   - Execution engine
   - Analytics

**Success Metrics:**
- Marketers can send email campaigns
- Multi-touch journeys work end-to-end
- Open/click rates tracked

---

### Phase 3: Customer Data Platform (Q3 2026)
**Duration:** 16 weeks
**Focus:** Unified customer profiles and data ingestion

**Apps to Build:**
1. ✅ **data-ingestion-app** (6 weeks)
   - CSV upload
   - API connectors
   - Web tracking

2. ✅ **identity-app** (6 weeks)
   - Identity resolution
   - Duplicate detection
   - Manual merge

3. ✅ **profiles-app** (4 weeks)
   - Unified profile viewer
   - Profile timeline

**Success Metrics:**
- Data ingested from 3+ sources
- Duplicates automatically merged
- 360° customer view available

---

### Phase 4: Advanced Features (Q4 2026)
**Duration:** 16 weeks
**Focus:** AI, mobile, analytics

**Apps to Build:**
1. ✅ **sales-ai-app** (6 weeks)
   - Lead scoring
   - Opportunity scoring
   - Email insights

2. ✅ **sales-mobile-app** (8 weeks)
   - React Native app
   - Offline mode

3. ✅ **marketing-analytics-app** (2 weeks)
   - Campaign ROI
   - Attribution modeling

**Success Metrics:**
- AI scores available for all leads/opps
- Mobile app on iOS and Android
- Attribution reports show ROI

---

### Phase 5: Administration & Governance (Q1 2027)
**Duration:** 12 weeks
**Focus:** Enterprise features

**Apps to Build:**
1. ✅ **admin-app** (8 weeks)
   - User/role management
   - Object/field manager
   - Workflow automation

2. ✅ **security-app** (2 weeks)
   - 2FA
   - Audit logs

3. ✅ **data-governance-app** (2 weeks)
   - Privacy controls
   - Consent management

**Success Metrics:**
- Admins can configure objects via UI
- 2FA enforced for all users
- GDPR compliance achievable

---

## Technology Stack Recommendations

### Email App
- **Email Builder:** GrapeJS, Unlayer, or React Email Editor
- **Send Engine:** SendGrid API, AWS SES, or Postmark
- **Tracking:** Custom pixel (1x1 transparent GIF) + link redirects
- **Templates:** Handlebars or Liquid for dynamic content

### Journey App
- **Visual Designer:** React Flow, Rete.js, or Flume
- **State Machine:** XState for journey execution
- **Scheduler:** Bull (Redis-backed job queue)
- **Analytics:** Custom dashboard with Victory or Recharts

### Identity Resolution
- **Fuzzy Matching:** fuzzball.js (Jaro-Winkler, Levenshtein)
- **ML Matching:** TensorFlow.js for probabilistic matching
- **Graph Database:** Neo4j or in-memory graph for cross-device tracking

### AI/ML Features
- **Lead Scoring:** scikit-learn (Python) or TensorFlow.js (Node)
- **Training Data:** Historical won/lost opportunities
- **Features:** Industry, revenue, engagement, source, etc.
- **Model:** Logistic regression or gradient boosting (XGBoost)

### Mobile App
- **Framework:** React Native (share components with web)
- **Offline Storage:** WatermelonDB or Realm
- **Sync:** Custom sync protocol with event log
- **Push Notifications:** Firebase Cloud Messaging (FCM)

### Data Ingestion
- **CSV Parser:** PapaParse or csv-parse
- **API Connectors:** Axios with retry logic
- **Streaming:** Kafka (if needed) or Redis Streams
- **Web Tracking:** Custom JavaScript SDK (similar to Segment)

---

## Estimated Effort Summary

### By App Category

| Category | # of Apps | Total Weeks | Team Size | Calendar Time |
|----------|-----------|-------------|-----------|---------------|
| Sales Cloud | 4 | 24 weeks | 2 devs | 12 weeks |
| Marketing Cloud | 6 | 48 weeks | 3 devs | 16 weeks |
| Data Cloud 360 | 6 | 48 weeks | 3 devs | 16 weeks |
| Admin/Security | 3 | 18 weeks | 2 devs | 9 weeks |
| **Total** | **19** | **138 weeks** | **2-3 devs** | **~18 months** |

**Assumptions:**
- 2-3 full-time developers
- Working in parallel on multiple apps
- Iterative releases (MVP → full feature set)
- Community contributions accelerate timeline

---

## Prioritization Matrix

### Must-Have (Launch Blockers)
1. **reports-app** — Sales reps need reports
2. **email-app** — Marketers need email campaigns
3. **admin-app** — Admins need to configure system
4. **data-ingestion-app** — Need to import existing data

### Should-Have (Competitive Parity)
1. **journey-app** — Marketing automation differentiator
2. **identity-app** — CDP core feature
3. **sales-collaboration-app** — Team productivity
4. **profiles-app** — 360° customer view

### Nice-to-Have (Advanced Features)
1. **sales-ai-app** — AI is a differentiator
2. **sales-mobile-app** — Mobile-first users
3. **marketing-analytics-app** — Attribution insights
4. **insights-app** — Predictive analytics

### Future (v2.0+)
1. **social-app** — Social media management
2. **activation-app** — Multi-channel activation
3. **sms-app** — SMS campaigns

---

## Open Questions

1. **Build vs Buy:** Should we integrate with existing tools (SendGrid, Twilio) or build in-house?
   - **Recommendation:** Integrate for email/SMS, build for core CRM features

2. **Mobile Strategy:** Native (React Native) or PWA?
   - **Recommendation:** React Native for offline mode, better UX

3. **AI/ML:** Python microservices or JavaScript (TensorFlow.js)?
   - **Recommendation:** Python for training, TensorFlow.js for inference (serverless)

4. **Identity Resolution:** Deterministic only or probabilistic?
   - **Recommendation:** Start deterministic (email match), add probabilistic later

5. **Data Warehouse:** Do we need one (Snowflake, BigQuery)?
   - **Recommendation:** SQLite sufficient for 100K records, add warehouse at 1M+

---

## Community Module Opportunities

These features are perfect for community contributions:

1. **Industry-Specific Journeys**
   - Healthcare: Patient onboarding journey
   - SaaS: Trial-to-paid conversion journey
   - E-commerce: Abandoned cart journey

2. **Regional Compliance**
   - GDPR toolkit (EU)
   - CCPA toolkit (California)
   - PIPEDA toolkit (Canada)

3. **Integration Connectors**
   - Stripe (payments)
   - Shopify (e-commerce)
   - Zendesk (support)
   - HubSpot (marketing)

4. **Vertical CRMs**
   - Real estate CRM (@community/real-estate)
   - Nonprofit CRM (@community/nonprofit)
   - Healthcare CRM (@community/healthcare)

---

## Conclusion

**To achieve Salesforce parity (Sales + Marketing + Data Cloud), we need:**

- **19 new apps** across 4 categories
- **~18 months** with 2-3 developers
- **Phased rollout** focusing on sales first, then marketing, then data

**Key Insights:**

1. **Reports app is critical** — Sales reps live in reports
2. **Email app is table stakes** — Every CRM has email
3. **Journey automation is differentiator** — Complex feature, high value
4. **Identity resolution is hard** — Fuzzy matching, ML, cross-device tracking
5. **Mobile is non-negotiable** — 50%+ of users on mobile
6. **Community modules accelerate** — Don't build everything ourselves

**Recommended Next Steps:**

1. ✅ Complete metadata-driven entities (Phases 1-6 from PLAN-entities-metadata.md)
2. ✅ Build **reports-app** (Q1 2026)
3. ✅ Build **email-app** (Q2 2026)
4. ✅ Build **data-ingestion-app** (Q3 2026)
5. ✅ Launch MVP with Sales + Marketing features (Q4 2026)
6. ✅ Iterate based on customer feedback

**We're building an open-source, event-sourced, metadata-driven CRM that rivals Salesforce. It's ambitious, but totally achievable with the right architecture (which we have) and focused execution.**

Let's vibe code this thing into existence. 🚀

---

**Document Status:** v1.0 Research
**Author:** Claude + Human (vibing)
**Last Updated:** October 29, 2025
**Next Review:** After Phase 1 (reports-app) completion

**Related Docs:**
- `VISION-entities-metadata.md` — Metadata-driven entity system
- `PLAN-entities-metadata.md` — Implementation plan for metadata system
- `VISION-ssot.md` — Event log as single source of truth
- `CLAUDE.md` — Project overview and commands
