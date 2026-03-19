# RESEARCH: USPTO Patents for Party/Scholar Targeting

## Overview

The **United States Patent and Trademark Office (USPTO)** maintains the world's most comprehensive patent database with **11+ million granted patents** dating back to 1790. Patents represent the **intersection of academic research and commercialization** - they reveal which researchers are translating discoveries into products, building companies, and actively protecting intellectual property. For sales intelligence, patents signal **innovation leadership, commercial intent, industry partnerships, and significant R&D investment**.

### Why USPTO Patents Matter for Sales Intelligence

1. **Commercialization Intent**: Patents = researchers moving beyond publications to products
2. **Industry Partnerships**: Corporate assignees indicate company relationships, licensing deals
3. **R&D Investment**: Patents cost $10K-$50K+ to file/maintain = serious commitment
4. **Innovation Leadership**: Patent citations = influence beyond academic publications
5. **Technology Readiness**: Patented technology closer to market than lab-stage research
6. **Spin-Out Companies**: Inventor names + startup assignees = entrepreneurial researchers
7. **Research Areas**: Patent classifications (CPC/IPC) = precise technology targeting
8. **Grant Funding Correlation**: Many patents cite NIH/NSF grants in acknowledgments
9. **Institutional IP Programs**: Universities with strong patent portfolios = well-funded tech transfer offices
10. **Product Development Signals**: Continuations, divisionals = active product development

### Patents vs. Publications: Different Intelligence

| Dimension | Patents | Publications (Papers) |
|-----------|---------|----------------------|
| **Intent** | Commercial protection | Knowledge dissemination |
| **Cost** | $10K-$50K+ (filing + maintenance) | Free (or article processing charge) |
| **Timing** | 18-36 months lag (filing → publication) | 6-18 months lag (submission → publication) |
| **Assignee** | Company, university, individual | Academic institution |
| **Claims** | Legal protection scope | Scientific claims |
| **Citations** | Prior art (legal) | Scientific lineage |
| **Audience** | Lawyers, competitors, investors | Researchers, peers |
| **Signal** | "We're commercializing this" | "We discovered this" |
| **Success Metric** | Licensing revenue, product sales | Citations, impact factor |
| **Buyer Persona** | Entrepreneur, commercializer, industry partner | Academic researcher |

**Sales Strategy**: Use patents to identify **commercialization-focused researchers** who are:
- Starting companies (need product development tools, manufacturing equipment)
- Licensing to industry (industry partnerships = budgets for pilot manufacturing)
- Building IP portfolios (serious about translation = long-term customers)

### Key USPTO Statistics (2025)

- **Total Patents**: 11+ million granted patents (1790-present)
- **Annual Grants**: ~350,000 patents/year (~1,000/day)
- **Patent Applications**: ~650,000 filed/year
- **Inventors**: Millions (many with multiple patents)
- **Assignees**: Universities, companies, individuals
- **Patent Pending Period**: 18-36 months (application → grant)
- **Public Disclosure**: Applications published at 18 months (before grant)
- **APIs**: PatentsView API (free), USPTO Bulk Data (free XML downloads)

## Data Categories

USPTO patent data provides **12 major data categories**:

### 1. Patent Identification

Core identifiers for linking patents across systems.

**Fields:**
- `patent_number` - Granted patent number (e.g., "10,234,567")
- `patent_id` - PatentsView internal ID
- `patent_date` - Grant date (YYYY-MM-DD)
- `patent_type` - "utility", "design", "plant", "reissue"
- `patent_title` - Invention title
- `patent_abstract` - Brief description (150-300 words)

**Patent Number Formats:**
- **Pre-2001**: 6-7 digits (e.g., "5,234,567")
- **Post-2001**: 7-8 digits (e.g., "10,234,567")
- **Design Patents**: Start with "D" (e.g., "D789,123")
- **Plant Patents**: Start with "PP" (e.g., "PP28,456")

**Patent Types:**
- **Utility Patents** (>95%): New processes, machines, compositions, manufactures
- **Design Patents** (~2%): Ornamental designs (Apple iPhone design, Coca-Cola bottle)
- **Plant Patents** (<1%): Asexually reproduced plants (new rose varieties, fruit trees)
- **Reissue Patents**: Corrections to previously granted patents

**Example API Response (PatentsView JSON):**
```json
{
  "patent_number": "10234567",
  "patent_id": "10234567",
  "patent_date": "2019-03-19",
  "patent_type": "utility",
  "patent_title": "CRISPR-Based Gene Therapy Delivery System",
  "patent_abstract": "The present invention relates to a novel CRISPR-Cas9 delivery system using lipid nanoparticles for in vivo gene editing. The system achieves 80% transfection efficiency in liver cells with minimal off-target effects. Applications include treatment of genetic disorders such as sickle cell disease and beta-thalassemia.",
  "patent_num_claims": 27,
  "patent_num_cited_by_us_patents": 45,
  "patent_num_us_patent_citations": 78,
  "wipo_kind": "B2"
}
```

**Sales Intelligence:**
- **Patent Title**: Keywords indicate technology area (target precision)
- **Grant Date**: Recent patents = active innovation
- **Citation Count**: Highly cited = foundational technology, influential inventor
- **Claims Count**: More claims = broader protection = more serious IP strategy

### 2. Inventors

The researchers/engineers who created the invention - PRIMARY sales targets.

**Fields:**
- `inventor_id` - PatentsView unique ID (disambiguated)
- `inventor_first_name`, `inventor_last_name` - Name
- `inventor_city`, `inventor_state`, `inventor_country` - Location
- `inventor_latitude`, `inventor_longitude` - Geocoding
- `inventor_total_num_patents` - Total patents by this inventor
- `inventor_firstnamed_total_num_patents` - Patents where they're first inventor

**Name Disambiguation:**
PatentsView uses advanced algorithms to disambiguate inventors (John Smith at Stanford ≠ John Smith at MIT). This enables:
- Career trajectory tracking
- Collaboration network analysis
- Prolific inventor identification

**Inventor Position Signals:**
- **First Inventor**: Typically the lead researcher (grad student, postdoc, junior faculty)
- **Last Inventor**: Often the PI/lab head (senior researcher with budget authority)
- **Corresponding Inventor**: Primary contact (in some patents)

**Example Inventor Data:**
```json
{
  "inventor_id": "4567890",
  "inventor_first_name": "Jennifer",
  "inventor_last_name": "Doudna",
  "inventor_city": "Berkeley",
  "inventor_state": "CA",
  "inventor_country": "US",
  "inventor_latitude": 37.8715,
  "inventor_longitude": -122.2730,
  "inventor_total_num_patents": 47,
  "inventor_firstnamed_total_num_patents": 15
}
```

**Sales Intelligence:**

1. **Prolific Inventors**: High `inventor_total_num_patents` = serial innovators, entrepreneurial mindset
2. **Career Stage**: Low patent count + first-named = early career, high = established
3. **Geographic Clustering**: Inventor location → institutional affiliation, proximity for on-site demos
4. **Cross-Reference with ORCID**: Name + institution → ORCID ID → publications → grants
5. **Collaboration Networks**: Co-inventors = research partnerships, lab structure
6. **Industry Experience**: Patents assigned to companies = industry relationships

### 3. Assignees

Organizations that own the patent rights - indicates commercialization pathway.

**Fields:**
- `assignee_id` - Unique ID (disambiguated)
- `assignee_organization` - Organization name
- `assignee_type` - Type code (see below)
- `assignee_first_name`, `assignee_last_name` - If individual assignee
- `assignee_city`, `assignee_state`, `assignee_country` - Location
- `assignee_total_num_patents` - Total patents owned

**Assignee Types:**
- **2**: US Company or Corporation
- **3**: Foreign Company or Corporation
- **4**: US Individual
- **5**: Foreign Individual
- **6**: US Government
- **7**: Foreign Government
- **8**: Country Government
- **9**: State Government (US)

**Example Assignee Data:**
```json
{
  "assignee_id": "9876543",
  "assignee_organization": "The Regents of the University of California",
  "assignee_type": "2",
  "assignee_city": "Oakland",
  "assignee_state": "CA",
  "assignee_country": "US",
  "assignee_total_num_patents": 15234,
  "assignee_latitude": 37.8044,
  "assignee_longitude": -122.2712
}
```

**Sales Intelligence by Assignee Type:**

| Assignee Type | Interpretation | Sales Approach |
|---------------|---------------|----------------|
| University | University tech transfer, likely academic inventor | Research tools, lab equipment, pilot manufacturing |
| Large Company (IBM, Google, Pfizer) | Corporate R&D, well-funded | Enterprise solutions, volume discounts |
| Startup/Small Company | Spin-out from university, venture-backed | Agile tools, flexible pricing, growth partnerships |
| Individual Inventor | Unassigned or inventor-owned | May be consultants, small labs, or pre-incorporation |
| Government Lab (NIH, DOE, DoD) | Federal research, public-private partnerships | Specialized equipment, compliance-focused products |

**University Assignees Signal**:
- **Strong Tech Transfer Office**: Universities with 100+ patents/year have active commercialization programs
- **Licensing Opportunities**: University patents often licensed to startups → identify spin-outs
- **Industry Partnerships**: Co-assigned patents (university + company) = collaboration

**Startup Assignees Signal**:
```python
# Identify potential spin-outs
if assignee_organization contains ['Inc', 'LLC', 'Corp', 'Co.']:
    if assignee_total_num_patents < 50:  # Small patent portfolio
        if inventor_location == assignee_location:  # Same city
            # Likely spin-out from nearby university
            signal = "Startup spin-out - early stage, needs infrastructure"
```

### 4. Patent Classifications

Hierarchical classification systems for precise technology targeting.

**Two Major Systems:**

#### A. CPC (Cooperative Patent Classification)
- **Most Current System** (used 2013-present)
- Joint system: USPTO + European Patent Office
- **250,000+ classifications**
- 9 sections, 128 classes, 640 subclasses

**CPC Sections:**
- **A**: Human Necessities (agriculture, food, medicine, health)
- **B**: Performing Operations; Transporting (separating, mixing, shaping)
- **C**: Chemistry; Metallurgy (organic chemistry, biochemistry, genetic engineering)
- **D**: Textiles; Paper
- **E**: Fixed Constructions (building, earth drilling)
- **F**: Mechanical Engineering (engines, pumps, weapons)
- **G**: Physics (instruments, computing, data processing, telecommunications)
- **H**: Electricity (electronics, circuits, semiconductors, communications)
- **Y**: General tagging of new technological developments (cross-sectional technologies)

**Example CPC Codes:**
- `C12N15/00` - Mutation or genetic engineering (CRISPR, gene editing)
- `G01N33/50` - Immunoassays (diagnostics, antibody tests)
- `A61K39/395` - Medicinal preparations containing antigens or antibodies (immunotherapy)
- `G16B20/00` - Bioinformatics for molecular design (drug discovery, protein folding)
- `H04L9/00` - Cryptographic mechanisms (blockchain, security)

#### B. USPC (US Patent Classification) - LEGACY
- **Discontinued 2015** but still searchable
- US-only system
- ~450 classes, 150,000 subclasses

**Fields:**
- `cpc_section_id` - CPC section (A-H, Y)
- `cpc_group_id` - Full CPC code (e.g., "C12N15/00")
- `cpc_group_title` - Classification title
- `cpc_subsection_id`, `cpc_subgroup_id` - Finer granularity

**Example:**
```json
{
  "cpc_section_id": "C",
  "cpc_subsection_id": "C12",
  "cpc_group_id": "C12N15/00",
  "cpc_subgroup_id": "C12N15/113",
  "cpc_group_title": "Non-coding nucleic acids modulating the expression of genes, e.g. antisense oligonucleotides; Antisense DNA or RNA; Triplex- forming oligonucleotides; Catalytic nucleic acids, e.g. ribozymes; Nucleic acids used in co-suppression or gene silencing",
  "cpc_sequence": 0
}
```

**Sales Targeting by CPC:**

| CPC Section | Research Area | Product Fit |
|-------------|---------------|-------------|
| C12N (Biochemistry, Genetics) | Gene editing, synthetic biology, protein engineering | Sequencers, CRISPR reagents, bioreactors |
| G01N (Measuring, Testing) | Diagnostics, biosensors, analytical instruments | Mass specs, flow cytometers, qPCR machines |
| A61K (Medicinal Preparations) | Drug delivery, therapeutics, vaccines | Formulation equipment, stability testing |
| G16B (Bioinformatics) | Computational biology, AI for drug discovery | HPC, GPUs, cloud compute, software platforms |
| H04L (Digital Communication) | Networking, security, telecom | Servers, network equipment, software |

### 5. Title, Abstract, and Claims

Patent content - the richest source for text mining.

**Fields:**
- `patent_title` - Invention title (typically 50-150 characters)
- `patent_abstract` - Summary (150-300 words)
- **Claims** (via full-text XML): Legal scope of protection

**Abstract Structure:**
Abstracts typically follow a pattern:
1. **Problem Statement**: "Prior art methods for X suffer from Y limitation..."
2. **Solution**: "The present invention provides a novel approach..."
3. **Key Features**: "The system comprises... The method includes..."
4. **Advantages**: "This achieves improved Z performance..."
5. **Applications**: "Useful for treating A, B, and C..."

**Text Mining Opportunities:**

**Methods/Techniques:**
```python
METHODS = [
    'CRISPR', 'gene editing', 'RNA interference', 'recombinant DNA',
    'PCR', 'sequencing', 'flow cytometry', 'mass spectrometry',
    'machine learning', 'deep learning', 'neural network',
    'microfluidics', 'nanoparticles', 'liposomes'
]

def extract_methods(abstract):
    return [m for m in METHODS if m.lower() in abstract.lower()]
```

**Equipment/Instruments:**
```python
EQUIPMENT = [
    'bioreactor', 'fermenter', 'chromatography', 'centrifuge',
    'microscope', 'spectrometer', 'analyzer', 'sequencer',
    'synthesizer', 'incubator', 'chamber', 'apparatus'
]
```

**Pain Points:**
```python
PAIN_POINTS = [
    'existing methods are limited by', 'prior art suffers from',
    'conventional approaches have drawbacks', 'need exists for',
    'would be desirable to provide', 'remains a challenge'
]
```

**Example Abstract Analysis:**
```
Title: "Microfluidic Device for Single-Cell RNA Sequencing"

Abstract: "Existing methods for single-cell RNA sequencing are limited by
low throughput, high cost, and poor cell viability. The present invention
provides a microfluidic device comprising an array of 10,000 individual
chambers, each capable of capturing and lysing a single cell. The device
integrates with standard Illumina sequencing platforms and achieves 95%
cell capture efficiency at $0.50 per cell, a 10-fold cost reduction
compared to existing droplet-based methods..."

Extracted Signals:
- Pain Points: "limited by low throughput, high cost, poor cell viability"
- Method: single-cell RNA sequencing, microfluidic
- Scale: 10,000 chambers (high-throughput)
- Platform: Illumina sequencing (existing customer base)
- Cost: $0.50/cell (price-sensitive market)
- Performance: 95% capture efficiency (quantitative claim)

Product Fit:
- Microfluidic fabrication equipment
- Illumina sequencing reagents/consumables
- Single-cell analysis software
- High-throughput liquid handling

Sales Approach:
- Contact inventor: likely academic developing commercial version
- Check assignee: if university → licensing opportunity
- Monitor patent family: continuations = active development
- Cross-ref with papers: PubMed author → grant funding (NIH/NSF)
```

### 6. Citations (Prior Art)

Patents cited by this patent (prior art) and patents citing this patent (impact).

**Fields:**
- `cited_patent_number` - Patent cited (prior art)
- `cited_patent_date` - Date of cited patent
- `cited_patent_title` - Title of cited patent
- `citation_sequence` - Order in citation list
- `patent_num_cited_by_us_patents` - Total times THIS patent has been cited

**Citation Types:**
- **Backward Citations**: Patents cited BY this patent (prior art, legal requirement)
- **Forward Citations**: Patents citing THIS patent (impact, influence)

**Citation Network Analysis:**
```python
import networkx as nx

# Build citation network
G = nx.DiGraph()

for patent in patents:
    patent_id = patent['patent_number']
    G.add_node(patent_id, title=patent['patent_title'])

    # Add forward citations
    for citing_patent in patent.get('citing_patents', []):
        G.add_edge(citing_patent['patent_number'], patent_id)

    # Add backward citations
    for cited_patent in patent.get('cited_patents', []):
        G.add_edge(patent_id, cited_patent['cited_patent_number'])

# Find influential patents (high in-degree = many citing patents)
in_degrees = dict(G.in_degree())
influential = sorted(in_degrees.items(), key=lambda x: x[1], reverse=True)[:20]

print("Most Influential Patents (by forward citations):")
for patent_id, citation_count in influential:
    print(f"{patent_id}: {citation_count} forward citations")
```

**Sales Intelligence:**
- **Highly Cited Patents**: Foundational inventions, influential inventors
- **Citation Velocity**: Recent patents with rapid citation growth = hot technology
- **Co-Citation Networks**: Patents cited together = technology clusters

### 7. Application Data

Patent application history - reveals development timeline.

**Fields:**
- `app_number` - Application number (e.g., "16/123,456")
- `app_date` - Filing date (YYYY-MM-DD)
- `app_type` - Application type (see below)
- `series_code` - Application series

**Application Types:**
- **02**: Non-provisional utility (standard patent application)
- **06**: Provisional (placeholder, 1-year to file non-provisional)
- **15**: Reissue (correct errors in granted patent)
- **16**: Divisional (split from parent application)
- **17**: Continuation (continuing from parent application)
- **29**: Design patent

**Patent Family Tracking:**

A **patent family** includes the original application plus all continuations, divisionals, and CIP (continuation-in-part) applications.

```
Original Application (2018)
    ├── Continuation (2019) → Granted Patent A (2021)
    ├── Divisional (2020) → Granted Patent B (2022)
    └── CIP (2021) → Granted Patent C (2023)
```

**Sales Intelligence:**
- **Large Patent Families**: Active product development, serious commercialization
- **Continuations**: Refining claims, likely licensing negotiations underway
- **Divisionals**: Broad invention, multiple products planned
- **Provisional → Non-Provisional**: 1-year development, pilot data generated

### 8. Dates and Temporal Data

Timeline tracking - critical for understanding innovation pace.

**Fields:**
- `app_date` - Application filing date
- `patent_date` - Grant date
- `patent_processing_days` - Days from application to grant
- `published_date` - Published application date (typically app_date + 18 months)

**Patent Timeline:**

```
Invention → Provisional Filing → Non-Provisional Filing (t=0) → Publication (t=18mo) → Grant (t=24-36mo)
             (optional)            ├─ Office Actions
                                  ├─ Amendments
                                  └─ Allowance
```

**Sales Timing Windows:**

| Phase | Timing | Inventor Status | Sales Opportunity |
|-------|--------|-----------------|-------------------|
| Pre-Filing | Months before app | Lab stage, unpublished | Research tools, pilot equipment |
| Provisional Filed | t = -12 to 0 months | Validating concept | Prototype equipment, consulting |
| Non-Provisional Filed | t = 0 | Serious commitment | Scale-up equipment, pilot manufacturing |
| Published (Pending) | t = 18 months | Public disclosure | Monitor, prepare outreach |
| Granted | t = 24-36 months | Protected invention | Licensing, commercialization partnerships |
| Post-Grant (Years 1-5) | t = 36-96 months | Commercializing or licensing | Manufacturing, quality control, scale-up |

**Patent Age Analysis:**
```python
from datetime import datetime

def calculate_patent_age(grant_date):
    today = datetime.now()
    grant = datetime.strptime(grant_date, '%Y-%m-%d')
    age_days = (today - grant).days
    age_years = age_days / 365.0

    if age_years < 1:
        return "Fresh patent (<1 year)", "Prime commercialization window"
    elif age_years < 3:
        return "Recent patent (1-3 years)", "Licensing/product development active"
    elif age_years < 7:
        return "Established patent (3-7 years)", "Products on market or licensing revenue"
    elif age_years < 15:
        return "Mature patent (7-15 years)", "Maintenance decisions, continuation families"
    else:
        return "Old patent (15+ years)", "Expiring soon, next-gen development"
```

### 9. Related Documents

Links to related patents and applications.

**Fields:**
- `rel_app_text` - Relationship description
- `rel_id` - Related document ID
- `rel_app_date` - Related document date

**Relationship Types:**
- **Parent Application**: Original application from which this continues
- **Child Application**: Continuation or divisional filed from this patent
- **Continuation**: Claims same invention, new claims
- **Divisional**: Claims different aspects of same invention
- **Continuation-in-Part (CIP)**: Adds new matter

**Patent Family Analysis:**
```python
def analyze_patent_family(patent):
    family_size = len(patent.get('related_patents', []))

    if family_size == 0:
        return "Single patent - modest commercialization"
    elif family_size <= 3:
        return "Small family (1-3) - focused development"
    elif family_size <= 10:
        return "Medium family (4-10) - active product development"
    else:
        return "Large family (10+) - major commercial platform"
```

### 10. WIPO Technology Fields

World Intellectual Property Organization (WIPO) classification - broader technology groupings.

**35 WIPO Fields:**
Organized into 5 sectors:
1. **Electrical Engineering** (7 fields)
2. **Instruments** (5 fields)
3. **Chemistry** (7 fields)
4. **Mechanical Engineering** (7 fields)
5. **Other Fields** (9 fields)

**Example Fields:**
- **Field 6**: Pharmaceuticals
- **Field 7**: Biotechnology
- **Field 8**: Organic fine chemistry
- **Field 9**: Medical technology
- **Field 19**: Computer technology
- **Field 24**: Measurement

### 11. Examiner Data

USPTO examiners who reviewed and granted the patent.

**Fields:**
- `examiner_id` - Examiner unique ID
- `examiner_name_last`, `examiner_name_first` - Examiner name
- `examiner_group` - Art unit/technology group

**Sales Intelligence:**
- Examiner groups = technology specialization
- Track which examiners handle specific tech areas
- Fast grant times = less controversial technology

### 12. Government Interest

Indicates government funding (NIH, NSF, DoD, etc.).

**Fields:**
- `gov_interest_org` - Funding agency (e.g., "NIH", "NSF", "DARPA")
- `gov_interest_contract_award_number` - Grant/contract number

**CRITICAL for Cross-Referencing:**
```python
# Patent lists "NIH Grant R01CA234567"
# Cross-reference with NIH Reporter:
nih_grant = lookup_nih_grant("R01CA234567")

# Now you have:
# - Patent = what they invented
# - Grant = budget, project description, collaborators
# - Papers = publications from same grant
# - Combined intelligence = complete research program view
```

**Example:**
```json
{
  "patent_number": "10234567",
  "government_interest": {
    "statement": "This invention was made with government support under Grant No. R01CA234567 awarded by the National Institutes of Health. The government has certain rights in the invention.",
    "gov_interest_org": "NIH",
    "gov_interest_contract_award_number": "R01CA234567"
  }
}
```

## API Access and Authentication

### PatentsView API (Recommended)

**Base URL**: `https://api.patentsview.org`

**Method**: POST (query in request body)

**Format**: JSON

**Authentication**: None required (open access)

**Rate Limiting**: ~3 requests/second recommended (no official limit published)

**Endpoints:**
- `/patents/query` - Search patents
- `/inventors/query` - Search inventors
- `/assignees/query` - Search assignees
- `/locations/query` - Search by location
- `/cpc_subsections/query` - Search by CPC classification

### Query Structure

**POST Body Format:**
```json
{
  "q": {
    // Query criteria (filters)
  },
  "f": [
    // Fields to return
  ],
  "o": {
    // Options (pagination, sorting)
  }
}
```

**Query Operators:**
- `_eq` - Equals
- `_neq` - Not equals
- `_gt`, `_gte` - Greater than, greater than or equal
- `_lt`, `_lte` - Less than, less than or equal
- `_begins` - Starts with (string)
- `_contains` - Contains substring
- `_text_any`, `_text_all`, `_text_phrase` - Full-text search
- `_and`, `_or`, `_not` - Boolean logic

### Example API Calls

**1. Search Patents by Title Keyword:**
```bash
curl -X POST "https://api.patentsview.org/patents/query" \
  -H "Content-Type: application/json" \
  -d '{
    "q": {
      "_text_any": {
        "patent_title": "CRISPR"
      }
    },
    "f": [
      "patent_number",
      "patent_title",
      "patent_date",
      "inventor_first_name",
      "inventor_last_name",
      "assignee_organization"
    ],
    "o": {
      "per_page": 25
    }
  }'
```

**2. Search Patents by Inventor Name:**
```bash
curl -X POST "https://api.patentsview.org/patents/query" \
  -H "Content-Type: application/json" \
  -d '{
    "q": {
      "_and": [
        {"inventor_last_name": "Doudna"},
        {"inventor_first_name": "Jennifer"}
      ]
    },
    "f": [
      "patent_number",
      "patent_title",
      "patent_date",
      "assignee_organization",
      "cited_patent_number"
    ]
  }'
```

**3. Search Recent Patents (Last 2 Years):**
```bash
curl -X POST "https://api.patentsview.org/patents/query" \
  -H "Content-Type: application/json" \
  -d '{
    "q": {
      "_gte": {
        "patent_date": "2023-01-01"
      }
    },
    "f": ["patent_number", "patent_title", "patent_date"],
    "o": {
      "per_page": 100,
      "sort": [{"patent_date": "desc"}]
    }
  }'
```

**4. Search Patents by CPC Classification:**
```bash
curl -X POST "https://api.patentsview.org/patents/query" \
  -H "Content-Type: application/json" \
  -d '{
    "q": {
      "_begins": {
        "cpc_group_id": "C12N15"
      }
    },
    "f": [
      "patent_number",
      "patent_title",
      "cpc_group_id",
      "cpc_group_title"
    ],
    "o": {
      "per_page": 50
    }
  }'
```

**5. Search Patents from Specific Assignee:**
```bash
curl -X POST "https://api.patentsview.org/patents/query" \
  -H "Content-Type: application/json" \
  -d '{
    "q": {
      "_contains": {
        "assignee_organization": "Stanford"
      }
    },
    "f": [
      "patent_number",
      "patent_title",
      "patent_date",
      "assignee_organization",
      "inventor_last_name"
    ],
    "o": {
      "per_page": 100
    }
  }'
```

**6. Search Patents with Government Interest:**
```bash
curl -X POST "https://api.patentsview.org/patents/query" \
  -H "Content-Type: application/json" \
  -d '{
    "q": {
      "_contains": {
        "gov_interest_org": "NIH"
      }
    },
    "f": [
      "patent_number",
      "patent_title",
      "gov_interest_org",
      "gov_interest_contract_award_number"
    ]
  }'
```

**7. Complex Boolean Query:**
```bash
curl -X POST "https://api.patentsview.org/patents/query" \
  -H "Content-Type: application/json" \
  -d '{
    "q": {
      "_and": [
        {
          "_text_any": {
            "patent_abstract": "machine learning"
          }
        },
        {
          "_gte": {
            "patent_date": "2022-01-01"
          }
        },
        {
          "_begins": {
            "cpc_group_id": "G16B"
          }
        }
      ]
    },
    "f": [
      "patent_number",
      "patent_title",
      "patent_abstract",
      "inventor_last_name",
      "assignee_organization"
    ]
  }'
```

### Pagination

**Using Pagination:**
```json
{
  "q": { /* query */ },
  "f": [ /* fields */ ],
  "o": {
    "page": 1,
    "per_page": 100
  }
}
```

**Response includes total count:**
```json
{
  "patents": [ /* results */ ],
  "count": 15234,
  "total_patent_count": 15234
}
```

## Python Libraries and Code Examples

### Option 1: pypatent (Simple USPTO Search)

**Installation:**
```bash
pip install pypatent
```

**Basic Usage:**
```python
import pypatent

# Simple search
results = pypatent.Search('CRISPR', get_patent_details=True)

# Limit results
results = pypatent.Search('machine learning', results_limit=50)

# Convert to DataFrame
import pandas as pd
df = results.to_df()

print(f"Found {len(df)} patents")
print(df[['patent_num', 'patent_title', 'patent_date']].head())
```

### Option 2: Direct PatentsView API (Full Control)

```python
import requests
import json
import time
from typing import List, Dict, Optional
import pandas as pd

class PatentsViewAPI:
    """Direct API client for PatentsView."""

    BASE_URL = "https://api.patentsview.org"

    def __init__(self, delay_seconds: float = 0.5):
        """Initialize with rate limiting."""
        self.delay_seconds = delay_seconds
        self.last_request_time = 0

    def _rate_limit(self):
        """Enforce rate limiting."""
        elapsed = time.time() - self.last_request_time
        if elapsed < self.delay_seconds:
            time.sleep(self.delay_seconds - elapsed)
        self.last_request_time = time.time()

    def search_patents(
        self,
        query: Dict,
        fields: List[str],
        page: int = 1,
        per_page: int = 100,
        sort: Optional[List[Dict]] = None
    ) -> Dict:
        """
        Search patents.

        Args:
            query: Query dict (e.g., {"_text_any": {"patent_title": "CRISPR"}})
            fields: List of fields to return
            page: Page number
            per_page: Results per page (max 1000)
            sort: Sort order (e.g., [{"patent_date": "desc"}])

        Returns:
            API response dict
        """
        self._rate_limit()

        payload = {
            "q": query,
            "f": fields,
            "o": {
                "page": page,
                "per_page": per_page
            }
        }

        if sort:
            payload["o"]["sort"] = sort

        try:
            response = requests.post(
                f"{self.BASE_URL}/patents/query",
                json=payload,
                timeout=30
            )
            response.raise_for_status()
            return response.json()

        except requests.exceptions.HTTPError as e:
            print(f"HTTP Error: {e}")
            print(f"Response: {response.text}")
            return {"patents": [], "count": 0}

    def search_all_patents(
        self,
        query: Dict,
        fields: List[str],
        max_results: int = 1000
    ) -> List[Dict]:
        """
        Search patents with automatic pagination.
        """
        all_patents = []
        page = 1
        per_page = 100

        while len(all_patents) < max_results:
            print(f"Fetching page {page} (total: {len(all_patents)})...")

            response = self.search_patents(
                query=query,
                fields=fields,
                page=page,
                per_page=per_page
            )

            patents = response.get('patents', [])
            if not patents:
                break

            all_patents.extend(patents)
            page += 1

            # Check total count
            total = response.get('count', 0)
            if len(all_patents) >= total:
                break

        return all_patents[:max_results]

    def search_inventors(
        self,
        query: Dict,
        fields: List[str],
        page: int = 1,
        per_page: int = 100
    ) -> Dict:
        """Search inventors."""
        self._rate_limit()

        payload = {
            "q": query,
            "f": fields,
            "o": {"page": page, "per_page": per_page}
        }

        try:
            response = requests.post(
                f"{self.BASE_URL}/inventors/query",
                json=payload,
                timeout=30
            )
            response.raise_for_status()
            return response.json()

        except Exception as e:
            print(f"Error: {e}")
            return {"inventors": [], "count": 0}


# Example usage
if __name__ == "__main__":
    api = PatentsViewAPI(delay_seconds=0.5)

    # Search for CRISPR patents from last 2 years
    print("Searching for CRISPR patents...")

    crispr_patents = api.search_all_patents(
        query={
            "_and": [
                {"_text_any": {"patent_title": "CRISPR"}},
                {"_gte": {"patent_date": "2023-01-01"}}
            ]
        },
        fields=[
            "patent_number",
            "patent_title",
            "patent_date",
            "patent_abstract",
            "inventor_first_name",
            "inventor_last_name",
            "inventor_city",
            "inventor_state",
            "assignee_organization",
            "assignee_type",
            "cpc_group_id",
            "patent_num_cited_by_us_patents",
            "gov_interest_org",
            "gov_interest_contract_award_number"
        ],
        max_results=200
    )

    print(f"\nFound {len(crispr_patents)} CRISPR patents\n")

    # Convert to DataFrame
    df = pd.DataFrame(crispr_patents)

    # Analyze
    print("Top 10 Patents by Citations:")
    if 'patent_num_cited_by_us_patents' in df.columns:
        top_cited = df.nlargest(10, 'patent_num_cited_by_us_patents')
        for idx, row in top_cited.iterrows():
            print(f"{row['patent_number']}: {row['patent_title'][:60]}... ({row['patent_num_cited_by_us_patents']} citations)")

    print("\nTop Assignees:")
    if 'assignee_organization' in df.columns:
        assignees = df['assignee_organization'].explode().value_counts().head(10)
        print(assignees)

    print("\nPatents with Government Funding:")
    if 'gov_interest_org' in df.columns:
        gov_funded = df[df['gov_interest_org'].notna()]
        print(f"{len(gov_funded)} patents ({len(gov_funded)/len(df)*100:.1f}%) have government funding")

        if len(gov_funded) > 0:
            print("\nGrant Numbers:")
            for idx, row in gov_funded.head(10).iterrows():
                print(f"  {row['patent_number']}: {row['gov_interest_org']} {row.get('gov_interest_contract_award_number', 'N/A')}")

    # Save to CSV
    df.to_csv('crispr_patents.csv', index=False)
    print(f"\nSaved {len(df)} patents to crispr_patents.csv")
```

## Sales Intelligence Pipeline

```python
def analyze_patent_opportunities(
    query: Dict,
    max_results: int = 500
):
    """
    Find and rank commercialization opportunities from patents.
    """
    api = PatentsViewAPI()

    print("Searching USPTO patents...")
    patents = api.search_all_patents(
        query=query,
        fields=[
            "patent_number", "patent_title", "patent_date", "patent_abstract",
            "inventor_first_name", "inventor_last_name", "inventor_city", "inventor_state",
            "assignee_organization", "assignee_type", "assignee_city", "assignee_state",
            "cpc_group_id", "patent_num_cited_by_us_patents",
            "gov_interest_org", "gov_interest_contract_award_number",
            "app_date"
        ],
        max_results=max_results
    )

    print(f"Found {len(patents)} patents, analyzing...\n")

    opportunities = []

    for patent in patents:
        score = 0
        signals = []

        # Calculate patent age
        from datetime import datetime
        grant_date = datetime.strptime(patent['patent_date'], '%Y-%m-%d')
        age_years = (datetime.now() - grant_date).days / 365.0

        # Recency bonus
        if age_years < 1:
            score += 30
            signals.append("Fresh patent (<1 year)")
        elif age_years < 3:
            score += 20
            signals.append("Recent patent (1-3 years)")
        elif age_years < 5:
            score += 10

        # Citation impact
        citations = patent.get('patent_num_cited_by_us_patents', 0)
        if citations >= 50:
            score += 25
            signals.append(f"{citations} citations")
        elif citations >= 20:
            score += 15
        elif citations >= 5:
            score += 5

        # Assignee type
        assignee_types = patent.get('assignee_type', [])
        assignee_orgs = patent.get('assignee_organization', [])

        if isinstance(assignee_types, list) and assignee_types:
            assignee_type = assignee_types[0]
        else:
            assignee_type = assignee_types

        if assignee_type in ['2', '3']:  # Company
            if assignee_orgs:
                org = assignee_orgs[0] if isinstance(assignee_orgs, list) else assignee_orgs
                # Check if startup (simple heuristic)
                if any(keyword in org.lower() for keyword in ['inc', 'llc', 'therapeutics', 'bio']):
                    score += 25
                    signals.append(f"Startup assignee: {org}")
        elif assignee_type == '6':  # University
            score += 15
            signals.append("University assignee (tech transfer)")

        # Government funding
        if patent.get('gov_interest_org'):
            score += 20
            grant_id = patent.get('gov_interest_contract_award_number', 'N/A')
            signals.append(f"Gov funded: {patent['gov_interest_org']} {grant_id}")

        # Check abstract for commercialization keywords
        abstract = patent.get('patent_abstract', '')
        if abstract:
            comm_keywords = ['commercial', 'therapeutic', 'diagnostic', 'treatment', 'device', 'system', 'method']
            if any(kw in abstract.lower() for kw in comm_keywords):
                score += 10
                signals.append("Commercial language in abstract")

        if score >= 30:
            # Get first inventor
            first_names = patent.get('inventor_first_name', [])
            last_names = patent.get('inventor_last_name', [])
            first_inventor = f"{first_names[0] if first_names else 'N/A'} {last_names[0] if last_names else 'N/A'}"

            opportunities.append({
                'score': score,
                'patent_number': patent['patent_number'],
                'title': patent['patent_title'],
                'grant_date': patent['patent_date'],
                'age_years': round(age_years, 1),
                'citations': citations,
                'first_inventor': first_inventor,
                'assignee': assignee_orgs[0] if assignee_orgs else 'Individual',
                'assignee_type': assignee_type,
                'gov_interest': patent.get('gov_interest_org', 'None'),
                'grant_number': patent.get('gov_interest_contract_award_number', ''),
                'signals': '; '.join(signals),
                'abstract': abstract[:200] + '...' if abstract else 'N/A'
            })

    # Sort by score
    opportunities.sort(key=lambda x: x['score'], reverse=True)

    # Create DataFrame
    df = pd.DataFrame(opportunities)

    # Report
    print(f"{'='*80}")
    print(f"USPTO PATENT COMMERCIALIZATION OPPORTUNITIES")
    print(f"{'='*80}\n")

    print(f"Total Opportunities (score >= 30): {len(df)}")

    if len(df) > 0:
        print(f"Average Score: {df['score'].mean():.1f}")
        print(f"Average Age: {df['age_years'].mean():.1f} years")
        print(f"Government Funded: {(df['gov_interest'] != 'None').sum()} ({(df['gov_interest'] != 'None').sum()/len(df)*100:.1f}%)")

        print(f"\nTop Assignees:")
        print(df['assignee'].value_counts().head(10))

        print(f"\n{'='*80}")
        print("TOP 20 COMMERCIALIZATION OPPORTUNITIES")
        print(f"{'='*80}\n")

        for i, opp in enumerate(df.head(20).to_dict('records'), 1):
            print(f"{i}. [{opp['score']} pts] {opp['title'][:70]}...")
            print(f"   Patent: {opp['patent_number']}, Granted: {opp['grant_date']} ({opp['age_years']} years old)")
            print(f"   Inventor: {opp['first_inventor']}")
            print(f"   Assignee: {opp['assignee']}")
            print(f"   Citations: {opp['citations']}")
            if opp['gov_interest'] != 'None':
                print(f"   Funding: {opp['gov_interest']} {opp['grant_number']}")
            print(f"   Signals: {opp['signals']}")
            print()

        df.to_csv('patent_opportunities.csv', index=False)
        print(f"Full report exported to: patent_opportunities.csv")

    return df


# Example: Find CRISPR commercialization opportunities
crispr_opps = analyze_patent_opportunities(
    query={
        "_and": [
            {"_text_any": {"patent_title": "CRISPR"}},
            {"_gte": {"patent_date": "2020-01-01"}}
        ]
    },
    max_results=300
)
```

## Summary

USPTO Patents provide **unique commercialization intelligence** that publications don't offer. Key advantages:

1. **Commercial Intent**: Patents = moving from research to products
2. **IP Protection**: $10K-$50K cost = serious investment
3. **Industry Partnerships**: Assignees reveal company relationships
4. **Government Funding**: 20-30% cite NIH/NSF grants (cross-reference opportunity)
5. **Technology Classification**: CPC codes = precision targeting
6. **Citation Impact**: Influential patents = foundational technologies
7. **Free Access**: PatentsView API + bulk downloads = no cost
8. **Name Disambiguation**: Inventor IDs link patents across careers
9. **Geographic Data**: Inventor/assignee locations = territory assignment
10. **Patent Families**: Continuations/divisionals = active development

**Cross-source Power**: Combine Patents + NIH/NSF + PubMed + ORCID:
- Patent lists NIH grant R01CA123456
- NIH Reporter: budget, project description, collaborators
- PubMed: publications from same grant
- ORCID: inventor's full career trajectory
- **Complete Intelligence**: invention + funding + publications + career

**Vault Architecture**: Store patents as markdown entities, link bidirectionally to inventors (ORCID profiles), assignees (institutions), grants (NIH/NSF), and publications for "One Big Happy Vault" innovation intelligence.
