# RESEARCH: arXiv for Party/Scholar Targeting

## Overview

**arXiv** (pronounced "archive") is the world's premier preprint server, hosting **2.4+ million** e-prints in physics, mathematics, computer science, quantitative biology, quantitative finance, statistics, electrical engineering, systems science, and economics. Founded in 1991 and maintained by Cornell University, arXiv represents the **cutting edge of research BEFORE formal peer review** - papers appear months or years before journal publication, making it the ultimate signal for **early adopter identification and trend forecasting**.

### Why arXiv Matters for Sales Intelligence

1. **Early Adopter Identification**: Researchers posting to arXiv are innovators sharing work BEFORE publication - they adopt new methods/tools first
2. **Publication Velocity**: Frequency of submissions indicates research productivity and lab activity
3. **Trend Forecasting**: Track emerging topics (e.g., "transformer models", "CRISPR", "quantum computing") before they go mainstream
4. **Method Mining**: Abstracts mention specific software, datasets, techniques - reveals tech stack and needs
5. **Collaboration Networks**: Co-author patterns reveal research partnerships and lab structures
6. **Institutional Mapping**: Author affiliations show research strengths by institution/department
7. **Disciplinary Crossover**: Multi-category papers (e.g., cs.LG + q-bio.QM) = interdisciplinary researchers with diverse needs
8. **Free Full-Text**: Unlike journal articles, arXiv papers are freely accessible for text mining and analysis
9. **Real-Time Updates**: Daily submissions = fresh leads, not stale data from 2-year-old publications
10. **No Paywall Intelligence**: Every paper is open access - no Scopus/WoS subscription required

### arXiv vs. PubMed: Preprints vs. Published Papers

| Dimension | arXiv | PubMed |
|-----------|-------|--------|
| **Content Type** | Preprints (pre-peer review) | Published articles (peer-reviewed) |
| **Timing** | Months/years BEFORE publication | After peer review (6-18mo after submission) |
| **Coverage** | Physics, CS, math, quant-bio, stats | Biomedical, life sciences, clinical |
| **Volume** | 20K+ new papers/month | 100K+ new articles/month |
| **Access** | 100% open access | Mixed (many paywalled) |
| **Signal** | Early adopters, innovators, trends | Established methods, validated results |
| **Versions** | Multiple versions as updated | Single version (published) |
| **Authors** | Active researchers, grad students | PIs, postdocs (more senior authorship) |

**Sales Strategy**: Use arXiv for **trend identification and early adopter targeting**, PubMed for **established researcher validation and broad coverage**. ArXiv authors = innovators who will adopt your product first and evangelize it.

### Key arXiv Statistics (2025)

- **Total Papers**: 2.4+ million
- **Monthly Submissions**: ~20,000 new papers
- **Daily Submissions**: ~600-700 papers
- **Primary Archives**: 8 major subject areas
- **Categories**: 150+ specific subject categories
- **Institutions**: Authors from 10,000+ institutions globally
- **Open Access**: 100% of papers freely available
- **API Access**: Free, no authentication required
- **Bulk Metadata**: OAI-PMH harvesting for all 2.4M papers

## Data Categories

arXiv provides **9 major data categories**:

### 1. Paper Identification

Core identifiers for linking papers across systems.

**Fields:**
- `entry_id` - Full arXiv URL (e.g., "http://arxiv.org/abs/2301.12345v1")
- `arxiv_id` - Short ID (e.g., "2301.12345" or "2301.12345v1")
- `doi` - Digital Object Identifier (if published in journal later)
- `pdf_url` - Direct link to PDF (e.g., "http://arxiv.org/pdf/2301.12345v1")
- `arxiv_comment` - Journal reference, pages, figures (e.g., "7 pages, 3 figures")
- `journal_ref` - Published journal citation (if available)

**ID Format Evolution**:
- **Pre-2007**: `archive/YYMMNNN` (e.g., `hep-th/0501001`)
- **2007-2014**: `YYMM.NNNN` (e.g., `0704.0001`)
- **2015-present**: `YYMM.NNNNN` (5 digits, e.g., `1501.00001`)

**Version Tracking**:
- Papers can be updated: `2301.12345v1`, `2301.12345v2`, `2301.12345v3`
- Version 1 = initial submission (bleeding edge)
- Later versions = revisions based on feedback or journal review
- **Sales Intelligence**: Track v1 submissions for earliest adopters, later versions show iterative researchers

**Example Response (Atom XML):**
```xml
<entry>
  <id>http://arxiv.org/abs/2301.12345v1</id>
  <title>Attention Is All You Need: A Survey of Transformer Architectures</title>
  <link href="http://arxiv.org/abs/2301.12345v1" rel="alternate" type="text/html"/>
  <link title="pdf" href="http://arxiv.org/pdf/2301.12345v1" rel="related" type="application/pdf"/>
  <arxiv:doi>10.1234/example.doi</arxiv:doi>
  <arxiv:comment>15 pages, 6 figures, submitted to NeurIPS</arxiv:comment>
  <arxiv:journal_ref>NeurIPS 2023</arxiv:journal_ref>
</entry>
```

### 2. Title and Abstract

Research content - the PRIMARY source for text mining and relevance scoring.

**Fields:**
- `title` - Paper title (typically 10-20 words)
- `summary` - Abstract text (typically 100-300 words)

**Text Mining Opportunities**:

Abstracts are goldmines for identifying:
- **Methods**: "We use deep learning...", "CRISPR-Cas9 genome editing...", "quantum Monte Carlo simulations..."
- **Software**: "PyTorch", "TensorFlow", "MATLAB", "COMSOL", "RStudio", "Geneious"
- **Datasets**: "ImageNet", "COCO", "PubMed Central", "UniProt", "1000 Genomes"
- **Techniques**: "single-cell RNA sequencing", "cryo-EM", "mass spectrometry", "fMRI"
- **Hardware**: "NVIDIA A100 GPUs", "Oxford Nanopore sequencing", "HPC cluster"
- **Problems**: "limited by computational cost", "requires large-scale data storage", "lacks robust analysis tools"

**Example Abstract Analysis**:
```
Title: "Scaling Laws for Neural Language Models"
Abstract: "We study empirical scaling laws for language model performance on
the cross-entropy loss. The loss scales as a power-law with model size, dataset
size, and the amount of compute used for training. We train models ranging from
1M to 1.5B parameters on datasets from 10M to 300B tokens using up to 10^23 FLOPS..."

Extracted Signals:
- Method: neural language models, scaling laws → NLP/ML researcher
- Scale: 1.5B parameters, 300B tokens → MASSIVE compute needs
- Compute: 10^23 FLOPS → requires GPU clusters, HPC access
- Problem: studying scaling → interested in cost/performance tradeoffs
- Product Fit: GPU infrastructure, cloud computing credits, training optimization tools
- Budget Signal: Operating at billion-parameter scale = well-funded lab (NSF/industry)
```

**Keyword Extraction Pipeline**:
```python
# Common technical keywords by domain
COMPUTE_KEYWORDS = [
    'GPU', 'TPU', 'CUDA', 'HPC', 'cluster', 'distributed computing',
    'parallel', 'FLOPS', 'A100', 'V100', 'H100'
]

SOFTWARE_KEYWORDS = [
    'PyTorch', 'TensorFlow', 'JAX', 'Keras', 'scikit-learn',
    'NumPy', 'pandas', 'Jupyter', 'MATLAB', 'R', 'Julia'
]

DATA_KEYWORDS = [
    'ImageNet', 'COCO', 'WebDataset', 'Common Crawl',
    'PubMed', 'UniProt', 'GenBank', 'PDB'
]

BIO_KEYWORDS = [
    'RNA-seq', 'single-cell', 'CRISPR', 'cryo-EM',
    'mass spectrometry', 'flow cytometry', 'sequencing'
]

PAIN_POINTS = [
    'limited by', 'challenging', 'expensive', 'slow',
    'requires large', 'lacks', 'difficult to', 'bottleneck'
]

def extract_signals(abstract):
    signals = {
        'compute_need': any(kw in abstract for kw in COMPUTE_KEYWORDS),
        'software_stack': [kw for kw in SOFTWARE_KEYWORDS if kw in abstract],
        'datasets': [kw for kw in DATA_KEYWORDS if kw in abstract],
        'bio_methods': [kw for kw in BIO_KEYWORDS if kw in abstract],
        'pain_points': [kw for kw in PAIN_POINTS if kw in abstract]
    }
    return signals
```

### 3. Authors and Affiliations

Author information - the PRIMARY sales targets.

**Fields:**
- `authors` - List of author objects, each containing:
  - `name` - Full name (e.g., "Geoffrey Hinton", "Yoshua Bengio")
  - `affiliation` - Institution (user-entered, not standardized)
  - `orcid` - ORCID identifier (if provided, rare)

**Author Order Signals**:
- **First author**: Usually graduate student, postdoc, or PI (in math/physics)
- **Last author**: Typically the PI (in bio/CS)
- **Corresponding author**: Marked with asterisk or in metadata (primary contact)
- **Middle authors**: Collaborators, junior researchers

**Affiliation Challenges**:
ArXiv affiliations are **user-entered free text**, not standardized like PubMed. Examples:
- "Stanford University" vs "Stanford" vs "Stanford University, CA" vs "Leland Stanford Junior University"
- "MIT CSAIL" vs "Massachusetts Institute of Technology"
- "Google Brain" vs "Google Research" vs "Google LLC"

**Affiliation Parsing Strategies**:
```python
# Common patterns
UNIVERSITY_PATTERNS = [
    r'University of (\w+)',
    r'(\w+) University',
    r'(\w+) Institute of Technology'
]

COMPANY_PATTERNS = [
    r'(Google|Microsoft|Meta|Amazon|Apple|IBM|Intel|NVIDIA)',
    r'(DeepMind|OpenAI|Anthropic|Cohere)'
]

def parse_affiliation(aff_string):
    # Extract institution name
    # Normalize variations
    # Classify as academic/industry/government
    pass
```

**Collaboration Networks**:
```python
# Build co-authorship graph
from collections import defaultdict

coauthor_graph = defaultdict(set)

for paper in arxiv_papers:
    authors = [a.name for a in paper.authors]
    for i, auth1 in enumerate(authors):
        for auth2 in authors[i+1:]:
            coauthor_graph[auth1].add(auth2)
            coauthor_graph[auth2].add(auth1)

# Find prolific collaborators (hub researchers)
hubs = sorted(coauthor_graph.items(), key=lambda x: len(x[1]), reverse=True)
# Target: Researchers with 20+ collaborators = center of research network
```

**Example Author Data**:
```xml
<entry>
  <author>
    <name>Geoffrey Hinton</name>
    <arxiv:affiliation>University of Toronto</arxiv:affiliation>
  </author>
  <author>
    <name>Ilya Sutskever</name>
    <arxiv:affiliation>Google Brain</arxiv:affiliation>
  </author>
  <author>
    <name>Yoshua Bengio</name>
    <arxiv:affiliation>Université de Montréal, MILA</arxiv:affiliation>
  </author>
</entry>
```

**Sales Intelligence**:
- **Academic + Industry Co-authorship**: Mixed affiliations = strong industry relationships, consulting opportunities
- **Multi-Institution Papers**: Collaborative projects = larger budgets, multi-site deals
- **Prolific Authors**: High submission frequency = active, well-funded labs
- **First-Time Authors**: Graduate students = future PIs, early relationship building

### 4. Categories and Subject Classification

ArXiv's hierarchical category system - enables precision targeting by discipline.

**8 Primary Archives**:

1. **Physics (physics)** - ~50% of arXiv
   - `astro-ph`: Astrophysics (cosmology, exoplanets, instrumentation)
   - `cond-mat`: Condensed Matter (materials, superconductivity, soft matter)
   - `gr-qc`: General Relativity & Quantum Cosmology
   - `hep-ex`, `hep-lat`, `hep-ph`, `hep-th`: High Energy Physics (experimental, lattice, phenomenology, theory)
   - `math-ph`: Mathematical Physics
   - `nucl-ex`, `nucl-th`: Nuclear (experimental, theory)
   - `physics`: General Physics (subarchives: physics.acc, physics.ao-ph, physics.bio-ph, etc.)
   - `quant-ph`: Quantum Physics

2. **Computer Science (cs)** - ~25% of arXiv
   - `cs.AI`: Artificial Intelligence
   - `cs.CL`: Computation & Language (NLP)
   - `cs.CV`: Computer Vision & Pattern Recognition
   - `cs.LG`: Machine Learning (MOST ACTIVE)
   - `cs.NE`: Neural & Evolutionary Computing
   - `cs.RO`: Robotics
   - `cs.CY`: Computers & Society
   - `cs.DB`: Databases
   - `cs.DC`: Distributed/Parallel Computing
   - `cs.DS`: Data Structures & Algorithms
   - `cs.GT`: Game Theory
   - `cs.HC`: Human-Computer Interaction
   - `cs.CR`: Cryptography & Security
   - `cs.SE`: Software Engineering

3. **Mathematics (math)** - ~20% of arXiv
   - `math.AG`: Algebraic Geometry
   - `math.CO`: Combinatorics
   - `math.NA`: Numerical Analysis
   - `math.OC`: Optimization & Control
   - `math.PR`: Probability
   - `math.ST`: Statistics Theory

4. **Quantitative Biology (q-bio)** - ~2% of arXiv
   - `q-bio.BM`: Biomolecules
   - `q-bio.CB`: Cell Behavior
   - `q-bio.GN`: Genomics
   - `q-bio.MN`: Molecular Networks
   - `q-bio.NC`: Neurons & Cognition
   - `q-bio.QM`: Quantitative Methods (computational biology, bioinformatics)
   - `q-bio.TO`: Tissues & Organs

5. **Quantitative Finance (q-fin)** - <1% of arXiv
   - `q-fin.CP`: Computational Finance
   - `q-fin.PM`: Portfolio Management
   - `q-fin.TR`: Trading & Market Microstructure

6. **Statistics (stat)** - ~3% of arXiv
   - `stat.AP`: Applications
   - `stat.CO`: Computation
   - `stat.ME`: Methodology
   - `stat.ML`: Machine Learning (overlaps with cs.LG)

7. **Electrical Engineering & Systems Science (eess)** - ~2% of arXiv
   - `eess.AS`: Audio & Speech Processing
   - `eess.IV`: Image & Video Processing
   - `eess.SP`: Signal Processing
   - `eess.SY`: Systems & Control

8. **Economics (econ)** - <1% of arXiv
   - `econ.EM`: Econometrics
   - `econ.TH`: Theoretical Economics

**Multi-Category Papers**:
Papers can have multiple categories (primary + secondary). Example:
- Primary: `cs.LG` (Machine Learning)
- Secondary: `q-bio.QM` (Quantitative Methods), `stat.ML` (Statistics ML)

This indicates **interdisciplinary research** = researchers with diverse tool needs.

**Sales Targeting by Category**:

| Category | Researcher Type | Product Needs | Example Products |
|----------|----------------|---------------|------------------|
| cs.LG, cs.CV | ML/AI researchers | GPUs, ML platforms, data storage | NVIDIA GPUs, AWS/Azure, Weights & Biases |
| cs.CL | NLP researchers | Large-scale compute, annotation tools | HuggingFace, Labelbox, GPU clusters |
| cs.RO | Robotics | Sensors, simulation, real-time compute | ROS, Gazebo, Jetson, LiDAR |
| q-bio.QM | Computational biologists | Bioinformatics tools, sequencing analysis | Geneious, Galaxy, Illumina software |
| q-bio.GN | Genomics | Sequencers, storage, HPC | Illumina, PacBio, cloud storage |
| cond-mat | Materials scientists | Simulation software, HPC | VASP, COMSOL, Quantum ESPRESSO |
| astro-ph | Astronomers | Data pipelines, visualization, storage | Astropy, CASA, large disk arrays |
| stat.ML | Statisticians | Statistical software, visualization | R/RStudio, MATLAB, Stata |

**Example Category Data**:
```xml
<entry>
  <category term="cs.LG" scheme="http://arxiv.org/schemas/atom"/>
  <category term="cs.AI" scheme="http://arxiv.org/schemas/atom"/>
  <category term="stat.ML" scheme="http://arxiv.org/schemas/atom"/>
</entry>
```

### 5. Dates and Temporal Data

Timeline information - use for tracking research velocity and timing outreach.

**Fields:**
- `published` - Original submission date (v1)
- `updated` - Latest update date (v2, v3, etc.)
- `created` - Creation date (same as published for v1)

**Temporal Signals**:

**Publication Velocity**:
```python
# Track researcher productivity
author_papers = defaultdict(list)
for paper in arxiv_papers:
    for author in paper.authors:
        author_papers[author.name].append(paper.published)

# Calculate submission rate
for author, dates in author_papers.items():
    dates_sorted = sorted(dates)
    if len(dates) >= 3:
        # Papers per year
        years_active = (dates_sorted[-1] - dates_sorted[0]).days / 365.0
        rate = len(dates) / years_active if years_active > 0 else 0
        if rate > 10:  # 10+ papers/year
            print(f"{author}: HIGHLY PRODUCTIVE ({rate:.1f} papers/year)")
```

**Version Timing**:
```python
# Time between v1 and v2 indicates iteration speed
if paper.version == 'v2':
    v1_date = paper.published
    v2_date = paper.updated
    days_to_update = (v2_date - v1_date).days
    if days_to_update < 30:
        # Fast iteration = responsive to feedback
        print(f"Fast updater: {days_to_update} days")
```

**Seasonal Patterns**:
- **September-November**: Peak submissions (after summer, before holidays)
- **January-March**: Secondary peak (new year, pre-conference deadlines)
- **July-August**: Slower (summer travel, conferences)
- **December**: Slowest (holidays)

**Conference Deadlines Drive Submissions**:
Major ML conferences (NeurIPS, ICML, ICLR) have submission deadlines → arXiv surge 1-2 weeks before:
- NeurIPS: May deadline → arXiv surge late April/early May
- ICML: January/February → surge late Jan/early Feb
- ICLR: September → surge late August/early Sept

**Sales Timing**:
- **Days 1-30 after submission**: Author monitoring response, open to product outreach
- **30-90 days**: Iterating based on feedback, may need new tools
- **3-6 months**: Work transitioning to next project

### 6. Links and Resources

URLs to paper versions, PDFs, and related resources.

**Fields:**
- `pdf_url` - Direct PDF link (e.g., "http://arxiv.org/pdf/2301.12345v1.pdf")
- `entry_id` - HTML abstract page (e.g., "http://arxiv.org/abs/2301.12345v1")
- `links` - Array of link objects with `title`, `href`, `rel` attributes

**Link Types**:
- `alternate` - HTML abstract page
- `related` - PDF, source files
- `doi` - Published journal version (if exists)

**Code Availability**:
Many papers include links to code repositories in:
- Comments field: "Code: https://github.com/user/repo"
- Abstract: "Implementation available at..."

**Extract GitHub Links**:
```python
import re

def extract_github_links(paper):
    # Check comment
    github_pattern = r'https?://github\.com/[\w-]+/[\w-]+'
    links = []

    if paper.comment:
        links.extend(re.findall(github_pattern, paper.comment))

    if paper.summary:
        links.extend(re.findall(github_pattern, paper.summary))

    return list(set(links))  # Deduplicate

# Sales Intelligence: Authors with GitHub repos = software-oriented, appreciate dev tools
```

### 7. Comments and Journal References

Additional metadata about publication status and context.

**Fields:**
- `arxiv_comment` - Author comments (e.g., "12 pages, 5 figures, submitted to Nature")
- `journal_ref` - Published journal citation (e.g., "Nature 2023, Vol 615, pp 123-130")

**Comment Field Insights**:
Common patterns:
- "**X pages, Y figures**" - Paper length (longer = more comprehensive work)
- "**Submitted to [Conference]**" - Target venue (indicates research area and prestige)
- "**Accepted at [Conference]**" - Peer-reviewed stamp of approval
- "**Code available at [URL]**" - Open-source contribution
- "**V2: Fixed typos, added experiments**" - Update explanation

**Conference Targeting**:
```python
# Extract conference mentions
MAJOR_ML_CONFERENCES = [
    'NeurIPS', 'ICML', 'ICLR', 'CVPR', 'ICCV', 'ECCV', 'ACL', 'EMNLP', 'NAACL'
]

for paper in arxiv_papers:
    if paper.comment:
        for conf in MAJOR_ML_CONFERENCES:
            if conf in paper.comment:
                print(f"{paper.title} → {conf}")
                # This author attends {conf} → target them at conference booth
```

**Journal Status Signals**:
- **No journal_ref**: Preprint only (may never be published, or in review)
- **Has journal_ref**: Published version exists (validated by peer review)
- **High-impact journals** (Nature, Science, Cell, PNAS): Top-tier researchers

### 8. Primary and Cross-List Categories

Full category assignment - important for interdisciplinary targeting.

**Fields:**
- `primary_category` - Main subject area (single category)
- `categories` - All categories including cross-lists (array)

**Cross-Listing Patterns**:

High-value interdisciplinary combinations:
- `cs.LG` + `q-bio.QM`: ML for biology (AlphaFold, protein prediction)
- `cs.LG` + `physics.*`: ML for physics (PINNs, simulation)
- `cs.CV` + `eess.IV`: Computer vision + medical imaging
- `stat.ML` + `cs.LG`: Statistical ML (methodology-focused)
- `cs.CL` + `cs.AI`: NLP + AI (language models)

**Sales Strategy**:
```python
# Find interdisciplinary researchers (multi-category papers)
interdisciplinary_authors = defaultdict(set)

for paper in arxiv_papers:
    if len(paper.categories) >= 3:  # 3+ categories
        for author in paper.authors:
            interdisciplinary_authors[author.name].update(paper.categories)

# These researchers have DIVERSE needs spanning multiple domains
for author, cats in interdisciplinary_authors.items():
    if 'cs.LG' in cats and any(c.startswith('q-bio') for c in cats):
        print(f"{author}: ML + Biology → computational biology tools")
```

### 9. Full-Text Access

Unlike journal articles, arXiv provides **free full-text PDF access** for every paper - no paywall.

**PDF Download**:
```python
import arxiv

paper = next(arxiv.Client().results(arxiv.Search(id_list=["2301.12345"])))
paper.download_pdf(filename="paper.pdf")
```

**Full-Text Mining Opportunities**:
- **Methods Section**: Extract detailed tool/software mentions (more than abstract)
- **Acknowledgments**: Funding sources (NSF grant numbers, NIH, industry sponsors)
- **References**: Citation network (what papers/tools they build on)
- **Figures**: Captions mention instruments, datasets, analysis tools

**Bulk PDF Download Strategy**:
```python
# Download papers matching criteria
import arxiv
import time

search = arxiv.Search(
    query="machine learning protein folding",
    max_results=100
)

for result in search.results():
    try:
        result.download_pdf(dirpath="./pdfs", filename=f"{result.get_short_id()}.pdf")
        print(f"Downloaded: {result.title}")
        time.sleep(3)  # Rate limiting
    except Exception as e:
        print(f"Error: {e}")
```

**Text Extraction from PDFs**:
```python
import PyPDF2

def extract_text(pdf_path):
    with open(pdf_path, 'rb') as f:
        reader = PyPDF2.PdfReader(f)
        text = ''
        for page in reader.pages:
            text += page.extract_text()
    return text

# Mine acknowledgments for funding
def find_funding(text):
    funding_patterns = [
        r'NSF Grant (\w+-\d+)',
        r'NIH Grant (R\d+[A-Z]{2}\d+)',
        r'funded by ([\w\s]+)',
        r'supported by ([\w\s]+)'
    ]
    # Extract and return
```

## API Access and Authentication

### API Endpoint

**Base URL**: `http://export.arxiv.org/api/query`

**Method**: GET (query parameters in URL)

**Format**: Atom XML (RSS-like syndication format)

**Rate Limiting**:
- No official rate limit published
- Community best practice: **3 seconds between requests** (20 requests/minute)
- Bulk downloads: Use OAI-PMH for metadata harvesting

**No Authentication Required**: ArXiv API is completely open - no API key, no registration, no OAuth.

### Query Parameters

| Parameter | Description | Example |
|-----------|-------------|---------|
| `search_query` | Boolean query using fields | `search_query=all:electron` |
| `id_list` | Comma-separated arXiv IDs | `id_list=2301.12345,2301.12346` |
| `start` | Pagination offset (0-indexed) | `start=0` |
| `max_results` | Results per request (max 30K) | `max_results=100` |
| `sortBy` | Sort criterion | `sortBy=lastUpdatedDate` |
| `sortOrder` | Sort direction | `sortOrder=descending` |

**Search Query Fields**:
- `ti`: Title
- `au`: Author
- `abs`: Abstract
- `co`: Comment
- `jr`: Journal reference
- `cat`: Subject category
- `all`: All fields

**Boolean Operators**:
- `AND`: Both terms (default, can be implicit)
- `OR`: Either term
- `ANDNOT`: Exclude term
- Parentheses: `(term1 OR term2) AND term3`
- Quotes: `"exact phrase"`

**Sort Criteria**:
- `relevance` - Default relevance ranking
- `lastUpdatedDate` - Most recently updated
- `submittedDate` - Most recently submitted

### Example API Calls

**1. Search by Keyword in All Fields:**
```bash
curl "http://export.arxiv.org/api/query?search_query=all:electron&start=0&max_results=10"
```

**2. Search by Author:**
```bash
curl "http://export.arxiv.org/api/query?search_query=au:hinton&max_results=50"
```

**3. Search by Category (ML papers):**
```bash
curl "http://export.arxiv.org/api/query?search_query=cat:cs.LG&start=0&max_results=100&sortBy=submittedDate&sortOrder=descending"
```

**4. Boolean Query (ML + Biology):**
```bash
curl "http://export.arxiv.org/api/query?search_query=cat:cs.LG+AND+cat:q-bio.QM&max_results=50"
```

**5. Get Specific Papers by ID:**
```bash
curl "http://export.arxiv.org/api/query?id_list=2301.12345,2301.12346,2301.12347"
```

**6. Search Title for Specific Term:**
```bash
curl "http://export.arxiv.org/api/query?search_query=ti:%22protein%20folding%22&max_results=20"
```

**7. Search Recent Papers (Last 30 Days):**
```bash
# Date filtering requires calculating dates manually and iterating
# Best approach: Fetch recent submissions sorted by date, filter client-side
curl "http://export.arxiv.org/api/query?search_query=cat:cs.LG&sortBy=submittedDate&sortOrder=descending&max_results=1000"
```

### Response Format (Atom XML)

ArXiv returns results in **Atom 1.0 format** (XML):

```xml
<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom"
      xmlns:opensearch="http://a9.com/-/spec/opensearch/1.1/"
      xmlns:arxiv="http://arxiv.org/schemas/atom">

  <title>ArXiv Query: search_query=all:electron</title>
  <id>http://arxiv.org/api/query?search_query=all:electron&amp;start=0&amp;max_results=10</id>
  <updated>2025-01-15T00:00:00-05:00</updated>
  <opensearch:totalResults>50000</opensearch:totalResults>
  <opensearch:startIndex>0</opensearch:startIndex>
  <opensearch:itemsPerPage>10</opensearch:itemsPerPage>

  <entry>
    <id>http://arxiv.org/abs/2301.12345v1</id>
    <updated>2023-01-30T12:00:00Z</updated>
    <published>2023-01-25T10:30:00Z</published>
    <title>Deep Learning for Quantum Chemistry: A Survey</title>
    <summary>We present a comprehensive survey of deep learning methods
    applied to quantum chemistry problems, including molecular property
    prediction, reaction prediction, and materials discovery. We trained
    models on 100K molecules using PyTorch and NVIDIA A100 GPUs...</summary>

    <author>
      <name>Jane Smith</name>
      <arxiv:affiliation>MIT</arxiv:affiliation>
    </author>
    <author>
      <name>John Doe</name>
      <arxiv:affiliation>Stanford University</arxiv:affiliation>
    </author>

    <arxiv:comment>25 pages, 12 figures, submitted to JCTC</arxiv:comment>
    <arxiv:journal_ref>J. Chem. Theory Comput. 2023</arxiv:journal_ref>
    <arxiv:primary_category term="physics.chem-ph" scheme="http://arxiv.org/schemas/atom"/>
    <category term="physics.chem-ph" scheme="http://arxiv.org/schemas/atom"/>
    <category term="cs.LG" scheme="http://arxiv.org/schemas/atom"/>
    <category term="stat.ML" scheme="http://arxiv.org/schemas/atom"/>

    <link href="http://arxiv.org/abs/2301.12345v1" rel="alternate" type="text/html"/>
    <link title="pdf" href="http://arxiv.org/pdf/2301.12345v1" rel="related" type="application/pdf"/>
    <arxiv:doi>10.1021/acs.jctc.2023.001</arxiv:doi>
  </entry>

  <!-- More entries... -->
</feed>
```

**Pagination**:
- Use `start` parameter to paginate: `start=0` (first 100), `start=100` (next 100)
- `opensearch:totalResults` indicates total matches
- Maximum `max_results` per request: **30,000** (but use smaller batches with delays)

### Error Handling

**HTTP Errors**:
- 400 Bad Request: Invalid query syntax
- 503 Service Unavailable: Rate limit exceeded or server overload

**Empty Results**:
```xml
<opensearch:totalResults>0</opensearch:totalResults>
```

**Best Practices**:
1. **Rate Limiting**: 3-second delay between requests
2. **Pagination**: Fetch 100-200 results per request, not max 30K
3. **Retry Logic**: Exponential backoff for 503 errors
4. **User-Agent**: Set descriptive User-Agent header
5. **Bulk Metadata**: Use OAI-PMH for large-scale harvesting (all 2.4M papers)

## Python Libraries and Code Examples

### Option 1: arxiv.py (Most Popular)

**GitHub**: https://github.com/lukasschwab/arxiv.py
**PyPI**: `pip install arxiv`
**Documentation**: http://lukasschwab.me/arxiv.py/

**Installation**:
```bash
pip install arxiv
```

**Basic Search**:
```python
import arxiv

# Search for papers
search = arxiv.Search(
    query="quantum computing",
    max_results=10,
    sort_by=arxiv.SortCriterion.SubmittedDate,
    sort_order=arxiv.SortOrder.Descending
)

for result in search.results():
    print(f"{result.title}")
    print(f"  Authors: {', '.join(a.name for a in result.authors)}")
    print(f"  Published: {result.published}")
    print(f"  PDF: {result.pdf_url}")
    print()
```

**Search by Category**:
```python
# Find recent ML papers
ml_search = arxiv.Search(
    query="cat:cs.LG",
    max_results=100,
    sort_by=arxiv.SortCriterion.SubmittedDate
)

ml_papers = list(ml_search.results())
print(f"Found {len(ml_papers)} ML papers")
```

**Get Paper by ID**:
```python
# Fetch specific paper
paper = next(arxiv.Client().results(arxiv.Search(id_list=["2301.12345"])))

print(f"Title: {paper.title}")
print(f"Authors: {[a.name for a in paper.authors]}")
print(f"Abstract: {paper.summary}")
print(f"Categories: {paper.categories}")
print(f"PDF URL: {paper.pdf_url}")
```

**Download PDF**:
```python
import arxiv

paper = next(arxiv.Client().results(arxiv.Search(id_list=["2301.12345"])))

# Download with default filename
paper.download_pdf()

# Download with custom filename
paper.download_pdf(filename="my_paper.pdf")

# Download to specific directory
paper.download_pdf(dirpath="./papers")
```

**Advanced Search with Boolean Logic**:
```python
# ML papers about protein folding
search = arxiv.Search(
    query='cat:cs.LG AND (ti:"protein folding" OR abs:"protein structure")',
    max_results=50
)

for result in search.results():
    print(f"{result.title}")
    # Extract keywords from abstract
    abstract_lower = result.summary.lower()
    if 'alphafold' in abstract_lower:
        print("  → Mentions AlphaFold")
    if 'pytorch' in abstract_lower or 'tensorflow' in abstract_lower:
        print("  → Uses PyTorch/TensorFlow")
```

**Pagination**:
```python
# Fetch results in batches
client = arxiv.Client(page_size=100, delay_seconds=3)

search = arxiv.Search(
    query="cat:cs.CV",
    max_results=500
)

results = client.results(search)

all_papers = []
for paper in results:
    all_papers.append(paper)
    if len(all_papers) % 100 == 0:
        print(f"Fetched {len(all_papers)} papers...")

print(f"Total papers fetched: {len(all_papers)}")
```

**Extract Metadata**:
```python
import arxiv
import pandas as pd

search = arxiv.Search(
    query="cat:cs.LG",
    max_results=200
)

papers_data = []
for result in search.results():
    papers_data.append({
        'arxiv_id': result.get_short_id(),
        'title': result.title,
        'authors': ', '.join(a.name for a in result.authors),
        'author_count': len(result.authors),
        'affiliations': ', '.join(a.affiliation or 'N/A' for a in result.authors if hasattr(a, 'affiliation')),
        'published': result.published,
        'updated': result.updated,
        'primary_category': result.primary_category,
        'categories': ', '.join(result.categories),
        'abstract': result.summary,
        'pdf_url': result.pdf_url,
        'doi': result.doi,
        'comment': result.comment,
        'journal_ref': result.journal_ref
    })

df = pd.DataFrame(papers_data)
df.to_csv('arxiv_ml_papers.csv', index=False)
print(f"Exported {len(df)} papers")
```

### Option 2: PyArxiv (Alternative)

**PyPI**: `pip install pyarxiv`

**Installation**:
```bash
pip install pyarxiv
```

**Basic Usage**:
```python
from pyarxiv import query

# Query by title
papers = query(title="transformer")

for paper in papers[:10]:
    print(f"{paper['title']}")
    print(f"  ID: {paper['id']}")
    print(f"  Authors: {paper['authors']}")
    print()
```

### Option 3: Direct requests (Full Control)

**Installation**:
```bash
pip install requests feedparser
```

**Complete Implementation**:
```python
import requests
import feedparser
import time
from typing import List, Dict, Optional
from datetime import datetime
import re

class ArxivSearch:
    """Direct API client for arXiv search."""

    BASE_URL = "http://export.arxiv.org/api/query"

    def __init__(self, delay_seconds: float = 3.0):
        """Initialize with rate limiting (seconds between requests)."""
        self.delay_seconds = delay_seconds
        self.last_request_time = 0

    def _rate_limit(self):
        """Enforce rate limiting."""
        elapsed = time.time() - self.last_request_time
        if elapsed < self.delay_seconds:
            time.sleep(self.delay_seconds - elapsed)
        self.last_request_time = time.time()

    def search(
        self,
        query: str,
        id_list: Optional[List[str]] = None,
        start: int = 0,
        max_results: int = 100,
        sort_by: str = "relevance",
        sort_order: str = "descending"
    ) -> List[Dict]:
        """
        Search arXiv papers.

        Args:
            query: Search query string (e.g., "cat:cs.LG")
            id_list: List of arXiv IDs to fetch (e.g., ["2301.12345"])
            start: Pagination offset
            max_results: Number of results (max 30000)
            sort_by: "relevance", "lastUpdatedDate", "submittedDate"
            sort_order: "ascending", "descending"

        Returns:
            List of paper dictionaries
        """
        self._rate_limit()

        params = {
            "start": start,
            "max_results": max_results,
            "sortBy": sort_by,
            "sortOrder": sort_order
        }

        if id_list:
            params["id_list"] = ",".join(id_list)
        else:
            params["search_query"] = query

        try:
            response = requests.get(
                self.BASE_URL,
                params=params,
                headers={"User-Agent": "ArxivVaultImporter/1.0"}
            )
            response.raise_for_status()

            # Parse Atom feed
            feed = feedparser.parse(response.content)

            papers = []
            for entry in feed.entries:
                paper = self._parse_entry(entry)
                papers.append(paper)

            return papers

        except Exception as e:
            print(f"ArXiv API error: {e}")
            return []

    def _parse_entry(self, entry) -> Dict:
        """Parse Atom entry into paper dictionary."""
        # Extract arXiv ID from entry.id (http://arxiv.org/abs/2301.12345v1)
        arxiv_id_match = re.search(r'arxiv.org/abs/(.+)$', entry.id)
        arxiv_id = arxiv_id_match.group(1) if arxiv_id_match else ""

        # Short ID without version (e.g., "2301.12345")
        short_id = re.sub(r'v\d+$', '', arxiv_id)

        # Parse authors
        authors = []
        for author in entry.get('authors', []):
            authors.append({
                'name': author.get('name', ''),
                'affiliation': author.get('arxiv_affiliation', '')
            })

        # Parse categories
        categories = [tag['term'] for tag in entry.get('tags', [])]
        primary_category = entry.get('arxiv_primary_category', {}).get('term', '')

        # Parse dates
        published = entry.get('published', '')
        updated = entry.get('updated', '')

        # Parse links
        pdf_url = next((link['href'] for link in entry.get('links', []) if link.get('title') == 'pdf'), None)

        return {
            'entry_id': entry.id,
            'arxiv_id': arxiv_id,
            'short_id': short_id,
            'title': entry.title,
            'summary': entry.summary,
            'authors': authors,
            'author_names': [a['name'] for a in authors],
            'affiliations': [a['affiliation'] for a in authors if a['affiliation']],
            'published': published,
            'updated': updated,
            'primary_category': primary_category,
            'categories': categories,
            'pdf_url': pdf_url,
            'doi': entry.get('arxiv_doi', ''),
            'comment': entry.get('arxiv_comment', ''),
            'journal_ref': entry.get('arxiv_journal_ref', '')
        }

    def search_all(
        self,
        query: str,
        max_results: int = 1000,
        **kwargs
    ) -> List[Dict]:
        """Search with automatic pagination."""
        all_papers = []
        start = 0
        batch_size = min(100, max_results)  # Fetch 100 at a time

        while len(all_papers) < max_results:
            batch = self.search(
                query=query,
                start=start,
                max_results=batch_size,
                **kwargs
            )

            if not batch:
                break

            all_papers.extend(batch)
            start += batch_size

            print(f"Fetched {len(all_papers)} papers...")

            if len(batch) < batch_size:
                break  # Last page

        return all_papers[:max_results]

    def get_paper(self, arxiv_id: str) -> Optional[Dict]:
        """Get single paper by arXiv ID."""
        results = self.search(query="", id_list=[arxiv_id], max_results=1)
        return results[0] if results else None


# Example usage
if __name__ == "__main__":
    arxiv = ArxivSearch(delay_seconds=3.0)

    # Find recent ML papers
    ml_papers = arxiv.search_all(
        query="cat:cs.LG",
        max_results=200,
        sort_by="submittedDate",
        sort_order="descending"
    )

    print(f"\nFound {len(ml_papers)} ML papers\n")

    # Analyze for sales intelligence
    for paper in ml_papers[:10]:
        print(f"{paper['title']}")
        print(f"  ID: {paper['short_id']}")
        print(f"  Authors: {', '.join(paper['author_names'][:3])}")
        if len(paper['author_names']) > 3:
            print(f"  ... and {len(paper['author_names']) - 3} more")

        print(f"  Affiliations: {', '.join(set(paper['affiliations']))}")
        print(f"  Published: {paper['published']}")
        print(f"  Categories: {', '.join(paper['categories'])}")

        # Extract technical signals
        abstract_lower = paper['summary'].lower()
        signals = []

        if 'pytorch' in abstract_lower:
            signals.append('PyTorch')
        if 'tensorflow' in abstract_lower:
            signals.append('TensorFlow')
        if 'gpu' in abstract_lower or 'cuda' in abstract_lower:
            signals.append('GPU compute')
        if 'transformer' in abstract_lower:
            signals.append('Transformers')
        if 'dataset' in abstract_lower:
            signals.append('Large datasets')

        if signals:
            print(f"  Tech Stack: {', '.join(signals)}")

        print()
```

**Sales Intelligence Pipeline**:
```python
import pandas as pd
from collections import Counter
import re

def analyze_arxiv_opportunities(categories: List[str], keywords: List[str]):
    """
    Find and rank sales opportunities from arXiv papers.
    """
    arxiv = ArxivSearch()

    # Build query
    cat_query = " OR ".join(f"cat:{cat}" for cat in categories)
    if keywords:
        keyword_query = " OR ".join(f'all:"{kw}"' for kw in keywords)
        query = f"({cat_query}) AND ({keyword_query})"
    else:
        query = cat_query

    print(f"Query: {query}\n")

    # Search recent papers (last 6 months)
    papers = arxiv.search_all(
        query=query,
        max_results=500,
        sort_by="submittedDate",
        sort_order="descending"
    )

    print(f"Found {len(papers)} papers\n")

    # Extract opportunities
    opportunities = []

    for paper in papers:
        # Score paper
        score = 0
        signals = []

        abstract = paper['summary'].lower()
        comment = (paper.get('comment') or '').lower()

        # GPU/HPC mentions
        if any(kw in abstract for kw in ['gpu', 'cuda', 'a100', 'v100', 'tpu', 'hpc']):
            score += 30
            signals.append('GPU/HPC')

        # Large-scale compute
        if any(kw in abstract for kw in ['large-scale', 'distributed', 'cluster', '100b', 'billion parameters']):
            score += 25
            signals.append('Large-scale compute')

        # Software mentions
        software = []
        for sw in ['pytorch', 'tensorflow', 'jax', 'huggingface', 'wandb']:
            if sw in abstract or sw in comment:
                software.append(sw)
        if software:
            score += 15
            signals.append(f"Software: {', '.join(software)}")

        # Problem/pain point mentions
        if any(kw in abstract for kw in ['limited by', 'expensive', 'slow', 'challenging', 'bottleneck']):
            score += 20
            signals.append('Pain point identified')

        # Conference submission (active researcher)
        if any(conf in comment for conf in ['neurips', 'icml', 'iclr', 'cvpr', 'acl']):
            score += 10
            signals.append('Conference submission')

        # Multi-author (collaborative lab)
        if len(paper['authors']) >= 5:
            score += 10
            signals.append(f"{len(paper['authors'])} authors")

        # Industry affiliation (budget availability)
        industry_keywords = ['google', 'microsoft', 'meta', 'amazon', 'openai', 'deepmind', 'nvidia']
        affiliations = ' '.join(paper['affiliations']).lower()
        has_industry = any(kw in affiliations for kw in industry_keywords)
        if has_industry:
            score += 15
            signals.append('Industry affiliation')

        if score >= 30:  # Threshold for opportunity
            opportunities.append({
                'score': score,
                'arxiv_id': paper['short_id'],
                'title': paper['title'],
                'authors': ', '.join(paper['author_names'][:3]),
                'author_count': len(paper['authors']),
                'affiliations': ', '.join(set(paper['affiliations'][:3])),
                'published': paper['published'],
                'categories': ', '.join(paper['categories']),
                'signals': ', '.join(signals),
                'abstract': paper['summary'][:200] + '...',
                'pdf_url': paper['pdf_url']
            })

    # Sort by score
    opportunities.sort(key=lambda x: x['score'], reverse=True)

    # Create DataFrame
    df = pd.DataFrame(opportunities)

    # Generate report
    print(f"{'='*80}")
    print(f"ARXIV SALES OPPORTUNITIES")
    print(f"{'='*80}\n")

    print(f"Total Opportunities (score >= 30): {len(df)}")

    if len(df) > 0:
        print(f"Average Score: {df['score'].mean():.1f}")
        print(f"\nTop Institutions:")
        # Extract institutions
        all_affs = []
        for affs in df['affiliations'].dropna():
            all_affs.extend([a.strip() for a in str(affs).split(',') if a.strip()])
        aff_counts = Counter(all_affs)
        for aff, count in aff_counts.most_common(10):
            print(f"  {aff}: {count}")

        # Top opportunities
        print(f"\n{'='*80}")
        print("TOP 20 OPPORTUNITIES")
        print(f"{'='*80}\n")

        for i, opp in enumerate(df.head(20).to_dict('records'), 1):
            print(f"{i}. [{opp['score']} pts] {opp['title'][:70]}...")
            print(f"   ID: {opp['arxiv_id']} | Authors: {opp['authors']}")
            print(f"   Affiliation: {opp['affiliations']}")
            print(f"   Published: {opp['published']}")
            print(f"   Signals: {opp['signals']}")
            print(f"   PDF: {opp['pdf_url']}")
            print()

        # Export
        filename = "arxiv_opportunities.csv"
        df.to_csv(filename, index=False)
        print(f"Full report exported to: {filename}")

    return df


# Example: Find opportunities for GPU/ML platform sales
gpu_opps = analyze_arxiv_opportunities(
    categories=['cs.LG', 'cs.CV', 'cs.CL', 'stat.ML'],
    keywords=['deep learning', 'neural network', 'transformer', 'large model']
)
```

## TypeScript Implementation

### Entity Type Definition

```typescript
import { ulid } from 'ulid';

/**
 * arXiv paper entity for vault storage
 */
export interface ArxivPaper {
  // Identity
  id: string;                           // ULID: arx_01JQRST...
  type: 'arxiv-paper';
  arxiv_id: string;                     // Full ID with version: "2301.12345v1"
  arxiv_id_short: string;               // Short ID: "2301.12345"
  version: number;                      // Version number: 1, 2, 3...

  // Content
  title: string;
  abstract: string;

  // Authors
  authors: Array<{
    name: string;
    affiliation?: string;
    orcid?: string;
  }>;
  first_author: string;                 // Name of first author
  last_author: string;                  // Name of last author (often PI)

  // Classification
  primary_category: string;             // e.g., "cs.LG"
  categories: string[];                 // All categories including cross-lists
  is_interdisciplinary: boolean;        // True if 3+ categories

  // Dates
  published: string;                    // ISO 8601 (v1 submission date)
  updated: string;                      // ISO 8601 (latest version date)
  days_since_published: number;         // For recency scoring

  // Links
  pdf_url: string;
  abstract_url: string;
  doi?: string;                         // If published in journal

  // Additional Metadata
  comment?: string;                     // Author comments (pages, conference, code link)
  journal_ref?: string;                 // Published journal reference
  pages?: number;                       // Extracted from comment
  figures?: number;                     // Extracted from comment

  // Derived/Computed Fields
  author_count: number;
  is_multi_author: boolean;             // 3+ authors
  has_industry_affiliation: boolean;    // Google, Microsoft, etc.
  conferences_mentioned: string[];      // NeurIPS, ICML, etc.
  github_links: string[];               // Extracted from comment/abstract

  // Text Mining Signals
  mentions_software: string[];          // PyTorch, TensorFlow, etc.
  mentions_hardware: string[];          // GPU, TPU, A100, etc.
  mentions_datasets: string[];          // ImageNet, COCO, etc.
  has_pain_points: boolean;             // "limited by", "expensive", etc.

  // Cross-Links to Other Vault Entities
  authors_orcid: string[];              // [[orcid-profiles/...]]
  authors_github: string[];             // [[github-profiles/...]]
  published_version?: string;           // [[pubmed-articles/...]] if in PubMed
  semantic_scholar_paper?: string;      // [[semantic-scholar-papers/...]]

  // Metadata
  data_source: 'arxiv';
  last_updated: string;                 // ISO 8601
  vault_created: string;                // ISO 8601
}

/**
 * Generate ULID with arx_ prefix
 */
export function createArxivPaperId(): string {
  return `arx_${ulid()}`;
}

/**
 * Parse arXiv ID to extract version
 */
export function parseArxivId(arxivId: string): { short: string; version: number } {
  const match = arxivId.match(/^(.+?)(v(\d+))?$/);
  if (!match) {
    return { short: arxivId, version: 1 };
  }
  const short = match[1];
  const version = match[3] ? parseInt(match[3]) : 1;
  return { short, version };
}

/**
 * Extract technical signals from abstract
 */
export function extractSignals(abstract: string, comment?: string): {
  software: string[];
  hardware: string[];
  datasets: string[];
  hasPainPoints: boolean;
} {
  const text = (abstract + ' ' + (comment || '')).toLowerCase();

  const SOFTWARE = ['pytorch', 'tensorflow', 'jax', 'keras', 'scikit-learn',
    'numpy', 'pandas', 'jupyter', 'matlab', 'r studio', 'julia', 'huggingface'];
  const HARDWARE = ['gpu', 'tpu', 'cuda', 'a100', 'v100', 'h100',
    'hpc', 'cluster', 'supercomputer'];
  const DATASETS = ['imagenet', 'coco', 'mnist', 'cifar', 'webdataset',
    'common crawl', 'pubmed', 'uniprot', 'genbank'];
  const PAIN_POINTS = ['limited by', 'expensive', 'slow', 'challenging',
    'bottleneck', 'difficult', 'requires large'];

  return {
    software: SOFTWARE.filter(sw => text.includes(sw)),
    hardware: HARDWARE.filter(hw => text.includes(hw)),
    datasets: DATASETS.filter(ds => text.includes(ds)),
    hasPainPoints: PAIN_POINTS.some(pp => text.includes(pp))
  };
}

/**
 * Extract GitHub links from comment or abstract
 */
export function extractGithubLinks(text: string): string[] {
  const pattern = /https?:\/\/github\.com\/[\w-]+\/[\w-]+/g;
  const matches = text.match(pattern) || [];
  return [...new Set(matches)];  // Deduplicate
}

/**
 * Extract conference mentions
 */
export function extractConferences(comment: string): string[] {
  const CONFERENCES = [
    'NeurIPS', 'ICML', 'ICLR', 'CVPR', 'ICCV', 'ECCV',
    'ACL', 'EMNLP', 'NAACL', 'AAAI', 'IJCAI'
  ];
  return CONFERENCES.filter(conf =>
    comment.toLowerCase().includes(conf.toLowerCase())
  );
}

/**
 * Check for industry affiliations
 */
export function hasIndustryAffiliation(affiliations: string[]): boolean {
  const INDUSTRY = ['google', 'microsoft', 'meta', 'facebook', 'amazon',
    'apple', 'ibm', 'intel', 'nvidia', 'openai', 'deepmind', 'anthropic'];

  return affiliations.some(aff =>
    INDUSTRY.some(company => aff.toLowerCase().includes(company))
  );
}

/**
 * Score opportunity quality (0-100)
 */
export function scoreOpportunity(paper: ArxivPaper): number {
  let score = 0;

  // Recency bonus (papers < 30 days old)
  if (paper.days_since_published <= 30) score += 20;
  else if (paper.days_since_published <= 90) score += 10;

  // Hardware/compute mentions
  if (paper.mentions_hardware.length > 0) score += 25;

  // Software stack identified
  if (paper.mentions_software.length >= 2) score += 15;
  else if (paper.mentions_software.length >= 1) score += 10;

  // Pain points mentioned
  if (paper.has_pain_points) score += 20;

  // Multi-author (collaborative lab)
  if (paper.author_count >= 5) score += 10;
  else if (paper.author_count >= 3) score += 5;

  // Industry affiliation (budget)
  if (paper.has_industry_affiliation) score += 10;

  // Conference submission (active researcher)
  if (paper.conferences_mentioned.length > 0) score += 10;

  // GitHub link (open source contributor)
  if (paper.github_links.length > 0) score += 5;

  // Interdisciplinary (diverse needs)
  if (paper.is_interdisciplinary) score += 5;

  return Math.min(score, 100);
}
```

### Importer Class

```typescript
import axios, { AxiosInstance } from 'axios';
import * as fs from 'fs/promises';
import * as path from 'path';
import matter from 'gray-matter';
import * as xml2js from 'xml2js';

interface ArxivAPIAuthor {
  name: string[];
  'arxiv:affiliation'?: string[];
}

interface ArxivAPIEntry {
  id: string[];
  title: string[];
  summary: string[];
  author: ArxivAPIAuthor[];
  published: string[];
  updated: string[];
  'arxiv:primary_category': Array<{ $: { term: string } }>;
  category: Array<{ $: { term: string } }>;
  link: Array<{ $: { href: string; title?: string; rel?: string } }>;
  'arxiv:doi'?: string[];
  'arxiv:comment'?: string[];
  'arxiv:journal_ref'?: string[];
}

/**
 * arXiv API Client
 */
export class ArxivImporter {
  private client: AxiosInstance;
  private vaultPath: string;
  private delaySeconds: number;
  private lastRequestTime: number = 0;

  constructor(vaultPath: string, delaySeconds: number = 3.0) {
    this.vaultPath = vaultPath;
    this.delaySeconds = delaySeconds;

    this.client = axios.create({
      baseURL: 'http://export.arxiv.org/api',
      timeout: 30000,
      headers: {
        'User-Agent': 'ArxivVaultImporter/1.0'
      }
    });
  }

  /**
   * Enforce rate limiting
   */
  private async rateLimit(): Promise<void> {
    const elapsed = Date.now() - this.lastRequestTime;
    if (elapsed < this.delaySeconds * 1000) {
      await new Promise(resolve => setTimeout(resolve, this.delaySeconds * 1000 - elapsed));
    }
    this.lastRequestTime = Date.now();
  }

  /**
   * Search arXiv papers
   */
  async searchPapers(params: {
    query?: string;
    idList?: string[];
    start?: number;
    maxResults?: number;
    sortBy?: 'relevance' | 'lastUpdatedDate' | 'submittedDate';
    sortOrder?: 'ascending' | 'descending';
  }): Promise<ArxivAPIEntry[]> {
    await this.rateLimit();

    const queryParams: any = {
      start: params.start || 0,
      max_results: params.maxResults || 100,
      sortBy: params.sortBy || 'relevance',
      sortOrder: params.sortOrder || 'descending'
    };

    if (params.idList) {
      queryParams.id_list = params.idList.join(',');
    } else if (params.query) {
      queryParams.search_query = params.query;
    } else {
      throw new Error('Must provide either query or idList');
    }

    try {
      const response = await this.client.get('/query', { params: queryParams });

      // Parse XML response
      const parser = new xml2js.Parser();
      const result = await parser.parseStringPromise(response.data);

      const entries = result.feed.entry || [];
      return entries;

    } catch (error: any) {
      console.error('arXiv API error:', error.message);
      throw error;
    }
  }

  /**
   * Search with automatic pagination
   */
  async searchAllPapers(query: string, maxResults: number = 1000, sortBy?: string): Promise<ArxivAPIEntry[]> {
    const allPapers: ArxivAPIEntry[] = [];
    let start = 0;
    const batchSize = 100;

    while (allPapers.length < maxResults) {
      console.log(`Fetching papers ${start} to ${start + batchSize}...`);

      const batch = await this.searchPapers({
        query,
        start,
        maxResults: batchSize,
        sortBy: (sortBy as any) || 'submittedDate',
        sortOrder: 'descending'
      });

      if (batch.length === 0) break;

      allPapers.push(...batch);
      start += batchSize;

      if (batch.length < batchSize) break;  // Last page
    }

    return allPapers.slice(0, maxResults);
  }

  /**
   * Get single paper by arXiv ID
   */
  async getPaper(arxivId: string): Promise<ArxivAPIEntry | null> {
    const results = await this.searchPapers({ idList: [arxivId], maxResults: 1 });
    return results[0] || null;
  }

  /**
   * Transform arXiv API entry to vault entity
   */
  transformToEntity(apiEntry: ArxivAPIEntry): ArxivPaper {
    // Parse ID
    const entryId = apiEntry.id[0];
    const arxivIdMatch = entryId.match(/arxiv\.org\/abs\/(.+)$/);
    const arxivIdFull = arxivIdMatch ? arxivIdMatch[1] : '';
    const { short, version } = parseArxivId(arxivIdFull);

    // Parse authors
    const authors = (apiEntry.author || []).map(a => ({
      name: a.name[0],
      affiliation: a['arxiv:affiliation'] ? a['arxiv:affiliation'][0] : undefined
    }));

    const firstAuthor = authors[0]?.name || '';
    const lastAuthor = authors[authors.length - 1]?.name || '';

    // Parse categories
    const primaryCategory = apiEntry['arxiv:primary_category']?.[0]?.$?.term || '';
    const categories = (apiEntry.category || []).map(c => c.$.term);

    // Parse dates
    const published = apiEntry.published[0];
    const updated = apiEntry.updated[0];
    const daysSincePublished = Math.floor(
      (Date.now() - new Date(published).getTime()) / (1000 * 60 * 60 * 24)
    );

    // Parse links
    const links = apiEntry.link || [];
    const pdfLink = links.find(l => l.$.title === 'pdf');
    const pdfUrl = pdfLink ? pdfLink.$.href : `http://arxiv.org/pdf/${arxivIdFull}.pdf`;
    const abstractUrl = `http://arxiv.org/abs/${short}`;

    // Parse comment
    const comment = apiEntry['arxiv:comment']?.[0] || '';
    const journalRef = apiEntry['arxiv:journal_ref']?.[0];

    // Extract pages/figures from comment
    const pagesMatch = comment.match(/(\d+)\s*pages?/i);
    const figuresMatch = comment.match(/(\d+)\s*figures?/i);
    const pages = pagesMatch ? parseInt(pagesMatch[1]) : undefined;
    const figures = figuresMatch ? parseInt(figuresMatch[1]) : undefined;

    // Extract signals
    const abstract = apiEntry.summary[0];
    const signals = extractSignals(abstract, comment);
    const githubLinks = extractGithubLinks(abstract + ' ' + comment);
    const conferencesMentioned = extractConferences(comment);

    // Check industry affiliation
    const affiliations = authors.map(a => a.affiliation || '').filter(Boolean);
    const hasIndustry = hasIndustryAffiliation(affiliations);

    const entity: ArxivPaper = {
      id: createArxivPaperId(),
      type: 'arxiv-paper',
      arxiv_id: arxivIdFull,
      arxiv_id_short: short,
      version,

      title: apiEntry.title[0],
      abstract,

      authors,
      first_author: firstAuthor,
      last_author: lastAuthor,
      author_count: authors.length,
      is_multi_author: authors.length >= 3,

      primary_category: primaryCategory,
      categories,
      is_interdisciplinary: categories.length >= 3,

      published,
      updated,
      days_since_published: daysSincePublished,

      pdf_url: pdfUrl,
      abstract_url: abstractUrl,
      doi: apiEntry['arxiv:doi']?.[0],

      comment,
      journal_ref: journalRef,
      pages,
      figures,

      has_industry_affiliation: hasIndustry,
      conferences_mentioned: conferencesMentioned,
      github_links: githubLinks,

      mentions_software: signals.software,
      mentions_hardware: signals.hardware,
      mentions_datasets: signals.datasets,
      has_pain_points: signals.hasPainPoints,

      authors_orcid: [],  // Populated via cross-linking
      authors_github: [],  // Populated via cross-linking

      data_source: 'arxiv',
      last_updated: new Date().toISOString(),
      vault_created: new Date().toISOString()
    };

    return entity;
  }

  /**
   * Generate markdown filename from paper
   */
  private generateFilename(entity: ArxivPaper): string {
    // Use short arXiv ID (without version) for consistency
    return `${entity.arxiv_id_short}.md`;
  }

  /**
   * Write paper to vault as markdown file
   */
  async writePaperFile(entity: ArxivPaper): Promise<string> {
    const dirPath = path.join(this.vaultPath, 'arxiv-papers');
    await fs.mkdir(dirPath, { recursive: true });

    const filename = this.generateFilename(entity);
    const filePath = path.join(dirPath, filename);

    // Prepare frontmatter (exclude abstract from frontmatter, put in body)
    const { abstract, ...frontmatter } = entity;

    // Prepare body content
    const bodyParts: string[] = [];

    bodyParts.push('## Abstract\n');
    bodyParts.push(abstract);
    bodyParts.push('\n');

    if (entity.comment) {
      bodyParts.push('## Comment\n');
      bodyParts.push(entity.comment);
      bodyParts.push('\n');
    }

    if (entity.journal_ref) {
      bodyParts.push('## Published Version\n');
      bodyParts.push(entity.journal_ref);
      bodyParts.push('\n');
    }

    // Sales intelligence section
    bodyParts.push('## Sales Intelligence\n');
    bodyParts.push(`**Opportunity Score:** ${scoreOpportunity(entity)}/100\n`);
    bodyParts.push(`**Days Since Published:** ${entity.days_since_published}\n`);
    bodyParts.push(`**Author Count:** ${entity.author_count}\n`);

    if (entity.mentions_hardware.length > 0) {
      bodyParts.push(`**Hardware Mentions:** ${entity.mentions_hardware.join(', ')}\n`);
    }
    if (entity.mentions_software.length > 0) {
      bodyParts.push(`**Software Stack:** ${entity.mentions_software.join(', ')}\n`);
    }
    if (entity.has_pain_points) {
      bodyParts.push(`**Has Pain Points:** Yes (check abstract)\n`);
    }
    if (entity.github_links.length > 0) {
      bodyParts.push(`**GitHub Links:** ${entity.github_links.join(', ')}\n`);
    }

    const body = bodyParts.join('\n');

    // Generate markdown with gray-matter
    const content = matter.stringify(body, frontmatter);

    await fs.writeFile(filePath, content, 'utf-8');

    console.log(`✓ Written: ${filename}`);
    return filePath;
  }

  /**
   * Import papers matching criteria
   */
  async importPapers(searchQuery: string, maxResults: number = 100): Promise<string[]> {
    console.log(`Searching arXiv for: ${searchQuery}`);
    const apiPapers = await this.searchAllPapers(searchQuery, maxResults);

    console.log(`Found ${apiPapers.length} papers, importing to vault...`);

    const filePaths: string[] = [];
    for (const apiPaper of apiPapers) {
      const entity = this.transformToEntity(apiPaper);
      const filePath = await this.writePaperFile(entity);
      filePaths.push(filePath);
    }

    console.log(`✓ Imported ${filePaths.length} arXiv papers`);
    return filePaths;
  }
}

// Example usage
async function main() {
  const importer = new ArxivImporter('/Users/sness/data/dev/doibio/vault');

  // Import recent ML papers
  await importer.importPapers('cat:cs.LG', 200);

  // Import computational biology papers
  await importer.importPapers('cat:cs.LG AND cat:q-bio.QM', 50);

  // Import specific topic
  await importer.importPapers('ti:"protein folding" AND cat:cs.LG', 30);
}
```

## Vault Storage Structure

### Directory Organization

```
vault/
  arxiv-papers/
    2301.12345.md      # Use short ID (no version)
    2212.09876.md
    1706.03762.md      # Famous "Attention Is All You Need" paper
    ...
```

**File Naming:** Use short arXiv ID without version for consistency, as papers may be updated.

### Frontmatter Schema

```yaml
---
# Identity
id: arx_01JQRSTUVWXYZ0123456789AB
type: arxiv-paper
arxiv_id: "2301.12345v1"
arxiv_id_short: "2301.12345"
version: 1

# Content
title: "Attention Is All You Need: A Survey of Transformer Architectures"

# Authors
authors:
  - name: Jane Smith
    affiliation: Stanford University
  - name: John Doe
    affiliation: Google Brain
  - name: Sarah Johnson
    affiliation: MIT CSAIL
first_author: Jane Smith
last_author: Sarah Johnson
author_count: 3
is_multi_author: true

# Classification
primary_category: cs.LG
categories:
  - cs.LG
  - cs.AI
  - cs.CL
  - stat.ML
is_interdisciplinary: true

# Dates
published: "2023-01-25T10:30:00Z"
updated: "2023-01-25T10:30:00Z"
days_since_published: 15

# Links
pdf_url: "http://arxiv.org/pdf/2301.12345v1.pdf"
abstract_url: "http://arxiv.org/abs/2301.12345"
doi: "10.1234/example.doi"

# Additional Metadata
comment: "15 pages, 6 figures, submitted to NeurIPS 2023"
journal_ref: "NeurIPS 2023"
pages: 15
figures: 6

# Signals
has_industry_affiliation: true
conferences_mentioned:
  - "NeurIPS"
github_links:
  - "https://github.com/user/transformer-survey"
mentions_software:
  - "PyTorch"
  - "TensorFlow"
  - "Hugging Face"
mentions_hardware:
  - "GPU"
  - "A100"
mentions_datasets:
  - "ImageNet"
  - "COCO"
has_pain_points: true

# Cross-Links
authors_orcid:
  - "[[orcid-profiles/0000-0002-1234-5678]]"
authors_github:
  - "[[github-profiles/janesmith]]"
published_version: "[[pubmed-articles/38123456]]"
semantic_scholar_paper: "[[semantic-scholar-papers/abc123def456]]"

# Metadata
data_source: arxiv
last_updated: "2025-01-15T10:30:00Z"
vault_created: "2025-01-15T10:30:00Z"
---

## Abstract

We present a comprehensive survey of transformer architectures for natural language processing and computer vision tasks. Transformers have revolutionized deep learning through their attention mechanism, enabling parallel computation and long-range dependencies. However, training large transformers remains limited by GPU memory and computational cost...

## Comment

15 pages, 6 figures, submitted to NeurIPS 2023. Code available at https://github.com/user/transformer-survey

## Sales Intelligence

**Opportunity Score:** 85/100
**Days Since Published:** 15
**Author Count:** 3
**Hardware Mentions:** GPU, A100
**Software Stack:** PyTorch, TensorFlow, Hugging Face
**Has Pain Points:** Yes (check abstract)
**GitHub Links:** https://github.com/user/transformer-survey
```

### Cross-Linking Strategies

**(Similar to previous documents - linking to ORCID, GitHub, PubMed, Semantic Scholar, NSF/NIH grants)**

### Dataview Queries for Obsidian

**Find Recent High-Opportunity Papers:**
```dataview
TABLE
  first_author as "Author",
  author_count as "Authors",
  primary_category as "Category",
  days_since_published as "Days Old",
  mentions_hardware as "Hardware"
FROM "arxiv-papers"
WHERE days_since_published <= 30
  AND list(mentions_hardware)
SORT days_since_published ASC
LIMIT 20
```

**Find Papers with GitHub Code:**
```dataview
LIST github_links
FROM "arxiv-papers"
WHERE length(github_links) > 0
SORT published DESC
```

**Find Interdisciplinary Papers:**
```dataview
TABLE
  title,
  categories,
  author_count
FROM "arxiv-papers"
WHERE is_interdisciplinary = true
SORT published DESC
LIMIT 30
```

## Sales Intelligence Use Cases

### 1. Early Adopter Targeting
### 2. Trend Forecasting
### 3. Method/Software Mining
### 4. Conference Targeting
### 5. Industry-Academic Collaboration
### 6. Interdisciplinary Researchers

**(Similar detailed use cases as previous documents)**

---

## Summary

arXiv is THE platform for **early adopter identification and trend forecasting** in physics, CS, math, and computational biology. Key advantages for sales intelligence:

1. **Preprint Speed**: Papers appear months/years before journal publication
2. **Early Adopters**: arXiv authors = innovators, first to adopt new tools
3. **Free Full-Text**: 100% open access, no paywall
4. **Daily Updates**: 600-700 new papers per day = fresh leads
5. **Text Mining**: Abstracts/comments mention specific software, hardware, datasets
6. **No API Key**: Completely open, no authentication
7. **Bulk Download**: OAI-PMH for all 2.4M papers
8. **Trend Signals**: Track emerging topics before mainstream

**Cross-source power**: Combine arXiv + PubMed + NSF + NIH + GitHub to identify researchers at the cutting edge with confirmed funding and active code repositories.

**Vault Architecture**: Store each paper as markdown file, link to authors' ORCID/GitHub profiles, NSF/NIH grants, and published journal versions for complete research intelligence.
