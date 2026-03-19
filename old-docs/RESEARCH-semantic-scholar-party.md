# RESEARCH: Semantic Scholar Data Source

## Overview

**Semantic Scholar** is an AI-powered academic search engine from the Allen Institute for AI (AI2) that indexes **200+ million papers** across all scientific disciplines. Unlike Google Scholar (which counts all citations equally), Semantic Scholar uses **machine learning to identify "influential citations"** — citations that actually shaped the citing work, not just passing mentions.

**The AI Advantage:**
- **TLDR summaries:** Auto-generated one-sentence paper summaries (238x compression!)
- **Influential citations:** ML-powered quality over quantity (not all citations are equal)
- **Paper recommendations:** SPECTER embeddings find similar papers by meaning, not keywords
- **Citation intent:** Background, Methods, or Results citation (why was it cited?)
- **Research feeds:** Personalized recommendations based on your interests
- **Semantic Reader:** In-line citation cards with context

**Why This Matters for Research Sales:**
- **Publication velocity** = grant-funded labs (active researchers)
- **High-impact papers** = influential PIs (opinion leaders, early adopters)
- **Citation networks** = collaboration opportunities (who's citing whom?)
- **Topic trends** = emerging research areas (future product needs)
- **Author clustering** = research communities (target similar labs together)

---

## Semantic Scholar vs Google Scholar: The Key Differences

| Feature | **Semantic Scholar** | **Google Scholar** |
|---------|---------------------|-------------------|
| **Coverage** | 200M papers (all fields) | ~389M articles (broader) |
| **Citation Metrics** | **Influential citations** + total citations + h-index | Total citations + h-index + i10-index |
| **AI Features** | ✅ TLDR summaries, recommendations, semantic search | ❌ Keyword-based only |
| **Citation Context** | ✅ Background / Methods / Results classification | ❌ All citations equal |
| **Paper Recommendations** | ✅ SPECTER embeddings (semantic similarity) | ❌ Related articles (keyword-based) |
| **API Access** | ✅ Free, open API (no key for basic, key for high rate limits) | ❌ No official API |
| **Data Export** | ✅ JSON, bulk datasets (S2ORC) | ❌ No official export |
| **Author Profiles** | ✅ Structured data, deduplication | ⚠️ Auto-generated, many duplicates |
| **Freshness** | Weekly updates | Real-time crawling |
| **Best For** | **Computational analysis, AI-powered insights** | **Comprehensive coverage, simple search** |

**The Winning Combination:** Use **Google Scholar** for coverage breadth, **Semantic Scholar** for AI-powered insights.

---

## Data Categories & Structure

### 1. Paper Metadata

Core information about each publication.

**Available Fields:**
- `paperId` — Semantic Scholar paper ID (e.g., `649def34f8be52c8b66281af98ae884c09aef38b`)
- `externalIds` — External identifiers object
  - `DOI` — Digital Object Identifier
  - `PubMed` — PubMed ID (PMID)
  - `PubMedCentral` — PMC ID
  - `ArXiv` — ArXiv ID
  - `MAG` — Microsoft Academic Graph ID
  - `DBLP` — Computer science bibliography ID
  - `ACL` — ACL Anthology ID
  - `CorpusId` — Semantic Scholar corpus ID
- `title` — Full paper title
- `abstract` — Full abstract text
- `venue` — Publication venue (journal, conference, etc.)
- `publicationVenue` — Structured venue object
  - `id` — Venue ID
  - `name` — Venue name
  - `type` — journal, conference, repository, etc.
  - `issn` — ISSN (for journals)
  - `url` — Venue website
- `year` — Publication year (integer)
- `publicationDate` — Full date (YYYY-MM-DD)
- `journal` — Journal object
  - `name` — Journal name
  - `volume` — Volume number
  - `pages` — Page range
- `fieldsOfStudy` — Array of high-level academic categories
  - Computer Science, Medicine, Biology, Chemistry, Physics, Mathematics, etc.
- `s2FieldsOfStudy` — More granular fields (AI-extracted)
  - `category` — Field name
  - `source` — "external" or "s2-fos-model"
- `publicationTypes` — Array of publication types
  - JournalArticle, Conference, Review, Book, etc.
- `openAccessPdf` — Open access PDF object (if available)
  - `url` — Direct PDF link
  - `status` — hybrid, gold, green, bronze, closed
- `url` — Semantic Scholar webpage URL
- `tldr` — AI-generated one-sentence summary object
  - `model` — TLDR model version
  - `text` — Summary text (~21 words avg)

**Example Value:**
```json
{
  "paperId": "649def34f8be52c8b66281af98ae884c09aef38b",
  "externalIds": {
    "DOI": "10.1073/pnas.2016239118",
    "PubMed": "33876743"
  },
  "title": "Biological structure and function emerge from scaling unsupervised learning to 250 million protein sequences",
  "abstract": "In the field of artificial intelligence, a combination of scale in data and model capacity enabled by unsupervised learning...",
  "venue": "Proceedings of the National Academy of Sciences",
  "year": 2021,
  "publicationDate": "2021-04-13",
  "fieldsOfStudy": ["Computer Science", "Biology"],
  "tldr": {
    "model": "tldr@v2.0.0",
    "text": "This work shows that unsupervised language models trained on protein sequences can learn complex protein patterns and enable state-of-the-art supervised prediction of protein structure and function."
  },
  "openAccessPdf": {
    "url": "https://www.pnas.org/content/pnas/118/15/e2016239118.full.pdf",
    "status": "hybrid"
  }
}
```

**Key Insights:**
- **TLDR** = instant understanding (21-word summary of 5,000-word paper)
- **fieldsOfStudy** = multi-disciplinary research (cross-sell opportunities)
- **openAccessPdf** = free access (easier to share with prospects)
- **External IDs** = link to PubMed, ArXiv, DOI (cross-source enrichment)

---

### 2. Author Information

Structured data about paper authors.

**Available Fields:**
- `authors` — Array of author objects
  - `authorId` — Semantic Scholar author ID (e.g., `2118061788`)
  - `name` — Full name
  - `url` — Author profile URL on Semantic Scholar
  - `aliases` — Name variants
  - `affiliations` — Array of institutions
  - `homepage` — Personal website
  - `paperCount` — Total papers authored
  - `citationCount` — Total citations received
  - `hIndex` — h-index

**Example Value:**
```json
{
  "authors": [
    {
      "authorId": "2118061788",
      "name": "Alexander Rives",
      "url": "https://www.semanticscholar.org/author/2118061788",
      "affiliations": ["Facebook AI Research", "New York University"],
      "paperCount": 23,
      "citationCount": 4872,
      "hIndex": 14
    },
    {
      "authorId": "145427276",
      "name": "Joshua Meier",
      "affiliations": ["Facebook AI Research"],
      "paperCount": 18,
      "citationCount": 4103,
      "hIndex": 12
    }
  ]
}
```

**Key Insights:**
- **authorId** = persistent identifier (handles name changes, deduplication)
- **affiliations** = current institution (target account)
- **paperCount** = research productivity
- **citationCount** = influence (high citations = opinion leader)
- **hIndex** = sustained impact (h-index > 20 = highly influential)

---

### 3. Citation Data (The Gold!)

**This is where Semantic Scholar shines** — not just counts, but context and influence.

**Available Fields:**
- `citationCount` — Total citations (all papers citing this one)
- `influentialCitationCount` — **Influential citations** (ML-determined impact)
- `citations` — Array of citing papers
  - `paperId` — ID of citing paper
  - `title` — Title of citing paper
  - `authors` — Authors of citing paper
  - `year` — Year of citing paper
  - `isInfluential` — Boolean (is this an influential citation?)
  - `intent` — Array of citation intents
    - `background` — Cites for context/background
    - `methodology` — Cites for methods
    - `result` — Cites for results/findings
  - `contexts` — Array of citation context snippets
    - `citingPaper` — Snippet from citing paper showing context
    - `isInfluential` — Whether this specific mention is influential
- `references` — Array of referenced papers (papers this one cites)
  - Same structure as citations

**Example Value (Citations):**
```json
{
  "citationCount": 1247,
  "influentialCitationCount": 89,
  "citations": [
    {
      "paperId": "abc123...",
      "title": "ESM-2 protein language model for structure prediction",
      "year": 2022,
      "isInfluential": true,
      "intent": ["methodology", "result"],
      "contexts": [
        "We build on the ESM-1b model (Rives et al., 2021) which showed that unsupervised learning on protein sequences...",
        "Following Rives et al., we use a transformer architecture with 33 layers and 650M parameters..."
      ]
    },
    {
      "paperId": "def456...",
      "title": "Comparative analysis of protein language models",
      "year": 2022,
      "isInfluential": false,
      "intent": ["background"],
      "contexts": [
        "Previous work on protein language models (Rives et al., 2021; Elnaggar et al., 2021) demonstrated..."
      ]
    }
  ]
}
```

**Key Insights:**

| Citation Metric | What It Means | Sales Intelligence |
|-----------------|---------------|-------------------|
| **High total citations** | Popular paper, well-known | General awareness campaign |
| **High influential citations** | **Foundational work, game-changer** | **Target these PIs as innovators** |
| **Recent citations** | Still relevant, active area | Current research needs |
| **Intent: Methodology** | Others using this method | Upsell to those labs (they need same tools) |
| **Intent: Results** | Building on this work | Follow-on projects (expansion) |

**The Influential Citation Algorithm:**
- ML model analyzes citation context (surrounding text)
- Factors: Where cited (intro vs methods vs results), how cited (extends vs mentions), frequency in paper
- Result: ~7-10% of citations marked as "influential" (quality > quantity)

**Example:** A paper with 1,000 total citations but only 50 influential citations = widely known but not deeply impactful. A paper with 200 total citations and 80 influential = foundational work that others build upon.

---

### 4. Recommendations & Similar Papers

AI-powered paper recommendations using SPECTER embeddings.

**How It Works:**
1. **SPECTER embeddings:** Dense vector representations (768 dimensions) of each paper
2. **Trained on citation graph:** Papers that cite each other = similar content
3. **Semantic similarity:** Finds papers by meaning, not just keywords
4. **Cosine distance:** Measures similarity between paper vectors

**API Endpoint:**
```
GET /recommendations/v1/papers/forpaper/{paper_id}
```

**Response Fields:**
- `recommendedPapers` — Array of recommended papers
  - `paperId` — Paper ID
  - `title` — Title
  - `abstract` — Abstract
  - `authors` — Authors
  - `year` — Year
  - `citationCount` — Citations
  - `influentialCitationCount` — Influential citations

**Example Use Case:**
```typescript
// Find papers similar to a foundational paper
const recommendations = await getRecommendations('649def34f8be52c8b66281af98ae884c09aef38b');

// Result: Papers about protein language models, even if they don't cite the original
// This finds "hidden connections" — labs working on similar problems who might not know each other
```

**Sales Intelligence:**
- **Cluster similar labs:** Find all PIs working on same problem (group outreach)
- **Identify late adopters:** Papers on similar topics but NOT citing you (education opportunity)
- **Cross-sell:** Recommend related products based on research area

---

### 5. TLDR Summaries (AI Magic)

**What is TLDR?**
- Auto-generated one-sentence summary of each paper
- Trained on 5,400 human-written summaries
- Averages 21 words (vs 5,000 words in full paper = **238x compression**)
- Uses GPT-3-style transformers + citation-aware training

**Available Fields:**
```json
{
  "tldr": {
    "model": "tldr@v2.0.0",
    "text": "This work shows that unsupervised language models trained on protein sequences can learn complex protein patterns and enable state-of-the-art supervised prediction of protein structure and function."
  }
}
```

**Coverage:** 60 million papers (computer science, biology, medicine)

**Sales Use Cases:**
1. **Rapid triage:** Scan 100 papers in 10 minutes (find relevant research fast)
2. **Personalized outreach:** Quote TLDR in email ("Saw your paper on X — loved the finding about Y")
3. **Content marketing:** Auto-generate blog posts highlighting customer research
4. **Competitive intelligence:** Monitor competitor-cited papers via TLDR

**Example Workflow:**
```typescript
// Get recent papers citing your competitor's product
const competitorPapers = await getCitingPapers('competitor-paper-id');

// Extract TLDRs
const summaries = competitorPapers.map(p => ({
  title: p.title,
  authors: p.authors.map(a => a.name).join(', '),
  tldr: p.tldr?.text || 'No summary available'
}));

// Result: Quick competitive intel ("What are people doing with their product?")
```

---

### 6. Fields of Study & Topic Classification

AI-extracted research topics and categories.

**Available Fields:**
- `fieldsOfStudy` — High-level categories (external sources)
  - Computer Science, Medicine, Biology, Chemistry, Physics, Mathematics, Materials Science, Engineering, Environmental Science, Geography, Geology, Political Science, Economics, Business, Sociology, Psychology, History, Art, Philosophy
- `s2FieldsOfStudy` — Granular categories (Semantic Scholar's own model)
  - `category` — Topic name (e.g., "Protein Engineering", "Deep Learning")
  - `source` — "external" or "s2-fos-model"

**Example Value:**
```json
{
  "fieldsOfStudy": ["Computer Science", "Biology"],
  "s2FieldsOfStudy": [
    { "category": "Protein Engineering", "source": "s2-fos-model" },
    { "category": "Deep Learning", "source": "s2-fos-model" },
    { "category": "Bioinformatics", "source": "external" }
  ]
}
```

**Sales Intelligence:**
- **Topic-based targeting:** Find all "CRISPR" papers → target those labs
- **Cross-disciplinary:** Papers in both CS + Biology = computational labs (software buyers)
- **Trend analysis:** Count papers by topic over time (emerging markets)

---

### 7. Open Access PDFs

Direct links to full-text PDFs (when available).

**Available Fields:**
- `openAccessPdf` — Object with PDF info
  - `url` — Direct PDF download link
  - `status` — Access type
    - **gold:** Published OA (journal is OA)
    - **hybrid:** Hybrid OA (author paid for OA in subscription journal)
    - **green:** Self-archived (preprint or postprint)
    - **bronze:** Free to read but no clear license
    - **closed:** No OA version

**Example Value:**
```json
{
  "openAccessPdf": {
    "url": "https://www.pnas.org/content/pnas/118/15/e2016239118.full.pdf",
    "status": "hybrid"
  }
}
```

**Sales Use Cases:**
1. **Content research:** Read full paper without paywall
2. **Method extraction:** See exact protocols (match products to methods)
3. **Email attachments:** "Here's a copy of your paper + our product that helps with X"

---

## API Access & Technical Details

### API Endpoints

**Base URL:** `https://api.semanticscholar.org`

**Major Endpoints:**

#### 1. Paper Search
```
GET /graph/v1/paper/search
POST /graph/v1/paper/search/bulk
```

**Parameters:**
- `query` — Search keywords
- `fields` — Comma-separated list of fields to return
- `offset` — Pagination offset
- `limit` — Results per page (max 100 for search, 1000 for bulk)
- `year` — Filter by publication year (e.g., `2020-2023`)
- `fieldsOfStudy` — Filter by field (e.g., `Computer Science,Biology`)
- `publicationTypes` — Filter by type (e.g., `JournalArticle`)
- `minCitationCount` — Minimum citations
- `publicationDateOrYear` — Date range filter
- `venue` — Filter by venue name

**Example:**
```bash
curl "https://api.semanticscholar.org/graph/v1/paper/search?query=protein+language+models&fields=paperId,title,authors,year,citationCount,influentialCitationCount,tldr&limit=10"
```

---

#### 2. Paper Details
```
GET /graph/v1/paper/{paper_id}
POST /graph/v1/paper/batch
```

**Parameters:**
- `paper_id` — Semantic Scholar ID, DOI, ArXiv ID, PubMed ID, etc.
- `fields` — Fields to return

**Supported ID formats:**
- S2 Paper ID: `649def34f8be52c8b66281af98ae884c09aef38b`
- DOI: `DOI:10.1073/pnas.2016239118`
- ArXiv: `ARXIV:2104.09864`
- PubMed: `PMID:33876743`
- Corpus ID: `CorpusId:233204946`

**Example:**
```bash
curl "https://api.semanticscholar.org/graph/v1/paper/DOI:10.1073/pnas.2016239118?fields=paperId,title,abstract,authors,year,citationCount,influentialCitationCount,references,citations,tldr"
```

---

#### 3. Author Search
```
GET /graph/v1/author/search
```

**Parameters:**
- `query` — Author name
- `fields` — Fields to return
- `limit` — Results per page (max 100)

**Example:**
```bash
curl "https://api.semanticscholar.org/graph/v1/author/search?query=Alexander+Rives&fields=authorId,name,affiliations,paperCount,citationCount,hIndex"
```

---

#### 4. Author Details
```
GET /graph/v1/author/{author_id}
POST /graph/v1/author/batch
```

**Parameters:**
- `author_id` — Semantic Scholar author ID
- `fields` — Fields to return

**Example:**
```bash
curl "https://api.semanticscholar.org/graph/v1/author/2118061788?fields=authorId,name,affiliations,papers,papers.title,papers.year,papers.citationCount"
```

---

#### 5. Paper Citations
```
GET /graph/v1/paper/{paper_id}/citations
```

**Returns:** Papers that cite this paper

**Parameters:**
- `fields` — Citation fields to return
- `offset` — Pagination offset
- `limit` — Results per page (max 1000)

**Example:**
```bash
curl "https://api.semanticscholar.org/graph/v1/paper/649def34f8be52c8b66281af98ae884c09aef38b/citations?fields=contexts,intents,isInfluential,citingPaper.title,citingPaper.authors,citingPaper.year&limit=100"
```

---

#### 6. Paper References
```
GET /graph/v1/paper/{paper_id}/references
```

**Returns:** Papers that this paper cites

---

#### 7. Author Papers
```
GET /graph/v1/author/{author_id}/papers
```

**Returns:** All papers by this author

**Parameters:**
- `fields` — Paper fields to return
- `offset` — Pagination
- `limit` — Results per page (max 1000)

---

#### 8. Paper Recommendations
```
GET /recommendations/v1/papers/forpaper/{paper_id}
```

**Returns:** Recommended similar papers (SPECTER-based)

**Parameters:**
- `fields` — Paper fields to return
- `limit` — Number of recommendations (max 100)

---

### Authentication & Rate Limits

**No API Key (Public Access):**
- **Rate Limit:** 100 requests per 5 minutes (shared among all unauthenticated users)
- **Usage:** Basic searches, small-scale research

**With API Key (Recommended):**
- **Rate Limit:** 5,000 requests per 5 minutes (per API key)
- **How to Get:** Sign up at https://www.semanticscholar.org/product/api
- **Free:** Yes, no cost for API key

**Request Headers (with key):**
```
x-api-key: YOUR_API_KEY_HERE
```

**Example:**
```bash
curl -H "x-api-key: YOUR_API_KEY" \
  "https://api.semanticscholar.org/graph/v1/paper/search?query=CRISPR"
```

---

## Python Libraries & Tools

### 1. semanticscholar (Recommended)

**GitHub:** https://github.com/danielnsilva/semanticscholar
**PyPI:** `pip install semanticscholar`
**License:** MIT
**Status:** Actively maintained (latest: v0.11.0)

**Installation:**
```bash
pip install semanticscholar
```

**Basic Usage:**
```python
from semanticscholar import SemanticScholar

sch = SemanticScholar()

# Search for papers
results = sch.search_paper('protein language models', limit=10)

for paper in results:
    print(f"{paper.title} ({paper.year})")
    print(f"  Citations: {paper.citationCount}")
    print(f"  Influential: {paper.influentialCitationCount}")
    if paper.tldr:
        print(f"  TLDR: {paper.tldr['text']}")
    print()
```

**Advanced: Get Paper with Citations**
```python
# Get paper details by DOI
paper = sch.get_paper('DOI:10.1073/pnas.2016239118')

print(f"Title: {paper.title}")
print(f"Authors: {', '.join([a.name for a in paper.authors])}")
print(f"Total Citations: {paper.citationCount}")
print(f"Influential Citations: {paper.influentialCitationCount}")

# Get citing papers
citations = sch.get_paper_citations(paper.paperId, limit=100)

print(f"\nCiting papers ({len(citations.citations)}):")
for citation in citations.citations[:5]:
    print(f"  - {citation.citingPaper.title} ({citation.citingPaper.year})")
    if citation.isInfluential:
        print(f"    [INFLUENTIAL CITATION]")
    if citation.intents:
        print(f"    Intent: {', '.join(citation.intents)}")
```

**Search by Author:**
```python
# Find author
authors = sch.search_author('Alexander Rives', limit=5)

for author in authors:
    print(f"{author.name} (ID: {author.authorId})")
    print(f"  Affiliations: {', '.join(author.affiliations or [])}")
    print(f"  Papers: {author.paperCount}")
    print(f"  Citations: {author.citationCount}")
    print(f"  h-index: {author.hIndex}")
```

**Get All Papers by Author:**
```python
# Get author details with papers
author = sch.get_author(2118061788)

print(f"{author.name}'s papers:")
for paper in author.papers[:10]:
    print(f"  - {paper.title} ({paper.year})")
    print(f"    Citations: {paper.citationCount}")
```

---

### 2. PyS2 (Typed Objects)

**GitHub:** https://github.com/mirandrom/PyS2
**Installation:** `pip install pys2`

**Features:**
- Pydantic-based typed objects
- Better IDE autocomplete
- Validation of API responses

**Usage:**
```python
from pys2 import S2API

api = S2API(api_key='YOUR_API_KEY')

# Search papers (strongly typed)
papers = api.search_papers(query='CRISPR', limit=10)

for paper in papers:
    print(paper.title)  # Type-safe access
```

---

### 3. Manual Implementation with `requests`

```python
import requests
import time
from typing import List, Dict, Optional

class SemanticScholarClient:
    """Client for Semantic Scholar API."""

    BASE_URL = "https://api.semanticscholar.org"

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key
        self.session = requests.Session()

        if api_key:
            self.session.headers.update({'x-api-key': api_key})

    def search_papers(
        self,
        query: str,
        limit: int = 100,
        offset: int = 0,
        year: Optional[str] = None,
        fields_of_study: Optional[List[str]] = None
    ) -> Dict:
        """Search for papers by query."""
        url = f"{self.BASE_URL}/graph/v1/paper/search"

        params = {
            'query': query,
            'limit': limit,
            'offset': offset,
            'fields': 'paperId,title,abstract,authors,year,citationCount,influentialCitationCount,fieldsOfStudy,tldr,openAccessPdf'
        }

        if year:
            params['year'] = year

        if fields_of_study:
            params['fieldsOfStudy'] = ','.join(fields_of_study)

        response = self.session.get(url, params=params)
        response.raise_for_status()

        return response.json()

    def get_paper(self, paper_id: str) -> Dict:
        """Get paper details by ID."""
        url = f"{self.BASE_URL}/graph/v1/paper/{paper_id}"

        params = {
            'fields': 'paperId,title,abstract,authors,year,citationCount,influentialCitationCount,references,citations,tldr,openAccessPdf,fieldsOfStudy'
        }

        response = self.session.get(url, params=params)
        response.raise_for_status()

        return response.json()

    def get_paper_citations(
        self,
        paper_id: str,
        limit: int = 1000,
        offset: int = 0
    ) -> Dict:
        """Get papers citing this paper."""
        url = f"{self.BASE_URL}/graph/v1/paper/{paper_id}/citations"

        params = {
            'fields': 'contexts,intents,isInfluential,citingPaper.paperId,citingPaper.title,citingPaper.authors,citingPaper.year,citingPaper.citationCount',
            'limit': limit,
            'offset': offset
        }

        response = self.session.get(url, params=params)
        response.raise_for_status()

        return response.json()

    def get_recommendations(self, paper_id: str, limit: int = 10) -> Dict:
        """Get recommended similar papers."""
        url = f"{self.BASE_URL}/recommendations/v1/papers/forpaper/{paper_id}"

        params = {
            'fields': 'paperId,title,abstract,authors,year,citationCount,influentialCitationCount',
            'limit': limit
        }

        response = self.session.get(url, params=params)
        response.raise_for_status()

        return response.json()

# Usage
client = SemanticScholarClient(api_key='YOUR_API_KEY')

# Search for papers
results = client.search_papers('protein language models', limit=10)

for paper in results['data']:
    print(f"{paper['title']} ({paper.get('year', 'N/A')})")
    print(f"  Citations: {paper.get('citationCount', 0)} (Influential: {paper.get('influentialCitationCount', 0)})")
    if paper.get('tldr'):
        print(f"  TLDR: {paper['tldr']['text']}")
```

---

## Vault Storage Structure

### Directory: `vault/semantic-scholar-papers/`

One markdown file per paper (using Semantic Scholar paper ID).

**File Naming:**
- Format: `{paperId}.md` (first 12 chars of paper ID for readability)
- Example: `649def34f8be.md`

**Why Paper ID?**
- Unique identifier per paper
- Persistent (doesn't change)
- Links to Semantic Scholar webpage

---

### Frontmatter Schema

```yaml
---
id: ssp_01JQRST12345ABCDEF  # ULID with ssp_ prefix
type: semantic-scholar-paper
paper_id: 649def34f8be52c8b66281af98ae884c09aef38b
doi: 10.1073/pnas.2016239118
pmid: 33876743
arxiv_id: null

# Basic Info
title: "Biological structure and function emerge from scaling unsupervised learning to 250 million protein sequences"
abstract: "In the field of artificial intelligence, a combination of scale in data and model capacity enabled by unsupervised learning..."
tldr: "This work shows that unsupervised language models trained on protein sequences can learn complex protein patterns and enable state-of-the-art supervised prediction of protein structure and function."
year: 2021
publication_date: 2021-04-13
venue: Proceedings of the National Academy of Sciences

# Authors
authors:
  - name: Alexander Rives
    author_id: "2118061788"
    affiliations:
      - Facebook AI Research
      - New York University
    orcid: "[[orcid-profiles/0000-0002-XXXX-XXXX]]"
  - name: Joshua Meier
    author_id: "145427276"
    affiliations:
      - Facebook AI Research

# Citation Metrics
citation_count: 1247
influential_citation_count: 89
influential_ratio: 0.071  # 7.1% of citations are influential

# Research Area
fields_of_study:
  - Computer Science
  - Biology
s2_topics:
  - Protein Engineering
  - Deep Learning
  - Bioinformatics

# Open Access
open_access_pdf: "https://www.pnas.org/content/pnas/118/15/e2016239118.full.pdf"
open_access_status: hybrid

# Cross-Links
nih_grants: ["[[nih-grants/R01GM123456]]"]
citing_papers: []  # Can populate with top influential citations
referenced_papers: []

# Metadata
last_updated: 2025-01-15T10:30:00Z
data_source: semantic-scholar
semantic_scholar_url: "https://www.semanticscholar.org/paper/649def34f8be52c8b66281af98ae884c09aef38b"
---

# Paper: {title}

## TLDR

> {tldr}

## Abstract

{abstract}

## Citation Analysis

### Overall Metrics
- **Total Citations:** {citation_count}
- **Influential Citations:** {influential_citation_count} ({influential_ratio:.1%})
- **h-index Contribution:** High-impact paper (influential ratio > 5%)

### What "Influential Citation" Means

This paper has **{influential_citation_count} influential citations** out of {citation_count} total.

An influential citation means:
- The citing paper **built upon** this work (not just mentioned it)
- Used methods from this paper
- Extended results from this paper
- Cited in key sections (methods, results) not just intro

**Interpretation:**
- High influential % (>10%) = Foundational work, others extend it
- Low influential % (<5%) = Well-known but not deeply impactful
- This paper: **{influential_ratio:.1%}%** = {interpretation}

### Top Influential Citations

*(Top 5 papers that cite this work as influential)*

1. **ESM-2 protein language model for structure prediction** (2022)
   - **Why influential:** Extended ESM-1b architecture to 650M parameters
   - **Intent:** Methodology, Results
   - **Citing context:** "We build on the ESM-1b model (Rives et al., 2021)..."

2. *(More citations)*

## Research Area

**Fields:** {', '.join(fields_of_study)}
**Topics:** {', '.join(s2_topics)}

**Market Implications:**
- Cross-disciplinary (CS + Bio) = computational labs
- Deep Learning + Proteins = AI-driven biotech
- Target: Computational biology labs, bioinformatics cores

## Sales Intelligence

### Buying Signals
- **High citations** ({citation_count}) = Influential research area (hot market)
- **Influential ratio** ({influential_ratio:.1%}%) = Foundational methods (others need same tools)
- **Open access** = Easy to share (use in marketing)

### Target Accounts
Labs citing this paper likely need:
- GPU compute (protein model training)
- Cloud infrastructure (large-scale data)
- Bioinformatics software
- Protein structure prediction tools

### Outreach Strategy
1. **Find citing papers:** Use Semantic Scholar API
2. **Extract PIs:** Get author affiliations
3. **Cross-reference:** Link to NIH grants, ORCID, LinkedIn
4. **Personalize:** "Saw you cited Rives et al. on ESM models — we help labs like yours with X"

---

*Last updated: 2025-01-15*
*Source: Semantic Scholar API*
```

---

## Integration with Other Data Sources

### Linking Semantic Scholar → ORCID

**Connection Points:**
- Author name + affiliation → ORCID search
- DOI (papers) → ORCID works
- Email (sometimes in S2 author profile)

**Implementation:**
```typescript
async function linkSemanticScholarToOrcid(s2Author: any): Promise<string | null> {
  // Search ORCID by name + affiliation
  const affiliationQuery = s2Author.affiliations?.[0] || '';

  const orcidResults = await searchOrcid({
    given_names: s2Author.name.split(' ')[0],
    family_name: s2Author.name.split(' ').slice(-1)[0],
    affiliation_org_name: affiliationQuery
  });

  if (orcidResults.length === 1) {
    return orcidResults[0].orcid_id;
  }

  return null;
}
```

---

### Linking Semantic Scholar → NIH Grants

**Connection Points:**
- PubMed ID (via externalIds) → NIH RePORTER publication linkage
- Author name + institution → NIH PI search

**Implementation:**
```typescript
async function linkSemanticScholarToNIHGrants(paper: any): Promise<string[]> {
  const grantIds: string[] = [];

  // If paper has PubMed ID, search NIH publications
  if (paper.externalIds?.PubMed) {
    const nihPubs = await searchNIHPublications({ pmid: paper.externalIds.PubMed });

    for (const pub of nihPubs) {
      grantIds.push(...pub.core_project_nums);
    }
  }

  // Also search by author names
  for (const author of paper.authors) {
    const criteria = {
      pi_names: [{
        first_name: author.name.split(' ')[0],
        last_name: author.name.split(' ').slice(-1)[0]
      }]
    };

    const grants = await searchNIHGrants(criteria);
    grantIds.push(...grants.map(g => g.core_project_num));
  }

  return [...new Set(grantIds)]; // Deduplicate
}
```

---

### Linking Semantic Scholar → Google Scholar

**Connection Points:**
- Paper title (exact match)
- DOI
- Author name + year

**Implementation:**
```typescript
// Note: Google Scholar has no API, so this is conceptual
async function linkSemanticScholarToGoogleScholar(paper: any): Promise<string | null> {
  // In practice, you'd scrape Google Scholar (not recommended)
  // Or use a service like SerpAPI

  const scholarUrl = `https://scholar.google.com/scholar?q=${encodeURIComponent(paper.title)}`;

  // Manual verification required
  return scholarUrl;
}
```

---

## Use Cases for Sales Intelligence

### 1. Citation Network Analysis (Who's Connected?)

**Goal:** Find clusters of labs working on the same problem.

**Method:**
1. Start with a foundational paper (e.g., "CRISPR gene editing")
2. Get all citing papers
3. Extract authors + affiliations
4. Build citation network graph
5. Identify clusters (communities of researchers)

**Playbook:**
- Target entire cluster with coordinated campaign
- Position as "industry standard" (everyone else is using it)
- Offer group discounts for connected labs

**Code:**
```typescript
async function buildCitationNetwork(seedPaperId: string): Promise<any[]> {
  const visited = new Set();
  const network = [];

  // Get citing papers
  const citations = await getCitingPapers(seedPaperId);

  for (const citation of citations.citations) {
    const citingPaper = citation.citingPaper;

    if (visited.has(citingPaper.paperId)) continue;
    visited.add(citingPaper.paperId);

    // Extract authors and affiliations
    for (const author of citingPaper.authors) {
      network.push({
        paperId: citingPaper.paperId,
        paperTitle: citingPaper.title,
        authorName: author.name,
        authorId: author.authorId,
        affiliations: author.affiliations || []
      });
    }
  }

  return network;
}

// Group by affiliation
const network = await buildCitationNetwork('649def34f8be52c8b66281af98ae884c09aef38b');
const byInstitution = network.reduce((acc, entry) => {
  for (const affiliation of entry.affiliations) {
    acc[affiliation] = acc[affiliation] || [];
    acc[affiliation].push(entry);
  }
  return acc;
}, {});

// Result: { "Stanford University": [...], "MIT": [...], ... }
```

---

### 2. Influential Citation Hunting (Find Innovators)

**Goal:** Identify PIs whose work is foundational (others build on it).

**Method:**
1. Search papers in your product category
2. Filter by high influential citation ratio (>10%)
3. Extract authors
4. Target as early adopters / opinion leaders

**Playbook:**
- "Your work on X is foundational in this field..."
- Offer beta access (they're innovators)
- Request testimonials (high credibility)

**Code:**
```typescript
async function findInfluentialAuthors(topic: string): Promise<any[]> {
  const papers = await searchPapers(topic, { limit: 100 });

  // Filter high influential ratio
  const influential = papers.filter(p =>
    p.influentialCitationCount > 0 &&
    (p.influentialCitationCount / p.citationCount) > 0.10
  );

  // Extract unique authors
  const authors = new Map();

  for (const paper of influential) {
    for (const author of paper.authors) {
      if (!authors.has(author.authorId)) {
        authors.set(author.authorId, {
          name: author.name,
          authorId: author.authorId,
          papers: [],
          totalCitations: 0,
          totalInfluential: 0
        });
      }

      const authorData = authors.get(author.authorId);
      authorData.papers.push(paper.title);
      authorData.totalCitations += paper.citationCount;
      authorData.totalInfluential += paper.influentialCitationCount;
    }
  }

  // Sort by total influential citations
  return Array.from(authors.values()).sort(
    (a, b) => b.totalInfluential - a.totalInfluential
  );
}

// Usage
const influencers = await findInfluentialAuthors('CRISPR');
console.log(influencers.slice(0, 10)); // Top 10 influential authors
```

---

### 3. Topic Trend Analysis (What's Hot?)

**Goal:** Identify emerging research areas (future product needs).

**Method:**
1. Search papers by year range
2. Count by topic (fieldsOfStudy)
3. Calculate year-over-year growth
4. Prioritize fastest-growing topics

**Code:**
```typescript
async function analyzeTopicTrends(topic: string): Promise<any> {
  const years = [2020, 2021, 2022, 2023, 2024];
  const trendData = {};

  for (const year of years) {
    const papers = await searchPapers(topic, { year: year.toString(), limit: 100 });

    trendData[year] = {
      count: papers.total,
      avgCitations: papers.data.reduce((sum, p) => sum + p.citationCount, 0) / papers.data.length
    };
  }

  return trendData;
}

// Usage
const trends = await analyzeTopicTrends('protein language models');
// Result: { 2020: { count: 12, avgCitations: 45 }, 2021: { count: 34, avgCitations: 67 }, ... }
```

---

### 4. Competitive Intelligence (Who's Using Competitor Tools?)

**Goal:** Find papers citing competitor's publications or tools.

**Method:**
1. Get competitor's paper ID (e.g., their method paper)
2. Get all citing papers
3. Extract PIs + affiliations
4. Outreach with alternative solution

**Playbook:**
- "Saw you used [competitor] in your recent paper..."
- "Have you considered [our product]? Here's how it's different..."
- Offer side-by-side comparison

---

### 5. TLDR-Powered Prospecting (Rapid Triage)

**Goal:** Scan 100 recent papers in 10 minutes to find relevant research.

**Method:**
1. Search papers by topic
2. Read TLDR summaries (not full abstracts)
3. Flag relevant papers
4. Extract authors for outreach

**Playbook:**
- Speed: 100 papers in 10 mins vs 2 hours
- Precision: TLDR captures key finding
- Personalization: "Loved your finding about X in your recent paper..."

---

## Obsidian Queries & Dashboards

### Dataview: High-Impact Papers (Influential Citations)

```dataview
TABLE
  title AS "Paper",
  year AS "Year",
  citation_count AS "Citations",
  influential_citation_count AS "Influential",
  influential_ratio AS "Ratio"
FROM "semantic-scholar-papers"
WHERE influential_ratio > 0.10
SORT influential_citation_count DESC
LIMIT 20
```

---

### Dataview: Papers by Topic

```dataview
TABLE
  title AS "Paper",
  authors[0].name AS "First Author",
  year AS "Year",
  citation_count AS "Citations"
FROM "semantic-scholar-papers"
WHERE contains(s2_topics, "CRISPR")
SORT citation_count DESC
```

---

### Dataview: Open Access Papers (Free PDFs)

```dataview
TABLE
  title AS "Paper",
  open_access_status AS "OA Status",
  open_access_pdf AS "PDF Link"
FROM "semantic-scholar-papers"
WHERE open_access_pdf != null
SORT year DESC
```

---

## Summary: Why Semantic Scholar is Essential

Semantic Scholar is the **only data source** that combines:

1. **AI-Powered Insights:** TLDR summaries, influential citations, recommendations
2. **Citation Context:** Why a paper was cited (background, methods, results)
3. **Quality Over Quantity:** Influential citations > total citations
4. **Free API:** No cost, high rate limits
5. **Comprehensive Coverage:** 200M papers, all disciplines
6. **Open Access:** Direct PDF links (when available)

**Semantic Scholar vs Others:**

| Feature | Semantic Scholar | Google Scholar | PubMed | Scopus |
|---------|------------------|----------------|--------|---------|
| **Influential Citations** | ✅ | ❌ | ❌ | ❌ |
| **TLDR Summaries** | ✅ | ❌ | ❌ | ❌ |
| **Paper Recommendations** | ✅ | ⚠️ Basic | ❌ | ❌ |
| **Free API** | ✅ | ❌ | ✅ | ❌ ($$$) |
| **Citation Intent** | ✅ | ❌ | ❌ | ❌ |

**The Golden Rule:**
> "Not all citations are equal. Semantic Scholar tells you which papers are foundational (influential) vs merely well-known (total citations). Target the innovators first."

---

## Next Steps

1. **Get API key** (free, sign up at semanticscholar.org)
2. **Install Python library:** `pip install semanticscholar`
3. **Build importer:** TypeScript class to fetch papers + store in vault
4. **Link to existing data:**
   - Papers → Authors (Semantic Scholar author IDs)
   - Papers → ORCID (via author name matching)
   - Papers → NIH grants (via PubMed ID)
5. **Create dashboards:**
   - Influential papers by topic
   - Citation network graphs
   - Topic trend analysis
6. **Automate alerts:**
   - New papers in your product category
   - Papers citing your customers' research
   - High-impact papers (influential ratio > 15%)

---

*Document Version: 1.0*
*Last Updated: 2025-01-15*
*Data Source: Semantic Scholar API + Research*
*Next Review: 2025-04-15*
