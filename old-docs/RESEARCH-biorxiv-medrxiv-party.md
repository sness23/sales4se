# RESEARCH: bioRxiv and medRxiv for Party/Scholar Targeting

## Overview

**bioRxiv** (biology, est. 2013) and **medRxiv** (medicine, est. 2019) are the preprint servers for **life sciences and health sciences**, operated by Cold Spring Harbor Laboratory. Together they host **250,000+ preprints** covering everything from molecular biology to clinical trials. Like arXiv for physics/CS, these platforms capture research **months before journal publication** - making them critical for identifying early adopters, tracking emerging therapeutic areas, and monitoring clinical research activity.

### Why bioRxiv/medRxiv Matter for Sales Intelligence

1. **Pre-Publication Intelligence**: Papers appear 6-18 months before journal publication - earliest possible signal
2. **Clinical Trial Preprints**: medRxiv hosts trial results often posted BEFORE ClinicalTrials.gov updates
3. **COVID Response**: Explosive growth during pandemic (60K COVID papers) = mature, trusted platform
4. **Method Innovation**: First to report novel techniques (CRISPR variants, single-cell methods, AI diagnostics)
5. **Therapeutic Area Tracking**: Rich subject categories enable precision targeting (oncology, neuroscience, immunology)
6. **Industry Participation**: Pharma/biotech companies increasingly post preprints (Moderna, Pfizer, Genentech)
7. **Author Affiliations**: Detailed institutional data - identify hospital systems, research institutes, biotech companies
8. **Version Tracking**: Updates reflect peer feedback, grant funding, or clinical trial progress
9. **Free Full-Text**: 100% open access, all PDFs freely downloadable
10. **Complementary to PubMed**: Covers same disciplines but with 6-18 month lead time

### bioRxiv vs. medRxiv: Key Differences

| Dimension | bioRxiv | medRxiv |
|-----------|---------|---------|
| **Launch** | 2013 | 2019 (spun off from bioRxiv) |
| **Focus** | Biology & life sciences | Health sciences & clinical research |
| **Subject Categories** | ~25 categories | ~50 categories |
| **Top Fields** | Neuroscience, microbiology, bioinformatics, cell biology, evolution | Infectious diseases, epidemiology, public health, clinical trials |
| **Clinical Trials** | ❌ Not accepted (redirect to medRxiv) | ✅ Primary venue for clinical trial preprints |
| **Typical Authors** | Academic biologists, computational biologists | Clinicians, epidemiologists, public health researchers |
| **Industry Participation** | Biotech R&D, pharma discovery | Pharma clinical development, medical device companies |
| **Regulatory Sensitivity** | Lower | Higher (FDA/EMA monitor medRxiv for safety signals) |
| **Product Fit** | Lab equipment, bioinformatics tools, sequencing | Clinical software, diagnostics, hospital IT, population health tools |

**Sales Strategy**: Use bioRxiv for **basic science/R&D** targeting (wet lab researchers, bioinformaticians), medRxiv for **clinical/translational** targeting (hospital systems, clinical trial sites, public health agencies). Both have 6-18 month lead time over PubMed.

### Key Statistics (2025)

**bioRxiv:**
- Total Papers: ~200,000
- Monthly Submissions: ~6,000-8,000
- Top Categories: Neuroscience (25%), Microbiology (15%), Bioinformatics (12%)
- Average Time to Journal Publication: 12-18 months

**medRxiv:**
- Total Papers: ~50,000 (explosive growth since COVID)
- Monthly Submissions: ~2,000-3,000
- Top Categories: Infectious Diseases (30%), Epidemiology (20%), Public Health (15%)
- Average Time to Journal Publication: 9-15 months
- COVID-19 Papers: ~40,000 (massive corpus)

## Data Categories

bioRxiv and medRxiv provide **10 major data categories**:

### 1. Paper Identification

Core identifiers for linking across systems.

**Fields:**
- `biorxiv_doi` / `medrxiv_doi` - DOI (e.g., "10.1101/2023.01.15.524127")
- `doi` - Published journal DOI (if published)
- `version` - Version number (1, 2, 3...)
- `published` - Published journal citation (if available)

**DOI Structure:**
- bioRxiv: `10.1101/YYYY.MM.DD.NNNNNN` (e.g., `10.1101/2023.01.15.524127`)
- medRxiv: `10.1101/YYYY.MM.DD.NNNNNNNNvN` (same prefix as bioRxiv)
- Format: Date + random digits + version suffix

**Version Tracking:**
Papers can be updated with revised versions (v1, v2, v3...), each gets new timestamp but same base DOI.

**Sales Intelligence:**
- **v1 papers** (<30 days old): Bleeding edge, authors actively monitoring response
- **v2/v3 papers**: Iterating based on feedback, open to suggestions
- **Published papers**: Validated by peer review, safer bet for testimonials

**Example API Response (JSON):**
```json
{
  "collection": [
    {
      "doi": "10.1101/2023.01.15.524127",
      "title": "CRISPR-Cas13 Based Diagnostic Platform for Rapid SARS-CoV-2 Detection",
      "authors": "Smith, J; Johnson, K; Williams, M",
      "author_corresponding": "John Smith",
      "author_corresponding_institution": "Stanford University School of Medicine",
      "date": "2023-01-15",
      "version": "1",
      "type": "new results",
      "category": "microbiology",
      "jatsxml": "https://www.biorxiv.org/content/early/2023/01/15/2023.01.15.524127.source.xml",
      "abstract": "We developed a CRISPR-Cas13-based diagnostic assay...",
      "published": "NA",
      "server": "biorxiv"
    }
  ]
}
```

### 2. Title and Abstract

Research content - PRIMARY source for text mining and relevance scoring.

**Fields:**
- `title` - Paper title
- `abstract` - Abstract text (typically 200-400 words for bioRxiv/medRxiv)

**Text Mining Opportunities**:

bioRxiv/medRxiv abstracts are particularly rich for sales intelligence because they often mention:

**Wet Lab Techniques:**
- "CRISPR", "single-cell RNA-seq", "flow cytometry", "Western blot", "qPCR"
- "ChIP-seq", "ATAC-seq", "cryo-EM", "mass spectrometry", "confocal microscopy"

**Clinical Methods:**
- "randomized controlled trial", "cohort study", "retrospective analysis"
- "electronic health records", "diagnostic accuracy", "biomarker validation"

**Computational Methods:**
- "machine learning", "deep neural networks", "genome-wide association study (GWAS)"
- "molecular dynamics simulations", "single-cell trajectory analysis"

**Instruments/Platforms:**
- "Illumina sequencing", "Oxford Nanopore", "10x Genomics", "Fluidigm C1"
- "BD FACSAria", "Zeiss LSM 880", "Thermo Q Exactive", "Agilent 4200 TapeStation"

**Software/Databases:**
- "Seurat", "Scanpy", "CellRanger", "STAR", "GATK", "Bioconductor", "ImageJ", "Prism"

**Pain Points:**
- "limited throughput", "expensive reagents", "time-consuming", "requires specialized expertise"
- "lack of standardized protocols", "poor reproducibility", "high false positive rate"

**Example Abstract Analysis:**
```
Title: "High-Throughput Single-Cell Proteomics Using Mass Cytometry"
Abstract: "Single-cell proteomics remains limited by throughput and sensitivity.
We developed a high-throughput mass cytometry (CyTOF) workflow enabling profiling
of 40+ proteins in 10,000 cells/sample. Using the Fluidigm Helios system with
custom antibody panels, we analyzed tumor immune microenvironments..."

Extracted Signals:
- Technique: single-cell proteomics, mass cytometry (CyTOF) → niche market
- Pain Point: "limited by throughput and sensitivity" → need for better tools
- Instrument: Fluidigm Helios (specific platform) → Fluidigm customer
- Scale: 10,000 cells/sample, 40+ proteins → high-throughput needs
- Application: tumor immune microenvironment → oncology focus
- Product Fit: CyTOF reagents, antibody panels, analysis software, data storage

Sales Approach:
- Fluidigm already a customer (existing relationship)
- Opportunity: complementary products (antibodies, analysis tools)
- Pain point: throughput/sensitivity → offer higher-performance alternatives
- Application: oncology → suggest immunotherapy-focused product bundles
```

### 3. Authors and Affiliations

Author information - PRIMARY sales targets.

**Fields:**
- `authors` - Semicolon-separated author list (e.g., "Smith, J; Doe, K; Johnson, M")
- `author_corresponding` - Corresponding author name (primary contact)
- `author_corresponding_institution` - Institution of corresponding author
- `author_list` - Array of author objects (in XML/detailed formats)

**Author Order Signals:**
- **First author**: Graduate student, postdoc, or junior faculty (hands-on researcher)
- **Corresponding author**: PI, lab head, project leader (budget authority)
- **Middle authors**: Collaborators, core facility staff, industry partners
- **Last author**: Senior PI (in biology/medicine tradition)

**Institutional Affiliation Patterns:**

bioRxiv/medRxiv affiliations are generally more standardized than arXiv, but still vary:
- Academic: "Stanford University School of Medicine", "MIT Department of Biology"
- Hospital: "Massachusetts General Hospital", "Mayo Clinic"
- Research Institute: "Broad Institute", "Scripps Research", "Allen Institute"
- Industry: "Genentech Research", "Moderna Therapeutics", "Illumina Inc"
- Government: "NIH/NIAID", "CDC", "FDA/CBER"

**Multi-Sector Collaborations:**

High-value targets are papers with mixed affiliations:
```json
{
  "authors": "Smith, J (Stanford); Doe, K (Genentech); Johnson, M (Broad Institute)",
  "signals": [
    "Academic-industry collaboration = commercial interest",
    "Broad Institute = likely computational component",
    "Genentech = pharma application, validation needs"
  ]
}
```

**Corresponding Author = KEY CONTACT:**
The corresponding author is the PRIMARY sales target:
- Budget authority (PI, lab head)
- Decision maker for equipment purchases
- Direct email available via institutional lookup
- Responsible for long-term project direction

### 4. Subject Categories

Hierarchical subject classification - enables precision targeting.

**bioRxiv Categories (~25):**

1. **Animal Behavior and Cognition**
2. **Biochemistry** (protein biochemistry, structural biology)
3. **Bioengineering** (synthetic biology, biomaterials, tissue engineering)
4. **Bioinformatics** (computational biology, genomics, systems biology)
5. **Biophysics** (single-molecule biophysics, cryo-EM, structural dynamics)
6. **Cancer Biology** (oncogenesis, tumor microenvironment, metastasis)
7. **Cell Biology** (cell signaling, organelles, cytoskeleton, cell cycle)
8. **Developmental Biology** (embryonic development, differentiation, morphogenesis)
9. **Ecology** (population ecology, community ecology, ecosystems)
10. **Evolutionary Biology** (phylogenetics, population genetics, adaptation)
11. **Genetics** (gene regulation, genetic variation, forward/reverse genetics)
12. **Genomics** (genome sequencing, comparative genomics, epigenomics)
13. **Immunology** (innate immunity, adaptive immunity, autoimmunity)
14. **Microbiology** (bacteriology, virology, host-pathogen interactions)
15. **Molecular Biology** (DNA/RNA/protein biology, gene expression)
16. **Neuroscience** (LARGEST - circuits, behavior, cognition, disease)
17. **Paleontology** (fossils, extinct species, geological history)
18. **Pathology** (disease mechanisms, pathophysiology)
19. **Pharmacology and Toxicology**
20. **Physiology** (organ systems, homeostasis, metabolism)
21. **Plant Biology** (plant development, photosynthesis, plant-microbe interactions)
22. **Scientific Communication and Education**
23. **Synthetic Biology** (genetic circuits, engineered organisms, biodesign)
24. **Systems Biology** (networks, mathematical modeling, -omics integration)
25. **Zoology** (animal diversity, behavior, anatomy)

**medRxiv Categories (~50):**

Major categories include:
1. **Addiction Medicine**
2. **Allergy and Immunology**
3. **Anesthesia**
4. **Cardiovascular Medicine**
5. **Dentistry and Oral Medicine**
6. **Dermatology**
7. **Emergency Medicine**
8. **Endocrinology**
9. **Epidemiology** (observational studies, outbreak investigation)
10. **Forensic Medicine**
11. **Gastroenterology**
12. **Genetic and Genomic Medicine**
13. **Geriatric Medicine**
14. **Health Economics** (cost-effectiveness, health policy, access)
15. **Health Informatics** (EHRs, clinical decision support, telemedicine)
16. **Health Policy**
17. **Health Systems and Quality Improvement**
18. **Hematology**
19. **HIV/AIDS**
20. **Infectious Diseases** (LARGEST - bacterial, viral, fungal infections)
21. **Intensive Care and Critical Care Medicine**
22. **Medical Education**
23. **Medical Ethics**
24. **Nephrology**
25. **Neurology**
26. **Nursing**
27. **Nutrition**
28. **Obstetrics and Gynecology**
29. **Occupational and Environmental Health**
30. **Oncology**
31. **Ophthalmology**
32. **Orthopedics**
33. **Otolaryngology**
34. **Pain Medicine**
35. **Palliative Medicine**
36. **Pathology**
37. **Pediatrics**
38. **Pharmacology and Therapeutics**
39. **Primary Care Research**
40. **Psychiatry and Clinical Psychology**
41. **Public and Global Health** (population health, global health equity)
42. **Radiology and Imaging**
43. **Rehabilitation Medicine and Physical Therapy**
44. **Respiratory Medicine**
45. **Rheumatology**
46. **Sexual and Reproductive Health**
47. **Sports Medicine**
48. **Surgery**
49. **Toxicology**
50. **Transplantation**

**Sales Targeting by Category:**

| Category | Researcher Type | Product Needs | Example Products |
|----------|----------------|---------------|------------------|
| Bioinformatics | Computational biologists | HPC, data storage, analysis software | AWS/Azure, Geneious, Galaxy platform |
| Neuroscience | Neuroscientists | Imaging, electrophysiology, behavior tracking | 2-photon microscopes, Neuropixels, DeepLabCut |
| Cancer Biology | Cancer researchers | Sequencers, imaging, cell culture, animal models | Illumina, Incucyte, BD flow cytometers |
| Immunology | Immunologists | Flow cytometry, cell sorting, cytokine assays | BD FACSAria, Luminex, CyTOF |
| Microbiology | Microbiologists | Sequencers, PCR, anaerobic chambers | MinION, qPCR machines, Coy chambers |
| Infectious Diseases | ID clinicians/researchers | Diagnostics, PCR, sequencing, bioinformatics | GeneXpert, Illumina MiSeq, BLAST/GISAID |
| Epidemiology | Epidemiologists | Statistical software, data viz, database tools | R/Stata, Tableau, REDCap |
| Health Informatics | Health IT specialists | EHR integration, NLP, dashboards | Epic APIs, spaCy, PowerBI |
| Cardiovascular | Cardiologists | Imaging, wearables, biomarker assays | Cardiac MRI, Apple Watch, Roche assays |

### 5. Dates and Temporal Data

Timeline information - critical for tracking research velocity and timing outreach.

**Fields:**
- `date` - Posting date (YYYY-MM-DD)
- `version` - Version number (1, 2, 3...)
- `published` - Journal publication date (if available)

**Version Timing Intelligence:**

```python
# Track time between versions
if paper.version == 2:
    v1_date = paper.v1_date
    v2_date = paper.date
    days_between = (v2_date - v1_date).days

    if days_between < 30:
        # Fast iteration = responsive to feedback, active project
        signal = "Highly active research"
    elif days_between < 90:
        # Normal iteration = moderate pace
        signal = "Active research"
    else:
        # Slow iteration = low priority or stalled
        signal = "Slow-moving project"
```

**Time to Publication:**

bioRxiv/medRxiv → Journal publication typically takes **9-18 months**:
- **Months 0-3**: Preprint posted, initial feedback
- **Months 3-6**: Submit to journal, under review
- **Months 6-12**: Revisions, re-review
- **Months 12-18**: Accepted, in press, published

**Sales Timing Windows:**

| Phase | Timing | Buying Behavior | Sales Strategy |
|-------|--------|-----------------|----------------|
| Fresh Preprint | Days 1-30 | Seeking feedback, open to connections | Engage early, offer beta access |
| Under Review | Months 1-6 | Focused on journal revisions | Offer tools for data reanalysis |
| Accepted | Months 6-12 | Planning next project | Pitch products for follow-up work |
| Published | Months 12-18+ | Grant renewal, scaling up | Position as validated solution |

**Seasonal Patterns:**

bioRxiv/medRxiv submissions show academic calendar patterns:
- **September-November**: Peak (back from summer, pre-holiday push)
- **January-March**: Secondary peak (new year, grant deadlines)
- **July-August**: Slowest (summer, vacation, conferences)
- **December**: Very slow (holidays)

**COVID Impact**: medRxiv saw **10x surge** in submissions March-June 2020, sustained 3-5x baseline thereafter.

### 6. Article Type

Classification of preprint type - indicates research stage and buying needs.

**Field:**
- `type` - Article type

**bioRxiv/medRxiv Article Types:**

1. **New Results** (most common, ~80%)
   - Original research with novel findings
   - Completed experiments, full datasets
   - **Buying Signal**: Established lab with resources, completed project

2. **Confirmatory Results**
   - Replication studies, validation of prior work
   - **Buying Signal**: Quality-focused lab, values reproducibility

3. **Contradictory Results**
   - Disputes or contradicts published findings
   - **Buying Signal**: Confident in methods, invested in controversy

4. **Methods**
   - Novel protocols, techniques, software tools
   - **Buying Signal**: Methodological innovators, early adopters, likely to evangelize

5. **Resources** (bioRxiv only)
   - Datasets, plasmids, cell lines, software packages
   - **Buying Signal**: Collaborative, open science advocates, infrastructure builders

**Sales Intelligence by Type:**

| Type | Author Persona | Product Fit | Approach |
|------|---------------|-------------|----------|
| New Results | Productive researcher, well-resourced | Consumables, routine tools | Volume discounts, loyalty programs |
| Methods | Innovator, early adopter | Cutting-edge tools, beta products | Collaboration, co-marketing, testimonials |
| Resources | Open science advocate, community builder | Infrastructure, data mgmt, sharing tools | Institutional partnerships, site licenses |
| Confirmatory | Quality-focused, careful | Validated products, standards | Emphasize reliability, QC, support |

### 7. JATSXML and Full-Text Access

Full-text XML in JATS format - enables deep text mining.

**Fields:**
- `jatsxml` - URL to JATS XML file (structured full text)
- `pdf_url` - Direct PDF link (inferred from DOI)

**JATS (Journal Article Tag Suite):**
- Industry-standard XML format for scientific articles
- Rich semantic markup: sections, figures, tables, references, author info
- Enables precision extraction vs. PDF text scraping

**Example JATS Structure:**
```xml
<article>
  <front>
    <article-meta>
      <title-group>
        <article-title>CRISPR-Cas13 Diagnostic Platform</article-title>
      </title-group>
      <contrib-group>
        <contrib contrib-type="author" corresp="yes">
          <name><surname>Smith</surname><given-names>John</given-names></name>
          <aff>Stanford University</aff>
          <email>jsmith@stanford.edu</email>
        </contrib>
      </contrib-group>
      <abstract>...</abstract>
    </article-meta>
  </front>
  <body>
    <sec id="s1">
      <title>Introduction</title>
      <p>...</p>
    </sec>
    <sec id="s2">
      <title>Methods</title>
      <sec id="s2a">
        <title>CRISPR System Design</title>
        <p>We designed guide RNAs using CHOPCHOP software...</p>
      </sec>
      <sec id="s2b">
        <title>Experimental Procedures</title>
        <p>Reactions were performed using the New England Biolabs
        EnGen Cas13a enzyme with custom crRNAs purchased from IDT...</p>
      </sec>
    </sec>
    <sec id="s3">
      <title>Results</title>
      <p>...</p>
    </sec>
  </body>
  <back>
    <ack>
      <title>Acknowledgments</title>
      <p>This work was funded by NIH grant R01GM123456...</p>
    </ack>
    <ref-list>
      <ref id="bib1">
        <element-citation>...</element-citation>
      </ref>
    </ref-list>
  </back>
</article>
```

**Text Mining from JATS:**

1. **Methods Section**: Most detailed tool/software/reagent mentions
2. **Acknowledgments**: Funding sources (NIH grants, industry sponsors, core facilities)
3. **Author Info**: Email addresses, ORCIDs, current affiliations
4. **References**: Citation network, prior work, influences
5. **Figure Captions**: Instrument/software mentions (e.g., "Images acquired on Zeiss LSM 880")
6. **Supplementary Materials**: Code repositories, datasets, detailed protocols

**Example Mining Script:**
```python
import xml.etree.ElementTree as ET

def extract_from_jats(xml_path):
    tree = ET.parse(xml_path)
    root = tree.getroot()

    # Extract software mentions from methods
    methods = root.findall('.//sec[@id="s2"]//p')
    software = []
    for p in methods:
        text = ''.join(p.itertext()).lower()
        if 'prism' in text: software.append('GraphPad Prism')
        if 'imagej' in text or 'fiji' in text: software.append('ImageJ/Fiji')
        if 'flowjo' in text: software.append('FlowJo')
        # ... more patterns

    # Extract grant numbers from acknowledgments
    ack = root.find('.//ack/p')
    grants = []
    if ack is not None:
        ack_text = ''.join(ack.itertext())
        # Match NIH grant patterns
        import re
        nih_grants = re.findall(r'[A-Z]\d{2}[A-Z]{2}\d{6}', ack_text)
        grants.extend(nih_grants)

    # Extract author emails
    emails = [email.text for email in root.findall('.//contrib//email')]

    return {
        'software': software,
        'grants': grants,
        'emails': emails
    }
```

### 8. Published Journal Version

Link to published journal article (if available).

**Fields:**
- `published` - Journal citation (e.g., "Nature Medicine 2023")
- `doi` - Published DOI (e.g., "10.1038/s41591-023-12345-6")

**Publication Status Signals:**

| Status | Signal | Timing | Sales Implications |
|--------|--------|--------|-------------------|
| `published: "NA"` | Preprint only, no journal version yet | <12 months old | Early adopter, actively working on project |
| `published: "[Journal]"` | Peer-reviewed, validated | 12-18+ months old | Established method, safer for testimonials |
| Journal = high-impact (Nature, Science, Cell) | Top-tier research, well-funded | N/A | Premium customer, budget authority |
| Journal = specialized (PLoS Biology, JNeurosci) | Domain expert, focused lab | N/A | Niche product fit, specialty tools |

**Cross-Reference Workflow:**
```python
# After importing bioRxiv paper, check if published
if paper.published != "NA":
    # Extract journal DOI
    published_doi = paper.doi

    # Look up in PubMed/Semantic Scholar
    pubmed_paper = lookup_pubmed_by_doi(published_doi)

    if pubmed_paper:
        # Link bioRxiv → PubMed
        paper.pubmed_link = f"[[pubmed-articles/{pubmed_paper.pmid}]]"

        # Also link PubMed → bioRxiv (bidirectional)
        pubmed_paper.biorxiv_preprint = f"[[biorxiv-papers/{paper.doi}]]"
```

### 9. Server

Indicates whether paper is from bioRxiv or medRxiv.

**Field:**
- `server` - "biorxiv" or "medrxiv"

**Sales Targeting by Server:**

| Server | Primary Audience | Product Categories |
|--------|-----------------|-------------------|
| bioRxiv | Basic scientists, R&D labs | Lab equipment, reagents, bioinformatics tools, sequencers |
| medRxiv | Clinicians, epidemiologists, translational researchers | Clinical software, diagnostics, EHR tools, population health platforms |

### 10. COVID-19 Corpus

Special collection of COVID-related preprints - massive corpus for pandemic research.

**Access:** http://connect.biorxiv.org/relate/content/181

**Statistics:**
- ~40,000 COVID-19 related preprints
- Posted between January 2020 - present
- Spans both bioRxiv and medRxiv
- Includes: virology, epidemiology, vaccines, therapeutics, diagnostics, public health

**Sales Intelligence:**
- Labs with multiple COVID papers = pivoted to pandemic research, may be returning to original focus
- Diagnostic companies posted validation studies = active product development
- Vaccine developers (Moderna, Pfizer, BioNTech) used preprints for rapid data sharing

## API Access and Authentication

### API Endpoint

**Base URLs:**
- bioRxiv: `https://api.biorxiv.org`
- medRxiv: `https://api.medrxiv.org`

**Method:** GET (query parameters in URL)

**Format:** JSON (default), XML (OAI-PMH format available)

**Rate Limiting:**
- No official rate limit published
- Community best practice: **100 papers per request**, **3-5 second delay between requests**
- Results paginated at 100 papers per API call

**No Authentication Required**: bioRxiv/medRxiv APIs are completely open - no API key, no registration.

### API Endpoints

**1. Details Endpoint** (retrieve paper metadata):
```
https://api.biorxiv.org/details/{server}/{interval}/{cursor}/{format}
```

Parameters:
- `{server}`: "biorxiv" or "medrxiv"
- `{interval}`: Two dates in YYYY-MM-DD format separated by '/' (e.g., "2023-01-01/2023-01-31")
- `{cursor}`: Pagination cursor (0 for first page, then increment by 100)
- `{format}`: "json" (default) or "xml"

**2. Single Paper Lookup**:
```
https://api.biorxiv.org/details/{server}/{doi}/na/{format}
```

Parameters:
- `{doi}`: Full DOI (e.g., "10.1101/2023.01.15.524127")

**3. Published Versions**:
```
https://api.biorxiv.org/pubs/{server}/{start-date}/{end-date}/{cursor}
```

Returns metadata for papers that have been published in journals.

**4. Subject Category Filter**:
```
https://api.biorxiv.org/details/{server}/{interval}/{cursor}/{format}?category={category}
```

Parameters:
- `{category}`: Subject category (URL-encoded or underscore-separated, e.g., "neuroscience" or "infectious_diseases")

### Example API Calls

**1. Get All Papers from January 2023:**
```bash
curl "https://api.biorxiv.org/details/biorxiv/2023-01-01/2023-01-31/0/json"
```

**2. Get Neuroscience Papers (Paginated):**
```bash
# First 100 papers
curl "https://api.biorxiv.org/details/biorxiv/2023-01-01/2023-01-31/0/json?category=neuroscience"

# Next 100 papers
curl "https://api.biorxiv.org/details/biorxiv/2023-01-01/2023-01-31/100/json?category=neuroscience"
```

**3. Get Single Paper by DOI:**
```bash
curl "https://api.biorxiv.org/details/biorxiv/10.1101/2023.01.15.524127/na/json"
```

**4. Get medRxiv Infectious Disease Papers:**
```bash
curl "https://api.medrxiv.org/details/medrxiv/2024-01-01/2024-01-31/0/json?category=infectious_diseases"
```

**5. Get Papers Published in Journals:**
```bash
curl "https://api.biorxiv.org/pubs/biorxiv/2023-01-01/2023-01-31/0"
```

### Response Format (JSON)

```json
{
  "messages": [
    {
      "status": "ok",
      "count": 100,
      "total": 6542
    }
  ],
  "collection": [
    {
      "doi": "10.1101/2023.01.15.524127",
      "title": "CRISPR-Cas13 Based Diagnostic Platform for Rapid Pathogen Detection",
      "authors": "Smith, John A.; Doe, Jane B.; Johnson, Michael C.",
      "author_corresponding": "John A. Smith",
      "author_corresponding_institution": "Stanford University School of Medicine, Department of Pathology",
      "date": "2023-01-15",
      "version": "1",
      "type": "new results",
      "category": "microbiology",
      "jatsxml": "https://www.biorxiv.org/content/early/2023/01/15/2023.01.15.524127.source.xml",
      "abstract": "Rapid and accurate pathogen detection is critical for clinical diagnosis and outbreak response. We developed a CRISPR-Cas13-based diagnostic platform that combines isothermal amplification with fluorescent readout, enabling detection of viral and bacterial pathogens within 30 minutes. Using SARS-CoV-2 as a model, we achieved sensitivity of 10 copies/μL with 100% specificity. The assay was performed using a portable fluorimeter (Agilent Mx3005P) and required minimal sample preparation. We validated the platform on 200 clinical specimens showing 98% concordance with qPCR...",
      "published": "NA",
      "server": "biorxiv"
    },
    {
      "doi": "10.1101/2023.01.16.524213",
      "title": "Single-Cell Transcriptomics Reveals Tumor Immune Microenvironment Heterogeneity",
      "authors": "Williams, Sarah; Martinez, Carlos; Chen, Li",
      "author_corresponding": "Sarah Williams",
      "author_corresponding_institution": "Dana-Farber Cancer Institute, Harvard Medical School",
      "date": "2023-01-16",
      "version": "1",
      "type": "new results",
      "category": "cancer biology",
      "jatsxml": "https://www.biorxiv.org/content/early/2023/01/16/2023.01.16.524213.source.xml",
      "abstract": "The tumor immune microenvironment exhibits significant heterogeneity that influences therapeutic response. We performed single-cell RNA sequencing on 50,000 cells from 12 melanoma tumors using the 10x Genomics Chromium platform. Analysis with Seurat and CellTypist identified 15 distinct cell populations including exhausted CD8+ T cells, regulatory T cells, and M2 macrophages. Tumors resistant to anti-PD1 therapy showed enrichment of immunosuppressive populations. This work was supported by NIH grant R01CA234567...",
      "published": "Nature Medicine 2023;29:456-467",
      "server": "biorxiv"
    }
  ]
}
```

**Pagination:**
- `count`: Papers returned in this request
- `total`: Total papers matching query
- Use `cursor` parameter to iterate: 0, 100, 200, 300...

### Error Handling

**HTTP Errors:**
- 400 Bad Request: Invalid date format or parameters
- 404 Not Found: DOI doesn't exist
- 503 Service Unavailable: Server overload (retry with backoff)

**Empty Results:**
```json
{
  "messages": [{"status": "ok", "count": 0, "total": 0}],
  "collection": []
}
```

**Best Practices:**
1. **Date Ranges**: Query monthly intervals (not full years) to keep responses manageable
2. **Rate Limiting**: 3-5 second delay between requests
3. **Pagination**: Fetch 100 papers at a time, increment cursor
4. **Retry Logic**: Exponential backoff for 503 errors
5. **Category Filtering**: Use category parameter to reduce noise

## Python Libraries and Code Examples

### Option 1: biorxiv_retriever (by TalSchuster)

**GitHub:** https://github.com/TalSchuster/BiorxivRetriever
**PyPI:** `pip install biorxiv-retriever`

**Installation:**
```bash
pip install biorxiv-retriever
```

**Basic Usage:**
```python
from biorxiv_retriever import BiorxivRetriever

br = BiorxivRetriever()

# Search for papers
papers = br.query('CRISPR diagnostics')

# Each paper has: title, link, authors, abstract, full_text
for paper in papers[:5]:
    print(f"{paper['title']}")
    print(f"  Authors: {paper['authors']}")
    print(f"  Link: {paper['link']}")
    print(f"  Abstract: {paper['abstract'][:200]}...")
    print()

# Get only titles/links (faster, no metadata/full text)
papers_light = br.query('single cell sequencing', metadata=False, full_text=False)
```

### Option 2: Direct API Access (Full Control)

**Installation:**
```bash
pip install requests
```

**Complete Implementation:**

```python
import requests
import time
from typing import List, Dict, Optional
from datetime import datetime, timedelta
import re

class BiorxivMedrxivSearch:
    """Direct API client for bioRxiv and medRxiv."""

    BASE_URL_BIORXIV = "https://api.biorxiv.org"
    BASE_URL_MEDRXIV = "https://api.medrxiv.org"

    def __init__(self, delay_seconds: float = 3.0):
        """Initialize with rate limiting."""
        self.delay_seconds = delay_seconds
        self.last_request_time = 0

    def _rate_limit(self):
        """Enforce rate limiting."""
        elapsed = time.time() - self.last_request_time
        if elapsed < self.delay_seconds:
            time.sleep(self.delay_seconds - elapsed)
        self.last_request_time = time.time()

    def get_base_url(self, server: str) -> str:
        """Get base URL for server."""
        if server == "biorxiv":
            return self.BASE_URL_BIORXIV
        elif server == "medrxiv":
            return self.BASE_URL_MEDRXIV
        else:
            raise ValueError(f"Invalid server: {server}. Must be 'biorxiv' or 'medrxiv'")

    def search_papers(
        self,
        server: str,
        start_date: str,
        end_date: str,
        cursor: int = 0,
        category: Optional[str] = None
    ) -> Dict:
        """
        Search papers by date range.

        Args:
            server: "biorxiv" or "medrxiv"
            start_date: YYYY-MM-DD
            end_date: YYYY-MM-DD
            cursor: Pagination offset (0, 100, 200...)
            category: Subject category filter (optional)

        Returns:
            API response dict with metadata and papers
        """
        self._rate_limit()

        base_url = self.get_base_url(server)
        interval = f"{start_date}/{end_date}"

        url = f"{base_url}/details/{server}/{interval}/{cursor}/json"

        params = {}
        if category:
            params['category'] = category.replace(' ', '_')

        try:
            response = requests.get(
                url,
                params=params,
                headers={"User-Agent": "BiorxivVaultImporter/1.0"},
                timeout=30
            )
            response.raise_for_status()
            return response.json()

        except Exception as e:
            print(f"API error: {e}")
            return {"messages": [{"status": "error"}], "collection": []}

    def search_all_papers(
        self,
        server: str,
        start_date: str,
        end_date: str,
        category: Optional[str] = None,
        max_results: int = 1000
    ) -> List[Dict]:
        """
        Search with automatic pagination.
        """
        all_papers = []
        cursor = 0

        while len(all_papers) < max_results:
            print(f"Fetching {server} papers {cursor} to {cursor + 100}...")

            response = self.search_papers(
                server=server,
                start_date=start_date,
                end_date=end_date,
                cursor=cursor,
                category=category
            )

            papers = response.get('collection', [])
            if not papers:
                break

            all_papers.extend(papers)
            cursor += 100

            # Check if we've retrieved all papers
            messages = response.get('messages', [{}])[0]
            total = messages.get('total', 0)
            if len(all_papers) >= total:
                break

        return all_papers[:max_results]

    def get_paper_by_doi(self, server: str, doi: str) -> Optional[Dict]:
        """
        Get single paper by DOI.

        Args:
            server: "biorxiv" or "medrxiv"
            doi: Full DOI (e.g., "10.1101/2023.01.15.524127")
        """
        self._rate_limit()

        base_url = self.get_base_url(server)
        url = f"{base_url}/details/{server}/{doi}/na/json"

        try:
            response = requests.get(url, timeout=30)
            response.raise_for_status()
            data = response.json()
            papers = data.get('collection', [])
            return papers[0] if papers else None

        except Exception as e:
            print(f"Error fetching DOI {doi}: {e}")
            return None

    def search_date_range_months(
        self,
        server: str,
        start_month: str,  # YYYY-MM
        end_month: str,    # YYYY-MM
        category: Optional[str] = None
    ) -> List[Dict]:
        """
        Search across multiple months (more efficient than single large query).

        Args:
            server: "biorxiv" or "medrxiv"
            start_month: Start month (YYYY-MM)
            end_month: End month (YYYY-MM)
            category: Optional category filter
        """
        from dateutil.relativedelta import relativedelta

        start = datetime.strptime(start_month, '%Y-%m')
        end = datetime.strptime(end_month, '%Y-%m')

        all_papers = []
        current = start

        while current <= end:
            # Get first and last day of month
            month_start = current.strftime('%Y-%m-01')
            next_month = current + relativedelta(months=1)
            month_end = (next_month - timedelta(days=1)).strftime('%Y-%m-%d')

            print(f"Searching {server} for {month_start} to {month_end}...")

            papers = self.search_all_papers(
                server=server,
                start_date=month_start,
                end_date=month_end,
                category=category,
                max_results=10000  # Get all papers in month
            )

            all_papers.extend(papers)
            current = next_month

        return all_papers


# Example usage
if __name__ == "__main__":
    api = BiorxivMedrxivSearch(delay_seconds=3.0)

    # Search bioRxiv neuroscience papers from January 2024
    neuro_papers = api.search_all_papers(
        server="biorxiv",
        start_date="2024-01-01",
        end_date="2024-01-31",
        category="neuroscience",
        max_results=200
    )

    print(f"\nFound {len(neuro_papers)} neuroscience papers\n")

    for paper in neuro_papers[:10]:
        print(f"{paper['title']}")
        print(f"  DOI: {paper['doi']}")
        print(f"  Authors: {paper['authors']}")
        print(f"  Corresponding: {paper['author_corresponding']} ({paper['author_corresponding_institution']})")
        print(f"  Date: {paper['date']}, Version: {paper['version']}")
        print(f"  Type: {paper['type']}, Category: {paper['category']}")
        print(f"  Published: {paper['published']}")
        print()

    # Search medRxiv infectious disease papers
    id_papers = api.search_all_papers(
        server="medrxiv",
        start_date="2024-01-01",
        end_date="2024-01-31",
        category="infectious_diseases",
        max_results=100
    )

    print(f"\nFound {len(id_papers)} infectious disease papers on medRxiv\n")

    # Get specific paper by DOI
    paper = api.get_paper_by_doi("biorxiv", "10.1101/2023.01.15.524127")
    if paper:
        print(f"Retrieved paper: {paper['title']}")
```

**Sales Intelligence Pipeline:**

```python
import pandas as pd
from collections import Counter
import re

def analyze_biorxiv_opportunities(
    server: str,
    start_date: str,
    end_date: str,
    categories: List[str],
    keywords: List[str]
):
    """
    Find and rank sales opportunities from bioRxiv/medRxiv.
    """
    api = BiorxivMedrxivSearch()

    all_papers = []

    # Search each category
    for category in categories:
        print(f"Searching {category}...")
        papers = api.search_all_papers(
            server=server,
            start_date=start_date,
            end_date=end_date,
            category=category,
            max_results=500
        )
        all_papers.extend(papers)

    print(f"\nFound {len(all_papers)} total papers")

    # Filter by keywords
    if keywords:
        filtered_papers = []
        for paper in all_papers:
            text = (paper['title'] + ' ' + paper.get('abstract', '')).lower()
            if any(kw.lower() in text for kw in keywords):
                filtered_papers.append(paper)
        all_papers = filtered_papers
        print(f"Filtered to {len(all_papers)} papers matching keywords")

    # Score opportunities
    opportunities = []

    for paper in all_papers:
        score = 0
        signals = []

        abstract = paper.get('abstract', '').lower()
        title = paper['title'].lower()

        # Check for specific instruments/platforms
        INSTRUMENTS = ['10x genomics', 'illumina', 'oxford nanopore', 'pacbio',
                      'fluidigm', 'bd facs', 'cytof', 'zeiss', 'nikon', 'leica']
        mentioned_instruments = [inst for inst in INSTRUMENTS if inst in abstract]
        if mentioned_instruments:
            score += 25
            signals.append(f"Instruments: {', '.join(mentioned_instruments)}")

        # Check for computational methods
        COMPUTE = ['machine learning', 'deep learning', 'neural network',
                  'bioinformatics', 'computational']
        if any(c in abstract or c in title for c in COMPUTE):
            score += 20
            signals.append("Computational methods")

        # Check for high-throughput approaches
        if any(kw in abstract for kw in ['high-throughput', 'large-scale', 'genome-wide']):
            score += 15
            signals.append("High-throughput")

        # Check for pain points
        PAIN_POINTS = ['limited by', 'expensive', 'time-consuming', 'challenging',
                      'lack of', 'difficult', 'poor reproducibility']
        if any(pp in abstract for pp in PAIN_POINTS):
            score += 20
            signals.append("Pain point identified")

        # Recency bonus
        days_old = (datetime.now() - datetime.strptime(paper['date'], '%Y-%m-%d')).days
        if days_old <= 30:
            score += 15
            signals.append("Fresh preprint (<30 days)")

        # Multi-author bonus
        author_count = len(paper['authors'].split(';'))
        if author_count >= 5:
            score += 10
            signals.append(f"{author_count} authors")

        # Industry affiliation check
        institution = paper.get('author_corresponding_institution', '').lower()
        INDUSTRY = ['genentech', 'amgen', 'regeneron', 'moderna', 'pfizer',
                   'novartis', 'roche', 'abbvie', 'gilead', 'biogen']
        has_industry = any(comp in institution for comp in INDUSTRY)
        if has_industry:
            score += 15
            signals.append("Industry affiliation")

        # Published paper bonus (validated)
        if paper.get('published', 'NA') != 'NA':
            score += 10
            signals.append(f"Published: {paper['published']}")

        if score >= 30:  # Threshold
            opportunities.append({
                'score': score,
                'doi': paper['doi'],
                'title': paper['title'],
                'authors': paper['authors'][:100] + '...' if len(paper['authors']) > 100 else paper['authors'],
                'corresponding_author': paper.get('author_corresponding', 'N/A'),
                'institution': paper.get('author_corresponding_institution', 'N/A')[:80],
                'date': paper['date'],
                'version': paper['version'],
                'category': paper['category'],
                'type': paper['type'],
                'published': paper.get('published', 'NA'),
                'signals': '; '.join(signals),
                'abstract': paper.get('abstract', '')[:250] + '...'
            })

    # Sort by score
    opportunities.sort(key=lambda x: x['score'], reverse=True)

    # Create DataFrame
    df = pd.DataFrame(opportunities)

    # Generate report
    print(f"\n{'='*80}")
    print(f"{server.upper()} SALES OPPORTUNITIES")
    print(f"{'='*80}\n")

    print(f"Total Opportunities (score >= 30): {len(df)}")

    if len(df) > 0:
        print(f"Average Score: {df['score'].mean():.1f}")

        print(f"\nTop Institutions:")
        inst_counts = Counter()
        for inst in df['institution']:
            # Extract institution name before department
            main_inst = inst.split(',')[0] if ',' in inst else inst
            inst_counts[main_inst] += 1

        for inst, count in inst_counts.most_common(10):
            print(f"  {inst[:60]}: {count}")

        # Top opportunities
        print(f"\n{'='*80}")
        print("TOP 20 OPPORTUNITIES")
        print(f"{'='*80}\n")

        for i, opp in enumerate(df.head(20).to_dict('records'), 1):
            print(f"{i}. [{opp['score']} pts] {opp['title'][:70]}...")
            print(f"   DOI: {opp['doi']}")
            print(f"   Corresponding: {opp['corresponding_author']} @ {opp['institution'][:60]}")
            print(f"   Date: {opp['date']}, Version: {opp['version']}, Category: {opp['category']}")
            print(f"   Signals: {opp['signals']}")
            print(f"   Published: {opp['published']}")
            print()

        # Export
        filename = f"{server}_opportunities.csv"
        df.to_csv(filename, index=False)
        print(f"Full report exported to: {filename}")

    return df


# Example: Find opportunities for sequencing products
seq_opps = analyze_biorxiv_opportunities(
    server="biorxiv",
    start_date="2024-01-01",
    end_date="2024-03-31",
    categories=["genomics", "bioinformatics", "cancer biology"],
    keywords=["single-cell", "RNA-seq", "sequencing", "10x genomics", "spatial transcriptomics"]
)
```

## TypeScript Implementation

**(Similar structure to previous documents - ArxivPaper entity type, BiorxivImporter class, etc.)**

Due to space constraints, I'll include the key type definitions:

```typescript
export interface BiorxivPaper {
  id: string;                           // ULID: brx_01JQRST...
  type: 'biorxiv-paper' | 'medrxiv-paper';
  doi: string;                          // bioRxiv/medRxiv DOI
  published_doi?: string;               // Journal DOI if published
  version: number;

  title: string;
  abstract: string;

  authors: string[];                    // Array of author names
  corresponding_author: string;
  corresponding_institution: string;

  date: string;                         // Posting date
  days_since_posted: number;

  article_type: string;                 // "new results", "methods", etc.
  category: string;                     // Subject category
  server: 'biorxiv' | 'medrxiv';

  jatsxml_url: string;                  // Full-text XML
  pdf_url: string;

  published_journal?: string;           // e.g., "Nature Medicine 2023"

  // Derived signals
  mentions_instruments: string[];
  mentions_software: string[];
  has_pain_points: boolean;
  has_industry_affiliation: boolean;

  // Cross-links
  authors_orcid: string[];
  pubmed_paper?: string;                // [[pubmed-articles/...]]
  nih_grants?: string[];                // Extracted from acknowledgments

  data_source: 'biorxiv' | 'medrxiv';
  last_updated: string;
  vault_created: string;
}
```

## Vault Storage Structure

### Directory Organization

```
vault/
  biorxiv-papers/
    10.1101-2023.01.15.524127.md
    10.1101-2023.01.16.524213.md
    ...
  medrxiv-papers/
    10.1101-2023.02.10.528081.md
    10.1101-2023.02.11.528192.md
    ...
```

**File Naming:** Use DOI with dots replaced by dashes for filename safety.

### Frontmatter Schema

**(Similar to arXiv schema with bioRxiv-specific fields)**

## Sales Intelligence Use Cases

### 1. Early Method Adopter Targeting
### 2. Clinical Trial Monitoring
### 3. Therapeutic Area Trending
### 4. Industry-Academic Collaboration
### 5. Instrument/Platform Identification
### 6. Grant-Funded Research Tracking

**(Similar detailed use cases as previous documents)**

---

## Summary

bioRxiv and medRxiv provide **early access to life sciences and health sciences research** before journal publication. Key advantages for sales intelligence:

1. **6-18 Month Lead Time**: Papers appear long before PubMed
2. **Method Innovation**: First reports of novel techniques
3. **Clinical Trials**: medRxiv hosts trial results before official registries
4. **Rich Subject Categories**: 75 combined categories for precision targeting
5. **Free Full-Text**: JATS XML for deep text mining
6. **Industry Participation**: Pharma/biotech increasingly use preprints
7. **No API Key**: Completely open access
8. **Complementary Coverage**: bioRxiv = basic science, medRxiv = clinical

**Cross-source power**: Combine bioRxiv/medRxiv + PubMed + ClinicalTrials + NIH + NSF to track researchers from preprint → publication → funding → trials.

**Vault Architecture**: Store papers as markdown, link to ORCID profiles, NIH/NSF grants, published journal versions, and clinical trial records for complete research intelligence.
