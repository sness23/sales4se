# Party Model Implementation Plan - October 30, 2025
## The Strategic "Moat" Plan for BioTech/Genomics Customer Intelligence

**Date**: October 30, 2025
**Status**: Strategic Planning
**Target**: Transform Party Model into competitive advantage for academic/biotech market intelligence

---

## Executive Summary

**The Opportunity**: You're building a database of **every possible customer** in TechBio, BioTech, genomics, structural biology - academic labs, researchers, and platform users. This isn't just a CRM - it's a **market intelligence moat**.

**The Strategy**: Use the **Salesforce Data Model** (Party-centric) as your foundation, but extend it to become the **most comprehensive biotech buyer database** in existence. Think Bloomberg Terminal for biotech sales intelligence.

**What Makes This a Moat**:
1. **Comprehensive Coverage**: Every researcher, every lab, every potential buyer tracked as individual Parties
2. **Multi-Identity Tracking**: Follow researchers across institutions via ContactPoints (university email → startup email → biotech company email)
3. **Relationship Intelligence**: Track who moves where, who collaborates with whom (PartyRelationships)
4. **Consent-First Marketing**: Email marketing done right with full GDPR/CCPA compliance
5. **Career Trajectory Tracking**: See when a PhD student becomes a lab manager becomes a biotech VP
6. **Institutional Intelligence**: Connect individuals to their organizations and funding sources

---

## Current State Assessment

### ✅ What's Already Built (Phases 0-2 Complete)

**Foundation (100% Complete)**:
- ✅ 10 Party entity types fully operational
- ✅ 11 database tables with proper foreign keys
- ✅ 9 JSON schemas validating all Party entities
- ✅ CLI commands: `new-individual`, `new-organization`, `new-consent`, `migrate-contact`
- ✅ Event-sourced architecture preserved (markdown → SQLite sync)
- ✅ REST API endpoints for all Party types
- ✅ Consent decision engine (`/api/consent/can-send`)
- ✅ GDPR/CCPA compliance built-in

**Current Capabilities**:
- Create Party records for people (Individuals) and organizations
- Track multiple ContactPoints per Party (emails, phones, addresses)
- Manage granular consent per contact point per purpose
- Migrate existing Contacts to Party Model
- Query via REST API and SQLite
- Full audit trails for compliance

### 🎯 What's Missing for Your "Moat"

**The Gap**: Current Party Model is generic CRM. You need **BioTech Intelligence CRM**.

**Missing Pieces**:
1. **No academic/research-specific fields** (institution, department, research focus, publications)
2. **No career tracking** (position changes, institution moves, promotions)
3. **No organization intelligence** (lab funding, tech stack, research areas)
4. **No relationship modeling** (collaborators, advisors, co-authors, colleagues)
5. **No source tracking** (where did you learn about this person? conference? LinkedIn? paper?)
6. **No engagement scoring** (who's hot, who's cold, who's changing jobs)
7. **No bulk import** (can't ingest 10,000 researchers from a conference attendee list)
8. **No enrichment** (no auto-lookup from LinkedIn, Google Scholar, ORCID, PubMed)
9. **No deduplication** (same person might be in your system 3 times with different emails)
10. **No marketing automation** (can't segment "all genomics researchers who moved to industry")

---

## The Strategic Plan: Building the Moat

### Vision: The BioTech Intelligence Platform

**Target Users**:
- **Sellers**: Your sales team selling to biotech/genomics researchers
- **Marketers**: Email campaigns to academic labs and biotech companies
- **Intelligence Analysts**: Understanding market trends, career movements, institution shifts
- **Exec Team**: "Show me all structural biology PIs who got R01 funding in the last 2 years"

**Core Value Propositions**:
1. **Complete Coverage**: We know about EVERY researcher in your target market
2. **Living Database**: People move, we track them across institutions
3. **Relationship Graph**: See who knows whom, who moved where, who collaborates
4. **Compliant Marketing**: Email marketing that won't get you sued
5. **Career Intelligence**: Know when a postdoc becomes a PI (perfect sales timing)

---

## Implementation Phases

### Phase 3: BioTech Intelligence Extensions (NEW)

**Goal**: Transform generic Party Model into specialized BioTech/Genomics intelligence platform

#### 3.1: Academic/Research Extensions

**New Entity: ResearcherProfile** (extends Individual)
```yaml
id: rsp_01...
type: ResearcherProfile
individual_id: "[[individuals/jane-smith]]"
party_id: "[[parties/jane-smith]]"

# Academic Identity
orcid_id: "0000-0001-2345-6789"
google_scholar_id: "ABC123XYZ"
pubmed_author_id: "12345678"
research_gate_profile: "https://researchgate.net/profile/Jane-Smith"
linkedin_url: "https://linkedin.com/in/janesmith"

# Current Position
current_position: "Principal Investigator"
current_institution: "[[organizations/stanford-university]]"
current_department: "Department of Structural Biology"
position_start_date: "2023-09-01"
previous_institution: "[[organizations/mit]]"

# Research Focus
primary_research_area: "Structural Biology"
secondary_research_areas: ["Cryo-EM", "Protein Structure", "Drug Discovery"]
techniques_used: ["Cryo-EM", "X-ray Crystallography", "NMR Spectroscopy"]
organisms_studied: ["Human", "Mouse", "E. coli"]
therapeutic_areas: ["Oncology", "Neurodegenerative Diseases"]

# Academic Metrics
h_index: 42
total_citations: 8500
publications_count: 87
first_author_papers: 23
last_author_papers: 31
recent_high_impact_papers: 12

# Funding
active_grants: ["R01 GM123456", "R21 AI234567"]
total_funding_usd: 4500000
funding_sources: ["NIH", "NSF", "DOD"]
funding_end_date: "2027-06-30"

# Lab
has_own_lab: true
lab_size: 15
lab_budget_usd: 800000
equipment_budget_usd: 200000
recruits_postdocs: true
recruits_grad_students: true

# Buyer Signals
tech_stack: ["Leica Microscopes", "Thermo Fisher Mass Spec", "Illumina Sequencers"]
recent_equipment_purchases: ["Glacios Cryo-EM 2024-03"]
attended_conferences: ["AAAS 2024", "Keystone Cryo-EM 2024"]
conference_role: "Speaker"

# Engagement
first_discovered: "2024-05-15"
discovery_source: "AAAS Conference Attendee List"
last_enriched: "2025-10-30"
enrichment_sources: ["Google Scholar", "ORCID", "LinkedIn", "PubMed"]
lead_score: 85
lead_temperature: "Hot"
next_review_date: "2025-11-30"

# Marketing
subscribed_to_newsletter: true
attended_webinars: ["Cryo-EM Best Practices 2024-08"]
downloaded_resources: ["Protein Structure Guide.pdf"]
opened_emails_count: 12
clicked_emails_count: 8
last_engagement_date: "2025-10-28"
```

**Why This Matters**:
- You can now segment: "All PIs with >$1M funding in cryo-EM"
- Track career moves: "Jane moved from MIT postdoc → Stanford PI" (sales opportunity!)
- Score leads: "Jane has budget, uses competitor equipment, attended our webinar" (hot lead!)
- Enrich automatically: Pull from ORCID, Google Scholar, PubMed

#### 3.2: Organization Intelligence

**New Entity: OrganizationProfile** (extends Organization)
```yaml
id: orp_01...
type: OrganizationProfile
organization_id: "[[organizations/stanford-university]]"
party_id: "[[parties/stanford-university]]"

# Institution Type
institution_type: "Academic"  # Academic, Biotech, Pharma, CRO, Nonprofit
institution_subtype: "R1 University"  # R1/R2/R3, Startup, Mid-Size, Big Pharma
carnegie_classification: "R1: Doctoral Universities - Very High Research Activity"

# Academic Specific
is_r1_institution: true
total_research_funding_usd: 1800000000
nih_funding_rank: 3
medical_school: true
graduate_programs: ["Biochemistry", "Molecular Biology", "Biophysics", "Structural Biology"]

# Research Focus
research_strengths: ["Structural Biology", "Genomics", "Cancer Research", "Neuroscience"]
major_research_centers: ["Wu Tsai Neurosciences Institute", "Canary Center for Cancer", "Bio-X"]
core_facilities: ["Cryo-EM Facility", "Mass Spec Core", "Genomics Core", "Protein Production"]

# Faculty & Labs
total_faculty: 2300
biotech_faculty: 450
labs_in_target_area: 87
key_decision_makers: ["[[individuals/dean-biochem]]", "[[individuals/core-director]]"]

# Procurement
procurement_model: "Decentralized"  # Centralized, Decentralized, Hybrid
purchasing_contacts: ["[[individuals/procurement-director]]"]
preferred_vendors: ["Thermo Fisher", "Agilent", "Leica"]
fiscal_year_end: "08-31"
budget_cycle: "Annual"
grant_cycles: ["NIH R01: October", "NIH R21: June"]

# Tech Stack
equipment_inventory: [
  "5x Thermo Fisher Cryo-EM Microscopes",
  "20x Illumina NextSeq Sequencers",
  "3x Agilent Mass Spectrometers"
]
software_used: ["PyMOL", "RELION", "ChimeraX", "Rosetta"]

# Engagement
customer_count: 23  # How many of their researchers are your customers?
prospect_count: 64  # How many are targets?
total_revenue_usd: 450000
potential_revenue_usd: 1200000
last_on_site_visit: "2024-09-15"
next_planned_visit: "2025-02-01"
```

**Why This Matters**:
- Target institution types: "All R1 universities with cryo-EM facilities"
- Time your outreach: "Stanford's fiscal year ends Aug 31, reach out in July"
- Competitive intelligence: "Stanford uses 5 Thermo Fisher cryo-EMs (opportunity to flip)"
- Account-based marketing: "23 Stanford researchers are customers, target the other 64"

#### 3.3: Relationship & Network Intelligence

**Enhanced PartyRelationship** with research-specific types:
```yaml
id: prl_01...
type: PartyRelationship
from_party_id: "[[parties/jane-smith]]"
to_party_id: "[[parties/john-doe]]"
relationship_type: "PhD Advisor"  # NEW TYPES
relationship_subtype: "Postdoc Advisor"
relationship_strength: "Strong"  # Weak, Medium, Strong
evidence: ["Co-authored 12 papers", "Jane did postdoc in John's lab 2018-2021"]
relationship_start_date: "2018-09-01"
relationship_end_date: "2021-08-31"
current_status: "Former"  # Current, Former
co_author_count: 12
recent_interaction_date: "2024-11-15"
interaction_frequency: "Monthly"
```

**New Relationship Types for BioTech**:
- **Academic**: PhD Advisor, Postdoc Advisor, PhD Student, Postdoc, Collaborator, Co-Author
- **Professional**: Colleague, Former Colleague, Conference Contact, LinkedIn Connection
- **Commercial**: Customer, Prospect, Champion, Decision Maker, Influencer, Blocker
- **Organizational**: Reports To, Manages, Department Head, Lab Manager

**Why This Matters**:
- Warm introductions: "Jane was John's postdoc - ask John to intro"
- Track influence: "John is a thought leader with 45 former postdocs now PIs"
- Career tracking: "Jane moved from MIT → Stanford, stayed in structural biology"
- Co-author networks: "These 12 people always publish together = buying committee"

#### 3.4: Multi-Channel ContactPoint Enhancement

**Enhanced ContactPointEmail** with enrichment tracking:
```yaml
id: cpe_01...
type: ContactPointEmail
party_id: "[[parties/jane-smith]]"
email_address: "jsmith@stanford.edu"
email_domain: "stanford.edu"
email_type: "Institutional"  # NEW: Personal, Institutional, Work, Other

# Email Intelligence
is_academic_email: true
institution_id: "[[organizations/stanford-university]]"
email_changed_from: "jsmith@mit.edu"  # Track institution changes!
email_change_date: "2023-09-01"
email_change_reason: "Institution Change"

# Deliverability Enhanced
is_verified: true
verified_method: "Double Opt-In"
verification_date: "2024-06-15"
bounce_history: []
open_rate: 0.45
click_rate: 0.12
engagement_score: 78

# Enrichment
found_via: "AAAS Conference List"
enriched_from: ["LinkedIn", "ORCID", "Google Scholar"]
enrichment_confidence: "High"
last_enriched: "2025-10-30"
needs_re_enrichment: false
```

**New ContactPoint Type: ContactPointPublication** (track their papers!)
```yaml
id: cpp_01...
type: ContactPointPublication
party_id: "[[parties/jane-smith]]"
publication_type: "Peer-Reviewed Paper"
title: "Novel Cryo-EM Structure of SARS-CoV-2 Spike Protein"
journal: "Nature"
publication_date: "2024-03-15"
doi: "10.1038/s41586-024-12345-6"
pmid: "38234567"
citation_count: 234
is_first_author: true
is_corresponding_author: true
co_authors: ["[[parties/john-doe]]", "[[parties/alice-chen]]"]
research_topics: ["Cryo-EM", "Structural Virology", "SARS-CoV-2"]
demonstrates_expertise: ["Cryo-EM", "Membrane Proteins", "Virology"]
relevance_to_product: "High"  # Does this paper relate to what you sell?
```

**Why This Matters**:
- Track career moves via email changes: "jsmith@mit.edu → jsmith@stanford.edu" (promotion!)
- Warm up cold emails: "I read your Nature paper on Cryo-EM..."
- Segment by expertise: "All first authors on cryo-EM papers in Nature/Science/Cell"
- Time your outreach: "Jane published 3 months ago, probably has new data to analyze"

#### 3.5: Source & Provenance Tracking

**New Entity: PartySource**
```yaml
id: pso_01...
type: PartySource
party_id: "[[parties/jane-smith]]"
source_type: "Conference"  # Conference, Publication, LinkedIn, Referral, Website, Import
source_name: "AAAS Annual Meeting 2024"
source_date: "2024-02-15"
source_url: "https://aaas.org/events/2024"
source_file: "vault/imports/aaas-2024-attendees.csv"
source_confidence: "High"  # High, Medium, Low
source_notes: "Listed as speaker in Session 42: Advances in Cryo-EM"

# Import Metadata
import_batch_id: "batch_2024_02_20_aaas"
import_date: "2024-02-20"
imported_by: "alice@yourcompany.com"
import_method: "CSV Upload"

# Enrichment History
enrichment_attempts: 3
last_enrichment_date: "2025-10-30"
enrichment_sources: ["LinkedIn", "Google Scholar", "ORCID", "Stanford Directory"]
enrichment_success_rate: 0.75
fields_enriched: ["orcid_id", "google_scholar_id", "current_position", "h_index"]
fields_failed: ["total_funding"]
```

**Why This Matters**:
- Recall origin: "How do I know Jane? Oh, she spoke at AAAS 2024"
- Batch operations: "Re-enrich all contacts from AAAS 2024 batch"
- Source quality: "LinkedIn imports have 40% bounce rate, stop using them"
- Audit trail: "This list was imported by Alice on Feb 20"

#### 3.6: Lead Scoring & Engagement Tracking

**New Entity: PartyEngagement**
```yaml
id: pen_01...
type: PartyEngagement
party_id: "[[parties/jane-smith]]"

# Lead Scoring
lead_score: 85  # 0-100
lead_temperature: "Hot"  # Cold, Warm, Hot
last_score_update: "2025-10-30"
score_trend: "Increasing"  # Increasing, Stable, Decreasing

# Scoring Factors
has_funding: true  # +20 points
funding_amount_usd: 1200000
is_pi: true  # +15 points
is_decision_maker: true  # +15 points
uses_relevant_tech: true  # +10 points (uses cryo-EM)
attended_event: true  # +10 points (attended webinar)
opened_emails: 12  # +10 points (high engagement)
visited_website: true  # +5 points
downloaded_resources: true  # +5 points

# Engagement Timeline
first_contact_date: "2024-05-15"
last_contact_date: "2025-10-28"
total_touchpoints: 47
email_opens: 12
email_clicks: 8
webinar_attendances: 3
conference_meetings: 2
phone_calls: 1
demos_attended: 1

# Next Actions
recommended_action: "Schedule Demo"
next_action_date: "2025-11-05"
assigned_to: "[[users/sales-rep-1]]"
pipeline_stage: "Qualified Lead"
estimated_close_date: "2026-Q2"
estimated_deal_size_usd: 250000
```

**Why This Matters**:
- Prioritize outreach: "Show me all Hot leads with >$1M funding"
- Track engagement: "Jane opened 12 emails, clicked 8 - she's interested!"
- Recommend actions: "Jane attended 3 webinars, recommend scheduling demo"
- Forecast revenue: "85-point leads close at 35%, expect $87K from Jane"

---

## New CLI Commands for BioTech Intelligence

### Phase 3 Commands

```bash
# Import bulk contact list from conference
node dist/index.js import-contacts \
  --file "vault/imports/aaas-2024-attendees.csv" \
  --source "AAAS Annual Meeting 2024" \
  --source-type Conference \
  --source-date "2024-02-15"

# Enrich a researcher from public sources
node dist/index.js enrich-researcher pty_01... \
  --sources "orcid,google-scholar,pubmed,linkedin" \
  --save-profile

# Create researcher profile
node dist/index.js new-researcher "Dr. Jane Smith" \
  --email "jsmith@stanford.edu" \
  --institution "Stanford University" \
  --position "Principal Investigator" \
  --research-area "Structural Biology" \
  --orcid "0000-0001-2345-6789"

# Track career move
node dist/index.js update-position pty_01... \
  --new-institution "Stanford University" \
  --new-position "Principal Investigator" \
  --new-email "jsmith@stanford.edu" \
  --old-institution "MIT" \
  --move-date "2023-09-01"

# Add relationship
node dist/index.js add-relationship \
  --from pty_01... \
  --to pty_02... \
  --type "PhD Advisor" \
  --evidence "12 co-authored papers" \
  --dates "2015-2020"

# Score leads
node dist/index.js score-leads \
  --criteria "has_funding,is_pi,attended_event" \
  --threshold 70 \
  --save-results

# Find duplicates
node dist/index.js find-duplicates \
  --method "email,name,orcid" \
  --confidence "high" \
  --suggest-merge
```

---

## New API Endpoints for Intelligence

### Research Intelligence APIs

```bash
# Search researchers by criteria
POST /api/research/search
{
  "research_area": "Structural Biology",
  "institution_type": "R1 University",
  "has_funding": true,
  "min_funding": 500000,
  "position": "Principal Investigator"
}

# Get enrichment data
GET /api/research/enrich?party_id=pty_01&sources=orcid,scholar,linkedin

# Track career move
POST /api/research/career-move
{
  "party_id": "pty_01...",
  "from_institution": "mit",
  "to_institution": "stanford",
  "from_position": "Postdoc",
  "to_position": "PI",
  "move_date": "2023-09-01"
}

# Get relationship network
GET /api/research/network?party_id=pty_01&depth=2&types=coauthor,advisor

# Lead scoring
POST /api/marketing/score
{
  "party_id": "pty_01...",
  "criteria": ["has_funding", "is_pi", "opened_emails"]
}

# Segment builder
POST /api/marketing/segment
{
  "name": "Hot Structural Biology Leads",
  "criteria": {
    "research_area": "Structural Biology",
    "lead_score": { "min": 70 },
    "engagement": { "email_opens": { "min": 5 } }
  }
}
```

---

## Data Sources for Enrichment

### Academic Data Sources (Public APIs)

1. **ORCID API** - Researcher IDs, affiliations, publications
   - API: https://orcid.org/api
   - Free tier: 10,000 requests/day
   - Data: Name, institution, publications, education

2. **PubMed API** - Publications, citations, co-authors
   - API: https://www.ncbi.nlm.nih.gov/home/develop/api/
   - Free, unlimited
   - Data: Papers, authors, citations, journals

3. **Google Scholar** - H-index, citations, recent papers
   - No official API (use serpapi.com)
   - Cost: $50/month for 5K searches
   - Data: H-index, i10-index, total citations

4. **Semantic Scholar API** - Citation networks, paper influence
   - API: https://api.semanticscholar.org
   - Free tier: 1 request/second
   - Data: Citations, references, influence scores

5. **NIH RePORTER** - Grant funding data
   - API: https://api.reporter.nih.gov
   - Free, unlimited
   - Data: Grant amounts, project dates, investigators

6. **LinkedIn API** - Career history, connections
   - Requires partnership
   - Alternative: Manual enrichment + Sales Navigator

7. **Institution Directories** - Faculty listings
   - Web scraping (manual or automated)
   - Data: Current positions, departments, lab pages

### Enrichment Workflow

```
Party Created
    ↓
Email Domain Detected → Identify Institution
    ↓
ORCID Lookup → Get Publications, Affiliations
    ↓
PubMed Lookup → Get Recent Papers, Co-Authors
    ↓
Google Scholar Lookup → Get H-Index, Citations
    ↓
NIH RePORTER Lookup → Get Funding
    ↓
Semantic Scholar Lookup → Get Citation Network
    ↓
ResearcherProfile Created → Lead Score Calculated
```

---

## Marketing Automation Workflows

### Workflow 1: New Researcher Discovered

```
1. Import from Conference List (CSV)
   → Party + Individual + ContactPointEmail created
   → PartySource created (source: "AAAS 2024")

2. Auto-Enrichment Triggered
   → ORCID lookup (gets position, institution)
   → PubMed lookup (gets recent papers)
   → Google Scholar (gets h-index)
   → NIH RePORTER (gets funding)
   → ResearcherProfile created

3. Lead Scoring
   → Calculate lead_score (0-100)
   → Assign lead_temperature (Hot/Warm/Cold)
   → Assign to sales rep if score > 70

4. Initial Email Campaign
   → If consent = NotCaptured, send double opt-in email
   → If opted in, add to "New Researchers" nurture campaign
   → Track opens, clicks, engagement

5. Ongoing Monitoring
   → Re-enrich every 90 days
   → Alert if position changes (career move = opportunity!)
   → Alert if new high-impact paper published
   → Alert if new grant awarded
```

### Workflow 2: Career Move Detected

```
1. Email Change Detected
   jsmith@mit.edu → jsmith@stanford.edu

2. Institution Change Recorded
   → Update Individual.current_institution
   → Create new ContactPointEmail
   → Mark old email as deprecated
   → Update OrganizationProfile (MIT loses 1 researcher, Stanford gains 1)

3. Lead Score Recalculation
   → New PI status = +15 points
   → New lab = likely buying equipment = +20 points
   → Total score: 65 → 85 (Hot lead!)

4. Sales Alert
   → Notify assigned sales rep: "Jane moved to Stanford as new PI"
   → Suggested action: "Congratulate on new position, offer demo"
   → Timing: "Reach out in 3 months (equipment budget)"

5. Marketing Campaign Update
   → Remove from "MIT Researchers" segment
   → Add to "Stanford Researchers" segment
   → Add to "New PIs" segment (special nurture track)
```

### Workflow 3: Co-Author Network Expansion

```
1. New Paper Published (detected via PubMed alert)
   → Jane Smith publishes paper with 8 co-authors

2. Co-Author Extraction
   → Parse co-author list
   → Create Party records for unknown co-authors
   → Create PartyRelationship records (co-author links)

3. Network Expansion
   → 5 of 8 co-authors not in system
   → Create Party + Individual + ContactPointEmail for each
   → Auto-enrich from ORCID/PubMed/Google Scholar
   → Calculate lead scores

4. Relationship Intelligence
   → Jane's co-author network = 47 people
   → 12 are customers
   → 23 are prospects
   → 12 are new discoveries

5. Account-Based Marketing
   → "Jane's lab published with 3 Stanford colleagues"
   → "Target those 3 for joint demo"
   → "Use Jane as reference for warm intro"
```

---

## Technical Implementation Strategy

### Phase 3.A: Foundation Extensions (Weeks 1-3)

**Tasks**:
1. Create ResearcherProfile entity (schema + database + CLI)
2. Create OrganizationProfile entity
3. Extend PartyRelationship with research types
4. Create PartySource entity
5. Create PartyEngagement entity
6. Update database schema with new tables
7. Add indexes for common queries

**Deliverables**:
- [ ] 5 new entity schemas
- [ ] 5 new database tables
- [ ] Updated type system
- [ ] Migration strategy documented

### Phase 3.B: Data Import & Enrichment (Weeks 4-6)

**Tasks**:
1. Build CSV import tool for bulk contact lists
2. Integrate ORCID API for researcher enrichment
3. Integrate PubMed API for publication data
4. Integrate NIH RePORTER for funding data
5. Build enrichment pipeline (scheduled job)
6. Add enrichment CLI commands
7. Create enrichment status dashboard

**Deliverables**:
- [ ] `import-contacts` CLI command
- [ ] `enrich-researcher` CLI command
- [ ] 3 API integrations (ORCID, PubMed, NIH)
- [ ] Enrichment worker process
- [ ] Enrichment logging & monitoring

### Phase 3.C: Intelligence & Scoring (Weeks 7-9)

**Tasks**:
1. Build lead scoring engine
2. Create engagement tracking system
3. Build duplicate detection (fuzzy matching)
4. Create relationship graph queries
5. Build search API for researchers
6. Create segmentation builder
7. Add marketing automation triggers

**Deliverables**:
- [ ] `score-leads` CLI command
- [ ] `find-duplicates` CLI command
- [ ] Research intelligence API endpoints
- [ ] Segmentation API
- [ ] Lead scoring dashboard

### Phase 3.D: Career Tracking & Alerts (Weeks 10-12)

**Tasks**:
1. Build email change detection
2. Create position change tracking
3. Build publication monitoring (PubMed alerts)
4. Create grant award monitoring (NIH alerts)
5. Build sales alert system
6. Create automated re-enrichment (90-day cycle)
7. Add timeline visualization

**Deliverables**:
- [ ] Email change detection
- [ ] Position tracking
- [ ] Alert system (email + API webhooks)
- [ ] Re-enrichment scheduler
- [ ] Career timeline UI

---

## Success Metrics & KPIs

### Database Growth
- **Target**: 10,000 researchers in database by Q2 2026
- **Target**: 500 organizations (universities, biotech, pharma)
- **Target**: 50,000 relationships mapped
- **Target**: 90% enrichment success rate

### Data Quality
- **Target**: <5% duplicate rate
- **Target**: >80% of researchers have ORCID ID
- **Target**: >70% have funding data
- **Target**: >60% have publication data
- **Target**: Email deliverability >95%

### Marketing Effectiveness
- **Target**: 40% email open rate (industry avg: 20%)
- **Target**: 8% email click rate (industry avg: 2%)
- **Target**: 30% consent opt-in rate (double opt-in)
- **Target**: <2% unsubscribe rate

### Sales Intelligence
- **Target**: 80% of Hot leads have complete enrichment
- **Target**: 50% of leads have relationship network mapped
- **Target**: 90% of career moves detected within 30 days
- **Target**: 60% of new papers detected within 7 days

### Compliance
- **Target**: 100% GDPR compliance (consent tracking)
- **Target**: 100% CAN-SPAM compliance (unsubscribe)
- **Target**: 0 data breaches
- **Target**: <24hr response to data access requests

---

## Competitive Moat Analysis

### Why This Becomes Your "Moat"

**1. Network Effects**
- More researchers → Better relationship graphs → More warm intros → More customers → More researchers

**2. Data Depth**
- Track career trajectories others can't
- Know about career moves before competitors
- Understand research networks competitors miss

**3. Enrichment Flywheel**
- Every new paper → New co-authors discovered → New leads
- Every career move → New institution intelligence
- Every grant → New buying signals

**4. Compliance Barrier**
- GDPR/CCPA compliant from day 1
- Competitors doing email blasts get shut down
- You have audit trails, they don't

**5. Time-to-Market Advantage**
- You're building this now
- Takes competitors 1-2 years to catch up
- By then you have 10K researchers, they have 0

### What Competitors Can't Easily Copy

**Hard to Replicate**:
1. **Comprehensive coverage**: Building 10K researcher database takes years
2. **Relationship intelligence**: Mapping co-author networks requires deep analysis
3. **Career tracking**: Detecting position changes requires monitoring + enrichment
4. **Consent management**: GDPR compliance requires complete rebuild for competitors
5. **Salesforce data model**: Few CRMs use Party-centric architecture

**Easy to Copy**:
- Individual API integrations (ORCID, PubMed)
- Basic lead scoring
- Email campaigns

**Verdict**: The moat is the **data depth + relationship graph + compliance**, not the features.

---

## Integration with Existing Party Model

### What Stays the Same
- ✅ Event-sourced architecture
- ✅ Markdown + SQLite dual projections
- ✅ Party/Individual/Organization core entities
- ✅ ContactPoint architecture
- ✅ Consent management
- ✅ CLI commands
- ✅ REST API

### What Gets Extended
- Party → Add research-specific fields
- Individual → Add ResearcherProfile extension
- Organization → Add OrganizationProfile extension
- PartyRelationship → Add research relationship types
- ContactPointEmail → Add enrichment tracking
- New entities: PartySource, PartyEngagement

### Migration Path
1. Existing Party records remain unchanged
2. New ResearcherProfile created for research-focused individuals
3. Existing ContactPointEmail enhanced with enrichment fields
4. Existing organizations get OrganizationProfile extensions
5. No breaking changes to existing APIs

---

## Next Steps

### Immediate Actions (This Week)
1. **Approve this plan** - Review with team, get buy-in
2. **Create sample data** - 10 researcher profiles, 3 organizations
3. **Define prioritization** - Which Phase 3 features are P0/P1/P2?
4. **Identify data sources** - Which APIs to integrate first?
5. **Test import** - Import 100 researchers from a conference list

### Phase 3.A Kickoff (Next Week)
1. Create ResearcherProfile schema
2. Create OrganizationProfile schema
3. Update database with new tables
4. Write CLI command: `new-researcher`
5. Test end-to-end: Create researcher, enrich from ORCID

### First Milestone (End of Month 1)
- 100 researchers imported and enriched
- ORCID + PubMed integration working
- Basic lead scoring operational
- First email campaign sent with full consent tracking

---

## Conclusion: The Strategic Vision

You're not building a CRM. You're building **the Bloomberg Terminal for BioTech sales intelligence**.

**The Opportunity**:
- TechBio/BioTech is $500B+ market
- Genomics/structural biology growing 15% CAGR
- Academic research funding: $50B NIH budget alone
- Every researcher is a potential customer

**The Moat**:
- Comprehensive database (10K researchers)
- Relationship intelligence (50K mapped connections)
- Career tracking (know when postdocs become PIs)
- Compliant marketing (GDPR/CCPA native)
- Salesforce-compatible (enterprises can integrate)

**The Outcome**:
- Sales reps know **exactly** who to call and when
- Marketing campaigns have 2x industry engagement
- Competitors can't replicate your data depth
- Customers stay because your intelligence is irreplaceable
- You can charge premium pricing for premium intelligence

**This isn't just Party Model - it's your competitive advantage.**

---

**Next Action**: Review plan → Prioritize Phase 3 features → Begin implementation

**Timeline**: 12 weeks to Phase 3 complete
**Investment**: 1-2 developers full-time
**ROI**: Moat that competitors need 2+ years to replicate

**Ready to build the moat?** 🚀
