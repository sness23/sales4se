# Salesforce: Leads, Opportunities, and Party Modeling (Marketing-Style)

_Last updated: 2025-10-30 (America/Vancouver)_

## 1) What is an Opportunity?
An **Opportunity** tracks a potential revenue deal from interest through **Closed Won/Lost**. It’s used for pipeline management and forecasting.

**Key relationships**
- **Account** (required): company/customer for the deal.
- **Contact Roles**: people involved (buyer, influencer, etc.).
- **Products / Price Books** (optional): drive **Amount**.
- **Quotes / Orders** (optional): quoting and post‑sale.
- **Campaigns** (optional): marketing influence.

**Key fields**
- **Stage** → drives **Probability** and forecasting.
- **Close Date**, **Amount**, **Owner**, **Type**, **Forecast Category**.

**Lifecycle**
1. Qualify → (optionally) create **Opportunity** at Lead conversion.
2. Progress stages; log activities; update Amount/Close Date.
3. Close Won/Lost; optionally spawn Order/Contract.

**Best practices**
- Keep **Stage, Amount, Close Date** current.
- Use **Contact Roles** for stakeholder clarity.
- Add **Products** for accurate revenue.
- Use **Path & Guidance** to standardize stages.
- Separate **Renewal Opportunities** when relevant.

---

## 2) Lead Conversion (Lead → Account + Contact + (optional) Opportunity)
When converting a qualified **Lead**:
- **Account**: created or matched to existing.
- **Contact**: created or matched; linked to Account.
- **Opportunity**: **optional** (create now or later).

**What carries over**
- Mapped fields (Lead field mappings).
- Campaign attribution (Primary Campaign Source).
- Activities move to the new Contact/Account.

**Notes & gotchas**
- Lead **Status** must be in a “Converted” category.
- **Duplicate rules** may prompt matching instead of creating new.
- **Person Accounts**: may produce a Person Account + optional Opportunity.
- You can’t “unconvert” (edit/delete resulting records instead).

---

## 3) Party Modeling (Marketing‑style) for People like “Roshan Rao”
Use **Data Cloud’s Party model** to unify identities and touchpoints, then create a **Lead** only when sales intent appears.

### 3.1 Core DMOs
- **Party**: the umbrella identity (one per human). Treat **Party ID** as your durable person key.
- **Individual**: profile attributes (name, title, demographics) tied to a Party.
- **Contact Point \***: channel coordinates (email, phone, address) tied to a Party.
- **Party Identification**: external identifiers (Google Scholar ID, ORCID, LinkedIn, etc.) tied to a Party.
- **Lead (optional)**: sales‑readiness signal linked back to the same Party.

### 3.2 Mapping “Roshan Rao” (example)
- **Party**: `PartyId = PARTY-ROSHAN-001` (your canonical key).
- **Individual**: name/title/company; `PartyId = PARTY-ROSHAN-001`.
- **ContactPointEmail**: `EmailAddress = roshan@example.edu`, `PreferenceRank = 1`, `PartyId = PARTY-ROSHAN-001`.
- **PartyIdentification**: rows like  
  - `Type = GoogleScholar`, `Id = ABCDEFG`, `Name = "GoogleScholar:ABCDEFG"`, `PartyId = PARTY-ROSHAN-001`  
  - Add `Type = ORCID`, `Type = LinkedIn`, etc.
- **Lead (optional)**: create when intent emerges; reference the same `PartyId`.

> **Marketing Cloud analogy:** Use **Party ID** as the durable **Contact Key** (or map 1:1 to an existing Contact Key).

### 3.3 Identity Resolution
- Use rules across **Individual**, **Contact Points**, and **Party Identification** to produce a **Unified Individual** (golden profile).

### 3.4 Activation
- **To Marketing Cloud**: audience/journeys keyed by Party (or Unified) ID consistent with Contact Key.
- **To Sales Cloud**: create/update **Lead** (or Contact) when sales action is needed; keep Party as the system of record for identity.

---

## 4) Suggested Implementation Steps
1. **Choose your person key**: adopt **Party ID** as the canonical key (map 1:1 to any existing MC Contact Key).
2. **Ingest & map**: bring in Google Scholar, form fills, newsletter CSVs → map to **Party, Individual, Contact Points, Party Identification**.
3. **Identity rules**: start with exact email match + fuzzy name + external ID (Scholar/ORCID/LinkedIn) matches.
4. **Activation flows**: 
   - Marketing: build audiences on Party/Unified IDs. 
   - Sales: create **Leads** from intent signals; optionally auto‑attach Campaigns.
5. **Scale**: add more contact points, preferences/consent, affiliations (Party ↔ Organization), and lifecycle (renewals, NPSP/FSC patterns if applicable).

---

## 5) Trailhead Topics Worth Reviewing
- Leads and Opportunities basics; Create/Convert Leads; Work Opportunities.
- Data Cloud **Data Model Objects**; Party/Individual/Contact Point; Identity Resolution.
- Sales Path/Guidance for standardized stages.

---

## 6) Quick FAQ
**Q: Do I have to create an Opportunity at Lead conversion?**  
A: No. It’s optional—create one only when there’s a real deal to track.

**Q: Where does all the marketing data live?**  
A: In **Party** and related DMOs (Individual, Contact Points, Party Identification). Sales objects (Lead/Contact/Opportunity) are created only when needed.

**Q: How do I keep marketing and sales in sync?**  
A: Use **Party ID** as the durable key; map to Marketing Cloud Contact Key; activate to Sales Cloud when intent is present.

---

## 7) Minimal Data Sketch (fields)
```text
Party(Id=PARTY-ROSHAN-001)
  ├─ Individual(Name="Roshan Rao", Title="...", Company="...")
  ├─ ContactPointEmail(Email="roshan@example.edu", PreferenceRank=1)
  └─ PartyIdentification(Type="GoogleScholar", Id="ABCDEFG")

Lead (optional)
  └─ PartyId=PARTY-ROSHAN-001  # created when sales intent appears
```

---

### Next step (optional)
If you share a sample Google Scholar JSON for a real profile, I can produce a **field‑by‑field mapping table → DMOs** and a **starter identity‑resolution ruleset** you can paste into your Data Cloud configuration.
