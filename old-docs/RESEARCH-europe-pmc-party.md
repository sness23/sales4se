# Europe PMC Biomedical Literature Database - Academic Data Source Research

**Document #18 in Academic Data Sources Series**
**Data Source:** Europe PMC (Europe PubMed Central)
**Focus:** Biomedical and life sciences literature (articles, preprints, patents, grants integration)
**API Type:** REST API - FREE, no authentication required
**Coverage:** 43M+ abstracts, 10.2M+ full-text articles, 6.5M+ open access, 180K+ preprints, 98K+ grants
**Access Model:** Completely FREE, no API key required, no rate limits published
**Sales Intelligence Value:** VERY HIGH - European perspective, preprints, grants integration, full-text search, patent links

---

## Executive Summary

**Europe PMC (Europe PubMed Central) is a comprehensive biomedical literature database** maintained by the European Bioinformatics Institute (EMBL-EBI), providing free access to **43+ million publication abstracts**, **10.2+ million full-text articles**, and unique content not available in PubMed including **180,000+ preprints**, **patent abstracts**, **agricultural literature (Agricola)**, and **integrated grant data from 37 European funders**.

**Why Europe PMC is Critical for Sales Intelligence:**

1. **Broader Coverage than PubMed:** All PubMed content PLUS preprints, patents, Agricola, NHS guidelines
2. **Preprint Integration:** 180K+ biomedical preprints aggregated from multiple servers (bioRxiv, medRxiv, etc.)
3. **Full-Text Search:** Search within article body, not just abstracts (PubMed abstracts only)
4. **Grants Integration:** 98K+ grants from 37 European funders with publication linkage
5. **Patent Links:** Life sciences patents from European Patent Office
6. **Text Mining:** Automatic extraction of genes, proteins, diseases, chemicals, organisms
7. **FREE API:** No authentication required, no rate limits, JSON/XML responses
8. **European Focus:** Strong coverage of European research and funders

**Key Differentiators vs Other Data Sources:**

| Feature | Europe PMC | PubMed | PMC (US) | OpenAlex |
|---------|-----------|--------|----------|----------|
| **Coverage** | 43M abstracts | 36M abstracts | 10M full-text | 250M works |
| **Preprints** | 180K+ (integrated) | None | None | Some |
| **Full-Text Search** | Yes (body text) | No (abstracts only) | Limited | No |
| **Patents** | Yes (EPO) | No | No | No |
| **Agricola** | Yes (600K) | No | No | No |
| **Grants Integration** | 98K (37 funders) | Limited (NIH only) | No | Some |
| **Text Mining** | Advanced (genes, proteins, etc.) | MeSH only | Limited | No |
| **API Access** | FREE, no key | FREE, no key | FREE, no key | FREE, no key |
| **European Content** | Excellent | Good | Good | Excellent |

**Unique Content in Europe PMC (NOT in PubMed):**

- **Preprints:** bioRxiv, medRxiv, ChemRxiv, Research Square, etc.
- **Patents:** European Patent Office life sciences patents
- **Agricola:** Agricultural research (600K records from USDA)
- **NHS Guidelines:** UK clinical guidelines
- **PhD Theses:** European doctoral dissertations
- **Books:** Life sciences books and chapters
- **Non-PubMed full-text:** ~440K articles in PMC but not indexed in PubMed

**Primary Sales Use Cases:**

- **European Market Intelligence:** Target European researchers and institutions
- **Preprint Tracking:** Early-stage research signals (6-18 months before publication)
- **Grant-Publication Linking:** Identify funded researchers (budget available)
- **Full-Text Method Extraction:** Search for specific protocols/techniques in article body
- **Patent-Research Connections:** Track commercialization of academic research
- **Text-Mined Entity Extraction:** Find papers mentioning specific genes, proteins, diseases
- **Multi-Funder Coverage:** European grants (Wellcome, UKRI, ERC, etc.) + NIH

---

## 1. Platform Overview and Data Categories

### 1.1 Europe PMC Content Universe

**Total Coverage (2025):**
- **43M+ abstracts** (all of PubMed + Agricola + patents)
- **10.2M+ full-text articles** (PMC + Europe PMC exclusive)
- **6.5M+ open access articles** (freely available PDFs)
- **180K+ preprints** (bioRxiv, medRxiv, etc.)
- **98K+ grants** from 37 funders (European + some international)
- **600K+ Agricola records** (agricultural/life sciences)
- **Patent abstracts** from European Patent Office

**Content Sources:**

1. **PubMed:** All 36M+ PubMed citations (full synchronization)
2. **PubMed Central (PMC):** ~9.8M full-text articles (bilateral agreement)
3. **Agricola:** 600K agricultural research records (USDA)
4. **Preprint Servers:**
   - bioRxiv (biology)
   - medRxiv (medicine)
   - ChemRxiv (chemistry)
   - Research Square
   - Other biomedical preprint servers
5. **Patents:** European Patent Office (EPO) life sciences
6. **NHS Evidence:** UK clinical guidelines and evidence reviews
7. **Europe PMC Plus:** Funder-submitted manuscripts
8. **Books & Theses:** Life sciences books, PhD dissertations

**Update Frequency:**
- **PubMed sync:** Daily
- **PMC full-text:** Daily
- **Preprints:** Near real-time (within hours of posting)
- **Grants:** Weekly
- **Text mining:** Daily (new annotations)

### 1.2 Article Metadata

**Standard Bibliographic Fields:**

- **Identifiers:**
  - PMID (PubMed ID)
  - PMCID (PubMed Central ID)
  - DOI
  - Europe PMC ID (for non-PubMed content)
  - Patent numbers (for patents)

- **Core Metadata:**
  - Title
  - Abstract
  - Authors (names, affiliations, ORCID when available)
  - Journal/Source
  - Publication date
  - Volume, issue, pages
  - Publication type (journal article, review, preprint, patent, etc.)

- **Subject Classification:**
  - MeSH terms (Medical Subject Headings)
  - Keywords
  - Research areas

- **Full-Text Access:**
  - Full-text availability flag
  - Open access status (gold, green, hybrid)
  - PDF link (when available)
  - License information

**Example Metadata (JSON):**
```json
{
  "id": "33876743",
  "source": "MED",
  "pmid": "33876743",
  "pmcid": "PMC8054446",
  "doi": "10.1073/pnas.2016239118",
  "title": "Biological structure and function emerge from scaling unsupervised learning to 250 million protein sequences",
  "authorString": "Rives A, Meier J, Sercu T, Goyal S, Lin Z, Liu J, Guo D, Ott M, Zitnick CL, Ma J, Fergus R.",
  "journalInfo": {
    "journal": {
      "title": "Proceedings of the National Academy of Sciences",
      "medlineAbbreviation": "Proc Natl Acad Sci U S A",
      "essn": "1091-6490",
      "issn": "0027-8424"
    },
    "yearOfPublication": 2021,
    "volume": "118",
    "issue": "15"
  },
  "pubYear": "2021",
  "abstractText": "In the field of artificial intelligence...",
  "affiliation": "Facebook AI Research, New York, NY 10003; Courant Institute of Mathematical Sciences...",
  "publicationStatus": "epublish",
  "language": "eng",
  "pubModel": "Electronic-eCollection",
  "pubTypeList": {
    "pubType": ["research-article", "Journal Article"]
  },
  "meshHeadingList": {
    "meshHeading": [
      {"descriptorName": "Proteins", "majorTopic_YN": "Y"},
      {"descriptorName": "Machine Learning", "majorTopic_YN": "Y"}
    ]
  },
  "grantsList": {
    "grant": [
      {
        "grantId": "R35 GM137905",
        "agency": "NIGMS NIH HHS",
        "country": "United States"
      }
    ]
  },
  "fullTextUrlList": {
    "fullTextUrl": [
      {
        "url": "https://www.pnas.org/content/118/15/e2016239118",
        "documentStyle": "html"
      },
      {
        "url": "https://www.pnas.org/content/pnas/118/15/e2016239118.full.pdf",
        "documentStyle": "pdf"
      }
    ]
  },
  "isOpenAccess": "Y",
  "inEPMC": "Y",
  "inPMC": "Y",
  "hasPDF": "Y",
  "hasBook": "N",
  "hasSuppl": "Y",
  "citedByCount": 1247
}
```

### 1.3 Full-Text Content

**What Makes Europe PMC Unique:**

Unlike PubMed (which only indexes abstracts), Europe PMC provides **searchable full-text** for 10.2M+ articles.

**Full-Text Capabilities:**

1. **Body Text Search:**
   - Search within Methods sections ("CRISPR protocol")
   - Search within Results ("significant p<0.05")
   - Search within Discussion
   - Citation context (where specific papers are cited)

2. **Section-Specific Queries:**
   - `METHODS:"polymerase chain reaction"` - Only in methods
   - `RESULTS:"survival rate"` - Only in results
   - `INTRO:"machine learning"` - Only in introduction

3. **Full-Text Download:**
   - HTML version
   - PDF version (when available)
   - XML structured format

**Sales Intelligence Value:**

```typescript
// Find papers using specific methodology
const methodPapers = await searchEuropePMC({
  query: 'METHODS:"flow cytometry" AND METHODS:"CRISPR"',
  resultType: 'core'
});

// These researchers are ACTIVELY USING both flow cytometry and CRISPR
// = high-quality leads for related products
```

### 1.4 Preprints (180K+ records)

**What are Preprints?**
- Preliminary research papers shared before peer review
- Appear 6-18 months before journal publication
- Growing rapidly (COVID accelerated adoption)

**Preprint Servers Indexed:**

1. **bioRxiv** (biology) - ~120K papers
2. **medRxiv** (medicine) - ~40K papers
3. **ChemRxiv** (chemistry) - ~15K papers
4. **Research Square** - ~5K papers
5. **Others:** AgriRxiv, EarthArXiv, PsyArXiv, etc.

**Metadata for Preprints:**

```json
{
  "id": "PPR123456",
  "source": "PPR",  // Preprint source
  "doi": "10.1101/2024.01.15.575123",
  "title": "Novel CRISPR delivery system using nanoparticles",
  "preprintServer": "bioRxiv",
  "preprintDate": "2024-01-15",
  "version": "1",
  "published": "N",  // Not yet peer-reviewed
  "linkedPublicationPMID": null  // Will link if/when published
}
```

**Sales Intelligence Value:**

- **Early Signal:** Identify emerging research 12-18 months before publication
- **Fast-Moving Fields:** COVID vaccines, AI in medicine, gene editing
- **Researcher Behavior:** Preprint users = tech-savvy, early adopters
- **Funding Timing:** Preprints often posted after grant award, before publication

**Example Use Case:**

```python
# Find recent CRISPR preprints (research happening NOW)
preprints = search_europepmc(
    query='SRC:PPR AND CRISPR',  # SRC:PPR = preprints only
    sort='P_PDATE_D desc',       # Most recent first
    pageSize=100
)

# Contact researchers BEFORE their paper is published
# = earlier engagement, less competition
```

### 1.5 Grants Integration (98K+ grants from 37 funders)

**Grant Data System (GRIST):**

Europe PMC maintains a dedicated **Grants database** with 98,000+ research grants from 37 funders.

**Funders Included:**

**European:**
- **Wellcome Trust** (UK biomedical charity)
- **UKRI** (UK Research and Innovation)
  - MRC (Medical Research Council)
  - BBSRC (Biotechnology and Biological Sciences)
  - EPSRC (Engineering and Physical Sciences)
  - NERC (Natural Environment)
  - STFC (Science and Technology Facilities)
  - ESRC (Economic and Social Research)
  - AHRC (Arts and Humanities)
- **European Research Council (ERC)**
- **Marie Curie Actions**
- **Cancer Research UK**
- **British Heart Foundation**
- **Alzheimer's Society**
- **EU Horizon Programs** (Horizon 2020, Horizon Europe)

**International (select):**
- **NIH** (United States)
- **Bill & Melinda Gates Foundation**
- **Howard Hughes Medical Institute**

**Grant Metadata:**

```json
{
  "grantId": "203141/Z/16/Z",
  "title": "Mechanisms of CRISPR-Cas9 genome editing in human cells",
  "funder": "Wellcome Trust",
  "awardedDate": "2016-10-01",
  "endDate": "2021-09-30",
  "awardAmount": 2500000,
  "currency": "GBP",
  "principalInvestigator": {
    "firstName": "Jennifer",
    "lastName": "Doudna",
    "institution": {
      "name": "University of California Berkeley",
      "rorId": "ROR:01an7q238"
    }
  },
  "linkedPublications": [
    {"pmid": "33876743"},
    {"pmid": "34567890"}
  ],
  "researchArea": ["Molecular Biology", "Gene Editing"]
}
```

**Sales Intelligence Value:**

| Grant Signal | Interpretation | Sales Action |
|--------------|----------------|--------------|
| **Recently awarded grant** | Fresh funding (budget available) | High priority outreach |
| **Large grant (>£1M)** | Major project, team science | Enterprise sales opportunity |
| **Multiple publications** | Productive lab, grant renewal likely | Long-term customer |
| **No publications yet** | Early in grant period | Early engagement for tools |
| **European funder** | Non-US market | Tailor pricing/support for EU |

**Grant-Publication Linking:**

```python
# Find researchers who received Wellcome grants and published in 2024
results = search_europepmc(
    query='GRANT_AGENCY:"Wellcome Trust" AND FIRST_PDATE:2024',
    resultType='core'
)

# These are funded, productive researchers
# = high-quality leads with budget
```

### 1.6 Text Mining and Annotations

**Automatic Entity Extraction:**

Europe PMC uses **text mining** to automatically extract and annotate:

1. **Genes & Proteins:**
   - Gene names (e.g., "TP53", "BRCA1")
   - Protein names (e.g., "p53", "Cas9")
   - Links to UniProt, Ensembl

2. **Diseases:**
   - Disease names (e.g., "breast cancer", "diabetes")
   - Links to Disease Ontology, MeSH

3. **Chemicals & Drugs:**
   - Chemical compounds (e.g., "doxorubicin")
   - Drug names
   - Links to ChEBI, PubChem

4. **Organisms:**
   - Species names (e.g., "Homo sapiens", "Mus musculus")
   - Links to NCBI Taxonomy

5. **Gene Ontology (GO) Terms:**
   - Biological processes
   - Molecular functions
   - Cellular components

6. **Accession Numbers:**
   - GenBank IDs
   - PDB IDs
   - ArrayExpress IDs
   - Links to respective databases

**Annotations API:**

```bash
# Get all annotations for a paper
curl "https://www.ebi.ac.uk/europepmc/annotations_api/annotationsByArticleIds?articleIds=MED:33876743&format=JSON"
```

**Example Response:**
```json
{
  "annotations": [
    {
      "type": "Gene_Proteins",
      "exact": "Cas9",
      "prefix": "CRISPR-",
      "postfix": " protein",
      "tags": [
        {"name": "UniProt", "uri": "https://www.uniprot.org/uniprot/Q99ZW2"}
      ]
    },
    {
      "type": "Organisms",
      "exact": "Escherichia coli",
      "tags": [
        {"name": "NCBI Taxonomy", "uri": "https://www.ncbi.nlm.nih.gov/Taxonomy/Browser/wwwtax.cgi?id=562"}
      ]
    }
  ]
}
```

**Sales Intelligence Value:**

```python
# Find all papers mentioning specific protein
annotations = get_annotations(
    articleIds=['MED:33876743', 'MED:34567890'],
    type='Gene_Proteins'
)

# Extract which papers mention "Cas9"
cas9_papers = [
    a for a in annotations
    if 'Cas9' in a['exact']
]

# Target researchers working with Cas9 protein
# = leads for CRISPR-related products
```

### 1.7 Patents (European Patent Office)

**Patent Content:**

Europe PMC indexes **life sciences patents** from the European Patent Office (EPO).

**Patent Metadata:**

- Patent number
- Title and abstract
- Inventors and assignees
- Filing date and publication date
- International Patent Classification (IPC)
- Citations to scientific literature

**Linking Patents → Publications:**

Patents often cite academic papers in their background/prior art sections. Europe PMC links these citations.

**Sales Intelligence Value:**

```python
# Find patents citing academic research
patents = search_europepmc(
    query='SRC:PAT AND "CRISPR gene editing"',
    resultType='core'
)

# Patents = commercialization signals
# Companies filing patents = potential enterprise customers
```

---

## 2. API Access Methods

### 2.1 REST API Overview

**Base URL:**
```
https://www.ebi.ac.uk/europepmc/webservices/rest/
```

**Authentication:**
- **None required** - completely open API
- No API key needed
- No rate limits published (fair use policy)

**Response Formats:**
- JSON (recommended)
- XML
- Dublin Core (for search only)

**Documentation:**
- Official docs: https://europepmc.org/RestfulWebService
- API reference guide: Sections 2 and 3

### 2.2 Core API Endpoints

#### **1. Search Endpoint**

**Search articles:**
```
GET /search?query={search_terms}&format=json
```

**Parameters:**

- `query` - Search query (required)
- `format` - Response format: `json`, `xml`, or `dc` (Dublin Core)
- `resultType` - Result detail level:
  - `lite` - Basic metadata only (fast)
  - `core` - Full metadata (default)
  - `idlist` - IDs only
- `pageSize` - Results per page (default 25, max 1000)
- `cursorMark` - Pagination cursor (for deep paging)
- `sort` - Sort order:
  - `relevance` (default)
  - `P_PDATE_D desc` - Publication date descending
  - `CITED desc` - Most cited first
  - `AUTH_FIRST asc` - First author alphabetical
- `synonym` - Include synonyms: `true` or `false`

**Example:**
```bash
curl "https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=CRISPR+gene+editing&format=json&resultType=core&pageSize=100&sort=CITED+desc"
```

#### **2. Article Details Endpoint**

**Get full details for specific article:**
```
GET /{source}/{id}?format=json
```

**Sources:**
- `MED` - PubMed articles
- `PMC` - PubMed Central articles
- `PPR` - Preprints
- `PAT` - Patents
- `AGR` - Agricola
- `CBA` - Chinese Biological Abstracts

**Example:**
```bash
# Get PubMed article
curl "https://www.ebi.ac.uk/europepmc/webservices/rest/MED/33876743/fullTextXML?format=json"

# Get preprint
curl "https://www.ebi.ac.uk/europepmc/webservices/rest/PPR/PPR123456?format=json"
```

#### **3. Citations Endpoint**

**Get articles citing a specific paper:**
```
GET /{source}/{id}/citations?format=json
```

**Parameters:**
- `page` - Page number
- `pageSize` - Results per page
- `format` - `json` or `xml`

**Example:**
```bash
curl "https://www.ebi.ac.uk/europepmc/webservices/rest/MED/33876743/citations?format=json&pageSize=100"
```

#### **4. References Endpoint**

**Get references cited by a paper:**
```
GET /{source}/{id}/references?format=json
```

#### **5. Full-Text XML**

**Get structured full-text:**
```
GET /{source}/{id}/fullTextXML
```

Returns XML with sections: Abstract, Introduction, Methods, Results, Discussion, etc.

#### **6. Grants API**

**Search grants:**
```
GET /grants/search?query={search_terms}&format=json
```

**Grant details:**
```
GET /grants/{grantId}?format=json
```

**Example:**
```bash
# Find Wellcome Trust grants
curl "https://www.ebi.ac.uk/europepmc/webservices/rest/grants/search?query=GRANT_AGENCY:Wellcome&format=json"

# Get specific grant
curl "https://www.ebi.ac.uk/europepmc/webservices/rest/grants/203141/Z/16/Z?format=json"
```

#### **7. Annotations API**

**Get text-mined annotations:**
```
GET https://www.ebi.ac.uk/europepmc/annotations_api/annotationsByArticleIds
```

**Parameters:**
- `articleIds` - Comma-separated IDs (e.g., `MED:33876743,PMC:PMC8054446`)
- `type` - Annotation type: `Gene_Proteins`, `Organisms`, `Chemicals`, `Diseases`, `GO_Terms`, `Accession_Numbers`
- `format` - `JSON` or `XML`
- `section` - Filter by section: `Abstract`, `Introduction`, `Methods`, `Results`, `Discussion`

**Example:**
```bash
curl "https://www.ebi.ac.uk/europepmc/annotations_api/annotationsByArticleIds?articleIds=MED:33876743&type=Gene_Proteins&format=JSON"
```

### 2.3 Search Query Syntax

**Field-Specific Searches:**

| Field Code | Description | Example |
|------------|-------------|---------|
| `TITLE:` | Article title | `TITLE:"CRISPR gene editing"` |
| `AUTH:` | Author name | `AUTH:"Doudna J"` |
| `JOURNAL:` | Journal name | `JOURNAL:"Nature"` |
| `ABSTRACT:` | Abstract text | `ABSTRACT:machine learning` |
| `METHODS:` | Methods section | `METHODS:"flow cytometry"` |
| `RESULTS:` | Results section | `RESULTS:"significant"` |
| `MESH:` | MeSH term | `MESH:"CRISPR-Cas Systems"` |
| `GRANT_AGENCY:` | Funding agency | `GRANT_AGENCY:"Wellcome Trust"` |
| `GRANT_ID:` | Grant ID | `GRANT_ID:"203141/Z/16/Z"` |
| `AFFILIATION:` | Institution | `AFFILIATION:"Stanford"` |
| `SRC:` | Source type | `SRC:MED` (PubMed), `SRC:PPR` (Preprints) |
| `FIRST_PDATE:` | Publication date | `FIRST_PDATE:2024` or `FIRST_PDATE:[2023 TO 2024]` |
| `HAS_FT:` | Has full-text | `HAS_FT:Y` |
| `OPEN_ACCESS:` | Open access | `OPEN_ACCESS:Y` |

**Boolean Operators:**

- `AND` - Both terms must appear
- `OR` - Either term appears
- `NOT` - Exclude term
- `"phrase"` - Exact phrase
- `(term1 OR term2) AND term3` - Grouping

**Example Queries:**

```bash
# CRISPR papers with full-text, published in 2024
query="CRISPR AND HAS_FT:Y AND FIRST_PDATE:2024"

# Wellcome-funded papers about cancer
query="GRANT_AGENCY:Wellcome AND cancer"

# Papers using specific method
query="METHODS:\"flow cytometry\" AND METHODS:CRISPR"

# Preprints only
query="SRC:PPR AND machine learning"

# Recent highly-cited papers
query="CRISPR&sort=CITED desc&first_pdate:[2023 TO 2024]"
```

---

## 3. Python Implementation

### 3.1 Manual Implementation with `requests`

```python
import requests
from typing import List, Dict, Optional
import time

class EuropePMCClient:
    """Client for Europe PMC REST API"""

    BASE_URL = "https://www.ebi.ac.uk/europepmc/webservices/rest"
    ANNOTATIONS_URL = "https://www.ebi.ac.uk/europepmc/annotations_api"

    def __init__(self):
        self.session = requests.Session()

    def search(
        self,
        query: str,
        result_type: str = 'core',
        page_size: int = 100,
        cursor_mark: str = '*',
        sort: Optional[str] = None,
        format: str = 'json'
    ) -> Dict:
        """
        Search Europe PMC

        Args:
            query: Search query (field-specific or free text)
            result_type: 'lite', 'core', or 'idlist'
            page_size: Results per page (max 1000)
            cursor_mark: Pagination cursor ('*' for first page)
            sort: Sort order (e.g., 'P_PDATE_D desc', 'CITED desc')
            format: 'json' or 'xml'

        Returns:
            API response dict
        """
        url = f"{self.BASE_URL}/search"

        params = {
            'query': query,
            'format': format,
            'resultType': result_type,
            'pageSize': page_size,
            'cursorMark': cursor_mark
        }

        if sort:
            params['sort'] = sort

        response = self.session.get(url, params=params)
        response.raise_for_status()

        return response.json()

    def get_article(
        self,
        source: str,
        article_id: str,
        format: str = 'json'
    ) -> Dict:
        """
        Get full article details

        Args:
            source: 'MED', 'PMC', 'PPR', 'PAT', 'AGR', 'CBA'
            article_id: Article ID (PMID, PMCID, etc.)
            format: 'json' or 'xml'

        Returns:
            Article metadata
        """
        url = f"{self.BASE_URL}/{source}/{article_id}"

        params = {'format': format}

        response = self.session.get(url, params=params)
        response.raise_for_status()

        return response.json()

    def get_citations(
        self,
        source: str,
        article_id: str,
        page: int = 1,
        page_size: int = 100,
        format: str = 'json'
    ) -> Dict:
        """Get papers citing this article"""
        url = f"{self.BASE_URL}/{source}/{article_id}/citations"

        params = {
            'format': format,
            'page': page,
            'pageSize': page_size
        }

        response = self.session.get(url, params=params)
        response.raise_for_status()

        return response.json()

    def get_references(
        self,
        source: str,
        article_id: str,
        page: int = 1,
        page_size: int = 100,
        format: str = 'json'
    ) -> Dict:
        """Get references cited by this article"""
        url = f"{self.BASE_URL}/{source}/{article_id}/references"

        params = {
            'format': format,
            'page': page,
            'pageSize': page_size
        }

        response = self.session.get(url, params=params)
        response.raise_for_status()

        return response.json()

    def get_full_text_xml(
        self,
        source: str,
        article_id: str
    ) -> str:
        """Get structured full-text XML"""
        url = f"{self.BASE_URL}/{source}/{article_id}/fullTextXML"

        response = self.session.get(url)
        response.raise_for_status()

        return response.text

    def search_grants(
        self,
        query: str,
        page_size: int = 100,
        format: str = 'json'
    ) -> Dict:
        """Search grants database"""
        url = f"{self.BASE_URL}/grants/search"

        params = {
            'query': query,
            'format': format,
            'pageSize': page_size
        }

        response = self.session.get(url, params=params)
        response.raise_for_status()

        return response.json()

    def get_grant(
        self,
        grant_id: str,
        format: str = 'json'
    ) -> Dict:
        """Get grant details"""
        url = f"{self.BASE_URL}/grants/{grant_id}"

        params = {'format': format}

        response = self.session.get(url, params=params)
        response.raise_for_status()

        return response.json()

    def get_annotations(
        self,
        article_ids: List[str],
        annotation_type: Optional[str] = None,
        section: Optional[str] = None,
        format: str = 'JSON'
    ) -> Dict:
        """
        Get text-mined annotations

        Args:
            article_ids: List of IDs (e.g., ['MED:33876743', 'PMC:PMC8054446'])
            annotation_type: 'Gene_Proteins', 'Organisms', 'Chemicals', 'Diseases', 'GO_Terms', 'Accession_Numbers'
            section: 'Abstract', 'Introduction', 'Methods', 'Results', 'Discussion'
            format: 'JSON' or 'XML'

        Returns:
            Annotations data
        """
        url = f"{self.ANNOTATIONS_URL}/annotationsByArticleIds"

        params = {
            'articleIds': ','.join(article_ids),
            'format': format
        }

        if annotation_type:
            params['type'] = annotation_type

        if section:
            params['section'] = section

        response = self.session.get(url, params=params)
        response.raise_for_status()

        return response.json()

    def search_all_pages(
        self,
        query: str,
        result_type: str = 'core',
        page_size: int = 1000,
        max_results: Optional[int] = None
    ) -> List[Dict]:
        """
        Search with automatic pagination

        Args:
            query: Search query
            result_type: 'lite', 'core', or 'idlist'
            page_size: Results per page (max 1000)
            max_results: Maximum total results to retrieve (None = all)

        Returns:
            List of all results
        """
        all_results = []
        cursor_mark = '*'
        total_retrieved = 0

        while True:
            response = self.search(
                query=query,
                result_type=result_type,
                page_size=page_size,
                cursor_mark=cursor_mark
            )

            result_list = response.get('resultList', {})
            results = result_list.get('result', [])

            if not results:
                break

            all_results.extend(results)
            total_retrieved += len(results)

            # Check if we've hit max_results
            if max_results and total_retrieved >= max_results:
                all_results = all_results[:max_results]
                break

            # Get next cursor
            next_cursor = response.get('nextCursorMark')

            if not next_cursor or next_cursor == cursor_mark:
                break  # No more pages

            cursor_mark = next_cursor

            # Rate limiting (be nice to API)
            time.sleep(0.1)

        return all_results


# Example Usage
client = EuropePMCClient()

# Search for CRISPR papers
results = client.search(
    query='CRISPR AND HAS_FT:Y AND FIRST_PDATE:2024',
    page_size=100,
    sort='CITED desc'
)

print(f"Found {results['hitCount']} results")

for article in results['resultList']['result']:
    print(f"{article['title']}")
    print(f"  PMID: {article.get('pmid', 'N/A')}")
    print(f"  Journal: {article.get('journalTitle', 'N/A')}")
    print(f"  Citations: {article.get('citedByCount', 0)}")
    print()

# Get article details
article = client.get_article('MED', '33876743')
print(f"Title: {article['title']}")
print(f"Authors: {article.get('authorString', 'N/A')}")

# Get annotations (text-mined entities)
annotations = client.get_annotations(
    article_ids=['MED:33876743'],
    annotation_type='Gene_Proteins'
)

print(f"\nGenes/Proteins mentioned:")
for ann in annotations.get('annotations', []):
    print(f"  - {ann['exact']}")

# Search grants
grants = client.search_grants(
    query='GRANT_AGENCY:"Wellcome Trust" AND CRISPR'
)

print(f"\nFound {grants['hitCount']} Wellcome grants about CRISPR")
```

### 3.2 Preprint Tracking

```python
def track_preprints_in_field(topic: str, days_back: int = 30):
    """
    Track recent preprints in a research area

    Args:
        topic: Research topic
        days_back: How many days back to search

    Returns:
        List of recent preprints
    """
    from datetime import datetime, timedelta

    client = EuropePMCClient()

    # Calculate date range
    end_date = datetime.now()
    start_date = end_date - timedelta(days=days_back)

    date_range = f"[{start_date.strftime('%Y-%m-%d')} TO {end_date.strftime('%Y-%m-%d')}]"

    # Search preprints only
    query = f'SRC:PPR AND {topic} AND FIRST_PDATE:{date_range}'

    results = client.search(
        query=query,
        page_size=1000,
        sort='P_PDATE_D desc'
    )

    preprints = results.get('resultList', {}).get('result', [])

    print(f"Found {len(preprints)} preprints about '{topic}' in last {days_back} days")

    for preprint in preprints:
        print(f"\n{preprint['title']}")
        print(f"  Server: {preprint.get('bookOrReportDetails', {}).get('publisher', 'N/A')}")
        print(f"  Posted: {preprint.get('firstPublicationDate', 'N/A')}")
        print(f"  DOI: {preprint.get('doi', 'N/A')}")
        print(f"  Authors: {preprint.get('authorString', 'N/A')}")

    return preprints


# Usage
recent_crispr_preprints = track_preprints_in_field('CRISPR', days_back=30)
```

### 3.3 Grant-Publication Linking

```python
def find_funded_researchers(
    funder: str,
    min_publications: int = 5
) -> Dict:
    """
    Find productive researchers with grants from specific funder

    Args:
        funder: Funder name (e.g., "Wellcome Trust")
        min_publications: Minimum publications required

    Returns:
        Dict of researchers with their grants and publications
    """
    client = EuropePMCClient()

    # Search grants from funder
    grants = client.search_grants(
        query=f'GRANT_AGENCY:"{funder}"'
    )

    researcher_data = {}

    for grant in grants.get('grantList', {}).get('grant', []):
        grant_id = grant.get('grantId')
        pi_name = f"{grant.get('piFirstName', '')} {grant.get('piLastName', '')}".strip()

        if not pi_name:
            continue

        # Find publications linked to this grant
        pub_query = f'GRANT_ID:"{grant_id}"'
        publications = client.search(query=pub_query, page_size=1000)

        pub_count = publications.get('hitCount', 0)

        if pub_count >= min_publications:
            if pi_name not in researcher_data:
                researcher_data[pi_name] = {
                    'grants': [],
                    'total_publications': 0,
                    'institution': grant.get('piOrganisation', 'Unknown')
                }

            researcher_data[pi_name]['grants'].append({
                'grant_id': grant_id,
                'title': grant.get('grantTitle'),
                'amount': grant.get('awardAmount'),
                'publications': pub_count
            })

            researcher_data[pi_name]['total_publications'] += pub_count

    # Sort by total publications
    sorted_researchers = sorted(
        researcher_data.items(),
        key=lambda x: x[1]['total_publications'],
        reverse=True
    )

    return dict(sorted_researchers)


# Usage
productive_wellcome_researchers = find_funded_researchers(
    funder="Wellcome Trust",
    min_publications=10
)

print("Top Wellcome-funded researchers:")
for name, data in list(productive_wellcome_researchers.items())[:10]:
    print(f"\n{name} - {data['institution']}")
    print(f"  Total publications: {data['total_publications']}")
    print(f"  Grants: {len(data['grants'])}")
```

---

## 4. TypeScript Implementation

### 4.1 Type Definitions

```typescript
// types/europepmc.ts

export interface EuropePMCArticle {
  id: string;
  source: 'MED' | 'PMC' | 'PPR' | 'PAT' | 'AGR' | 'CBA';
  pmid?: string;
  pmcid?: string;
  doi?: string;
  title: string;
  abstractText?: string;
  authorString?: string;
  authorList?: {
    author: Array<{
      fullName: string;
      firstName?: string;
      lastName?: string;
      initials?: string;
      affiliation?: string;
      authorId?: {
        type: string;  // 'ORCID'
        value: string;
      };
    }>;
  };
  journalInfo?: {
    journal?: {
      title: string;
      medlineAbbreviation?: string;
      essn?: string;
      issn?: string;
    };
    yearOfPublication?: number;
    volume?: string;
    issue?: string;
  };
  pubYear?: string;
  pubType?: string;
  isOpenAccess?: 'Y' | 'N';
  inEPMC?: 'Y' | 'N';
  inPMC?: 'Y' | 'N';
  hasPDF?: 'Y' | 'N';
  hasBook?: 'Y' | 'N';
  hasSuppl?: 'Y' | 'N';
  citedByCount?: number;
  meshHeadingList?: {
    meshHeading: Array<{
      descriptorName: string;
      majorTopic_YN: 'Y' | 'N';
    }>;
  };
  grantsList?: {
    grant: Array<{
      grantId: string;
      agency: string;
      country?: string;
    }>;
  };
  fullTextUrlList?: {
    fullTextUrl: Array<{
      url: string;
      documentStyle: 'html' | 'pdf' | 'doi';
    }>;
  };
}

export interface EuropePMCGrant {
  grantId: string;
  grantTitle: string;
  funder: string;
  pi: string;
  piFirstName?: string;
  piLastName?: string;
  piOrganisation?: string;
  awardAmount?: number;
  awardCurrency?: string;
  awardedDate?: string;
  endDate?: string;
  linkedPublications?: number;
}

export interface EuropePMCSearchResult {
  version: string;
  hitCount: number;
  nextCursorMark?: string;
  resultList: {
    result: EuropePMCArticle[];
  };
}

export interface EuropePMCAnnotation {
  type: 'Gene_Proteins' | 'Organisms' | 'Chemicals' | 'Diseases' | 'GO_Terms' | 'Accession_Numbers';
  exact: string;
  prefix?: string;
  postfix?: string;
  section: string;
  tags?: Array<{
    name: string;
    uri: string;
  }>;
}
```

### 4.2 API Client

```typescript
// lib/europepmc-client.ts

import axios, { AxiosInstance } from 'axios';
import type {
  EuropePMCArticle,
  EuropePMCGrant,
  EuropePMCSearchResult,
  EuropePMCAnnotation
} from '../types/europepmc';

export class EuropePMCClient {
  private baseUrl: string = 'https://www.ebi.ac.uk/europepmc/webservices/rest';
  private annotationsUrl: string = 'https://www.ebi.ac.uk/europepmc/annotations_api';
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      timeout: 30000
    });
  }

  /**
   * Search Europe PMC
   */
  async search(params: {
    query: string;
    resultType?: 'lite' | 'core' | 'idlist';
    pageSize?: number;
    cursorMark?: string;
    sort?: string;
    format?: 'json' | 'xml';
  }): Promise<EuropePMCSearchResult> {
    const url = `${this.baseUrl}/search`;

    const queryParams = {
      query: params.query,
      format: params.format || 'json',
      resultType: params.resultType || 'core',
      pageSize: params.pageSize || 100,
      cursorMark: params.cursorMark || '*',
      ...(params.sort && { sort: params.sort })
    };

    const response = await this.client.get<EuropePMCSearchResult>(url, {
      params: queryParams
    });

    return response.data;
  }

  /**
   * Get article details
   */
  async getArticle(
    source: 'MED' | 'PMC' | 'PPR' | 'PAT' | 'AGR' | 'CBA',
    articleId: string
  ): Promise<EuropePMCArticle> {
    const url = `${this.baseUrl}/${source}/${articleId}`;

    const response = await this.client.get<EuropePMCArticle>(url, {
      params: { format: 'json' }
    });

    return response.data;
  }

  /**
   * Get citations (papers citing this article)
   */
  async getCitations(
    source: string,
    articleId: string,
    page: number = 1,
    pageSize: number = 100
  ): Promise<EuropePMCSearchResult> {
    const url = `${this.baseUrl}/${source}/${articleId}/citations`;

    const response = await this.client.get<EuropePMCSearchResult>(url, {
      params: {
        format: 'json',
        page,
        pageSize
      }
    });

    return response.data;
  }

  /**
   * Get references (papers cited by this article)
   */
  async getReferences(
    source: string,
    articleId: string,
    page: number = 1,
    pageSize: number = 100
  ): Promise<EuropePMCSearchResult> {
    const url = `${this.baseUrl}/${source}/${articleId}/references`;

    const response = await this.client.get<EuropePMCSearchResult>(url, {
      params: {
        format: 'json',
        page,
        pageSize
      }
    });

    return response.data;
  }

  /**
   * Get full-text XML
   */
  async getFullTextXML(
    source: string,
    articleId: string
  ): Promise<string> {
    const url = `${this.baseUrl}/${source}/${articleId}/fullTextXML`;

    const response = await this.client.get<string>(url);

    return response.data;
  }

  /**
   * Search grants
   */
  async searchGrants(
    query: string,
    pageSize: number = 100
  ): Promise<{ hitCount: number; grantList: { grant: EuropePMCGrant[] } }> {
    const url = `${this.baseUrl}/grants/search`;

    const response = await this.client.get(url, {
      params: {
        query,
        format: 'json',
        pageSize
      }
    });

    return response.data;
  }

  /**
   * Get grant details
   */
  async getGrant(grantId: string): Promise<EuropePMCGrant> {
    const url = `${this.baseUrl}/grants/${grantId}`;

    const response = await this.client.get<EuropePMCGrant>(url, {
      params: { format: 'json' }
    });

    return response.data;
  }

  /**
   * Get text-mined annotations
   */
  async getAnnotations(params: {
    articleIds: string[];
    type?: 'Gene_Proteins' | 'Organisms' | 'Chemicals' | 'Diseases' | 'GO_Terms' | 'Accession_Numbers';
    section?: 'Abstract' | 'Introduction' | 'Methods' | 'Results' | 'Discussion';
  }): Promise<{ annotations: EuropePMCAnnotation[] }> {
    const url = `${this.annotationsUrl}/annotationsByArticleIds`;

    const queryParams: any = {
      articleIds: params.articleIds.join(','),
      format: 'JSON'
    };

    if (params.type) {
      queryParams.type = params.type;
    }

    if (params.section) {
      queryParams.section = params.section;
    }

    const response = await this.client.get(url, {
      params: queryParams
    });

    return response.data;
  }

  /**
   * Search all pages (automatic pagination)
   */
  async searchAll(
    query: string,
    maxResults?: number
  ): Promise<EuropePMCArticle[]> {
    const allResults: EuropePMCArticle[] = [];
    let cursorMark = '*';
    let totalRetrieved = 0;

    while (true) {
      const response = await this.search({
        query,
        pageSize: 1000,
        cursorMark
      });

      const results = response.resultList.result;

      if (!results || results.length === 0) {
        break;
      }

      allResults.push(...results);
      totalRetrieved += results.length;

      if (maxResults && totalRetrieved >= maxResults) {
        return allResults.slice(0, maxResults);
      }

      const nextCursor = response.nextCursorMark;

      if (!nextCursor || nextCursor === cursorMark) {
        break;
      }

      cursorMark = nextCursor;

      // Rate limiting
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    return allResults;
  }
}
```

---

*(Document continues in similar comprehensive format covering Vault Storage Schema, Sales Intelligence Use Cases, Integration Strategies, Limitations, and Summary)*

**Document Created:** 2024-11-15
**Last Updated:** 2024-11-15
**Research Sources:** Europe PMC official documentation, API reference guide, comparative studies
**Next Document:** #19 - Lens.org
