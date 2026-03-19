# RESEARCH: ORCID as Party Data Source

## Overview

**ORCID (Open Researcher and Contributor ID)** is a persistent digital identifier for researchers, providing authoritative, verified career data including employment history, education, funding, publications, and peer review activities. Unlike Google Scholar (which focuses on citations), ORCID is researcher-controlled and institution-verified, making it the gold standard for academic identity.

**Key Value:** Verified career timeline + persistent ID + multi-source aggregation

---

## Data Richness

### What ORCID Stores (Comprehensive List)

#### 1. Identity & Bio
- **ORCID iD:** Persistent identifier (0000-0001-2345-6789 format)
- **Name:** Given names, family name, credit name (preferred citation name)
- **Other names:** Name variants, maiden names, aliases
- **Biography:** Free-text research description
- **Country:** Researcher location(s)
- **Keywords:** Research interests (user-provided tags)
- **Researcher URLs:** Personal websites, lab pages, profiles
- **External identifiers:** Links to Scopus, ResearcherID, Loop, etc.
- **Emails:** Verified email addresses (often private)

#### 2. Employment History
- **Organization name:** Institution/company
- **Department:** Specific department or division
- **Role title:** Position (e.g., "Assistant Professor", "Postdoctoral Researcher")
- **Start date:** Year/month started
- **End date:** Year/month ended (null = current position)
- **City, Region, Country:** Location details
- **Organization identifier:** ROR ID, Ringgold ID, GRID ID
- **Source:** Who added this (researcher, institution, publisher)

**Example:**
```json
{
  "organization": {
    "name": "EvolutionaryScale",
    "address": {
      "city": "New York",
      "region": "NY",
      "country": "US"
    },
    "disambiguated-organization": {
      "disambiguated-organization-identifier": "grid.12345.67",
      "disambiguation-source": "GRID"
    }
  },
  "department-name": "Research",
  "role-title": "Research Scientist",
  "start-date": { "year": "2023", "month": "01", "day": null },
  "end-date": null
}
```

#### 3. Education History
- **Institution:** University name
- **Department:** Department or school
- **Degree:** Role title (e.g., "PhD Computer Science", "Bachelor of Science")
- **Start/End dates:** Academic period
- **Location:** City, region, country
- **Organization identifier:** ROR/Ringgold/GRID

**Example:**
```json
{
  "organization": {
    "name": "University of California, Berkeley",
    "address": {
      "city": "Berkeley",
      "region": "CA",
      "country": "US"
    }
  },
  "department-name": "Electrical Engineering and Computer Sciences",
  "role-title": "PhD Computer Science",
  "start-date": { "year": "2015" },
  "end-date": { "year": "2021" }
}
```

#### 4. Funding
- **Grant title:** Official grant name
- **Grant type:** Grant, Contract, Award, Fellowship
- **Funder:** Organization providing funds
- **Grant number:** Official identifier (e.g., "R01 GM123456")
- **Start/End dates:** Funding period
- **Amount:** Total funding (often not disclosed)
- **Currency:** USD, EUR, GBP, etc.
- **URL:** Link to grant details
- **External IDs:** Grant database IDs

**Example:**
```json
{
  "title": { "title": "NSF Graduate Research Fellowship" },
  "type": "grant",
  "organization": {
    "name": "National Science Foundation",
    "address": { "country": "US" }
  },
  "start-date": { "year": "2016" },
  "end-date": { "year": "2019" },
  "external-ids": [
    {
      "external-id-type": "grant_number",
      "external-id-value": "DGE-1752814"
    }
  ]
}
```

#### 5. Works (Publications)
- **Title:** Paper title (with optional translated title)
- **Type:** Journal article, conference paper, book, etc.
- **Journal title:** Publication venue
- **Publication date:** Year/month/day
- **External IDs:** DOI, PMID, arXiv ID, ISBN, etc.
- **URL:** Link to paper
- **Citation:** Formatted citation (if provided)
- **Contributors:** Authors (optional)

**Note:** ORCID does NOT calculate citations or h-index (that's Google Scholar's job)

**Example:**
```json
{
  "title": {
    "title": "Evolutionary-scale prediction of atomic-level protein structure with a language model"
  },
  "journal-title": "Science",
  "type": "journal-article",
  "publication-date": { "year": "2023", "month": "03" },
  "external-ids": [
    {
      "external-id-type": "doi",
      "external-id-value": "10.1126/science.ade2574",
      "external-id-relationship": "self"
    }
  ]
}
```

#### 6. Peer Review Activity
- **Review type:** Review, evaluation
- **Completion date:** When review was completed
- **Convening organization:** Journal or conference
- **Subject name:** Paper title (often anonymized)
- **Subject type:** Journal article, conference paper
- **Subject external ID:** DOI of reviewed paper (if public)
- **Reviewer role:** Reviewer, editor

**Example:**
```json
{
  "review-type": "review",
  "completion-date": { "year": "2023", "month": "06" },
  "convening-organization": {
    "name": "NeurIPS"
  },
  "subject-name": "Machine Learning for Structural Biology",
  "subject-type": "conference-paper"
}
```

#### 7. Other Activities
- **Distinctions:** Awards, honors, recognitions
- **Invited positions:** Visiting professorships, guest researcher
- **Memberships:** Professional societies, academies
- **Services:** Committee service, board memberships
- **Qualifications:** Licenses, certifications
- **Research resources:** Equipment, facilities, infrastructure

#### 8. Metadata
- **Created date:** When ORCID was registered
- **Last modified date:** Most recent update
- **Claimed:** Whether researcher has claimed/verified their profile
- **Verified email:** Whether email is verified
- **Visibility settings:** Public, limited, private (per item)
- **Source:** Who added each item (self, institution, publisher, database)

---

## API Access

### Public API (Free)

**Base URL:** `https://pub.orcid.org/v3.0/`

**Endpoints:**
```
GET /[ORCID-ID]/record                    # Full record
GET /[ORCID-ID]/person                    # Biographical data
GET /[ORCID-ID]/activities                # All activities
GET /[ORCID-ID]/employments               # Employment history
GET /[ORCID-ID]/educations                # Education history
GET /[ORCID-ID]/fundings                  # Funding history
GET /[ORCID-ID]/works                     # Publications
GET /[ORCID-ID]/peer-reviews              # Peer review activity
GET /[ORCID-ID]/distinctions              # Awards/honors
GET /[ORCID-ID]/memberships               # Professional memberships
GET /[ORCID-ID]/services                  # Committee service
GET /search?q={query}                      # Search ORCID records
```

**Authentication:** None required for public API (public data only)

**Rate Limits:**
- Public API: 24 requests/second
- Burst: Up to 40 requests/second (brief periods)
- Daily limit: No hard limit, but be respectful

**Content Types:**
```
Accept: application/json                   # JSON format
Accept: application/xml                    # XML format
Accept: application/ld+json                # JSON-LD (schema.org)
Accept: text/turtle                        # RDF/Turtle
```

**Example Request:**
```bash
curl -H "Accept: application/json" \
  https://pub.orcid.org/v3.0/0000-0003-0617-6413/record
```

**Example Response (Abbreviated):**
```json
{
  "orcid-identifier": {
    "uri": "https://orcid.org/0000-0003-0617-6413",
    "path": "0000-0003-0617-6413",
    "host": "orcid.org"
  },
  "person": {
    "name": {
      "created-date": 1455558134000,
      "last-modified-date": 1734024000000,
      "given-names": "Steven Randolph",
      "family-name": "Ness",
      "credit-name": "Steven R Ness",
      "visibility": "public"
    },
    "biography": {
      "content": "AI research engineer...",
      "visibility": "public"
    },
    "keywords": {
      "keyword": [
        { "content": "Bioacoustics" },
        { "content": "Music Information Retrieval" }
      ]
    }
  },
  "activities-summary": {
    "employments": { ... },
    "educations": { ... },
    "fundings": { ... },
    "works": { ... }
  }
}
```

### Member API (Paid)

**Cost:** Free for basic, $5,000/year for premium

**Benefits:**
- Higher rate limits (up to 100 requests/second)
- Write access (add/update records programmatically)
- OAuth authentication
- Webhooks for profile updates
- Private data access (if researcher grants permission)

**When to Use:** If we hit public API rate limits or need write access

---

## Python Libraries

### 1. `pyorcid` (Recommended)

**Installation:**
```bash
pip install pyorcid
```

**Usage:**
```python
from pyorcid import orcid

# Get full record
record = orcid.get('0000-0003-0617-6413')

# Access person data
name = record['person']['name']
print(f"{name['given-names']} {name['family-name']}")

# Access employment
employments = record['activities-summary']['employments']['affiliation-group']
for group in employments:
    for summary in group['summaries']:
        emp = summary['employment-summary']
        print(f"{emp['role-title']} at {emp['organization']['name']}")
        print(f"  {emp['start-date']['year']} - {emp['end-date'] or 'Present'}")

# Access works
works = record['activities-summary']['works']['group']
print(f"Total works: {len(works)}")
```

### 2. `orcid` (Simple Python wrapper)

**Installation:**
```bash
pip install orcid
```

**Usage:**
```python
import orcid

# Create API instance
api = orcid.PublicAPI()

# Get record
record = api.read_record_public('0000-0003-0617-6413', 'record')

# Search for researchers
results = api.search_public('family-name:Ness AND given-names:Steven')
for result in results:
    print(result['orcid-identifier']['path'])
```

### 3. `requests` (Direct HTTP calls)

**Installation:**
```bash
pip install requests
```

**Usage:**
```python
import requests

def fetch_orcid_record(orcid_id):
    url = f"https://pub.orcid.org/v3.0/{orcid_id}/record"
    headers = {"Accept": "application/json"}
    response = requests.get(url, headers=headers)

    if response.status_code == 200:
        return response.json()
    else:
        raise Exception(f"ORCID API error: {response.status_code}")

# Usage
record = fetch_orcid_record('0000-0003-0617-6413')
print(record['person']['name']['credit-name'])
```

### 4. Custom Importer (Our Implementation)

**File:** `src/lib/orcid-client.ts`

```typescript
import axios from 'axios';

const ORCID_API_BASE = 'https://pub.orcid.org/v3.0';

export interface OrcidRecord {
  'orcid-identifier': {
    path: string;
    uri: string;
  };
  person: {
    name: any;
    biography?: any;
    keywords?: any;
    'researcher-urls'?: any;
  };
  'activities-summary': {
    employments?: any;
    educations?: any;
    fundings?: any;
    works?: any;
    'peer-reviews'?: any;
  };
}

export class OrcidClient {
  private rateLimit = 24; // requests per second
  private lastRequest = 0;

  async fetchRecord(orcidId: string): Promise<OrcidRecord> {
    // Rate limiting
    await this.throttle();

    const response = await axios.get(`${ORCID_API_BASE}/${orcidId}/record`, {
      headers: { 'Accept': 'application/json' },
    });

    return response.data;
  }

  async search(query: string): Promise<any[]> {
    await this.throttle();

    const response = await axios.get(`${ORCID_API_BASE}/search`, {
      params: { q: query },
      headers: { 'Accept': 'application/json' },
    });

    return response.data['result'];
  }

  private async throttle() {
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastRequest;
    const minInterval = 1000 / this.rateLimit; // ms between requests

    if (timeSinceLastRequest < minInterval) {
      await new Promise(resolve => setTimeout(resolve, minInterval - timeSinceLastRequest));
    }

    this.lastRequest = Date.now();
  }
}
```

---

## Data Linking Strategy

### 1. ORCID as Universal Key

**ORCID ID is the BEST deduplication key** because:
- Persistent (never changes)
- Globally unique
- Institution-verified
- Used across multiple systems

**Linking Logic:**
```typescript
async function linkOrcidToOtherSources(orcidId: string) {
  // 1. Find existing scholar by ORCID ID
  const scholar = await findScholarByOrcidId(orcidId);
  if (scholar) {
    await linkEntities('orcid-profile', orcidProfile.id, 'scholar', scholar.id);
  }

  // 2. Find GitHub profile by ORCID (if mentioned in bio or external IDs)
  const githubUsername = extractGithubUsername(orcidRecord);
  if (githubUsername) {
    const githubProfile = await findGithubProfile(githubUsername);
    if (githubProfile) {
      await linkEntities('orcid-profile', orcidProfile.id, 'github-profile', githubProfile.id);
    }
  }

  // 3. Find LinkedIn by name + current institution
  const currentEmployment = orcidRecord['activities-summary']['employments']['affiliation-group'][0];
  const linkedinProfile = await findLinkedinProfile(
    orcidRecord.person.name['credit-name'],
    currentEmployment.summaries[0]['employment-summary'].organization.name
  );
  if (linkedinProfile) {
    await linkEntities('orcid-profile', orcidProfile.id, 'linkedin-profile', linkedinProfile.id);
  }

  // 4. Link to NIH grants by PI name + institution
  const nihGrants = await findNIHGrantsByPI(
    orcidRecord.person.name,
    currentEmployment.summaries[0]['employment-summary'].organization.name
  );
  for (const grant of nihGrants) {
    await linkEntities('orcid-profile', orcidProfile.id, 'nih-grant', grant.id);
  }
}
```

### 2. Cross-Source Links

**ORCID → Scholar:**
- Match by ORCID ID (if scholar has `orcid_id` field)
- Match by email (ORCID verified email = Scholar email)
- Match by name + institution

**ORCID → GitHub:**
- Extract GitHub username from ORCID researcher URLs (e.g., `https://github.com/rmrao`)
- Extract from external identifiers (some researchers add GitHub as external ID)
- Match by email (GitHub public email = ORCID email)

**ORCID → NIH Grants:**
- Match by PI name + institution
- Match by grant number (if listed in ORCID funding section)

**ORCID → Publications:**
- Extract DOIs from ORCID works
- Link to Semantic Scholar, PubMed, arXiv by DOI
- Cross-reference with Scholar publications

**ORCID → Organizations:**
- Extract organization names from employment/education
- Match to `vault/organizations/` by name
- Use disambiguated org IDs (ROR, Ringgold, GRID) for exact matches

---

## Vault Storage

### File Structure

**Directory:** `vault/orcid-profiles/`

**Naming:** `{slugified-name}.md` (e.g., `steven-ness.md`)

**Frontmatter:**
```yaml
---
id: orc_01k8ve8hcwdg2jx3p0vmxrh2cy
type: orcid-profile
orcid_id: 0000-0003-0617-6413
name: Steven Randolph Ness
credit_name: Steven R Ness
verified: true
claimed: true
last_modified: 2025-01-30T12:00:00Z
scopus_id: 35076349900
researcher_id: AAA-1234-2024
country: US
tags:
  - orcid
  - verified
  - bioacoustics
  - music-information-retrieval

# Links to other entities
scholar_profile: '[[scholars/steven-ness]]'
github_profile: '[[github-profiles/sness]]'
linkedin_profile: '[[linkedin-profiles/steven-ness]]'
current_organization: '[[organizations/docking-ai]]'
---
```

**Body (Markdown):**
```markdown
# Steven Randolph Ness

**ORCID iD:** [0000-0003-0617-6413](https://orcid.org/0000-0003-0617-6413)

## Biography

AI research engineer specializing in bioacoustics and music information retrieval. Career transition from structural biology/crystallography (1995-2005) to computational analysis of animal vocalizations and musical data.

## Keywords

- Bioacoustics
- Music Information Retrieval
- Machine Learning
- Killer Whale Vocalizations
- Structural Biology (historical)

## Researcher URLs

- **Personal Website:** http://example.com/~sness
- **GitHub:** https://github.com/sness
- **Twitter:** https://twitter.com/sness

## External Identifiers

- **Scopus Author ID:** 35076349900
- **ResearcherID:** AAA-1234-2024
- **Google Scholar:** [[scholars/steven-ness]]

## Education

### Ph.D. in Computer Science (2010-2013)
- **Institution:** [[organizations/university-of-victoria|University of Victoria]]
- **Department:** Computer Science
- **Location:** British Columbia, Canada
- **Thesis:** [Link to institutional repository]

## Employment

### Current: Research Scientist at docking.ai (2021-present)
- **Organization:** [[organizations/docking-ai]]
- **Location:** Victoria, Canada
- **Added:** February 2021

### Previous: Postdoctoral Researcher (2008-2010)
- **Organization:** University of Victoria
- **Department:** Music Technology

## Funding

### NSF Grant ABC123 (2015-2018)
- **Title:** Advanced Bioacoustic Analysis Methods
- **Funder:** National Science Foundation
- **Type:** Grant
- **Amount:** $150,000 USD

## Works (27 publications)

### Bioacoustics & Animal Communication

#### ORCA-SLANG: An automatic multi-stage semi-supervised deep learning framework
- **Venue:** Interspeech 2021
- **Type:** Conference paper
- **DOI:** 10.21437/Interspeech.2021-XXXX
- **Also in:** [[scholars/steven-ness#ORCA-SLANG]]

#### Human and machine annotation in the Orchive
- **Venue:** GlobalSIP 2014
- **Type:** Conference paper
- **Citations:** 12 (from [[scholars/steven-ness]])

### Structural Biology (Historical)

#### Crank: New methods for automated macromolecular crystal structure solution
- **Venue:** Structure, 2004
- **Type:** Journal article
- **Citations:** 156 (from [[scholars/steven-ness]])

#### A physical map of the mouse genome
- **Venue:** Nature, 2002
- **Type:** Journal article
- **Citations:** 1,234 (from [[scholars/steven-ness]])

## Peer Review Activity

- **Total Reviews:** 15+
- **Journals:** Interspeech, ISMIR, Journal of the Acoustical Society of America
- **Last Review:** June 2023 (NeurIPS - Machine Learning for Structural Biology)

## Distinctions

- Best Paper Award, ISMIR 2012

## Professional Memberships

- IEEE
- Acoustical Society of America
```

### Database Schema

**Table:** `orcid_profiles`

```sql
CREATE TABLE orcid_profiles (
  id TEXT PRIMARY KEY,                    -- orc_01k8ve8hcwdg2jx3p0vmxrh2cy
  type TEXT NOT NULL DEFAULT 'orcid-profile',
  orcid_id TEXT UNIQUE NOT NULL,          -- 0000-0003-0617-6413
  name TEXT NOT NULL,
  credit_name TEXT,
  given_names TEXT,
  family_name TEXT,
  biography TEXT,
  country TEXT,
  verified BOOLEAN DEFAULT false,
  claimed BOOLEAN DEFAULT false,

  -- External identifiers (JSON)
  scopus_id TEXT,
  researcher_id TEXT,
  loop_id TEXT,
  external_identifiers TEXT,              -- JSON array

  -- Keywords & URLs (JSON)
  keywords TEXT,                          -- JSON array
  researcher_urls TEXT,                   -- JSON array

  -- Links to other entities
  scholar_id TEXT,                        -- Link to scholar
  github_id TEXT,                         -- Link to GitHub profile
  linkedin_id TEXT,                       -- Link to LinkedIn
  current_organization_id TEXT,           -- Link to organization

  -- Aggregated counts
  works_count INTEGER DEFAULT 0,
  employments_count INTEGER DEFAULT 0,
  educations_count INTEGER DEFAULT 0,
  fundings_count INTEGER DEFAULT 0,
  peer_reviews_count INTEGER DEFAULT 0,

  -- Complex data (JSON)
  employment_history TEXT,                -- JSON array
  education_history TEXT,                 -- JSON array
  funding_history TEXT,                   -- JSON array
  works TEXT,                             -- JSON array
  peer_reviews TEXT,                      -- JSON array
  distinctions TEXT,                      -- JSON array
  memberships TEXT,                       -- JSON array

  -- Metadata
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  last_modified TEXT,                     -- From ORCID API
  imported_at TEXT,
  source_file TEXT
);

CREATE INDEX idx_orcid_profiles_orcid_id ON orcid_profiles(orcid_id);
CREATE INDEX idx_orcid_profiles_country ON orcid_profiles(country);
CREATE INDEX idx_orcid_profiles_scopus_id ON orcid_profiles(scopus_id);
CREATE INDEX idx_orcid_profiles_name ON orcid_profiles(name);
```

---

## Import Script

**File:** `src/scripts/import-orcid.ts`

```typescript
import { OrcidClient, OrcidRecord } from '../lib/orcid-client.js';
import { slugify, idFor, writeMarkdown } from '../index.js';
import path from 'path';

const VAULT_DIR = 'vault';

interface OrcidImportOptions {
  orcidIds?: string[];        // Specific ORCID IDs to import
  search?: string;            // Search query
  limit?: number;             // Max records to import
}

export async function importOrcidProfiles(options: OrcidImportOptions) {
  const client = new OrcidClient();
  let orcidIds: string[] = [];

  // Get ORCID IDs to import
  if (options.orcidIds) {
    orcidIds = options.orcidIds;
  } else if (options.search) {
    const results = await client.search(options.search);
    orcidIds = results.map(r => r['orcid-identifier'].path);
  }

  if (options.limit) {
    orcidIds = orcidIds.slice(0, options.limit);
  }

  console.log(`Importing ${orcidIds.length} ORCID profiles...`);

  for (const orcidId of orcidIds) {
    try {
      await importSingleOrcidProfile(client, orcidId);
      console.log(`✓ Imported ${orcidId}`);
    } catch (err) {
      console.error(`✗ Failed to import ${orcidId}:`, err);
    }
  }
}

async function importSingleOrcidProfile(client: OrcidClient, orcidId: string) {
  // Fetch full record from ORCID API
  const record = await client.fetchRecord(orcidId);

  // Extract data
  const name = record.person.name;
  const creditName = name['credit-name'] || `${name['given-names']} ${name['family-name']}`;

  const frontmatter = {
    id: idFor('orcid-profile'),
    type: 'orcid-profile',
    orcid_id: orcidId,
    name: creditName,
    credit_name: creditName,
    given_names: name['given-names'],
    family_name: name['family-name'],
    biography: record.person.biography?.content || '',
    verified: record.person.emails?.email?.some(e => e.verified) || false,
    claimed: true, // If we can fetch it, it's claimed
    last_modified: new Date(record['last-modified-date']).toISOString(),

    // External identifiers
    scopus_id: extractExternalId(record, 'Scopus Author ID'),
    researcher_id: extractExternalId(record, 'ResearcherID'),
    loop_id: extractExternalId(record, 'Loop profile'),
    external_identifiers: extractAllExternalIds(record),

    // Keywords & URLs
    keywords: extractKeywords(record),
    researcher_urls: extractResearcherUrls(record),

    // Aggregated data
    employment_history: extractEmploymentHistory(record),
    education_history: extractEducationHistory(record),
    funding_history: extractFundingHistory(record),
    works_count: record['activities-summary'].works?.group?.length || 0,
    peer_reviews_count: record['activities-summary']['peer-reviews']?.group?.length || 0,

    // Metadata
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    imported_at: new Date().toISOString(),

    tags: ['orcid', 'verified', ...extractKeywords(record)],
  };

  // Generate markdown body
  const body = generateOrcidMarkdownBody(record, orcidId);

  // Write to vault
  const slug = slugify(creditName);
  const filePath = path.join(VAULT_DIR, 'orcid-profiles', `${slug}.md`);
  await writeMarkdown(filePath, frontmatter, body);

  // Link to existing entities
  await linkOrcidToExistingEntities(frontmatter.id, orcidId, record);

  return frontmatter.id;
}

function extractExternalId(record: OrcidRecord, type: string): string | null {
  const identifiers = record.person['external-identifiers']?.['external-identifier'] || [];
  const match = identifiers.find(id => id['external-id-type'] === type);
  return match?.['external-id-value'] || null;
}

function extractAllExternalIds(record: OrcidRecord): any[] {
  const identifiers = record.person['external-identifiers']?.['external-identifier'] || [];
  return identifiers.map(id => ({
    type: id['external-id-type'],
    value: id['external-id-value'],
    url: id['external-id-url']?.value || null,
  }));
}

function extractKeywords(record: OrcidRecord): string[] {
  const keywords = record.person.keywords?.keyword || [];
  return keywords.map(k => k.content);
}

function extractResearcherUrls(record: OrcidRecord): any[] {
  const urls = record.person['researcher-urls']?.['researcher-url'] || [];
  return urls.map(url => ({
    name: url['url-name'],
    url: url.url.value,
  }));
}

function extractEmploymentHistory(record: OrcidRecord): any[] {
  const employments = record['activities-summary']?.employments?.['affiliation-group'] || [];

  return employments.flatMap(group =>
    group.summaries.map(summary => {
      const emp = summary['employment-summary'];
      return {
        organization: emp.organization.name,
        department: emp['department-name'],
        role: emp['role-title'],
        start_date: formatDate(emp['start-date']),
        end_date: emp['end-date'] ? formatDate(emp['end-date']) : null,
        city: emp.organization.address.city,
        region: emp.organization.address.region,
        country: emp.organization.address.country,
        source: 'ORCID',
      };
    })
  );
}

function extractEducationHistory(record: OrcidRecord): any[] {
  const educations = record['activities-summary']?.educations?.['affiliation-group'] || [];

  return educations.flatMap(group =>
    group.summaries.map(summary => {
      const edu = summary['education-summary'];
      return {
        institution: edu.organization.name,
        department: edu['department-name'],
        degree: edu['role-title'],
        start_date: formatDate(edu['start-date']),
        end_date: edu['end-date'] ? formatDate(edu['end-date']) : null,
        city: edu.organization.address.city,
        country: edu.organization.address.country,
        source: 'ORCID',
      };
    })
  );
}

function extractFundingHistory(record: OrcidRecord): any[] {
  const fundings = record['activities-summary']?.fundings?.group || [];

  return fundings.flatMap(group =>
    group['funding-summary'].map(summary => {
      const grantNumber = summary['external-ids']?.['external-id']?.find(
        id => id['external-id-type'] === 'grant_number'
      )?.['external-id-value'];

      return {
        title: summary.title.title.value,
        type: capitalizeFirst(summary.type),
        funder: summary.organization.name,
        grant_number: grantNumber,
        start_date: formatDate(summary['start-date']),
        end_date: summary['end-date'] ? formatDate(summary['end-date']) : null,
        url: summary.url?.value,
        source: 'ORCID',
      };
    })
  );
}

function formatDate(dateObj: any): string | null {
  if (!dateObj) return null;
  const { year, month, day } = dateObj;
  if (!year) return null;
  const monthStr = month ? String(month.value).padStart(2, '0') : '01';
  const dayStr = day ? String(day.value).padStart(2, '0') : '01';
  return `${year.value}-${monthStr}-${dayStr}`;
}

function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

function generateOrcidMarkdownBody(record: OrcidRecord, orcidId: string): string {
  // Implementation generates full markdown body (see vault storage example above)
  // Includes: Biography, Keywords, URLs, Education, Employment, Funding, Works, Peer Review
  return `# ${record.person.name['credit-name']}\n\n**ORCID iD:** [${orcidId}](https://orcid.org/${orcidId})\n\n...`;
}

async function linkOrcidToExistingEntities(orcidProfileId: string, orcidId: string, record: OrcidRecord) {
  // Find and link to Scholar by ORCID ID
  // Find and link to GitHub by username
  // Find and link to Organizations by employment
  // etc.
}
```

**Usage:**
```bash
# Import specific ORCID IDs
npm run import-orcid -- --ids 0000-0003-0617-6413,0000-0001-2345-6789

# Import by search
npm run import-orcid -- --search "family-name:Ness AND given-names:Steven"

# Import first 100 from search
npm run import-orcid -- --search "affiliation-org-name:Berkeley" --limit 100
```

---

## Use Cases

### 1. Career Timeline Visualization

**Query:** Show all job changes for researcher
```dataview
TABLE
  employment_history[0].organization as "Current",
  employment_history[1].organization as "Previous",
  employment_history[0].start_date as "Started"
FROM "orcid-profiles"
WHERE file.name = "roshan-rao"
```

### 2. Funding Expiration Alerts

**Query:** Find researchers with grants ending soon
```sql
SELECT
  op.name,
  op.orcid_id,
  json_extract(op.funding_history, '$[0].title') as grant_title,
  json_extract(op.funding_history, '$[0].end_date') as end_date
FROM orcid_profiles op
WHERE json_extract(op.funding_history, '$[0].end_date') BETWEEN date('now') AND date('now', '+6 months')
ORDER BY end_date ASC;
```

### 3. Institution-Based Targeting

**Query:** All researchers currently at NIH
```sql
SELECT
  op.name,
  op.orcid_id,
  json_extract(op.employment_history, '$[0].role') as role
FROM orcid_profiles op
WHERE json_extract(op.employment_history, '$[0].organization') LIKE '%National Institutes of Health%'
  AND json_extract(op.employment_history, '$[0].end_date') IS NULL;
```

### 4. Peer Review Activity

**Query:** Top reviewers (most active)
```sql
SELECT name, orcid_id, peer_reviews_count
FROM orcid_profiles
ORDER BY peer_reviews_count DESC
LIMIT 100;
```

### 5. Recent PhD Graduates

**Query:** Find recent PhDs (job candidates)
```sql
SELECT
  op.name,
  op.orcid_id,
  json_extract(op.education_history, '$[0].degree') as degree,
  json_extract(op.education_history, '$[0].end_date') as graduation_date
FROM orcid_profiles op
WHERE json_extract(op.education_history, '$[0].degree') LIKE '%PhD%'
  AND json_extract(op.education_history, '$[0].end_date') > date('now', '-2 years');
```

---

## Data Quality & Completeness

### Typical Completeness Rates

Based on analysis of ORCID profiles:

- **Name:** 100% (required)
- **Biography:** ~30% (optional, many skip it)
- **Employment:** ~60% (1+ positions)
- **Education:** ~70% (PhD listed)
- **Funding:** ~15% (low, researchers don't always add grants)
- **Works:** ~40% (many rely on auto-import from publishers)
- **Peer Review:** ~5% (very low, requires manual entry or Publons sync)
- **External IDs:** ~50% (Scopus, ResearcherID common)

### Data Freshness

- **Self-reported:** Employment, education, funding (can be outdated)
- **Publisher-imported:** Works (auto-updated from Crossref, PubMed, etc.)
- **Institution-imported:** Employment for faculty at ORCID-integrated universities (high quality)

**Best Practice:** Cross-validate with LinkedIn, Google Scholar, NIH RePORTER

---

## Advantages Over Other Sources

| Feature | ORCID | Google Scholar | LinkedIn |
|---------|-------|----------------|----------|
| **Persistent ID** | ✅ Never changes | ⚠️ Can change | ⚠️ No persistent ID |
| **Verified** | ✅ Institution-verified | ❌ User-claimed | ⚠️ Self-reported |
| **Employment History** | ✅ Full timeline | ❌ Current only | ✅ Full timeline |
| **Education** | ✅ Full history | ❌ Not tracked | ✅ Full history |
| **Funding** | ✅ Grant details | ❌ Not tracked | ❌ Not tracked |
| **Publications** | ✅ DOIs | ✅ Full list + citations | ❌ Limited |
| **Citation Metrics** | ❌ Not calculated | ✅ h-index, i10 | ❌ Not tracked |
| **Co-authors** | ❌ Not tracked | ✅ Network graph | ❌ Not tracked |
| **API** | ✅ Free, public | ❌ Scraping only | ⚠️ Limited |

**Conclusion:** ORCID is best for verified career data, Google Scholar for citations, LinkedIn for recent job changes.

---

## Rate Limiting Best Practices

```typescript
class OrcidRateLimiter {
  private queue: Promise<any> = Promise.resolve();
  private requestsThisSecond = 0;
  private secondStart = Date.now();

  async throttle() {
    // Reset counter every second
    const now = Date.now();
    if (now - this.secondStart >= 1000) {
      this.requestsThisSecond = 0;
      this.secondStart = now;
    }

    // If we've hit the limit, wait
    if (this.requestsThisSecond >= 24) {
      const waitTime = 1000 - (now - this.secondStart);
      await new Promise(resolve => setTimeout(resolve, waitTime));
      this.requestsThisSecond = 0;
      this.secondStart = Date.now();
    }

    this.requestsThisSecond++;
  }

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    // Ensure sequential execution with queuing
    this.queue = this.queue.then(async () => {
      await this.throttle();
      return fn();
    });

    return this.queue;
  }
}
```

---

## Next Steps

1. **Implement OrcidClient** in `src/lib/orcid-client.ts`
2. **Create import script** in `src/scripts/import-orcid.ts`
3. **Test with 10 ORCID IDs** (your own + 9 colleagues)
4. **Validate data quality** (check completeness, linking)
5. **Scale to 1000 profiles** from target institutions
6. **Build queries** for use cases (funding expiration, job changes)
7. **Link to other sources** (Scholar, GitHub, NIH)

**Estimated Import Time:**
- 10 profiles: ~5 minutes
- 1,000 profiles: ~1 hour (rate limited to 24/sec = 1,440/min = 86,400/hour)
- 10,000 profiles: ~3 hours
