# PLAN: Google Scholar Vault Integration
## Bringing Scholar Data into FS-CRM Party Model

**Date**: October 31, 2025
**Status**: Planning
**Owner**: Engineering Team
**Target**: Import Google Scholar profiles into unified Party-based architecture

---

## Executive Summary

We have access to **~67,000 Google Scholar profiles** in `~/data/vaults/scholarmd/scholars/` containing rich academic data (citations, publications, co-author networks, research interests). This plan outlines how to integrate a subset of these scholars into our FS-CRM system using the **Salesforce Data Cloud 360 Party Model** as our foundation.

**Key Decision**: Scholars will be treated as **Parties** (specifically `Individual` subtypes), linked to existing `ResearcherProfile` entities for CRM intelligence, ensuring full compatibility with Salesforce's identity architecture.

---

## Strategic Context

### The Opportunity

Google Scholar data provides:
- **Identity**: Names, verified emails, institutions, Google Scholar IDs
- **Academic Metrics**: H-index, total citations, publication counts
- **Network Intelligence**: Co-author relationships, research collaborations
- **Content**: Full publication lists with citation counts
- **Research Focus**: Research interest tags

### The Challenge

How do we integrate 67K external scholar records into our existing Party Model without:
1. Creating duplicate identities (scholar vs existing contact/individual)
2. Polluting CRM records with raw import data
3. Breaking Salesforce Data Cloud 360 compatibility
4. Losing the distinction between "data warehouse scholar" and "qualified CRM lead"

---

## Architecture Decision: Party-First Integration

### The Salesforce Data Cloud 360 Party Model

Per `docs/RESEARCH-party-model.md`, Salesforce's identity architecture follows this hierarchy:

```
Party (Universal Identity - WHO)
  ↓
  Individual (Person-specific data)
    ↓
    ResearcherProfile (Academic/CRM intelligence)
      ↓
      ContactPointEmail, ContactPointPhone, etc. (Communication channels)
```

**Key Principles**:
1. **Party = WHO**: The canonical identity (stable across contexts)
2. **Individual = Demographics**: Person-specific attributes
3. **ResearcherProfile = CRM Intelligence**: Sales/marketing enrichment
4. **ContactPoints = HOW**: Communication channels (many-to-one with Party)
5. **PartyIdentification = Cross-System IDs**: Links to external systems

### Decision: Scholars are Individuals (not a separate entity)

**Rationale**:
- Salesforce Data Cloud 360 doesn't have a "Scholar" entity - it uses **Individual** for all people
- Scholars ARE individuals - just individuals with academic attributes
- ResearcherProfile already exists to store academic intelligence
- Party Model provides identity resolution mechanisms (PartyIdentification) to link Google Scholar IDs

**Rejected Alternative**: Creating a separate `Scholar` entity would:
- Break Salesforce compatibility
- Create identity duplication (same person as both Scholar and Individual)
- Require custom identity resolution logic
- Complicate queries ("Is this Individual also a Scholar?")

---

## Proposed Architecture

### Entity Model

```
┌─────────────────────────────────────────────────────────────────┐
│                        GOOGLE SCHOLAR DATA                       │
│                   (~/data/vaults/scholarmd/)                     │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ Import Process
                         ↓
┌─────────────────────────────────────────────────────────────────┐
│                        FS-CRM PARTY MODEL                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Party (pty_...)                                                │
│  └─ partyType: "Individual"                                     │
│  └─ name: "Roshan Rao"                                          │
│  └─ canonicalName: "roshan-rao"                                 │
│                                                                  │
│  PartyIdentification (pyi_...)                                  │
│  └─ partyId: [[parties/roshan-rao]]                             │
│  └─ identificationType: "Google Scholar ID"                     │
│  └─ identificationNumber: "LasDaRkAAAAJ"                        │
│  └─ sourceSystem: "Google Scholar"                              │
│                                                                  │
│  Individual (ind_...)                                           │
│  └─ partyId: [[parties/roshan-rao]]                             │
│  └─ firstName: "Roshan"                                         │
│  └─ lastName: "Rao"                                             │
│  └─ occupation: "Research Scientist"                            │
│  └─ currentEmployerName: "EvolutionaryScale"                    │
│                                                                  │
│  ContactPointEmail (cpe_...)                                    │
│  └─ partyId: [[parties/roshan-rao]]                             │
│  └─ emailAddress: "roshan@evolutionaryscale.ai"                 │
│  └─ isVerified: true                                            │
│  └─ isPrimary: true                                             │
│  └─ emailSource: "Google Scholar Verified"                      │
│                                                                  │
│  ResearcherProfile (rsp_...)  [OPTIONAL - only for leads]      │
│  └─ partyId: [[parties/roshan-rao]]                             │
│  └─ individualId: [[individuals/roshan-rao]]                    │
│  └─ googleScholarId: "LasDaRkAAAAJ"                             │
│  └─ hIndex: 12                                                  │
│  └─ totalCitations: 4412                                        │
│  └─ publicationsCount: 16                                       │
│  └─ primaryResearchArea: "Protein Design"                       │
│  └─ currentInstitution: "EvolutionaryScale"                     │
│  └─ scholarProfileUrl: "https://scholar.doi.bio/LasDaRkAAAAJ"  │
│  └─ researchInterests: ["Protein Design", "Unsupervised..."]   │
│  └─ leadScore: 85                                               │
│  └─ leadTemperature: "Hot"                                      │
│                                                                  │
│  PartySource (pys_...)                                          │
│  └─ partyId: [[parties/roshan-rao]]                             │
│  └─ sourceName: "Google Scholar Import"                         │
│  └─ sourceType: "Data Import"                                   │
│  └─ sourceUrl: "~/data/vaults/scholarmd/scholars/roshan_rao.md"│
│  └─ importedAt: "2025-10-31T12:00:00Z"                          │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Key Design Decisions

**1. Scholar Publications & Co-Authors**

Store in ResearcherProfile as JSON arrays (not separate entities):

```yaml
# ResearcherProfile frontmatter
publications:
  - title: "Evolutionary-scale prediction of atomic-level protein structure"
    authors: "Z Lin, H Akin, R Rao, B Hie..."
    publication: "Science 379 (6637), 1123-1130, 2023"
    citations: 1924
    url: "https://scholar.google.com/citations?..."

coauthors:
  - name: "Alexander Rives"
    scholarId: "abc123"
    link: "[[parties/alexander-rives]]"
  - name: "Tom Sercu"
    scholarId: "def456"
    link: "[[parties/tom-sercu]]"
```

**Why not separate Publication/CoAuthor entities?**
- 67K scholars × 20 publications/scholar = 1.3M publication records
- Publications aren't "ours" - they're external reference data
- Co-author links are best stored as PartyRelationships (when both parties exist in our system)

**2. PartyIdentification for Cross-System Linking**

Per Salesforce's identity resolution model:

```yaml
id: pyi_01k8ve8hcwdg2jx3p0vmxrh2cy
type: PartyIdentification
partyId: "[[parties/roshan-rao]]"
identificationType: "Google Scholar Author ID"
identificationNumber: "LasDaRkAAAAJ"
sourceSystem: "Google Scholar"
issuedByAuthority: "Google Scholar"
verifiedDate: "2025-10-31T12:00:00Z"
```

This enables:
- Deduplication ("Is this existing Individual the same as this scholar?")
- Cross-system identity resolution ("Find the Party for Google Scholar ID X")
- Audit trails ("Where did we get this identity?")

**3. Selective ResearcherProfile Creation**

NOT every scholar gets a ResearcherProfile. Only create ResearcherProfile when:
- Scholar is qualified as a lead (h-index > 15, relevant research area)
- Sales team manually promotes the scholar
- Scholar engages with our marketing (email open, website visit)

**Workflow**:
```
Import Scholar → Party + Individual + ContactPointEmail + PartyIdentification
                 ↓
                 (Scholar browsing/search/filtering)
                 ↓
                 User clicks "Promote to Lead"
                 ↓
                 ResearcherProfile created (with lead scoring, CRM fields)
                 ↓
                 Sales engagement begins
```

---

## Detailed Schema Design

### New vault/ Directories

```
vault/
  parties/               # Party records (WHO - identity)
    roshan-rao.md
    alex-rives.md
  individuals/           # Individual records (person-specific)
    roshan-rao.md
    alex-rives.md
  contact-point-emails/  # Email addresses (communication channels)
    roshan-evolutionaryscale-ai.md
    alex-evolutionaryscale-ai.md
  party-identifications/ # Cross-system IDs (identity resolution)
    roshan-rao-google-scholar.md
    alex-rives-google-scholar.md
  party-sources/         # Source tracking (provenance)
    roshan-rao-google-scholar-import.md
  researcher-profiles/   # Academic/CRM intelligence (OPTIONAL)
    roshan-rao-researcher-profile.md  # Only for qualified leads
```

### Schema: PartyIdentification

**File**: `vault/_schemas/PartyIdentification.schema.json`

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "PartyIdentification.schema.json",
  "title": "PartyIdentification",
  "description": "External identifiers for cross-system identity resolution (Salesforce Data Cloud compatible)",
  "type": "object",
  "required": ["id", "type", "party_id", "identification_type", "identification_number"],
  "properties": {
    "id": {
      "type": "string",
      "pattern": "^pyi_",
      "description": "Unique identifier with pyi_ prefix"
    },
    "type": {
      "const": "PartyIdentification",
      "description": "Entity type"
    },
    "party_id": {
      "type": "string",
      "pattern": "^\\[\\[parties/[a-z0-9-]+\\]\\]$",
      "description": "Link to Party record"
    },
    "identification_type": {
      "type": "string",
      "enum": [
        "Google Scholar Author ID",
        "ORCID",
        "PubMed Author ID",
        "LinkedIn Profile",
        "GitHub Username",
        "NIH RePORTER PI ID",
        "CRM Contact ID",
        "SSN",
        "Driver License",
        "Passport"
      ],
      "description": "Type of identifier"
    },
    "identification_number": {
      "type": "string",
      "description": "The actual ID value (e.g., LasDaRkAAAAJ for Google Scholar)"
    },
    "source_system": {
      "type": "string",
      "description": "System that issued this ID (e.g., Google Scholar, ORCID)"
    },
    "issued_by_authority": {
      "type": "string",
      "description": "Authority that issued this ID"
    },
    "issued_date": {
      "type": "string",
      "format": "date-time",
      "description": "When this ID was issued"
    },
    "expiry_date": {
      "type": "string",
      "format": "date-time",
      "description": "When this ID expires (if applicable)"
    },
    "verified_date": {
      "type": "string",
      "format": "date-time",
      "description": "When we verified this ID is valid"
    },
    "is_verified": {
      "type": "boolean",
      "description": "Whether this ID has been verified"
    },
    "created_at": {
      "type": "string",
      "format": "date-time"
    },
    "updated_at": {
      "type": "string",
      "format": "date-time"
    }
  }
}
```

### Enhanced ResearcherProfile Schema

Update `vault/_schemas/ResearcherProfile.schema.json` to add:

```json
{
  "google_scholar_id": {
    "type": "string",
    "description": "Google Scholar author ID (LasDaRkAAAAJ format)"
  },
  "scholar_profile_url": {
    "type": "string",
    "format": "uri",
    "description": "Link to scholar.doi.bio profile"
  },
  "research_interests": {
    "type": "array",
    "items": { "type": "string" },
    "description": "Research interest tags from Google Scholar"
  },
  "publications": {
    "type": "array",
    "items": {
      "type": "object",
      "properties": {
        "title": { "type": "string" },
        "authors": { "type": "string" },
        "publication": { "type": "string" },
        "year": { "type": "integer" },
        "citations": { "type": "integer" },
        "url": { "type": "string", "format": "uri" }
      }
    },
    "description": "Publication list from Google Scholar"
  },
  "coauthors": {
    "type": "array",
    "items": {
      "type": "object",
      "properties": {
        "name": { "type": "string" },
        "scholar_id": { "type": "string" },
        "party_link": { "type": "string" }
      }
    },
    "description": "Co-author network with Party links (if they exist)"
  },
  "imported_from_scholar": {
    "type": "boolean",
    "description": "Whether this profile was imported from Google Scholar"
  },
  "scholar_data_last_updated": {
    "type": "string",
    "format": "date-time",
    "description": "When Google Scholar data was last refreshed"
  }
}
```

---

## Database Schema

### New Table: party_identifications

```sql
CREATE TABLE IF NOT EXISTS party_identifications (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL DEFAULT 'PartyIdentification',
  party_id TEXT NOT NULL,
  identification_type TEXT NOT NULL,
  identification_number TEXT NOT NULL,
  source_system TEXT,
  issued_by_authority TEXT,
  issued_date TEXT,
  expiry_date TEXT,
  verified_date TEXT,
  is_verified INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (party_id) REFERENCES parties(id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX idx_party_identifications_unique
  ON party_identifications(party_id, identification_type, identification_number);

CREATE INDEX idx_party_identifications_type_number
  ON party_identifications(identification_type, identification_number);

CREATE INDEX idx_party_identifications_party_id
  ON party_identifications(party_id);
```

### Update Table: researcher_profiles

```sql
ALTER TABLE researcher_profiles ADD COLUMN google_scholar_id TEXT;
ALTER TABLE researcher_profiles ADD COLUMN scholar_profile_url TEXT;
ALTER TABLE researcher_profiles ADD COLUMN research_interests TEXT; -- JSON array
ALTER TABLE researcher_profiles ADD COLUMN publications TEXT;       -- JSON array
ALTER TABLE researcher_profiles ADD COLUMN coauthors TEXT;          -- JSON array
ALTER TABLE researcher_profiles ADD COLUMN imported_from_scholar INTEGER DEFAULT 0;
ALTER TABLE researcher_profiles ADD COLUMN scholar_data_last_updated TEXT;

CREATE INDEX idx_researcher_profiles_google_scholar_id
  ON researcher_profiles(google_scholar_id);
```

---

## Import Process

### Phase 1: Selective Import (Recommended Start)

Import a **curated subset** of scholars, not all 67K:

**Criteria for Selection**:
1. H-index > 20 (highly cited researchers)
2. Research areas matching our target market:
   - Structural Biology
   - Protein Design
   - Computational Biology
   - Genomics
   - Bioinformatics
3. Active (publications in last 2 years)
4. Verified email address available

**Expected Volume**: ~1,000-3,000 high-value scholars

### Import Script: `scripts/import-scholars-to-party.ts`

```typescript
import fs from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';
import { idFor, slugify, writeMarkdown } from '../src/index.js';
import { EventLog } from '../src/lib/event-log.js';

const SCHOLARMD_PATH = path.join(process.env.HOME!, 'data/vaults/scholarmd/scholars');
const VAULT_PATH = 'vault';
const eventLog = new EventLog(VAULT_PATH);

interface ScholarMdData {
  author_id: string;
  name: string;
  affiliations?: string;
  email?: string;
  website?: string;
  thumbnail?: string;
  total_articles?: number;
  total_citations?: number;
  h_index?: number;
  i10_index?: number;
  scholar_url?: string;
}

async function importScholar(filePath: string) {
  const content = await fs.readFile(filePath, 'utf-8');
  const { data, content: body } = matter(content);
  const scholar = data as ScholarMdData;

  // Filter: Only import high-value scholars
  if (!scholar.h_index || scholar.h_index < 20) {
    console.log(`⏭️  Skipping ${scholar.name} (h-index too low: ${scholar.h_index})`);
    return;
  }

  // Check if scholar already exists (via PartyIdentification)
  const existing = await checkExistingScholar(scholar.author_id);
  if (existing) {
    console.log(`⏭️  ${scholar.name} already exists as ${existing}`);
    return;
  }

  // Parse name
  const nameParts = parseName(scholar.name);

  // Generate IDs
  const partyId = idFor('party');
  const individualId = idFor('individual');
  const emailId = scholar.email ? idFor('contact-point-email') : null;
  const identificationId = idFor('party-identification');
  const sourceId = idFor('party-source');

  // Create Party
  await eventLog.createEvent('create', 'party', partyId, {
    id: partyId,
    type: 'Party',
    party_type: 'Individual',
    name: scholar.name,
    canonical_name: slugify(scholar.name),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  // Create Individual
  await eventLog.createEvent('create', 'individual', individualId, {
    id: individualId,
    type: 'Individual',
    party_id: `[[parties/${slugify(scholar.name)}]]`,
    first_name: nameParts.firstName,
    last_name: nameParts.lastName,
    person_name: scholar.name,
    occupation: scholar.affiliations,
    current_employer_name: extractInstitution(scholar.affiliations),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  // Create ContactPointEmail (if available)
  if (scholar.email && emailId) {
    await eventLog.createEvent('create', 'contact-point-email', emailId, {
      id: emailId,
      type: 'ContactPointEmail',
      party_id: `[[parties/${slugify(scholar.name)}]]`,
      email_address: scholar.email,
      is_verified: true, // Google Scholar verified
      is_primary: true,
      email_source: 'Google Scholar Verified',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }

  // Create PartyIdentification (Google Scholar ID)
  await eventLog.createEvent('create', 'party-identification', identificationId, {
    id: identificationId,
    type: 'PartyIdentification',
    party_id: `[[parties/${slugify(scholar.name)}]]`,
    identification_type: 'Google Scholar Author ID',
    identification_number: scholar.author_id,
    source_system: 'Google Scholar',
    issued_by_authority: 'Google Scholar',
    is_verified: true,
    verified_date: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  // Create PartySource (provenance tracking)
  await eventLog.createEvent('create', 'party-source', sourceId, {
    id: sourceId,
    type: 'PartySource',
    party_id: `[[parties/${slugify(scholar.name)}]]`,
    source_name: 'Google Scholar Import',
    source_type: 'Data Import',
    source_url: filePath,
    source_channel: 'Batch Import',
    imported_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  console.log(`✅ Imported ${scholar.name} (h-index: ${scholar.h_index})`);
}

function parseName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) {
    return { firstName: parts[0], lastName: '' };
  }
  const lastName = parts.pop()!;
  const firstName = parts.join(' ');
  return { firstName, lastName };
}

function extractInstitution(affiliations?: string): string | undefined {
  if (!affiliations) return undefined;
  // "Research Scientist" → undefined
  // "MIT, Research Scientist" → "MIT"
  const parts = affiliations.split(',');
  return parts.length > 1 ? parts[0].trim() : undefined;
}

async function checkExistingScholar(scholarId: string): Promise<string | null> {
  // Query database for existing PartyIdentification with this Google Scholar ID
  // Returns party_id if found, null otherwise
  // TODO: Implement database query
  return null;
}

// Main execution
async function main() {
  const files = await fs.readdir(SCHOLARMD_PATH);
  const mdFiles = files.filter(f => f.endsWith('.md'));

  console.log(`Found ${mdFiles.length} scholar files`);
  console.log(`Filtering for h-index ≥ 20...`);

  let imported = 0;
  let skipped = 0;

  for (const file of mdFiles) {
    try {
      const result = await importScholar(path.join(SCHOLARMD_PATH, file));
      if (result) imported++;
      else skipped++;
    } catch (err) {
      console.error(`❌ Error importing ${file}:`, err);
    }
  }

  console.log(`\n✅ Import complete!`);
  console.log(`   Imported: ${imported}`);
  console.log(`   Skipped: ${skipped}`);
}

main();
```

**Usage**:
```bash
npm run build
npm run import-scholars

# Then process events and sync to database
npm run process-events
npm run sync-files
```

### Phase 2: Promotion to ResearcherProfile

When a scholar becomes a qualified lead, promote them:

```typescript
// CLI command: promote-scholar
async function promoteScholarToLead(scholarId: string) {
  // 1. Find Party by Google Scholar ID
  const identification = db.prepare(`
    SELECT party_id FROM party_identifications
    WHERE identification_type = 'Google Scholar Author ID'
    AND identification_number = ?
  `).get(scholarId);

  if (!identification) {
    throw new Error(`Scholar ${scholarId} not found`);
  }

  // 2. Check if ResearcherProfile already exists
  const existing = db.prepare(`
    SELECT id FROM researcher_profiles WHERE party_id = ?
  `).get(identification.party_id);

  if (existing) {
    console.log(`✓ ResearcherProfile already exists: ${existing.id}`);
    return existing.id;
  }

  // 3. Get scholar data from scholarmd
  const scholarData = await loadScholarDataFromVault(scholarId);

  // 4. Create ResearcherProfile with scholar data
  const researcherProfileId = idFor('researcher-profile');

  await eventLog.createEvent('create', 'researcher-profile', researcherProfileId, {
    id: researcherProfileId,
    type: 'ResearcherProfile',
    party_id: identification.party_id,
    individual_id: identification.party_id.replace('parties/', 'individuals/'),
    google_scholar_id: scholarId,
    h_index: scholarData.h_index,
    total_citations: scholarData.total_citations,
    publications_count: scholarData.total_articles,
    scholar_profile_url: scholarData.scholar_url,
    research_interests: scholarData.research_interests,
    publications: scholarData.publications,
    coauthors: scholarData.coauthors,
    imported_from_scholar: true,
    scholar_data_last_updated: new Date().toISOString(),
    lead_score: calculateLeadScore(scholarData),
    lead_temperature: 'Warm',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  console.log(`✅ Promoted scholar to lead: ${researcherProfileId}`);
  return researcherProfileId;
}
```

---

## Identity Resolution & Deduplication

### Problem: Avoiding Duplicate Identities

**Scenario**: You import Roshan Rao from Google Scholar, but he might already exist in your CRM as a Contact with email `roshan@evolutionaryscale.ai`.

### Solution: Multi-Step Identity Resolution

**Step 1: Check PartyIdentification** (Exact Match)
```sql
SELECT party_id FROM party_identifications
WHERE identification_type = 'Google Scholar Author ID'
AND identification_number = 'LasDaRkAAAAJ';
```

**Step 2: Check ContactPointEmail** (Email Match)
```sql
SELECT party_id FROM contact_point_emails
WHERE email_address = 'roshan@evolutionaryscale.ai';
```

**Step 3: Fuzzy Name Match** (Low Confidence)
```sql
SELECT party_id, name FROM parties
WHERE party_type = 'Individual'
AND name LIKE '%Roshan%Rao%';
```

**Resolution Logic**:
```typescript
async function resolveOrCreateParty(scholar: ScholarMdData): Promise<string> {
  // Step 1: Exact Google Scholar ID match
  const byScholarId = await findPartyByScholarId(scholar.author_id);
  if (byScholarId) {
    console.log(`✓ Found existing party by Scholar ID: ${byScholarId}`);
    return byScholarId;
  }

  // Step 2: Email match (if verified)
  if (scholar.email) {
    const byEmail = await findPartyByEmail(scholar.email);
    if (byEmail) {
      console.log(`✓ Found existing party by email: ${byEmail}`);
      // Link Scholar ID to existing party
      await createPartyIdentification(byEmail, scholar.author_id);
      return byEmail;
    }
  }

  // Step 3: Fuzzy name match (requires manual review)
  const candidates = await findPartiesByFuzzyName(scholar.name);
  if (candidates.length > 0) {
    console.warn(`⚠️  Possible duplicates for ${scholar.name}:`);
    candidates.forEach(c => console.warn(`   - ${c.id}: ${c.name}`));
    // TODO: Implement manual review workflow
  }

  // No match found - create new Party
  return await createNewPartyFromScholar(scholar);
}
```

---

## API Endpoints

### GET /api/parties/search

Search across parties with Google Scholar data:

```typescript
app.get('/api/parties/search', (req, res) => {
  const { q, h_index_min, research_area, has_email } = req.query;

  let sql = `
    SELECT p.*, pi.identification_number as scholar_id, rp.h_index, rp.total_citations
    FROM parties p
    LEFT JOIN party_identifications pi
      ON p.id = pi.party_id AND pi.identification_type = 'Google Scholar Author ID'
    LEFT JOIN researcher_profiles rp
      ON p.id = rp.party_id
    WHERE p.party_type = 'Individual'
  `;

  const params: any[] = [];

  if (q) {
    sql += ' AND p.name LIKE ?';
    params.push(`%${q}%`);
  }

  if (h_index_min) {
    sql += ' AND rp.h_index >= ?';
    params.push(parseInt(h_index_min));
  }

  if (has_email) {
    sql += ` AND EXISTS (
      SELECT 1 FROM contact_point_emails cpe
      WHERE cpe.party_id = p.id
    )`;
  }

  sql += ' ORDER BY rp.h_index DESC NULLS LAST LIMIT 100';

  const results = db.prepare(sql).all(...params);
  res.json(results);
});
```

### POST /api/scholars/:id/promote

Promote a scholar (by Google Scholar ID) to a ResearcherProfile:

```typescript
app.post('/api/scholars/:id/promote', async (req, res) => {
  try {
    const researcherProfileId = await promoteScholarToLead(req.params.id);
    res.json({
      success: true,
      researcher_profile_id: researcherProfileId
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
```

---

## CLI Commands

```bash
# Import scholars from scholarmd vault (h-index ≥ 20)
npm run import-scholars

# Import specific scholar by file
npm run import-scholar -- ~/data/vaults/scholarmd/scholars/roshan_rao.md

# Promote scholar to ResearcherProfile (by Google Scholar ID)
node dist/index.js promote-scholar LasDaRkAAAAJ

# Search for scholars
node dist/index.js search-scholars --h-index-min 30 --research-area "Protein Design"

# Link existing party to Google Scholar ID (manual resolution)
node dist/index.js link-scholar-id pty_abc123 LasDaRkAAAAJ
```

---

## Migration Plan

### Week 1: Schema & Infrastructure

- [ ] Add `party-identification` entity type to `Kind` enum
- [ ] Create `PartyIdentification.schema.json`
- [ ] Add `party_identifications` table to database schema
- [ ] Update `src/lib/database.ts` with `applyCreatePartyIdentification`
- [ ] Add `party-identifications/` directory to vault
- [ ] Update `ResearcherProfile.schema.json` with scholar fields

### Week 2: Import Script Development

- [ ] Write `scripts/import-scholars-to-party.ts`
- [ ] Test with 10 sample scholars from scholarmd
- [ ] Implement identity resolution logic
- [ ] Test deduplication (import same scholar twice)
- [ ] Implement error handling and logging

### Week 3: Import Execution

- [ ] Run full import on filtered scholars (h-index ≥ 20)
- [ ] Review import logs for errors
- [ ] Manually resolve ambiguous matches
- [ ] Verify data quality (spot-check 50 random imports)
- [ ] Process events and sync to database

### Week 4: API & CLI

- [ ] Implement `/api/parties/search` with Google Scholar filters
- [ ] Implement `/api/scholars/:id/promote` endpoint
- [ ] Add CLI commands: `promote-scholar`, `search-scholars`, `link-scholar-id`
- [ ] Test promotion workflow (scholar → ResearcherProfile)
- [ ] Document workflows in CLAUDE.md

### Week 5: Testing & Validation

- [ ] Test identity resolution with known duplicates
- [ ] Test PartyIdentification queries
- [ ] Verify ContactPointEmail linkage
- [ ] Test ResearcherProfile creation from scholar data
- [ ] Validate Salesforce Data Cloud 360 compatibility

---

## Success Metrics

**Import Success**:
- [ ] 1,000-3,000 scholars imported (h-index ≥ 20)
- [ ] <5% duplicate parties created
- [ ] 100% have PartyIdentification with Google Scholar ID
- [ ] 80%+ have verified email ContactPoints
- [ ] 100% linked to Individual records

**Identity Resolution**:
- [ ] 95%+ accurate deduplication (no false positives)
- [ ] Ambiguous matches flagged for manual review
- [ ] PartyIdentification queries return in <50ms

**API Performance**:
- [ ] Party search returns in <200ms
- [ ] Scholar promotion completes in <500ms
- [ ] Deduplication checks complete in <100ms

**Salesforce Compatibility**:
- [ ] Party model matches Data Cloud 360 DMOs
- [ ] PartyIdentification supports identity resolution rulesets
- [ ] ContactPoints follow standard schema
- [ ] Can export to Salesforce Data Cloud format

---

## Risks & Mitigations

### Risk 1: Mass Duplication

**Risk**: Import creates 1,000 duplicate parties that already exist.

**Mitigation**:
- Implement identity resolution BEFORE import
- Dry-run mode: log matches without creating records
- Manual review workflow for ambiguous matches
- Rollback script to delete imported parties

### Risk 2: Email Outdated

**Risk**: Google Scholar emails are from 2020, researcher has moved institutions.

**Mitigation**:
- Tag ContactPointEmail with `email_source: "Google Scholar Verified 2020"`
- Add `verified_date` field
- Enrich with current email from LinkedIn/institution directory
- Show "Email may be outdated" warning in UI

### Risk 3: Salesforce Incompatibility

**Risk**: Our Party Model diverges from Salesforce, breaks Data Cloud export.

**Mitigation**:
- Follow Salesforce DMO schemas strictly
- Use PartyIdentification for all external IDs (standard pattern)
- Test export to Salesforce Data Cloud format
- Document any deviations from standard

### Risk 4: Performance Degradation

**Risk**: 3,000 new parties slow down queries.

**Mitigation**:
- Index `party_identifications(identification_type, identification_number)`
- Index `parties(party_type)`
- Index `researcher_profiles(google_scholar_id)`
- Implement pagination (limit/offset)
- Cache frequently accessed scholars

---

## Future Enhancements

### Phase 2: Full Scholar Vault (67K scholars)

After validating with 1,000-3,000 high-value scholars:
- Import remaining scholars (h-index < 20)
- Implement scholar-app for browsing/searching
- Add co-author network visualization
- Build "Find peripheral influencers" feature

### Phase 3: Multi-Source Identity Resolution

Link scholars to other systems:
- ORCID IDs via PartyIdentification
- NIH RePORTER PI IDs
- LinkedIn profiles
- GitHub accounts
- PubMed Author IDs

### Phase 4: Automatic Enrichment

Periodically refresh scholar data:
- Re-scrape Google Scholar for citation updates
- Monitor for institution changes
- Track career progression (postdoc → PI → biotech)
- Alert when scholar moves to target company

---

## Recommendations

**Start Small**: Import 100 scholars first, validate the process, then scale to 1,000-3,000.

**Prioritize Quality Over Quantity**: Better to have 1,000 high-quality, deduplicated Party records than 5,000 messy ones.

**Follow Salesforce Standards**: PartyIdentification is the key - use it for ALL external system IDs, not just Google Scholar.

**Manual Review is Okay**: For ambiguous matches, flag for human review rather than auto-creating duplicates.

**Document Provenance**: Always create PartySource records so you know where each Party came from.

---

## Conclusion

This plan integrates Google Scholar data into FS-CRM using the **Salesforce Data Cloud 360 Party Model** as the foundation. By treating scholars as **Individuals** with **PartyIdentifications**, we maintain compatibility with Salesforce's identity architecture while enabling powerful academic intelligence use cases.

**Key Benefits**:
1. **No Entity Duplication**: Scholars ARE individuals, not a separate entity
2. **Cross-System Identity**: PartyIdentification enables linking to ORCID, LinkedIn, etc.
3. **Salesforce Compatible**: Follows Data Cloud 360 DMO standards
4. **Scalable**: Start with 1,000 scholars, grow to 67,000 if needed
5. **Deduplicated**: Multi-step identity resolution prevents duplicates
6. **Auditable**: PartySource tracks provenance of every import

**Next Steps**:
1. Review and approve this plan
2. Implement Week 1 (schema & infrastructure)
3. Import 100 test scholars and validate
4. Scale to 1,000-3,000 high-value scholars
5. Build promotion workflows and API endpoints

---

**Timeline**: 5 weeks
**Effort**: 1 developer, 80-100 hours
**Expected Output**: 1,000-3,000 scholar-sourced Party records with full identity resolution
