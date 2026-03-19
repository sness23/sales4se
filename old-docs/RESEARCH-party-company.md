# Salesforce Data Cloud Party Model Research

## Overview

This document explores how Salesforce Data Cloud (formerly Customer 360) models parties, organizations, and their relationships - specifically how they handle the complex web of connections between people, companies, universities, and supervisors.

## Key Concepts

### 1. The Party Data Model

Salesforce Data Cloud uses a **Party-based data model** as the foundation for customer identity. A Party represents any entity that can engage with your business:

- **Individual** - A person (customer, prospect, employee)
- **Organization** - A company, business, or institution
- **Household** - A family unit or group of individuals

**Key insight**: Both people AND companies are modeled as Parties. This creates a unified identity layer.

### 2. Global Party ID (GPID)

The **Global Party ID** is Salesforce's solution to identity resolution across multiple systems.

**How it works:**
- When Data Cloud ingests records from multiple sources (CRM, marketing automation, support systems, external databases)
- Identity Resolution rules match and merge duplicate/related records
- A single **GPID** is assigned to the unified entity
- This GPID becomes the cross-system identifier

**Example:**
```
Source System A: customer_id_12345
Source System B: user_abc789
Source System C: account_xyz456
    ↓ Identity Resolution
Global Party ID: pty_01HMEXZ5KZ2Q9W3N0Y7G8R6KTB
```

### 3. Party Identification

**Party Identification** is a junction object that links external identifiers to a Party.

**Schema:**
- `PartyId` - Links to the Party
- `IdentificationNumber` - The external ID value
- `IdentificationType` - Type of ID (Driver's License, MDM ID, Customer ID, etc.)
- `IssuedByAuthority` - Source system or authority
- `VerificationStatus` - Verified, Unverified, Expired

**Purpose:**
- Enables identity resolution across systems
- Tracks provenance of identifiers
- Supports compliance (GDPR right to erasure)
- Allows many-to-one mapping (multiple IDs → one Party)

**Example:**
```
Party: John Smith (pty_abc123)
  └─ Party Identifications:
      - CRM Contact ID: con_xyz789
      - Email System ID: email_456def
      - Support Ticket ID: ticket_111aaa
      - ORCID: 0000-0001-2345-6789
```

### 4. Unified Individual

A **Unified Individual** is the result of Data Cloud's identity resolution process:

1. **Data Ingestion** - Records flow in from multiple sources
2. **Data Mapping** - Map to Individual + (Contact Point OR Party Identification)
3. **Identity Resolution** - Match rules identify duplicates
4. **Reconciliation** - Merge records with survivorship rules
5. **GPID Assignment** - Create Global Party ID
6. **Unified Profile** - Single view across all sources

**Required mapping:**
- Individual (core attributes: name, demographics)
- PLUS at least one of:
  - Contact Point (email, phone, address)
  - Party Identification (external system ID)

### 5. Account Contact Relationships

Salesforce uses **Account Contact Relationship (ACR)** to model many-to-many relationships between Organizations and Individuals.

**Key features:**
- One Contact (person) can relate to multiple Accounts (companies)
- Each relationship has its own metadata:
  - Role (e.g., "Decision Maker", "PhD Supervisor", "Postdoc Advisor")
  - Start/End dates
  - Is Primary
  - Is Direct/Indirect
  - Custom fields

**Schema:**
```
Account Contact Relationship:
  - AccountId
  - ContactId
  - Roles (picklist: Decision Maker, Influencer, Other)
  - StartDate
  - EndDate
  - IsActive
  - IsDirect
```

**Example:**
```
Dr. Alex Rives (Contact)
  └─ Account Contact Relationships:
      - EvolutionaryScale.ai (Role: Founder, IsPrimary: true)
      - Meta AI Research (Role: Former Employee, EndDate: 2023-12-31)
      - NYU (Role: PhD Graduate, Supervisor: [[contacts/yann-lecun]])
```

## Modeling Companies, Universities, and Supervisors

### How Salesforce Does It

**1. Companies as Organizations (Parties):**
```
Party (pty_evolutionaryscale)
  └─ Organization (org_evolutionaryscale)
      - business_name: "EvolutionaryScale.ai"
      - industry: "Biotechnology"
      - website: "https://evolutionaryscale.ai"
```

**2. Universities as Organizations (Parties):**
```
Party (pty_nyu)
  └─ Organization (org_nyu)
      - business_name: "New York University"
      - organization_type: "Academic Institution"
```

**3. People as Individuals (Parties):**
```
Party (pty_alexrives)
  └─ Individual (ind_alexrives)
      - first_name: "Alex"
      - last_name: "Rives"
      - email: "alex@evolutionaryscale.ai"
```

**4. Relationships via Account Contact Relationship:**
```
AccountContactRelationship:
  - AccountId: acc_evolutionaryscale (EvolutionaryScale.ai)
  - ContactId: con_alexrives (Alex Rives)
  - Role: "Founder"
  - IsPrimary: true

AccountContactRelationship:
  - AccountId: acc_nyu (NYU)
  - ContactId: con_alexrives (Alex Rives)
  - Role: "PhD Graduate"
  - SupervisorContactId: con_yannlecun (custom field)
  - EndDate: 2019-05-15
```

### Key Architectural Patterns

**1. Separation of Party and Entity:**
- Party = identity layer (who they are)
- Organization/Individual = data layer (what we know)

**2. Junction Objects for Relationships:**
- Account Contact Relationship for company-person links
- Custom junction for supervisor-student relationships
- Enables historical tracking (employment history, academic lineage)

**3. Hierarchical Organizations:**
- Salesforce supports Account Hierarchies
- University departments can be child Accounts
- Research labs as child organizations

**4. Contact Points for Communication:**
- Email, Phone, Address as separate objects
- Linked to Party/Individual
- Enables channel preference tracking

## Application to Our Data Model

### Current State

**What we're doing right:**
- ✅ Creating Individual Parties for people
- ✅ Using ULID-based Party IDs with `pty_` prefix
- ✅ Linking ResearcherProfiles to Parties via `party_id`

**What we're missing:**
- ❌ Organizations are NOT being created as Parties
- ❌ Universities/companies stored as text strings instead of entity references
- ❌ No junction objects for employment/academic relationships
- ❌ No Global Party ID for cross-system identity resolution

### Recommended Changes

**1. Create Organization Parties for all institutions:**

```typescript
// Create EvolutionaryScale.ai as Organization Party
const evolutionaryScalePartyId = generateId('pty');
await createEvent('create', 'Party', evolutionaryScalePartyId, {
  id: evolutionaryScalePartyId,
  party_type: 'Organization',
  name: 'EvolutionaryScale.ai',
  global_party_id: null, // Could be populated from external MDM
  type: 'Party'
});

const evolutionaryScaleOrgId = generateId('org');
await createEvent('create', 'Organization', evolutionaryScaleOrgId, {
  id: evolutionaryScaleOrgId,
  party_id: evolutionaryScalePartyId,
  business_name: 'EvolutionaryScale.ai',
  website: 'https://evolutionaryscale.ai',
  industry: 'Biotechnology',
  organization_type: 'Company',
  type: 'Organization'
});
```

**2. Use wikilinks in ResearcherProfile:**

```yaml
---
id: rsp_alexrives
party_id: pty_alexrives
current_institution: "[[organizations/evolutionaryscale]]"
previous_institution: "[[organizations/nyu]]"
phd_supervisor: "[[contacts/yann-lecun]]"
type: ResearcherProfile
---
```

**3. Create AccountContactRelationship entities:**

```typescript
const acrId = generateId('acr');
await createEvent('create', 'AccountContactRelationship', acrId, {
  id: acrId,
  account_id: 'acc_evolutionaryscale',
  contact_id: 'con_alexrives',
  role: 'Founder',
  is_primary: true,
  start_date: '2023-07-01',
  is_active: true,
  type: 'AccountContactRelationship'
});
```

**4. Support Party Identification for external IDs:**

```typescript
// Link ORCID to Party
const partyIdId = generateId('pid');
await createEvent('create', 'PartyIdentification', partyIdId, {
  id: partyIdId,
  party_id: pty_alexrives,
  identification_number: '0000-0001-2345-6789',
  identification_type: 'ORCID',
  issued_by_authority: 'ORCID Registry',
  verification_status: 'Verified',
  type: 'PartyIdentification'
});
```

### Schema Changes Needed

**1. Create AccountContactRelationship.schema.json:**
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["id", "type", "account_id", "contact_id"],
  "properties": {
    "id": {
      "type": "string",
      "pattern": "^acr_[0-9a-z]{26}$"
    },
    "account_id": {
      "type": "string",
      "pattern": "^acc_[0-9a-z]{26}$"
    },
    "contact_id": {
      "type": "string",
      "pattern": "^con_[0-9a-z]{26}$"
    },
    "role": {
      "type": "string",
      "enum": ["Decision Maker", "Employee", "Founder", "PhD Student", "Postdoc", "Supervisor", "Collaborator", "Other"]
    },
    "start_date": { "type": "string", "format": "date" },
    "end_date": { "type": "string", "format": "date" },
    "is_primary": { "type": "boolean" },
    "is_active": { "type": "boolean" }
  }
}
```

**2. Create PartyIdentification.schema.json:**
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["id", "type", "party_id", "identification_number", "identification_type"],
  "properties": {
    "id": {
      "type": "string",
      "pattern": "^pid_[0-9a-z]{26}$"
    },
    "party_id": {
      "type": "string",
      "pattern": "^pty_[0-9a-z]{26}$"
    },
    "identification_number": { "type": "string" },
    "identification_type": {
      "type": "string",
      "enum": ["ORCID", "Google Scholar", "LinkedIn", "Twitter", "GitHub", "Email", "Phone", "Other"]
    },
    "issued_by_authority": { "type": "string" },
    "verification_status": {
      "type": "string",
      "enum": ["Verified", "Unverified", "Expired"]
    }
  }
}
```

**3. Update Party.schema.json:**
```json
{
  "global_party_id": {
    "type": "string",
    "description": "Cross-system unified identifier (e.g., from external MDM or identity resolution)"
  }
}
```

**4. Update ResearcherProfile.schema.json:**
```json
{
  "current_institution": {
    "type": "string",
    "description": "Wikilink to current Organization: [[organizations/slug]]"
  },
  "previous_institution": {
    "type": "string",
    "description": "Wikilink to previous Organization: [[organizations/slug]]"
  },
  "phd_supervisor": {
    "type": "string",
    "description": "Wikilink to supervisor Contact: [[contacts/slug]]"
  },
  "postdoc_supervisor": {
    "type": "string",
    "description": "Wikilink to postdoc supervisor Contact: [[contacts/slug]]"
  }
}
```

## Benefits of This Approach

**1. Identity Resolution:**
- Can unify records from ORCID, Google Scholar, LinkedIn, institutional databases
- Global Party ID enables cross-system tracking
- Party Identification maintains audit trail of all external IDs

**2. Historical Tracking:**
- Account Contact Relationships track employment history
- Start/End dates show career progression
- Can visualize academic lineage (PhD supervisor chains)

**3. Many-to-Many Relationships:**
- Researchers can have multiple affiliations (university + company)
- Can track adjunct positions, advisory roles
- Proper modeling of collaborations across institutions

**4. Data Quality:**
- Wikilinks ensure referential integrity (vault link validator catches broken links)
- Centralized organization records (no duplicate "NYU" vs "New York University")
- Schema validation enforces data consistency

**5. Obsidian Integration:**
- Backlinks show all researchers at an institution
- Graph view visualizes academic/industry networks
- Dataview queries can generate org charts

## References

- [Salesforce Party Overview](https://developer.salesforce.com/docs/platform/data-models/guide/party-overview.html)
- [Party Identification Setup Guide](https://www.salesforceben.com/party-identification-in-data-cloud-your-complete-set-up-guide/)
- [Account Contact Relationships](https://trailhead.salesforce.com/content/learn/modules/accounts_contacts_lightning_experience/understand-account-and-contact-relationships-lightning)
- [Data Cloud Identity Resolution](https://help.salesforce.com/s/articleView?id=sf.c360_a_identity_resolution.htm)

## Next Steps

1. **Create new entity types:**
   - AccountContactRelationship
   - PartyIdentification

2. **Update seed-real.ts:**
   - Create Organization Parties for EvolutionaryScale.ai, Cambridge, Stanford, MIT, NYU
   - Create Organization entities linked to those Parties
   - Create AccountContactRelationships for all scholar-institution links
   - Use proper wikilinks in ResearcherProfile fields

3. **Database schema updates:**
   - Add account_contact_relationships table
   - Add party_identifications table
   - Add indexes for relationship queries

4. **Validation:**
   - Update link validator to check wikilink targets exist
   - Add tests for Party/Organization consistency
   - Validate junction object referential integrity

5. **UI enhancements:**
   - Show employment history in contact detail view
   - Academic lineage visualization (supervisor tree)
   - Institution-based filtering in search/tables

---

**Document created**: 2025-10-31
**Author**: Research based on Salesforce Data Cloud documentation
**Status**: Recommendations pending implementation
