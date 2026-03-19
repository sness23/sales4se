# RESEARCH: Scholar Data Integration

## Overview

We have discovered a rich dataset of **~67,000 scholar profiles** in `~/data/vaults/scholarmd/scholars/` that contains Google Scholar data including citation metrics, publication lists, research interests, and co-author networks. This document investigates how to integrate this data into our FS-CRM system.

## Current State

### Scholar Data Source (`~/data/vaults/scholarmd/scholars/`)

**Volume:** 67,000 scholar markdown files

**Format:** Markdown files with YAML frontmatter + formatted body

**Example:** `roshan_rao.md`

```yaml
---
author_id: LasDaRkAAAAJ
name: Roshan Rao
affiliations: Research Scientist
email: Verified email at evolutionaryscale.ai
website: http://rmrao.github.io/
thumbnail: https://scholar.googleusercontent.com/citations?view_op=view_photo&user=LasDaRkAAAAJ&citpid=1
total_articles: 16
total_citations: 4412
h_index: 12
i10_index: 13
scholar_url: https://scholar.doi.bio/LasDaRkAAAAJ
tags:
  - scholar
  - researcher
---

# Roshan Rao

## Profile

**Affiliations:** Research Scientist
**Email:** Verified email at evolutionaryscale.ai
**Website:** [http://rmrao.github.io/](http://rmrao.github.io/)
**Scholar Profile:** [https://scholar.doi.bio/LasDaRkAAAAJ](https://scholar.doi.bio/LasDaRkAAAAJ)

### Citation Metrics
- **Total Citations:** 4,412 (4,406 since 2019)
- **h-index:** 12 (12 since 2019)
- **i10-index:** 13 (13 since 2019)
- **Public Access:** 7/7 (100%)

### Research Interests
- [[research/protein_design|Protein Design]]
- [[research/unsupervised_learning|Unsupervised Learning]]

### Related Authors (Co-author Network)
- [[scholars/tom_sercu|Tom Sercu]]
- [[scholars/alexander_rives|Alexander Rives]]
- [[scholars/john_canny|John Canny]]
- [[scholars/neil_thomas|Neil Thomas]]
- ... (20 total)

## Publications (16 total)

### 1. Evolutionary-scale prediction of atomic-level protein structure with a language model
**Authors:** Z Lin, H Akin, R Rao, B Hie, Z Zhu, W Lu, N Smetanin, R Verkuil, O Kabeli, ...
**Publication:** Science 379 (6637), 1123-1130, 2023
**Citations:** 1924
[View on Google Scholar](https://scholar.google.com/citations?...)

### 2. Evaluating protein transfer learning with TAPE
**Authors:** R Rao, N Bhattacharya, N Thomas, Y Duan, P Chen, J Canny, P Abbeel, ...
**Publication:** Advances in neural information processing systems 32, 2019
**Citations:** 854
[View on Google Scholar](https://scholar.google.com/citations?...)

... (14 more publications)
```

**Key Data Points in Scholar Files:**
- `author_id` - Google Scholar ID (unique identifier)
- `name` - Full name
- `affiliations` - Current institution/role
- `email` - Verified email (if available)
- `website` - Personal/lab website
- `thumbnail` - Profile photo URL
- `total_articles` - Publication count
- `total_citations` - Total citations
- `h_index` - H-index metric
- `i10_index` - i10-index metric
- `scholar_url` - Link to scholar.doi.bio profile
- **Research Interests** - Tagged topics (linked to research/ namespace)
- **Related Authors** - Co-author network (linked to scholars/ namespace)
- **Publications** - Full publication list with titles, authors, venues, citations, URLs

### Existing CRM System

**Entity Model:** Event-sourced architecture with:
- `vault/parties/` - Generic party records (universal)
- `vault/individuals/` - Person-specific data
- `vault/researcher-profiles/` - Academic/research intelligence

**Current Researcher Profile Schema:** `vault/_schemas/ResearcherProfile.schema.json`

Existing fields include:
- Links to `party_id` and `individual_id`
- Academic identifiers: `orcid_id`, `google_scholar_id`, `pubmed_author_id`
- Position data: `current_position`, `current_institution`, `current_department`
- Research areas: `primary_research_area`, `secondary_research_areas`, `techniques_used`
- Citation metrics: `h_index`, `total_citations`, `publications_count`
- Funding: `active_grants`, `total_funding_usd`, `funding_sources`
- Lab info: `has_own_lab`, `lab_size`, `lab_budget_usd`
- Marketing engagement: `lead_score`, `lead_temperature`, `last_engagement_date`

**Current State:** Only 2 researcher profiles exist (roshan-rao, alex-rives)

## Analysis: Should We Create New Entity Type or Use researcher-profile?

### Option 1: New Entity Type `scholar` (vault/scholars/)

**Pros:**
- Clean separation: Scholar data is read-only imported data, ResearcherProfile is CRM-enriched data
- Scholar files contain unique data: full publication lists, co-author networks, research interest tags
- 67K scholars vs 2 researcher profiles - different scales
- Source data has different purpose: academic discovery vs sales intelligence
- Avoids polluting CRM records with raw import data

**Cons:**
- Creates duplicate records: same person in both `scholars/` and `researcher-profiles/`
- Need to manage sync/linking between two entities
- Increases complexity of data model
- Need new entity type, schema, CLI commands, API endpoints, database table

### Option 2: Extend `researcher-profile` (vault/researcher-profiles/)

**Pros:**
- Single source of truth per researcher
- ResearcherProfile schema already has fields for most scholar data
- Natural fit: both are academic intelligence
- Simpler queries: one entity to search
- Existing infrastructure (API, database, validation)

**Cons:**
- Mixes imported data with manually enriched data
- Schema needs new fields for publications, co-authors, research interests
- May become bloated with 67K records
- Loses distinction between "raw scholar data" and "CRM-qualified lead"

### Option 3: Hybrid Approach (RECOMMENDED)

**Architecture:**
```
scholar (vault/scholars/)
  ↓ (imports from scholarmd, read-only cache)
  ↓ (referenced by)
researcher-profile (vault/researcher-profiles/)
  ↓ (extends with CRM intelligence)
  ↓ (linked to)
party → individual → contacts, activities, opportunities
```

**How It Works:**
1. **Scholar Entity:** Import all 67K scholars as read-only reference data
   - Store full Google Scholar data (publications, citations, co-authors)
   - Acts as "data warehouse" of academic profiles
   - ID prefix: `sch_` (e.g., `sch_01hmexz5kz2q9w3n0y7g8r6ktb`)
   - Keyed by `author_id` (Google Scholar ID)

2. **ResearcherProfile Entity:** Create when scholar becomes a lead/prospect
   - Links to scholar: `scholar_id: "[[scholars/roshan-rao]]"`
   - Adds CRM-specific fields: `lead_score`, `lead_temperature`, `last_engagement_date`
   - Adds sales intelligence: funding, lab size, equipment budget, conference attendance
   - Only created for qualified leads (maybe 500-1000 out of 67K)

3. **Workflow:**
   ```
   Import 67K scholars → Scholar records created in vault/scholars/
                         ↓
   User browses/searches scholars
                         ↓
   User marks scholar as "Lead" → ResearcherProfile created
                                   Individual created
                                   Party created
                         ↓
   User adds engagement data → ResearcherProfile enriched
                         ↓
   User creates Opportunity → Linked to Party
   ```

**Benefits:**
- **Separation of concerns:** Scholar = data warehouse, ResearcherProfile = CRM entity
- **Scale-appropriate:** 67K scholars (read-only) vs 500 active researcher profiles (read-write)
- **No duplication of frontmatter:** Scholar stores publications/citations, ResearcherProfile stores lead data
- **Clear workflows:** Import scholars → Qualify → Create researcher profile → Sales engagement
- **Rich queries:** "Show all scholars in Structural Biology with h-index > 20" (search scholars), then "Which are already leads?" (check researcher-profiles)

**Trade-offs:**
- More entities to manage (but worth it for clarity)
- Need linking logic (scholar_id field in ResearcherProfile)
- Two-step process to create sales lead (import scholar → create researcher profile)

## Recommended Implementation

### 1. Create New `scholar` Entity Type

**Entity Definition:**

```typescript
// src/index.ts
type Kind =
  // ... existing types
  "scholar" |  // NEW: Google Scholar import
  "researcher-profile" | "organization-profile" | "party-source" | "party-engagement";

const KIND_DIR: Record<Kind, string> = {
  // ... existing mappings
  scholar: "scholars",  // NEW
  "researcher-profile": "researcher-profiles",
  // ...
};
```

**ID Prefix:** `sch_` (e.g., `sch_01k8ve8hcwdg2jx3p0vmxrh2cy`)

**File Naming:** Use `author_id` as slug (e.g., `LasDaRkAAAAJ.md` or slugified name `roshan-rao.md`)

### 2. Create Scholar Schema

**File:** `vault/_schemas/Scholar.schema.json`

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "Scholar.schema.json",
  "title": "Scholar",
  "description": "Google Scholar profile data (read-only import from scholarmd)",
  "type": "object",
  "required": ["id", "type", "author_id", "name"],
  "properties": {
    "id": {
      "type": "string",
      "pattern": "^sch_",
      "description": "Unique identifier with sch_ prefix"
    },
    "type": {
      "const": "Scholar",
      "description": "Entity type identifier"
    },
    "author_id": {
      "type": "string",
      "description": "Google Scholar author ID (unique key)"
    },
    "name": {
      "type": "string",
      "description": "Full name of scholar"
    },
    "affiliations": {
      "type": "string",
      "description": "Current institution and role"
    },
    "email": {
      "type": "string",
      "format": "email",
      "description": "Verified email from Google Scholar"
    },
    "website": {
      "type": "string",
      "format": "uri",
      "description": "Personal or lab website"
    },
    "thumbnail": {
      "type": "string",
      "format": "uri",
      "description": "Profile photo URL from Google Scholar"
    },
    "total_articles": {
      "type": "integer",
      "minimum": 0,
      "description": "Total number of publications"
    },
    "total_citations": {
      "type": "integer",
      "minimum": 0,
      "description": "Total citation count"
    },
    "h_index": {
      "type": "integer",
      "minimum": 0,
      "description": "H-index metric"
    },
    "i10_index": {
      "type": "integer",
      "minimum": 0,
      "description": "i10-index metric (publications with 10+ citations)"
    },
    "scholar_url": {
      "type": "string",
      "format": "uri",
      "description": "Link to scholar.doi.bio profile"
    },
    "research_interests": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Research interest tags (e.g., Protein Design, Unsupervised Learning)"
    },
    "related_authors": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Co-author network as array of scholar links: [[scholars/slug]]"
    },
    "publications": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "title": { "type": "string" },
          "authors": { "type": "string" },
          "publication": { "type": "string" },
          "citations": { "type": "integer" },
          "url": { "type": "string", "format": "uri" }
        },
        "required": ["title"]
      },
      "description": "Full publication list with citation counts"
    },
    "imported_at": {
      "type": "string",
      "format": "date-time",
      "description": "Timestamp when scholar was imported"
    },
    "source_file": {
      "type": "string",
      "description": "Original file path in scholarmd vault"
    },
    "created_at": {
      "type": "string",
      "format": "date-time"
    },
    "updated_at": {
      "type": "string",
      "format": "date-time"
    }
  },
  "additionalProperties": true
}
```

### 3. Update ResearcherProfile Schema

**Add new field to link to Scholar:**

```json
{
  "scholar_id": {
    "type": "string",
    "pattern": "^sch_",
    "description": "Link to Scholar record: [[scholars/slug]]"
  }
}
```

This allows ResearcherProfile to reference the full Google Scholar data without duplicating it.

### 4. Database Schema

**New Table:** `scholars`

```sql
CREATE TABLE scholars (
  id TEXT PRIMARY KEY,                    -- sch_01k8ve8hcwdg2jx3p0vmxrh2cy
  type TEXT NOT NULL DEFAULT 'Scholar',
  author_id TEXT UNIQUE NOT NULL,         -- LasDaRkAAAAJ (Google Scholar ID)
  name TEXT NOT NULL,
  affiliations TEXT,
  email TEXT,
  website TEXT,
  thumbnail TEXT,
  total_articles INTEGER DEFAULT 0,
  total_citations INTEGER DEFAULT 0,
  h_index INTEGER DEFAULT 0,
  i10_index INTEGER DEFAULT 0,
  scholar_url TEXT,
  research_interests TEXT,                -- JSON array
  related_authors TEXT,                   -- JSON array
  publications TEXT,                      -- JSON array
  imported_at TEXT,
  source_file TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX idx_scholars_author_id ON scholars(author_id);
CREATE INDEX idx_scholars_h_index ON scholars(h_index DESC);
CREATE INDEX idx_scholars_citations ON scholars(total_citations DESC);
CREATE INDEX idx_scholars_name ON scholars(name);
```

**Update Table:** `researcher_profiles`

```sql
ALTER TABLE researcher_profiles ADD COLUMN scholar_id TEXT;
CREATE INDEX idx_researcher_profiles_scholar_id ON researcher_profiles(scholar_id);
```

### 5. Import Script

**File:** `src/scripts/import-scholars.ts`

```typescript
import fs from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';
import { slugify, idFor, writeMarkdown } from '../index.js';

const SCHOLARMD_DIR = path.join(process.env.HOME!, 'data/vaults/scholarmd/scholars');
const VAULT_DIR = 'vault';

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
  tags?: string[];
}

async function importScholars(limit?: number) {
  const files = await fs.readdir(SCHOLARMD_DIR);
  const mdFiles = files.filter(f => f.endsWith('.md'));

  console.log(`Found ${mdFiles.length} scholar files`);

  const toImport = limit ? mdFiles.slice(0, limit) : mdFiles;

  for (const file of toImport) {
    try {
      const filePath = path.join(SCHOLARMD_DIR, file);
      const content = await fs.readFile(filePath, 'utf-8');
      const { data, content: body } = matter(content);

      const scholarData = data as ScholarMdData;

      // Create Scholar record
      const scholar = {
        id: idFor('scholar'),
        type: 'Scholar',
        author_id: scholarData.author_id,
        name: scholarData.name,
        affiliations: scholarData.affiliations,
        email: scholarData.email,
        website: scholarData.website,
        thumbnail: scholarData.thumbnail,
        total_articles: scholarData.total_articles || 0,
        total_citations: scholarData.total_citations || 0,
        h_index: scholarData.h_index || 0,
        i10_index: scholarData.i10_index || 0,
        scholar_url: scholarData.scholar_url,
        research_interests: extractResearchInterests(body),
        related_authors: extractRelatedAuthors(body),
        publications: extractPublications(body),
        imported_at: new Date().toISOString(),
        source_file: filePath,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const slug = slugify(scholarData.name);
      const destPath = path.join(VAULT_DIR, 'scholars', `${slug}.md`);

      await writeMarkdown(destPath, scholar, body);

      console.log(`✓ Imported ${scholarData.name} (${scholarData.author_id})`);
    } catch (err) {
      console.error(`✗ Failed to import ${file}:`, err);
    }
  }
}

function extractResearchInterests(body: string): string[] {
  // Parse "### Research Interests" section
  const match = body.match(/### Research Interests\n\n([\s\S]*?)\n\n###/);
  if (!match) return [];

  const lines = match[1].trim().split('\n');
  return lines
    .filter(line => line.startsWith('- [[research/'))
    .map(line => {
      const m = line.match(/\[\[research\/[^|]+\|([^\]]+)\]\]/);
      return m ? m[1] : '';
    })
    .filter(Boolean);
}

function extractRelatedAuthors(body: string): string[] {
  // Parse "### Related Authors" section
  const match = body.match(/### Related Authors\n\n([\s\S]*?)\n\n##/);
  if (!match) return [];

  const lines = match[1].trim().split('\n');
  return lines
    .filter(line => line.startsWith('- [[scholars/'))
    .map(line => {
      const m = line.match(/\[\[scholars\/([^\]|]+)/);
      return m ? `[[scholars/${m[1]}]]` : '';
    })
    .filter(Boolean);
}

function extractPublications(body: string): any[] {
  // Parse "## Publications" section
  const match = body.match(/## Publications \(\d+\)\n\n([\s\S]*)/);
  if (!match) return [];

  const pubSections = match[1].split(/\n---\n/);

  return pubSections.map(section => {
    const titleMatch = section.match(/### \d+\. (.+)\n/);
    const authorsMatch = section.match(/\*\*Authors:\*\* (.+)\n/);
    const publicationMatch = section.match(/\*\*Publication:\*\* (.+)\n/);
    const citationsMatch = section.match(/\*\*Citations:\*\* (\d+)/);
    const urlMatch = section.match(/\[View on Google Scholar\]\((.+?)\)/);

    return {
      title: titleMatch?.[1] || '',
      authors: authorsMatch?.[1] || '',
      publication: publicationMatch?.[1] || '',
      citations: citationsMatch ? parseInt(citationsMatch[1], 10) : 0,
      url: urlMatch?.[1] || '',
    };
  }).filter(pub => pub.title);
}

// Run import
const args = process.argv.slice(2);
const limit = args[0] === '--limit' ? parseInt(args[1], 10) : undefined;

importScholars(limit);
```

**Usage:**

```bash
# Import first 10 scholars (for testing)
npm run import-scholars -- --limit 10

# Import all 67,000 scholars (will take ~30-60 minutes)
npm run import-scholars
```

### 6. CLI Commands

```bash
# Create scholar record manually
node dist/index.js new scholar "Roshan Rao" --author-id LasDaRkAAAAJ --h-index 12

# Promote scholar to researcher profile (creates Party, Individual, ResearcherProfile)
node dist/index.js promote scholar sch_01k8ve8hcwdg2jx3p0vmxrh2cy

# Search scholars
node dist/index.js search scholars --h-index ">20" --research-area "Protein Design"

# Link existing researcher profile to scholar
node dist/index.js link researcher-profile rsp_01k8ve8hcwdg2jx3p0vmxrh2cy --scholar sch_abc123
```

### 7. API Endpoints

```typescript
// GET /api/scholars - List all scholars with filtering
app.get('/api/scholars', (req, res) => {
  const { h_index_min, research_area, limit = 100, offset = 0 } = req.query;

  let sql = 'SELECT * FROM scholars WHERE 1=1';
  const params: any[] = [];

  if (h_index_min) {
    sql += ' AND h_index >= ?';
    params.push(h_index_min);
  }

  if (research_area) {
    sql += ' AND research_interests LIKE ?';
    params.push(`%${research_area}%`);
  }

  sql += ' ORDER BY total_citations DESC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  const scholars = db.prepare(sql).all(...params);
  res.json(scholars);
});

// GET /api/scholars/:id - Get scholar by ID
app.get('/api/scholars/:id', (req, res) => {
  const scholar = db.prepare('SELECT * FROM scholars WHERE id = ?').get(req.params.id);
  if (!scholar) return res.status(404).json({ error: 'Scholar not found' });
  res.json(scholar);
});

// GET /api/scholars/:id/network - Get co-author network
app.get('/api/scholars/:id/network', (req, res) => {
  const scholar = db.prepare('SELECT * FROM scholars WHERE id = ?').get(req.params.id);
  if (!scholar) return res.status(404).json({ error: 'Scholar not found' });

  const relatedAuthors = JSON.parse(scholar.related_authors || '[]');
  const network = relatedAuthors.map((link: string) => {
    const slug = link.match(/\[\[scholars\/([^\]]+)\]\]/)?.[1];
    return db.prepare('SELECT * FROM scholars WHERE id LIKE ?').get(`%${slug}%`);
  }).filter(Boolean);

  res.json({ scholar, network });
});

// POST /api/scholars/:id/promote - Promote scholar to researcher profile
app.post('/api/scholars/:id/promote', async (req, res) => {
  const scholar = db.prepare('SELECT * FROM scholars WHERE id = ?').get(req.params.id);
  if (!scholar) return res.status(404).json({ error: 'Scholar not found' });

  // Create Party → Individual → ResearcherProfile
  const partyId = idFor('party');
  const individualId = idFor('individual');
  const researcherProfileId = idFor('researcher-profile');

  // Create records via event log...
  // (implementation details omitted)

  res.json({
    party_id: partyId,
    individual_id: individualId,
    researcher_profile_id: researcherProfileId
  });
});
```

### 8. Frontend: Scholar Browser

**New App:** `scholars-app/` - Browse and search 67K scholars

**Features:**
- **Search:** By name, research area, institution, h-index range
- **Filters:** h-index > X, citations > Y, research interests
- **Sort:** By citations, h-index, publication count
- **Co-author network visualization:** D3.js graph of related authors
- **Promote to Lead:** Button to create ResearcherProfile from Scholar

**Key Views:**
1. **Scholar List:** Paginated table with search/filter
2. **Scholar Detail:** Full profile with publications, metrics, co-authors
3. **Network View:** Interactive graph showing co-author connections
4. **Comparison:** Side-by-side comparison of 2-4 scholars

## Data Quality Considerations

### Scholar Data Quality

**Strengths:**
- 67K profiles = massive coverage
- Google Scholar IDs = unique keys (no duplicates)
- Citation metrics = objective, verifiable
- Co-author networks = high value for influence mapping
- Publications = complete academic history

**Weaknesses:**
- Email addresses may be outdated (verified at time of scrape)
- Affiliations may be outdated (people change institutions)
- Research interests are user-provided tags (inconsistent)
- No funding data (need to enrich from NIH RePORTER, NSF)
- No lab size, equipment, tech stack (need LinkedIn, institution directories)

**Enrichment Strategy:**
1. Import scholars as-is (read-only cache)
2. When promoted to ResearcherProfile, enrich with:
   - NIH RePORTER for grants
   - LinkedIn for current position
   - Institution directories for lab info
   - Semantic Scholar for recent publications

### Deduplication

**Problem:** Scholar may already exist as ResearcherProfile with different name/slug

**Solutions:**
- Match by `google_scholar_id` field in ResearcherProfile
- Match by email address
- Fuzzy name matching with Levenshtein distance
- Manual review UI: "This scholar may match existing researcher profile X"

**Workflow:**
```typescript
async function promoteScholarToLead(scholarId: string) {
  const scholar = getScholar(scholarId);

  // Check for existing researcher profile
  const existing = db.prepare(`
    SELECT * FROM researcher_profiles
    WHERE google_scholar_id = ? OR email = ?
  `).get(scholar.author_id, scholar.email);

  if (existing) {
    // Link scholar to existing researcher profile
    return linkScholarToResearcher(scholarId, existing.id);
  } else {
    // Create new Party → Individual → ResearcherProfile
    return createNewResearcherProfile(scholar);
  }
}
```

## Migration Plan

### Phase 1: Schema & Infrastructure (Week 1)

1. Add `scholar` to `Kind` type and `KIND_DIR` mapping
2. Create `vault/_schemas/Scholar.schema.json`
3. Add `scholars` table to database schema
4. Update `src/lib/database.ts` with `applyCreateScholar`, `applyUpdateScholar`
5. Add `scholar_id` field to ResearcherProfile schema

### Phase 2: Import Script (Week 1-2)

1. Write `src/scripts/import-scholars.ts`
2. Test import with 10 scholars
3. Fix parsing issues (publications, co-authors, research interests)
4. Run full import of 67K scholars (expect 30-60 minutes)
5. Verify data quality (spot-check 100 random scholars)

### Phase 3: API & CLI (Week 2)

1. Add CLI commands: `new scholar`, `promote scholar`, `search scholars`
2. Add API endpoints: `/api/scholars`, `/api/scholars/:id`, `/api/scholars/:id/promote`
3. Add deduplication logic to promotion workflow
4. Test API with Postman/Insomnia

### Phase 4: Frontend (Week 3-4)

1. Create `scholars-app/` Vite app
2. Build scholar list with search/filter
3. Build scholar detail page
4. Build co-author network visualization (D3.js)
5. Add "Promote to Lead" button
6. Connect to API

### Phase 5: Integration (Week 4)

1. Link existing `researcher-profiles/roshan-rao-researcher-profile.md` to scholar
2. Test workflows: search scholars → promote → create opportunity
3. Document workflows in `CLAUDE.md`
4. Train team on new features

## Use Cases

### 1. Peripheral Influencer Discovery

**Goal:** Find peripheral influencers (Simon, Derek from VISION docs) who can recommend our platform to target researchers

**Workflow:**
```typescript
// 1. Find target researcher (Roshan Rao)
const roshan = searchScholars({ name: "Roshan Rao" })[0];

// 2. Get co-author network
const coAuthors = getScholarNetwork(roshan.id);

// 3. Filter for peripheral influencers
const peripheral = coAuthors.filter(scholar => {
  // NOT in same research area (e.g., Simon is finance, Derek is general biochem)
  const isDifferentField = !scholar.research_interests.some(interest =>
    roshan.research_interests.includes(interest)
  );

  // BUT has high h-index (credible)
  const isCredible = scholar.h_index > 15;

  // AND has recent publications (active)
  const isActive = scholar.total_articles > 5;

  return isDifferentField && isCredible && isActive;
});

// 4. Promote peripheral influencers to leads
peripheral.forEach(scholar => promoteScholarToLead(scholar.id));

// 5. Target them with content on Hacker News, Nature News, etc.
```

**Expected Output:**
- List of 10-20 peripheral influencers per target researcher
- These become leads in ResearcherProfile with `lead_score` and `lead_temperature`
- Can be added to campaigns, email sequences, ad audiences

### 2. Citation Network Analysis

**Goal:** Find the most influential researchers in a field

**Workflow:**
```typescript
// Find scholars in Structural Biology with h-index > 30
const influencers = searchScholars({
  research_area: "Structural Biology",
  h_index_min: 30,
  limit: 100,
});

// Rank by total citations
influencers.sort((a, b) => b.total_citations - a.total_citations);

// Create campaign targeting top 20
const campaign = createCampaign({
  name: "Structural Biology Influencers Q1 2025",
  target_audience: influencers.slice(0, 20).map(s => s.id),
});
```

### 3. Co-author Recommendation Engine

**Goal:** When a researcher signs up, recommend their co-authors to also sign up

**Workflow:**
```typescript
// User signs up: roshan@evolutionaryscale.ai
const user = getUserByEmail("roshan@evolutionaryscale.ai");

// Find matching scholar
const scholar = searchScholars({ email: user.email })[0];

if (scholar) {
  // Get co-authors
  const coAuthors = getScholarNetwork(scholar.id);

  // Send email: "We see you worked with Alexander Rives, Tom Sercu, ... Would they be interested?"
  sendCoAuthorRecommendationEmail(user, coAuthors);
}
```

### 4. Lead Scoring

**Goal:** Automatically score leads based on academic metrics

**Workflow:**
```typescript
function calculateLeadScore(scholarId: string): number {
  const scholar = getScholar(scholarId);

  let score = 0;

  // H-index (0-40 points)
  score += Math.min(scholar.h_index * 2, 40);

  // Citations (0-30 points)
  if (scholar.total_citations > 10000) score += 30;
  else if (scholar.total_citations > 5000) score += 20;
  else if (scholar.total_citations > 1000) score += 10;

  // Publications (0-20 points)
  score += Math.min(scholar.total_articles, 20);

  // Research area match (0-10 points)
  const targetAreas = ["Structural Biology", "Protein Design", "Computational Biology"];
  if (scholar.research_interests.some(interest => targetAreas.includes(interest))) {
    score += 10;
  }

  return Math.min(score, 100);
}
```

## Risks & Mitigations

### Risk 1: Import Failures

**Risk:** Import script fails on malformed scholar files

**Mitigation:**
- Wrap each file import in try-catch
- Log failures to `import-errors.log`
- Continue importing remaining files
- Review errors and fix parsing logic

### Risk 2: Database Size

**Risk:** 67K scholars = large database, slow queries

**Mitigation:**
- Add indexes on `h_index`, `total_citations`, `name`, `author_id`
- Use pagination (limit/offset) in API
- Consider full-text search (SQLite FTS5) for name/research interest queries
- Archive old/inactive scholars (h_index < 5, no publications in 5 years)

### Risk 3: Stale Data

**Risk:** Scholar data becomes outdated (citations, affiliations)

**Mitigation:**
- Add `last_refreshed` field
- Build re-scraper to update scholar data from Google Scholar
- Run monthly refresh job
- Show "Last updated: 3 months ago" in UI

### Risk 4: Duplicate Records

**Risk:** Scholar and ResearcherProfile have conflicting data

**Mitigation:**
- Scholar = read-only source of truth for Google Scholar data
- ResearcherProfile = augments with CRM data, doesn't override
- UI shows both: "Scholar data (from Google Scholar)" vs "CRM data (manually enriched)"
- Clear precedence: Scholar data used for citations/publications, ResearcherProfile used for lead scoring/engagement

### Risk 5: Co-author Link Resolution

**Risk:** `[[scholars/tom_sercu]]` link may not match imported filename

**Mitigation:**
- Normalize slugs during import (all lowercase, hyphens)
- Build link validator: check all `[[scholars/*]]` links resolve
- Fallback: search by name if link fails
- Manual resolution UI for broken links

## Success Metrics

**Import Success:**
- 67K scholars imported successfully (>99% success rate)
- <1% parse errors (publications, co-authors)
- All author_id values unique (no duplicates)
- 80%+ of scholars have co-author links

**API Performance:**
- Scholar search returns in <200ms (with indexes)
- Scholar detail page loads in <100ms
- Co-author network API returns in <500ms

**User Adoption:**
- 50+ researchers promoted to leads in first month
- 10+ campaigns created targeting scholars
- 5+ opportunities created from scholar-sourced leads

**Data Quality:**
- 90%+ of promoted scholars successfully linked (no duplicates)
- 80%+ of co-author links resolve correctly
- <5% of scholars reported as incorrect/outdated

## Conclusion

**Recommendation: Implement Hybrid Approach (Option 3)**

Create a new `scholar` entity type for the 67K Google Scholar profiles, while keeping the existing `researcher-profile` entity for CRM-qualified leads. This provides:

1. **Clear separation:** Scholar = data warehouse, ResearcherProfile = CRM entity
2. **Scale-appropriate:** 67K read-only scholars vs 500 active leads
3. **Rich workflows:** Import → Browse → Qualify → Promote → Engage
4. **No duplication:** Scholar stores academic data, ResearcherProfile stores sales intelligence
5. **Powerful queries:** "Find peripheral influencers in X field" or "Top 100 most cited researchers in Y area"

This architecture enables the peripheral influencer strategy from `docs/VISION-peripheral-influencers.md`: we can now discover Simon (adjacent professional) and Derek (broad specialist) by analyzing co-author networks and research interest diversity.

**Next Steps:**
1. User approval of this approach
2. Implement Phase 1 (schema & infrastructure)
3. Run Phase 2 (import 67K scholars)
4. Build Phase 3-4 (API, CLI, frontend)
5. Deploy and iterate

**Estimated Timeline:** 4 weeks for full implementation
**Estimated Effort:** 1 developer, 80-100 hours
**Estimated ROI:** Unlock 67K potential leads, enable peripheral influencer targeting
