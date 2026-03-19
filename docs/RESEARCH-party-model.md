# Party Model Research

**Date:** 2025-11-01
**Source:** `/home/sness/data/dev/doibio/` Party model implementation
**Purpose:** Understand Party entity for sales4 implementation

## Executive Summary

The **Party Model** is a universal identity abstraction inspired by Salesforce's Cloud Information Model (CIM). It separates **WHO** (identity) from **HOW** (relationship) and provides:

1. **Universal identity** - One entity for person OR organization
2. **Identity resolution** - Merge duplicates across data sources
3. **Stable identity** - Remains constant even as relationships change
4. **Canonical representation** - Single source of truth
5. **Object-channel pattern** - Each Party has its own discussion channel

## Core Concept: Party as Identity Backbone

### What IS a Party?

**Party** = The canonical representation of "who you're dealing with"

- **Person**: Roshan Rao, Alex Rives, Demis Hassabis
- **Organization**: EvolutionaryScale, Meta AI, DeepMind
- **Household**: Smith Family (future)

**From Salesforce CIM**:
> "A unified, in a system, definition of who you are dealing with - e.g. John Doe, Northern Trail Outfitters"

### Why "Party"?

The term comes from legal/business language:
- "A party to a transaction"
- "An interested party"
- "Third-party vendor"

It's **neutral** - not tied to sales, service, marketing, or any specific use case.

### Party vs Contact/Account

| Traditional CRM | Party Model |
|----------------|-------------|
| Contact (person in sales context) | Party (universal identity) |
| Account (company in sales context) | Party (universal identity) |
| Lead (prospective customer) | Party + relationship role |
| Customer (current buyer) | Party + relationship role |

**Key Insight**: Same person/company, different roles/relationships over time!

```
Party: Roshan Rao (stable identity)
  ↓
Roles:
  - Lead (2024-01-15)
  - Customer (2024-06-01)
  - Partner (2024-12-01)
  - Speaker (2025-02-15)
```

## Party Structure

### Base Party Entity

```yaml
# vault/parties/roshan-rao.md
---
id: pty_01k8z0sgzf2258hpac7jtv43j4
type: party
name: Roshan Rao
canonical_name: roshan rao  # Normalized for matching
party_type: Individual  # Individual | Organization | Household

# Identity Resolution
unified_score: 0.95  # Confidence this is correct merge
global_party_id: null  # Cross-system master ID (future)

# Relationships
primary_account_id: null  # Sales account (if applicable)

# Audit
created_at: 2025-11-01T00:00:00.000000Z
updated_at: 2025-11-01T06:00:00.000000Z
---
# Roshan Rao

Research scientist and AI researcher specializing in protein language models.

## Background
- Meta AI Research → EvolutionaryScale
- PhD from Stanford
- Co-author of ESM-2 and ESMFold papers

## Key Projects
- ESM (Evolutionary Scale Modeling) protein models
- Large-scale protein sequence analysis
```

### Individual Entity (Person Details)

```yaml
# vault/individuals/roshan-rao.md
---
id: ind_01k8z0sgzgksjjtpm9ecwp0rdw
type: individual
party_id: '[[parties/roshan-rao]]'  # Links to parent Party

# Name
person_name: Roshan Rao
person_given_name: Roshan
person_middle_name: null
person_family_name: Rao
preferred_name: Rosh

# Demographics
birth_date: null
gender: null
pronoun: He/Him

# Privacy (GDPR/CCPA)
has_opted_out_processing: false
has_opted_out_profiling: false
should_forget: false

# Contact
primary_email: roshan@evolutionaryscale.ai
primary_phone: null

# Visual
photo_url: null
---
# Roshan Rao - Individual Profile

Detailed demographic and personal information.
```

### Organization Entity (Company Details)

```yaml
# vault/organizations/evolutionaryscale-ai.md
---
id: org_01k8z0sgyz3wxgtb7k2fc3fcx3
type: organization
party_id: '[[parties/evolutionaryscale-ai]]'

# Identity
business_name: EvolutionaryScale.ai
legal_name: EvolutionaryScale, Inc.

# Business
industry: Biotechnology
website_url: https://evolutionaryscale.ai
employee_count: 50
annual_revenue_amount: null

# Legal
tax_id: null
incorporation_date: 2023-01-01
incorporation_country: US
---
# EvolutionaryScale.ai

AI research company developing protein design tools.
```

## Identity Resolution

### The Identity Problem

Same person exists across multiple systems:

```
ORCID:         0000-0001-2345-6789
Google Scholar: LasDaRkAAAAJ
GitHub:         rmrao
LinkedIn:       linkedin.com/in/roshan-rao
CRM:            contact_003...
Email:          roshan@evolutionaryscale.ai
```

**Without Party**: 6 separate records, no connection!

**With Party**: All linked to ONE Party via PartyIdentification

### PartyIdentification Entity

```yaml
# vault/party-identifications/roshan-rao-orcid.md
---
id: pid_01k8z0sgzkv75mdw76cvs0jpwg
type: party-identification
party_id: '[[parties/roshan-rao]]'

# The Identifier
identification_number: '0000-0001-2345-6789'
party_identification_type: ORCID
identification_name: ORCID ID

# Matching
confidence_score: 1.0  # 100% confident
match_method: api_verified
source_url: https://orcid.org/0000-0001-2345-6789

# Verification
is_verified: true
is_primary: false
is_active: true
discovered_date: 2025-10-15
last_verified_date: 2025-11-01

# Authority
issuing_authority: ORCID.org
---
# Roshan Rao - ORCID Identification

Links ORCID ID to Party.
```

**Complete Mapping**:

```
Party: pty_abc (Roshan Rao)
  ├─ PartyIdentification: ORCID = "0000-0001-2345-6789"
  ├─ PartyIdentification: GoogleScholar = "LasDaRkAAAAJ"
  ├─ PartyIdentification: GitHub = "rmrao"
  ├─ PartyIdentification: LinkedIn = "roshan-rao"
  └─ PartyIdentification: Email = "roshan@evolutionaryscale.ai"
```

**Obsidian backlinks automatically show all identifications!**

### Identity Resolution Algorithm

**3-Step Matching Process**:

1. **Exact ID Match** (Confidence: 1.0)
   - Match on ORCID, Google Scholar ID, GitHub username
   - No ambiguity - these are globally unique

2. **Exact Email Match** (Confidence: 0.90)
   - Normalized email comparison
   - Handles +addressing: `user+tag@domain.com` → `user@domain.com`

3. **Fuzzy Name + Institution** (Confidence: 0.50-0.80)
   - Levenshtein distance for name similarity
   - Institution context for disambiguation
   - "Roshan Rao @ Stanford" vs "Roshan Rao @ MIT"

**Suggested Actions**:
- **Score >= 0.95**: Auto-merge (very high confidence)
- **Score >= 0.80**: Suggest merge (high confidence)
- **Score >= 0.70**: Manual review (medium confidence)
- **Score < 0.70**: Create new Party (low confidence)

## Object-Channel Pattern

### Every Party Has a Channel

**Critical Architecture Decision**: Each Party entity has its own channel for discussion!

```
Sidebar:
└── PARTIES
    ├── Roshan Rao
    │   └── Channel: #roshan-rao
    │       - Discuss this person
    │       - Notes about interactions
    │       - Meeting summaries
    │       - AI assistance about Roshan
    │
    ├── Alex Rives
    │   └── Channel: #alex-rives
    │       - Collaboration notes
    │       - Paper discussions
    │
    └── EvolutionaryScale
        └── Channel: #evolutionaryscale
            - Company intelligence
            - Deal discussions
            - Competitive analysis
```

**This is like Salesforce Chatter**:
- Every Account has a Chatter feed
- Every Opportunity has a Chatter feed
- Every Contact has a Chatter feed
- **Every object has a discussion channel!**

### Channel Naming Convention

**Pattern**: Channel slug matches party slug

```yaml
# Party
parties/roshan-rao.md → Party ID: pty_abc

# Channel (automatically created)
channels/party-roshan-rao.md → Channel: #roshan-rao
  - Belongs to: [[parties/roshan-rao]]
  - Type: party-channel
  - Purpose: Discuss this Party
```

### Channel Entity for Party

```yaml
# vault/channels/party-roshan-rao.md
---
id: ch_01k8z0sgzd4a8p0x98h5hzydbe
type: channel
channel_type: party-channel  # Special type
name: roshan-rao
display_name: '#roshan-rao'

# Object Relationship
belongs_to_type: party
belongs_to: '[[parties/roshan-rao]]'

# Metadata
created_at: 2025-11-01T00:00:00.000000Z
created_by: '[[users/admin]]'
member_count: 3
message_count: 47
last_message_at: 2025-11-01T06:00:00.000000Z

# Members (who can see this channel)
members:
  - '[[users/alice]]'
  - '[[users/bob]]'
  - '[[ai-assistants/codex]]'
---
# #roshan-rao - Party Channel

Discussion channel for Party: Roshan Rao

## Purpose
- Track interactions with Roshan
- Share notes about meetings
- Collaborate on outreach strategy
- Get AI assistance about Roshan's research

## Instructions (for AI)
When discussing Roshan Rao, provide:
- Context from his research (ESM-2, protein models)
- Connections to EvolutionaryScale
- Relevant publications
- Potential collaboration opportunities
```

### Benefits of Object-Channel Pattern

1. **Contextual Discussion**: All chat about Roshan happens in `#roshan-rao`
2. **Team Collaboration**: Multiple users can discuss same Party
3. **AI Context**: AI knows which Party the conversation is about
4. **Automatic Organization**: No need to tag/categorize messages
5. **Discoverability**: Browse Parties → see all their activity
6. **History**: Full conversation history tied to object

## Party Relationships

### Party → Individual (One-to-One)

```
Party: pty_abc (Roshan Rao)
  └─ Individual: ind_xyz
      - person_name: Roshan Rao
      - demographics
      - privacy settings
```

### Party → Organization (One-to-One)

```
Party: pty_def (EvolutionaryScale)
  └─ Organization: org_ghi
      - business_name: EvolutionaryScale.ai
      - industry: Biotechnology
      - employee_count: 50
```

### Party → Channel (One-to-One)

**NEW!** Each Party gets one discussion channel:

```
Party: pty_abc (Roshan Rao)
  └─ Channel: ch_jkl (#roshan-rao)
      - All messages about Roshan
      - Team collaboration
      - AI assistance
```

### Party → PartyIdentifications (One-to-Many)

```
Party: pty_abc (Roshan Rao)
  ├─ PartyIdentification: ORCID
  ├─ PartyIdentification: Google Scholar
  ├─ PartyIdentification: GitHub
  └─ PartyIdentification: Email
```

### Party → ContactPoints (One-to-Many)

```
Party: pty_abc (Roshan Rao)
  ├─ ContactPointEmail: roshan@evolutionaryscale.ai
  ├─ ContactPointEmail: roshan@gmail.com (personal)
  └─ ContactPointPhone: +1-555-123-4567
```

## Application to sales4

### Sidebar Structure

```
sales4ce Sidebar:

TEXT CHANNELS (General)
  #general

DIRECT MESSAGES
  Alice ↔ Codex (AI)
  Alice ↔ Bob

PARTIES (Object Channels)
  Roshan Rao → #roshan-rao
  Alex Rives → #alex-rives
  EvolutionaryScale → #evolutionaryscale
  Demis Hassabis → #demis-hassabis
  DeepMind → #deepmind
```

### Example Workflow

1. **Create Party**:
   ```
   User creates new Party: "Roshan Rao"
   System creates:
   - vault/parties/roshan-rao.md
   - vault/individuals/roshan-rao.md
   - vault/channels/party-roshan-rao.md (auto)
   ```

2. **Party appears in Sidebar**:
   ```
   PARTIES
     Roshan Rao  ← Click to open #roshan-rao channel
   ```

3. **Open Party Channel**:
   ```
   # #roshan-rao

   Alice: Let's reach out to Roshan about ESM-3 integration
   Bob: Good idea! I saw his latest paper on protein design
   Codex (AI): Roshan's recent work focuses on...
   ```

4. **AI has Context**:
   - AI knows conversation is about Party "Roshan Rao"
   - Can load party details from `vault/parties/roshan-rao.md`
   - Can reference individual details, identifications, contact points
   - Provides contextual assistance

### Party Entity Example

```yaml
# vault/parties/roshan-rao.md
---
id: pty_01k8z0sgzf2258hpac7jtv43j4
type: party
name: Roshan Rao
canonical_name: roshan rao
party_type: Individual

# Identity Resolution
unified_score: 1.0
merge_source_party_ids: []

# Channel
channel_id: '[[channels/party-roshan-rao]]'

# Relationships
individual_id: '[[individuals/roshan-rao]]'
primary_organization: '[[parties/evolutionaryscale-ai]]'

# Metadata
created_at: 2025-11-01T00:00:00.000000Z
updated_at: 2025-11-01T06:00:00.000000Z
---
# Roshan Rao

Research scientist at EvolutionaryScale, expert in protein language models.

## Background
Former Meta AI researcher, co-developed ESM-2 and ESMFold.

## Research Areas
- Protein language models
- Structural biology
- Machine learning for biology

## Key Publications
1. ESM-2 (2022)
2. ESMFold (2023)
3. Biological structure and function emerge from scaling (Nature 2021)

## Contact Information
- Email: roshan@evolutionaryscale.ai
- ORCID: 0000-0001-2345-6789
- GitHub: rmrao

## Opportunities
- Potential collaboration on protein design platform
- Speaker for company webinar?
- Beta tester for new tools
```

## Benefits for sales4

### 1. Unified Identity
- One Party record for "Roshan Rao"
- All identifiers linked via PartyIdentification
- Never duplicate the same person

### 2. Contextual Channels
- `#roshan-rao` channel for all Roshan discussions
- Team collaborates in context
- AI provides Party-specific assistance

### 3. Identity Resolution
- Import from ORCID, Google Scholar, LinkedIn
- Auto-merge duplicates
- Confidence scoring

### 4. Extensibility
- Start with Individuals (researchers)
- Add Organizations (companies)
- Add Households (future)
- Add other object types (Opportunities, Projects, etc.)

### 5. Obsidian Integration
- Graph view shows Party relationships
- Backlinks connect all related entities
- Search across all Party data

## Next Steps

1. Read `RESEARCH-party-model-complete.md` - Full implementation details
2. Read `RESEARCH-party-channel-pattern.md` - Object-channel architecture
3. See `PLAN-party-implementation.md` - Implementation roadmap

## Conclusion

The Party Model provides:
- **Universal identity** abstraction (person OR organization)
- **Identity resolution** across data sources
- **Object-channel pattern** (every Party has a channel)
- **Stable identity** even as relationships change
- **Foundation** for CRM/intelligence features

This is an **idealized and perfected** version of Salesforce's Party model, where:
- Party is first-class (not `Party__c` custom object)
- Every object has a channel (like Chatter)
- Vault architecture (markdown + wikilinks)
- AI-native design
