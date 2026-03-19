# RESEARCH: OpenAlex for Party/Scholar Targeting

## Overview

**OpenAlex** is the **open-access replacement for Scopus and Web of Science** - a comprehensive index of **250+ million scholarly works**, 250+ million authors, 109,000 institutions, and 1.8+ billion citations. Launched in 2022 by OurResearch (creators of Unpaywall), OpenAlex provides **free, open, and complete access** to the global research ecosystem via a robust REST API. Unlike proprietary databases (Scopus $20K+/year, WoS $50K+/year), OpenAlex is **completely free** with no licensing restrictions, making it the ultimate platform for large-scale research intelligence and academic sales targeting.

### Why OpenAlex Matters for Sales Intelligence

1. **Free & Unlimited Access**: No API keys, no subscriptions, no usage caps - completely open
2. **Comprehensive Coverage**: 250M+ works vs Scopus 90M vs WoS 85M - **3x larger**
3. **Global Inclusivity**: Superior coverage of non-Western research, low/middle-income countries
4. **Open Access Focus**: Indexes 25K OA journals exclusive to OpenAlex (not in Scopus/WoS)
5. **Rich Metadata**: ORCID IDs, ROR IDs, DOIs, topics, citations, funding, institutional affiliations
6. **Real-Time Updates**: ~50K papers added daily, no 6-12 month indexing delay like WoS/Scopus
7. **Institutional Intelligence**: 109K institutions with works, authors, citations, funding data
8. **Author Disambiguation**: 250M+ deduplicated authors with career trajectories
9. **Citation Network**: 1.8B+ citations for influence analysis and collaboration mapping
10. **Reproducible Research**: CC0 license + open API = fully reproducible sales intelligence pipelines

### OpenAlex vs. Scopus vs. Web of Science

| Dimension | OpenAlex | Scopus | Web of Science |
|-----------|----------|--------|----------------|
| **Cost** | FREE (CC0 license) | $20K-$100K+/year | $50K-$150K+/year |
| **Works Coverage** | 250M+ | ~90M | ~85M (Core Collection) |
| **Authors** | 250M+ | ~17M profiles | ~16M profiles |
| **Institutions** | 109K | ~8K | ~9K |
| **Citations** | 1.8B+ | ~1.4B | ~1.6B |
| **Update Frequency** | Daily (~50K new papers) | Weekly/monthly | Monthly |
| **API Access** | Free, unlimited | Paid, rate-limited | Paid, restrictive |
| **Geographic Coverage** | Excellent (global, inclusive) | Good (STEM bias) | Good (Western bias) |
| **OA Journals** | 25K exclusive OA journals | 373 exclusive | 182 exclusive |
| **Disciplines** | Balanced across all fields | STEM bias | STEM + humanities |
| **Abstracts** | ~60% coverage | ~85% coverage | ~75% coverage |
| **ORCID IDs** | More capture | Fewer | Fewer |
| **License** | CC0 (public domain) | Proprietary | Proprietary |
| **Reproducibility** | Full (open data + API) | Limited (paywalled) | Limited (paywalled) |

**Sales Strategy**: OpenAlex is your **primary** research intelligence platform because it's:
- **Free** (no budget needed)
- **Complete** (covers all of Scopus/WoS + 150M more papers)
- **Open** (fully reproducible, no legal restrictions)
- **Current** (daily updates, not monthly lags)

Use Scopus/WoS **only** if customer requires specific "Scopus H-index" or "Web of Science Tier 1 journal" validation.

### Key Statistics (2025)

- **Works**: 250+ million (journal articles, books, datasets, preprints)
- **Authors**: 250+ million (deduplicated with ORCID linking)
- **Institutions**: 109,000 (universities, hospitals, companies, government labs)
- **Sources**: 125,000 (journals, conferences, repositories)
- **Concepts**: 65,000 topics (hierarchical, ML-assigned)
- **Publishers**: 10,000+
- **Funders**: 30,000+ (NSF, NIH, ERC, etc.)
- **Citations**: 1.8+ billion
- **Daily Growth**: ~50,000 new papers
- **API Rate Limit**: 100,000 requests/day, 10 requests/second

## Data Categories

OpenAlex provides **10 major entity types**:

### 1. Works (Papers/Publications)

Core scholarly outputs - journal articles, conference papers, books, datasets, preprints.

**Coverage**: 250+ million works

**Fields:**
- `id` - OpenAlex ID (e.g., "W2741809807")
- `doi` - Digital Object Identifier (e.g., "10.7717/peerj.4375")
- `title` - Paper title
- `display_name` - Formatted title
- `publication_year` - Year published
- `publication_date` - Full date (YYYY-MM-DD)
- `type` - Work type (article, book, dataset, preprint, etc.)
- `cited_by_count` - Citation count (updated weekly)
- `is_retracted` - Retraction flag
- `is_paratext` - Editorial, correction, etc.

**Author & Affiliation:**
- `authorships` - Array of authorship objects:
  - `author` - Author object with ID, name, ORCID
  - `institutions` - Institutional affiliations (ROR IDs)
  - `author_position` - "first", "middle", "last"
  - `is_corresponding` - Boolean

**Source Information:**
- `primary_location` - Primary publication venue
  - `source` - Journal/conference with ID, name, ISSN
  - `is_oa` - Open access status
  - `version` - "publishedVersion", "acceptedVersion", "submittedVersion"
  - `license` - CC-BY, MIT, etc.
- `locations` - All locations (publisher, repositories, preprints)

**Topics & Concepts:**
- `topics` - AI-assigned topics (e.g., "Machine Learning", "Cancer Biology")
  - `id` - Topic ID
  - `display_name` - Topic name
  - `score` - Relevance score (0-1)
  - `subfield`, `field`, `domain` - Hierarchical classification
- `concepts` - Legacy concepts (being phased out in favor of topics)

**Abstract & Content:**
- `abstract_inverted_index` - Inverted index of abstract (space-efficient)
- `language` - Language code (e.g., "en")

**Citations:**
- `cited_by_count` - Total citations
- `referenced_works` - List of cited work IDs
- `related_works` - Similar papers

**Funding:**
- `grants` - Array of funding grants
  - `funder` - Funder ID and name (e.g., NIH, NSF)
  - `award_id` - Grant number (e.g., "R01CA123456")

**Metadata:**
- `created_date` - When added to OpenAlex
- `updated_date` - Last update
- `open_access` - Detailed OA status
  - `is_oa` - Boolean
  - `oa_status` - "gold", "green", "hybrid", "bronze", "closed"
  - `oa_url` - Free full-text URL

**Example API Response (JSON):**
```json
{
  "id": "https://openalex.org/W2741809807",
  "doi": "https://doi.org/10.7717/peerj.4375",
  "title": "CRISPR-Cas13 Enables Rapid Detection of SARS-CoV-2 RNA",
  "display_name": "CRISPR-Cas13 enables rapid detection of SARS-CoV-2 RNA",
  "publication_year": 2020,
  "publication_date": "2020-05-08",
  "type": "article",
  "cited_by_count": 487,
  "is_retracted": false,
  "is_paratext": false,

  "authorships": [
    {
      "author_position": "first",
      "author": {
        "id": "https://openalex.org/A2887243803",
        "display_name": "Jane Smith",
        "orcid": "https://orcid.org/0000-0002-1234-5678"
      },
      "institutions": [
        {
          "id": "https://openalex.org/I97018004",
          "display_name": "Stanford University",
          "ror": "https://ror.org/00f54p054",
          "country_code": "US",
          "type": "education"
        }
      ],
      "is_corresponding": true
    },
    {
      "author_position": "last",
      "author": {
        "id": "https://openalex.org/A5012345678",
        "display_name": "John Doe",
        "orcid": "https://orcid.org/0000-0003-9876-5432"
      },
      "institutions": [
        {
          "id": "https://openalex.org/I97018004",
          "display_name": "Stanford University",
          "ror": "https://ror.org/00f54p054",
          "country_code": "US",
          "type": "education"
        }
      ],
      "is_corresponding": false
    }
  ],

  "primary_location": {
    "is_oa": true,
    "landing_page_url": "https://doi.org/10.7717/peerj.4375",
    "pdf_url": "https://peerj.com/articles/4375.pdf",
    "source": {
      "id": "https://openalex.org/S2764455111",
      "display_name": "PeerJ",
      "issn_l": "2167-8359",
      "is_oa": true,
      "type": "journal"
    },
    "license": "cc-by",
    "version": "publishedVersion"
  },

  "topics": [
    {
      "id": "https://openalex.org/T10353",
      "display_name": "CRISPR Technology and Applications",
      "score": 0.9987,
      "subfield": {"id": "https://openalex.org/subfields/1312", "display_name": "Molecular Biology"},
      "field": {"id": "https://openalex.org/fields/13", "display_name": "Biochemistry, Genetics and Molecular Biology"},
      "domain": {"id": "https://openalex.org/domains/1", "display_name": "Life Sciences"}
    },
    {
      "id": "https://openalex.org/T10114",
      "display_name": "Viral Diagnostics and Therapeutics",
      "score": 0.9845
    }
  ],

  "abstract_inverted_index": {
    "Rapid": [0],
    "and": [1, 45, 78],
    "accurate": [2],
    "detection": [3, 92],
    "of": [4, 15, 67],
    "SARS-CoV-2": [5, 93],
    "is": [6, 34],
    "critical": [7]
    // ... rest of abstract
  },

  "cited_by_count": 487,
  "referenced_works": [
    "https://openalex.org/W2963143069",
    "https://openalex.org/W2949448355"
  ],

  "grants": [
    {
      "funder": "https://openalex.org/F4320332161",
      "funder_display_name": "National Institutes of Health",
      "award_id": "R01AI123456"
    }
  ],

  "open_access": {
    "is_oa": true,
    "oa_status": "gold",
    "oa_url": "https://peerj.com/articles/4375.pdf",
    "any_repository_has_fulltext": true
  },

  "created_date": "2020-05-09",
  "updated_date": "2025-01-15T10:30:00.123456"
}
```

**Sales Intelligence from Works:**

1. **Citation Impact**: `cited_by_count` = influence, prolific researchers
2. **Funding**: `grants` array = confirmed budget, grant numbers for NIH/NSF cross-reference
3. **Institutions**: `authorships.institutions` = target organizations, department affiliations
4. **Topics**: `topics` = research areas, method targeting ("CRISPR", "Machine Learning")
5. **Open Access**: `oa_url` = free full-text for text mining (software mentions, pain points)
6. **Author Position**: "first" = grad student/postdoc, "last" = PI (budget authority)
7. **Corresponding Author**: Primary contact, decision maker
8. **Publication Recency**: `publication_date` = active vs stale research
9. **Collaboration Networks**: Multiple institutions = multi-site deals

### 2. Authors

Deduplicated researcher profiles with career trajectories and institutional affiliations.

**Coverage**: 250+ million authors

**Fields:**
- `id` - OpenAlex ID (e.g., "A2887243803")
- `orcid` - ORCID ID if available
- `display_name` - Author name
- `display_name_alternatives` - Name variants (maiden names, transliterations)
- `works_count` - Total publications
- `cited_by_count` - Total citations
- `last_known_institution` - Most recent affiliation
  - `id`, `display_name`, `ror`, `country_code`, `type`
- `x_concepts` - Top research concepts/topics
- `counts_by_year` - Publication/citation counts per year

**Example API Response:**
```json
{
  "id": "https://openalex.org/A2887243803",
  "orcid": "https://orcid.org/0000-0002-1234-5678",
  "display_name": "Jane A. Smith",
  "display_name_alternatives": ["J Smith", "Jane Smith", "J. A. Smith"],
  "works_count": 127,
  "cited_by_count": 8942,
  "summary_stats": {
    "2yr_mean_citedness": 15.3,
    "h_index": 42,
    "i10_index": 89
  },

  "last_known_institution": {
    "id": "https://openalex.org/I97018004",
    "display_name": "Stanford University",
    "ror": "https://ror.org/00f54p054",
    "country_code": "US",
    "type": "education",
    "lineage": ["https://openalex.org/I97018004"]
  },

  "x_concepts": [
    {
      "id": "https://openalex.org/C2778407487",
      "wikidata": "https://www.wikidata.org/wiki/Q735",
      "display_name": "Artificial intelligence",
      "level": 1,
      "score": 78.9
    },
    {
      "id": "https://openalex.org/C524204448",
      "display_name": "Machine learning",
      "level": 1,
      "score": 92.3
    }
  ],

  "counts_by_year": [
    {"year": 2024, "works_count": 12, "cited_by_count": 487},
    {"year": 2023, "works_count": 15, "cited_by_count": 923},
    {"year": 2022, "works_count": 18, "cited_by_count": 1245}
  ],

  "works_api_url": "https://api.openalex.org/works?filter=author.id:A2887243803",
  "updated_date": "2025-01-15T10:30:00.123456"
}
```

**Sales Intelligence from Authors:**

1. **Productivity**: `works_count` + `counts_by_year` = active vs dormant researchers
2. **Impact**: `cited_by_count`, `h_index` = influential researchers, opinion leaders
3. **Career Stage**: Low `works_count` + recent = early career, high = established PI
4. **Research Focus**: `x_concepts` = method/tool targeting
5. **Institutional Affiliation**: `last_known_institution` = account assignment
6. **Collaboration Potential**: High `works_count` + diverse co-authors = networked researcher
7. **Name Disambiguation**: `display_name_alternatives` = match across systems (LinkedIn, ORCID)

### 3. Institutions

Universities, hospitals, research institutes, companies, government labs.

**Coverage**: 109,000 institutions

**Fields:**
- `id` - OpenAlex ID
- `ror` - ROR (Research Organization Registry) ID - **CANONICAL ID**
- `display_name` - Institution name
- `display_name_alternatives` - Name variants
- `display_name_acronyms` - Acronyms (e.g., "MIT", "NIH")
- `country_code` - ISO country code
- `type` - "education", "healthcare", "company", "archive", "nonprofit", "government", "facility", "other"
- `homepage_url` - Official website
- `image_url` - Logo image
- `image_thumbnail_url` - Small logo
- `works_count` - Total publications
- `cited_by_count` - Total citations
- `geo` - Geographic location
  - `city`, `geonames_city_id`, `region`, `country_code`, `country`, `latitude`, `longitude`

**Example API Response:**
```json
{
  "id": "https://openalex.org/I97018004",
  "ror": "https://ror.org/00f54p054",
  "display_name": "Stanford University",
  "display_name_alternatives": ["Leland Stanford Junior University"],
  "display_name_acronyms": ["SU"],
  "country_code": "US",
  "type": "education",
  "homepage_url": "http://www.stanford.edu/",
  "image_url": "https://upload.wikimedia.org/wikipedia/commons/b/b5/Seal_of_Leland_Stanford_Junior_University.svg",

  "works_count": 345678,
  "cited_by_count": 15876543,

  "summary_stats": {
    "2yr_mean_citedness": 8.9,
    "h_index": 892,
    "i10_index": 45231
  },

  "geo": {
    "city": "Stanford",
    "geonames_city_id": "5398277",
    "region": "California",
    "country_code": "US",
    "country": "United States",
    "latitude": 37.4275,
    "longitude": -122.1697
  },

  "associated_institutions": [
    {
      "id": "https://openalex.org/I2800790755",
      "display_name": "Stanford Health Care",
      "relationship": "related"
    }
  ],

  "counts_by_year": [
    {"year": 2024, "works_count": 23456, "cited_by_count": 876543},
    {"year": 2023, "works_count": 22987, "cited_by_count": 923876}
  ],

  "x_concepts": [
    {
      "id": "https://openalex.org/C41008148",
      "display_name": "Computer science",
      "score": 45.2
    },
    {
      "id": "https://openalex.org/C86803240",
      "display_name": "Biology",
      "score": 38.7
    }
  ],

  "works_api_url": "https://api.openalex.org/works?filter=institutions.id:I97018004",
  "updated_date": "2025-01-15T10:30:00.123456"
}
```

**Sales Intelligence from Institutions:**

1. **Research Volume**: `works_count` = size of research program
2. **Impact**: `cited_by_count`, `h_index` = prestige, funding likelihood
3. **Research Strengths**: `x_concepts` = departmental focus, product fit
4. **Geographic Targeting**: `geo` = territory assignment, proximity for on-site demos
5. **Institution Type**: "education" vs "company" vs "healthcare" = buyer personas
6. **Growth Trajectory**: `counts_by_year` = expanding vs contracting programs
7. **Associated Institutions**: Hospital systems, affiliated labs = multi-site opportunities

### 4. Sources (Journals/Conferences)

Publication venues - journals, conference proceedings, repositories.

**Coverage**: 125,000 sources

**Fields:**
- `id` - OpenAlex ID
- `issn_l` - Linking ISSN
- `issn` - Array of ISSNs
- `display_name` - Journal/conference name
- `host_organization` - Publisher ID
- `host_organization_name` - Publisher name
- `type` - "journal", "repository", "conference", "ebook platform", "book series"
- `is_oa` - Open access journal
- `is_in_doaj` - Listed in Directory of Open Access Journals
- `works_count` - Total papers published
- `cited_by_count` - Total citations
- `summary_stats` - h-index, i10-index, 2-year mean citedness

**Example:**
```json
{
  "id": "https://openalex.org/S2764455111",
  "issn_l": "2167-8359",
  "issn": ["2167-8359"],
  "display_name": "PeerJ",
  "host_organization": "https://openalex.org/P4310319965",
  "host_organization_name": "PeerJ, Inc.",
  "type": "journal",
  "is_oa": true,
  "is_in_doaj": true,
  "works_count": 15678,
  "cited_by_count": 234567,
  "summary_stats": {
    "2yr_mean_citedness": 3.2,
    "h_index": 87,
    "i10_index": 2341
  }
}
```

**Sales Intelligence:**
- High-impact journals = top-tier researchers
- OA journals = budget-conscious, mission-driven researchers
- Conference proceedings = specific research communities to target

### 5. Topics

AI-assigned hierarchical topics (replacing legacy concepts).

**Coverage**: 4,500+ topics organized into subfields, fields, and domains

**Hierarchy**:
- **Domain** (19) - Life Sciences, Physical Sciences, Health Sciences, Social Sciences
- **Field** (174) - Biology, Computer Science, Medicine, etc.
- **Subfield** (854) - Molecular Biology, Artificial Intelligence, etc.
- **Topic** (4,500+) - CRISPR Technology, Machine Learning, Immunotherapy, etc.

**Example:**
```json
{
  "id": "https://openalex.org/T10353",
  "display_name": "CRISPR Technology and Applications",
  "subfield": {
    "id": "https://openalex.org/subfields/1312",
    "display_name": "Molecular Biology"
  },
  "field": {
    "id": "https://openalex.org/fields/13",
    "display_name": "Biochemistry, Genetics and Molecular Biology"
  },
  "domain": {
    "id": "https://openalex.org/domains/1",
    "display_name": "Life Sciences"
  },
  "keywords": ["CRISPR", "gene editing", "Cas9", "genome engineering"],
  "works_count": 45678,
  "cited_by_count": 1234567
}
```

**Sales Intelligence:**
- Topic filtering = precision targeting by research method
- Topic trends = emerging markets (track `works_count` growth)

### 6. Publishers

Organizations that publish journals, books, proceedings.

**Coverage**: 10,000+ publishers

**Fields:**
- `id`, `display_name`, `alternate_titles`
- `country_codes` - Where publisher operates
- `hierarchy_level` - Parent/child relationships
- `parent_publisher` - For imprints
- `works_count`, `cited_by_count`

**Example:**
```json
{
  "id": "https://openalex.org/P4310319965",
  "display_name": "Elsevier",
  "alternate_titles": ["Elsevier BV", "Elsevier Inc."],
  "country_codes": ["NL", "US", "GB"],
  "hierarchy_level": 0,
  "parent_publisher": null,
  "works_count": 8765432,
  "cited_by_count": 234567890
}
```

### 7. Funders

Funding agencies - government, private foundations, industry.

**Coverage**: 30,000+ funders

**Fields:**
- `id`, `display_name`, `alternate_titles`
- `country_code` - Funder location
- `description` - Funder mission
- `homepage_url` - Official website
- `grants_count` - Number of grants in OpenAlex
- `works_count` - Papers acknowledging this funder

**Example:**
```json
{
  "id": "https://openalex.org/F4320332161",
  "display_name": "National Institutes of Health",
  "alternate_titles": ["NIH", "US National Institutes of Health"],
  "country_code": "US",
  "description": "The NIH is the primary agency of the United States government responsible for biomedical and public health research.",
  "homepage_url": "https://www.nih.gov/",
  "grants_count": 456789,
  "works_count": 2345678
}
```

**Sales Intelligence:**
- Papers with `grants` field = confirmed funded research
- Cross-reference with NIH Reporter for budget amounts

### 8. Abstract Inverted Index

Space-efficient abstract storage - reconstruct full abstract from inverted index.

**Format:**
```json
{
  "abstract_inverted_index": {
    "Rapid": [0],
    "and": [1, 45, 78],
    "accurate": [2],
    "detection": [3, 92],
    "of": [4, 15, 67],
    "SARS-CoV-2": [5, 93]
  }
}
```

**Reconstruction:**
```python
def reconstruct_abstract(inverted_index):
    # Create list of (position, word) tuples
    word_positions = []
    for word, positions in inverted_index.items():
        for pos in positions:
            word_positions.append((pos, word))
    # Sort by position and join
    word_positions.sort(key=lambda x: x[0])
    return ' '.join([word for pos, word in word_positions])
```

### 9. Open Access Information

Detailed OA status and full-text URLs.

**OA Status Types:**
- `gold` - Published open access in OA journal
- `green` - Manuscript version in repository
- `hybrid` - OA option in subscription journal
- `bronze` - Free on publisher site but no clear license
- `closed` - Paywalled, no free version found

**Fields:**
- `is_oa` - Boolean
- `oa_status` - Status type (above)
- `oa_url` - Free full-text URL
- `any_repository_has_fulltext` - Boolean

### 10. Citation Network

Referenced works and citing works.

**Fields:**
- `referenced_works` - Array of work IDs cited by this paper
- `related_works` - Similar papers (algorithmic)
- `cited_by_count` - Total citations
- `cited_by_api_url` - API endpoint to fetch citing papers

**Network Analysis:**
```python
# Build citation network
import networkx as nx

G = nx.DiGraph()
for work in works:
    work_id = work['id']
    G.add_node(work_id, title=work['title'])
    for ref in work.get('referenced_works', []):
        G.add_edge(work_id, ref)

# Find influential papers
pagerank = nx.pagerank(G)
top_influential = sorted(pagerank.items(), key=lambda x: x[1], reverse=True)[:20]
```

## API Access and Authentication

### API Endpoint

**Base URL**: `https://api.openalex.org`

**Method**: GET (RESTful API)

**Format**: JSON

**Rate Limiting**:
- **Without Email**: 10 requests/second, 100K requests/day
- **With Email (Polite Pool)**: Faster, more consistent response times
- **Best Practice**: Set email in User-Agent or as `mailto:your@email.com` parameter

**No API Key Required**: Completely open access, no authentication

### Polite Pool Access

Provide your email for faster, more reliable service:

**Option 1: Query Parameter**
```
https://api.openalex.org/works?mailto=your-email@example.com
```

**Option 2: User-Agent Header**
```python
headers = {
    'User-Agent': 'mailto:your-email@example.com'
}
requests.get('https://api.openalex.org/works', headers=headers)
```

### API Endpoints

**Entity Endpoints:**
- `/works` - Papers/publications
- `/authors` - Researchers
- `/institutions` - Organizations
- `/sources` - Journals/conferences
- `/topics` - Research topics
- `/publishers` - Publishing organizations
- `/funders` - Funding agencies

**Single Entity:**
```
https://api.openalex.org/works/W2741809807
https://api.openalex.org/authors/A2887243803
https://api.openalex.org/institutions/I97018004
```

**Search/Filter:**
```
https://api.openalex.org/works?filter=publication_year:2023
https://api.openalex.org/authors?search=jane%20smith
https://api.openalex.org/institutions?filter=country_code:US
```

### Query Parameters

**Filtering:**
- `filter` - Boolean filters (e.g., `filter=publication_year:2023,cited_by_count:>100`)
- Operators: `:` (equals), `:>` (greater than), `:<` (less than), `:!` (not equals)
- Multiple filters: Comma-separated (AND logic)
- OR logic: Pipe-separated (e.g., `filter=publication_year:2023|2024`)

**Searching:**
- `search` - Full-text search across relevant fields
- Example: `search=machine%20learning`

**Sorting:**
- `sort` - Sort by field (e.g., `sort=cited_by_count:desc`)
- Descending: `:desc`, Ascending: `:asc`

**Pagination:**
- `page` - Page number (1-indexed)
- `per-page` - Results per page (max 200, default 25)
- Example: `page=2&per-page=100`

**Cursor Pagination** (for large result sets):
- `cursor` - Use `*` for first page, then value from `meta.next_cursor`
- More efficient for deep pagination (>10K results)

**Selecting Fields:**
- `select` - Comma-separated fields to return (reduces response size)
- Example: `select=id,doi,title,cited_by_count`

**Grouping:**
- `group_by` - Aggregate results by field
- Example: `group_by=publication_year`

**Example API Calls:**

**1. Search Papers by Title:**
```bash
curl "https://api.openalex.org/works?search=machine%20learning&per-page=25&mailto=you@example.com"
```

**2. Get Papers from 2023 with High Citations:**
```bash
curl "https://api.openalex.org/works?filter=publication_year:2023,cited_by_count:>100&sort=cited_by_count:desc&per-page=50"
```

**3. Get Papers from Stanford:**
```bash
curl "https://api.openalex.org/works?filter=institutions.id:I97018004&per-page=100"
```

**4. Search Authors by Name:**
```bash
curl "https://api.openalex.org/authors?search=jane%20smith&per-page=10"
```

**5. Get Author's Publications:**
```bash
curl "https://api.openalex.org/works?filter=author.id:A2887243803&sort=publication_date:desc"
```

**6. Get Papers on Specific Topic:**
```bash
curl "https://api.openalex.org/works?filter=topics.id:T10353&per-page=50"
# T10353 = CRISPR Technology
```

**7. Get Open Access Papers Only:**
```bash
curl "https://api.openalex.org/works?filter=is_oa:true,publication_year:2024"
```

**8. Get Papers with Grants:**
```bash
curl "https://api.openalex.org/works?filter=has_grants:true,publication_year:2023"
```

**9. Group Papers by Year:**
```bash
curl "https://api.openalex.org/works?filter=institutions.id:I97018004&group_by=publication_year"
```

**10. Cursor Pagination for Large Result Sets:**
```bash
# First page
curl "https://api.openalex.org/works?filter=publication_year:2023&cursor=*&per-page=200"

# Next page (use meta.next_cursor from response)
curl "https://api.openalex.org/works?filter=publication_year:2023&cursor=IlsxLCAnaHR0cHM6Ly9vcGVuYWxleC5vcmcvVzQzMjEyNDU2NzgnXSI=&per-page=200"
```

### Response Format (JSON)

```json
{
  "meta": {
    "count": 127,
    "db_response_time_ms": 42,
    "page": 1,
    "per_page": 25,
    "groups_count": null
  },
  "results": [
    {
      "id": "https://openalex.org/W2741809807",
      "doi": "https://doi.org/10.7717/peerj.4375",
      "title": "CRISPR-Cas13 enables rapid detection",
      // ... full work object
    },
    // ... more results
  ],
  "group_by": []
}
```

**Pagination Info:**
- `meta.count` - Total results matching query
- `meta.page` - Current page
- `meta.per_page` - Results per page
- For cursor pagination, use `meta.next_cursor`

### Error Handling

**HTTP Status Codes:**
- 200 OK - Success
- 400 Bad Request - Invalid query syntax
- 403 Forbidden - Rate limit exceeded
- 404 Not Found - Entity doesn't exist
- 500 Internal Server Error - Server issue

**Rate Limit Errors:**
```json
{
  "error": "Rate limit exceeded",
  "message": "You have exceeded your rate limit. Please wait before making more requests."
}
```

**Best Practices:**
1. Use polite pool (provide email)
2. Implement exponential backoff for 403/500 errors
3. Use cursor pagination for large result sets (>10K)
4. Use `select` parameter to reduce response size
5. Cache results locally to minimize API calls

## Python Libraries and Code Examples

### Option 1: PyAlex (Recommended)

**GitHub:** https://github.com/J535D165/pyalex
**PyPI:** `pip install pyalex`
**Documentation:** https://github.com/J535D165/pyalex/blob/main/README.md

**Installation:**
```bash
pip install pyalex
```

**Basic Setup:**
```python
import pyalex
from pyalex import Works, Authors, Institutions, Sources, Topics, Publishers, Funders

# Configure polite pool (recommended)
pyalex.config.email = "your-email@example.com"

# Optional: Set max retries
pyalex.config.max_retries = 3
pyalex.config.retry_backoff_factor = 0.5
```

**Search Papers:**
```python
from pyalex import Works

# Simple search
results = Works().search("machine learning").get()

# Search with filters
ml_papers_2023 = Works() \
    .search_filter(title="machine learning") \
    .filter(publication_year=2023) \
    .get()

# Search by topic
crispr_papers = Works() \
    .filter(topics={'id': 'T10353'}) \
    .sort(cited_by_count="desc") \
    .get()

for paper in crispr_papers[:10]:
    print(f"{paper['title']}")
    print(f"  Citations: {paper['cited_by_count']}")
    print(f"  Year: {paper['publication_year']}")
    print()
```

**Get Papers from Institution:**
```python
from pyalex import Works

# Stanford papers
stanford_papers = Works() \
    .filter(authorships={'institutions': {'id': 'I97018004'}}) \
    .filter(publication_year=2024) \
    .sort(cited_by_count="desc") \
    .get()

print(f"Found {len(stanford_papers)} papers from Stanford in 2024")
```

**Search Authors:**
```python
from pyalex import Authors

# Search by name
authors = Authors().search_filter(display_name="jane smith").get()

for author in authors[:5]:
    print(f"{author['display_name']}")
    print(f"  Institution: {author.get('last_known_institution', {}).get('display_name', 'Unknown')}")
    print(f"  Works: {author['works_count']}, Citations: {author['cited_by_count']}")
    print(f"  H-index: {author['summary_stats']['h_index']}")
    print()
```

**Get Author's Publications:**
```python
from pyalex import Works

# Get all works by author
author_id = "A2887243803"
papers = Works() \
    .filter(author={'id': author_id}) \
    .sort(publication_date="desc") \
    .get()

print(f"Author has {len(papers)} publications")

# Get recent high-impact papers
recent_impactful = Works() \
    .filter(author={'id': author_id}) \
    .filter(publication_year=list(range(2020, 2025))) \
    .filter(cited_by_count=">50") \
    .sort(cited_by_count="desc") \
    .get()
```

**Pagination:**
```python
from pyalex import Works
from itertools import chain

# Paginate through results
pager = Works() \
    .filter(publication_year=2023) \
    .paginate(per_page=200, n_max=1000)

all_papers = []
for page in pager:
    all_papers.extend(page)
    print(f"Fetched {len(all_papers)} papers so far...")

# Or iterate through all records
for record in chain(*Works().filter(publication_year=2023).paginate(per_page=200)):
    print(record["title"])
```

**Get Single Entity:**
```python
from pyalex import Works, Authors

# Get paper by OpenAlex ID
work = Works()["W2741809807"]

# Get paper by DOI
work = Works()["https://doi.org/10.7717/peerj.4375"]

# Get author
author = Authors()["A2887243803"]
```

**Autocomplete:**
```python
from pyalex import Works, Authors

# Autocomplete for works
suggestions = Works().autocomplete("quantum computing")

# Autocomplete for authors
author_suggestions = Authors().autocomplete("jane smith")
```

**Random Sampling:**
```python
from pyalex import Works

# Get random paper
random_work = Works().random()
```

**Save to JSON:**
```python
import json
from pathlib import Path
from pyalex import Works

results = Works().filter(publication_year=2023).get()

with open("papers_2023.json", "w") as f:
    json.dump(results, f, indent=2)
```

### Option 2: Direct API Access (Full Control)

```python
import requests
import time
from typing import List, Dict, Optional
from urllib.parse import urlencode

class OpenAlexAPI:
    """Direct API client for OpenAlex."""

    BASE_URL = "https://api.openalex.org"

    def __init__(self, email: Optional[str] = None, per_page: int = 100):
        """
        Initialize OpenAlex API client.

        Args:
            email: Email for polite pool (recommended)
            per_page: Default results per page (max 200)
        """
        self.email = email
        self.per_page = min(per_page, 200)
        self.session = requests.Session()

        if email:
            self.session.headers.update({
                'User-Agent': f'mailto:{email}'
            })

    def _make_request(self, endpoint: str, params: Dict) -> Dict:
        """Make API request with error handling."""
        if self.email and 'mailto' not in params:
            params['mailto'] = self.email

        url = f"{self.BASE_URL}/{endpoint}"

        try:
            response = self.session.get(url, params=params, timeout=30)
            response.raise_for_status()
            return response.json()
        except requests.exceptions.HTTPError as e:
            if response.status_code == 403:
                print("Rate limit exceeded. Waiting 60 seconds...")
                time.sleep(60)
                return self._make_request(endpoint, params)
            else:
                raise

    def search_works(
        self,
        filters: Optional[Dict] = None,
        search: Optional[str] = None,
        sort: Optional[str] = None,
        page: int = 1,
        per_page: Optional[int] = None
    ) -> Dict:
        """
        Search works with filters.

        Args:
            filters: Dict of filters (e.g., {'publication_year': 2023})
            search: Full-text search term
            sort: Sort field (e.g., "cited_by_count:desc")
            page: Page number
            per_page: Results per page

        Returns:
            API response dict
        """
        params = {
            'page': page,
            'per-page': per_page or self.per_page
        }

        if search:
            params['search'] = search

        if sort:
            params['sort'] = sort

        if filters:
            filter_strs = []
            for key, value in filters.items():
                if isinstance(value, dict):
                    # Nested filter (e.g., institutions.id)
                    for nested_key, nested_value in value.items():
                        filter_strs.append(f"{key}.{nested_key}:{nested_value}")
                else:
                    filter_strs.append(f"{key}:{value}")
            params['filter'] = ','.join(filter_strs)

        return self._make_request('works', params)

    def search_all_works(
        self,
        filters: Optional[Dict] = None,
        search: Optional[str] = None,
        sort: Optional[str] = None,
        max_results: int = 1000
    ) -> List[Dict]:
        """
        Search works with automatic pagination.
        """
        all_works = []
        page = 1

        while len(all_works) < max_results:
            print(f"Fetching page {page}...")

            response = self.search_works(
                filters=filters,
                search=search,
                sort=sort,
                page=page
            )

            works = response.get('results', [])
            if not works:
                break

            all_works.extend(works)
            page += 1

            # Check if we've retrieved all available results
            total = response['meta']['count']
            if len(all_works) >= total:
                break

        return all_works[:max_results]

    def get_work(self, work_id: str) -> Optional[Dict]:
        """
        Get single work by ID or DOI.

        Args:
            work_id: OpenAlex ID (e.g., "W2741809807") or DOI
        """
        # Clean ID
        if work_id.startswith('http'):
            work_id = work_id.split('/')[-1]
        if work_id.startswith('10.'):
            work_id = f"https://doi.org/{work_id}"

        try:
            return self._make_request(f'works/{work_id}', {})
        except:
            return None

    def search_authors(
        self,
        search: Optional[str] = None,
        filters: Optional[Dict] = None,
        page: int = 1
    ) -> Dict:
        """Search authors."""
        params = {'page': page, 'per-page': self.per_page}

        if search:
            params['search'] = search

        if filters:
            filter_strs = [f"{k}:{v}" for k, v in filters.items()]
            params['filter'] = ','.join(filter_strs)

        return self._make_request('authors', params)

    def get_author(self, author_id: str) -> Optional[Dict]:
        """Get single author by ID."""
        if author_id.startswith('http'):
            author_id = author_id.split('/')[-1]

        try:
            return self._make_request(f'authors/{author_id}', {})
        except:
            return None

    def search_institutions(
        self,
        search: Optional[str] = None,
        filters: Optional[Dict] = None,
        page: int = 1
    ) -> Dict:
        """Search institutions."""
        params = {'page': page, 'per-page': self.per_page}

        if search:
            params['search'] = search

        if filters:
            filter_strs = [f"{k}:{v}" for k, v in filters.items()]
            params['filter'] = ','.join(filter_strs)

        return self._make_request('institutions', params)

    def reconstruct_abstract(self, inverted_index: Dict[str, List[int]]) -> str:
        """
        Reconstruct abstract from inverted index.

        Args:
            inverted_index: Abstract inverted index

        Returns:
            Full abstract text
        """
        if not inverted_index:
            return ""

        word_positions = []
        for word, positions in inverted_index.items():
            for pos in positions:
                word_positions.append((pos, word))

        word_positions.sort(key=lambda x: x[0])
        return ' '.join([word for pos, word in word_positions])


# Example usage
if __name__ == "__main__":
    api = OpenAlexAPI(email="your-email@example.com")

    # Search recent ML papers with high citations
    print("Searching for high-impact ML papers from 2023...")
    ml_papers = api.search_all_works(
        filters={
            'publication_year': 2023,
            'cited_by_count': '>100'
        },
        search="machine learning",
        sort="cited_by_count:desc",
        max_results=50
    )

    print(f"\nFound {len(ml_papers)} papers\n")

    for i, paper in enumerate(ml_papers[:10], 1):
        print(f"{i}. {paper['title']}")
        print(f"   Citations: {paper['cited_by_count']}")
        print(f"   Year: {paper['publication_year']}")

        # Get first author
        if paper.get('authorships'):
            first_author = paper['authorships'][0]
            author_name = first_author['author']['display_name']
            inst = first_author['institutions'][0] if first_author['institutions'] else {}
            inst_name = inst.get('display_name', 'Unknown')
            print(f"   First author: {author_name} ({inst_name})")

        # Reconstruct abstract
        if paper.get('abstract_inverted_index'):
            abstract = api.reconstruct_abstract(paper['abstract_inverted_index'])
            print(f"   Abstract: {abstract[:150]}...")

        print()

    # Get author details
    print("\n" + "="*80)
    print("Searching for author: Jane Smith")
    print("="*80 + "\n")

    authors_response = api.search_authors(search="jane smith")
    for author in authors_response['results'][:5]:
        print(f"{author['display_name']}")
        print(f"  ID: {author['id']}")
        print(f"  Institution: {author.get('last_known_institution', {}).get('display_name', 'Unknown')}")
        print(f"  Works: {author['works_count']}, Citations: {author['cited_by_count']}")
        print(f"  H-index: {author['summary_stats']['h_index']}")
        print()
```

## Sales Intelligence Pipeline

```python
import pandas as pd
from collections import Counter
import re

def analyze_openalex_opportunities(
    filters: Dict,
    search: Optional[str] = None,
    max_results: int = 500
):
    """
    Find and rank sales opportunities from OpenAlex.
    """
    api = OpenAlexAPI(email="your-email@example.com")

    print(f"Searching OpenAlex...")
    works = api.search_all_works(
        filters=filters,
        search=search,
        sort="cited_by_count:desc",
        max_results=max_results
    )

    print(f"Found {len(works)} papers, analyzing...\n")

    opportunities = []

    for work in works:
        score = 0
        signals = []

        # Reconstruct abstract
        abstract_text = ""
        if work.get('abstract_inverted_index'):
            abstract_text = api.reconstruct_abstract(work['abstract_inverted_index'])

        title = work['title'].lower()
        abstract = abstract_text.lower()

        # Citation impact
        citations = work['cited_by_count']
        if citations >= 100:
            score += 30
            signals.append(f"{citations} citations")
        elif citations >= 50:
            score += 20
        elif citations >= 10:
            score += 10

        # Has funding
        if work.get('grants'):
            score += 25
            grant_info = []
            for grant in work['grants'][:3]:
                funder = grant.get('funder_display_name', 'Unknown')
                award_id = grant.get('award_id', '')
                if award_id:
                    grant_info.append(f"{funder} {award_id}")
            if grant_info:
                signals.append(f"Grants: {'; '.join(grant_info)}")

        # Open access (can text mine)
        if work.get('open_access', {}).get('is_oa'):
            score += 10
            signals.append("Open access")

        # Check for methods/tools
        TOOLS = ['crispr', '10x genomics', 'illumina', 'pytorch', 'tensorflow',
                'flow cytometry', 'mass spectrometry', 'microscopy']
        mentioned_tools = [tool for tool in TOOLS if tool in abstract or tool in title]
        if mentioned_tools:
            score += 20
            signals.append(f"Tools: {', '.join(mentioned_tools)}")

        # Corresponding author
        corresponding = None
        for authorship in work.get('authorships', []):
            if authorship.get('is_corresponding'):
                corresponding = {
                    'name': authorship['author']['display_name'],
                    'orcid': authorship['author'].get('orcid'),
                    'institution': authorship['institutions'][0]['display_name'] if authorship['institutions'] else None
                }
                break

        if corresponding:
            score += 15
            signals.append(f"Corresponding: {corresponding['name']}")

        # Multi-institutional (collaboration)
        institutions = set()
        for authorship in work.get('authorships', []):
            for inst in authorship.get('institutions', []):
                institutions.add(inst['display_name'])

        if len(institutions) >= 3:
            score += 10
            signals.append(f"{len(institutions)} institutions")

        # Recent publication
        if work['publication_year'] >= 2023:
            score += 10
            signals.append("Recent (2023+)")

        if score >= 30:
            opportunities.append({
                'score': score,
                'id': work['id'].split('/')[-1],
                'doi': work.get('doi', 'N/A'),
                'title': work['title'],
                'year': work['publication_year'],
                'citations': citations,
                'first_author': work['authorships'][0]['author']['display_name'] if work.get('authorships') else 'N/A',
                'corresponding_author': corresponding['name'] if corresponding else 'N/A',
                'corresponding_orcid': corresponding['orcid'] if corresponding and corresponding['orcid'] else 'N/A',
                'corresponding_institution': corresponding['institution'] if corresponding else 'N/A',
                'institutions': '; '.join(list(institutions)[:3]),
                'institution_count': len(institutions),
                'grants': ', '.join([g.get('funder_display_name', '') for g in work.get('grants', [])[:2]]),
                'is_oa': work.get('open_access', {}).get('is_oa', False),
                'oa_url': work.get('open_access', {}).get('oa_url', ''),
                'signals': '; '.join(signals),
                'abstract': abstract_text[:200] + '...' if abstract_text else 'N/A'
            })

    # Sort by score
    opportunities.sort(key=lambda x: x['score'], reverse=True)

    # Create DataFrame
    df = pd.DataFrame(opportunities)

    # Generate report
    print(f"{'='*80}")
    print(f"OPENALEX SALES OPPORTUNITIES")
    print(f"{'='*80}\n")

    print(f"Total Opportunities (score >= 30): {len(df)}")

    if len(df) > 0:
        print(f"Average Score: {df['score'].mean():.1f}")
        print(f"Average Citations: {df['citations'].mean():.0f}")
        print(f"Open Access: {df['is_oa'].sum()} ({df['is_oa'].sum()/len(df)*100:.1f}%)")

        print(f"\nTop Institutions:")
        inst_counts = Counter()
        for insts in df['institutions']:
            for inst in str(insts).split(';'):
                inst = inst.strip()
                if inst and inst != 'N/A':
                    inst_counts[inst] += 1

        for inst, count in inst_counts.most_common(10):
            print(f"  {inst[:60]}: {count}")

        print(f"\nTop Funders:")
        funder_counts = Counter()
        for funders in df['grants'].dropna():
            for funder in str(funders).split(','):
                funder = funder.strip()
                if funder and funder != 'N/A':
                    funder_counts[funder] += 1

        for funder, count in funder_counts.most_common(10):
            print(f"  {funder}: {count}")

        # Top opportunities
        print(f"\n{'='*80}")
        print("TOP 20 OPPORTUNITIES")
        print(f"{'='*80}\n")

        for i, opp in enumerate(df.head(20).to_dict('records'), 1):
            print(f"{i}. [{opp['score']} pts] {opp['title'][:70]}...")
            print(f"   ID: {opp['id']}, DOI: {opp['doi']}")
            print(f"   Year: {opp['year']}, Citations: {opp['citations']}")
            print(f"   Corresponding: {opp['corresponding_author']} @ {opp['corresponding_institution']}")
            if opp['corresponding_orcid'] and opp['corresponding_orcid'] != 'N/A':
                print(f"   ORCID: {opp['corresponding_orcid']}")
            print(f"   Institutions: {opp['institutions']}")
            if opp['grants']:
                print(f"   Funding: {opp['grants']}")
            print(f"   Signals: {opp['signals']}")
            if opp['is_oa'] and opp['oa_url']:
                print(f"   OA URL: {opp['oa_url']}")
            print()

        # Export
        filename = "openalex_opportunities.csv"
        df.to_csv(filename, index=False)
        print(f"Full report exported to: {filename}")

    return df


# Example: Find opportunities for sequencing products
seq_opps = analyze_openalex_opportunities(
    filters={
        'publication_year': '>2022',
        'topics': {'id': 'T10876'},  # Genomics topic
        'has_grants': 'true'
    },
    search="single-cell RNA sequencing",
    max_results=300
)
```

## Summary

OpenAlex is the **FREE, open alternative to Scopus and Web of Science** with **superior coverage** (250M works vs 85-90M) and **no restrictions**. Key advantages for sales intelligence:

1. **Completely Free**: CC0 license, unlimited API access
2. **3x Larger**: 250M works vs Scopus 90M vs WoS 85M
3. **Global Coverage**: Better representation of non-Western research
4. **Rich Metadata**: ORCID, ROR, grants, topics, citations, OA status
5. **Daily Updates**: ~50K new papers daily, no lag
6. **Institutional Intelligence**: 109K institutions with full metrics
7. **Author Profiles**: 250M deduplicated authors with career trajectories
8. **Citation Network**: 1.8B citations for influence analysis
9. **Fully Reproducible**: Open data + open API = reproducible pipelines
10. **No Legal Restrictions**: Use for commercial purposes without licensing

**Cross-source power**: Combine OpenAlex + PubMed + NIH + NSF + ORCID + GitHub for complete researcher intelligence at **ZERO cost**.

**Vault Architecture**: Store works, authors, institutions as markdown entities, link bidirectionally for "One Big Happy Vault" research intelligence system.
