Love it. For a tiny, B2B-SaaS-only “Salesforce, but focused,” think in **layers**. You’ve got Core CRM + Quip + Slack, and you’re adding Marketing Cloud. Here’s what else you need—ruthlessly small, opinionated, and sequenced so a one-person team can ship.

# 0) Foundations (do this first)

* **Unified identity + RBAC:** users, roles (Owner, Sales, CS), org/workspace, account scoping.
* **Audit log:** every write becomes an append-only event.
* **Dedupe/merge engine:** deterministic keys + quick fuzzy (email, domain, name); “merge preview” UI.
* **Consent & email-domain health:** SPF/DKIM/DMARC checks; per-contact consent + lawful basis.

# 1) GTM Core (the daily driver)

* **Leads → Accounts/Contacts → Opps pipeline:** single view; Kanban + list.
* **Tasks/Inbox:** one queue across email replies, Slack pings, due tasks.
* **Email/Calendar sync (Gmail first):** log threads to Accounts/Contacts/Opps; lightweight templates.
* **Sequences (cadences):** day-by-day steps + auto-pause on reply.
* **Meeting links:** simple scheduler with round-robin (or default to owner).

# 2) Marketing “just enough” (since you’re building it)

* **Forms & landing pages:** 2 components (embedded form + hosted page). UTM capture.
* **Newsletter + drip:** one broadcast, one nurture stream, per-segment throttle.
* **Attribution v1:** last-non-direct click + first-touch; store UTMs on the Lead and propagate to the Opp.
* **List management:** dynamic segments, suppression lists.
* **Deliverability guardrails:** warmup mode, daily send caps per domain.

# 3) Product-Led Growth (tiny but mighty)

* **Event SDK:** `track(account_id, user_id, event, properties, ts)`.
* **PQL scoring:** simple rules engine (trial created + used feature X + 3 sessions in 7d).
* **In-app nudges:** 2 patterns—banner & checklist. Trigger from segments/events.

# 4) Revenue & Billing (the “close the loop” bits)

* **Stripe integration (MVP):** Customers, Subscriptions, Invoices webhooks → Accounts/Subscriptions.
* **Quotes/Invoices lite:** generate from price book; send; reconcile when Stripe invoice paid.
* **ARR/MRR & renewals:** one Renewal Opp auto-created 90 days out; churn reasons on cancel.

# 5) Customer Success & Support (lightweight)

* **Success Plans / Mutual Action Plans:** checklist tied to Opp → Account (post-win).
* **NPS/CSAT:** email & in-app; store scores + verbatims; show trend in Account 360.
* **Tickets (simple):** inbound email → case; status SLA; link to Account/Subscription.
* **Health score v1:** weighted blend of product usage + support load + billing status.

# 6) Analytics (what tiny teams actually watch)

* **Dashboards:**

  * Founder: ARR/MRR, pipeline, new trials, PQLs, churn.
  * AE: pipeline by stage/owner, win rate, velocity.
  * CS: upcoming renewals, health, NPS.
* **Cohorts:** signup month × conversion to paid × 90-day retention.
* **Funnel:** visitor → lead → PQL → meeting → opp → win.

# 7) Integrations that matter (and nothing else)

* **Gmail & Google Calendar** (done above), **Stripe**, **PostHog (or your SDK)**, **Slack** (you have).
* **Docs/e-sign**: start with file upload + link-out; add native e-sign later if demanded.
* **Webhooks + minimal REST API:** outbound (events) + inbound (forms/leads).

---

## “Skinny Stack” MVP: 8 Tables, 6 Screens, 3 Automations

### Core tables (fields you actually need)

1. **accounts**: `id, name, domain, plan, health_score, arr, owner_id, created_at, utm_*`
2. **contacts**: `id, account_id, email, name, title, consent_status, last_touch_at`
3. **leads**: `id, email, name, source, utm_*, score, status, converted_contact_id, converted_account_id`
4. **opportunities**: `id, account_id, name, stage, amount, close_date, source_touch_id`
5. **activities** (email/call/meeting/task): `id, actor_id, account_id, contact_id, type, ts, body, thread_id`
6. **events** (product telemetry): `id, account_id, user_id, event, props_json, ts`
7. **subscriptions**: `id, account_id, provider, external_id, status, mrr, period_start, period_end`
8. **campaign_touches**: `id, lead_or_contact_id, campaign_id, medium, ts, utm_*`

### Must-have screens

* **Account 360** (timeline: activities, emails, product events, NPS, subscription)
* **Pipeline** (Kanban + list)
* **Leads** (inbox + convert flow + dedupe merge)
* **Sequences** (builder + performance)
* **Campaigns** (send, segment, results)
* **Billing** (subscriptions, invoices, renewals)

### Three automations

1. **Lead routing**: new lead → owner (round-robin or rules) + create first task.
2. **PQL surfacing**: crossing score threshold → create Opp (or task) + Slack notify.
3. **Renewal sweep**: 90 days before period_end → create Renewal Opp + CS checklist.

---

## Opinionated choices (to keep it tiny)

* **No CPQ** at first—just 3 plans + add-ons; quote = template + line items.
* **No custom objects editor**—ship a stable schema; expose webhooks + API for power users.
* **One attribution model** (first + last); not a chooser UI.
* **One data warehouse later**—start in Postgres; add nightly export to Parquet/S3 when needed.

---

## Roadmap (sequence to ship)

**Week 1–2:** Lead capture (form), Gmail/Calendar sync, Pipeline, Tasks, Slack alerts.
**Week 3–4:** Sequences, simple Campaign send, UTMs, attribution, dedupe/merge.
**Week 5–6:** Stripe webhooks → Subscriptions/ARR; Renewal automation; Account 360 polish.
**Week 7–8:** Event SDK, PQL scoring, in-app nudges, NPS/CSAT, CS health score dashboard.

---

## Guardrails you’ll thank yourself for

* **Deliverability:** enforce daily send caps + bounce/complaint suppression by default.
* **Data hygiene:** domain normalization (`acme.io`), role email suppression, blocked free-mail rules.
* **Privacy:** consent fields everywhere; one click to export/delete a contact’s data.
* **Observability:** job queue + retries + dead letter; webhook logs with replay.

---

If you want, I can draft:

* the Postgres schema (DDL),
* the Stripe webhook handlers (create/update Subscription/Invoice),
* the PQL rules YAML,
* and the minimal React screens (Account 360 + Pipeline + Leads Inbox).


