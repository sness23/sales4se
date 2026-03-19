# Lens.org - Bridging Patents and Scholarship

**Data Source #19: The Definitive Patent-Publication Integration Platform**

---

## Executive Summary

**What is Lens.org?**

The Lens is a free, open scholarly search platform operated by Cambia, a non-profit organization, that uniquely integrates **200M+ scholarly works** with **136M+ patents** from 95+ jurisdictions. Unlike traditional academic databases (Scopus, Web of Science) or patent databases (Google Patents, Espacenet), Lens provides seamless **bidirectional linking** between research publications and patents, enabling discovery of how academic science influences commercial innovation.

**Why it matters for CRM:**

- **Technology Transfer Tracking**: Identify which universities' research is being cited in patents (commercialization pipeline)
- **Corporate R&D Intelligence**: See which companies are building on specific academic research areas
- **Competitive Analysis**: Map competitors' patent portfolios back to foundational science
- **Partnership Discovery**: Find organizations citing similar research (potential collaborators)
- **Prior Art Search**: Comprehensive citation analysis spanning both scholarly and patent literature
- **Innovation Metrics**: Quantify research impact beyond traditional citations (patent influence)

**Key differentiators:**

1. **PatCite" Technology**: Mining 136M patents for scholarly citations (unique to Lens)
2. **Free API Access**: 5,000 requests/month, 5M records/month (no cost barrier)
3. **Open Data Philosophy**: Privacy-focused, no tracking, open to all
4. **Dual Literature Search**: Query across both scholarly and patent corpora simultaneously
5. **Institutional Analytics**: Affiliation filtering unavailable in Google Scholar
6. **Elasticsearch Query DSL**: Powerful query capabilities for complex searches

---

## 1. Database Coverage & Scale

### Scholarly Works: 200M+ Records

**Data Sources:**
- **Microsoft Academic Graph**: ~220M papers (before MAG shutdown)
- **PubMed/PMC**: Biomedical literature
- **Crossref**: 140M+ DOI-registered works
- **CORE**: Open access aggregator
- **BASE**: Bielefeld Academic Search Engine

**Content Types:**
- Journal articles (peer-reviewed)
- Preprints (arXiv, bioRxiv, SSRN, etc.)
- Conference papers
- Books and book chapters
- Theses and dissertations
- Reports and working papers

**Citation Graph:**
- Full citation network for 200M works
- Referenced-by relationships
- Patent citation links
- Open citation data (first major platform to provide this free)

### Patent Literature: 136M+ Records

**Jurisdictions Covered:**
- 95+ patent offices worldwide
- 58M+ patent families (unique inventions)
- Full-text patent documents
- Patent bibliographic data
- Patent legal status information

**Major Patent Offices:**
- USPTO (United States)
- EPO (European Patent Office)
- JPO (Japan Patent Office)
- KIPO (Korean Intellectual Property Office)
- CNIPA (China National Intellectual Property Administration)
- WIPO (PCT applications)

**Patent Citation Data:**
- Forward citations (citing patents)
- Backward citations (cited patents)
- Non-patent literature (NPL) citations
- **Scholarly works cited in patents** (PatCite")

### PatCite": Scholarly-Patent Linkage

**Mining Scale:**
- Extracted citations from 136M patents
- Identified scholarly references in patent examination documents
- Mapped author affiliations to patent assignees
- Created bidirectional query capabilities

**Data Points:**
- Which articles are cited in which patents
- Which institutions' research influences which companies' IP
- Technology sectors influenced by specific research areas
- Geographic flow of knowledge (research country ’ patent country)

---

## 2. API Access & Authentication

### API Types

**1. Scholarly API (Schema v1.6.7)**
- Endpoint: `https://api.lens.org/scholarly/search`
- Format: REST API with JSON responses
- Query Language: Modified Elasticsearch Query DSL
- Versioning: v2.16.2 (current)

**2. Patent API (Schema v1.6.3)**
- Endpoint: `https://api.lens.org/patent/search`
- Format: REST API with JSON responses
- Query Language: Modified Elasticsearch Query DSL
- Versioning: v2.16.2 (current)

### Access Tiers

| Tier | Cost | Requests/Month | Records/Month | Rate Limit | Use Cases |
|------|------|----------------|---------------|------------|-----------|
| **Trial** | Free | 5,000 | 5M | 10 req/min | 14-day evaluation |
| **Institutional** | Via library | 5,000 | 5M | 10 req/min | Academic research |
| **Custom** | $1K-$5K/yr | Negotiable | Negotiable | Custom | Commercial use |

**Free Tier Limits:**
- 5,000 API requests per month
- 5 million records per month
- 10 requests per minute
- 1,000 records per request (max)
- 14-day trial period

**Rate Limit Headers:**
```http
X-Rate-Limit-Remaining-Request-per-Minute: 8
X-Rate-Limit-Remaining-Request-per-Month: 4750
X-Rate-Limit-Remaining-Record-per-Month: 4998500
```

### Authentication

**API Token Generation:**
1. Create free Lens account at lens.org
2. Navigate to "Our Apps" ’ "API & Data"
3. Request trial or institutional access
4. Manual review (typically 1-2 business days)
5. Generate token from user profile

**Request Headers:**
```http
Authorization: Bearer YOUR_API_TOKEN
Content-Type: application/json
```

**Example cURL:**
```bash
curl -X POST https://api.lens.org/scholarly/search \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "query": {
      "match": {"title": "CRISPR"}
    },
    "size": 10
  }'
```

---

## 3. Query Capabilities

### Elasticsearch Query DSL

Lens uses a **modified Elasticsearch Query DSL**, providing powerful search operations:

**Query Types:**

1. **Term Query** (exact match):
```json
{
  "query": {
    "term": {"lens_id": "123-456-789"}
  }
}
```

2. **Terms Query** (multiple exact matches):
```json
{
  "query": {
    "terms": {"doi": ["10.1038/nature12345", "10.1126/science.abc123"]}
  }
}
```

3. **Match Query** (full-text search):
```json
{
  "query": {
    "match": {"abstract": "machine learning"}
  }
}
```

4. **Match Phrase Query** (exact phrase):
```json
{
  "query": {
    "match_phrase": {"title": "quantum computing"}
  }
}
```

5. **Range Query** (dates, years, counts):
```json
{
  "query": {
    "range": {
      "year_published": {"gte": 2020, "lte": 2024}
    }
  }
}
```

6. **Boolean Query** (complex logic):
```json
{
  "query": {
    "bool": {
      "must": [
        {"match": {"title": "CRISPR"}},
        {"range": {"year_published": {"gte": 2020}}}
      ],
      "should": [
        {"match": {"author.display_name": "Jennifer Doudna"}}
      ],
      "must_not": [
        {"term": {"is_retracted": true}}
      ]
    }
  }
}
```

7. **Query String** (compact syntax):
```json
{
  "query": {
    "query_string": {
      "query": "title:CRISPR AND year_published:[2020 TO 2024]"
    }
  }
}
```

### Advanced Query Features

**Stemming:**
- Enabled by default
- Reduces words to root forms (e.g., "running" ’ "run")
- Disable with `"stemming": false`

**Regex Support:**
```json
{
  "query": {
    "regexp": {
      "author.display_name": "Doudna.*"
    }
  }
}
```

**Minimum Score Filtering:**
```json
{
  "query": {"match": {"abstract": "gene editing"}},
  "min_score": 10.0
}
```

**Field Projection (include/exclude):**
```json
{
  "query": {"match_all": {}},
  "include": ["lens_id", "title", "authors"],
  "exclude": ["references", "full_text"]
}
```

**Sorting:**
```json
{
  "query": {"match_all": {}},
  "sort": [
    {"year_published": "desc"},
    {"referenced_by_count": "desc"}
  ]
}
```

---

## 4. Scholarly API Fields

### Core Metadata

| Field | Type | Example | Description |
|-------|------|---------|-------------|
| `lens_id` | String | "123-456-789" | Unique Lens identifier |
| `title` | String | "CRISPR gene editing..." | Publication title |
| `abstract` | String | "We present..." | Abstract text |
| `full_text` | String | "Introduction..." | Full-text content (when available) |
| `date_published` | Date | "2024-03-15" | Publication date |
| `year_published` | Integer | 2024 | Publication year |
| `publication_type` | String | "journal article" | Document type |

### Authors & Affiliations

| Field | Type | Description |
|-------|------|-------------|
| `author.display_name` | String | Full author name |
| `author.first_name` | String | Given name |
| `author.last_name` | String | Family name |
| `author.orcid` | String | ORCID identifier |
| `author.magid` | String | Microsoft Academic Graph ID |
| `author_count` | Integer | Total number of authors |
| `affiliation.name` | String | Institution name (normalized) |
| `affiliation.name_original` | String | Institution name (as published) |
| `affiliation.ror_id` | String | ROR (Research Organization Registry) ID |
| `affiliation.address.country` | String | Institution country |
| `affiliation.address.city` | String | Institution city |

**Key Advantage:**
Lens provides **affiliation filtering**, unavailable in Google Scholar, enabling institution-level research analysis.

### Citations & Impact

| Field | Type | Description |
|-------|------|-------------|
| `referenced_by_count` | Integer | Citation count (scholarly) |
| `reference_count` | Integer | Number of references cited |
| `reference.lens_id` | Array | Lens IDs of cited works |
| `scholarly_citations` | Array | Works citing this publication |
| `patent_citations` | Array | Patents citing this publication |

**Patent Citation Fields:**
```json
{
  "patent_citations": [
    {
      "lens_id": "US-9876543-A",
      "publication_number": "US9876543A",
      "title": "Gene editing method...",
      "assignee": "Broad Institute"
    }
  ]
}
```

### External Identifiers

| Field | Type | Description |
|-------|------|-------------|
| `doi` | String | Digital Object Identifier |
| `pmid` | String | PubMed ID |
| `pmcid` | String | PubMed Central ID |
| `magid` | String | Microsoft Academic Graph ID |
| `coreid` | String | CORE repository ID |
| `openalex` | String | OpenAlex ID |

### Source/Publication Venue

| Field | Type | Description |
|-------|------|-------------|
| `source.title` | String | Journal/conference name |
| `source.publisher` | String | Publisher name |
| `source.country` | String | Publisher country |
| `source.issn` | Array | ISSN(s) |
| `source.asjc_code` | Array | All Science Journal Classification |

### Subject Classification

| Field | Type | Description |
|-------|------|-------------|
| `field_of_study` | Array | MAG field of study hierarchy |
| `asjc_subject` | Array | ASJC subject codes |
| `keywords` | Array | Author-provided keywords |
| `mesh_terms` | Array | MeSH terms (biomedical) |
| `chemical` | Array | Chemical compounds mentioned |

### Funding Information

| Field | Type | Description |
|-------|------|-------------|
| `funding.country` | String | Funder country |
| `funding.funding_id` | String | Grant number |
| `funding.organisation` | String | Funding agency name |

### Boolean Filters

| Filter | Description |
|--------|-------------|
| `is_referenced_by_scholarly` | Has scholarly citations |
| `has_patent_citations` | Cited in at least one patent |
| `has_affiliation` | Has author affiliation data |
| `has_orcid` | Has at least one ORCID |
| `has_mesh_term` | Has MeSH subject terms |
| `has_chemical` | Has chemical entity data |
| `has_keyword` | Has author keywords |
| `has_clinical_trial` | Linked to clinical trial |
| `has_field_of_study` | Has MAG field classification |
| `has_abstract` | Has abstract text |
| `has_full_text` | Has full-text content |
| `has_funding` | Has funding information |
| `is_open_access` | Open access status |
| `in_analytics_set` | In Lens analytics collection |
| `is_retracted` | Retraction flag |

---

## 5. Patent API Fields

### Core Patent Metadata

| Field | Type | Description |
|-------|------|-------------|
| `lens_id` | String | Unique Lens patent ID |
| `publication_number` | String | Patent publication number |
| `publication_date` | Date | Publication date |
| `title` | String | Patent title |
| `abstract` | String | Patent abstract |
| `claims` | String | Patent claims text |
| `description` | String | Patent description |

### Applicants & Inventors

| Field | Type | Description |
|-------|------|-------------|
| `applicant.name` | String | Applicant/assignee name |
| `applicant.residence` | String | Applicant country |
| `inventor.name` | String | Inventor name |
| `inventor.residence` | String | Inventor country |

### Classifications

| Field | Type | Description |
|-------|------|-------------|
| `ipc_classifications` | Array | International Patent Classification |
| `cpc_classifications` | Array | Cooperative Patent Classification |
| `uspc_classifications` | Array | US Patent Classification |

### Citations

| Field | Type | Description |
|-------|------|-------------|
| `cited_by.lens_id` | Array | Patents citing this patent |
| `cited_by_count` | Integer | Forward citation count |
| `references_cited.lens_id` | Array | Patents cited by this patent |
| `npl_citations` | Array | Non-patent literature cited |
| `scholarly_citations` | Array | **Scholarly works cited** |

**Scholarly Citation Fields:**
```json
{
  "scholarly_citations": [
    {
      "lens_id": "123-456-789",
      "doi": "10.1038/nature12345",
      "title": "CRISPR mechanism...",
      "authors": ["Doudna, J.", "Charpentier, E."]
    }
  ]
}
```

### Legal & Family Data

| Field | Type | Description |
|-------|------|-------------|
| `legal_status` | String | Patent legal status |
| `family_id` | String | Patent family identifier |
| `simple_family_size` | Integer | Number of family members |
| `extended_family_size` | Integer | Extended family size |
| `priority_date` | Date | Earliest priority date |
| `filing_date` | Date | Filing date |

---

## 6. Pagination Strategies

### Offset-Based Pagination

**Use case:** Small result sets (d10,000 records)

**Parameters:**
- `from`: Starting offset (default: 0)
- `size`: Number of results per page (default: 20, max: 1000)

**Example:**
```json
{
  "query": {"match": {"title": "machine learning"}},
  "from": 100,
  "size": 50
}
```

**Page 1:**
```json
{"from": 0, "size": 50}
```

**Page 2:**
```json
{"from": 50, "size": 50}
```

**Limitations:**
- Maximum 10,000 results accessible via offset
- Performance degrades for deep pagination
- Not suitable for exporting large datasets

### Scroll-Based Pagination (Cursor)

**Use case:** Large result sets (>10,000 records)

**Initial Request:**
```json
{
  "query": {"match_all": {}},
  "size": 1000,
  "scroll": "1m"
}
```

**Parameters:**
- `scroll`: Context lifetime (e.g., "1m" = 1 minute)
- `size`: Results per page (max: 1000)

**Response:**
```json
{
  "scroll_id": "DXF1ZXJ5QW5kRmV0Y2gBAA...",
  "total": 150000,
  "data": [...]
}
```

**Subsequent Requests:**
```json
{
  "scroll_id": "DXF1ZXJ5QW5kRmV0Y2gBAA...",
  "scroll": "1m"
}
```

**End Condition:**
- HTTP 204 (No Content) when no more results
- HTTP 400 if `scroll_id` expires

**Best Practices:**
- Keep scroll context short (d1 minute)
- Fetch results continuously
- Handle 204 response gracefully

---

## 7. PatCite": Scholarly-Patent Linking

### What is PatCite?

PatCite is Lens's proprietary technology that **mines 136M patents for citations to scholarly works**, creating bidirectional links between academic research and commercial innovation.

**Key Capabilities:**

1. **Article ’ Patents**: Find which patents cite a specific research article
2. **Patent ’ Articles**: Find which scholarly works are cited in a patent
3. **Institution ’ Patents**: See which companies cite a university's research
4. **Topic ’ Patents**: Map research areas to technology sectors

### Use Cases

#### 1. Technology Transfer Analytics

**Question:** "Which companies are citing our university's research?"

**Query:**
```json
{
  "query": {
    "bool": {
      "must": [
        {"match": {"author.affiliation.name": "Stanford University"}},
        {"term": {"has_patent_citations": true}}
      ]
    }
  },
  "sort": [{"patent_citations_count": "desc"}]
}
```

**Insight:**
- Identify corporate partners for licensing
- Quantify commercialization impact
- Discover unexpected applications

#### 2. Competitive Intelligence

**Question:** "Which foundational science is Company X building on?"

**Workflow:**
1. Search patents by assignee (Company X)
2. Extract scholarly citations from patents
3. Analyze author affiliations and research areas
4. Map competitor's R&D dependencies

**Query (Patent API):**
```json
{
  "query": {
    "match": {"applicant.name": "Company X"}
  },
  "include": ["lens_id", "title", "scholarly_citations"]
}
```

#### 3. Prior Art Discovery

**Question:** "What research exists on [technology]?"

**Advantage:**
- Search **both** scholarly and patent literature in one query
- Find research that may predate patent applications
- Comprehensive prior art coverage

**Combined Search:**
```json
{
  "query": {
    "bool": {
      "should": [
        {"match": {"title": "gene editing CRISPR"}},
        {"match": {"abstract": "gene editing CRISPR"}}
      ]
    }
  }
}
```

Then separately query Patent API with same terms.

#### 4. Research Impact Beyond Citations

**Question:** "Is our research influencing industry?"

**Metric:**
- **Scholarly citations**: Academic impact
- **Patent citations**: Commercial impact

**Query:**
```json
{
  "query": {
    "terms": {"author.orcid": ["0000-0001-2345-6789"]}
  },
  "include": [
    "lens_id",
    "title",
    "referenced_by_count",
    "patent_citations"
  ]
}
```

**Scoring:**
```
Impact Score = (0.5 × Scholarly Citations) + (1.5 × Patent Citations)
```
(Weight patent citations higher for commercialization metrics)

---

## 8. Python Implementation

### Installation

```bash
pip install requests python-dotenv
```

### Environment Setup

`.env`:
```env
LENS_API_TOKEN=your_token_here
```

### Scholarly API Client

```python
import os
import requests
from typing import Dict, List, Optional
from dotenv import load_dotenv

load_dotenv()

class LensScholarlyClient:
    """
    Client for Lens.org Scholarly API.

    Provides access to 200M+ scholarly works with patent citation links.
    """

    BASE_URL = "https://api.lens.org/scholarly"

    def __init__(self, api_token: Optional[str] = None):
        self.api_token = api_token or os.getenv("LENS_API_TOKEN")
        if not self.api_token:
            raise ValueError("API token required (env: LENS_API_TOKEN)")

        self.session = requests.Session()
        self.session.headers.update({
            "Authorization": f"Bearer {self.api_token}",
            "Content-Type": "application/json"
        })

    def search(
        self,
        query: Dict,
        size: int = 100,
        from_offset: int = 0,
        include: Optional[List[str]] = None,
        exclude: Optional[List[str]] = None,
        sort: Optional[List[Dict]] = None
    ) -> Dict:
        """
        Execute scholarly works search.

        Args:
            query: Elasticsearch Query DSL dict
            size: Results per page (max 1000)
            from_offset: Starting offset
            include: Fields to include
            exclude: Fields to exclude
            sort: Sort specifications

        Returns:
            API response with results
        """
        url = f"{self.BASE_URL}/search"

        payload = {"query": query, "size": size, "from": from_offset}
        if include:
            payload["include"] = include
        if exclude:
            payload["exclude"] = exclude
        if sort:
            payload["sort"] = sort

        response = self.session.post(url, json=payload)
        response.raise_for_status()

        # Check rate limits
        rate_info = {
            "requests_remaining": response.headers.get(
                "X-Rate-Limit-Remaining-Request-per-Minute"
            ),
            "monthly_requests_remaining": response.headers.get(
                "X-Rate-Limit-Remaining-Request-per-Month"
            ),
            "monthly_records_remaining": response.headers.get(
                "X-Rate-Limit-Remaining-Record-per-Month"
            )
        }

        result = response.json()
        result["_rate_limits"] = rate_info
        return result

    def search_scroll(
        self,
        query: Dict,
        size: int = 1000,
        scroll: str = "1m",
        scroll_id: Optional[str] = None
    ) -> Dict:
        """
        Execute scroll-based search for large result sets.

        Args:
            query: Elasticsearch Query DSL dict (initial request)
            size: Results per page (max 1000)
            scroll: Scroll context lifetime (e.g., "1m")
            scroll_id: Scroll ID from previous response

        Returns:
            API response with scroll_id and results
        """
        url = f"{self.BASE_URL}/search"

        if scroll_id:
            # Continue scrolling
            payload = {"scroll_id": scroll_id, "scroll": scroll}
        else:
            # Initial scroll request
            payload = {"query": query, "size": size, "scroll": scroll}

        response = self.session.post(url, json=payload)

        if response.status_code == 204:
            # No more results
            return {"total": 0, "data": [], "scroll_id": None}

        response.raise_for_status()
        return response.json()

    def find_by_doi(self, doi: str) -> Optional[Dict]:
        """Find scholarly work by DOI."""
        query = {"term": {"doi": doi}}
        result = self.search(query, size=1)

        if result.get("total", 0) > 0:
            return result["data"][0]
        return None

    def find_by_title(self, title: str, exact: bool = False) -> List[Dict]:
        """
        Find scholarly works by title.

        Args:
            title: Title text to search
            exact: Use match_phrase (True) or match (False)

        Returns:
            List of matching works
        """
        if exact:
            query = {"match_phrase": {"title": title}}
        else:
            query = {"match": {"title": title}}

        result = self.search(query, size=20)
        return result.get("data", [])

    def find_by_author(
        self,
        author_name: Optional[str] = None,
        orcid: Optional[str] = None,
        year_from: Optional[int] = None,
        year_to: Optional[int] = None
    ) -> List[Dict]:
        """
        Find works by author.

        Args:
            author_name: Author display name
            orcid: Author ORCID
            year_from: Earliest publication year
            year_to: Latest publication year

        Returns:
            List of matching works
        """
        must_clauses = []

        if author_name:
            must_clauses.append({"match": {"author.display_name": author_name}})

        if orcid:
            must_clauses.append({"term": {"author.orcid": orcid}})

        if year_from or year_to:
            range_filter = {}
            if year_from:
                range_filter["gte"] = year_from
            if year_to:
                range_filter["lte"] = year_to
            must_clauses.append({"range": {"year_published": range_filter}})

        query = {"bool": {"must": must_clauses}}
        result = self.search(query, size=100)
        return result.get("data", [])

    def find_by_institution(
        self,
        institution_name: str,
        year_from: Optional[int] = None
    ) -> List[Dict]:
        """
        Find works by institution affiliation.

        Args:
            institution_name: Institution name (partial match)
            year_from: Earliest publication year

        Returns:
            List of matching works
        """
        must_clauses = [
            {"match": {"author.affiliation.name": institution_name}}
        ]

        if year_from:
            must_clauses.append({
                "range": {"year_published": {"gte": year_from}}
            })

        query = {"bool": {"must": must_clauses}}

        result = self.search(
            query,
            size=100,
            sort=[{"year_published": "desc"}]
        )
        return result.get("data", [])

    def find_with_patent_citations(
        self,
        topic: Optional[str] = None,
        institution: Optional[str] = None,
        min_patent_citations: int = 1
    ) -> List[Dict]:
        """
        Find scholarly works cited in patents.

        Args:
            topic: Topic keyword(s)
            institution: Institution name
            min_patent_citations: Minimum patent citations

        Returns:
            List of works with patent citations
        """
        must_clauses = [{"term": {"has_patent_citations": True}}]

        if topic:
            must_clauses.append({"match": {"abstract": topic}})

        if institution:
            must_clauses.append({
                "match": {"author.affiliation.name": institution}
            })

        query = {"bool": {"must": must_clauses}}

        result = self.search(
            query,
            size=100,
            include=[
                "lens_id",
                "title",
                "authors",
                "year_published",
                "patent_citations"
            ],
            sort=[{"referenced_by_count": "desc"}]
        )

        # Filter by min patent citations (post-processing)
        works = result.get("data", [])
        filtered = [
            w for w in works
            if len(w.get("patent_citations", [])) >= min_patent_citations
        ]
        return filtered

    def export_all(
        self,
        query: Dict,
        max_records: int = 10000
    ) -> List[Dict]:
        """
        Export all results using scroll pagination.

        Args:
            query: Elasticsearch Query DSL dict
            max_records: Maximum records to fetch

        Returns:
            List of all matching records
        """
        all_results = []
        scroll_id = None

        while len(all_results) < max_records:
            result = self.search_scroll(
                query=query,
                scroll_id=scroll_id,
                size=1000,
                scroll="1m"
            )

            data = result.get("data", [])
            if not data:
                break

            all_results.extend(data)
            scroll_id = result.get("scroll_id")

            if not scroll_id:
                break

        return all_results[:max_records]


# === Example Usage ===

if __name__ == "__main__":
    client = LensScholarlyClient()

    # Example 1: Find CRISPR papers with patent citations
    print("=== CRISPR Papers Cited in Patents ===")
    crispr_papers = client.find_with_patent_citations(
        topic="CRISPR gene editing",
        min_patent_citations=5
    )

    for paper in crispr_papers[:5]:
        print(f"\nTitle: {paper.get('title')}")
        print(f"Year: {paper.get('year_published')}")
        print(f"Patent Citations: {len(paper.get('patent_citations', []))}")
        print(f"Lens ID: {paper.get('lens_id')}")

    # Example 2: Stanford's commercialized research
    print("\n\n=== Stanford Research in Patents ===")
    stanford_works = client.find_with_patent_citations(
        institution="Stanford University",
        min_patent_citations=1
    )

    print(f"Found {len(stanford_works)} Stanford papers cited in patents")

    # Example 3: Scroll through large dataset
    print("\n\n=== Export All COVID-19 Research ===")
    covid_query = {
        "bool": {
            "must": [
                {"match": {"abstract": "COVID-19"}},
                {"range": {"year_published": {"gte": 2020}}}
            ]
        }
    }

    covid_papers = client.export_all(covid_query, max_records=5000)
    print(f"Exported {len(covid_papers)} COVID-19 papers")
```

### Patent API Client

```python
class LensPatentClient:
    """
    Client for Lens.org Patent API.

    Provides access to 136M+ patents with scholarly citation links.
    """

    BASE_URL = "https://api.lens.org/patent"

    def __init__(self, api_token: Optional[str] = None):
        self.api_token = api_token or os.getenv("LENS_API_TOKEN")
        if not self.api_token:
            raise ValueError("API token required")

        self.session = requests.Session()
        self.session.headers.update({
            "Authorization": f"Bearer {self.api_token}",
            "Content-Type": "application/json"
        })

    def search(
        self,
        query: Dict,
        size: int = 100,
        from_offset: int = 0,
        include: Optional[List[str]] = None
    ) -> Dict:
        """Execute patent search."""
        url = f"{self.BASE_URL}/search"

        payload = {"query": query, "size": size, "from": from_offset}
        if include:
            payload["include"] = include

        response = self.session.post(url, json=payload)
        response.raise_for_status()
        return response.json()

    def find_by_assignee(
        self,
        assignee_name: str,
        year_from: Optional[int] = None
    ) -> List[Dict]:
        """
        Find patents by assignee/applicant.

        Args:
            assignee_name: Company/organization name
            year_from: Earliest publication year

        Returns:
            List of patents
        """
        must_clauses = [
            {"match": {"applicant.name": assignee_name}}
        ]

        if year_from:
            must_clauses.append({
                "range": {"publication_date": {"gte": f"{year_from}-01-01"}}
            })

        query = {"bool": {"must": must_clauses}}

        result = self.search(
            query,
            size=100,
            include=[
                "lens_id",
                "publication_number",
                "title",
                "applicant",
                "publication_date",
                "scholarly_citations"
            ]
        )
        return result.get("data", [])

    def find_citing_research(
        self,
        assignee_name: str,
        research_topic: Optional[str] = None
    ) -> List[Dict]:
        """
        Find which scholarly works a company's patents cite.

        Args:
            assignee_name: Company name
            research_topic: Filter scholarly citations by topic

        Returns:
            List of scholarly works cited by company's patents
        """
        patents = self.find_by_assignee(assignee_name)

        cited_works = []
        for patent in patents:
            scholarly_cites = patent.get("scholarly_citations", [])
            cited_works.extend(scholarly_cites)

        # Filter by topic if provided
        if research_topic:
            cited_works = [
                work for work in cited_works
                if research_topic.lower() in work.get("title", "").lower()
            ]

        return cited_works


# === Example: Competitive Intelligence ===

if __name__ == "__main__":
    scholarly_client = LensScholarlyClient()
    patent_client = LensPatentClient()

    # Find which research Google's patents cite
    print("=== Google Patent Research Dependencies ===")
    google_patents = patent_client.find_by_assignee(
        "Google LLC",
        year_from=2020
    )

    print(f"Found {len(google_patents)} recent Google patents")

    # Extract cited research
    cited_research = []
    for patent in google_patents[:10]:
        citations = patent.get("scholarly_citations", [])
        cited_research.extend(citations)

    # Analyze institutions
    institutions = {}
    for work in cited_research:
        authors = work.get("authors", [])
        for author in authors:
            affiliations = author.get("affiliation", [])
            for aff in affiliations:
                inst_name = aff.get("name", "Unknown")
                institutions[inst_name] = institutions.get(inst_name, 0) + 1

    # Top institutions
    print("\n=== Top Institutions Google Cites ===")
    sorted_insts = sorted(
        institutions.items(),
        key=lambda x: x[1],
        reverse=True
    )

    for inst, count in sorted_insts[:10]:
        print(f"{inst}: {count} citations")
```

---

## 9. TypeScript Implementation

### Installation

```bash
npm install axios dotenv
npm install --save-dev @types/node
```

### Environment Setup

`.env`:
```env
LENS_API_TOKEN=your_token_here
```

### Scholarly API Client

```typescript
import axios, { AxiosInstance, AxiosResponse } from 'axios';
import * as dotenv from 'dotenv';

dotenv.config();

interface LensQuery {
  query: any;
  size?: number;
  from?: number;
  include?: string[];
  exclude?: string[];
  sort?: Array<{ [field: string]: 'asc' | 'desc' }>;
  scroll?: string;
  scroll_id?: string;
}

interface LensScholarlyWork {
  lens_id: string;
  title: string;
  abstract?: string;
  year_published?: number;
  date_published?: string;
  authors?: Array<{
    display_name: string;
    orcid?: string;
    affiliation?: Array<{
      name: string;
      ror_id?: string;
      address?: {
        country?: string;
        city?: string;
      };
    }>;
  }>;
  doi?: string;
  pmid?: string;
  referenced_by_count?: number;
  patent_citations?: Array<{
    lens_id: string;
    publication_number: string;
    title: string;
    assignee?: string;
  }>;
}

interface LensSearchResponse {
  total: number;
  data: LensScholarlyWork[];
  scroll_id?: string;
  _rate_limits?: {
    requests_remaining?: string;
    monthly_requests_remaining?: string;
    monthly_records_remaining?: string;
  };
}

class LensScholarlyClient {
  private baseURL = 'https://api.lens.org/scholarly';
  private client: AxiosInstance;

  constructor(apiToken?: string) {
    const token = apiToken || process.env.LENS_API_TOKEN;
    if (!token) {
      throw new Error('LENS_API_TOKEN required in environment');
    }

    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async search(params: LensQuery): Promise<LensSearchResponse> {
    try {
      const response: AxiosResponse<LensSearchResponse> = await this.client.post(
        '/search',
        params
      );

      // Extract rate limit headers
      const rateLimits = {
        requests_remaining: response.headers['x-rate-limit-remaining-request-per-minute'],
        monthly_requests_remaining: response.headers['x-rate-limit-remaining-request-per-month'],
        monthly_records_remaining: response.headers['x-rate-limit-remaining-record-per-month'],
      };

      return {
        ...response.data,
        _rate_limits: rateLimits,
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`Lens API error: ${error.response?.data || error.message}`);
      }
      throw error;
    }
  }

  async searchScroll(params: LensQuery): Promise<LensSearchResponse> {
    try {
      const response = await this.client.post('/search', params);

      if (response.status === 204) {
        // No more results
        return { total: 0, data: [], scroll_id: undefined };
      }

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 400) {
        throw new Error('Scroll ID expired or invalid');
      }
      throw error;
    }
  }

  async findByDOI(doi: string): Promise<LensScholarlyWork | null> {
    const result = await this.search({
      query: { term: { doi } },
      size: 1,
    });

    return result.total > 0 ? result.data[0] : null;
  }

  async findByTitle(title: string, exact = false): Promise<LensScholarlyWork[]> {
    const query = exact
      ? { match_phrase: { title } }
      : { match: { title } };

    const result = await this.search({
      query,
      size: 20,
    });

    return result.data;
  }

  async findByInstitution(
    institutionName: string,
    yearFrom?: number
  ): Promise<LensScholarlyWork[]> {
    const mustClauses: any[] = [
      { match: { 'author.affiliation.name': institutionName } },
    ];

    if (yearFrom) {
      mustClauses.push({
        range: { year_published: { gte: yearFrom } },
      });
    }

    const result = await this.search({
      query: { bool: { must: mustClauses } },
      size: 100,
      sort: [{ year_published: 'desc' }],
    });

    return result.data;
  }

  async findWithPatentCitations(options: {
    topic?: string;
    institution?: string;
    minPatentCitations?: number;
  }): Promise<LensScholarlyWork[]> {
    const mustClauses: any[] = [{ term: { has_patent_citations: true } }];

    if (options.topic) {
      mustClauses.push({ match: { abstract: options.topic } });
    }

    if (options.institution) {
      mustClauses.push({
        match: { 'author.affiliation.name': options.institution },
      });
    }

    const result = await this.search({
      query: { bool: { must: mustClauses } },
      size: 100,
      include: ['lens_id', 'title', 'authors', 'year_published', 'patent_citations'],
      sort: [{ referenced_by_count: 'desc' }],
    });

    // Filter by min patent citations
    const minCitations = options.minPatentCitations || 1;
    return result.data.filter(
      (work) => (work.patent_citations?.length || 0) >= minCitations
    );
  }

  async exportAll(query: any, maxRecords = 10000): Promise<LensScholarlyWork[]> {
    const allResults: LensScholarlyWork[] = [];
    let scrollId: string | undefined;

    while (allResults.length < maxRecords) {
      const params: LensQuery = scrollId
        ? { query: {}, scroll_id: scrollId, scroll: '1m' }
        : { query, size: 1000, scroll: '1m' };

      const result = await this.searchScroll(params);

      if (result.data.length === 0) break;

      allResults.push(...result.data);
      scrollId = result.scroll_id;

      if (!scrollId) break;
    }

    return allResults.slice(0, maxRecords);
  }
}

// === Example Usage ===

async function main() {
  const client = new LensScholarlyClient();

  // Example 1: Find AI research with patent impact
  console.log('=== AI Research Cited in Patents ===');
  const aiWorks = await client.findWithPatentCitations({
    topic: 'artificial intelligence machine learning',
    minPatentCitations: 10,
  });

  aiWorks.slice(0, 5).forEach((work) => {
    console.log(`\nTitle: ${work.title}`);
    console.log(`Year: ${work.year_published}`);
    console.log(`Patent Citations: ${work.patent_citations?.length || 0}`);
    console.log(`Lens ID: ${work.lens_id}`);
  });

  // Example 2: MIT's commercialized research
  console.log('\n\n=== MIT Research in Patents ===');
  const mitWorks = await client.findWithPatentCitations({
    institution: 'Massachusetts Institute of Technology',
    minPatentCitations: 5,
  });

  console.log(`Found ${mitWorks.length} MIT papers with 5+ patent citations`);

  // Example 3: Export COVID-19 dataset
  console.log('\n\n=== Export COVID-19 Research ===');
  const covidQuery = {
    bool: {
      must: [
        { match: { abstract: 'COVID-19' } },
        { range: { year_published: { gte: 2020 } } },
      ],
    },
  };

  const covidPapers = await client.exportAll(covidQuery, 5000);
  console.log(`Exported ${covidPapers.length} COVID-19 papers`);
}

main().catch(console.error);
```

---

## 10. Vault Storage Schema

### Entity ID Prefix

```
lsp_ = Lens Scholarly Publication
lsp_123-456-789

lpt_ = Lens Patent
lpt_US-9876543-A
```

### Directory Structure

```
vault/
  lens/
    publications/
      lsp_123-456-789.md         # Scholarly work
      lsp_987-654-321.md
    patents/
      lpt_US-9876543-A.md        # Patent
      lpt_EP-3456789-B1.md
    institutions/
      stanford-university.md      # Institution profile
      mit.md
    authors/
      orcid-0000-0001-2345-6789.md  # Author profile
    topics/
      crispr-gene-editing.md      # Topic cluster
      quantum-computing.md
```

### Scholarly Work Schema

```yaml
---
id: lsp_123-456-789
type: lens_publication
source: lens

# Core Metadata
title: "CRISPR-Cas9 Gene Editing in Human Embryos"
abstract: "We demonstrate..."
doi: "10.1038/nature12345"
pmid: "28765432"
lens_id: "123-456-789"

# Publication Details
date_published: "2024-03-15"
year_published: 2024
publication_type: "journal article"

# Source/Venue
journal: "Nature"
publisher: "Springer Nature"
issn: ["0028-0836", "1476-4687"]

# Authors
authors:
  - name: "Jennifer Doudna"
    orcid: "0000-0001-9161-2938"
    affiliation: "University of California, Berkeley"
    ror_id: "ror:01an7q238"
  - name: "Emmanuelle Charpentier"
    orcid: "0000-0002-6722-7661"
    affiliation: "Max Planck Institute"
    ror_id: "ror:01hhn8329"

# Impact Metrics
referenced_by_count: 1543
reference_count: 87
patent_citation_count: 234

# Patent Citations (PatCite)
patent_citations:
  - lens_id: "lpt_US-9876543-A"
    publication_number: "US9876543A"
    title: "Methods for gene editing"
    assignee: "Broad Institute"
    link: "[[lens/patents/lpt_US-9876543-A]]"
  - lens_id: "lpt_EP-3456789-B1"
    publication_number: "EP3456789B1"
    assignee: "CRISPR Therapeutics"
    link: "[[lens/patents/lpt_EP-3456789-B1]]"

# Classifications
field_of_study:
  - "Molecular biology"
  - "Genetics"
  - "Biotechnology"
asjc_subjects:
  - code: "1312"
    name: "Molecular Biology"
keywords:
  - "CRISPR"
  - "gene editing"
  - "Cas9"

# Funding
funding:
  - organization: "National Institutes of Health"
    funding_id: "R01GM123456"
    country: "United States"

# External Links
urls:
  lens: "https://lens.org/123-456-789"
  doi: "https://doi.org/10.1038/nature12345"
  pubmed: "https://pubmed.ncbi.nlm.nih.gov/28765432/"

# CRM Fields
crm_tags:
  - "high-patent-impact"
  - "commercialization-potential"
crm_score: 95
crm_notes: "Foundational CRISPR paper cited in 234 patents. Key licensing target."

# Links
related_authors:
  - "[[lens/authors/orcid-0000-0001-9161-2938|Jennifer Doudna]]"
  - "[[lens/authors/orcid-0000-0002-6722-7661|Emmanuelle Charpentier]]"
related_institutions:
  - "[[lens/institutions/uc-berkeley]]"
  - "[[lens/institutions/max-planck]]"
related_topics:
  - "[[lens/topics/crispr-gene-editing]]"

last_updated: "2024-10-31T14:22:00Z"
---

# CRISPR-Cas9 Gene Editing in Human Embryos

## Abstract

We demonstrate...

## Key Findings

- First application of CRISPR-Cas9 in human embryos
- High editing efficiency observed
- Implications for therapeutic applications

## Patent Impact Analysis

This work has been cited in **234 patents**, indicating significant commercial interest.

**Top citing organizations:**
1. Broad Institute (45 patents)
2. CRISPR Therapeutics (38 patents)
3. Editas Medicine (29 patents)

**Technology areas:**
- Therapeutic gene editing methods
- CRISPR delivery systems
- Clinical applications
```

### Patent Schema

```yaml
---
id: lpt_US-9876543-A
type: lens_patent
source: lens

# Core Metadata
title: "Methods and Compositions for Gene Editing"
abstract: "The present invention provides..."
publication_number: "US9876543A"
lens_id: "US-9876543-A"

# Publication Details
publication_date: "2018-06-12"
filing_date: "2016-03-15"
priority_date: "2015-03-15"
grant_date: "2018-06-12"

# Parties
applicants:
  - name: "Broad Institute Inc"
    country: "United States"
inventors:
  - name: "Feng Zhang"
    country: "United States"

# Classifications
ipc_classifications:
  - "C12N15/10"
  - "C12N9/22"
cpc_classifications:
  - "C12N15/102"
  - "C12N2015/115"

# Legal Status
legal_status: "granted"
family_id: "12345678"
simple_family_size: 8
extended_family_size: 15

# Citations
cited_by_count: 127
references_cited_count: 42

# Scholarly Citations (PatCite)
scholarly_citations:
  - lens_id: "lsp_123-456-789"
    doi: "10.1038/nature12345"
    title: "CRISPR-Cas9 Gene Editing..."
    authors: ["Doudna, J.", "Charpentier, E."]
    link: "[[lens/publications/lsp_123-456-789]]"
  - lens_id: "lsp_987-654-321"
    doi: "10.1126/science.abc123"
    title: "Structural basis of CRISPR..."
    link: "[[lens/publications/lsp_987-654-321]]"

# External Links
urls:
  lens: "https://lens.org/US-9876543-A"
  google_patents: "https://patents.google.com/patent/US9876543A"

# CRM Fields
crm_tags:
  - "crispr-patent"
  - "competitor-intel"
  - "licensing-opportunity"
crm_score: 88
crm_notes: "Broad Institute's foundational CRISPR patent. Monitor for licensing."

# Links
citing_publications:
  - "[[lens/publications/lsp_123-456-789|Doudna CRISPR Paper]]"
assignee_profile:
  - "[[lens/institutions/broad-institute]]"

last_updated: "2024-10-31T14:22:00Z"
---

# Methods and Compositions for Gene Editing

## Patent Summary

Broad Institute's foundational CRISPR patent covering gene editing methods...

## Cited Research

This patent cites **42 scholarly works**, including:

1. **Doudna & Charpentier (Nature 2012)** - Foundational CRISPR mechanism
2. **Zhang et al. (Science 2013)** - CRISPR in mammalian cells

## Commercial Significance

- Licensed to CRISPR Therapeutics
- Cited by 127 subsequent patents
- Active in patent family disputes
```

### Institution Profile

```yaml
---
id: inst_stanford-university
type: lens_institution
source: lens

# Core Metadata
name: "Stanford University"
name_original: "Stanford University"
ror_id: "ror:00f54p054"

# Location
country: "United States"
city: "Stanford"
state: "California"

# Lens Metrics
publication_count: 125487
patent_citation_count: 45678
avg_patent_citations_per_paper: 0.36

# Top Cited Research
top_cited_works:
  - id: "lsp_xyz-abc-123"
    title: "Deep learning for medical imaging"
    patent_citations: 156
    link: "[[lens/publications/lsp_xyz-abc-123]]"

# Top Citing Companies
top_citing_companies:
  - name: "Google LLC"
    patent_count: 234
  - name: "Apple Inc"
    patent_count: 187

# External Links
urls:
  lens: "https://lens.org/lens/search?q=affiliation:Stanford"
  ror: "https://ror.org/00f54p054"

# CRM Fields
crm_tags:
  - "tier-1-university"
  - "high-tech-transfer"
  - "partnership-target"
crm_score: 98
crm_notes: "Top commercialization output. Strong in AI, biotech."

last_updated: "2024-10-31T14:22:00Z"
---

# Stanford University - Research Impact Profile

## Patent Citation Analysis

Stanford's research has been cited in **45,678 patents**, ranking among the top universities globally for commercial impact.

## Technology Transfer Strengths

1. **Artificial Intelligence**: 8,900 patent citations
2. **Biotechnology**: 6,700 patent citations
3. **Medical Devices**: 5,400 patent citations

## Top Corporate Partners

Companies most frequently citing Stanford research:
- Google (234 patents)
- Apple (187 patents)
- Johnson & Johnson (156 patents)
```

---

## 11. Sales Intelligence Use Cases

### 1. University Partnership Targeting

**Objective:** Identify universities with high commercialization output.

**Query:**
```python
# Find universities with research cited in 100+ patents
institutions = {}

# Search for works with patent citations
result = client.search({
  "query": {"term": {"has_patent_citations": True}},
  "size": 1000
})

for work in result['data']:
    for author in work.get('authors', []):
        for aff in author.get('affiliation', []):
            inst_name = aff.get('name', 'Unknown')
            if inst_name not in institutions:
                institutions[inst_name] = {
                    'patent_citations': 0,
                    'papers': 0
                }

            institutions[inst_name]['papers'] += 1
            institutions[inst_name]['patent_citations'] += len(
                work.get('patent_citations', [])
            )

# Rank institutions
ranked = sorted(
    institutions.items(),
    key=lambda x: x[1]['patent_citations'],
    reverse=True
)

print("Top 10 Universities by Patent Impact:")
for inst, metrics in ranked[:10]:
    print(f"{inst}: {metrics['patent_citations']} patent citations")
```

**CRM Action:**
- Add institutions to "High-Value Partnership Targets"
- Tag with "tech-transfer-leader"
- Assign BD rep for outreach

### 2. Competitive R&D Tracking

**Objective:** Monitor competitors' research dependencies.

**Workflow:**
1. Query Patent API for competitor's patents
2. Extract scholarly citations
3. Analyze research areas and institutions
4. Identify competitive strengths/weaknesses

**Code:**
```python
patent_client = LensPatentClient()

# Get competitor patents
competitor_patents = patent_client.find_by_assignee(
    "Competitor Corp",
    year_from=2020
)

# Extract cited research
cited_works = []
for patent in competitor_patents:
    cited_works.extend(patent.get('scholarly_citations', []))

# Analyze research topics
topics = {}
for work in cited_works:
    for fos in work.get('field_of_study', []):
        topics[fos] = topics.get(fos, 0) + 1

print("Competitor's R&D Focus Areas:")
for topic, count in sorted(topics.items(), key=lambda x: x[1], reverse=True)[:10]:
    print(f"{topic}: {count} citations")
```

**CRM Action:**
- Update competitor profile with R&D insights
- Tag research areas as "competitive-threats"
- Alert sales team to competitive positioning

### 3. Prior Art & IP Due Diligence

**Objective:** Comprehensive prior art search for M&A.

**Workflow:**
1. Identify target company's patents
2. Find scholarly works cited in patents
3. Search for additional related research
4. Assess IP validity and breadth

**Query:**
```json
{
  "query": {
    "bool": {
      "should": [
        {"match": {"title": "quantum computing qubits"}},
        {"match": {"abstract": "quantum computing qubits"}}
      ]
    }
  },
  "sort": [{"year_published": "asc"}],
  "include": ["lens_id", "title", "year_published", "patent_citations"]
}
```

**CRM Action:**
- Attach prior art report to M&A opportunity
- Flag potential IP conflicts
- Provide R&D team with foundational literature

### 4. Researcher Recruitment

**Objective:** Identify top researchers in target areas.

**Query:**
```python
# Find prolific authors with high patent impact
authors = {}

result = client.find_with_patent_citations(
    topic="synthetic biology",
    min_patent_citations=5
)

for work in result:
    for author in work.get('authors', []):
        author_name = author.get('display_name')
        if not author_name:
            continue

        if author_name not in authors:
            authors[author_name] = {
                'papers': 0,
                'patent_citations': 0,
                'orcid': author.get('orcid')
            }

        authors[author_name]['papers'] += 1
        authors[author_name]['patent_citations'] += len(
            work.get('patent_citations', [])
        )

# Rank by impact
ranked = sorted(
    authors.items(),
    key=lambda x: x[1]['patent_citations'],
    reverse=True
)

print("Top 10 Researchers (Synthetic Biology):")
for name, metrics in ranked[:10]:
    print(f"{name}: {metrics['papers']} papers, {metrics['patent_citations']} patent cites")
    if metrics['orcid']:
        print(f"  ORCID: {metrics['orcid']}")
```

**CRM Action:**
- Add authors to "Recruitment Pipeline"
- Tag with expertise area
- Connect to university partnership contacts

### 5. Market Sizing via Research Activity

**Objective:** Estimate market size based on research publication trends.

**Query:**
```python
import matplotlib.pyplot as plt

# Track research volume over time
years = range(2015, 2025)
publication_counts = {}

for year in years:
    result = client.search({
        "query": {
            "bool": {
                "must": [
                    {"match": {"abstract": "mRNA vaccine"}},
                    {"term": {"year_published": year}}
                ]
            }
        },
        "size": 1
    })

    publication_counts[year] = result.get('total', 0)

# Plot trend
plt.plot(list(publication_counts.keys()), list(publication_counts.values()))
plt.xlabel("Year")
plt.ylabel("Publications")
plt.title("mRNA Vaccine Research Growth")
plt.show()

print("Research Growth Rate (2020-2024):")
growth_rate = (
    (publication_counts[2024] - publication_counts[2020]) /
    publication_counts[2020] * 100
)
print(f"{growth_rate:.1f}% increase")
```

**CRM Action:**
- Attach market trend report to opportunities
- Update TAM (Total Addressable Market) estimates
- Prioritize sales territories by research density

---

## 12. Advantages & Limitations

### Advantages

**1. Unique Patent-Scholarly Integration**
- **Only major platform** with comprehensive PatCite data
- Bidirectional search (article’patents, patent’articles)
- Enables innovation tracking unavailable elsewhere

**2. Free & Open Access**
- No paywall for web interface
- Generous free API tier (5K requests/month)
- Privacy-focused (no Google Analytics tracking)

**3. Institutional Analytics**
- Affiliation filtering (unavailable in Google Scholar)
- Institution-level impact metrics
- ROR ID integration for normalization

**4. Comprehensive Coverage**
- 200M scholarly works (comparable to Google Scholar)
- 136M patents from 95+ jurisdictions
- Full citation graph for both corpora

**5. Powerful Query Language**
- Elasticsearch Query DSL (flexible, expressive)
- Boolean logic, regex, range queries
- 120+ searchable fields

**6. Open Citation Data**
- First major platform to provide citation graph free
- Enables bibliometric analysis
- Supports reproducible research

### Limitations

**1. API Rate Limits**
- 10 requests/minute (free tier)
- 5K requests/month
- 5M records/month (sounds high, but scroll exports consume quota)

**2. Scroll Context Expiry**
- Maximum 1-minute scroll lifetime
- Must fetch continuously (no pausing)
- 204 response if context expires

**3. Offset Pagination Limit**
- Only 10,000 results accessible via offset
- Must use scroll for larger datasets
- Cannot "jump" to arbitrary pages in large sets

**4. No Real-Time Updates**
- Database updates periodically (not daily)
- Lag between publication and indexing
- Citation counts may be outdated

**5. PatCite Coverage Gaps**
- Not all patents have scholarly citations extracted
- Extraction quality varies by jurisdiction
- Older patents may have incomplete data

**6. Field Availability Varies**
- Full-text not available for all works
- ORCID coverage incomplete (~20% of authors)
- Affiliation data quality varies by source

**7. Microsoft Academic Dependency**
- MAG shutdown (2021) reduced some data sources
- Field-of-study classifications no longer updated
- Some historical data may be frozen

**8. Subscription Requirements**
- API access requires approval (not instant)
- Commercial use requires paid tier
- Higher rate limits require institutional subscription

### Comparison: Lens vs. Competitors

| Feature | Lens | Google Scholar | Scopus | Web of Science |
|---------|------|----------------|--------|----------------|
| **Patent integration** |  Native (PatCite) |   Basic | L No | L No |
| **Free API** |  5K req/mo | L No API | L Paid only | L Paid only |
| **Affiliation filter** |  Yes | L No |  Yes |  Yes |
| **Citation graph** |  Free |   No API |  Paid |  Paid |
| **Full-text search** |   Limited |  Extensive | L No | L No |
| **Coverage** | 200M | 400M+ | 90M | 100M |
| **Open access** |  Yes |  Yes | L Paid | L Paid |

**Verdict:**
- **Best for patent-publication linking**: Lens (unique capability)
- **Best for broad coverage**: Google Scholar
- **Best for citation analysis**: Web of Science (if paid access available)
- **Best for institution analytics**: Lens or Scopus
- **Best for API flexibility**: Lens (free tier) or Scopus (paid)

---

## 13. Integration Best Practices

### Rate Limit Management

```python
import time
from typing import List, Dict

class RateLimitedLensClient(LensScholarlyClient):
    """Client with automatic rate limit handling."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.requests_this_minute = 0
        self.minute_start = time.time()

    def _wait_if_needed(self):
        """Enforce 10 requests/minute limit."""
        current_time = time.time()
        elapsed = current_time - self.minute_start

        if elapsed >= 60:
            # Reset counter
            self.requests_this_minute = 0
            self.minute_start = current_time
        elif self.requests_this_minute >= 10:
            # Wait for minute to elapse
            sleep_time = 60 - elapsed + 1
            print(f"Rate limit reached. Sleeping {sleep_time:.1f}s...")
            time.sleep(sleep_time)
            self.requests_this_minute = 0
            self.minute_start = time.time()

        self.requests_this_minute += 1

    def search(self, *args, **kwargs):
        """Search with rate limit enforcement."""
        self._wait_if_needed()
        return super().search(*args, **kwargs)
```

### Batch Processing

```python
def process_dois_in_batches(
    client: LensScholarlyClient,
    dois: List[str],
    batch_size: int = 100
) -> List[Dict]:
    """
    Process large DOI lists efficiently.

    Uses 'terms' query to fetch multiple DOIs per request.
    """
    results = []

    for i in range(0, len(dois), batch_size):
        batch = dois[i:i + batch_size]

        query = {"terms": {"doi": batch}}
        response = client.search(query, size=batch_size)

        results.extend(response.get('data', []))

        print(f"Processed {min(i + batch_size, len(dois))}/{len(dois)} DOIs")

    return results
```

### Caching Responses

```python
import hashlib
import json
import os

class CachedLensClient(LensScholarlyClient):
    """Client with filesystem caching."""

    def __init__(self, cache_dir: str = ".lens_cache", *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.cache_dir = cache_dir
        os.makedirs(cache_dir, exist_ok=True)

    def _cache_key(self, query: Dict) -> str:
        """Generate cache key from query."""
        query_str = json.dumps(query, sort_keys=True)
        return hashlib.md5(query_str.encode()).hexdigest()

    def search(self, query: Dict, *args, **kwargs):
        """Search with caching."""
        cache_key = self._cache_key(query)
        cache_file = os.path.join(self.cache_dir, f"{cache_key}.json")

        # Check cache
        if os.path.exists(cache_file):
            print(f"Cache hit: {cache_key}")
            with open(cache_file, 'r') as f:
                return json.load(f)

        # Fetch from API
        result = super().search(query, *args, **kwargs)

        # Save to cache
        with open(cache_file, 'w') as f:
            json.dump(result, f)

        return result
```

### Error Handling

```python
import requests
from tenacity import retry, stop_after_attempt, wait_exponential

class RobustLensClient(LensScholarlyClient):
    """Client with retry logic and error handling."""

    @retry(
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=1, min=2, max=10)
    )
    def search(self, *args, **kwargs):
        """Search with automatic retries on failure."""
        try:
            return super().search(*args, **kwargs)
        except requests.exceptions.HTTPError as e:
            if e.response.status_code == 429:
                # Rate limit exceeded
                print("Rate limit exceeded. Retrying...")
                raise
            elif e.response.status_code >= 500:
                # Server error
                print(f"Server error {e.response.status_code}. Retrying...")
                raise
            else:
                # Client error (don't retry)
                print(f"Client error: {e.response.text}")
                raise
        except requests.exceptions.Timeout:
            print("Request timeout. Retrying...")
            raise
        except requests.exceptions.ConnectionError:
            print("Connection error. Retrying...")
            raise
```

---

## 14. Future Enhancements

### Planned Features (from Lens Roadmap)

1. **Enhanced PatSeq Integration**
   - Biological sequence search in patents
   - Protein/DNA/RNA sequence alignment
   - Integration with GenBank/UniProt

2. **Machine Learning Features**
   - Automated topic clustering
   - Citation prediction models
   - Research trend forecasting

3. **Expanded Patent Coverage**
   - Real-time patent updates
   - Legal status tracking
   - Patent family visualization

4. **API Improvements**
   - GraphQL API (complementing REST)
   - Webhooks for new publications
   - Higher rate limits for institutional users

### Community Requests

1. **Better Author Disambiguation**
   - Improved ORCID linkage
   - Cross-institution author tracking
   - Author merge suggestions

2. **Enhanced Export Formats**
   - BibTeX/RIS export via API
   - CSV/Excel formatted responses
   - Customizable field selection

3. **Advanced Analytics**
   - Pre-computed institution rankings
   - Field-normalized citation metrics
   - Collaboration network data

---

## 15. Summary & Recommendations

### Key Takeaways

1. **Lens is the only free platform** offering comprehensive patent-scholarly linking via PatCite
2. **Free API access** (5K requests/month) enables automation without cost barriers
3. **Institutional analytics** provide unique insights unavailable in Google Scholar
4. **Elasticsearch Query DSL** offers powerful, flexible search capabilities
5. **200M scholarly works + 136M patents** = comprehensive coverage

### Recommended Use Cases

**High Value:**
- Technology transfer & commercialization tracking
- Competitive R&D intelligence
- Prior art searches (scholarly + patent)
- Institution partnership targeting
- Researcher recruitment (high-impact authors)

**Medium Value:**
- General literature search (Google Scholar may be faster)
- Citation analysis (Scopus/WoS have better tools)
- Full-text search (coverage limited)

**Low Value:**
- Real-time publication alerts (lag in indexing)
- Comprehensive author profiles (ORCID coverage gaps)
- Journal metrics (no impact factors provided)

### Integration Strategy

**Phase 1: Pilot (Month 1-2)**
- Set up API access (trial tier)
- Implement Python/TypeScript clients
- Test PatCite queries for top 10 competitors
- Validate data quality

**Phase 2: Core Integration (Month 3-4)**
- Sync patent citations to CRM
- Build institution impact dashboard
- Create competitor R&D tracking pipelines
- Train sales team on insights

**Phase 3: Advanced Analytics (Month 5-6)**
- Implement researcher scoring models
- Build partnership recommendation engine
- Create prior art search workflows
- Develop custom reporting

### CRM Scoring Rubric

```python
def calculate_lens_score(work: Dict) -> int:
    """
    Calculate CRM priority score for Lens publication.

    Returns: 0-100 score
    """
    score = 0

    # Patent citations (max 40 points)
    patent_cites = len(work.get('patent_citations', []))
    score += min(40, patent_cites * 2)

    # Scholarly citations (max 20 points)
    scholarly_cites = work.get('referenced_by_count', 0)
    score += min(20, scholarly_cites / 10)

    # Recency (max 20 points)
    year = work.get('year_published', 2000)
    years_old = 2024 - year
    score += max(0, 20 - years_old * 2)

    # Author prestige (max 10 points)
    has_orcid = any(
        author.get('orcid')
        for author in work.get('authors', [])
    )
    score += 10 if has_orcid else 0

    # Open access (max 10 points)
    score += 10 if work.get('is_open_access') else 0

    return min(100, score)
```

### Next Steps

1. **Create Lens account** at lens.org
2. **Request API access** (14-day trial)
3. **Run pilot queries**:
   - Top 3 competitor patents + scholarly citations
   - Top 5 target universities + patent impact
   - Top research area trends (publication volume)
4. **Evaluate data quality**:
   - Compare Lens patent citations to Google Patents
   - Validate institution data against known ground truth
   - Check citation counts vs. Scopus/WoS
5. **Build vault integration**:
   - Create Lens entities in CRM
   - Link to existing accounts/contacts
   - Enable cross-source queries (Lens + Semantic Scholar + OpenAlex)
6. **Deploy to production**:
   - Upgrade to institutional tier if needed
   - Schedule daily/weekly sync jobs
   - Train sales/BD teams on insights

---

## 16. Additional Resources

**Official Documentation:**
- API Docs: https://docs.api.lens.org/
- Support Center: https://support.lens.org/
- Terms of Use: https://about.lens.org/lens-api-terms-of-use/

**Guides & Tutorials:**
- WIPO Patent Analytics Manual: https://wipo-analytics.github.io/manual/the-lens-1.html
- Syracuse University Guide: https://researchguides.library.syr.edu/lensguide

**Community:**
- GitHub Issues: https://github.com/cambialens/lens-api-doc
- Lens Blog: https://about.lens.org/blog/

**Related Tools:**
- PatSeq (biological sequences in patents)
- Institutional Toolkit (university dashboards)

**Example Code:**
- Python Examples: https://github.com/cambialens/lens-api-doc/tree/master/examples
- Jupyter Notebooks: https://github.com/cambialens/lens-notebooks

---

**Document #19 Complete**
*Last Updated: 2024-10-31*
*Next: RESEARCH-altmetric-party.md, RESEARCH-researchgate-party.md, RESEARCH-dimensions-party.md*
