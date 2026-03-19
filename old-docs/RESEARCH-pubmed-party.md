# RESEARCH: PubMed / MEDLINE Data Source

## Overview

**PubMed** is the world's largest free biomedical literature database, maintained by the US National Library of Medicine (NLM), with **36+ million citations** spanning biomedicine, life sciences, and clinical research. It's the gold standard for biomedical publication data, providing rich metadata including MeSH terms (controlled vocabulary for diseases, techniques, organisms), author affiliations, journal details, and links to full-text articles.

**Why PubMed is Essential:**
- **MeSH Terms:** Hierarchical controlled vocabulary (90K+ terms) reveals precise research areas
- **Author Affiliations:** Institution + department data (target accounts)
- **NIH Linkage:** Direct links to NIH grants (publication → funding)
- **Publication History:** Track researcher productivity over time
- **Clinical Trials:** Links to ClinicalTrials.gov (translational research)
- **Free & Comprehensive:** No paywalls, covers 5,200+ journals

**The Sales Intelligence Value:**
- MeSH = "Disease:Cancer + Technique:CRISPR" → target cancer gene therapy labs
- Recent publications = active researchers (grant-funded)
- Affiliation tracking = lab moves (equipment refresh)
- Publication clusters = research communities (group campaigns)
- High-impact journals (Nature, Science, Cell) = opinion leaders

---

## Dual Access: API vs Bulk Download

PubMed offers two ways to access data:

### 1. E-utilities API (Real-Time Queries)
- **Best for:** Small-scale queries, real-time searches, single-author lookups
- **Rate Limit:** 3 req/sec (no key) or 10 req/sec (with free API key)
- **Format:** XML, JSON (via parsers)
- **Coverage:** Live data (updated daily)

### 2. Bulk Download (Baseline + Updates)
- **Best for:** Building local search index, full-corpus analysis, offline processing
- **Format:** XML files (gzipped), ~1,200 files × ~30K citations each
- **Size:** ~350 GB compressed, ~1.5 TB uncompressed
- **Update Cycle:** Annual baseline (December) + daily update files
- **Location (User):** `/homes/sness/data/pubmed/` (already downloaded!)

**Our Approach:** Use bulk download for initial corpus load, then API for real-time updates.

---

## Data Categories & Structure

### 1. Core Citation Metadata

Basic bibliographic information for each publication.

**Available Fields:**
- `PMID` — PubMed ID (unique identifier, e.g., 33876743)
- `PMCID` — PubMed Central ID (for open access articles)
- `DOI` — Digital Object Identifier
- `ArticleTitle` — Full article title
- `Abstract` — Full abstract text (structured or unstructured)
- `AbstractText` — Array of abstract sections (Background, Methods, Results, Conclusions)
- `Vernacular Title` — Title in original language (if non-English)
- `DateCompleted` — When indexing was completed
- `DateRevised` — Last revision date
- `ArticleDate` — Electronic publication date
- `Journal` — Journal metadata object
  - `Title` — Full journal name
  - `ISOAbbreviation` — ISO journal abbreviation
  - `ISSN` — International Standard Serial Number
  - `Volume` — Volume number
  - `Issue` — Issue number
  - `PubDate` — Publication date (year, month, day)
- `Language` — Publication language (eng, spa, fre, etc.)
- `PublicationType` — Array of publication types
  - Journal Article, Review, Clinical Trial, Meta-Analysis, Case Reports, etc.
- `Country` — Country of publication
- `MedlineTA` — MEDLINE journal title abbreviation

**Example Value (XML snippet):**
```xml
<PubmedArticle>
  <MedlineCitation Status="MEDLINE">
    <PMID Version="1">33876743</PMID>
    <Article PubModel="Print-Electronic">
      <ArticleTitle>Biological structure and function emerge from scaling unsupervised learning to 250 million protein sequences</ArticleTitle>
      <Abstract>
        <AbstractText>In the field of artificial intelligence...</AbstractText>
      </Abstract>
      <Journal>
        <Title>Proceedings of the National Academy of Sciences</Title>
        <ISOAbbreviation>Proc Natl Acad Sci U S A</ISOAbbreviation>
        <ISSN IssnType="Electronic">1091-6490</ISSN>
        <PubDate>
          <Year>2021</Year>
          <Month>Apr</Month>
          <Day>13</Day>
        </PubDate>
      </Journal>
      <PublicationTypeList>
        <PublicationType UI="D016428">Journal Article</PublicationType>
      </PublicationTypeList>
    </Article>
  </MedlineCitation>
</PubmedArticle>
```

**Key Insights:**
- **PMID** = universal identifier (links to NIH grants, Semantic Scholar, ORCID)
- **Publication types** = research stage (Clinical Trial = translation, Review = field expert)
- **Journal impact** = Nature/Science/Cell = high-impact labs

---

### 2. Author Information & Affiliations

**The most valuable data for B2B targeting** — who wrote the paper and where they work.

**Available Fields:**
- `AuthorList` — Array of author objects
  - `LastName` — Family name
  - `ForeName` — Given name(s)
  - `Initials` — Middle initials
  - `AffiliationInfo` — Array of affiliations
    - `Affiliation` — Full affiliation string (free text)
      - Example: "Department of Genetics, Stanford University School of Medicine, Stanford, CA 94305, USA."
    - Includes: Institution, Department, City, State/Province, Zip, Country
  - `Identifier` — Author identifiers (ORCID, etc.)
    - `Source="ORCID"` — ORCID iD
  - `EqualContrib` — Y/N (co-first authors)
  - `CorrespondingAuthor` — Y/N (email usually in affiliation string)

**Example Value (XML snippet):**
```xml
<AuthorList CompleteYN="Y">
  <Author ValidYN="Y">
    <LastName>Rives</LastName>
    <ForeName>Alexander</ForeName>
    <Initials>A</Initials>
    <AffiliationInfo>
      <Affiliation>Facebook AI Research, Menlo Park, CA 94025, USA.</Affiliation>
    </AffiliationInfo>
    <AffiliationInfo>
      <Affiliation>Courant Institute of Mathematical Sciences, New York University, New York, NY 10012, USA.</Affiliation>
    </AffiliationInfo>
    <Identifier Source="ORCID">0000-0002-1234-5678</Identifier>
  </Author>
  <Author ValidYN="Y">
    <LastName>Meier</LastName>
    <ForeName>Joshua</ForeName>
    <Initials>J</Initials>
    <AffiliationInfo>
      <Affiliation>Facebook AI Research, Menlo Park, CA 94025, USA.</Affiliation>
    </AffiliationInfo>
  </Author>
</AuthorList>
```

**Parsing Challenges & Solutions:**
- **Affiliation is free text:** Use regex/NLP to extract institution, department, location
- **Multiple affiliations:** Authors can have 2+ affiliations (joint appointments)
- **ORCID rare:** Only ~10-15% of PubMed articles have ORCID IDs (growing)
- **Corresponding author:** Not explicitly tagged; look for email in affiliation string

**Sales Intelligence:**
| Signal | What It Means | Action |
|--------|---------------|--------|
| **First author** | PhD student or postdoc (did the work) | Secondary contact (lab manager buy-in) |
| **Last author** | PI (decision maker) | **Primary target** |
| **Corresponding author** | Point of contact (email in affiliation) | Direct outreach possible |
| **Multiple affiliations** | Collaborations, joint appointments | Multiple accounts to target |
| **Department** | "Dept of Neuroscience" vs "Dept of Chemistry" | Product fit (neuro tools vs chem reagents) |

---

### 3. MeSH Terms (Medical Subject Headings)

**THE most powerful feature of PubMed** — hierarchical controlled vocabulary for precise topic targeting.

**What are MeSH Terms?**
- ~90,000 terms organized in 16 hierarchical trees
- Manually assigned by NLM indexers (not auto-generated)
- Describe: Diseases, Techniques, Organisms, Chemicals, Anatomy, etc.
- Hierarchical: "Lung Neoplasms" → parent: "Respiratory Tract Neoplasms" → "Neoplasms"

**Available Fields:**
- `MeshHeadingList` — Array of MeSH heading objects
  - `DescriptorName` — Main MeSH term
    - `UI` — MeSH Unique Identifier (e.g., D008175 for "Lung Neoplasms")
    - `MajorTopicYN` — Y/N (is this a major topic of the paper?)
  - `QualifierName` — Sub-headings (modifiers)
    - Examples: drug therapy, diagnosis, genetics, pathology
    - `UI` — Qualifier ID
    - `MajorTopicYN` — Y/N

**Example Value (XML snippet):**
```xml
<MeshHeadingList>
  <MeshHeading>
    <DescriptorName UI="D008175" MajorTopicYN="Y">Lung Neoplasms</DescriptorName>
    <QualifierName UI="Q000188" MajorTopicYN="Y">drug therapy</QualifierName>
    <QualifierName UI="Q000235" MajorTopicYN="N">genetics</QualifierName>
  </MeshHeading>
  <MeshHeading>
    <DescriptorName UI="D003250" MajorTopicYN="N">DNA Mutational Analysis</DescriptorName>
  </MeshHeading>
  <MeshHeading>
    <DescriptorName UI="D000068196" MajorTopicYN="N">EGFR Inhibitors</DescriptorName>
  </MeshHeading>
</MeshHeadingList>
```

**Parsed Format:**
```
Lung Neoplasms [D008175] / drug therapy [Q000188] (Major)
Lung Neoplasms [D008175] / genetics [Q000235]
DNA Mutational Analysis [D003250]
EGFR Inhibitors [D000068196]
```

**Sales Use Cases:**

1. **Disease Targeting:**
   - Search: MeSH = "Diabetes Mellitus, Type 2"
   - Find: All recent papers on Type 2 diabetes
   - Target: Labs working on diabetes research

2. **Technique Targeting:**
   - Search: MeSH = "CRISPR-Cas Systems"
   - Find: Labs using CRISPR
   - Target: Gene editing tool buyers

3. **Organism Targeting:**
   - Search: MeSH = "Mus musculus" (mice)
   - Find: Labs doing mouse research
   - Target: Animal care product buyers

4. **Combination Targeting:**
   - Search: MeSH = "Breast Neoplasms" AND "Immunotherapy"
   - Find: Breast cancer immunotherapy labs
   - Target: Very specific product fit

**MeSH Hierarchy Example:**
```
Neoplasms [C04]
  └─ Neoplasms by Site [C04.588]
      └─ Thoracic Neoplasms [C04.588.894]
          └─ Respiratory Tract Neoplasms [C04.588.894.797]
              └─ Lung Neoplasms [C04.588.894.797.520]
                  └─ Carcinoma, Non-Small-Cell Lung [C04.588.894.797.520.500]
```

**Querying Hierarchy:**
- **Explode Search:** "Lung Neoplasms" includes all child terms (NSCLC, SCLC, etc.)
- **Focus Search:** "Lung Neoplasms" only (no children)

---

### 4. Chemical & Substance Names

Chemicals, drugs, proteins, and other substances mentioned in the paper.

**Available Fields:**
- `ChemicalList` — Array of chemical objects
  - `NameOfSubstance` — Chemical name
    - `UI` — Substance registry number (often CAS number)
  - `RegistryNumber` — CAS registry number or EC number

**Example Value:**
```xml
<ChemicalList>
  <Chemical>
    <RegistryNumber>0</RegistryNumber>
    <NameOfSubstance UI="D014408">Tumor Necrosis Factor-alpha</NameOfSubstance>
  </Chemical>
  <Chemical>
    <RegistryNumber>EC 3.4.21.-</RegistryNumber>
    <NameOfSubstance UI="D053148">Caspase 3</NameOfSubstance>
  </Chemical>
</ChemicalList>
```

**Sales Intelligence:**
- Labs using specific reagents (antibodies, enzymes, cytokines)
- Drug targets (proteins being studied)
- Chemical pathways (metabolomics, lipidomics)

---

### 5. Keywords

Author-provided keywords (in addition to MeSH).

**Available Fields:**
- `KeywordList` — Array of keywords
  - `Keyword` — Keyword string
  - `MajorTopicYN` — Y/N

**Example Value:**
```xml
<KeywordList Owner="NOTNLM">
  <Keyword MajorTopicYN="N">CRISPR-Cas9</Keyword>
  <Keyword MajorTopicYN="N">gene editing</Keyword>
  <Keyword MajorTopicYN="Y">protein engineering</Keyword>
</KeywordList>
```

**Key Insight:** Keywords are less controlled than MeSH (author-provided), but can capture emerging terms not yet in MeSH (e.g., "CRISPR" was a keyword before becoming MeSH term).

---

### 6. Grant Support

NIH and other funding sources that supported the research.

**Available Fields:**
- `GrantList` — Array of grant objects
  - `GrantID` — Grant number (e.g., R01GM123456)
  - `Acronym` — Funding agency acronym (e.g., GM for NIGMS)
  - `Agency` — Full agency name (e.g., "NIGMS NIH HHS")
  - `Country` — Country of funding agency (usually "United States")

**Example Value:**
```xml
<GrantList CompleteYN="Y">
  <Grant>
    <GrantID>R01 GM123456</GrantID>
    <Acronym>GM</Acronym>
    <Agency>NIGMS NIH HHS</Agency>
    <Country>United States</Country>
  </Grant>
  <Grant>
    <GrantID>P30 CA015704</GrantID>
    <Acronym>CA</Acronym>
    <Agency>NCI NIH HHS</Agency>
    <Country>United States</Country>
  </Grant>
</GrantList>
```

**Cross-Linking:**
- PubMed → NIH RePORTER (via grant ID)
- Publication validates grant success (PI is productive)

---

### 7. Article IDs & External Links

Links to other databases and full-text sources.

**Available Fields:**
- `ArticleIdList` — Array of identifiers
  - `ArticleId IdType="pubmed"` — PMID
  - `ArticleId IdType="pmc"` — PubMed Central ID (free full text)
  - `ArticleId IdType="doi"` — DOI
  - `ArticleId IdType="pii"` — Publisher Item Identifier
  - `ArticleId IdType="mid"` — Manuscript ID (author manuscripts)

**Example Value:**
```xml
<ArticleIdList>
  <ArticleId IdType="pubmed">33876743</ArticleId>
  <ArticleId IdType="pmc">PMC8054907</ArticleId>
  <ArticleId IdType="doi">10.1073/pnas.2016239118</ArticleId>
</ArticleIdList>
```

**Key Insight:** PMC ID = free full text available (easier to share with prospects).

---

### 8. Reference List (Cited Papers)

Papers cited by this publication (not always available).

**Available Fields:**
- `ReferenceList` — Array of references
  - `Reference` — Reference object
    - `Citation` — Full citation string
    - `ArticleIdList` — PMID, DOI of cited paper

**Key Insight:** Build citation networks (who cites whom?).

---

## E-utilities API Access

### API Endpoints

**Base URL:** `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/`

**9 Main Tools:**

1. **EInfo** — Database statistics
   ```
   GET einfo.fcgi?db=pubmed
   ```

2. **ESearch** — Text search, returns PMIDs
   ```
   GET esearch.fcgi?db=pubmed&term=protein+language+models&retmax=100
   ```

3. **ESummary** — Document summaries (lightweight metadata)
   ```
   GET esummary.fcgi?db=pubmed&id=33876743,34567890
   ```

4. **EFetch** — Full records (complete XML)
   ```
   GET efetch.fcgi?db=pubmed&id=33876743&retmode=xml
   ```

5. **ELink** — Find related records
   ```
   GET elink.fcgi?dbfrom=pubmed&id=33876743&linkname=pubmed_pubmed
   ```

6. **EPost** — Upload UID list (for batch operations)
   ```
   POST epost.fcgi?db=pubmed&id=123,456,789,...
   ```

7. **EGQuery** — Global query (search across all NCBI databases)
   ```
   GET egquery.fcgi?term=asthma
   ```

8. **ESpell** — Spelling suggestions
   ```
   GET espell.fcgi?db=pubmed&term=astma
   ```

9. **ECitMatch** — Citation matching (journal, year, author → PMID)
   ```
   POST ecitmatch.cgi
   ```

### Authentication & Rate Limits

**No API Key:**
- **Rate Limit:** 3 requests/second
- **Usage:** Basic searches, small-scale

**With API Key (Free):**
- **Rate Limit:** 10 requests/second
- **How to Get:** Create NCBI account at https://www.ncbi.nlm.nih.gov/account/
- **Usage:** Add `&api_key=YOUR_KEY` to all requests

**Example with API key:**
```bash
curl "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=CRISPR&retmax=20&api_key=YOUR_KEY"
```

**Best Practices:**
- **Large jobs:** Run on weekends or 9 PM - 5 AM EST
- **Batch processing:** Use EPost + EFetch for 100s of PMIDs
- **Respect limits:** NCBI will IP ban if you abuse the system

### Example Queries

**Search by Keyword:**
```bash
# Find papers on "protein language models"
curl "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=protein+language+models&retmax=100&retmode=json"
```

**Search by Author:**
```bash
# Find papers by "Rives A" (use [Author] tag)
curl "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=Rives+A%5BAuthor%5D&retmax=50"
```

**Search by MeSH Term:**
```bash
# Find papers on "CRISPR-Cas Systems" (MeSH)
curl "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=CRISPR-Cas+Systems%5BMeSH+Terms%5D&retmax=100"
```

**Search by Date Range:**
```bash
# Papers published in 2023
curl "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=cancer&datetype=pdat&mindate=2023/01/01&maxdate=2023/12/31"
```

**Get Full Record:**
```bash
# Fetch full XML for PMID 33876743
curl "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=33876743&retmode=xml"
```

**Batch Fetch (100 PMIDs):**
```bash
# Fetch 100 records at once
curl "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=123,456,789,...&retmode=xml"
```

---

## Bulk Download: Baseline + Updates

### Overview

**Annual Baseline:**
- Released each December
- Complete snapshot of PubMed (~36M citations)
- ~1,200 XML files × ~30K citations each
- Format: `pubmed24nXXXX.xml.gz` (2024 baseline)

**Daily Updates:**
- New, revised, deleted citations
- Format: `pubmed24nXXXX.xml.gz` (incremental)
- Must be applied daily to keep data current

**User's Data Location:**
- `/homes/sness/data/pubmed/pubmed-torrent-2023/pubmed-baseline-update-data-12132023/`
- Files: `pubmed23n0001.xml.gz`, `pubmed23n0002.xml.gz`, ..., `pubmed23n1218.xml.gz`

### Download Sources

**Official FTP:**
```
ftp://ftp.ncbi.nlm.nih.gov/pubmed/baseline/
ftp://ftp.ncbi.nlm.nih.gov/pubmed/updatefiles/
```

**Torrent (Faster):**
- Academic Torrents: https://academictorrents.com
- Search: "PubMed Baseline 2024"
- Peer-to-peer download (much faster than FTP)

### File Structure

**Baseline File:**
```xml
<?xml version="1.0"?>
<!DOCTYPE PubmedArticleSet PUBLIC "-//NLM//DTD PubMedArticle, 1st January 2024//EN"
                                  "https://dtd.nlm.nih.gov/ncbi/pubmed/out/pubmed_240101.dtd">
<PubmedArticleSet>
  <PubmedArticle>
    <MedlineCitation Status="MEDLINE">
      <PMID Version="1">1</PMID>
      <!-- ... full article metadata ... -->
    </MedlineCitation>
    <PubmedData>
      <!-- Publication history, references, etc. -->
    </PubmedData>
  </PubmedArticle>
  <PubmedArticle>
    <!-- Next article -->
  </PubmedArticle>
  <!-- ... ~30,000 articles per file ... -->
</PubmedArticleSet>
```

### Processing Pipeline

**Step 1: Extract Files**
```bash
# Extract all .gz files
cd /homes/sness/data/pubmed/pubmed-torrent-2023/pubmed-baseline-update-data-12132023/
gunzip pubmed23n*.xml.gz
```

**Step 2: Parse with pubmed_parser**
```python
import pubmed_parser as pp

# Parse single file
papers = pp.parse_medline_xml('pubmed23n0001.xml')

for paper in papers:
    print(f"PMID: {paper['pmid']}")
    print(f"Title: {paper['title']}")
    print(f"Authors: {paper['authors']}")
    print(f"Affiliations: {paper['affiliations']}")
    print(f"MeSH: {paper['mesh_terms']}")
    print()
```

**Step 3: Store in Vault**
```python
# Convert to markdown + store in vault
for paper in papers:
    await writePubMedFile(paper)
```

---

## Python Libraries & Tools

### 1. Biopython (Entrez Module)

**Installation:**
```bash
pip install biopython
```

**Basic Usage:**
```python
from Bio import Entrez

# Required: set email
Entrez.email = "your.email@example.com"

# Optional: set API key
Entrez.api_key = "YOUR_API_KEY"

# Search for papers
handle = Entrez.esearch(db="pubmed", term="CRISPR", retmax=10)
record = Entrez.read(handle)
pmids = record["IdList"]
handle.close()

print(f"Found {record['Count']} papers")
print(f"First 10 PMIDs: {pmids}")

# Fetch full records
handle = Entrez.efetch(db="pubmed", id=pmids, rettype="medline", retmode="xml")
records = Entrez.read(handle)
handle.close()

for article in records['PubmedArticle']:
    pmid = article['MedlineCitation']['PMID']
    title = article['MedlineCitation']['Article']['ArticleTitle']
    print(f"{pmid}: {title}")
```

**Advanced: Extract Authors & Affiliations:**
```python
from Bio import Entrez

Entrez.email = "your.email@example.com"

handle = Entrez.efetch(db="pubmed", id="33876743", retmode="xml")
records = Entrez.read(handle)
handle.close()

article = records['PubmedArticle'][0]
authors = article['MedlineCitation']['Article']['AuthorList']

for author in authors:
    name = f"{author.get('ForeName', '')} {author.get('LastName', '')}".strip()
    affiliations = author.get('AffiliationInfo', [])

    print(f"Author: {name}")
    for affiliation in affiliations:
        print(f"  Affiliation: {affiliation['Affiliation']}")
```

---

### 2. pubmed_parser (Bulk XML Parsing)

**Installation:**
```bash
pip install pubmed_parser
```

**Parse Baseline Files:**
```python
import pubmed_parser as pp

# Parse MEDLINE XML file
papers = pp.parse_medline_xml('pubmed23n0001.xml.gz')

for paper in papers:
    print(f"PMID: {paper['pmid']}")
    print(f"Title: {paper['title']}")
    print(f"Abstract: {paper['abstract'][:200]}...")
    print(f"Journal: {paper['journal']}")
    print(f"Year: {paper['pubdate']}")

    # Authors (semicolon-separated string)
    print(f"Authors: {paper['authors']}")

    # Affiliations (list of dicts)
    print(f"Affiliations: {paper['affiliations']}")

    # MeSH terms (semicolon-separated: "D000161:Acoustic Stimulation; D000328:Adult")
    mesh_list = [term.strip() for term in paper['mesh_terms'].split(';')]
    for mesh in mesh_list[:5]:
        mesh_id, mesh_name = mesh.split(':', 1)
        print(f"  MeSH: {mesh_name} [{mesh_id}]")

    print()
```

**Parse with Full Control:**
```python
import pubmed_parser as pp

# Options:
# - author_list=False: returns authors as semicolon string
# - reference_list=False: skip references (faster)
# - parse_downto_mesh_subterms=True: include MeSH qualifiers

papers = pp.parse_medline_xml(
    'pubmed23n0001.xml.gz',
    author_list=True,  # Return authors as list
    reference_list=True,
    parse_downto_mesh_subterms=True
)

for paper in papers:
    # Authors as list of dicts
    for author in paper.get('author_list', []):
        print(f"  {author['firstname']} {author['lastname']}")
```

---

### 3. Manual XML Parsing with lxml

```python
from lxml import etree
import gzip

# Parse gzipped XML
with gzip.open('pubmed23n0001.xml.gz', 'rb') as f:
    tree = etree.parse(f)

root = tree.getroot()

for article in root.findall('.//PubmedArticle'):
    pmid = article.find('.//PMID').text
    title = article.find('.//ArticleTitle').text

    # Extract authors
    authors = []
    for author in article.findall('.//Author'):
        lastname = author.find('LastName')
        forename = author.find('ForeName')
        if lastname is not None and forename is not None:
            authors.append(f"{forename.text} {lastname.text}")

    # Extract MeSH terms
    mesh_terms = []
    for mesh in article.findall('.//MeshHeading/DescriptorName'):
        mesh_terms.append(mesh.text)

    print(f"PMID: {pmid}")
    print(f"Title: {title}")
    print(f"Authors: {', '.join(authors)}")
    print(f"MeSH: {', '.join(mesh_terms)}")
    print()
```

---

## TypeScript Implementation

### Entity Definition

```typescript
// src/types/entities.ts

export interface PubMedArticle {
  // Identifiers
  id: string;                    // ULID: pma_01JQRST...
  type: 'pubmed-article';
  pmid: string;
  pmcid?: string;
  doi?: string;

  // Basic Metadata
  title: string;
  abstract?: string;
  journal: string;
  journal_iso: string;
  issn?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  pub_date: string;              // YYYY-MM-DD
  pub_year: number;
  language: string;
  country?: string;

  // Authors
  authors: Array<{
    last_name: string;
    fore_name?: string;
    initials?: string;
    affiliations: string[];      // Array of affiliation strings
    orcid?: string;              // Link: [[orcid-profiles/...]]
    is_corresponding?: boolean;
  }>;

  // MeSH Terms
  mesh_terms: Array<{
    descriptor_name: string;
    descriptor_ui: string;       // e.g., D008175
    is_major_topic: boolean;
    qualifiers?: Array<{
      name: string;
      ui: string;
      is_major_topic: boolean;
    }>;
  }>;

  // Keywords
  keywords: string[];

  // Chemicals
  chemicals: Array<{
    name: string;
    registry_number: string;
    ui: string;
  }>;

  // Grants
  grants: Array<{
    grant_id: string;
    agency: string;
    acronym?: string;
    country?: string;
    nih_grant?: string;          // Link: [[nih-grants/...]]
  }>;

  // Publication Types
  publication_types: string[];   // Journal Article, Review, Clinical Trial, etc.

  // Cross-Links
  references?: string[];         // Links: [[pubmed-articles/...]]
  cited_by?: string[];           // Links: [[pubmed-articles/...]]

  // Metadata
  last_updated: string;
  data_source: 'pubmed-api' | 'pubmed-baseline';
  pubmed_url: string;
}
```

---

### Importer Class (API)

```typescript
// src/importers/pubmed-api.ts

import { Entrez } from 'biopython';  // Hypothetical TS wrapper
import { ulid } from 'ulidx';
import matter from 'gray-matter';
import fs from 'fs/promises';
import path from 'path';

export class PubMedAPIImporter {
  private email: string;
  private apiKey?: string;
  private vaultPath: string;

  constructor(email: string, vaultPath: string, apiKey?: string) {
    this.email = email;
    this.apiKey = apiKey;
    this.vaultPath = vaultPath;

    Entrez.email = email;
    if (apiKey) {
      Entrez.api_key = apiKey;
    }
  }

  /**
   * Search PubMed by keyword
   */
  async searchPubMed(query: string, maxResults: number = 100): Promise<string[]> {
    const handle = Entrez.esearch({
      db: 'pubmed',
      term: query,
      retmax: maxResults
    });

    const record = Entrez.read(handle);
    handle.close();

    return record.IdList; // Array of PMIDs
  }

  /**
   * Fetch full records by PMIDs
   */
  async fetchArticles(pmids: string[]): Promise<any[]> {
    const handle = Entrez.efetch({
      db: 'pubmed',
      id: pmids.join(','),
      retmode: 'xml'
    });

    const records = Entrez.read(handle);
    handle.close();

    return records.PubmedArticle || [];
  }

  /**
   * Transform API response to PubMedArticle entity
   */
  transformToEntity(apiArticle: any): PubMedArticle {
    const citation = apiArticle.MedlineCitation;
    const article = citation.Article;

    const pmid = citation.PMID.toString();
    const id = `pma_${ulid()}`;

    // Parse authors
    const authors = (article.AuthorList || []).map((author: any) => ({
      last_name: author.LastName || '',
      fore_name: author.ForeName || '',
      initials: author.Initials || '',
      affiliations: (author.AffiliationInfo || []).map((aff: any) => aff.Affiliation),
      orcid: author.Identifier?.find((id: any) => id.Source === 'ORCID')?.value,
      is_corresponding: author.ValidYN === 'Y'
    }));

    // Parse MeSH terms
    const mesh_terms = (citation.MeshHeadingList || []).map((mesh: any) => ({
      descriptor_name: mesh.DescriptorName.value,
      descriptor_ui: mesh.DescriptorName.UI,
      is_major_topic: mesh.DescriptorName.MajorTopicYN === 'Y',
      qualifiers: (mesh.QualifierName || []).map((qual: any) => ({
        name: qual.value,
        ui: qual.UI,
        is_major_topic: qual.MajorTopicYN === 'Y'
      }))
    }));

    // Parse grants
    const grants = (citation.Article.GrantList || []).map((grant: any) => ({
      grant_id: grant.GrantID,
      agency: grant.Agency,
      acronym: grant.Acronym,
      country: grant.Country
    }));

    return {
      id,
      type: 'pubmed-article',
      pmid,
      pmcid: apiArticle.PubmedData?.ArticleIdList?.find((id: any) => id.IdType === 'pmc')?.value,
      doi: apiArticle.PubmedData?.ArticleIdList?.find((id: any) => id.IdType === 'doi')?.value,

      title: article.ArticleTitle,
      abstract: article.Abstract?.AbstractText?.join('\n'),
      journal: article.Journal.Title,
      journal_iso: article.Journal.ISOAbbreviation,
      issn: article.Journal.ISSN,
      volume: article.Journal.JournalIssue.Volume,
      issue: article.Journal.JournalIssue.Issue,
      pages: article.Pagination?.MedlinePgn,
      pub_date: this.parsePubDate(article.Journal.JournalIssue.PubDate),
      pub_year: parseInt(article.Journal.JournalIssue.PubDate.Year || '0'),
      language: article.Language || 'eng',
      country: citation.MedlineJournalInfo?.Country,

      authors,
      mesh_terms,
      keywords: (article.KeywordList || []).map((kw: any) => kw.value),
      chemicals: (citation.ChemicalList || []).map((chem: any) => ({
        name: chem.NameOfSubstance.value,
        registry_number: chem.RegistryNumber,
        ui: chem.NameOfSubstance.UI
      })),
      grants,
      publication_types: (article.PublicationTypeList || []).map((pt: any) => pt.value),

      references: [],
      cited_by: [],

      last_updated: new Date().toISOString(),
      data_source: 'pubmed-api',
      pubmed_url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`
    };
  }

  /**
   * Helper: Parse publication date
   */
  private parsePubDate(pubDate: any): string {
    const year = pubDate.Year || '0000';
    const month = pubDate.Month ? this.monthToNumber(pubDate.Month) : '01';
    const day = pubDate.Day || '01';
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  private monthToNumber(month: string): string {
    const months: Record<string, string> = {
      Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06',
      Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12'
    };
    return months[month] || '01';
  }

  /**
   * Write article to markdown file
   */
  async writeArticleFile(article: PubMedArticle): Promise<string> {
    const dir = path.join(this.vaultPath, 'pubmed-articles');
    await fs.mkdir(dir, { recursive: true });

    const filename = `${article.pmid}.md`;
    const filepath = path.join(dir, filename);

    const body = this.generateMarkdownBody(article);
    const content = matter.stringify(body, article);

    await fs.writeFile(filepath, content, 'utf-8');

    console.log(`✓ Created ${filepath}`);
    return filepath;
  }

  /**
   * Generate markdown body
   */
  private generateMarkdownBody(article: PubMedArticle): string {
    return `# ${article.title}

## Abstract

${article.abstract || '*No abstract available*'}

## Publication Info

- **Journal:** ${article.journal} (${article.journal_iso})
- **Date:** ${article.pub_date}
- **Volume/Issue:** ${article.volume}/${article.issue}
- **PMID:** [${article.pmid}](${article.pubmed_url})
${article.doi ? `- **DOI:** [${article.doi}](https://doi.org/${article.doi})` : ''}
${article.pmcid ? `- **PMC:** [${article.pmcid}](https://pmc.ncbi.nlm.nih.gov/articles/${article.pmcid}/)` : ''}

## Authors

${article.authors.map(a =>
  `- **${a.fore_name} ${a.last_name}** ${a.is_corresponding ? '(Corresponding)' : ''}\n  - ${a.affiliations.join('\n  - ')}`
).join('\n')}

## MeSH Terms

${article.mesh_terms.map(m =>
  `- **${m.descriptor_name}** [${m.descriptor_ui}]${m.is_major_topic ? ' (Major Topic)' : ''}\n${m.qualifiers?.map(q => `  - ${q.name} [${q.ui}]`).join('\n') || ''}`
).join('\n')}

## Keywords

${article.keywords.map(k => `- ${k}`).join('\n') || '*None*'}

## Funding

${article.grants.map(g =>
  `- **${g.grant_id}** (${g.agency}${g.acronym ? ` / ${g.acronym}` : ''})`
).join('\n') || '*No grants listed*'}

---

*Last updated: ${article.last_updated}*
*Source: PubMed API*
`;
  }

  /**
   * Import articles by search query
   */
  async importByQuery(query: string, maxResults: number = 100): Promise<void> {
    console.log(`Searching PubMed for: "${query}" (max ${maxResults})...`);

    const pmids = await this.searchPubMed(query, maxResults);
    console.log(`Found ${pmids.length} articles`);

    // Fetch in batches of 100
    for (let i = 0; i < pmids.length; i += 100) {
      const batch = pmids.slice(i, i + 100);
      const articles = await this.fetchArticles(batch);

      for (const apiArticle of articles) {
        const article = this.transformToEntity(apiArticle);
        await this.writeArticleFile(article);
      }

      console.log(`Processed ${Math.min(i + 100, pmids.length)} of ${pmids.length}...`);

      // Rate limiting (10 req/sec with API key)
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    console.log(`✅ Import complete: ${pmids.length} articles`);
  }
}

// CLI usage
if (import.meta.url === `file://${process.argv[1]}`) {
  const importer = new PubMedAPIImporter(
    'your.email@example.com',
    './vault',
    process.env.NCBI_API_KEY
  );

  // Example: Import papers on CRISPR
  await importer.importByQuery('CRISPR', 1000);
}
```

---

## Summary: Why PubMed is Essential

PubMed is the **authoritative source** for biomedical publication data:

1. **MeSH Terms:** Controlled vocabulary enables precise topic targeting (90K terms)
2. **Author Affiliations:** Institution + department = account targeting
3. **Grant Linkage:** Direct connection to NIH funding = budget confirmation
4. **Publication History:** Track researcher productivity over career
5. **Free & Comprehensive:** 36M citations, 5,200+ journals, no paywall

**PubMed vs Others:**

| Feature | PubMed | Semantic Scholar | Google Scholar |
|---------|--------|------------------|----------------|
| **Biomedicine Focus** | ✅ | ⚠️ All fields | ⚠️ All fields |
| **MeSH Terms** | ✅ | ❌ | ❌ |
| **Author Affiliations** | ✅ | ✅ | ⚠️ Unreliable |
| **Grant Data** | ✅ | ❌ | ❌ |
| **Bulk Download** | ✅ Free | ✅ Free (S2ORC) | ❌ |
| **API Access** | ✅ Free | ✅ Free | ❌ |

**The Golden Rule:**
> "MeSH terms = precision. 'Lung Neoplasms/drug therapy' finds EXACTLY cancer drug labs, not cancer + drugs mentioned separately."

---

## Next Steps

1. **Get API key** (free, NCBI account)
2. **Install libraries:** `pip install biopython pubmed_parser`
3. **Process local baseline:** Parse `/homes/sness/data/pubmed/` files
4. **Build vault importer:** TypeScript class for markdown storage
5. **Link cross-sources:**
   - PubMed → NIH grants (via grant IDs)
   - PubMed → ORCID (via author ORCIDs or name matching)
   - PubMed → Semantic Scholar (via PMID)
6. **Create MeSH targeting dashboards:**
   - Papers by disease area
   - Papers by technique
   - Papers by organism

---

*Document Version: 1.0*
*Last Updated: 2025-01-15*
*Data Source: PubMed E-utilities API + Baseline Files*
*User Data: `/homes/sness/data/pubmed/` (2023 baseline)*
*Next Review: 2025-04-15*
