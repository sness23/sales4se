# RESEARCH: ORCID Integration Strategy

## Overview

ORCID (Open Researcher and Contributor ID) is a persistent digital identifier for researchers, similar to a DOI for publications. It provides **authoritative, verified** researcher profiles with employment history, education, funding, publications, and peer review activities. This document investigates whether ORCID should be its own vault directory and how it integrates with our existing `scholar` (Google Scholar) and `researcher-profile` (CRM) entities.

## ORCID vs Google Scholar: Key Differences

### Data Quality & Authority

**ORCID:**
- **Authoritative:** Researcher-controlled, verified by institutions
- **Structured:** Clean, machine-readable data with controlled vocabularies
- **Persistent:** ID never changes (0000-0001-2345-6789 format)
- **Required by publishers/funders:** Many journals/grants mandate ORCID
- **Integration-first:** Designed for automated data exchange with publishers, databases, institutions

**Google Scholar:**
- **Comprehensive:** 67K+ profiles, broader coverage
- **Citation-rich:** Strong citation metrics, h-index, i10-index
- **Automatic:** Auto-updates from web crawling
- **User-friendly:** Familiar, widely used by researchers
- **Network-rich:** Co-author networks, related authors

**Key Insight:** ORCID and Google Scholar are **complementary**, not competing:
- ORCID = identity + verified career data
- Google Scholar = citations + influence + networks

### Data Completeness Comparison

| Feature | ORCID | Google Scholar |
|---------|-------|----------------|
| **Identity** | |||
| Persistent ID | ✅ 0000-0001-2345-6789 | ⚠️ LasDaRkAAAAJ (can change) |
| Name variants | ✅ "Other names" field | ❌ Single name only |
| Verified by institution | ✅ Yes | ❌ No |
| **Publications** | |||
| Works/papers | ✅ DOIs, ISBNs, URLs | ✅ Extensive |
| Citation counts | ❌ Not calculated | ✅ Yes, auto-updated |
| h-index | ❌ Not calculated | ✅ Yes |
| i10-index | ❌ Not calculated | ✅ Yes |
| **Career** | |||
| Employment history | ✅ Full history with dates | ⚠️ Current affiliation only |
| Education | ✅ Degrees, institutions, dates | ❌ Not tracked |
| Funding | ✅ Grants with amounts, dates | ❌ Not tracked |
| Peer review | ✅ Review activity | ❌ Not tracked |
| **Network** | |||
| Co-authors | ❌ Not tracked | ✅ "Related authors" |
| Research interests | ✅ Keywords | ✅ Tags |
| **API** | |||
| Public API | ✅ RESTful, JSON/XML | ⚠️ No official API (scraping) |
| Rate limits | ✅ Generous | ⚠️ Must respect robots.txt |
| Data format | ✅ JSON-LD, schema.org | ⚠️ HTML scraping |

**Conclusion:** ORCID has **better quality** (verified, structured), Google Scholar has **better coverage** (67K profiles, citations, networks)

## ORCID Data Structure

### Primary Record Sections

ORCID organizes data into these main endpoints:

```
/[ORCID-ID]/record                    # Full record
  /person                              # Biographical info
    /personal-details                  # Name, biography
      - given-names
      - family-name
      - credit-name
      - biography
    /other-names                       # Name variants
    /researcher-urls                   # Personal websites, profiles
    /keywords                          # Research keywords
    /external-identifiers              # Scopus, ResearcherID, etc.
    /emails                            # Email addresses (private)
    /addresses                         # Countries (not full address)
  /activities                          # Career activities
    /works                             # Publications
    /employments                       # Job history
    /educations                        # Degrees
    /qualifications                    # Certifications
    /invited-positions                 # Guest appointments
    /distinctions                      # Awards, honors
    /memberships                       # Professional societies
    /services                          # Committee service
    /fundings                          # Grants, funding
    /peer-reviews                      # Review activities
    /research-resources                # Equipment, infrastructure
```

### Example: ORCID Record (Simplified JSON)

```json
{
  "orcid-identifier": {
    "uri": "https://orcid.org/0000-0001-2345-6789",
    "path": "0000-0001-2345-6789",
    "host": "orcid.org"
  },
  "person": {
    "name": {
      "given-names": "Roshan",
      "family-name": "Rao",
      "credit-name": "Roshan M. Rao",
      "visibility": "public"
    },
    "other-names": [
      { "content": "R. Rao" },
      { "content": "Roshan Madhusudan Rao" }
    ],
    "biography": {
      "content": "AI research engineer specializing in protein language models...",
      "visibility": "public"
    },
    "researcher-urls": [
      {
        "url-name": "Personal Website",
        "url": { "value": "http://rmrao.github.io/" }
      },
      {
        "url-name": "Twitter",
        "url": { "value": "https://twitter.com/RoshanRao" }
      }
    ],
    "keywords": [
      { "content": "Protein Structure Prediction" },
      { "content": "Machine Learning" },
      { "content": "Deep Learning" }
    ],
    "external-identifiers": [
      {
        "external-id-type": "Scopus Author ID",
        "external-id-value": "57205671900",
        "external-id-url": "https://www.scopus.com/authid/detail.uri?authorId=57205671900"
      },
      {
        "external-id-type": "ResearcherID",
        "external-id-value": "AAA-1234-2024"
      }
    ],
    "addresses": [
      { "country": { "value": "US" } }
    ]
  },
  "activities-summary": {
    "employments": {
      "affiliation-group": [
        {
          "summaries": [
            {
              "employment-summary": {
                "put-code": "123456",
                "organization": {
                  "name": "EvolutionaryScale",
                  "address": { "city": "New York", "region": "NY", "country": "US" }
                },
                "department-name": "Research",
                "role-title": "Research Scientist",
                "start-date": { "year": "2023", "month": "01" },
                "end-date": null
              }
            }
          ]
        },
        {
          "summaries": [
            {
              "employment-summary": {
                "put-code": "123455",
                "organization": {
                  "name": "Meta AI",
                  "address": { "city": "Menlo Park", "region": "CA", "country": "US" }
                },
                "role-title": "Research Scientist",
                "start-date": { "year": "2019", "month": "06" },
                "end-date": { "year": "2022", "month": "12" }
              }
            }
          ]
        }
      ]
    },
    "educations": {
      "affiliation-group": [
        {
          "summaries": [
            {
              "education-summary": {
                "put-code": "234567",
                "organization": {
                  "name": "University of California, Berkeley",
                  "address": { "city": "Berkeley", "region": "CA", "country": "US" }
                },
                "department-name": "Electrical Engineering and Computer Sciences",
                "role-title": "PhD Computer Science",
                "start-date": { "year": "2015" },
                "end-date": { "year": "2021" }
              }
            }
          ]
        }
      ]
    },
    "fundings": {
      "group": [
        {
          "funding-summary": [
            {
              "put-code": "345678",
              "title": { "title": "NSF Graduate Research Fellowship" },
              "type": "grant",
              "organization": {
                "name": "National Science Foundation",
                "address": { "country": "US" }
              },
              "start-date": { "year": "2016" },
              "end-date": { "year": "2019" },
              "external-ids": [
                { "external-id-type": "grant_number", "external-id-value": "DGE-1752814" }
              ]
            }
          ]
        }
      ]
    },
    "works": {
      "group": [
        {
          "work-summary": [
            {
              "put-code": "456789",
              "title": {
                "title": "Evolutionary-scale prediction of atomic-level protein structure with a language model"
              },
              "journal-title": "Science",
              "type": "journal-article",
              "publication-date": { "year": "2023", "month": "03" },
              "external-ids": [
                { "external-id-type": "doi", "external-id-value": "10.1126/science.ade2574" }
              ]
            }
          ]
        }
      ]
    },
    "peer-reviews": {
      "group": [
        {
          "peer-review-summary": [
            {
              "put-code": "567890",
              "review-type": "review",
              "completion-date": { "year": "2023", "month": "06" },
              "convening-organization": {
                "name": "NeurIPS"
              },
              "subject-name": "Machine Learning for Structural Biology"
            }
          ]
        }
      ]
    }
  }
}
```

### Key Attributes

Every item in ORCID has:
- **put-code** - Unique ID for updating/deleting
- **visibility** - public, limited, or private
- **source** - Who added it (researcher, institution, publisher)
- **created-date** / **last-modified-date** - Timestamps
- **path** - API endpoint

## Should ORCID Be Its Own Vault Directory?

### Option 1: New Entity Type `orcid-profile` (vault/orcid-profiles/)

**Architecture:**
```
orcid-profile (vault/orcid-profiles/)
  ↓ ID: orc_01k8ve8hcwdg2jx3p0vmxrh2cy
  ↓ Stores: verified career data (employment, education, funding)
  ↓
scholar (vault/scholars/)
  ↓ ID: sch_01k8ve8hcwdg2jx3p0vmxrh2cy
  ↓ Stores: Google Scholar data (citations, publications, co-authors)
  ↓
researcher-profile (vault/researcher-profiles/)
  ↓ ID: rsp_01k8ve8hcwdg2jx3p0vmxrh2cy
  ↓ Links: orcid_profile_id, scholar_id
  ↓ Stores: CRM intelligence (lead_score, engagement)
  ↓
party → individual → contacts, opportunities
```

**Pros:**
- **Clean separation:** Each data source has its own entity
- **Data provenance:** Clear where each field comes from (ORCID vs Scholar vs CRM)
- **Sync independence:** Can refresh ORCID data without touching Scholar data
- **Scale-appropriate:** ~10K ORCID profiles (researchers with verified IDs) vs 67K scholars

**Cons:**
- **Complexity:** 3 separate entities for one researcher (orcid-profile, scholar, researcher-profile)
- **Linking overhead:** Must manage 3 IDs and keep them in sync
- **Query complexity:** "Show me all researchers with h-index > 20 AND NSF funding" requires joining 3 tables

### Option 2: ORCID as Field in `researcher-profile` (No new entity)

**Architecture:**
```
researcher-profile (vault/researcher-profiles/)
  ↓ orcid_id: "0000-0001-2345-6789"
  ↓ scholar_id: "[[scholars/roshan-rao]]"
  ↓ orcid_data: { employment: [...], education: [...], funding: [...] }
  ↓ Stores: All data (ORCID, Scholar, CRM)
```

**Pros:**
- **Simplicity:** Single entity per researcher
- **Easy queries:** All data in one place
- **No linking:** Don't need to join multiple tables

**Cons:**
- **Data bloat:** ResearcherProfile becomes huge (ORCID data is verbose)
- **Sync conflicts:** ORCID refresh may overwrite CRM-enriched data
- **No provenance:** Hard to distinguish ORCID data from CRM data
- **Scale mismatch:** 67K scholars, but only ~10K have ORCID IDs

### Option 3: Hybrid - ORCID as Enrichment Source (RECOMMENDED)

**Architecture:**
```
scholar (vault/scholars/)
  ↓ ID: sch_01k8ve8hcwdg2jx3p0vmxrh2cy
  ↓ author_id: LasDaRkAAAAJ (Google Scholar ID)
  ↓ orcid_id: "0000-0001-2345-6789" (if known)
  ↓ Stores: Citations, publications, co-authors (Google Scholar data)
  ↓
researcher-profile (vault/researcher-profiles/)
  ↓ ID: rsp_01k8ve8hcwdg2jx3p0vmxrh2cy
  ↓ scholar_id: "[[scholars/roshan-rao]]"
  ↓ orcid_id: "0000-0001-2345-6789"
  ↓ Stores: CRM data + ORCID-enriched fields
  ↓   - employment_history (from ORCID /employments)
  ↓   - education_history (from ORCID /educations)
  ↓   - funding_history (from ORCID /fundings)
  ↓   - peer_review_count (from ORCID /peer-reviews)
  ↓   - external_identifiers (Scopus, ResearcherID from ORCID)
  ↓
party → individual → opportunities
```

**How It Works:**
1. **Scholar entity:** Primary import from Google Scholar (67K profiles)
   - Includes `orcid_id` field if known
   - Stores citation/publication/network data

2. **ORCID enrichment:** When scholar is promoted to researcher-profile:
   - If `orcid_id` exists, fetch ORCID data via API
   - Enrich ResearcherProfile with verified career data
   - Store in new fields: `employment_history`, `education_history`, `funding_history`

3. **No separate entity:** ORCID data is **enrichment**, not primary entity
   - ORCID API called on-demand during promotion
   - Data stored in ResearcherProfile's existing schema (extend with new fields)

**Benefits:**
- **Simplicity:** 2 entities (scholar, researcher-profile) instead of 3
- **Authoritative data:** ORCID provides verified employment/education/funding
- **On-demand:** Only fetch ORCID data for qualified leads (not all 67K scholars)
- **Clear workflow:** Scholar import → Promote → ORCID enrichment → CRM qualification

**Trade-offs:**
- ORCID data not cached (must re-fetch if needed)
- No full-text search of ORCID employment history (embedded in JSON)
- Mixing ORCID data with CRM data in same entity (but clear provenance via field names)

## Recommended Implementation

### 1. Extend Scholar Schema to Include ORCID ID

**File:** `vault/_schemas/Scholar.schema.json`

```json
{
  "properties": {
    "orcid_id": {
      "type": "string",
      "pattern": "^\\d{4}-\\d{4}-\\d{4}-\\d{3}[0-9X]$",
      "description": "ORCID identifier if known (0000-0001-2345-6789)"
    }
  }
}
```

### 2. Extend ResearcherProfile Schema with ORCID Fields

**File:** `vault/_schemas/ResearcherProfile.schema.json`

**Add new fields:**

```json
{
  "properties": {
    "orcid_id": {
      "type": "string",
      "pattern": "^\\d{4}-\\d{4}-\\d{4}-\\d{3}[0-9X]$",
      "description": "ORCID identifier (primary key)"
    },
    "orcid_enriched_at": {
      "type": "string",
      "format": "date-time",
      "description": "Timestamp when ORCID data was last fetched"
    },
    "orcid_biography": {
      "type": "string",
      "description": "Biography from ORCID /person/biography"
    },
    "orcid_other_names": {
      "type": "array",
      "items": { "type": "string" },
      "description": "Name variants from ORCID /person/other-names"
    },
    "orcid_keywords": {
      "type": "array",
      "items": { "type": "string" },
      "description": "Research keywords from ORCID /person/keywords"
    },
    "orcid_researcher_urls": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "name": { "type": "string" },
          "url": { "type": "string", "format": "uri" }
        }
      },
      "description": "Researcher URLs from ORCID /person/researcher-urls"
    },
    "orcid_external_identifiers": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "type": { "type": "string" },
          "value": { "type": "string" },
          "url": { "type": "string", "format": "uri" }
        }
      },
      "description": "External IDs from ORCID (Scopus, ResearcherID, etc.)"
    },
    "employment_history": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "organization": { "type": "string" },
          "department": { "type": "string" },
          "role": { "type": "string" },
          "start_date": { "type": "string", "format": "date" },
          "end_date": { "type": "string", "format": "date" },
          "city": { "type": "string" },
          "country": { "type": "string" },
          "source": { "type": "string", "enum": ["ORCID", "LinkedIn", "Manual"] }
        },
        "required": ["organization", "role", "start_date"]
      },
      "description": "Employment history from ORCID /activities/employments"
    },
    "education_history": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "institution": { "type": "string" },
          "department": { "type": "string" },
          "degree": { "type": "string" },
          "start_date": { "type": "string", "format": "date" },
          "end_date": { "type": "string", "format": "date" },
          "city": { "type": "string" },
          "country": { "type": "string" },
          "source": { "type": "string", "enum": ["ORCID", "LinkedIn", "Manual"] }
        },
        "required": ["institution", "degree"]
      },
      "description": "Education history from ORCID /activities/educations"
    },
    "funding_history": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "title": { "type": "string" },
          "type": { "type": "string", "enum": ["Grant", "Contract", "Award", "Fellowship"] },
          "funder": { "type": "string" },
          "grant_number": { "type": "string" },
          "amount": { "type": "number" },
          "currency": { "type": "string" },
          "start_date": { "type": "string", "format": "date" },
          "end_date": { "type": "string", "format": "date" },
          "url": { "type": "string", "format": "uri" },
          "source": { "type": "string", "enum": ["ORCID", "NIH RePORTER", "NSF", "Manual"] }
        },
        "required": ["title", "funder"]
      },
      "description": "Funding history from ORCID /activities/fundings"
    },
    "peer_review_count": {
      "type": "integer",
      "minimum": 0,
      "description": "Number of peer reviews from ORCID /activities/peer-reviews"
    },
    "distinctions": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "title": { "type": "string" },
          "organization": { "type": "string" },
          "date": { "type": "string", "format": "date" },
          "source": { "type": "string", "enum": ["ORCID", "Manual"] }
        }
      },
      "description": "Awards and honors from ORCID /activities/distinctions"
    },
    "memberships": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "organization": { "type": "string" },
          "role": { "type": "string" },
          "start_date": { "type": "string", "format": "date" },
          "end_date": { "type": "string", "format": "date" },
          "source": { "type": "string", "enum": ["ORCID", "Manual"] }
        }
      },
      "description": "Professional memberships from ORCID /activities/memberships"
    }
  }
}
```

### 3. ORCID Enrichment Service

**File:** `src/lib/orcid-enrichment.ts`

```typescript
import axios from 'axios';

const ORCID_API_BASE = 'https://pub.orcid.org/v3.0';

interface OrcidRecord {
  'orcid-identifier': {
    path: string;
  };
  person: {
    name: any;
    biography?: any;
    'other-names'?: any;
    keywords?: any;
    'researcher-urls'?: any;
    'external-identifiers'?: any;
  };
  'activities-summary': {
    employments?: any;
    educations?: any;
    fundings?: any;
    'peer-reviews'?: any;
    distinctions?: any;
    memberships?: any;
  };
}

export class OrcidEnrichmentService {
  /**
   * Fetch full ORCID record by ORCID ID
   */
  async fetchOrcidRecord(orcidId: string): Promise<OrcidRecord | null> {
    try {
      const response = await axios.get(`${ORCID_API_BASE}/${orcidId}/record`, {
        headers: {
          'Accept': 'application/json',
        },
      });
      return response.data;
    } catch (err) {
      console.error(`Failed to fetch ORCID record for ${orcidId}:`, err);
      return null;
    }
  }

  /**
   * Extract employment history from ORCID record
   */
  extractEmploymentHistory(record: OrcidRecord): any[] {
    const employments = record['activities-summary']?.employments?.['affiliation-group'] || [];

    return employments.flatMap((group: any) =>
      group.summaries.map((summary: any) => {
        const emp = summary['employment-summary'];
        return {
          organization: emp.organization.name,
          department: emp['department-name'],
          role: emp['role-title'],
          start_date: this.formatDate(emp['start-date']),
          end_date: emp['end-date'] ? this.formatDate(emp['end-date']) : null,
          city: emp.organization.address.city,
          country: emp.organization.address.country,
          source: 'ORCID',
        };
      })
    );
  }

  /**
   * Extract education history from ORCID record
   */
  extractEducationHistory(record: OrcidRecord): any[] {
    const educations = record['activities-summary']?.educations?.['affiliation-group'] || [];

    return educations.flatMap((group: any) =>
      group.summaries.map((summary: any) => {
        const edu = summary['education-summary'];
        return {
          institution: edu.organization.name,
          department: edu['department-name'],
          degree: edu['role-title'],
          start_date: this.formatDate(edu['start-date']),
          end_date: edu['end-date'] ? this.formatDate(edu['end-date']) : null,
          city: edu.organization.address.city,
          country: edu.organization.address.country,
          source: 'ORCID',
        };
      })
    );
  }

  /**
   * Extract funding history from ORCID record
   */
  extractFundingHistory(record: OrcidRecord): any[] {
    const fundings = record['activities-summary']?.fundings?.group || [];

    return fundings.flatMap((group: any) =>
      group['funding-summary'].map((summary: any) => {
        const grantNumber = summary['external-ids']?.['external-id']?.find(
          (id: any) => id['external-id-type'] === 'grant_number'
        )?.['external-id-value'];

        return {
          title: summary.title.title.value,
          type: this.capitalizeFirst(summary.type),
          funder: summary.organization.name,
          grant_number: grantNumber,
          start_date: this.formatDate(summary['start-date']),
          end_date: summary['end-date'] ? this.formatDate(summary['end-date']) : null,
          url: summary.url?.value,
          source: 'ORCID',
        };
      })
    );
  }

  /**
   * Extract external identifiers (Scopus, ResearcherID, etc.)
   */
  extractExternalIdentifiers(record: OrcidRecord): any[] {
    const identifiers = record.person?.['external-identifiers']?.['external-identifier'] || [];

    return identifiers.map((id: any) => ({
      type: id['external-id-type'],
      value: id['external-id-value'],
      url: id['external-id-url']?.value,
    }));
  }

  /**
   * Enrich ResearcherProfile with ORCID data
   */
  async enrichResearcherProfile(orcidId: string): Promise<any> {
    const record = await this.fetchOrcidRecord(orcidId);
    if (!record) return null;

    return {
      orcid_id: orcidId,
      orcid_enriched_at: new Date().toISOString(),
      orcid_biography: record.person?.biography?.content,
      orcid_other_names: record.person?.['other-names']?.['other-name']?.map(
        (n: any) => n.content
      ) || [],
      orcid_keywords: record.person?.keywords?.keyword?.map(
        (k: any) => k.content
      ) || [],
      orcid_researcher_urls: record.person?.['researcher-urls']?.['researcher-url']?.map(
        (url: any) => ({
          name: url['url-name'],
          url: url.url.value,
        })
      ) || [],
      orcid_external_identifiers: this.extractExternalIdentifiers(record),
      employment_history: this.extractEmploymentHistory(record),
      education_history: this.extractEducationHistory(record),
      funding_history: this.extractFundingHistory(record),
      peer_review_count: record['activities-summary']?.['peer-reviews']?.group?.length || 0,
      distinctions: this.extractDistinctions(record),
      memberships: this.extractMemberships(record),
    };
  }

  private formatDate(dateObj: any): string | null {
    if (!dateObj) return null;
    const { year, month, day } = dateObj;
    if (!year) return null;
    const monthStr = month ? String(month.value).padStart(2, '0') : '01';
    const dayStr = day ? String(day.value).padStart(2, '0') : '01';
    return `${year.value}-${monthStr}-${dayStr}`;
  }

  private capitalizeFirst(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  }

  private extractDistinctions(record: OrcidRecord): any[] {
    const distinctions = record['activities-summary']?.distinctions?.['affiliation-group'] || [];
    return distinctions.flatMap((group: any) =>
      group.summaries.map((summary: any) => {
        const dist = summary['distinction-summary'];
        return {
          title: dist['role-title'],
          organization: dist.organization.name,
          date: this.formatDate(dist['start-date']),
          source: 'ORCID',
        };
      })
    );
  }

  private extractMemberships(record: OrcidRecord): any[] {
    const memberships = record['activities-summary']?.memberships?.['affiliation-group'] || [];
    return memberships.flatMap((group: any) =>
      group.summaries.map((summary: any) => {
        const mem = summary['membership-summary'];
        return {
          organization: mem.organization.name,
          role: mem['role-title'],
          start_date: this.formatDate(mem['start-date']),
          end_date: mem['end-date'] ? this.formatDate(mem['end-date']) : null,
          source: 'ORCID',
        };
      })
    );
  }
}
```

### 4. Update Database Schema

**Add columns to `researcher_profiles` table:**

```sql
ALTER TABLE researcher_profiles ADD COLUMN orcid_id TEXT;
ALTER TABLE researcher_profiles ADD COLUMN orcid_enriched_at TEXT;
ALTER TABLE researcher_profiles ADD COLUMN orcid_biography TEXT;
ALTER TABLE researcher_profiles ADD COLUMN orcid_other_names TEXT; -- JSON array
ALTER TABLE researcher_profiles ADD COLUMN orcid_keywords TEXT; -- JSON array
ALTER TABLE researcher_profiles ADD COLUMN orcid_researcher_urls TEXT; -- JSON array
ALTER TABLE researcher_profiles ADD COLUMN orcid_external_identifiers TEXT; -- JSON array
ALTER TABLE researcher_profiles ADD COLUMN employment_history TEXT; -- JSON array
ALTER TABLE researcher_profiles ADD COLUMN education_history TEXT; -- JSON array
ALTER TABLE researcher_profiles ADD COLUMN funding_history TEXT; -- JSON array
ALTER TABLE researcher_profiles ADD COLUMN peer_review_count INTEGER DEFAULT 0;
ALTER TABLE researcher_profiles ADD COLUMN distinctions TEXT; -- JSON array
ALTER TABLE researcher_profiles ADD COLUMN memberships TEXT; -- JSON array

CREATE INDEX idx_researcher_profiles_orcid_id ON researcher_profiles(orcid_id);
```

**Add column to `scholars` table:**

```sql
ALTER TABLE scholars ADD COLUMN orcid_id TEXT;
CREATE INDEX idx_scholars_orcid_id ON scholars(orcid_id);
```

### 5. CLI Commands

```bash
# Enrich researcher profile with ORCID data
node dist/index.js enrich researcher-profile rsp_01k8ve8hcwdg2jx3p0vmxrh2cy --orcid 0000-0001-2345-6789

# Promote scholar to researcher profile with ORCID enrichment
node dist/index.js promote scholar sch_01k8ve8hcwdg2jx3p0vmxrh2cy --enrich-orcid

# Search scholars by ORCID ID
node dist/index.js search scholars --orcid 0000-0001-2345-6789

# Link ORCID ID to existing scholar
node dist/index.js link scholar sch_01k8ve8hcwdg2jx3p0vmxrh2cy --orcid 0000-0001-2345-6789
```

### 6. API Endpoints

```typescript
// POST /api/researcher-profiles/:id/enrich-orcid - Enrich with ORCID data
app.post('/api/researcher-profiles/:id/enrich-orcid', async (req, res) => {
  const profile = db.prepare('SELECT * FROM researcher_profiles WHERE id = ?').get(req.params.id);
  if (!profile) return res.status(404).json({ error: 'Profile not found' });

  if (!profile.orcid_id) {
    return res.status(400).json({ error: 'No ORCID ID set for this profile' });
  }

  const enrichmentService = new OrcidEnrichmentService();
  const orcidData = await enrichmentService.enrichResearcherProfile(profile.orcid_id);

  if (!orcidData) {
    return res.status(500).json({ error: 'Failed to fetch ORCID data' });
  }

  // Update database
  db.prepare(`
    UPDATE researcher_profiles SET
      orcid_enriched_at = ?,
      orcid_biography = ?,
      orcid_other_names = ?,
      orcid_keywords = ?,
      orcid_researcher_urls = ?,
      orcid_external_identifiers = ?,
      employment_history = ?,
      education_history = ?,
      funding_history = ?,
      peer_review_count = ?,
      distinctions = ?,
      memberships = ?,
      updated_at = ?
    WHERE id = ?
  `).run(
    orcidData.orcid_enriched_at,
    orcidData.orcid_biography,
    JSON.stringify(orcidData.orcid_other_names),
    JSON.stringify(orcidData.orcid_keywords),
    JSON.stringify(orcidData.orcid_researcher_urls),
    JSON.stringify(orcidData.orcid_external_identifiers),
    JSON.stringify(orcidData.employment_history),
    JSON.stringify(orcidData.education_history),
    JSON.stringify(orcidData.funding_history),
    orcidData.peer_review_count,
    JSON.stringify(orcidData.distinctions),
    JSON.stringify(orcidData.memberships),
    new Date().toISOString(),
    req.params.id
  );

  res.json({ success: true, data: orcidData });
});

// GET /api/orcid/:orcidId - Fetch ORCID record (for preview before enrichment)
app.get('/api/orcid/:orcidId', async (req, res) => {
  const enrichmentService = new OrcidEnrichmentService();
  const record = await enrichmentService.fetchOrcidRecord(req.params.orcidId);

  if (!record) {
    return res.status(404).json({ error: 'ORCID record not found' });
  }

  res.json(record);
});
```

### 7. Import Script Enhancement

**Update:** `src/scripts/import-scholars.ts`

Add ORCID ID extraction from scholar files:

```typescript
function extractOrcidId(body: string): string | null {
  // Check if ORCID ID is mentioned in body
  const match = body.match(/\b(\d{4}-\d{4}-\d{4}-\d{3}[0-9X])\b/);
  return match ? match[1] : null;
}

async function importScholars(limit?: number) {
  // ... existing code

  const scholar = {
    // ... existing fields
    orcid_id: extractOrcidId(body) || null,
  };

  // ... rest of import logic
}
```

## Use Cases

### 1. Verified Career Timeline

**Goal:** Build complete, verified employment and education history for lead qualification

**Workflow:**
```typescript
// Promote scholar to researcher profile with ORCID enrichment
const profile = await promoteScholarToLead('sch_01k8ve8hcwdg2jx3p0vmxrh2cy', {
  enrichOrcid: true,
});

// Profile now has:
// - employment_history: [
//     { organization: "EvolutionaryScale", role: "Research Scientist", start_date: "2023-01" },
//     { organization: "Meta AI", role: "Research Scientist", start_date: "2019-06", end_date: "2022-12" },
//   ]
// - education_history: [
//     { institution: "UC Berkeley", degree: "PhD Computer Science", start_date: "2015", end_date: "2021" },
//   ]

// Use for lead scoring
if (hasRecentJobChange(profile.employment_history)) {
  profile.lead_score += 20; // Recent job change = buying opportunity
}

if (hasPhDFromTopSchool(profile.education_history)) {
  profile.lead_score += 15; // Top school = higher quality lead
}
```

### 2. Funding Opportunity Detection

**Goal:** Identify researchers with expiring grants (need new tools/services)

**Workflow:**
```typescript
// Find researchers with funding ending in next 6 months
const expiringFunding = db.prepare(`
  SELECT rp.*, json_extract(rp.funding_history, '$') as funding
  FROM researcher_profiles rp
  WHERE json_extract(rp.funding_history, '$[0].end_date') BETWEEN date('now') AND date('now', '+6 months')
  ORDER BY lead_score DESC
`).all();

// Create campaign targeting them
const campaign = createCampaign({
  name: "Expiring Grants Q2 2025",
  message: "Your NSF grant ends in 3 months. Here's how our platform can help you publish faster and apply for renewal...",
  target_audience: expiringFunding.map(r => r.id),
});
```

### 3. Institution-Based Targeting

**Goal:** Target all researchers at specific institutions (e.g., NIH, Harvard, Stanford)

**Workflow:**
```typescript
// Find all researchers currently at NIH
const nihResearchers = db.prepare(`
  SELECT rp.*
  FROM researcher_profiles rp
  WHERE json_extract(rp.employment_history, '$[0].organization') LIKE '%National Institutes of Health%'
    AND json_extract(rp.employment_history, '$[0].end_date') IS NULL
`).all();

// Create institution-specific campaign
const campaign = createCampaign({
  name: "NIH Researchers - Protein Structure Tools",
  target_audience: nihResearchers.map(r => r.id),
});
```

### 4. Peer Review Activity as Engagement Signal

**Goal:** Identify active reviewers (highly engaged in field)

**Workflow:**
```typescript
// Find researchers with high peer review activity
const activeReviewers = db.prepare(`
  SELECT * FROM researcher_profiles
  WHERE peer_review_count > 10
  ORDER BY peer_review_count DESC
  LIMIT 100
`).all();

// These are opinion leaders - prioritize for outreach
activeReviewers.forEach(reviewer => {
  updateLeadScore(reviewer.id, { engagement_signal: +15 });
});
```

### 5. Award Winners (Distinctions)

**Goal:** Target recent award winners for case studies, testimonials

**Workflow:**
```typescript
// Find researchers with recent awards/distinctions
const recentAwardees = db.prepare(`
  SELECT rp.*, json_extract(rp.distinctions, '$') as awards
  FROM researcher_profiles rp
  WHERE json_extract(rp.distinctions, '$[0].date') > date('now', '-1 year')
`).all();

// Invite for case study
recentAwardees.forEach(awardee => {
  sendEmail(awardee.email, {
    subject: "Congratulations on your award! Feature your research?",
    body: "We'd love to feature your award-winning work in a case study...",
  });
});
```

## Data Quality & Sync Strategy

### ORCID Data Quality

**Strengths:**
- **Authoritative:** Institution-verified
- **Structured:** Machine-readable, consistent format
- **Complete:** Full career history, not just current position
- **Persistent:** ORCID ID never changes

**Weaknesses:**
- **Coverage:** Only ~10-15% of researchers have ORCID IDs (vs 67K Google Scholar profiles)
- **Completeness:** Not all researchers fill out all sections (some have empty employments/fundings)
- **Timeliness:** Researchers may not update ORCID immediately after job changes
- **Privacy:** Some fields may be private (not public via API)

### Sync Strategy

**Option 1: Refresh on Demand (RECOMMENDED)**
- Enrich when researcher profile is created
- Re-enrich when user clicks "Refresh ORCID data" in UI
- Show "Last updated: 3 months ago" with refresh button

**Option 2: Scheduled Refresh**
- Nightly job refreshes all profiles with `orcid_enriched_at < 30 days ago`
- Respects ORCID API rate limits (24 requests/second public API)
- Only refresh active leads (lead_temperature = Warm or Hot)

**Option 3: Webhook-Based (Future)**
- ORCID doesn't support webhooks currently
- Could monitor RSS feeds for updates (per-ORCID feed available)
- Complex, not worth it for MVP

**Recommendation:** Start with Option 1 (on-demand), move to Option 2 (scheduled) once we have 500+ researcher profiles.

### Deduplication: ORCID as Universal Key

**Problem:** Scholar, ResearcherProfile, and ORCID data may refer to same person

**Solution:** ORCID ID is the **universal key** for deduplication

```typescript
async function promoteScholarToLead(scholarId: string): Promise<string> {
  const scholar = getScholar(scholarId);

  // If scholar has ORCID ID, check for existing profiles
  if (scholar.orcid_id) {
    const existing = db.prepare(`
      SELECT * FROM researcher_profiles WHERE orcid_id = ?
    `).get(scholar.orcid_id);

    if (existing) {
      // Link scholar to existing profile
      return linkScholarToResearcherProfile(scholarId, existing.id);
    }
  }

  // Also check by email
  if (scholar.email) {
    const existing = db.prepare(`
      SELECT rp.* FROM researcher_profiles rp
      JOIN individuals i ON rp.individual_id = i.id
      WHERE i.primary_email = ?
    `).get(scholar.email);

    if (existing) {
      // Link scholar to existing profile
      return linkScholarToResearcherProfile(scholarId, existing.id);
    }
  }

  // No duplicate found - create new profile
  return createNewResearcherProfile(scholar);
}
```

## Migration Plan

### Phase 1: Schema Updates (Week 1)

1. Extend Scholar schema with `orcid_id` field
2. Extend ResearcherProfile schema with ORCID fields
3. Add database columns to `scholars` and `researcher_profiles` tables
4. Update validators to accept new fields

### Phase 2: ORCID Enrichment Service (Week 1-2)

1. Implement `OrcidEnrichmentService` class
2. Add ORCID API client with rate limiting
3. Test with 10 sample ORCID IDs
4. Add error handling for private/missing data

### Phase 3: CLI & API (Week 2)

1. Add `enrich` CLI command
2. Add `/api/researcher-profiles/:id/enrich-orcid` endpoint
3. Add `/api/orcid/:orcidId` preview endpoint
4. Test enrichment workflow end-to-end

### Phase 4: Scholar Import Enhancement (Week 2)

1. Update `import-scholars.ts` to extract ORCID IDs
2. Re-run import to populate `scholars.orcid_id` for existing records
3. Verify ORCID ID extraction accuracy (spot-check 100 scholars)

### Phase 5: Frontend Integration (Week 3-4)

1. Add "Enrich with ORCID" button to researcher profile detail page
2. Show ORCID data in UI (employment timeline, funding history)
3. Add ORCID badge/icon for profiles with verified ORCID data
4. Build "ORCID Preview" modal before enrichment
5. Add "Refresh ORCID data" button (show last updated timestamp)

### Phase 6: Bulk Enrichment (Week 4)

1. Build script to bulk-enrich all profiles with ORCID IDs
2. Respect API rate limits (24 requests/second)
3. Run on top 100 researcher profiles first
4. Monitor data quality and fix issues
5. Roll out to all profiles

## Comparison Matrix: Scholar vs ORCID vs ResearcherProfile

| Feature | Scholar (Google) | ORCID Profile | ResearcherProfile (CRM) |
|---------|------------------|---------------|-------------------------|
| **ID Format** | LasDaRkAAAAJ | 0000-0001-2345-6789 | rsp_01k8ve8hcwdg2jx3p0vmxrh2cy |
| **Coverage** | 67K profiles | ~10K profiles | 2 profiles (growing) |
| **Data Source** | Google Scholar scrape | ORCID Public API | Manual + ORCID + Scholar enrichment |
| **Update Frequency** | Static (one-time import) | On-demand refresh | Real-time (CRM activity) |
| **Citation Metrics** | ✅ h-index, i10, citations | ❌ Not tracked | ✅ Copied from Scholar |
| **Publications** | ✅ Full list | ✅ DOIs only | ✅ Copied from Scholar |
| **Co-authors** | ✅ Network graph | ❌ Not tracked | ❌ (could derive from Scholar) |
| **Employment** | ⚠️ Current only | ✅ Full history | ✅ From ORCID + LinkedIn |
| **Education** | ❌ Not tracked | ✅ Full history | ✅ From ORCID + LinkedIn |
| **Funding** | ❌ Not tracked | ✅ Grant history | ✅ From ORCID + NIH |
| **Lead Scoring** | ❌ Not applicable | ❌ Not applicable | ✅ CRM field |
| **Engagement** | ❌ Not applicable | ❌ Not applicable | ✅ Email opens, webinars |
| **Use Case** | Discovery, network analysis | Identity verification, career data | Sales qualification, outreach |

## Success Metrics

**Enrichment Success:**
- 80%+ of promoted researcher profiles have ORCID data
- ORCID enrichment completes in <3 seconds
- <5% ORCID API failures (rate limits, network errors)
- 90%+ of ORCID employment history fields populated

**Data Quality:**
- 95%+ of ORCID employment records have organization + role + dates
- 80%+ of funding records have grant numbers
- No duplicate researcher profiles (ORCID deduplication works)

**User Adoption:**
- 50+ researchers enriched with ORCID in first month
- 10+ campaigns created targeting ORCID-enriched segments (e.g., "NIH researchers")
- 5+ opportunities created from ORCID-qualified leads

## Risks & Mitigations

### Risk 1: ORCID API Rate Limits

**Risk:** Public API limited to 24 requests/second, member API (paid) has higher limits

**Mitigation:**
- Implement rate limiting in `OrcidEnrichmentService`
- Cache ORCID data (don't refetch for 30 days)
- Batch enrichment runs overnight (not user-facing)
- Consider Member API if we hit limits ($0/year for basic, $5K/year for premium)

### Risk 2: Incomplete ORCID Profiles

**Risk:** Researcher has ORCID ID but empty employment/funding sections

**Mitigation:**
- Fall back to LinkedIn scraping for employment
- Fall back to NIH RePORTER for funding
- Show "ORCID profile incomplete" warning in UI
- Offer manual data entry

### Risk 3: Private ORCID Data

**Risk:** Researcher sets employment/education to "private" (not accessible via public API)

**Mitigation:**
- Public API only returns public data
- If critical data is private, ask researcher to make it public (via email outreach)
- Use alternative sources (LinkedIn, institution directories)

### Risk 4: Stale ORCID Data

**Risk:** Researcher changes jobs but doesn't update ORCID

**Mitigation:**
- Show "Last updated: 6 months ago" with "Refresh" button
- Cross-reference with LinkedIn for recent job changes
- Email researcher: "Is your ORCID profile up to date?"

## Conclusion

**Recommendation: ORCID as Enrichment Source (Option 3)**

Do NOT create a separate `orcid-profile` entity. Instead:

1. **Extend Scholar** with `orcid_id` field (many scholars have ORCID IDs)
2. **Extend ResearcherProfile** with ORCID-enriched fields (employment_history, education_history, funding_history)
3. **Enrich on promotion:** When scholar promoted to researcher profile, fetch ORCID data via API
4. **Cache ORCID data:** Store in ResearcherProfile, refresh on-demand or monthly

This approach:
- Keeps architecture simple (2 entities instead of 3)
- Leverages ORCID's authoritative data (verified employment, funding)
- Respects scale differences (67K scholars, ~10K with ORCID, ~500 researcher profiles)
- Enables powerful queries (target NIH researchers, find expiring grants)
- Supports peripheral influencer strategy (verified career data shows job changes, new institutions)

**Next Steps:**
1. User approval of this approach
2. Implement Phase 1 (schema extensions)
3. Build Phase 2 (ORCID enrichment service)
4. Deploy Phase 3-4 (CLI, API, import enhancement)
5. Roll out Phase 5-6 (frontend, bulk enrichment)

**Estimated Timeline:** 4 weeks for full implementation
**Estimated Effort:** 1 developer, 60-80 hours
**Estimated ROI:** Verified career data → better lead qualification → 20-30% improvement in sales conversion
