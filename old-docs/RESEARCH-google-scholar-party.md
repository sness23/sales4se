# RESEARCH: Google Scholar for Party/Scholar Targeting

## Overview

**Google Scholar** is the world's largest and most comprehensive academic search engine, indexing **over 400 million scholarly documents** including journal articles, theses, books, preprints, abstracts, court opinions, and patents. Launched in 2004, Google Scholar provides **FREE, universal access** to academic literature with superior coverage compared to subscription databases. While Google doesn't provide an official API, the platform remains **critically important** for research intelligence due to its unmatched breadth, author profile pages, citation metrics, and real-time updates.

### Why Google Scholar Matters for Sales Intelligence

1. **Unmatched Coverage**: 400M+ documents vs OpenAlex 250M vs Scopus 90M vs WoS 85M - **50% larger than next competitor**
2. **Free Access**: No subscription, no API keys, universally accessible
3. **Comprehensive Citation Data**: Best forward citation coverage (papers citing your target)
4. **Author Profiles**: Self-curated profiles with h-index, i10-index, total citations
5. **Real-Time Updates**: Fastest indexing (days vs weeks/months for Scopus/WoS)
6. **Gray Literature**: Includes preprints, theses, conference papers, reports (not just journals)
7. **Institutional Affiliations**: Author profiles show current & historical affiliations
8. **Collaboration Networks**: Co-author lists reveal research partnerships
9. **Research Interests**: Self-reported research areas from author profiles
10. **Alerts**: Track specific authors, topics, or citations (competitive intelligence)

### Google Scholar vs. Other Databases

| Dimension | Google Scholar | OpenAlex | Scopus | Web of Science |
|-----------|----------------|----------|--------|----------------|
| **Coverage** | 400M+ documents | 250M works | ~90M | ~85M |
| **Cost** | FREE | FREE | $20K-$100K+/year | $50K-$150K+/year |
| **Official API** | ❌ None | ✅ Yes (free) | ✅ Yes (paid) | ✅ Yes (paid) |
| **Access Method** | Web scraping (gray area) | REST API | REST API | REST API |
| **Update Speed** | Days (fastest) | Daily | Weekly | Monthly |
| **Gray Literature** | Extensive (preprints, theses) | Good | Limited | Very limited |
| **Author Profiles** | ✅ Self-managed, rich | ✅ Auto-generated | ✅ Auto-generated | ✅ Auto-generated |
| **Citation Tracking** | Best forward coverage | Good | Good | Excellent (curated) |
| **H-index** | Yes (profile pages) | Yes (API) | Yes (API) | Yes (API) |
| **Geographic Bias** | Least biased (global) | Low bias | STEM bias | Western bias |
| **Full-Text Access** | Links to publisher/OA | OA URLs | Limited | Limited |
| **Alerts** | ✅ Email alerts | ❌ | ✅ (paid) | ✅ (paid) |
| **Ease of Use** | Very easy (web interface) | API (technical) | API (technical) | API (technical) |

**Sales Strategy**: Use Google Scholar for:
- **Breadth**: Discovering researchers not indexed in Scopus/WoS (especially non-Western, early career)
- **Speed**: Real-time tracking of new publications (days vs weeks)
- **Author Intel**: Profile pages with self-reported interests, affiliations, h-index
- **Forward Citations**: Most comprehensive "who cites this paper" data
- **Competitive Intelligence**: Set up alerts to monitor competitors' publications

Use OpenAlex/Scopus/WoS for:
- **Programmatic Access**: Official APIs for bulk data retrieval
- **Structured Data**: Clean, normalized metadata
- **Institutional Analytics**: Department-level aggregation
- **Reproducibility**: Stable identifiers, versioned datasets

### Key Google Scholar Statistics (2025)

- **Total Documents**: 400+ million scholarly documents
- **Daily Indexing**: Thousands of new papers daily
- **Author Profiles**: 50+ million (opt-in, self-managed)
- **Languages**: Multilingual (English, Chinese, Spanish, Portuguese, etc.)
- **Document Types**: Journal articles, books, preprints, theses, conference papers, patents, court opinions
- **Coverage Start**: Varies (some sources back to 1700s)
- **Citation Database**: Largest (includes books, gray literature)
- **API**: ❌ No official API (web scraping required)

## Important: No Official API

**CRITICAL LIMITATION**: Google Scholar does **NOT provide an official API**. Accessing data programmatically requires **web scraping**, which exists in a legal/ethical gray area:

### Legal & Ethical Considerations

**Google's Terms of Service:**
- Prohibits automated access (section 5.3)
- Prohibits scraping without permission
- Can block IPs that scrape aggressively

**Legal Reality:**
- **Publicly accessible data** = scraping generally legal (US court precedent: hiQ Labs v. LinkedIn)
- **Academic/research use** = typically tolerated (educational fair use)
- **Commercial use at scale** = riskier (potential TOS violation)
- **No explicit prosecution** of scholarly scraping to date

**Best Practices:**
1. **Rate Limiting**: 1-3 second delays between requests (be polite)
2. **User-Agent**: Identify your bot honestly
3. **Respect robots.txt**: Check allowed/disallowed paths
4. **Use Proxies**: Rotate IPs to avoid blocks (residential proxies work best)
5. **Caching**: Store results locally, don't re-scrape
6. **Alternative First**: Try OpenAlex/CrossRef first (official APIs)

**Recommendation for Production:**
- **Small-scale**: Use `scholarly` Python library with proxies (educational/research)
- **Medium-scale**: Use ScraperAPI/Oxylabs ($50-$100/month) with `scholarly`
- **Large-scale**: Use OpenAlex API (free, unlimited, legal) + supplement with selective Google Scholar scraping for missing authors

### Risk Mitigation

```python
# Example: Check if author is in OpenAlex first, fallback to Google Scholar
def get_author_data(author_name):
    # Try OpenAlex first (free, legal, unlimited)
    openalex_author = search_openalex_author(author_name)
    if openalex_author and openalex_author['works_count'] > 10:
        return {'source': 'openalex', 'data': openalex_author}

    # Fallback to Google Scholar (scraping, rate-limited)
    time.sleep(3)  # Polite delay
    scholar_author = scholarly.search_author(author_name)
    return {'source': 'google_scholar', 'data': scholar_author}
```

## Data Categories

Google Scholar provides **8 major data categories** (via web scraping):

### 1. Author Profiles

Self-managed researcher profiles with career metrics.

**Fields (from profile page):**
- `name` - Author name
- `affiliation` - Current institutional affiliation
- `email_domain` - Email domain (e.g., "@stanford.edu")
- `interests` - Self-reported research interests (keywords)
- `url_picture` - Profile photo URL
- `citedby` - Total citations (all-time)
- `citedby5y` - Citations (last 5 years)
- `hindex` - H-index (all-time)
- `hindex5y` - H-index (last 5 years)
- `i10index` - i10-index (all-time): papers with 10+ citations
- `i10index5y` - i10-index (last 5 years)
- `cites_per_year` - Dict of {year: citation_count}
- `coauthors` - List of co-author profile objects
- `publications` - List of publication objects
- `scholar_id` - Unique Google Scholar ID (e.g., "AbCdEfGhIjK")
- `homepage` - Personal/lab website URL

**Example Profile Data (via scholarly library):**
```python
{
  'container_type': 'Author',
  'filled': [],
  'scholar_id': 'EmD_lTEAAAAJ',
  'source': 'AUTHOR_PROFILE_PAGE',
  'name': 'Jennifer A. Doudna',
  'affiliation': 'Professor, UC Berkeley',
  'email_domain': '@berkeley.edu',
  'interests': ['CRISPR', 'RNA biology', 'gene editing', 'structural biology'],
  'citedby': 267543,
  'citedby5y': 142876,
  'hindex': 187,
  'hindex5y': 142,
  'i10index': 467,
  'i10index5y': 398,
  'cites_per_year': {
    '2015': 12456,
    '2016': 18932,
    '2017': 24567,
    '2018': 28943,
    '2019': 32156,
    '2020': 35678,
    '2021': 38234,
    '2022': 40123,
    '2023': 42567,
    '2024': 45123
  },
  'coauthors': [
    {'name': 'Emmanuelle Charpentier', 'scholar_id': 'XYZ123ABC', 'affiliation': 'Max Planck Institute'},
    {'name': 'Samuel H. Sternberg', 'scholar_id': 'ABC456DEF', 'affiliation': 'Columbia University'}
  ],
  'publications': [ /* list of publication objects */ ],
  'homepage': 'https://doudnalab.org'
}
```

**Sales Intelligence from Author Profiles:**

1. **Impact Metrics**:
   - High `citedby` (>10K) = influential researcher, opinion leader
   - High `hindex` (>50) = sustained productivity + impact
   - Rapid `citedby5y` growth = rising star, hot research area

2. **Career Stage**:
   - Low `hindex` + recent publications = early career (grad student, postdoc)
   - High `hindex` + many publications = established PI (budget authority)

3. **Research Focus**:
   - `interests` = self-reported keywords → product targeting
   - Example: ["single-cell RNA-seq", "spatial transcriptomics"] → 10x Genomics customer

4. **Institutional Affiliation**:
   - `affiliation` + `email_domain` = current institution
   - Track affiliation changes (job moves = lab relocation = major purchasing)

5. **Collaboration Network**:
   - `coauthors` = research partnerships, multi-site opportunities
   - Prolific collaborators (many co-authors) = hub researchers, networked

6. **Productivity Trends**:
   - `cites_per_year` = acceleration indicates hot topic adoption
   - Flat/declining citations = stale research area or career transition

**Example Analysis:**
```python
def analyze_author_opportunity(author):
    score = 0
    signals = []

    # Impact
    if author['citedby'] > 50000:
        score += 40
        signals.append("Highly influential (50K+ citations)")
    elif author['citedby'] > 10000:
        score += 25
        signals.append("Influential (10K+ citations)")

    # H-index (sustained impact)
    if author['hindex'] > 100:
        score += 30
        signals.append(f"H-index: {author['hindex']} (top tier)")
    elif author['hindex'] > 50:
        score += 20

    # Recent activity (5-year metrics)
    if author['citedby5y'] > 20000:
        score += 20
        signals.append("Very active (20K+ recent citations)")

    # Growth trajectory
    years = sorted(author['cites_per_year'].keys())
    if len(years) >= 3:
        recent_avg = sum([author['cites_per_year'][y] for y in years[-3:]]) / 3
        older_avg = sum([author['cites_per_year'][y] for y in years[-6:-3]]) / 3
        if recent_avg > older_avg * 1.5:
            score += 15
            signals.append("Rapid growth (50%+ citation increase)")

    # Collaboration network
    if len(author.get('coauthors', [])) > 10:
        score += 10
        signals.append(f"{len(author['coauthors'])} co-authors (networked)")

    return score, signals
```

### 2. Publications (Papers)

Individual scholarly works linked from author profiles or search results.

**Fields:**
- `bib` - Bibliographic data object:
  - `title` - Paper title
  - `author` - Author string (comma-separated)
  - `pub_year` - Publication year
  - `venue` - Journal/conference name
  - `abstract` - Abstract text (if available)
- `num_citations` - Total citations
- `citedby_url` - URL to "cited by" results page
- `url_scholarbib` - URL to BibTeX export
- `author_id` - List of author Google Scholar IDs
- `pub_url` - URL to full-text (publisher or OA)
- `filled` - Boolean (full data fetched or not)

**Example Publication Data:**
```python
{
  'container_type': 'Publication',
  'source': 'AUTHOR_PUBLICATION_ENTRY',
  'bib': {
    'title': 'A programmable dual-RNA-guided DNA endonuclease in adaptive bacterial immunity',
    'author': 'M Jinek, K Chylinski, I Fonfara, M Hauer, JA Doudna, E Charpentier',
    'pub_year': '2012',
    'venue': 'Science',
    'abstract': 'The RNA-guided Cas9 nuclease from the microbial clustered regularly interspaced short palindromic repeats (CRISPR) adaptive immune system can be programmed to cleave DNA in a sequence-specific manner...'
  },
  'num_citations': 18234,
  'citedby_url': 'https://scholar.google.com/scholar?cites=...',
  'url_scholarbib': 'https://scholar.google.com/scholar?...',
  'author_id': ['EmD_lTEAAAAJ', 'OtherAuthorID'],
  'pub_url': 'https://doi.org/10.1126/science.1225829',
  'filled': False
}
```

**Sales Intelligence:**
- **High `num_citations`**: Foundational papers = influential authors
- **Recent papers** (`pub_year` 2023-2024): Active researchers, current projects
- **Venue**: Top journals (Science, Nature, Cell) = well-funded labs
- **Abstract text mining**: Methods, instruments, software mentions

### 3. Citation Network

Papers citing a given paper (forward citations) - Google Scholar's strength.

**Access:**
- Via `citedby_url` from publication object
- Scrape results page for list of citing papers

**Data:**
- List of papers that cite the target paper
- Title, authors, year, venue of citing papers
- Recursive citation tracking possible

**Sales Intelligence:**
- **Citation velocity**: Papers cited rapidly (100+ citations in <2 years) = hot technology
- **Citing authors**: Identify adopters of specific method/technology
- **Application domains**: Where is this technique being applied?

**Example: Track CRISPR Adoption**:
```python
# Get foundational CRISPR paper
crispr_paper = search_publication("programmable dual-RNA-guided DNA endonuclease")

# Get papers citing it
citing_papers = get_citing_papers(crispr_paper['citedby_url'])

# Analyze citing authors
citing_authors = []
for paper in citing_papers:
    for author in paper['authors']:
        citing_authors.append(author)

# These authors are CRISPR adopters = target audience for CRISPR reagents/tools
```

### 4. Co-Authors

Collaboration network from author profiles.

**Fields:**
- `name` - Co-author name
- `scholar_id` - Co-author Google Scholar ID
- `affiliation` - Co-author institution

**Sales Intelligence:**
- **Hub Researchers**: Authors with many co-authors = network influencers
- **Multi-Institutional**: Co-authors at different institutions = collaborative projects, multi-site deals
- **Industry Partnerships**: Co-authors with industry affiliations = commercialization

### 5. Research Interests (Keywords)

Self-reported research areas from author profiles.

**Format:** List of keyword strings

**Example:**
```python
interests = ['CRISPR', 'RNA biology', 'gene editing', 'structural biology', 'protein engineering']
```

**Sales Intelligence:**
- **Precision Targeting**: Match interests to product keywords
  - "single-cell RNA-seq" → 10x Genomics, Illumina
  - "mass spectrometry" → Thermo, Agilent
  - "flow cytometry" → BD Biosciences
- **Topic Clustering**: Group researchers by shared interests
- **Emerging Fields**: Track new interest keywords (e.g., "spatial transcriptomics" growth)

### 6. Institutional Affiliation

Current institution from author profile.

**Fields:**
- `affiliation` - Institution name string
- `email_domain` - Email domain (e.g., "@mit.edu")

**Challenges:**
- **User-Entered**: Not standardized (e.g., "MIT" vs "Massachusetts Institute of Technology")
- **Not Always Current**: Authors may not update profiles after job changes
- **Parsing Required**: Extract institution from free-form string

**Sales Intelligence:**
- **Account Assignment**: Map authors to institutions for territory management
- **Affiliation Changes**: Track job moves (compare profile snapshots over time)
  - Change from postdoc → faculty = new lab setup = major purchasing window
- **Email Domain Cross-Reference**: Use domain to validate institution
  - `@stanford.edu` → Stanford University
  - `@gene.com` → Genentech (industry)

### 7. Metrics and Indices

Citation-based impact metrics from author profiles.

**H-Index:**
- Definition: An author with h-index of H has H papers cited at least H times each
- Example: H-index of 50 = 50 papers with 50+ citations each
- Indicates sustained productivity + impact

**i10-Index:**
- Definition: Number of publications with at least 10 citations
- Less stringent than h-index
- Useful for early-career researchers

**5-Year Metrics:**
- `hindex5y`, `i10index5y`, `citedby5y` = recent impact (vs. all-time legacy)

**Sales Intelligence:**

| H-Index | Career Stage | Sales Approach |
|---------|--------------|----------------|
| <10 | Graduate student, early postdoc | Consumables, low-cost tools |
| 10-20 | Postdoc, assistant professor | Research tools, pilot equipment |
| 20-40 | Assistant/associate professor | Core equipment, established lab |
| 40-70 | Full professor, established PI | High-end systems, site licenses |
| 70-100 | Distinguished professor, leader | Enterprise solutions, partnerships |
| 100+ | Top-tier scientist, opinion leader | Co-marketing, advisory boards |

### 8. Publication Timeline

Years of publication activity (from profile or search results).

**Derived Field:**
- `pub_years` - List of years with publications

**Sales Intelligence:**
- **Productivity Gaps**: Multi-year gaps may indicate career transitions, lab moves, sabbaticals
- **Ramp-Up**: Increasing publication rate = growing lab, hiring, scaling up
- **Decline**: Decreasing rate = possible retirement, career shift, administrative duties

## Access Methods

### Option 1: scholarly Python Library (Recommended)

**GitHub:** https://github.com/scholarly-python-package/scholarly
**PyPI:** `pip install scholarly`

**Installation:**
```bash
pip install scholarly
```

**Basic Usage:**
```python
from scholarly import scholarly

# Search for author
search_query = scholarly.search_author('Jennifer Doudna')
author = next(search_query)

# Fill complete author data
author = scholarly.fill(author)

print(f"Name: {author['name']}")
print(f"Affiliation: {author['affiliation']}")
print(f"Interests: {author['interests']}")
print(f"Citations: {author['citedby']}")
print(f"H-index: {author['hindex']}")
print(f"Publications: {len(author['publications'])}")

# Get first publication
pub = author['publications'][0]
pub_filled = scholarly.fill(pub)
print(f"\nFirst publication: {pub_filled['bib']['title']}")
print(f"Citations: {pub_filled['num_citations']}")
```

**Using Proxies (Recommended):**
```python
from scholarly import scholarly, ProxyGenerator

# Set up proxy (to avoid IP blocks)
pg = ProxyGenerator()
pg.FreeProxies()  # Or pg.Tor() or pg.ScraperAPI(api_key)
scholarly.use_proxy(pg)

# Now scrape safely
author = next(scholarly.search_author('Jane Smith'))
```

**Search Publications:**
```python
# Search by keywords
search_query = scholarly.search_pubs('CRISPR gene editing')
for i in range(10):
    pub = next(search_query)
    print(f"{pub['bib']['title']} ({pub['bib']['pub_year']})")
    print(f"  Citations: {pub['num_citations']}")
```

### Option 2: Scraping with ScraperAPI/Oxylabs

**For Production/Scale**, use commercial scraping services:

**ScraperAPI** ($49/month for 100K requests):
```python
from scholarly import scholarly, ProxyGenerator

pg = ProxyGenerator()
pg.ScraperAPI('YOUR_SCRAPER_API_KEY')
scholarly.use_proxy(pg)

# Now scrape at scale safely
```

**Oxylabs** ($100+/month, enterprise):
- Residential proxies
- CAPTCHA solving
- JavaScript rendering

### Option 3: Google Scholar Alerts (Manual Intelligence)

**Set Up Alerts** (via web interface):
1. Search Google Scholar for topic/author
2. Click "Create alert" in sidebar
3. Receive email notifications for new results

**Use Cases:**
- Monitor competitor publications
- Track specific research topics
- Follow prolific authors
- Competitive intelligence (free, automated)

## Python Code Examples

### Complete Author Analysis

```python
from scholarly import scholarly, ProxyGenerator
import time
import pandas as pd
from datetime import datetime

# Set up proxy
pg = ProxyGenerator()
pg.FreeProxies()
scholarly.use_proxy(pg)

def analyze_author(author_name):
    """
    Comprehensive author analysis.
    """
    # Search author
    search_query = scholarly.search_author(author_name)

    try:
        author = next(search_query)
    except StopIteration:
        print(f"Author '{author_name}' not found")
        return None

    # Fill complete profile
    print(f"Fetching profile for {author['name']}...")
    author = scholarly.fill(author)

    # Extract key metrics
    profile = {
        'name': author['name'],
        'scholar_id': author['scholar_id'],
        'affiliation': author['affiliation'],
        'email_domain': author.get('email_domain', 'N/A'),
        'interests': ', '.join(author.get('interests', [])),
        'homepage': author.get('homepage', 'N/A'),

        'total_citations': author['citedby'],
        'citations_5y': author['citedby5y'],
        'h_index': author['hindex'],
        'h_index_5y': author['hindex5y'],
        'i10_index': author['i10index'],
        'i10_index_5y': author['i10index5y'],

        'num_publications': len(author.get('publications', [])),
        'num_coauthors': len(author.get('coauthors', []))
    }

    # Calculate citation trajectory
    years = sorted(author['cites_per_year'].keys())
    if len(years) >= 3:
        recent_3y = sum([author['cites_per_year'][y] for y in years[-3:]])
        older_3y = sum([author['cites_per_year'][y] for y in years[-6:-3]]) if len(years) >= 6 else 0
        profile['citation_growth'] = ((recent_3y - older_3y) / older_3y * 100) if older_3y > 0 else 0
    else:
        profile['citation_growth'] = 0

    # Score opportunity
    score = 0
    signals = []

    if profile['total_citations'] > 50000:
        score += 40
        signals.append("Top-tier scientist (50K+ citations)")
    elif profile['total_citations'] > 10000:
        score += 25
        signals.append("Influential researcher (10K+ citations)")

    if profile['h_index'] > 100:
        score += 30
        signals.append(f"Exceptional h-index: {profile['h_index']}")
    elif profile['h_index'] > 50:
        score += 20

    if profile['citation_growth'] > 50:
        score += 15
        signals.append(f"Rapid growth: {profile['citation_growth']:.0f}% increase")

    if profile['num_coauthors'] > 20:
        score += 10
        signals.append(f"Highly networked ({profile['num_coauthors']} co-authors)")

    profile['opportunity_score'] = score
    profile['signals'] = '; '.join(signals)

    # Top publications
    pubs = author.get('publications', [])[:10]
    profile['top_publications'] = []

    for pub in pubs:
        profile['top_publications'].append({
            'title': pub['bib']['title'],
            'year': pub['bib'].get('pub_year', 'N/A'),
            'citations': pub.get('num_citations', 0)
        })

    return profile


def analyze_cohort(author_names):
    """
    Analyze multiple authors.
    """
    results = []

    for name in author_names:
        print(f"\nAnalyzing: {name}")
        profile = analyze_author(name)

        if profile:
            results.append(profile)

        time.sleep(5)  # Polite delay

    # Create DataFrame
    df = pd.DataFrame([{k: v for k, v in r.items() if k != 'top_publications'} for r in results])

    # Sort by opportunity score
    df = df.sort_values('opportunity_score', ascending=False)

    return df, results


# Example usage
if __name__ == "__main__":
    # Analyze cohort of CRISPR researchers
    crispr_researchers = [
        'Jennifer Doudna',
        'Emmanuelle Charpentier',
        'Feng Zhang',
        'George Church'
    ]

    df, detailed_results = analyze_cohort(crispr_researchers)

    print("\n" + "="*80)
    print("AUTHOR ANALYSIS SUMMARY")
    print("="*80)
    print(df[['name', 'affiliation', 'total_citations', 'h_index', 'opportunity_score']])

    print("\n" + "="*80)
    print("TOP OPPORTUNITIES")
    print("="*80)

    for result in sorted(detailed_results, key=lambda x: x['opportunity_score'], reverse=True):
        print(f"\n{result['name']} ({result['affiliation']})")
        print(f"  Score: {result['opportunity_score']}/100")
        print(f"  Citations: {result['total_citations']:,} (h-index: {result['h_index']})")
        print(f"  Interests: {result['interests']}")
        print(f"  Signals: {result['signals']}")

        print("  Top Publications:")
        for i, pub in enumerate(result['top_publications'][:3], 1):
            print(f"    {i}. {pub['title'][:60]}... ({pub['year']}, {pub['citations']} citations)")

    # Export
    df.to_csv('google_scholar_authors.csv', index=False)
    print(f"\nExported {len(df)} author profiles to google_scholar_authors.csv")
```

### Track Research Topic Adoption

```python
def track_topic_adoption(topic_keywords, years_range=range(2020, 2026)):
    """
    Track adoption of research topic over time.
    """
    results_by_year = {}

    for year in years_range:
        print(f"Searching {year}...")

        query = f"{topic_keywords} {year}"
        search_query = scholarly.search_pubs(query)

        papers = []
        for i in range(min(50, 100)):  # Fetch first 50 papers
            try:
                pub = next(search_query)
                papers.append({
                    'title': pub['bib']['title'],
                    'year': pub['bib'].get('pub_year', year),
                    'citations': pub.get('num_citations', 0),
                    'authors': pub['bib'].get('author', '')
                })
            except StopIteration:
                break

        results_by_year[year] = papers
        time.sleep(3)

    # Analyze trends
    print("\n" + "="*80)
    print(f"TOPIC ADOPTION ANALYSIS: {topic_keywords}")
    print("="*80)

    for year in years_range:
        papers = results_by_year[year]
        total_citations = sum([p['citations'] for p in papers])
        avg_citations = total_citations / len(papers) if papers else 0

        print(f"{year}: {len(papers)} papers, {total_citations:,} total citations, {avg_citations:.1f} avg citations/paper")

    return results_by_year


# Example: Track "spatial transcriptomics" adoption
spatial_tx_trends = track_topic_adoption("spatial transcriptomics", range(2018, 2025))
```

## Sales Intelligence Use Cases

### 1. Identify Early Technology Adopters
### 2. Track Competitor Activity
### 3. Monitor Job Changes (Affiliation Tracking)
### 4. Find Hub Researchers (Collaboration Networks)
### 5. Discover Rising Stars
### 6. Validate Academic Credentials

**(Similar detailed use cases as previous documents)**

## Limitations and Workarounds

### Limitations:

1. **No Official API**: Web scraping required (legal gray area)
2. **Rate Limiting**: Aggressive scraping → IP blocks, CAPTCHAs
3. **Inconsistent Data**: User-entered affiliations not standardized
4. **Opt-In Profiles**: Not all researchers have profiles
5. **Citation Inflation**: Includes self-citations, predatory journals
6. **No Bulk Download**: Must scrape iteratively (slow)
7. **Dynamic Content**: JavaScript-rendered pages (requires browser automation)

### Workarounds:

1. **Use OpenAlex First**: Free, legal, unlimited API → Google Scholar only for gaps
2. **Proxy Rotation**: Use ScraperAPI ($49/mo) or residential proxies
3. **Rate Limiting**: 3-5 second delays, respect robots.txt
4. **Cross-Reference**: Validate Google Scholar data with ORCID, OpenAlex, PubMed
5. **Caching**: Store results locally, don't re-scrape
6. **Manual Alerts**: Use Google Scholar Alerts for competitive intelligence (free, legal)

## Summary

Google Scholar is the **most comprehensive academic search engine** (400M+ documents) but **lacks an official API**. Key advantages for sales intelligence:

1. **Unmatched Coverage**: 50% larger than OpenAlex, 4x larger than Scopus/WoS
2. **Free Access**: No subscription, universally available
3. **Author Profiles**: Rich self-curated profiles with h-index, interests, co-authors
4. **Citation Tracking**: Best forward citation coverage
5. **Real-Time**: Fastest indexing (days vs weeks)
6. **Gray Literature**: Includes preprints, theses, reports (not just journals)

**Legal/Ethical Considerations**:
- ⚠️ No official API (web scraping required)
- ⚠️ TOS prohibits automated access
- ✅ Academic/research use tolerated
- ✅ Publicly accessible data (scraping generally legal)

**Recommendation**:
- **Primary**: Use OpenAlex API (free, legal, 250M works)
- **Supplement**: Google Scholar scraping (with proxies, rate limiting) for:
  - Missing authors (not in OpenAlex)
  - Real-time updates (days vs OpenAlex daily batch)
  - Self-reported interests (not in OpenAlex)
  - Competitive alerts (free email notifications)

**Cross-Source Power**: Combine Google Scholar + OpenAlex + ORCID + PubMed + NIH/NSF for complete researcher intelligence **without relying solely on scraping**.

**Vault Architecture**: Store author profiles, publications, metrics as markdown entities, link bidirectionally to ORCID profiles, OpenAlex works, grants, and patents for comprehensive intelligence.
