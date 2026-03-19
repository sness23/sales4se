# Altmetric Alternative Metrics Platform - Academic Data Source Research

**Document #16 in Academic Data Sources Series**
**Data Source:** Altmetric (Digital Science)
**Focus:** Alternative impact metrics (social media, news, policy documents, public engagement)
**API Type:** REST API - Details Page API and Explorer API (subscription or free researcher access)
**Coverage:** 30M+ research outputs tracked across 31 data sources
**Access Model:** Free for academic researchers (6-month limited access), Paid institutional subscriptions
**Sales Intelligence Value:** HIGH - Tracks public engagement, media coverage, policy impact, and societal relevance beyond traditional citations

---

## Executive Summary

**Altmetric is the leading platform for tracking alternative metrics ("altmetrics")** that measure the attention and engagement research receives beyond traditional academic citations. Founded in 2011 and acquired by Digital Science in 2012, Altmetric tracks **30+ million research outputs** across **31 different data sources** including social media (Twitter/X, Facebook), news outlets (12,000+ sources), blogs (16,000+), policy documents (470+ sources), Wikipedia citations, patents, and more.

**Why Altmetric is Critical for Sales Intelligence:**

1. **Public Engagement Signals:** Identifies researchers reaching beyond academia (practitioners, policymakers, public)
2. **Media Coverage:** Tracks news mentions = high-profile researchers = institutional visibility
3. **Policy Impact:** Citations in government documents = research translation = budget/influence
4. **Early Attention Signals:** Twitter/blog mentions appear days/weeks after publication, years before citations
5. **Practitioner Interest:** High reads + low citations = applied research, non-academic users
6. **Controversy Detection:** Sudden spikes in attention may indicate debate, retractions, or breakthroughs
7. **Public Communication:** Researchers engaging on social media = accessible, responsive to outreach
8. **Societal Impact:** Alternative metrics complement citation counts for comprehensive researcher profiles

**Key Differentiators vs Traditional Metrics:**

| Metric Type | Time to Accumulate | What It Measures | Best For |
|-------------|-------------------|------------------|----------|
| **Citations** | 2-5 years | Academic impact | Traditional scholarly influence |
| **Altmetric Score** | Days to weeks | Public attention | Societal impact, real-world engagement |
| **Twitter Mentions** | Immediate | Social media buzz | Trending research, public interest |
| **News Coverage** | Days to months | Media visibility | High-profile researchers |
| **Policy Citations** | Months to years | Policy influence | Research translation |
| **Wikipedia Cites** | Variable | Public knowledge | General public interest |
| **Patent Cites** | Months to years | Commercial impact | Technology transfer |

**Altmetric Attention Score Components:**

The Altmetric Attention Score is a **weighted count** of attention across different sources:

| Source Type | Weight | Speed | Interpretation |
|-------------|--------|-------|----------------|
| **News Articles** | Highest | Fast (days) | Mainstream media coverage = high visibility |
| **Policy Documents** | High | Slow (months-years) | Government influence = research translation |
| **Blogs** | Medium | Fast (days-weeks) | Expert commentary = thought leadership |
| **Twitter/X** | Low (but immediate) | Immediate | Public buzz = trending topics |
| **Facebook** | Low | Fast | Social sharing = broad appeal |
| **Reddit** | Low | Fast | Community discussion |
| **Wikipedia** | Medium | Variable | Encyclopedia inclusion = lasting significance |
| **Mendeley Readers** | Not in score | Variable | Academic interest = future citations |

**Primary Sales Use Cases:**

- **High-Impact Researcher Identification:** High Altmetric + high citations = influential + accessible
- **Media-Savvy Researchers:** Multiple news mentions = comfortable with public communication = testimonials
- **Policy-Engaged Researchers:** Policy citations = translation focus = grant-funded, practical tools
- **Trending Topic Detection:** Sudden score spikes = emerging areas = early market opportunities
- **Practitioner vs Academic Segmentation:** High Altmetric + low citations = practitioner audience
- **Controversial Research:** Negative attention signals = approach with care
- **Geographic Intelligence:** Track attention by country/region = international opportunities

---

## 1. Platform Overview and Data Categories

### 1.1 Altmetric Attention Score

**Definition:** Automatically calculated, weighted count of all attention a research output has received across tracked sources.

**Three Core Factors:**

1. **Volume:** How many times the article is mentioned
   - Only one mention per person per source counts
   - Multiple tweets from same person = only first counted
   - Prevents gaming the system

2. **Sources:** Where mentions come from (different weights)
   - News articles have highest weight
   - Blogs have medium weight
   - Tweets have lower weight
   - Reflects relative reach and authority of sources

3. **Authors:** Who is doing the mentioning
   - How often they discuss scholarly articles
   - Bias towards particular journals/publishers
   - Audience size and influence
   - Authority and credibility

**Calculation Formula (Simplified):**

```
Altmetric Score = Σ (Mentions × Source Weight × Author Authority)
```

**Important Notes:**
- Score always displayed as whole number (rounded)
- Not normalized (no upper limit)
- Cannot be calculated by simple addition (algorithm considers duplicates, tiers, biases)
- Score of 0 = no tracked attention (not necessarily zero impact)

**Score Interpretation (General Guidelines):**

| Score Range | Percentile | Interpretation | Sales Priority |
|-------------|------------|----------------|----------------|
| 0-10 | <50th | Little to no attention | Low |
| 10-20 | 50-70th | Average attention | Medium |
| 20-50 | 70-90th | Above-average attention | High |
| 50-100 | 90-95th | High attention | Very High |
| 100-500 | 95-99th | Exceptional attention | Critical |
| 500+ | Top 1% | Viral, major impact | Key Opinion Leader |

**Context Matters:** Always compare scores within same journal, publication date, and research area. A score of 50 in Physics may be exceptional, while 50 in Clinical Medicine may be average.

### 1.2 Data Sources Tracked (31 Total)

**Social Media (7 sources):**
- **Twitter/X:** Real-time API tracking, direct links to papers only
- **Facebook:** Curated public pages only (not personal profiles for privacy)
- **Reddit:** Research discussions, r/science and other academic subreddits
- **Pinterest:** Visual sharing (especially for health, nutrition research)
- **LinkedIn:** Professional network sharing (business/industry focus)
- **Google+:** Historical data (platform shut down 2019)
- **Sina Weibo:** Chinese social media platform

**News Outlets (12,000+ sources):**
- **Major outlets:** New York Times, BBC, CNN, Nature News, Science News
- **Regional/national:** 2,000+ English and non-English outlets globally
- **Scientific press:** ScienceDaily, EurekAlert, Phys.org
- **Trade publications:** Industry-specific news

**Blogs (16,000+ sources):**
- **Research-focused blogs:** Manually curated list
- **Academic blogs:** Faculty blogs, research group blogs
- **Science communication:** Popular science bloggers
- **Institutional blogs:** University news and research blogs

**Policy Documents (470+ sources):**
- **Government agencies:** WHO, CDC, FDA, NIH, EPA, NICE (UK)
- **International organizations:** UN, World Bank, OECD
- **Think tanks:** Brookings, RAND Corporation, etc.
- **Clinical guidelines:** Medical practice guidelines, treatment protocols
- Total: 2.8M+ policy mentions tracked

**Reference Managers:**
- **Mendeley:** Reader counts (most used reference manager)
- Shows academic interest before citations accumulate

**Multimedia:**
- **YouTube:** Videos discussing research
- **Podcasts:** Research discussed in podcasts (limited tracking)

**Patents:**
- **IFI CLAIMS:** References found in patents from 9 international patent offices
- Tracks commercialization and technology transfer

**Q&A Platforms:**
- **Stack Overflow:** Research cited in programming Q&A
- **Faculty Opinions (formerly F1000):** Expert recommendations

**Wikipedia (31 language versions):**
- Citations in encyclopedia articles
- Indicates lasting public significance

**Post-Publication Peer Review:**
- **PubPeer:** Post-publication comments and critiques
- **Publons:** Peer review metrics

### 1.3 Temporal Patterns of Attention

**Different sources have different accumulation patterns:**

| Source | Starts | Peaks | Long-term Growth |
|--------|--------|-------|------------------|
| **Twitter** | Immediate (hours-days) | Quick (1-2 weeks) | Declines quickly |
| **News** | Fast (days-weeks) | Quick (1-2 weeks) | Persists longer than Twitter |
| **Blogs** | Fast (days-weeks) | Medium (2-4 weeks) | Moderate persistence |
| **Mendeley** | Fast (days-weeks) | Medium | Continues growing for years |
| **Policy** | Slow (months-years) | Slow (years) | Grows over decade+ |
| **Wikipedia** | Variable | Variable | Persistent (long-term significance) |
| **Citations** | Slow (1-3 years) | Slow (2-5 years) | Continues for decades |

**Sales Intelligence Implications:**

- **Immediate spike (Twitter) → Fast decay:** Trending topic, temporary buzz, act quickly
- **News coverage → Sustained attention:** High-profile research, lasting visibility
- **Policy citations → Long-tail growth:** Research translation, institutional impact
- **High Mendeley + Low citations:** Early-career researchers, future rising stars

### 1.4 Demographic and Geographic Data

**Altmetric tracks attention by:**

- **Country/Region:** Where mentions are coming from
  - Useful for geographic targeting
  - Identifies international interest vs local

- **Twitter Author Location:** Geolocation of Twitter users discussing research
  - Identifies regional interest
  - Maps global attention patterns

- **Policy Source Location:** Which countries' governments cite research
  - Identifies policy influence by region

- **News Outlet Location:** Geographic distribution of media coverage

**Sales Intelligence Use Cases:**
- Researcher in US but high attention in Europe → International sales opportunity
- Policy citations from specific countries → Target those regions for partnerships
- Twitter buzz in Asia → Emerging markets for product localization

---

## 2. API Access Methods

### 2.1 API Types and Access Levels

**Altmetric offers two main APIs:**

#### **1. Details Page API**

**Purpose:** Retrieve altmetrics data for specific research outputs (by DOI, PubMed ID, arXiv ID, etc.)

**Access Levels:**

**a) Counts Only (Free):**
- Basic Altmetric score
- Total mention counts by source
- No detailed mention information
- Rate limit: Reasonable use (no specific limit published)

**b) Full Access (Paid or Researcher):**
- Complete altmetrics data
- Detailed mention information (URLs, author info, timestamps)
- Demographics and geographic data
- Context data (percentiles, comparisons)
- Rate limit: Higher thresholds for paid subscribers

**Access:**
- Free for non-commercial academic researchers (6-month limited access)
- Requires application: https://www.altmetric.com/research-access/
- Institutional subscriptions for unlimited access

#### **2. Explorer API**

**Purpose:** Query altmetrics data across multiple outputs, search by topic, institution, author, etc.

**Access:**
- Requires institutional subscription to Altmetric Explorer
- API key provided to institutions
- No rate limit specified (recommends <2 requests/second)
- Designed for institutional reporting and dashboards

**Documentation:**
- Details Page API: https://details-page-api-docs.altmetric.com/
- Explorer API: https://explorer-api-docs.altmetric.com/

### 2.2 Details Page API

**Supported Identifiers:**

- **DOI:** Digital Object Identifier (primary)
- **PubMed ID:** PMID from PubMed/PubMed Central
- **arXiv ID:** arXiv preprint identifier
- **Handle:** Handle.net identifiers
- **URN:** Uniform Resource Name
- **Altmetric ID:** Internal Altmetric identifier (from previous query)
- **ISBN:** For books
- **URI:** Research output URI/URL

**Base URL:**
```
https://api.altmetric.com/v1/
```

**Endpoints:**

**1. Lookup by DOI:**
```
GET https://api.altmetric.com/v1/doi/{doi}
```

**2. Lookup by PubMed ID:**
```
GET https://api.altmetric.com/v1/pmid/{pmid}
```

**3. Lookup by arXiv ID:**
```
GET https://api.altmetric.com/v1/arxiv/{arxiv_id}
```

**4. Fetch with Altmetric ID:**
```
GET https://api.altmetric.com/v1/fetch/{altmetric_id}
```

**Authentication:**
```
?key=YOUR_API_KEY
```

**Example Request:**
```bash
curl "https://api.altmetric.com/v1/doi/10.1038/nature.2017.21974?key=YOUR_API_KEY"
```

### 2.3 Explorer API

**Purpose:** Query aggregated altmetrics data across multiple outputs

**Base URL:**
```
https://www.altmetric.com/explorer/api/
```

**Key Endpoints:**

**1. Outputs Search:**
```
GET /outputs?q={query}&key={api_key}
```

**Parameters:**
- `q`: Search query (keywords, DOI, title)
- `num_results`: Number of results (default 25, max 100)
- `page`: Page number for pagination
- `cited_in`: Filter by source (e.g., "policy", "news", "twitter")
- `published_after`: Date filter (YYYY-MM-DD)
- `published_before`: Date filter
- `scope`: Filter by institution (institutional API only)

**2. Outputs by Institution:**
```
GET /outputs?scope={institution_id}&key={api_key}
```

**3. Attention Over Time:**
```
GET /outputs/{altmetric_id}/timeline?key={api_key}
```

**4. Mention Details:**
```
GET /outputs/{altmetric_id}/mentions?key={api_key}
```

**Example Request:**
```bash
curl "https://www.altmetric.com/explorer/api/outputs?q=CRISPR&cited_in=policy&num_results=50&key=YOUR_API_KEY"
```

### 2.4 Rate Limits and Best Practices

**Rate Limits:**
- **Details Page API:** "Reasonable use" - no hard limit published, likely ~100-1000 req/day
- **Explorer API:** No hard limit, recommends ≤2 requests/second
- **Institutional APIs:** Higher limits negotiated in subscription

**Best Practices:**
- Cache responses (altmetrics data updates ~weekly, not real-time)
- Batch requests where possible
- Use pagination for large result sets
- Implement exponential backoff for retries
- Respect 2 req/sec guideline for Explorer API
- Monitor API usage to avoid hitting unpublished limits

**Data Freshness:**
- Twitter: Real-time (minutes)
- News: Daily updates
- Blogs: Daily scans
- Policy: Weekly to monthly updates
- Wikipedia: Weekly updates
- Mendeley: Weekly updates

---

## 3. Python Implementation

### 3.1 Details Page API - Basic Usage

**Installation:**

```bash
# No official Altmetric library, use requests
pip install requests

# Community libraries (third-party)
pip install pyaltmetric  # Community-maintained
pip install altmetric    # Alternative option
```

**Using Requests Library:**

```python
import requests
import json

class AltmetricClient:
    """Simple Altmetric Details Page API client"""

    def __init__(self, api_key=None):
        self.api_key = api_key
        self.base_url = "https://api.altmetric.com/v1"

    def get_by_doi(self, doi):
        """Get altmetrics by DOI"""
        url = f"{self.base_url}/doi/{doi}"
        params = {}
        if self.api_key:
            params['key'] = self.api_key

        response = requests.get(url, params=params)

        if response.status_code == 404:
            return None  # No altmetrics data for this DOI
        elif response.status_code == 403:
            raise Exception("API key required or invalid")
        elif response.status_code == 420:
            raise Exception("Rate limit exceeded")

        response.raise_for_status()
        return response.json()

    def get_by_pmid(self, pmid):
        """Get altmetrics by PubMed ID"""
        url = f"{self.base_url}/pmid/{pmid}"
        params = {}
        if self.api_key:
            params['key'] = self.api_key

        response = requests.get(url, params=params)

        if response.status_code == 404:
            return None

        response.raise_for_status()
        return response.json()

    def get_by_arxiv(self, arxiv_id):
        """Get altmetrics by arXiv ID"""
        url = f"{self.base_url}/arxiv/{arxiv_id}"
        params = {}
        if self.api_key:
            params['key'] = self.api_key

        response = requests.get(url, params=params)

        if response.status_code == 404:
            return None

        response.raise_for_status()
        return response.json()

# Example usage
client = AltmetricClient(api_key="YOUR_API_KEY")

# Get altmetrics for DOI
doi = "10.1038/nature.2017.21974"
data = client.get_by_doi(doi)

if data:
    print(f"Altmetric Score: {data['score']}")
    print(f"Readers (Mendeley): {data.get('readers', {}).get('mendeley', 0)}")
    print(f"Twitter mentions: {data.get('cited_by_tweeters_count', 0)}")
    print(f"News outlets: {data.get('cited_by_msm_count', 0)}")
    print(f"Blog mentions: {data.get('cited_by_feeds_count', 0)}")
    print(f"Policy documents: {data.get('cited_by_policies_count', 0)}")
else:
    print("No altmetrics data found for this DOI")
```

### 3.2 Parsing Response Data

**Typical Response Structure:**

```python
def parse_altmetric_response(data):
    """Parse Altmetric API response into structured format"""

    if not data:
        return None

    parsed = {
        # Identifiers
        'altmetric_id': data['altmetric_id'],
        'doi': data.get('doi'),
        'pmid': data.get('pmid'),
        'arxiv_id': data.get('arxiv_id'),

        # Core metrics
        'score': data['score'],
        'history': data.get('history', {}),  # Score history over time

        # Publication info
        'title': data.get('title'),
        'journal': data.get('journal'),
        'authors': data.get('authors', []),
        'published_on': data.get('published_on'),  # Unix timestamp

        # Mention counts
        'tweeters': data.get('cited_by_tweeters_count', 0),
        'facebook': data.get('cited_by_fbwalls_count', 0),
        'reddit': data.get('cited_by_rdts_count', 0),
        'news': data.get('cited_by_msm_count', 0),
        'blogs': data.get('cited_by_feeds_count', 0),
        'policy': data.get('cited_by_policies_count', 0),
        'wikipedia': data.get('cited_by_wikipedia_count', 0),
        'patents': data.get('cited_by_patents_count', 0),

        # Readers
        'mendeley_readers': data.get('readers', {}).get('mendeley', 0),
        'citeulike_readers': data.get('readers', {}).get('citeulike', 0),
        'connotea_readers': data.get('readers', {}).get('connotea', 0),

        # Context (percentiles)
        'context': {
            'all': data.get('context', {}).get('all', {}),
            'journal': data.get('context', {}).get('journal', {}),
            'similar_age': data.get('context', {}).get('similar_age_3m', {})
        },

        # Demographics
        'demographics': data.get('demographics', {}),

        # Cohorts (detailed breakdown)
        'cohorts': {
            'pub': data.get('cohorts', {}).get('pub', []),  # Public tweets
            'sci': data.get('cohorts', {}).get('sci', []),  # Scientists
            'com': data.get('cohorts', {}).get('com', []),  # Science communicators
            'doc': data.get('cohorts', {}).get('doc', []),  # Doctors
            'prac': data.get('cohorts', {}).get('prac', [])  # Practitioners
        },

        # Images and badges
        'images': {
            'small': data.get('images', {}).get('small'),
            'medium': data.get('images', {}).get('medium'),
            'large': data.get('images', {}).get('large')
        },

        # URLs
        'url': data.get('url'),  # Altmetric details page
        'details_url': data.get('details_url')
    }

    # Parse detailed mentions (if full access API)
    if 'posts' in data:
        parsed['detailed_mentions'] = {
            'twitter': data.get('posts', {}).get('twitter', []),
            'facebook': data.get('posts', {}).get('facebook', []),
            'news': data.get('posts', {}).get('msm', []),
            'blogs': data.get('posts', {}).get('feeds', [])
        }

    return parsed

# Example usage
data = client.get_by_doi("10.1038/nature.2017.21974")
parsed = parse_altmetric_response(data)

print(f"Altmetric Score: {parsed['score']}")
print(f"Percentile (all outputs): {parsed['context']['all'].get('pct', 'N/A')}")
print(f"News mentions: {parsed['news']}")
print(f"Policy citations: {parsed['policy']}")
```

### 3.3 Batch Processing Multiple DOIs

```python
import requests
import time
from typing import List, Dict, Optional

class AltmetricBatchClient:
    """Batch processing for Altmetric API"""

    def __init__(self, api_key=None):
        self.client = AltmetricClient(api_key)

    def get_multiple_dois(self, dois: List[str], delay: float = 0.5) -> Dict[str, Optional[dict]]:
        """
        Get altmetrics for multiple DOIs with rate limiting

        Args:
            dois: List of DOI strings
            delay: Delay between requests in seconds (default 0.5 = 2 req/sec)

        Returns:
            Dict mapping DOI -> altmetrics data (or None if not found)
        """
        results = {}

        for doi in dois:
            try:
                data = self.client.get_by_doi(doi)
                results[doi] = data
            except Exception as e:
                print(f"Error fetching {doi}: {e}")
                results[doi] = None

            # Rate limiting
            time.sleep(delay)

        return results

    def get_high_attention_papers(
        self,
        dois: List[str],
        min_score: int = 20,
        delay: float = 0.5
    ) -> List[Dict]:
        """
        Filter DOIs to only high-attention papers

        Args:
            dois: List of DOIs to check
            min_score: Minimum Altmetric score threshold
            delay: Rate limiting delay

        Returns:
            List of altmetrics data for papers exceeding threshold
        """
        high_attention = []

        for doi in dois:
            try:
                data = self.client.get_by_doi(doi)

                if data and data.get('score', 0) >= min_score:
                    high_attention.append(data)

            except Exception as e:
                print(f"Error fetching {doi}: {e}")

            time.sleep(delay)

        return high_attention

# Example usage
batch_client = AltmetricBatchClient(api_key="YOUR_API_KEY")

dois = [
    "10.1038/nature.2017.21974",
    "10.1126/science.aay1234",
    "10.1016/j.cell.2020.01.001",
    # ... more DOIs
]

# Get all altmetrics
results = batch_client.get_multiple_dois(dois, delay=0.5)

# Filter to high-attention papers only
high_attention = batch_client.get_high_attention_papers(dois, min_score=50)

print(f"Processed {len(dois)} DOIs")
print(f"Found {len([r for r in results.values() if r])} with altmetrics data")
print(f"Found {len(high_attention)} with score >= 50")
```

### 3.4 Explorer API Usage

```python
import requests
from typing import List, Dict, Optional

class AltmetricExplorerClient:
    """Altmetric Explorer API client (requires institutional subscription)"""

    def __init__(self, api_key: str):
        self.api_key = api_key
        self.base_url = "https://www.altmetric.com/explorer/api"

    def search_outputs(
        self,
        query: str,
        cited_in: Optional[str] = None,
        published_after: Optional[str] = None,
        published_before: Optional[str] = None,
        num_results: int = 25,
        page: int = 1
    ) -> Dict:
        """
        Search for research outputs

        Args:
            query: Search keywords, DOI, or title
            cited_in: Filter by source ("policy", "news", "twitter", "blogs", etc.)
            published_after: Date filter (YYYY-MM-DD)
            published_before: Date filter (YYYY-MM-DD)
            num_results: Results per page (max 100)
            page: Page number

        Returns:
            API response with outputs and metadata
        """
        url = f"{self.base_url}/outputs"

        params = {
            'key': self.api_key,
            'q': query,
            'num_results': num_results,
            'page': page
        }

        if cited_in:
            params['cited_in'] = cited_in
        if published_after:
            params['published_after'] = published_after
        if published_before:
            params['published_before'] = published_before

        response = requests.get(url, params=params)
        response.raise_for_status()

        return response.json()

    def get_policy_cited_research(
        self,
        query: str,
        min_policy_count: int = 1
    ) -> List[Dict]:
        """
        Find research cited in policy documents

        Args:
            query: Topic/keyword to search
            min_policy_count: Minimum number of policy citations

        Returns:
            List of research outputs cited in policies
        """
        results = self.search_outputs(
            query=query,
            cited_in="policy",
            num_results=100
        )

        # Filter by minimum policy count
        policy_papers = [
            output for output in results.get('results', [])
            if output.get('cited_by_policies_count', 0) >= min_policy_count
        ]

        return policy_papers

    def get_news_covered_research(
        self,
        query: str,
        min_news_count: int = 5
    ) -> List[Dict]:
        """
        Find research with significant news coverage

        Args:
            query: Topic/keyword
            min_news_count: Minimum number of news mentions

        Returns:
            List of research outputs with news coverage
        """
        results = self.search_outputs(
            query=query,
            cited_in="news",
            num_results=100
        )

        # Filter by minimum news count
        news_papers = [
            output for output in results.get('results', [])
            if output.get('cited_by_msm_count', 0) >= min_news_count
        ]

        return news_papers

# Example usage
explorer = AltmetricExplorerClient(api_key="YOUR_INSTITUTIONAL_API_KEY")

# Find CRISPR research cited in policy documents
policy_research = explorer.get_policy_cited_research("CRISPR", min_policy_count=2)

print(f"Found {len(policy_research)} CRISPR papers cited in policies:")
for paper in policy_research[:5]:
    print(f"  {paper['title']}")
    print(f"    Policy citations: {paper['cited_by_policies_count']}")
    print(f"    Altmetric Score: {paper['score']}")
    print()

# Find highly newsworthy AI research
news_research = explorer.get_news_covered_research("artificial intelligence", min_news_count=10)

print(f"Found {len(news_research)} AI papers with 10+ news mentions:")
for paper in news_research[:5]:
    print(f"  {paper['title']}")
    print(f"    News outlets: {paper['cited_by_msm_count']}")
    print(f"    Altmetric Score: {paper['score']}")
    print()
```

---

## 4. TypeScript Implementation

### 4.1 Type Definitions

```typescript
// types/altmetric.ts

export interface AltmetricScore {
  // Identifiers
  altmetric_id: number;
  altmetric_jid?: string;
  doi?: string;
  pmid?: string;
  arxiv_id?: string;
  ads_id?: string;
  handle?: string;

  // Publication info
  title: string;
  journal?: string;
  authors?: string[];
  published_on?: number;  // Unix timestamp
  issns?: string[];
  type?: string;          // "article", "book", etc.

  // Core metrics
  score: number;
  history: {
    [period: string]: number;  // "1d", "1w", "1m", "3m", "6m", "1y", "at"
  };

  // Mention counts
  cited_by_tweeters_count?: number;
  cited_by_fbwalls_count?: number;
  cited_by_rdts_count?: number;
  cited_by_gplus_count?: number;
  cited_by_linkedin_count?: number;
  cited_by_pinterest_count?: number;
  cited_by_weibo_count?: number;
  cited_by_msm_count?: number;        // Mainstream media (news)
  cited_by_feeds_count?: number;      // Blogs
  cited_by_policies_count?: number;
  cited_by_wikipedia_count?: number;
  cited_by_patents_count?: number;
  cited_by_videos_count?: number;
  cited_by_posts_count?: number;      // Total posts
  cited_by_accounts_count?: number;   // Unique accounts

  // Readers (reference managers)
  readers?: {
    mendeley?: number;
    citeulike?: number;
    connotea?: number;
  };
  readers_count?: number;

  // Context (percentiles)
  context?: {
    all?: {
      count: number;           // Total outputs in context
      mean: number;            // Mean score in context
      rank: number;            // Rank in context
      pct: number;             // Percentile (0-99)
      higher_than: number;     // Number of outputs with lower score
    };
    journal?: {
      count: number;
      mean: number;
      rank: number;
      pct: number;
      higher_than: number;
    };
    similar_age_3m?: {
      count: number;
      mean: number;
      rank: number;
      pct: number;
      higher_than: number;
    };
    similar_age_journal_3m?: {
      count: number;
      mean: number;
      rank: number;
      pct: number;
      higher_than: number;
    };
  };

  // Demographics (Twitter users discussing paper)
  demographics?: {
    geo?: {
      twitter?: {
        [country: string]: number;  // Country code -> mention count
      };
    };
  };

  // Cohorts (breakdown of who is talking)
  cohorts?: {
    pub?: number[];   // Public (general audience)
    sci?: number[];   // Scientists
    com?: number[];   // Science communicators
    doc?: number[];   // Doctors
    prac?: number[];  // Practitioners
  };

  // Detailed mentions (full access API only)
  posts?: {
    twitter?: TwitterMention[];
    facebook?: FacebookMention[];
    msm?: NewsMention[];
    feeds?: BlogMention[];
    policies?: PolicyMention[];
    wikipedia?: WikipediaMention[];
  };

  // Badge images
  images?: {
    small?: string;   // URL to small badge image
    medium?: string;
    large?: string;
  };

  // URLs
  url?: string;          // Altmetric details page
  details_url?: string;  // Alternative details URL
  schema?: string;       // Schema.org URL

  // Additional fields
  last_updated?: number;   // Unix timestamp
  added_on?: number;       // Unix timestamp
  scopus_subjects?: string[];
  subjects?: string[];
}

export interface TwitterMention {
  author: {
    name: string;
    user_id: string;
    description?: string;
    followers?: number;
    verified?: boolean;
  };
  posted_on: number;       // Unix timestamp
  tweet_id: string;
  url: string;             // URL to tweet
  summary?: string;        // Tweet text
  images?: string[];
  retweet?: boolean;
}

export interface NewsMention {
  author?: string;
  title: string;
  url: string;
  posted_on: number;
  outlet: {
    name: string;
    country?: string;
    type?: string;        // "newspaper", "magazine", "online", etc.
  };
  summary?: string;        // Article excerpt
}

export interface BlogMention {
  author: string;
  title: string;
  url: string;
  posted_on: number;
  blog_name: string;
  summary?: string;
}

export interface PolicyMention {
  title: string;
  url: string;
  document_type?: string;  // "guideline", "policy", etc.
  organization: string;
  country?: string;
  posted_on?: number;
}

export interface WikipediaMention {
  title: string;           // Wikipedia article title
  url: string;
  language: string;        // "en", "de", "fr", etc.
  posted_on?: number;
}

export interface FacebookMention {
  author?: string;
  page_name?: string;
  url: string;
  posted_on: number;
  summary?: string;
}

export interface ExplorerSearchResult {
  results: AltmetricScore[];
  query: {
    total: number;
    page: number;
    num_results: number;
  };
}
```

### 4.2 API Client

```typescript
// lib/altmetric-client.ts

import axios, { AxiosInstance } from 'axios';
import type { AltmetricScore, ExplorerSearchResult } from '../types/altmetric';

export interface AltmetricConfig {
  apiKey?: string;
  baseUrl?: string;
}

export class AltmetricClient {
  private apiKey?: string;
  private baseUrl: string;
  private client: AxiosInstance;

  constructor(config: AltmetricConfig = {}) {
    this.apiKey = config.apiKey;
    this.baseUrl = config.baseUrl || 'https://api.altmetric.com/v1';

    this.client = axios.create({
      timeout: 30000,
    });
  }

  /**
   * Get altmetrics by DOI
   */
  async getByDOI(doi: string): Promise<AltmetricScore | null> {
    const url = `${this.baseUrl}/doi/${doi}`;
    const params = this.apiKey ? { key: this.apiKey } : {};

    try {
      const response = await this.client.get<AltmetricScore>(url, { params });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;  // No altmetrics data
      }
      throw error;
    }
  }

  /**
   * Get altmetrics by PubMed ID
   */
  async getByPMID(pmid: string): Promise<AltmetricScore | null> {
    const url = `${this.baseUrl}/pmid/${pmid}`;
    const params = this.apiKey ? { key: this.apiKey } : {};

    try {
      const response = await this.client.get<AltmetricScore>(url, { params });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }

  /**
   * Get altmetrics by arXiv ID
   */
  async getByArxivID(arxivId: string): Promise<AltmetricScore | null> {
    const url = `${this.baseUrl}/arxiv/${arxivId}`;
    const params = this.apiKey ? { key: this.apiKey } : {};

    try {
      const response = await this.client.get<AltmetricScore>(url, { params });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }

  /**
   * Get altmetrics for multiple DOIs (batch)
   */
  async getMultipleDOIs(
    dois: string[],
    delayMs: number = 500
  ): Promise<Map<string, AltmetricScore | null>> {
    const results = new Map<string, AltmetricScore | null>();

    for (const doi of dois) {
      const data = await this.getByDOI(doi);
      results.set(doi, data);

      // Rate limiting
      if (dois.indexOf(doi) < dois.length - 1) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }

    return results;
  }

  /**
   * Filter to high-attention papers only
   */
  async getHighAttentionPapers(
    dois: string[],
    minScore: number = 20,
    delayMs: number = 500
  ): Promise<AltmetricScore[]> {
    const highAttention: AltmetricScore[] = [];

    for (const doi of dois) {
      const data = await this.getByDOI(doi);

      if (data && data.score >= minScore) {
        highAttention.push(data);
      }

      // Rate limiting
      if (dois.indexOf(doi) < dois.length - 1) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }

    return highAttention;
  }

  /**
   * Calculate attention profile for publication
   */
  calculateAttentionProfile(data: AltmetricScore): {
    social_media: number;
    traditional_media: number;
    policy: number;
    academic: number;
    total: number;
  } {
    return {
      social_media:
        (data.cited_by_tweeters_count || 0) +
        (data.cited_by_fbwalls_count || 0) +
        (data.cited_by_rdts_count || 0),
      traditional_media: data.cited_by_msm_count || 0,
      policy: data.cited_by_policies_count || 0,
      academic: data.readers?.mendeley || 0,
      total:
        (data.cited_by_posts_count || 0) +
        (data.readers?.mendeley || 0)
    };
  }
}

export class AltmetricExplorerClient {
  private apiKey: string;
  private baseUrl: string;
  private client: AxiosInstance;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
    this.baseUrl = 'https://www.altmetric.com/explorer/api';

    this.client = axios.create({
      timeout: 30000,
    });
  }

  /**
   * Search outputs in Explorer API
   */
  async searchOutputs(params: {
    query: string;
    citedIn?: 'policy' | 'news' | 'twitter' | 'blogs' | 'wikipedia';
    publishedAfter?: string;  // YYYY-MM-DD
    publishedBefore?: string;
    numResults?: number;
    page?: number;
  }): Promise<ExplorerSearchResult> {
    const url = `${this.baseUrl}/outputs`;

    const queryParams = {
      key: this.apiKey,
      q: params.query,
      num_results: params.numResults || 25,
      page: params.page || 1,
      ...(params.citedIn && { cited_in: params.citedIn }),
      ...(params.publishedAfter && { published_after: params.publishedAfter }),
      ...(params.publishedBefore && { published_before: params.publishedBefore }),
    };

    const response = await this.client.get<ExplorerSearchResult>(url, {
      params: queryParams
    });

    return response.data;
  }

  /**
   * Find policy-cited research
   */
  async getPolicyCitedResearch(
    topic: string,
    minPolicyCount: number = 1
  ): Promise<AltmetricScore[]> {
    const result = await this.searchOutputs({
      query: topic,
      citedIn: 'policy',
      numResults: 100
    });

    return result.results.filter(
      output => (output.cited_by_policies_count || 0) >= minPolicyCount
    );
  }

  /**
   * Find news-covered research
   */
  async getNewsCoveredResearch(
    topic: string,
    minNewsCount: number = 5
  ): Promise<AltmetricScore[]> {
    const result = await this.searchOutputs({
      query: topic,
      citedIn: 'news',
      numResults: 100
    });

    return result.results.filter(
      output => (output.cited_by_msm_count || 0) >= minNewsCount
    );
  }
}
```

### 4.3 Usage Example

```typescript
// example usage

import { AltmetricClient, AltmetricExplorerClient } from './lib/altmetric-client';

async function analyzeResearcherImpact() {
  const client = new AltmetricClient({
    apiKey: process.env.ALTMETRIC_API_KEY
  });

  // DOIs from researcher's publications (from OpenAlex, ORCID, etc.)
  const dois = [
    '10.1038/nature.2017.21974',
    '10.1126/science.aay1234',
    '10.1016/j.cell.2020.01.001',
  ];

  // Get altmetrics for all publications
  const altmetrics = await client.getMultipleDOIs(dois);

  // Calculate aggregate metrics
  let totalScore = 0;
  let totalNews = 0;
  let totalPolicy = 0;
  let totalTwitter = 0;

  for (const [doi, data] of altmetrics) {
    if (data) {
      totalScore += data.score;
      totalNews += data.cited_by_msm_count || 0;
      totalPolicy += data.cited_by_policies_count || 0;
      totalTwitter += data.cited_by_tweeters_count || 0;
    }
  }

  console.log(`Aggregate Altmetrics:`);
  console.log(`  Total Score: ${totalScore}`);
  console.log(`  News mentions: ${totalNews}`);
  console.log(`  Policy citations: ${totalPolicy}`);
  console.log(`  Twitter mentions: ${totalTwitter}`);

  // Find high-impact papers
  const highImpact = await client.getHighAttentionPapers(dois, 50);

  console.log(`\nHigh-impact publications (score >= 50):`);
  for (const paper of highImpact) {
    console.log(`  ${paper.title}`);
    console.log(`    Score: ${paper.score}`);
    console.log(`    Percentile: ${paper.context?.all?.pct || 'N/A'}`);
  }
}

async function findPolicyRelevantResearch() {
  const explorer = new AltmetricExplorerClient(
    process.env.ALTMETRIC_EXPLORER_API_KEY!
  );

  // Find CRISPR research cited in policies
  const policyPapers = await explorer.getPolicyCitedResearch('CRISPR', 2);

  console.log(`Found ${policyPapers.length} CRISPR papers cited in policies:`);
  for (const paper of policyPapers.slice(0, 5)) {
    console.log(`  ${paper.title}`);
    console.log(`    Policy citations: ${paper.cited_by_policies_count}`);
    console.log(`    Altmetric Score: ${paper.score}`);
  }
}

// Run examples
analyzeResearcherImpact();
findPolicyRelevantResearch();
```

---

## 5. Vault Storage Schema

### 5.1 Directory Structure

```
vault/
  altmetric-scores/            # Altmetric data for research outputs
    *.md                       # One file per publication with altmetrics

  # Link to other sources
  openalex-works/              # Publication metadata from OpenAlex
  dimensions-publications/     # Enriched publication data from Dimensions
  orcid-profiles/              # Researcher profiles
```

### 5.2 Entity ID Prefix

```
alt_   = Altmetric data record (linked to publication)
```

### 5.3 Frontmatter Schema

**altmetric-scores/example.md:**

```yaml
---
id: alt_01HMEXZ5KZ2Q9W3N0Y7G8R6KTB
type: altmetric-score
name: "CRISPR-Cas9 Gene Editing: Media Coverage and Policy Impact"

# Identifiers (links to source publications)
altmetric_id: 123456789
doi: "10.1038/nature12345"
pmid: "98765432"
arxiv_id: null
linked_publication: "[[openalex-works/W1234567890]]"

# Publication Info
title: "CRISPR-Cas9 Gene Editing in Human Embryos"
journal: "Nature"
published_date: "2024-03-15"
authors:
  - "Jennifer Doudna"
  - "Emmanuelle Charpentier"

# Core Metrics
altmetric_score: 487
score_history:
  1d: 12
  1w: 145
  1m: 356
  3m: 465
  6m: 482
  1y: 487
  all_time: 487

# Mention Counts (by source)
twitter_mentions: 1234
facebook_mentions: 45
reddit_mentions: 23
news_mentions: 67
blog_mentions: 34
policy_citations: 8
wikipedia_citations: 3
patent_citations: 2
youtube_mentions: 5

# Total Engagement
total_mentions: 1421
unique_accounts: 1156

# Readers (Reference Managers)
mendeley_readers: 8765
citeulike_readers: 234
total_readers: 8999

# Context (Percentiles)
percentile_all_outputs: 99
percentile_journal: 98
percentile_similar_age: 99
rank_all_outputs: 45
rank_journal: 12

# Demographics (Geographic Distribution)
twitter_by_country:
  US: 456
  UK: 234
  DE: 123
  CN: 98
  JP: 87

# Cohorts (Who is Talking)
cohort_public: 65
cohort_scientists: 25
cohort_science_communicators: 5
cohort_doctors: 3
cohort_practitioners: 2

# Attention Profile
social_media_attention: 1302      # Twitter + Facebook + Reddit
traditional_media_attention: 67   # News outlets
policy_attention: 8               # Government documents
academic_attention: 8999          # Mendeley readers

# Media Coverage Details (if full access API)
top_news_outlets:
  - "New York Times"
  - "BBC News"
  - "Nature News"
  - "The Guardian"

top_policies:
  - "WHO Guidelines on Human Genome Editing"
  - "FDA Guidance on Gene Therapy"
  - "UK HFEA Policy Statement"

# URLs
altmetric_details_url: "https://www.altmetric.com/details/123456789"
badge_image_small: "https://badges.altmetric.com/?size=64&score=487&types=..."
badge_image_large: "https://badges.altmetric.com/?size=180&score=487&types=..."

# Attention Velocity
recent_attention_7d: 12
recent_attention_30d: 131
attention_trend: "stable"         # "growing", "stable", "declining"

# Last Updated
last_updated: "2024-11-15T10:30:00Z"
data_retrieved: "2024-11-15T10:30:00Z"

tags:
  - altmetric
  - high-attention
  - policy-impact
  - media-coverage
  - crispr
---

# Altmetric Analysis: CRISPR-Cas9 Gene Editing in Human Embryos

## Overview

This publication has received **exceptional public attention** with an Altmetric Score of **487**, placing it in the **top 1%** of all research outputs tracked by Altmetric.

## Attention Breakdown

### Social Media (1,302 mentions)
- **Twitter/X:** 1,234 mentions from scientists, journalists, and public
- **Facebook:** 45 shares on public pages
- **Reddit:** 23 discussions across science subreddits

### Traditional Media (67 outlets)
Major news coverage from:
- New York Times: Feature article on ethical implications
- BBC News: Interview with lead author
- Nature News: Commentary and analysis
- The Guardian: Opinion pieces and debate
- CNN, Fox News, NPR, etc.

### Policy Impact (8 citations)
Cited in government policy documents:
1. **WHO Guidelines on Human Genome Editing (2024)**
   - Direct citation in ethics section
   - Informed international policy framework

2. **FDA Guidance on Gene Therapy**
   - Referenced in safety considerations
   - Shaped regulatory approach

3. **UK HFEA Policy Statement**
   - Cited in licensing decisions
   - Influenced UK regulatory stance

### Academic Impact (8,999 Mendeley readers)
- High academic interest (will translate to citations over time)
- Saved by researchers across biology, medicine, ethics

### Wikipedia (3 citations)
- Cited in English Wikipedia article on CRISPR
- Cited in German Wikipedia article on Gentherapie
- Cited in Spanish Wikipedia article on Edición genética

## Geographic Distribution

Attention is globally distributed, with strong interest in:
- **United States (456 mentions):** Policy debate, ethical concerns
- **United Kingdom (234 mentions):** Regulatory discussion
- **Germany (123 mentions):** Scientific community engagement
- **China (98 mentions):** Research applications
- **Japan (87 mentions):** Technology development

## Who is Talking?

- **65% General Public:** Broad societal interest and concern
- **25% Scientists:** Academic discussion and peer commentary
- **5% Science Communicators:** Explainer content and public education
- **3% Medical Doctors:** Clinical implications
- **2% Industry Practitioners:** Commercial applications

## Attention Timeline

- **Day 1:** Immediate Twitter spike (12 mentions) following publication
- **Week 1:** Rapid growth (145 total) as news outlets pick up story
- **Month 1:** Peak attention (356 total) with policy debates
- **Month 3:** Sustained coverage (465 total) as policies developed
- **6 months:** Stable attention (482 total)
- **1 year:** Continued relevance (487 total)

## Sales Intelligence Insights

### High-Value Signals:
1. **Top 1% Attention:** Researcher/lab is highly influential
2. **Policy Impact:** Research translates to real-world applications (grant funding likely)
3. **Media Savvy:** Researcher comfortable with public communication (good for testimonials)
4. **International Reach:** Global collaboration opportunities
5. **Sustained Attention:** Not a one-time viral hit, lasting significance

### Recommended Actions:
- **Priority: CRITICAL** - Key opinion leader
- **Outreach:** Reference media coverage and policy impact
- **Positioning:** Tools for high-impact, translational research
- **Testimonial Target:** Excellent spokesperson due to media experience
- **Partnership:** Potential for co-marketing, case studies

### Risk Factors:
- **Controversy:** Ethical debates = proceed with sensitivity
- **High Profile:** Researcher likely receives many solicitations = personalization critical

---

*Altmetric data retrieved: 2024-11-15*
*Next update: 2024-11-22 (weekly refresh recommended)*
```

---

## 6. Sales Intelligence Use Cases

### 6.1 High-Impact Researcher Scoring

**Composite Score Combining Citations + Altmetrics:**

```python
def calculate_comprehensive_impact_score(researcher_data):
    """
    Calculate multi-dimensional impact score
    Combines traditional citations with alternative metrics
    """

    score = 0

    # Traditional academic impact (from OpenAlex/Dimensions)
    citation_count = researcher_data['citations']['total']
    h_index = researcher_data['citations']['h_index']

    score += min(citation_count / 100, 50)  # Max 50 points for citations
    score += min(h_index * 2, 30)           # Max 30 points for h-index

    # Altmetric attention (public engagement)
    avg_altmetric = researcher_data['altmetrics']['average_score']
    high_attention_papers = researcher_data['altmetrics']['papers_over_50']

    score += min(avg_altmetric / 2, 40)     # Max 40 points for avg attention
    score += high_attention_papers * 5      # 5 points per high-attention paper

    # Policy impact (research translation)
    total_policy_citations = researcher_data['altmetrics']['total_policy_citations']

    score += total_policy_citations * 10    # 10 points per policy citation (rare, valuable)

    # Media coverage (public visibility)
    total_news_mentions = researcher_data['altmetrics']['total_news_mentions']

    score += min(total_news_mentions, 50)   # Max 50 points for news coverage

    # Funding (budget availability)
    total_funding = researcher_data['grants']['total_funding_usd']
    active_grants = researcher_data['grants']['active_count']

    score += min(total_funding / 100000, 40)  # Max 40 points for funding
    score += active_grants * 5                # 5 points per active grant

    return min(score, 350)  # Cap at 350 points


# Example usage
researcher = {
    'name': 'Dr. Jane Smith',
    'citations': {
        'total': 12543,
        'h_index': 45
    },
    'altmetrics': {
        'average_score': 68,
        'papers_over_50': 12,
        'total_policy_citations': 8,
        'total_news_mentions': 34
    },
    'grants': {
        'total_funding_usd': 5000000,
        'active_count': 3
    }
}

score = calculate_comprehensive_impact_score(researcher)
print(f"Comprehensive Impact Score: {score}/350")

# Categorize
if score > 250:
    priority = "CRITICAL - Key Opinion Leader"
elif score > 200:
    priority = "HIGH - Influential Researcher"
elif score > 150:
    priority = "MEDIUM - Established Researcher"
else:
    priority = "LOW - Early Career / Niche"

print(f"Sales Priority: {priority}")
```

### 6.2 Policy-Engaged Researcher Identification

**Find researchers whose work influences government policy:**

```python
import pandas as pd

def identify_policy_engaged_researchers(altmetric_data):
    """
    Identify researchers with policy impact
    These researchers are translating research to real-world applications
    """

    # Filter to papers with policy citations
    policy_papers = [
        paper for paper in altmetric_data
        if paper.get('cited_by_policies_count', 0) > 0
    ]

    # Group by researcher
    researcher_policy_impact = {}

    for paper in policy_papers:
        for author in paper['authors']:
            author_name = f"{author['first_name']} {author['last_name']}"

            if author_name not in researcher_policy_impact:
                researcher_policy_impact[author_name] = {
                    'papers_with_policy_citations': 0,
                    'total_policy_citations': 0,
                    'citing_organizations': set(),
                    'example_policies': []
                }

            researcher_policy_impact[author_name]['papers_with_policy_citations'] += 1
            researcher_policy_impact[author_name]['total_policy_citations'] += paper['cited_by_policies_count']

            # Track which organizations cite their work (if available from full API)
            if 'posts' in paper and 'policies' in paper['posts']:
                for policy in paper['posts']['policies']:
                    org = policy.get('organization', 'Unknown')
                    researcher_policy_impact[author_name]['citing_organizations'].add(org)

                    if len(researcher_policy_impact[author_name]['example_policies']) < 3:
                        researcher_policy_impact[author_name]['example_policies'].append({
                            'title': policy['title'],
                            'organization': org,
                            'url': policy['url']
                        })

    # Convert to DataFrame for analysis
    df = pd.DataFrame([
        {
            'researcher': name,
            **data,
            'citing_organizations': list(data['citing_organizations'])
        }
        for name, data in researcher_policy_impact.items()
    ])

    # Sort by policy impact
    df = df.sort_values('total_policy_citations', ascending=False)

    return df

# Example usage
policy_researchers = identify_policy_engaged_researchers(altmetric_data)

print("Top 10 Policy-Engaged Researchers:")
print(policy_researchers[['researcher', 'papers_with_policy_citations', 'total_policy_citations', 'citing_organizations']].head(10))

# These researchers are prime targets for:
# - Grant-funded tools (they receive policy-relevant funding)
# - Translational research products
# - Government/institutional sales
# - Case studies and testimonials (policy impact = credibility)
```

### 6.3 Media-Savvy Researcher Identification

**Find researchers comfortable with public communication:**

```python
def identify_media_savvy_researchers(altmetric_data):
    """
    Identify researchers with strong media presence
    These researchers are:
    - Comfortable with public communication
    - Visible in their field
    - Good candidates for testimonials, case studies, webinars
    """

    # Calculate media engagement for each researcher
    researcher_media_profile = {}

    for paper in altmetric_data:
        if paper.get('cited_by_msm_count', 0) > 0:  # Mainstream media mentions
            for author in paper['authors']:
                author_name = f"{author['first_name']} {author['last_name']}"

                if author_name not in researcher_media_profile:
                    researcher_media_profile[author_name] = {
                        'papers_with_news_coverage': 0,
                        'total_news_mentions': 0,
                        'top_outlets': set(),
                        'example_articles': []
                    }

                researcher_media_profile[author_name]['papers_with_news_coverage'] += 1
                researcher_media_profile[author_name]['total_news_mentions'] += paper['cited_by_msm_count']

                # Track which outlets covered their work (if full API access)
                if 'posts' in paper and 'msm' in paper['posts']:
                    for news in paper['posts']['msm']:
                        outlet = news.get('outlet', {}).get('name', 'Unknown')
                        researcher_media_profile[author_name]['top_outlets'].add(outlet)

                        if len(researcher_media_profile[author_name]['example_articles']) < 3:
                            researcher_media_profile[author_name]['example_articles'].append({
                                'title': news['title'],
                                'outlet': outlet,
                                'url': news['url']
                            })

    # Convert to DataFrame
    df = pd.DataFrame([
        {
            'researcher': name,
            **data,
            'top_outlets': list(data['top_outlets'])
        }
        for name, data in researcher_media_profile.items()
    ])

    # Filter to researchers with significant media presence
    df = df[df['total_news_mentions'] >= 5]  # At least 5 news mentions
    df = df.sort_values('total_news_mentions', ascending=False)

    return df

# Example usage
media_savvy = identify_media_savvy_researchers(altmetric_data)

print("Top 10 Media-Savvy Researchers:")
print(media_savvy[['researcher', 'papers_with_news_coverage', 'total_news_mentions', 'top_outlets']].head(10))

# These researchers are excellent for:
# - Customer testimonials (comfortable on camera/quotes)
# - Webinar speakers
# - Conference presentations
# - Co-marketing opportunities
# - Press releases and PR
```

### 6.4 Trending Topic Detection

**Identify emerging research areas via attention spikes:**

```python
from datetime import datetime, timedelta
import numpy as np

def detect_trending_topics(altmetric_data, lookback_days=30):
    """
    Detect research topics with recent attention spikes
    Identifies emerging areas before they become mainstream
    """

    cutoff_date = datetime.now() - timedelta(days=lookback_days)
    cutoff_timestamp = int(cutoff_date.timestamp())

    trending_papers = []

    for paper in altmetric_data:
        # Check if paper has recent attention
        if paper.get('last_updated', 0) < cutoff_timestamp:
            continue

        # Calculate attention velocity (recent vs historical)
        score_current = paper['score']
        score_30d_ago = paper.get('history', {}).get('1m', 0)
        score_7d_ago = paper.get('history', {}).get('1w', 0)

        # Velocity calculations
        growth_30d = score_current - score_30d_ago
        growth_7d = score_current - score_7d_ago

        # Flag papers with sudden spikes
        if growth_7d > 20 or (growth_30d > 50 and growth_7d > 10):
            trending_papers.append({
                'title': paper['title'],
                'doi': paper.get('doi'),
                'score': score_current,
                'growth_7d': growth_7d,
                'growth_30d': growth_30d,
                'velocity': growth_7d / 7 if growth_7d > 0 else 0,  # Points per day
                'topics': paper.get('subjects', []),
                'twitter': paper.get('cited_by_tweeters_count', 0),
                'news': paper.get('cited_by_msm_count', 0)
            })

    # Sort by velocity (fastest-growing)
    trending_papers.sort(key=lambda x: x['velocity'], reverse=True)

    return trending_papers

# Example usage
trending = detect_trending_topics(altmetric_data, lookback_days=30)

print("🔥 Trending Research Topics (Last 30 Days):")
for paper in trending[:10]:
    print(f"\n{paper['title']}")
    print(f"  Score: {paper['score']} (+{paper['growth_7d']} in 7d, +{paper['growth_30d']} in 30d)")
    print(f"  Velocity: {paper['velocity']:.1f} points/day")
    print(f"  Twitter: {paper['twitter']}, News: {paper['news']}")
    print(f"  Topics: {', '.join(paper['topics'][:3])}")

# Sales intelligence value:
# - Early identification of hot topics
# - Develop features for emerging areas before competitors
# - Target researchers in trending areas
# - Create timely content marketing
```

---

## 7. Integration with Other Data Sources

### 7.1 Recommended Data Flow

```
Step 1: Identity Resolution
  └─> ORCID API (free)
      └─> Get researcher name, ORCID iD

Step 2: Publication Discovery
  └─> OpenAlex API (free)
      └─> Get all publications with DOIs

Step 3: Altmetric Enrichment
  └─> Altmetric API (free researcher / paid institutional)
      └─> For each DOI, get altmetrics data
      └─> Calculate aggregate attention metrics

Step 4: Cross-Source Enrichment
  └─> Dimensions API (paid)
      └─> Get grants, patents, clinical trials
  └─> NIH Reporter API (free)
      └─> Get US federal grants

Step 5: Comprehensive Profile
  └─> Combine all data sources
      └─> Academic impact (citations)
      └─> Public engagement (altmetrics)
      └─> Funding (grants)
      └─> Translation (patents, policy)
```

### 7.2 Complementary Data Sources

| Data Source | What It Adds | Altmetric Complements With |
|-------------|--------------|----------------------------|
| **OpenAlex** | Publications, citations, collaborations | Public attention, media coverage |
| **Dimensions** | Grants, patents, cross-entity links | Policy impact, Wikipedia, news |
| **PubMed** | Biomedical publications, MeSH terms | Clinical relevance signals |
| **NIH Reporter** | US federal grants, project details | Policy citations from NIH |
| **ORCID** | Researcher identity, verified outputs | Social engagement, media coverage |
| **Google Scholar** | Comprehensive citations | Altmetric complements with non-academic attention |
| **ResearchGate** | Social engagement within academia | Public engagement beyond academia |

**Key Insight:** Traditional citations measure academic impact (scholars citing scholars). Altmetrics measure **societal impact** (practitioners, policymakers, public engaging with research).

---

## 8. Limitations and Ethical Considerations

### 8.1 What Altmetrics DON'T Measure

**Not a Citation Replacement:**
- Altmetrics measure attention, not quality
- High attention ≠ good science (can be controversial, retracted)
- Low attention ≠ bad science (niche topics have small audiences)

**Coverage Gaps:**
- Pre-2011 research has limited altmetrics (Altmetric founded 2011)
- Non-English research underrepresented in Twitter/news
- Humanities/social sciences less represented than STEM

**Gaming Potential:**
- Researchers can artificially boost scores (self-promotion, bots)
- Institutions may pressure researchers to "optimize for alt metrics"
- Commercial interests can manipulate attention

### 8.2 Interpreting Attention Context

**Positive Attention vs Controversy:**
- High score may indicate:
  - ✅ Breakthrough research (positive)
  - ⚠️ Controversial claims (negative)
  - ⚠️ Retraction or fraud (very negative)
- **Always read the mentions**, don't just trust the score

**Viral ≠ Valuable:**
- Some papers go viral for wrong reasons (sensational claims, methodological flaws)
- Sustained, multi-source attention > Twitter spike

**Field Differences:**
- Clinical medicine: Higher average scores (public health relevance)
- Physics/math: Lower average scores (specialized audience)
- **Compare within field**, not across disciplines

### 8.3 Privacy and Data Ethics

**Researcher Privacy:**
- Twitter mentions are public data, but bulk collection may feel invasive
- Some researchers don't want their social media activity tracked
- Respect opt-out requests

**Data Licensing:**
- Altmetric data is proprietary (owned by Digital Science)
- API terms prohibit redistribution or creating derivative products
- Respect commercial boundaries

**Bias in Data:**
- English-language bias (Twitter, news)
- Geographic bias (US/UK/Europe overrepresented)
- Platform bias (Twitter users ≠ all researchers)

---

## 9. Summary and Recommendations

### 9.1 Key Takeaways

**Altmetric Value:**
- ✅ Tracks public engagement beyond academia
- ✅ Provides early signals (days/weeks vs years for citations)
- ✅ Identifies policy impact (research translation)
- ✅ Measures media visibility (high-profile researchers)
- ✅ FREE for academic researchers (6-month access)
- ✅ Complements traditional citations (holistic impact view)

**Altmetric Limitations:**
- ❌ Not a quality metric (attention ≠ scientific rigor)
- ❌ Can be gamed (self-promotion, bots)
- ❌ Coverage varies by field (clinical > physics)
- ❌ Paid API required for institutional use (beyond researcher trial)
- ❌ Historical data limited (2011+)

**Best Use Cases:**
1. **Researcher Prioritization:** High altmetric + high citations = influential + accessible
2. **Policy-Engaged Targeting:** Policy citations = translation focus = grant-funded
3. **Media-Savvy Identification:** News coverage = comfortable with public communication
4. **Trending Topic Detection:** Attention spikes = emerging opportunities
5. **Comprehensive Impact Assessment:** Combine with citations for holistic view

### 9.2 Integration Recommendations

**Tier 1 (Essential - Free/Low-Cost):**
- ✅ ORCID (identity)
- ✅ OpenAlex (publications, citations)
- ✅ Altmetric (public engagement) - free researcher access or paid institutional
- ✅ NIH Reporter (US grants)

**Tier 2 (Enhanced - Paid):**
- ✅ Dimensions (cross-entity linking, international grants)
- ✅ Altmetric Explorer API (institutional subscription for advanced queries)

**Tier 3 (Supplementary - Manual):**
- ✅ ResearchGate (social signals, manual observation)
- ✅ Google Scholar (citation checking)

**Total Cost:**
- Free tier: $0/year (researcher trial for 6 months)
- Institutional: $5K-20K/year (depending on institution size)
- Enterprise: $20K-100K/year (unlimited access, Explorer API, support)

**ROI:**
- Early identification of high-impact researchers
- Policy-engaged researcher targeting (higher conversion)
- Media-savvy researchers (testimonials, case studies)
- Trending topic detection (market opportunities)

### 9.3 Final Recommendation

**Use Altmetric as a complementary data layer**, not a replacement for traditional metrics:

1. **Start with ORCID + OpenAlex** (free, comprehensive publications)
2. **Enrich with Altmetric** (public engagement, policy impact)
3. **Score researchers** on combined academic + societal impact
4. **Prioritize policy-engaged and media-savvy researchers** (higher ROI)
5. **Monitor trending topics** for early market opportunities

**Request free researcher access** (6 months) to evaluate value before committing to institutional subscription. For academic CRM targeting researchers, Altmetric provides unique intelligence not available from citation databases alone.

---

**Document Created:** 2024-11-15
**Last Updated:** 2024-11-15
**Research Sources:** Altmetric official documentation, API docs, academic literature on altmetrics, comparative studies (Altmetric vs PlumX)
**Next Document:** #17 - Semantic Scholar or Europe PMC
