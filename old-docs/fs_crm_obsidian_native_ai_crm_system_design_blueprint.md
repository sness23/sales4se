# FS‑CRM (Obsidian‑native AI CRM) — System Design Blueprint

*A filesystem‑first, Obsidian‑native, AI‑automated CRM with Git‑verified SSOT and pluggable DB mirrors.*

---

## 1) Product vision & principles
- **Filesystem‑first SSOT**: Human‑readable Markdown in an Obsidian vault is the source of truth. Everything else (databases, dashboards, APIs) is a cached mirror.
- **Trust by test**: Git hooks + AI validators enforce schema, referential integrity, and content quality before merge.
- **Composable data model**: Salesforce‑compatible core entities with flexible custom objects via JSON Schema and typed links.
- **Agents over UI**: Autonomous agents generate, enrich, reconcile, and sell—humans intervene where high‑leverage.
- **Self‑selling loop**: The system captures its own pipeline, learns what works, and improves playbooks automatically.

---

## 2) Personas & outcomes
- **AE/SDR**: Lightning‑fast prospecting, auto‑logging, guided next actions; *feels like a superpower*.
- **RevOps**: Auditability, schema control, bi‑directional sync to any DB; repeatable playbooks.
- **Founders**: Transparent funnel metrics; one‑command export; no vendor lock‑in.

---

## 3) Vault structure (Obsidian)
```
.vault/
  _schemas/                   # JSON Schema + rules
  _automation/                # prompts, agent configs, LangGraph flows
  _hooks/                     # git hooks, tests
  _plugins/                   # optional Obsidian plugins/config
  accounts/
    acme-co.md
    globex.md
  contacts/
    doe-jane.md
  opportunities/
    2025-ACME-Platform.md
  activities/
    2025-10-12-call-acme.md
  products/
  playbooks/
  intents/                    # inbound requests, web forms, transcripts
  marketing/
  settings/
    crm.yaml                  # global config (tenant, ID strategy, sync targets)
  _indexes/
    backlinks.md
    vectors/                  # optional embedding caches
  _logs/
    change-log.ndjson         # append-only merge-safe log of events
```

---

## 4) Naming, IDs, and linking conventions
- **File names**: kebab‑case; prefix with type if ambiguous.
- **Stable IDs**: ULID or CUID2 in frontmatter `id:`; human slug in file name.
- **Typed links**: `[[Account:acme-co]]`, `[[Contact:doe-jane]]`. Agents resolve to IDs.
- **Backlinks as relationships**: Rely on Obsidian backlinks + frontmatter relations for joins.

---

## 5) Core entity frontmatter (Salesforce‑aligned)
**Account** (`accounts/acme-co.md`)
```markdown
---
id: acc_01HY6K1M1Q6Z8GN4R4Q0XQ7Z6V
type: Account
name: Acme Co
website: https://acme.example
industry: Manufacturing
owner: [[User:steven-ness]]
parent_account: null
billing_address:
  street: 123 Industrial Way
  city: Victoria
  region: BC
  postal_code: V8W 1A1
  country: CA
lifecycle_stage: prospect
score: 42
created: 2025-10-12
updated: 2025-10-12
---
# Acme Co

- Primary contact: [[Contact:doe-jane]]
- Open opps: [[Opportunity:2025-ACME-Platform]]
```

**Contact** (`contacts/doe-jane.md`)
```markdown
---
id: con_01HY6K6TQZ...
type: Contact
first_name: Jane
last_name: Doe
email: jane@acme.example
account: [[Account:acme-co]]
role: VP Engineering
phone: '+1-250-555-1212'
owner: [[User:steven-ness]]
source: inbound-webform
consent:
  marketing: true
  last_updated: 2025-10-12
---
# Jane Doe

## Notes
- Mentioned need for self‑healing pipelines.
```

**Opportunity** (`opportunities/2025-ACME-Platform.md`)
```markdown
---
id: opp_01HY6K8...
type: Opportunity
name: 2025‑ACME Platform Subscription
account: [[Account:acme-co]]
contacts: [[Contact:doe-jane]]
stage: discovery
amount_acv: 250000
close_date: 2025-12-15
pipeline: new-business
next_action: draft mutual action plan
owner: [[User:steven-ness]]
probability: 0.25
---
# 2025‑ACME Platform Subscription

- MAP: [[Playbook:mutual-action-plan-template]]
- Key risks: Budget approval cycle Q4
```

**Activity** (`activities/2025-10-12-call-acme.md`)
```markdown
---
id: act_01HY6K...
type: Activity
kind: call
with: [[Contact:doe-jane]]
related_to: [[Opportunity:2025-ACME-Platform]]
when: 2025-10-12T16:30:00-07:00
summary: Intro call
duration_min: 30
transcript_ref: intents/2025-10-12-acme-call.txt
outcome: scheduled-demo
---
# Call notes

- Pain: manual CRM updates; wants filesystem SSOT.
```

---

## 6) Schemas & rules
- **JSON Schema** per type under `_schemas/*.schema.json` (types, enums, required fields).
- **Rulepacks**: YAML (CEL‑like) for cross‑record constraints, e.g., `Opportunity.amount_acv > 0` when `stage != lost`.
- **Link rules**: forbid dangling references; ensure `Contact.account` exists.
- **Quality rules**: AI checks for summary completeness, next action presence, non‑trivial notes.

**Example `Account.schema.json` (excerpt)**
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "Account.schema.json",
  "type": "object",
  "required": ["id", "type", "name"],
  "properties": {
    "id": {"type": "string", "pattern": "^acc_"},
    "type": {"const": "Account"},
    "name": {"type": "string", "minLength": 1},
    "industry": {"type": "string"},
    "owner": {"type": "string"}
  }
}
```

---

## 7) Git‑gated workflow (SSOT)
**Branch policy**
- Feature branches → PR → pre‑merge checks (schema, links, rules, AI‑lint) → squash merge.

**Git hooks** (`_hooks/`)
- `pre-commit`: fast checks (YAML/frontmatter, file naming, ID uniqueness cache).
- `pre-push`: JSON Schema validation, link graph validation, basic AI lint (local 7B via Ollama).
- `pre-receive` (server): full AI validators, DB sync dry‑run, referential integrity across repo.

**Minimal `pre-commit` (pseudo‑bash)**
```bash
#!/usr/bin/env bash
set -euo pipefail
changed=$(git diff --cached --name-only -- '*.md')
[ -z "$changed" ] && exit 0
node _hooks/validate_frontmatter.mjs $changed
python _hooks/validate_links.py $changed
ollama run qwen2.5:7b -p @(_automation/prompts/ai_lint.txt) --files $changed > /dev/null
```

---

## 8) AI validators & agents
**Validators**
- *AI‑Lint*: rewrite weak notes into structured bullets; flag missing next actions.
- *Intent Classifier*: routes inbound transcripts/emails → `intents/` with parsed entities.
- *Deduper*: detects duplicate Accounts/Contacts by fuzzy match.
- *Stage Guard*: checks opp stage progression consistency.

**Autonomous agents (LangGraph‑style)**
1. **Prospect Miner**: Pulls from web/CSV/LinkedIn exports; creates draft Accounts/Contacts.
2. **Enrichment Agent**: Fills industry, size, tech stack, key signals.
3. **Sequencer**: Generates outreach steps; schedules activities.
4. **Call Scribe**: Summarizes transcripts, extracts objections, updates `next_action`.
5. **Bidder**: Proposes pricing tiers based on ICP and prior wins.
6. **Self‑Selling Coach**: Learns from closed‑won patterns; updates playbooks and prompts.

Each agent reads/writes Markdown, submits PRs, and cites sources in note bodies.

---

## 9) DB mirrors & sync adapters
- **Adapters**: Postgres, SQLite/DuckDB (analytics), Elastic/OpenSearch (search), MotherDuck (serverless), BigQuery/Snowflake (enterprise).
- **Direction**: DB → *proposed* → Git PR; never auto‑commit. SSOT decides.
- **Mechanism**: Deterministic mapping of frontmatter → tables; content body → `notes` TEXT.
- **CDC**: Append to `_logs/change-log.ndjson` with ULID, actor, op, checksum.

**Table mapping (example)**
```
accounts(id PK, name, website, industry, owner, lifecycle_stage, score, created, updated)
contacts(id PK, account_id FK, first_name, last_name, email, role, consent_marketing BOOL, owner)
opportunities(id PK, account_id FK, name, stage, amount_acv, close_date, probability, owner)
activities(id PK, kind, with_contact_id FK, related_opportunity_id FK, when, outcome, duration_min)
```

---

## 10) Salesforce interop
- **Bootstrap model** from your Dev Org via Metadata/TOOLING API: fetch SObject descriptions; emit `_schemas/sf/*` JSON Schemas + field mappings.
- **Bi‑sync modes**:
  - *Shadow*: read SFDC, propose Markdown changes as PRs.
  - *Mirror*: SSOT owns—generate SFDC API calls from merges (optional).
- **Field mapping file**: `settings/salesforce-mapping.yaml` controls per‑field transforms.

---

## 11) Obsidian UX niceties
- Templater + QuickAdd commands for new records.
- Dataview queries for pipelines, “Next actions”, and dashboards.
- Mermaid for funnel charts and MAP timelines.
- Kanban plugin for opportunity stages.

**Dataview examples**
```dataview
TABLE stage, amount_acv, close_date, owner
FROM "opportunities"
WHERE stage != "closed-lost"
SORT close_date asc
```

```dataview
LIST from "activities" WHERE when >= date(today) - dur(14 days)
```

---

## 12) Security & tenancy
- **Repos per tenant** or mono‑repo with `tenants/<slug>/` + submodules; separate secrets.
- **PHI/PII**: Optional age‑based encryption for note bodies; frontmatter stays indexable.
- **Key mgmt**: SOPS + age/PGP for secrets in `settings/`.
- **Access**: Git provider RBAC + signed agent commits; CODEOWNERS for critical paths.

---

## 13) Conflict & merge strategy
- Deterministic frontmatter ordering.
- Agent PRs labeled `agent:<name>` with auto‑rebase.
- Human always wins on semantic conflicts; bots re‑learn.

---

## 14) CLI & services
**CLI (fscrm)**
```
fscrm new account "Acme Co"
fscrm new contact --account acme-co "Jane Doe" --email jane@acme.example
fscrm validate --all
fscrm sync postgres --dsn $DSN --dry-run
fscrm ingest intents ./inbox/
fscrm propose playbooks/upgrade-to-enterprise.md
```

**Daemon**
- Watches `intents/` for new artifacts, spawns agent flows, opens PRs.

---

## 15) Self‑selling flywheel
1. Capture every touch (activities, emails, calls) → structured Markdown.
2. Learn win patterns (ICP, objections, steps) → update playbooks/prompts.
3. Generate personalized sequences → higher reply & win rates.
4. Closed‑won → attribution logged → reinforce strategies.

---

## 16) MVP (6–8 weeks)
**Week 1–2**
- Vault scaffolding, schemas, minimal validators, CLI `new` and `validate`.

**Week 3–4**
- Postgres adapter (one‑way), Dataview dashboards, Agent: Call Scribe (from transcripts).

**Week 5–6**
- Prospect Miner + Enrichment; Deduper; pre‑receive hook on a bare repo server.

**Week 7–8**
- Salesforce shadow import; basic Mirror mode opt‑in; initial playbooks.

KPIs: time‑to‑note, % records with next action, reply rate, ACV created.

---

## 17) Risks & mitigations
- **Merge pain** → deterministic formatters + small PRs.
- **AI hallucinations** → require citations + human approval gates.
- **Schema drift** → schema versioning; migration scripts.
- **Agent sprawl** → central queue & policy; cost guardrails.

---

## 18) Future extensions
- Vector index over vault; NLQ: "show opps closing next 30d > $100k".
- Playbook A/B testing and causal inference.
- Email/Calendar connectors with write‑back via Markdown activities.
- Multi‑modal intake (voice notes → Activities with embeddings).
- Fine‑tuned small models for on‑device validation.

---

## 19) Example prompts (snippets)
**AI‑Lint prompt** (`_automation/prompts/ai_lint.txt`)
```
You are a CRM record validator. For each changed Markdown file:
1) Ensure required frontmatter fields match JSON Schema.
2) If "next_action" is missing for Opportunities, propose one line.
3) Rewrite note bodies into concise bullets with dates and owners.
4) Output JSON patch operations only; no free text.
```

**Deduper prompt**
```
Given an Account and the vault index, score duplicate risk [0..1].
Return: {duplicate_of_id|null, score, rationale}.
```

---

## 20) Minimal code stubs (pseudo)
**`_hooks/validate_links.py`**
```python
# Walk changed files, extract [[Type:slug]] refs, ensure target file exists,
# and if so, that its frontmatter.id matches a cached index map.
```

**`_hooks/validate_frontmatter.mjs`**
```js
// Parse YAML from Markdown, check required keys and types via AJV against _schemas/*
```

**`_automation/agent_daemon.ts`**
```ts
// File watcher on intents/, spawn LangGraph flows, open PRs via GitHub/GitLab API
```

---

## 21) Quickstart (developer)
1. `git clone <vault>`; `pnpm i` (tools) or `uv pip install`.
2. `fscrm init` → writes `settings/crm.yaml`, installs hooks.
3. `fscrm new account "Acme Co"` → opens Obsidian to edit.
4. `fscrm validate --all` → green.
5. `fscrm sync postgres --dsn ... --apply` (optional).

---

## 22) Example playbook stub
`playbooks/mutual-action-plan-template.md`
```markdown
---
id: pb_map_v1
type: Playbook
use_for: Opportunity
triggers: [stage:discovery]
---
# Mutual Action Plan (Template)
- Scope defined ✅
- Stakeholders mapped ✅
- Security review scheduled ⏳
- Legal procurement started ⏳
```

---

**Done is better than perfect. Start with strict schemas, short notes, and one great agent.**

