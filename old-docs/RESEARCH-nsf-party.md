# RESEARCH: NSF Award Search for Party/Scholar Targeting

## Overview

The **National Science Foundation (NSF) Award Search** provides access to ~500,000 research awards spanning 75+ years of funding across **computer science, engineering, mathematics, physical sciences, social sciences, and education**. This complements NIH Reporter by covering the **computational and engineering research community** - a distinct market segment with different product needs (HPC infrastructure, simulation software, data analysis platforms) than biomedical researchers.

### Why NSF Matters for Sales Intelligence

1. **Different Researcher Personas**: NSF funds computer scientists, engineers, mathematicians, physicists - researchers who need computational tools, HPC access, simulation software, not wet lab equipment
2. **Confirmed Budgets**: Unlike grant proposals, these are AWARDED funds with known amounts and duration
3. **Procurement Windows**: Award start dates indicate budget availability and procurement cycles
4. **Institutional Targeting**: Identify universities with strong CS/engineering programs based on funding volume
5. **Collaboration Networks**: Co-PI relationships reveal research partnerships and potential multi-site deals
6. **Topic Precision**: Program element codes and NSF directorates enable exact technical targeting
7. **Career Tracking**: First-time PIs, CAREER awards, early career researchers = future lab leaders
8. **Complementary to NIH**: Covers the "dry lab" computational researchers NIH doesn't fund

### NSF vs NIH: Market Segmentation

| Dimension | NSF Awards | NIH Grants |
|-----------|-----------|------------|
| **Budget** | ~$9B/year | ~$45B/year |
| **Focus** | CS, Engineering, Math, Physics, Social Sciences | Biomedical, Health, Clinical |
| **Researcher Type** | Computational, simulation, theory, engineering | Wet lab, clinical, translational |
| **Product Needs** | HPC, simulation software, data platforms, sensors | Lab equipment, reagents, imaging, sequencing |
| **Award Size** | $100K-$500K (standard), up to $20M (centers) | $250K-$500K (R01), up to $50M (P01) |
| **Duration** | 3-5 years typical | 3-5 years typical |
| **Activity Codes** | Program element codes (6 digits) | Activity codes (R01, R21, P01, etc.) |

**Sales Strategy**: Use BOTH - NIH for biomedical/life science products, NSF for computational/engineering products. Cross-reference by institution to find interdisciplinary researchers (e.g., computational biology funded by both).

## Data Categories

NSF Award Search provides **10 major data categories**:

### 1. Award Identification

Core identifiers linking awards across systems.

**Fields:**
- `id` (Award ID) - 7-digit unique identifier (e.g., "2145678")
- `agency` - Always "NSF"
- `awardeeCity`, `awardeeCountryCode`, `awardeeDistrictCode`, `awardeeName`, `awardeeStateCode`, `awardeeZipCode` - Institution location
- `cfdaNumber` - Catalog of Federal Domestic Assistance number
- `date` - Award date (YYYY-MM-DD format)
- `startDate`, `expDate` - Project start and expiration dates
- `estimatedTotalAmt` - Total award amount in USD
- `fundsObligatedAmt` - Funds obligated to date
- `fundProgramName` - Funding program name
- `primaryProgram` - Primary program element code (6 digits as of April 2024)

**Example Response (JSON):**
```json
{
  "response": {
    "award": [
      {
        "id": "2145678",
        "agency": "NSF",
        "awardeeCity": "Cambridge",
        "awardeeName": "Massachusetts Institute of Technology",
        "awardeeStateCode": "MA",
        "awardeeZipCode": "02139",
        "date": "09/01/2023",
        "startDate": "09/01/2023",
        "expDate": "08/31/2026",
        "estimatedTotalAmt": "500000",
        "fundsObligatedAmt": "500000",
        "title": "CAREER: Machine Learning for Quantum Materials Design",
        "abstractText": "This project develops novel machine learning approaches...",
        "piFirstName": "Jane",
        "piLastName": "Smith",
        "piEmail": "jsmith@mit.edu",
        "primaryProgram": "176500"
      }
    ]
  }
}
```

### 2. Principal Investigator (PI) Data

Contact information and identity - the PRIMARY sales target.

**Fields:**
- `piFirstName`, `piMiddeInit`, `piLastName` - PI name components
- `piEmail` - Direct email contact (GOLD - direct outreach)
- `piPhone` - Phone number (sometimes provided)
- `coPDPI` - Co-PI names (comma-separated string)

**Cross-Linking Opportunities:**
- Email domain → institution identification
- PI name + institution → ORCID lookup → full career history
- PI name → PubMed author search → publication history
- PI name → GitHub username search → code repositories

**Sales Intelligence:**
- First award to PI = early career researcher, small lab
- Multiple concurrent awards = established PI, larger budget authority
- Email address = direct outreach (bypass department gatekeepers)
- Co-PIs = collaboration network, potential multi-site opportunities

### 3. Project Details

The research content - use for technical targeting and relevance scoring.

**Fields:**
- `title` - Project title (human-readable summary)
- `abstractText` - Full project abstract (250-1,000 words typically)
- `intellectualMerit` - Intellectual merit statement (why research matters)
- `broaderImpacts` - Broader impacts statement (societal benefits)
- `publicationResearch` - Resulting publications (sometimes listed)
- `publicationConference` - Conference presentations (sometimes listed)

**Text Mining Opportunities:**
- Abstract keyword extraction → product feature matching
- Method mentions ("deep learning", "CRISPR", "mass spectrometry") → required tools
- Dataset mentions ("ImageNet", "TCGA", "Human Connectome") → data analysis needs
- Software mentions ("PyTorch", "TensorFlow", "MATLAB") → existing tech stack
- Technique mentions ("single-cell sequencing", "cryo-EM") → specialized equipment

**Example Abstract Analysis:**
```
Abstract: "This project will develop novel deep learning architectures for
analyzing cryo-EM images of protein complexes. We will use PyTorch to implement
attention-based models trained on the EMPIAR dataset..."

Extracted Signals:
- Method: deep learning, attention mechanisms → ML platform opportunity
- Technique: cryo-EM → electron microscopy facility user
- Software: PyTorch → Python-based tools, GPU infrastructure
- Dataset: EMPIAR → large-scale image processing needs
- Product Fit: Image analysis software, GPU clusters, data storage
```

### 4. Funding Details

Budget information - THE critical buying intent signal.

**Fields:**
- `estimatedTotalAmt` - Total award amount over full duration (USD string)
- `fundsObligatedAmt` - Funds obligated/released to date (USD string)
- `startDate` - Budget start date (YYYY-MM-DD) ← PROCUREMENT WINDOW
- `expDate` - Budget end date (YYYY-MM-DD)
- `date` - Award announcement date

**Budget Analysis:**

NSF awards typically have different budget profiles than NIH:

| Award Amount | NSF Type | Typical Duration | Annual Budget |
|--------------|----------|------------------|---------------|
| $100K-$200K | Small grant, equipment | 2-3 years | $35K-$70K/year |
| $200K-$500K | Standard grant, CAREER | 3-5 years | $50K-$125K/year |
| $500K-$1M | Large collaborative | 3-5 years | $125K-$250K/year |
| $1M-$5M | Center subaward, major equipment | 5 years | $200K-$1M/year |
| $5M-$20M+ | Science & Technology Center, EPSCoR | 5-10 years | $1M-$4M/year |

**CAREER Awards** (Faculty Early Career Development):
- $400K-$500K over 5 years
- First major grant for early career faculty
- Includes education + research components
- Indicates PI building new lab = MAJOR buying opportunity
- Career award in Year 1 → equipment purchases Years 1-2

**Sales Timing:**
- **Months 1-6 of award**: Major equipment purchases, software licenses, infrastructure setup
- **Months 6-18**: Consumables, services, ongoing subscriptions
- **Months 18-36**: Mid-project adjustments, additional needs identified
- **Final 12 months**: Renewal preparation, pilot data generation (if competitive renewal)

**Procurement Cycle Example:**
```
Award Start: September 1, 2023
Total Amount: $500,000 (5 years = $100K/year)

Buying Windows:
- Sept-Dec 2023: Equipment ($30K-$50K), setup costs
- Jan-Aug 2024: First year operations ($40K-$60K)
- Sept 2024-Aug 2025: Year 2 operations ($80K-$100K) ← steady state
- Year 3-4: Maintenance and expansion
- Final year: Renewal preparation (minimal new purchases)

BEST SALES TIMING: Months 2-8 after award start (Sept-April for Sept start)
```

### 5. Institutional Data

Organization information - use for account-based selling and territory assignment.

**Fields:**
- `awardeeName` - Institution legal name (e.g., "Regents of the University of California")
- `awardeeCity`, `awardeeStateCode`, `awardeeZipCode` - Physical location
- `awardeeCountryCode` - Usually "US" (NSF funds primarily US institutions)
- `awardeeDistrictCode` - Congressional district (for policy tracking)

**Institution Analysis:**

Top NSF-funded institutions by total awards (2023):
1. MIT - $300M+ annually (engineering, CS, physics)
2. Stanford - $250M+ (CS, engineering, earth sciences)
3. UC Berkeley - $200M+ (CS, physics, engineering)
4. Cornell - $180M+ (engineering, physical sciences)
5. University of Illinois - $170M+ (CS, engineering, materials)
6. Caltech - $160M+ (astronomy, physics, engineering)
7. University of Michigan - $150M+ (engineering, social sciences)
8. University of Washington - $140M+ (CS, oceanography, engineering)

**Institutional Targeting Strategy:**
- **Research 1 Universities**: High NSF funding = large computational research programs
- **EPSCoR States**: Emerging research capacity = growth opportunities
- **Engineering Schools**: Heavy NSF dependence (vs medical schools = NIH)
- **Department-Level Targeting**: CS departments, engineering schools, physics departments

**Cross-Reference with NIH**:
```sql
-- Find institutions with both NSF and NIH funding
SELECT
  n.institution_name,
  COUNT(DISTINCT n.award_id) as nsf_awards,
  COUNT(DISTINCT h.project_num) as nih_grants,
  SUM(n.estimated_total_amt) as nsf_total,
  SUM(h.award_amount) as nih_total
FROM nsf_awards n
LEFT JOIN nih_grants h ON LOWER(n.awardeeName) LIKE '%' || LOWER(h.org_name) || '%'
GROUP BY n.institution_name
HAVING nsf_awards > 10 AND nih_grants > 10
ORDER BY (nsf_total + nih_total) DESC;
```

### 6. Directorate and Division

NSF organizational structure - enables precise technical targeting.

**NSF Directorates (7 major divisions):**

1. **BIO** - Biological Sciences
   - Focus: Environmental biology, integrative organismal systems, molecular & cellular biosciences
   - Overlap with NIH: Computational biology, bioinformatics, systems biology
   - Budget: ~$800M/year

2. **CISE** - Computer & Information Science & Engineering ← PRIMARY TARGET FOR TECH PRODUCTS
   - Focus: Computing systems, networks, AI/ML, HPC, data science, software engineering
   - No NIH overlap - pure computational research
   - Budget: ~$1.2B/year
   - Subdivisions:
     - CCF: Computing & Communication Foundations (theory, algorithms)
     - CNS: Computer & Network Systems (infrastructure, security, HPC)
     - IIS: Information & Intelligent Systems (AI, ML, robotics, HCI)
     - OAC: Office of Advanced Cyberinfrastructure (national computing resources)

3. **ENG** - Engineering
   - Focus: Chemical, civil, electrical, mechanical engineering, advanced manufacturing
   - Products: Sensors, instrumentation, materials, robotics, simulation software
   - Budget: ~$1B/year

4. **GEO** - Geosciences
   - Focus: Atmospheric sciences, earth sciences, ocean sciences, polar research
   - Products: Remote sensing, GIS software, climate models, oceanographic instruments
   - Budget: ~$1.5B/year

5. **MPS** - Mathematical & Physical Sciences
   - Focus: Astronomy, chemistry, materials research, mathematics, physics
   - Products: Telescopes, spectrometers, supercomputing, quantum systems
   - Budget: ~$1.8B/year

6. **SBE** - Social, Behavioral & Economic Sciences
   - Focus: Anthropology, economics, linguistics, political science, psychology, sociology
   - Products: Survey tools, data platforms, qualitative analysis software
   - Budget: ~$350M/year

7. **EDU** - Education & Human Resources
   - Focus: STEM education, workforce development, broadening participation
   - Budget: ~$1B/year

**Program Element Codes** (6 digits as of April 2024):

Program elements identify specific funding programs within directorates. They changed from 4 to 6 digits in April 2024 for finer granularity.

Examples:
- `176500` - CISE > IIS > Robust Intelligence (AI/ML)
- `765400` - ENG > CBET > Fluid Dynamics
- `176900` - CISE > CNS > Computer Systems Research
- `714200` - CISE > CCF > Algorithmic Foundations
- `125300` - MPS > Physics > Atomic, Molecular, and Optical Physics
- `733200` - GEO > Atmospheric Sciences > Physical & Dynamic Meteorology

**Sales Targeting by Directorate:**

| Directorate | Product Categories | Example Products |
|-------------|-------------------|------------------|
| CISE | HPC, AI/ML platforms, data analytics, dev tools | GPU clusters, TensorFlow, Jupyter, GitHub Enterprise |
| ENG | Simulation software, CAD, sensors, instruments | COMSOL, ANSYS, LabVIEW, oscilloscopes |
| MPS | Scientific computing, visualization, instruments | MATLAB, Mathematica, spectrometers, telescopes |
| GEO | GIS, remote sensing, climate models, oceanographic | ArcGIS, ENVI, WRF model, CTD sensors |
| BIO | Bioinformatics, imaging, field instruments | Geneious, ImageJ, DNA sequencers (overlap w/ NIH) |
| SBE | Statistical software, survey tools, qualitative | SPSS, Qualtrics, NVivo, R/RStudio |

### 7. Award Instrument and Type

Mechanism of funding - indicates project scale and buying patterns.

**Award Instruments:**
- `Standard Grant` - Most common, fixed amount for fixed period
- `Continuing Grant` - Multi-year with annual renewal (more flexibility)
- `Cooperative Agreement` - NSF involvement in project direction (large centers)
- `Contract` - Specific deliverables (less common for research)
- `Fellowship` - Individual support (limited equipment budget)
- `Interagency Agreement` - Collaboration with other agencies

**Award Types (by transaction):**
- `New` - Brand new award (largest buying opportunity)
- `Continuation` - Continuing grant increment (steady-state operations)
- `Supplement` - Additional funds to existing award (specific new needs)
- `Transfer` - PI moved institutions (relocation = re-purchasing opportunity!)
- `Increment` - Incremental funding release
- `REU Supplement` - Research Experience for Undergraduates added (minimal equipment)

**Buying Pattern Analysis:**

| Transaction Type | Buying Behavior | Sales Opportunity |
|------------------|-----------------|-------------------|
| New (Standard Grant) | Major equipment, software licenses, setup | HIGH - full lab setup |
| New (CAREER) | Complete lab infrastructure | VERY HIGH - 5-year commitment |
| Continuation (Year 2+) | Consumables, renewals, maintenance | MEDIUM - recurring revenue |
| Supplement | Specific additional capability | MEDIUM - targeted add-on |
| Transfer | Re-establish lab at new institution | HIGH - buying duplicate equipment |
| Cooperative Agreement | Large-scale infrastructure | VERY HIGH - center-level purchases |

### 8. Agency Program Officials

NSF program directors who managed the award - relationship building targets.

**Fields:**
- `pdPIName` - Program Director name (e.g., "John Smith")
- `programManager` - Program Manager (alternative field)
- `programOfficer` - Program Officer (alternative field)

**Why Program Officers Matter:**

NSF program officers (POs) are typically:
- Rotators from academia on 2-3 year assignments (vs permanent NIH program officers)
- Deeply embedded in research communities
- Influential in shaping funding priorities and review criteria
- Aware of which PIs are rising stars vs established leaders
- Networked across multiple institutions and research groups

**Sales Intelligence Use Cases:**
1. **Relationship Building**: POs rotate back to universities → future customer + advocate
2. **Market Intelligence**: POs know which research areas are "hot" for future funding
3. **Conference Targeting**: POs attend specific conferences → find them, present products
4. **Peer Effects**: Awards managed by same PO often have similar technical needs
5. **Program Trends**: Track which POs fund which topics → predict future award patterns

**Example Query - Find POs Funding AI/ML:**
```sql
SELECT
  pdPIName as program_officer,
  COUNT(DISTINCT id) as awards_managed,
  SUM(estimatedTotalAmt) as total_funding,
  COUNT(DISTINCT awardeeName) as institutions,
  STRING_AGG(DISTINCT piLastName, ', ') as pi_list
FROM nsf_awards
WHERE abstractText LIKE '%machine learning%'
  OR abstractText LIKE '%artificial intelligence%'
  OR abstractText LIKE '%deep learning%'
  OR primaryProgram = '176500' -- Robust Intelligence
GROUP BY pdPIName
HAVING awards_managed > 5
ORDER BY total_funding DESC;
```

### 9. Congressional Data

Geographic and political information - use for regional targeting and advocacy.

**Fields:**
- `awardeeStateCode` - Two-letter state code
- `awardeeDistrictCode` - Congressional district number (e.g., "CA-12" for SF)
- `awardeeCountryCode` - Usually "US"

**EPSCoR States (Established Program to Stimulate Competitive Research):**

NSF designates ~25 states with historically low R&D funding as EPSCoR jurisdictions. These states receive special programs and supplements to build research capacity.

Current EPSCoR jurisdictions include:
- Alabama, Alaska, Arkansas, Delaware, Hawaii, Idaho, Kansas
- Kentucky, Louisiana, Maine, Mississippi, Montana, Nebraska
- Nevada, New Hampshire, New Mexico, North Dakota, Oklahoma
- Rhode Island, South Carolina, South Dakota, Vermont, West Virginia, Wyoming
- Puerto Rico, Guam, US Virgin Islands

**Why EPSCoR Matters for Sales:**
1. **Growth Markets**: Institutions building research capacity = infrastructure purchases
2. **Less Competition**: Fewer established vendor relationships than MIT/Stanford
3. **State Matching Funds**: EPSCoR awards often come with state co-funding (2x budget)
4. **Multi-Institution**: EPSCoR often involves statewide consortia (multiple sales targets)
5. **Facility Investments**: Building up research facilities = major equipment needs

**Regional Sales Strategy:**
```sql
-- Find high-growth EPSCoR institutions
SELECT
  awardeeName,
  awardeeStateCode,
  COUNT(*) as recent_awards,
  SUM(estimatedTotalAmt) as total_funding,
  AVG(estimatedTotalAmt) as avg_award_size
FROM nsf_awards
WHERE awardeeStateCode IN ('WV', 'MS', 'AL', 'NM', 'MT', 'SD')
  AND CAST(SUBSTR(date, 7, 4) AS INTEGER) >= 2022
GROUP BY awardeeName, awardeeStateCode
HAVING recent_awards >= 3
ORDER BY total_funding DESC;
```

### 10. Dates and Temporal Data

Timeline information - use for timing sales outreach and predicting renewals.

**Fields:**
- `date` - Award announcement date (when NSF published award)
- `startDate` - Project start date (when funds become available) ← KEY FOR SALES TIMING
- `expDate` - Project expiration date (when funds run out)
- `publicationDate` - When award details published on NSF website

**Temporal Intelligence:**

**Award Lifecycle:**
```
Proposal Submission → Review (6-12 months) → Award Announcement → Start Date (usually 1-2 months later)
                                                                         ↓
                                                              MAJOR BUYING WINDOW
                                                              (Months 1-6 of project)
                                                                         ↓
                                                              Steady-state operations
                                                              (Months 6-36)
                                                                         ↓
                                                              Renewal preparation
                                                              (Final 12-18 months)
```

**Sales Timing Calculations:**
```python
from datetime import datetime, timedelta

def calculate_buying_windows(award):
    start = datetime.strptime(award['startDate'], '%m/%d/%Y')
    exp = datetime.strptime(award['expDate'], '%m/%d/%Y')

    # Prime buying window: Months 1-6 after start
    prime_window_end = start + timedelta(days=180)

    # Secondary window: Months 6-18
    secondary_window_end = start + timedelta(days=540)

    # Renewal prep window: 12-18 months before expiration
    renewal_prep_start = exp - timedelta(days=540)
    renewal_prep_end = exp - timedelta(days=365)

    return {
        'prime_buying': (start, prime_window_end),
        'secondary_buying': (prime_window_end, secondary_window_end),
        'renewal_prep': (renewal_prep_start, renewal_prep_end),
        'contract_value': award['estimatedTotalAmt'],
        'years_remaining': (exp - datetime.now()).days / 365.0
    }

# Example: Award starts Sept 1, 2023, ends Aug 31, 2026
award = {
    'startDate': '09/01/2023',
    'expDate': '08/31/2026',
    'estimatedTotalAmt': '450000'
}

windows = calculate_buying_windows(award)
# Prime buying: Sept 1, 2023 - March 1, 2024
# Secondary: March 1, 2024 - March 1, 2025
# Renewal prep: March 1, 2025 - September 1, 2025
```

**Multi-Year Tracking:**
```sql
-- Find awards entering final year (renewal opportunity)
SELECT
  id, title, piLastName, piEmail,
  awardeeName,
  estimatedTotalAmt,
  startDate, expDate,
  CAST(JULIANDAY(expDate) - JULIANDAY('now') AS INTEGER) as days_remaining
FROM nsf_awards
WHERE days_remaining BETWEEN 365 AND 545  -- 12-18 months left
  AND estimatedTotalAmt > 300000  -- Large enough for equipment refresh
ORDER BY days_remaining ASC;
```

**Seasonal Patterns:**

NSF award start dates cluster around specific times:
- **September 1**: Most common (aligns with academic year, fiscal year)
- **January 1**: Second most common (calendar year start)
- **June 1**: Summer start (field work, student availability)
- **March 1**: Less common but significant

**Sales Calendar Optimization:**
- **August-October**: Peak buying season (Sept starts)
- **December-February**: Secondary peak (Jan starts)
- **May-July**: Summer buying (June starts, summer student projects)
- **March-April**: Slower period (between major cycles)

## API Access and Authentication

### API Endpoint

**Base URL:** `https://www.research.gov/common/webapi/awardapisearch-v1.htm`

**Method:** GET (query parameters in URL)

**Format:** JSON (as of January 2025, converted from XML)

**Rate Limiting:**
- No explicit rate limit published
- Community best practice: ~1 request per second
- Bulk downloads: Use offset/pagination, throttle to avoid blocks

### Query Parameters

NSF Award Search supports rich query syntax:

| Parameter | Description | Example |
|-----------|-------------|---------|
| `id` | Award ID (exact match) | `id=2145678` |
| `agency` | Always "NSF" | `agency=NSF` |
| `awardeeName` | Institution name (partial match) | `awardeeName=Stanford` |
| `awardeeStateCode` | State code | `awardeeStateCode=CA` |
| `startDateStart` | Start date range begin | `startDateStart=01/01/2023` |
| `startDateEnd` | Start date range end | `startDateEnd=12/31/2023` |
| `expDateStart` | Expiration date range begin | `expDateStart=01/01/2025` |
| `expDateEnd` | Expiration date range end | `expDateEnd=12/31/2025` |
| `estimatedTotalAmtFrom` | Min award amount | `estimatedTotalAmtFrom=500000` |
| `estimatedTotalAmtTo` | Max award amount | `estimatedTotalAmtTo=1000000` |
| `piLastName` | PI last name (partial match) | `piLastName=Smith` |
| `piFirstName` | PI first name (partial match) | `piFirstName=Jane` |
| `fundProgramName` | Program name search | `fundProgramName=CAREER` |
| `primaryProgram` | Program element code | `primaryProgram=176500` |
| `cfdaNumber` | CFDA number | `cfdaNumber=47.070` |
| `abstractText` | Full-text abstract search | `abstractText=machine+learning` |
| `title` | Title search | `title=quantum` |
| `offset` | Pagination offset | `offset=25` |
| `printFields` | Fields to return (comma-separated) | `printFields=id,title,piLastName` |

**Boolean Operators:**
- `+` (plus) = AND logic in abstract/title searches
- Use URL encoding for spaces: `machine+learning` or `machine%20learning`

### Authentication

**No authentication required** - NSF Award Search is a public API. No API key, no registration, no OAuth.

This is a major advantage over many other research APIs (NIH, Semantic Scholar, GitHub all require keys).

### Example API Calls

**1. Find All CAREER Awards at Stanford Starting in 2023:**
```bash
curl "https://www.research.gov/common/webapi/awardapisearch-v1.htm?agency=NSF&awardeeName=Stanford&fundProgramName=CAREER&startDateStart=01/01/2023&startDateEnd=12/31/2023&printFields=id,title,piLastName,piFirstName,piEmail,estimatedTotalAmt,startDate"
```

**2. Find Large AI/ML Awards (>$500K) in Computer Science:**
```bash
curl "https://www.research.gov/common/webapi/awardapisearch-v1.htm?agency=NSF&abstractText=machine+learning&estimatedTotalAmtFrom=500000&primaryProgram=176500&printFields=id,title,piLastName,piEmail,awardeeName,estimatedTotalAmt,abstractText"
```

**3. Find Awards Expiring in 2025 (Renewal Opportunities):**
```bash
curl "https://www.research.gov/common/webapi/awardapisearch-v1.htm?agency=NSF&expDateStart=01/01/2025&expDateEnd=12/31/2025&estimatedTotalAmtFrom=300000&printFields=id,title,piLastName,piEmail,estimatedTotalAmt,expDate,awardeeName"
```

**4. Find All Awards by a Specific PI:**
```bash
curl "https://www.research.gov/common/webapi/awardapisearch-v1.htm?agency=NSF&piLastName=Smith&piFirstName=Jane&printFields=id,title,estimatedTotalAmt,startDate,awardeeName,fundProgramName"
```

**5. Find Awards at EPSCoR Institutions:**
```bash
# West Virginia example
curl "https://www.research.gov/common/webapi/awardapisearch-v1.htm?agency=NSF&awardeeStateCode=WV&startDateStart=01/01/2023&printFields=id,title,piLastName,piEmail,awardeeName,estimatedTotalAmt"
```

### Response Format (JSON)

NSF switched from XML to JSON in January 2025:

```json
{
  "response": {
    "award": [
      {
        "id": "2145678",
        "agency": "NSF",
        "title": "CAREER: Machine Learning for Quantum Materials Design",
        "abstractText": "This Faculty Early Career Development (CAREER) award supports research and education on developing novel machine learning approaches for accelerating the discovery of quantum materials...",
        "piFirstName": "Jane",
        "piMiddeInit": "A",
        "piLastName": "Smith",
        "piEmail": "jsmith@stanford.edu",
        "coPDPI": "John Doe (Co-PI), Sarah Johnson (Co-PI)",
        "awardeeName": "Stanford University",
        "awardeeCity": "Stanford",
        "awardeeStateCode": "CA",
        "awardeeZipCode": "94305",
        "awardeeCountryCode": "US",
        "awardeeDistrictCode": "18",
        "date": "07/15/2023",
        "startDate": "09/01/2023",
        "expDate": "08/31/2028",
        "estimatedTotalAmt": "550000",
        "fundsObligatedAmt": "110000",
        "fundProgramName": "CISE/IIS",
        "primaryProgram": "176500",
        "pdPIName": "Tatiana Korelsky",
        "cfdaNumber": "47.070"
      }
    ]
  }
}
```

**Pagination:**
- Default: 25 results per request
- Use `offset` parameter to retrieve subsequent pages
- `offset=0` (first 25), `offset=25` (next 25), `offset=50` (next 25), etc.
- Response includes total count in some cases (check `response` metadata)

### Error Handling

API returns empty array if no results:
```json
{
  "response": {
    "award": []
  }
}
```

**Common Issues:**
1. **Invalid date format**: Use MM/DD/YYYY, not YYYY-MM-DD
2. **URL encoding**: Spaces in search terms must be encoded (`+` or `%20`)
3. **Field names**: Case-sensitive (`piLastName` not `pilastname`)
4. **Program codes**: Must be exact match (6 digits, e.g., `176500`)

## Python Libraries and Code Examples

### Option 1: fundNSF (Wrapper Library)

**GitHub:** https://github.com/JDGarner/fundNSF
**PyPI:** `pip install fundNSF`

**Features:**
- Pythonic wrapper around NSF Award Search API
- Automatic pagination
- Result caching
- Pandas DataFrame export
- Type hints

**Installation:**
```bash
pip install fundNSF
```

**Basic Usage:**
```python
from fundNSF import NSFSearch

# Initialize search client
nsf = NSFSearch()

# Search by PI name
results = nsf.search(
    piLastName="Smith",
    piFirstName="Jane"
)

# Iterate over awards
for award in results:
    print(f"{award.id}: {award.title}")
    print(f"  PI: {award.piFirstName} {award.piLastName} ({award.piEmail})")
    print(f"  Institution: {award.awardeeName}")
    print(f"  Amount: ${award.estimatedTotalAmt}")
    print(f"  Period: {award.startDate} - {award.expDate}")
    print()

# Search by keyword in abstract
ml_awards = nsf.search(
    abstractText="machine learning",
    startDateStart="01/01/2023",
    startDateEnd="12/31/2023",
    estimatedTotalAmtFrom=500000
)

# Export to pandas DataFrame
import pandas as pd
df = pd.DataFrame([vars(award) for award in ml_awards])
df.to_csv('nsf_ml_awards.csv', index=False)
```

**Advanced Search:**
```python
# Find CAREER awards at top CS schools
institutions = ["MIT", "Stanford", "Carnegie Mellon", "Berkeley", "Cornell"]

career_awards = []
for inst in institutions:
    results = nsf.search(
        awardeeName=inst,
        fundProgramName="CAREER",
        primaryProgram="176500",  # Robust Intelligence (AI/ML)
        startDateStart="01/01/2020",
        startDateEnd="12/31/2023"
    )
    career_awards.extend(results)

# Group by institution
from collections import defaultdict
by_institution = defaultdict(list)
for award in career_awards:
    by_institution[award.awardeeName].append(award)

# Find institutions with most CAREER awards
for inst, awards in sorted(by_institution.items(), key=lambda x: len(x[1]), reverse=True):
    total_funding = sum(int(a.estimatedTotalAmt) for a in awards)
    print(f"{inst}: {len(awards)} CAREER awards, ${total_funding:,} total")
```

**Pagination Handling:**
```python
# fundNSF handles pagination automatically, but you can control it:
results = nsf.search(
    abstractText="deep learning",
    startDateStart="01/01/2023",
    max_results=100  # Retrieve up to 100 results (4 pages)
)

# Or manually paginate:
offset = 0
all_results = []
while True:
    batch = nsf.search(
        abstractText="quantum computing",
        offset=offset,
        limit=25  # Page size
    )
    if not batch:
        break
    all_results.extend(batch)
    offset += 25
    if len(all_results) >= 200:  # Stop after 200 results
        break
```

### Option 2: nsfsearch (CLI + Library)

**GitHub:** https://github.com/schorsch3000/nsfsearch
**PyPI:** `pip install nsfsearch`

**Features:**
- Command-line interface for quick searches
- Programmatic API
- JSON output
- Award detail fetching

**Installation:**
```bash
pip install nsfsearch
```

**Command-Line Usage:**
```bash
# Search by keyword
nsfsearch --abstract "machine learning" --start-date 2023-01-01

# Search by PI
nsfsearch --pi-last-name Smith --pi-first-name Jane

# Search with amount filter
nsfsearch --abstract "deep learning" --amount-from 500000 --output results.json

# Search CAREER awards
nsfsearch --program CAREER --directorate CISE

# Get specific award details
nsfsearch --award-id 2145678
```

**Python API:**
```python
import nsfsearch

# Search for awards
results = nsfsearch.search(
    abstract="protein folding",
    amount_from=300000,
    start_date_start="2022-01-01",
    start_date_end="2024-12-31"
)

# Process results
for award in results:
    print(f"{award['id']}: {award['title']}")
    print(f"  PI: {award['piFirstName']} {award['piLastName']}")
    print(f"  Email: {award.get('piEmail', 'N/A')}")
    print(f"  Amount: ${int(award['estimatedTotalAmt']):,}")

    # Extract keywords from abstract
    abstract = award.get('abstractText', '').lower()
    keywords = []
    if 'deep learning' in abstract: keywords.append('deep learning')
    if 'tensorflow' in abstract: keywords.append('TensorFlow')
    if 'pytorch' in abstract: keywords.append('PyTorch')
    if 'gpu' in abstract or 'cuda' in abstract: keywords.append('GPU computing')
    if keywords:
        print(f"  Tech: {', '.join(keywords)}")
    print()

# Get award details
award_detail = nsfsearch.get_award("2145678")
print(award_detail['abstractText'])
print(award_detail.get('intellectualMerit', 'N/A'))
```

### Option 3: Direct requests (Full Control)

For maximum flexibility, use `requests` directly:

**Installation:**
```bash
pip install requests
```

**Complete Implementation:**
```python
import requests
import time
from typing import List, Dict, Optional
from datetime import datetime
import json

class NSFAwardSearch:
    """Direct API client for NSF Award Search."""

    BASE_URL = "https://www.research.gov/common/webapi/awardapisearch-v1.htm"

    def __init__(self, rate_limit_delay: float = 1.0):
        """Initialize with rate limiting (seconds between requests)."""
        self.rate_limit_delay = rate_limit_delay
        self.last_request_time = 0

    def _rate_limit(self):
        """Enforce rate limiting."""
        elapsed = time.time() - self.last_request_time
        if elapsed < self.rate_limit_delay:
            time.sleep(self.rate_limit_delay - elapsed)
        self.last_request_time = time.time()

    def search(
        self,
        award_id: Optional[str] = None,
        pi_last_name: Optional[str] = None,
        pi_first_name: Optional[str] = None,
        awardee_name: Optional[str] = None,
        awardee_state: Optional[str] = None,
        abstract_text: Optional[str] = None,
        title: Optional[str] = None,
        fund_program_name: Optional[str] = None,
        primary_program: Optional[str] = None,
        start_date_start: Optional[str] = None,
        start_date_end: Optional[str] = None,
        exp_date_start: Optional[str] = None,
        exp_date_end: Optional[str] = None,
        amount_from: Optional[int] = None,
        amount_to: Optional[int] = None,
        offset: int = 0,
        print_fields: Optional[List[str]] = None
    ) -> List[Dict]:
        """
        Search NSF awards with flexible parameters.

        Dates should be in MM/DD/YYYY format.
        """
        self._rate_limit()

        # Build query parameters
        params = {"agency": "NSF", "offset": offset}

        if award_id: params["id"] = award_id
        if pi_last_name: params["piLastName"] = pi_last_name
        if pi_first_name: params["piFirstName"] = pi_first_name
        if awardee_name: params["awardeeName"] = awardee_name
        if awardee_state: params["awardeeStateCode"] = awardee_state
        if abstract_text: params["abstractText"] = abstract_text
        if title: params["title"] = title
        if fund_program_name: params["fundProgramName"] = fund_program_name
        if primary_program: params["primaryProgram"] = primary_program
        if start_date_start: params["startDateStart"] = start_date_start
        if start_date_end: params["startDateEnd"] = start_date_end
        if exp_date_start: params["expDateStart"] = exp_date_start
        if exp_date_end: params["expDateEnd"] = exp_date_end
        if amount_from: params["estimatedTotalAmtFrom"] = amount_from
        if amount_to: params["estimatedTotalAmtTo"] = amount_to

        if print_fields:
            params["printFields"] = ",".join(print_fields)

        # Make request
        response = requests.get(self.BASE_URL, params=params)
        response.raise_for_status()

        # Parse JSON response
        data = response.json()
        awards = data.get("response", {}).get("award", [])

        # Handle single award vs array
        if isinstance(awards, dict):
            awards = [awards]

        return awards

    def search_all(self, max_results: int = 1000, **kwargs) -> List[Dict]:
        """
        Search with automatic pagination up to max_results.
        """
        all_awards = []
        offset = 0

        while len(all_awards) < max_results:
            batch = self.search(offset=offset, **kwargs)
            if not batch:
                break
            all_awards.extend(batch)
            offset += 25  # NSF returns 25 results per page
            if len(batch) < 25:  # Last page
                break

        return all_awards[:max_results]

    def get_award(self, award_id: str) -> Optional[Dict]:
        """Get single award by ID."""
        results = self.search(award_id=award_id)
        return results[0] if results else None

# Example usage
if __name__ == "__main__":
    nsf = NSFAwardSearch(rate_limit_delay=1.0)

    # Find CAREER awards in AI/ML starting in 2023
    career_awards = nsf.search_all(
        fund_program_name="CAREER",
        abstract_text="machine learning",
        start_date_start="01/01/2023",
        start_date_end="12/31/2023",
        amount_from=400000,
        max_results=100
    )

    print(f"Found {len(career_awards)} CAREER awards")

    for award in career_awards[:10]:
        print(f"\n{award['id']}: {award['title']}")
        print(f"  PI: {award['piFirstName']} {award['piLastName']}")
        print(f"  Email: {award.get('piEmail', 'N/A')}")
        print(f"  Institution: {award['awardeeName']}")
        print(f"  Amount: ${int(award['estimatedTotalAmt']):,}")
        print(f"  Period: {award['startDate']} - {award['expDate']}")

        # Calculate buying window
        start = datetime.strptime(award['startDate'], '%m/%d/%Y')
        months_elapsed = (datetime.now() - start).days / 30.0

        if 0 <= months_elapsed <= 6:
            print("  🔥 PRIME BUYING WINDOW (Months 1-6)")
        elif 6 < months_elapsed <= 18:
            print("  📈 SECONDARY WINDOW (Months 6-18)")
        else:
            exp = datetime.strptime(award['expDate'], '%m/%d/%Y')
            months_remaining = (exp - datetime.now()).days / 30.0
            if 12 <= months_remaining <= 18:
                print("  🔄 RENEWAL PREP WINDOW")

    # Save to JSON
    with open('nsf_career_awards.json', 'w') as f:
        json.dump(career_awards, f, indent=2)
```

**Sales Intelligence Pipeline:**
```python
# Complete sales targeting pipeline
import pandas as pd
from collections import Counter

def analyze_nsf_opportunities(keywords: List[str], product_category: str):
    """
    Find and rank sales opportunities based on keywords.
    """
    nsf = NSFAwardSearch()

    # Search for recent, large awards matching keywords
    all_opportunities = []
    for keyword in keywords:
        awards = nsf.search_all(
            abstract_text=keyword,
            start_date_start="01/01/2023",
            start_date_end="12/31/2024",
            amount_from=200000,
            max_results=200
        )
        all_opportunities.extend(awards)

    # Deduplicate by award ID
    seen_ids = set()
    unique_awards = []
    for award in all_opportunities:
        if award['id'] not in seen_ids:
            seen_ids.add(award['id'])
            unique_awards.append(award)

    # Score opportunities
    scored_opps = []
    for award in unique_awards:
        start = datetime.strptime(award['startDate'], '%m/%d/%Y')
        exp = datetime.strptime(award['expDate'], '%m/%d/%Y')
        months_since_start = (datetime.now() - start).days / 30.0
        months_until_exp = (exp - datetime.now()).days / 30.0

        # Scoring criteria
        score = 0
        stage = "unknown"

        # Prime buying window (months 1-6)
        if 0 <= months_since_start <= 6:
            score += 100
            stage = "prime_buying"
        # Secondary window (months 6-18)
        elif 6 < months_since_start <= 18:
            score += 50
            stage = "secondary_buying"
        # Renewal prep (12-18 months left)
        elif 12 <= months_until_exp <= 18:
            score += 70
            stage = "renewal_prep"
        else:
            score += 10
            stage = "steady_state"

        # Award size bonus
        amount = int(award['estimatedTotalAmt'])
        if amount >= 1000000:
            score += 50
        elif amount >= 500000:
            score += 30
        elif amount >= 300000:
            score += 15

        # CAREER award bonus (building new lab)
        if 'CAREER' in award.get('fundProgramName', ''):
            score += 40

        # Email available bonus
        if award.get('piEmail'):
            score += 20

        scored_opps.append({
            'award_id': award['id'],
            'score': score,
            'stage': stage,
            'pi_name': f"{award['piFirstName']} {award['piLastName']}",
            'pi_email': award.get('piEmail', 'N/A'),
            'institution': award['awardeeName'],
            'title': award['title'],
            'amount': amount,
            'start_date': award['startDate'],
            'exp_date': award['expDate'],
            'months_since_start': round(months_since_start, 1),
            'months_until_exp': round(months_until_exp, 1),
            'abstract': award.get('abstractText', '')[:200] + '...'
        })

    # Sort by score
    scored_opps.sort(key=lambda x: x['score'], reverse=True)

    # Create DataFrame
    df = pd.DataFrame(scored_opps)

    # Generate report
    print(f"\n{'='*80}")
    print(f"NSF SALES OPPORTUNITIES: {product_category}")
    print(f"{'='*80}\n")

    print(f"Total Opportunities: {len(df)}")
    print(f"Total Funding: ${df['amount'].sum():,}")
    print(f"Average Award: ${df['amount'].mean():,.0f}")
    print(f"\nBy Stage:")
    print(df['stage'].value_counts())
    print(f"\nTop 10 Institutions:")
    print(df['institution'].value_counts().head(10))

    # Top 20 opportunities
    print(f"\n{'='*80}")
    print("TOP 20 OPPORTUNITIES (Highest Score)")
    print(f"{'='*80}\n")

    for i, opp in enumerate(df.head(20).to_dict('records'), 1):
        print(f"{i}. [{opp['score']} pts] {opp['pi_name']} - {opp['institution']}")
        print(f"   Award: {opp['award_id']} | Amount: ${opp['amount']:,} | Stage: {opp['stage']}")
        print(f"   Email: {opp['pi_email']}")
        print(f"   Timeline: {opp['months_since_start']}mo since start, {opp['months_until_exp']}mo until expiration")
        print(f"   Title: {opp['title'][:80]}...")
        print()

    # Export
    filename = f"nsf_opportunities_{product_category.replace(' ', '_')}.csv"
    df.to_csv(filename, index=False)
    print(f"Full report exported to: {filename}")

    return df

# Example: Find opportunities for GPU cluster sales
gpu_opps = analyze_nsf_opportunities(
    keywords=["machine learning", "deep learning", "neural networks", "GPU", "high performance computing"],
    product_category="GPU Clusters"
)
```

## TypeScript Implementation

### Entity Type Definition

```typescript
import { ulid } from 'ulid';

/**
 * NSF Award entity for vault storage
 */
export interface NSFAward {
  // Identity
  id: string;                           // ULID: nsf_01JQRST...
  type: 'nsf-award';
  award_id: string;                     // NSF award ID: "2145678"

  // Project Details
  title: string;
  abstract?: string;
  intellectual_merit?: string;
  broader_impacts?: string;

  // Principal Investigator
  pi_first_name: string;
  pi_last_name: string;
  pi_middle_init?: string;
  pi_email?: string;                    // GOLD - direct contact
  pi_phone?: string;
  co_pis?: string[];                    // Co-PI names

  // Institution
  institution_name: string;
  institution_city: string;
  institution_state: string;
  institution_zip?: string;
  institution_country: string;
  congressional_district?: string;

  // Funding Details
  total_amount: number;                 // Total award amount (USD)
  obligated_amount: number;             // Funds obligated to date
  start_date: string;                   // YYYY-MM-DD
  end_date: string;                     // YYYY-MM-DD
  award_date: string;                   // YYYY-MM-DD

  // NSF Organization
  directorate?: string;                 // CISE, ENG, MPS, BIO, GEO, SBE, EDU
  division?: string;
  program_name?: string;
  program_element_code?: string;        // 6-digit code (e.g., "176500")
  cfda_number?: string;                 // Catalog of Federal Domestic Assistance

  // Award Type
  award_instrument?: string;            // Standard Grant, Continuing Grant, etc.
  transaction_type?: string;            // New, Continuation, Supplement, Transfer

  // NSF Officials
  program_officer?: string;
  program_manager?: string;

  // Publications (if available)
  publications?: string[];
  conferences?: string[];

  // Derived/Computed Fields
  buying_stage?: 'prime' | 'secondary' | 'renewal_prep' | 'steady_state';
  months_since_start?: number;
  months_until_expiration?: number;
  annual_budget?: number;               // Total / years

  // Cross-Links to Other Vault Entities
  orcid_profile?: string;               // [[orcid-profiles/...]] if found
  github_profile?: string;              // [[github-profiles/...]] if found
  nih_grants?: string[];                // [[nih-grants/...]] if PI has NIH funding
  pubmed_papers?: string[];             // [[pubmed-articles/...]] from publications
  semantic_scholar_papers?: string[];   // [[semantic-scholar-papers/...]]

  // Metadata
  data_source: 'nsf-award-search';
  last_updated: string;                 // ISO 8601
  vault_created: string;                // ISO 8601
}

/**
 * Generate ULID with nsf_ prefix
 */
export function createNSFAwardId(): string {
  return `nsf_${ulid()}`;
}

/**
 * Calculate buying stage based on dates
 */
export function calculateBuyingStage(startDate: string, endDate: string): {
  stage: 'prime' | 'secondary' | 'renewal_prep' | 'steady_state';
  monthsSinceStart: number;
  monthsUntilExpiration: number;
} {
  const now = new Date();
  const start = new Date(startDate);
  const end = new Date(endDate);

  const monthsSinceStart = (now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 30);
  const monthsUntilExpiration = (end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24 * 30);

  let stage: 'prime' | 'secondary' | 'renewal_prep' | 'steady_state';

  if (monthsSinceStart >= 0 && monthsSinceStart <= 6) {
    stage = 'prime';
  } else if (monthsSinceStart > 6 && monthsSinceStart <= 18) {
    stage = 'secondary';
  } else if (monthsUntilExpiration >= 12 && monthsUntilExpiration <= 18) {
    stage = 'renewal_prep';
  } else {
    stage = 'steady_state';
  }

  return {
    stage,
    monthsSinceStart: Math.round(monthsSinceStart * 10) / 10,
    monthsUntilExpiration: Math.round(monthsUntilExpiration * 10) / 10
  };
}

/**
 * Score opportunity quality (0-100)
 */
export function scoreOpportunity(award: NSFAward): number {
  let score = 0;

  // Buying stage scoring
  switch (award.buying_stage) {
    case 'prime': score += 40; break;
    case 'secondary': score += 20; break;
    case 'renewal_prep': score += 30; break;
    case 'steady_state': score += 5; break;
  }

  // Award size scoring
  if (award.total_amount >= 1000000) score += 25;
  else if (award.total_amount >= 500000) score += 15;
  else if (award.total_amount >= 300000) score += 8;
  else if (award.total_amount >= 200000) score += 3;

  // CAREER award bonus (new lab setup)
  if (award.program_name?.includes('CAREER')) score += 15;

  // Email available bonus
  if (award.pi_email) score += 10;

  // Transfer award bonus (PI moving institutions = re-buying)
  if (award.transaction_type === 'Transfer') score += 10;

  return Math.min(score, 100);
}
```

### Importer Class

```typescript
import axios, { AxiosInstance } from 'axios';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as yaml from 'js-yaml';
import matter from 'gray-matter';

interface NSFAPIResponse {
  response: {
    award: NSFAPIAward[];
  };
}

interface NSFAPIAward {
  id: string;
  agency: string;
  title: string;
  abstractText?: string;
  intellectualMerit?: string;
  broaderImpacts?: string;
  piFirstName: string;
  piLastName: string;
  piMiddeInit?: string;
  piEmail?: string;
  piPhone?: string;
  coPDPI?: string;
  awardeeName: string;
  awardeeCity: string;
  awardeeStateCode: string;
  awardeeZipCode?: string;
  awardeeCountryCode: string;
  awardeeDistrictCode?: string;
  estimatedTotalAmt: string;
  fundsObligatedAmt: string;
  startDate: string;
  expDate: string;
  date: string;
  fundProgramName?: string;
  primaryProgram?: string;
  cfdaNumber?: string;
  pdPIName?: string;
  programManager?: string;
  publicationResearch?: string;
  publicationConference?: string;
}

/**
 * NSF Award Search API Client
 */
export class NSFImporter {
  private client: AxiosInstance;
  private vaultPath: string;
  private rateLimitDelay: number;
  private lastRequestTime: number = 0;

  constructor(vaultPath: string, rateLimitDelay: number = 1000) {
    this.vaultPath = vaultPath;
    this.rateLimitDelay = rateLimitDelay;

    this.client = axios.create({
      baseURL: 'https://www.research.gov/common/webapi',
      timeout: 30000,
      headers: {
        'User-Agent': 'NSF-Vault-Importer/1.0'
      }
    });
  }

  /**
   * Enforce rate limiting
   */
  private async rateLimit(): Promise<void> {
    const elapsed = Date.now() - this.lastRequestTime;
    if (elapsed < this.rateLimitDelay) {
      await new Promise(resolve => setTimeout(resolve, this.rateLimitDelay - elapsed));
    }
    this.lastRequestTime = Date.now();
  }

  /**
   * Search NSF awards
   */
  async searchAwards(params: {
    awardId?: string;
    piLastName?: string;
    piFirstName?: string;
    awardeeName?: string;
    awardeeState?: string;
    abstractText?: string;
    title?: string;
    fundProgramName?: string;
    primaryProgram?: string;
    startDateStart?: string;  // MM/DD/YYYY
    startDateEnd?: string;
    expDateStart?: string;
    expDateEnd?: string;
    amountFrom?: number;
    amountTo?: number;
    offset?: number;
  }): Promise<NSFAPIAward[]> {
    await this.rateLimit();

    const queryParams: any = {
      agency: 'NSF',
      offset: params.offset || 0
    };

    if (params.awardId) queryParams.id = params.awardId;
    if (params.piLastName) queryParams.piLastName = params.piLastName;
    if (params.piFirstName) queryParams.piFirstName = params.piFirstName;
    if (params.awardeeName) queryParams.awardeeName = params.awardeeName;
    if (params.awardeeState) queryParams.awardeeStateCode = params.awardeeState;
    if (params.abstractText) queryParams.abstractText = params.abstractText;
    if (params.title) queryParams.title = params.title;
    if (params.fundProgramName) queryParams.fundProgramName = params.fundProgramName;
    if (params.primaryProgram) queryParams.primaryProgram = params.primaryProgram;
    if (params.startDateStart) queryParams.startDateStart = params.startDateStart;
    if (params.startDateEnd) queryParams.startDateEnd = params.startDateEnd;
    if (params.expDateStart) queryParams.expDateStart = params.expDateStart;
    if (params.expDateEnd) queryParams.expDateEnd = params.expDateEnd;
    if (params.amountFrom) queryParams.estimatedTotalAmtFrom = params.amountFrom;
    if (params.amountTo) queryParams.estimatedTotalAmtTo = params.amountTo;

    try {
      const response = await this.client.get<NSFAPIResponse>('/awardapisearch-v1.htm', {
        params: queryParams
      });

      const awards = response.data.response.award;
      return Array.isArray(awards) ? awards : (awards ? [awards] : []);
    } catch (error: any) {
      console.error('NSF API error:', error.message);
      throw error;
    }
  }

  /**
   * Search with automatic pagination
   */
  async searchAllAwards(params: any, maxResults: number = 1000): Promise<NSFAPIAward[]> {
    const allAwards: NSFAPIAward[] = [];
    let offset = 0;

    while (allAwards.length < maxResults) {
      const batch = await this.searchAwards({ ...params, offset });

      if (batch.length === 0) break;

      allAwards.push(...batch);
      offset += 25;  // NSF returns 25 per page

      if (batch.length < 25) break;  // Last page
    }

    return allAwards.slice(0, maxResults);
  }

  /**
   * Get single award by ID
   */
  async getAward(awardId: string): Promise<NSFAPIAward | null> {
    const results = await this.searchAwards({ awardId });
    return results[0] || null;
  }

  /**
   * Convert NSF API date (MM/DD/YYYY) to ISO (YYYY-MM-DD)
   */
  private convertDate(nsfDate: string): string {
    const [month, day, year] = nsfDate.split('/');
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  }

  /**
   * Parse co-PI string into array
   */
  private parseCoPIs(coPDPI?: string): string[] {
    if (!coPDPI) return [];
    return coPDPI
      .split(/[,;]/)
      .map(name => name.trim())
      .filter(name => name.length > 0);
  }

  /**
   * Extract directorate from program name
   */
  private extractDirectorate(programName?: string): string | undefined {
    if (!programName) return undefined;

    const directorates: { [key: string]: string } = {
      'CISE': 'Computer & Information Science & Engineering',
      'ENG': 'Engineering',
      'MPS': 'Mathematical & Physical Sciences',
      'BIO': 'Biological Sciences',
      'GEO': 'Geosciences',
      'SBE': 'Social, Behavioral & Economic Sciences',
      'EDU': 'Education & Human Resources',
      'EHR': 'Education & Human Resources'
    };

    for (const [abbr, full] of Object.entries(directorates)) {
      if (programName.includes(abbr)) return abbr;
    }

    return undefined;
  }

  /**
   * Transform NSF API award to vault entity
   */
  transformToEntity(apiAward: NSFAPIAward): NSFAward {
    const startDate = this.convertDate(apiAward.startDate);
    const endDate = this.convertDate(apiAward.expDate);
    const awardDate = this.convertDate(apiAward.date);

    const totalAmount = parseInt(apiAward.estimatedTotalAmt);
    const obligatedAmount = parseInt(apiAward.fundsObligatedAmt);

    // Calculate duration and annual budget
    const start = new Date(startDate);
    const end = new Date(endDate);
    const durationYears = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365);
    const annualBudget = Math.round(totalAmount / durationYears);

    // Calculate buying stage
    const { stage, monthsSinceStart, monthsUntilExpiration } = calculateBuyingStage(startDate, endDate);

    const entity: NSFAward = {
      id: createNSFAwardId(),
      type: 'nsf-award',
      award_id: apiAward.id,

      title: apiAward.title,
      abstract: apiAward.abstractText,
      intellectual_merit: apiAward.intellectualMerit,
      broader_impacts: apiAward.broaderImpacts,

      pi_first_name: apiAward.piFirstName,
      pi_last_name: apiAward.piLastName,
      pi_middle_init: apiAward.piMiddeInit,
      pi_email: apiAward.piEmail,
      pi_phone: apiAward.piPhone,
      co_pis: this.parseCoPIs(apiAward.coPDPI),

      institution_name: apiAward.awardeeName,
      institution_city: apiAward.awardeeCity,
      institution_state: apiAward.awardeeStateCode,
      institution_zip: apiAward.awardeeZipCode,
      institution_country: apiAward.awardeeCountryCode,
      congressional_district: apiAward.awardeeDistrictCode,

      total_amount: totalAmount,
      obligated_amount: obligatedAmount,
      annual_budget: annualBudget,
      start_date: startDate,
      end_date: endDate,
      award_date: awardDate,

      directorate: this.extractDirectorate(apiAward.fundProgramName),
      program_name: apiAward.fundProgramName,
      program_element_code: apiAward.primaryProgram,
      cfda_number: apiAward.cfdaNumber,

      program_officer: apiAward.pdPIName,
      program_manager: apiAward.programManager,

      buying_stage: stage,
      months_since_start: monthsSinceStart,
      months_until_expiration: monthsUntilExpiration,

      data_source: 'nsf-award-search',
      last_updated: new Date().toISOString(),
      vault_created: new Date().toISOString()
    };

    return entity;
  }

  /**
   * Generate markdown filename from award
   */
  private generateFilename(entity: NSFAward): string {
    // Use award ID as filename for uniqueness
    return `${entity.award_id}.md`;
  }

  /**
   * Write award to vault as markdown file
   */
  async writeAwardFile(entity: NSFAward): Promise<string> {
    const dirPath = path.join(this.vaultPath, 'nsf-awards');
    await fs.mkdir(dirPath, { recursive: true });

    const filename = this.generateFilename(entity);
    const filePath = path.join(dirPath, filename);

    // Prepare frontmatter (exclude body fields)
    const { abstract, intellectual_merit, broader_impacts, ...frontmatter } = entity;

    // Prepare body content
    const bodyParts: string[] = [];

    bodyParts.push('## Abstract\n');
    bodyParts.push(abstract || 'No abstract available.');
    bodyParts.push('\n');

    if (intellectual_merit) {
      bodyParts.push('## Intellectual Merit\n');
      bodyParts.push(intellectual_merit);
      bodyParts.push('\n');
    }

    if (broader_impacts) {
      bodyParts.push('## Broader Impacts\n');
      bodyParts.push(broader_impacts);
      bodyParts.push('\n');
    }

    // Buying stage indicator
    bodyParts.push('## Sales Intelligence\n');
    bodyParts.push(`**Buying Stage:** ${entity.buying_stage}\n`);
    bodyParts.push(`**Months Since Start:** ${entity.months_since_start}\n`);
    bodyParts.push(`**Months Until Expiration:** ${entity.months_until_expiration}\n`);
    bodyParts.push(`**Annual Budget:** $${entity.annual_budget?.toLocaleString()}\n`);
    bodyParts.push(`**Opportunity Score:** ${scoreOpportunity(entity)}/100\n`);

    const body = bodyParts.join('\n');

    // Generate markdown with gray-matter
    const content = matter.stringify(body, frontmatter);

    await fs.writeFile(filePath, content, 'utf-8');

    console.log(`✓ Written: ${filename}`);
    return filePath;
  }

  /**
   * Import awards matching criteria
   */
  async importAwards(searchParams: any, maxResults: number = 100): Promise<string[]> {
    console.log('Searching NSF Award Search API...');
    const apiAwards = await this.searchAllAwards(searchParams, maxResults);

    console.log(`Found ${apiAwards.length} awards, importing to vault...`);

    const filePaths: string[] = [];
    for (const apiAward of apiAwards) {
      const entity = this.transformToEntity(apiAward);
      const filePath = await this.writeAwardFile(entity);
      filePaths.push(filePath);
    }

    console.log(`✓ Imported ${filePaths.length} NSF awards`);
    return filePaths;
  }
}

// Example usage
async function main() {
  const importer = new NSFImporter('/Users/sness/data/dev/doibio/vault');

  // Import CAREER awards in AI/ML starting 2023-2024
  await importer.importAwards({
    fundProgramName: 'CAREER',
    abstractText: 'machine learning',
    startDateStart: '01/01/2023',
    startDateEnd: '12/31/2024',
    amountFrom: 400000
  }, 50);

  // Import large computational awards expiring soon (renewal opportunities)
  await importer.importAwards({
    primaryProgram: '176500',  // CISE/IIS Robust Intelligence
    expDateStart: '01/01/2025',
    expDateEnd: '12/31/2025',
    amountFrom: 500000
  }, 50);
}
```

## Vault Storage Structure

### Directory Organization

```
vault/
  nsf-awards/
    2145678.md
    1947892.md
    2234567.md
    ...
```

**File Naming:** Use NSF award ID (7 digits) as filename for unambiguous matching and easy lookup.

### Frontmatter Schema

```yaml
---
# Identity
id: nsf_01JQRSTUVWXYZ0123456789AB
type: nsf-award
award_id: "2145678"

# Project
title: "CAREER: Machine Learning for Quantum Materials Design"

# Principal Investigator
pi_first_name: Jane
pi_middle_init: A
pi_last_name: Smith
pi_email: jsmith@stanford.edu
pi_phone: "+1-650-555-1234"
co_pis:
  - "John Doe"
  - "Sarah Johnson"

# Institution
institution_name: Stanford University
institution_city: Stanford
institution_state: CA
institution_zip: "94305"
institution_country: US
congressional_district: "18"

# Funding
total_amount: 550000
obligated_amount: 110000
annual_budget: 110000
start_date: "2023-09-01"
end_date: "2028-08-31"
award_date: "2023-07-15"

# NSF Organization
directorate: CISE
program_name: CISE/IIS
program_element_code: "176500"
cfda_number: "47.070"

# Award Type
award_instrument: Standard Grant
transaction_type: New

# NSF Officials
program_officer: Tatiana Korelsky

# Buying Intelligence
buying_stage: prime
months_since_start: 3.2
months_until_expiration: 54.8

# Cross-Links
orcid_profile: "[[orcid-profiles/0000-0002-1234-5678]]"
github_profile: "[[github-profiles/janesmith]]"
pubmed_papers:
  - "[[pubmed-articles/38123456]]"
  - "[[pubmed-articles/37234567]]"

# Metadata
data_source: nsf-award-search
last_updated: "2025-01-15T10:30:00Z"
vault_created: "2025-01-15T10:30:00Z"
---

## Abstract

This Faculty Early Career Development (CAREER) award supports research and education on developing novel machine learning approaches for accelerating the discovery of quantum materials with desired properties. The project will create interpretable deep learning models that can predict material properties from crystal structure and guide experimental synthesis efforts...

## Intellectual Merit

The intellectual merit of this project lies in advancing the fundamental understanding of structure-property relationships in quantum materials through interpretable machine learning. By developing attention-based neural network architectures that explicitly encode physical symmetries and conservation laws, this work will enable more accurate predictions while maintaining physical interpretability...

## Broader Impacts

The broader impacts include training the next generation of data-driven materials scientists through integrated research and education activities. The PI will develop a new undergraduate course on "Machine Learning for Physical Sciences" and organize annual workshops bringing together materials scientists and machine learning researchers...

## Sales Intelligence

**Buying Stage:** prime
**Months Since Start:** 3.2
**Months Until Expiration:** 54.8
**Annual Budget:** $110,000
**Opportunity Score:** 95/100
```

### Cross-Linking Strategies

#### 1. Link to ORCID Profiles

Match PI email domain + name to ORCID records:

```typescript
// In importer after writing NSF award
const orcidId = await findORCIDByName(
  entity.pi_first_name,
  entity.pi_last_name,
  entity.institution_name
);

if (orcidId) {
  entity.orcid_profile = `[[orcid-profiles/${orcidId}]]`;
  // Update award file with link
}
```

#### 2. Link to GitHub Profiles

Search GitHub for PI email or name + institution:

```typescript
// Search GitHub by email
const ghProfile = await searchGitHubByEmail(entity.pi_email);
if (ghProfile) {
  entity.github_profile = `[[github-profiles/${ghProfile.login}]]`;
}
```

#### 3. Link to NIH Grants (Interdisciplinary Researchers)

Cross-reference PI name + institution with NIH Reporter:

```sql
-- Find PIs with both NSF and NIH funding
SELECT
  n.pi_last_name, n.pi_first_name,
  n.institution_name,
  n.award_id as nsf_award,
  h.project_num as nih_grant,
  n.program_name as nsf_program,
  h.activity_code as nih_activity
FROM nsf_awards n
JOIN nih_grants h ON
  LOWER(n.pi_last_name) = LOWER(h.pi_last_name)
  AND LOWER(n.pi_first_name) LIKE LOWER(h.pi_first_name) || '%'
  AND LOWER(n.institution_name) LIKE '%' || LOWER(h.org_name) || '%'
WHERE n.directorate = 'BIO'  -- Biological sciences NSF
  OR h.ic_name LIKE '%NIGMS%';  -- General Medical Sciences NIH
```

Add links in both directions:
- NSF award → `nih_grants: ["[[nih-grants/5R01GM123456]]"]`
- NIH grant → `nsf_awards: ["[[nsf-awards/2145678]]"]`

#### 4. Link to Publications

Use abstract text mining or NSF publication fields:

```typescript
// Extract DOIs from abstract or publication fields
const dois = extractDOIs(entity.abstract + entity.publications?.join(' '));

for (const doi of dois) {
  // Find or create PubMed article
  const pmid = await getPMIDFromDOI(doi);
  if (pmid) {
    entity.pubmed_papers = entity.pubmed_papers || [];
    entity.pubmed_papers.push(`[[pubmed-articles/${pmid}]]`);
  }
}
```

#### 5. Link to Institution Pages

Create institution entity with all awards:

```
vault/
  institutions/
    stanford-university.md  # Links to all Stanford NSF + NIH awards
    mit.md
    uc-berkeley.md
```

Institution page aggregates:
- Total NSF funding by directorate
- Total NIH funding by institute
- Top PIs by funding
- Research themes (from abstracts)
- Buying opportunities (awards in prime/secondary windows)

### Dataview Queries for Obsidian

**Find Prime Buying Opportunities:**
```dataview
TABLE
  pi_last_name as "PI",
  institution_name as "Institution",
  total_amount as "Amount",
  months_since_start as "Months Active",
  program_name as "Program"
FROM "nsf-awards"
WHERE buying_stage = "prime"
  AND total_amount > 300000
SORT total_amount DESC
LIMIT 20
```

**Find CAREER Awards (New Labs):**
```dataview
TABLE
  pi_first_name + " " + pi_last_name as "PI",
  pi_email as "Email",
  institution_name as "Institution",
  total_amount as "Amount",
  start_date as "Start"
FROM "nsf-awards"
WHERE contains(program_name, "CAREER")
SORT start_date DESC
```

**Find Awards Expiring Soon (Renewal Prep):**
```dataview
TABLE
  pi_last_name as "PI",
  title as "Project",
  institution_name as "Institution",
  months_until_expiration as "Months Left",
  total_amount as "Amount"
FROM "nsf-awards"
WHERE buying_stage = "renewal_prep"
SORT months_until_expiration ASC
```

**Top Institutions by NSF Funding:**
```dataview
TABLE
  length(rows) as "# Awards",
  sum(rows.total_amount) as "Total Funding"
FROM "nsf-awards"
GROUP BY institution_name
SORT sum(rows.total_amount) DESC
LIMIT 20
```

**Find Computational Researchers (CISE Directorate):**
```dataview
LIST
FROM "nsf-awards"
WHERE directorate = "CISE"
  AND buying_stage IN ["prime", "secondary"]
SORT total_amount DESC
LIMIT 30
```

## Sales Intelligence Use Cases

### 1. Target Early Career Faculty Building New Labs

**Scenario:** Sell GPU clusters and HPC infrastructure to new CAREER award winners.

**Strategy:**
- Search for CAREER awards in CISE directorate
- Filter for start dates within last 6 months (prime buying window)
- Prioritize AI/ML program elements (176500, 176900)
- Contact within weeks of award start (before competing vendors)

**Query:**
```typescript
const importer = new NSFImporter(vaultPath);
const careerAwards = await importer.searchAllAwards({
  fundProgramName: 'CAREER',
  primaryProgram: '176500',  // Robust Intelligence
  startDateStart: '01/01/2024',
  amountFrom: 400000
}, 100);

for (const award of careerAwards.slice(0, 10)) {
  const entity = importer.transformToEntity(award);
  console.log(`
    PI: ${entity.pi_first_name} ${entity.pi_last_name}
    Email: ${entity.pi_email}
    Institution: ${entity.institution_name}
    Amount: $${entity.total_amount.toLocaleString()}
    Stage: ${entity.buying_stage}

    Talking Points:
    - Building new lab, need computational infrastructure
    - 5-year CAREER funding = long-term relationship
    - Typical spend: $50K-$100K in year 1 for HPC/GPU
    - Reference other CAREER winners at ${entity.institution_name}
  `);
}
```

### 2. Identify Renewal Preparation Opportunities

**Scenario:** Sell data storage and analysis platforms to PIs preparing competitive renewals.

**Strategy:**
- Find awards 12-18 months from expiration
- Large awards ($500K+) have highest renewal stakes
- PIs need to generate impressive results for renewal
- Offer tools that accelerate analysis, visualization, publication

**Query:**
```typescript
const renewalOpps = await importer.searchAllAwards({
  expDateStart: '01/01/2026',
  expDateEnd: '06/30/2026',
  amountFrom: 500000
}, 200);

renewalOpps
  .map(a => importer.transformToEntity(a))
  .filter(e => e.buying_stage === 'renewal_prep')
  .sort((a, b) => b.total_amount - a.total_amount)
  .slice(0, 20)
  .forEach(entity => {
    console.log(`
      Renewal Prep Opportunity:
      PI: ${entity.pi_last_name} (${entity.pi_email})
      Project: ${entity.title}
      Expiring: ${entity.end_date}
      Original Award: $${entity.total_amount.toLocaleString()}

      Pitch:
      - Award expires in ${entity.months_until_expiration} months
      - Need strong results for competitive renewal
      - Our platform accelerates analysis by 10x
      - Case studies from other NSF-funded researchers
      - Special academic pricing for renewal preparation
    `);
  });
```

### 3. Account-Based Selling to Top CS Departments

**Scenario:** Establish relationships with high-volume NSF institutions.

**Strategy:**
- Identify institutions with most CISE funding
- Map all active CISE awards at target institutions
- Identify department chairs, center directors (institutional buyers)
- Offer site licenses, bulk pricing, institutional partnerships

**Query:**
```typescript
const ciseAwards = await importer.searchAllAwards({
  primaryProgram: '17',  // Any CISE program (starts with 17)
  startDateStart: '01/01/2023',
  amountFrom: 200000
}, 500);

// Group by institution
const byInstitution = new Map<string, NSFAward[]>();
for (const award of ciseAwards.map(a => importer.transformToEntity(a))) {
  const inst = award.institution_name;
  if (!byInstitution.has(inst)) byInstitution.set(inst, []);
  byInstitution.get(inst)!.push(award);
}

// Rank institutions
const rankings = Array.from(byInstitution.entries())
  .map(([inst, awards]) => ({
    institution: inst,
    award_count: awards.length,
    total_funding: awards.reduce((sum, a) => sum + a.total_amount, 0),
    active_pis: new Set(awards.map(a => a.pi_email)).size,
    avg_award: awards.reduce((sum, a) => sum + a.total_amount, 0) / awards.length
  }))
  .sort((a, b) => b.total_funding - a.total_funding);

rankings.slice(0, 10).forEach(r => {
  console.log(`
    ${r.institution}
    - CISE Awards: ${r.award_count}
    - Total Funding: $${(r.total_funding / 1e6).toFixed(1)}M
    - Active PIs: ${r.active_pis}
    - Avg Award: $${(r.avg_award / 1000).toFixed(0)}K

    Strategy:
    - Contact department chair + ${r.active_pis} individual PIs
    - Propose institutional site license
    - Reference peer institutions (MIT, Stanford, etc.)
    - Offer training workshops, on-site support
  `);
});
```

### 4. PI Transfer Tracking (Lab Relocations)

**Scenario:** Target PIs moving institutions - they need to re-purchase equipment.

**Strategy:**
- Monitor for "Transfer" transaction type awards
- PI moving from Institution A → Institution B
- Old lab equipment stays behind, need new purchases
- High urgency - PI needs lab operational quickly

**Query:**
```typescript
// Requires access to award history or manual flagging
const transfers = await importer.searchAllAwards({
  // NSF API doesn't directly expose transaction_type in search
  // Would need to fetch individual awards and check
  startDateStart: '01/01/2024',
  amountFrom: 300000
}, 500);

// Check each award for transfer indicator
for (const apiAward of transfers) {
  if (apiAward.transactionType === 'Transfer') {
    const entity = importer.transformToEntity(apiAward);
    console.log(`
      TRANSFER ALERT - High Priority
      PI: ${entity.pi_first_name} ${entity.pi_last_name}
      From: [Requires historical lookup]
      To: ${entity.institution_name}
      Award: $${entity.total_amount.toLocaleString()}

      Opportunity:
      - PI relocating labs = re-buying all equipment
      - Urgency: Need lab operational in 3-6 months
      - Budget: 20-30% of award for equipment
      - Contact immediately, ahead of competitors
      - Offer white-glove setup, training
    `);
  }
}
```

### 5. Cross-Reference with NIH for Interdisciplinary Targeting

**Scenario:** Find computational biologists with both NSF and NIH funding.

**Strategy:**
- Intersection of NSF-BIO and NIH-NIGMS/NHGRI
- These PIs need both wet lab (NIH) and computational (NSF) tools
- Higher total budgets, more diverse product needs
- Strong indicator of well-funded, active labs

**Query:**
```typescript
// After importing both NSF and NIH data to vault
import Database from 'better-sqlite3';

const db = new Database('vault/crm.db');

const interdisciplinary = db.prepare(`
  SELECT
    n.pi_first_name, n.pi_last_name, n.pi_email,
    n.institution_name,
    COUNT(DISTINCT n.id) as nsf_count,
    SUM(n.total_amount) as nsf_total,
    COUNT(DISTINCT h.id) as nih_count,
    SUM(h.award_amount) as nih_total,
    (SUM(n.total_amount) + SUM(h.award_amount)) as combined_total
  FROM nsf_awards n
  JOIN nih_grants h ON
    LOWER(n.pi_last_name) = LOWER(h.pi_last_name)
    AND LOWER(n.pi_first_name) LIKE LOWER(SUBSTR(h.pi_first_name, 1, 1)) || '%'
    AND (
      LOWER(n.institution_name) LIKE '%' || LOWER(h.org_name) || '%'
      OR LOWER(h.org_name) LIKE '%' || LOWER(n.institution_name) || '%'
    )
  WHERE n.directorate IN ('BIO', 'CISE')
    AND h.ic_name IN ('NIGMS', 'NHGRI', 'NCI', 'NIMH')
    AND n.months_since_start < 12  -- Active awards
    AND h.budget_start > DATE('now', '-2 years')
  GROUP BY n.pi_last_name, n.pi_first_name, n.institution_name
  HAVING nsf_count >= 1 AND nih_count >= 1
  ORDER BY combined_total DESC
  LIMIT 50
`).all();

interdisciplinary.forEach((pi: any) => {
  console.log(`
    HIGH-VALUE TARGET: Interdisciplinary Researcher
    Name: ${pi.pi_first_name} ${pi.pi_last_name}
    Email: ${pi.pi_email}
    Institution: ${pi.institution_name}

    Funding Profile:
    - NSF Awards: ${pi.nsf_count} ($${(pi.nsf_total / 1e6).toFixed(1)}M)
    - NIH Grants: ${pi.nih_count} ($${(pi.nih_total / 1e6).toFixed(1)}M)
    - Combined: $${(pi.combined_total / 1e6).toFixed(1)}M

    Product Fit:
    - Computational: HPC, ML platforms, data pipelines
    - Experimental: Sequencers, imaging, lab automation
    - Integration: Analysis tools bridging wet/dry lab

    Approach:
    - Emphasize our computational biology expertise
    - Reference both NSF and NIH success stories
    - Offer bundled pricing (computational + experimental)
  `);
});
```

### 6. Program Officer Relationship Mapping

**Scenario:** Build relationships with NSF program officers for market intelligence.

**Strategy:**
- Track which POs fund which research areas
- POs rotate from academia, return after 2-3 years
- POs attend specific conferences, advisory boards
- POs know emerging research trends before public funding

**Query:**
```typescript
const poAnalysis = db.prepare(`
  SELECT
    program_officer,
    COUNT(DISTINCT award_id) as awards_managed,
    COUNT(DISTINCT institution_name) as institutions,
    SUM(total_amount) as total_funding,
    STRING_AGG(DISTINCT directorate, ', ') as directorates,
    STRING_AGG(DISTINCT program_name, '; ') as programs,
    AVG(total_amount) as avg_award_size
  FROM nsf_awards
  WHERE program_officer IS NOT NULL
    AND start_date > DATE('now', '-3 years')
  GROUP BY program_officer
  HAVING awards_managed > 10
  ORDER BY total_funding DESC
`).all();

poAnalysis.slice(0, 20).forEach((po: any) => {
  console.log(`
    Program Officer: ${po.program_officer}
    - Awards Managed: ${po.awards_managed}
    - Institutions: ${po.institutions}
    - Total Funding: $${(po.total_funding / 1e6).toFixed(1)}M
    - Avg Award: $${(po.avg_award_size / 1000).toFixed(0)}K
    - Focus Areas: ${po.programs}

    Relationship Strategy:
    - Attend conferences where this PO presents
    - Likely rotating back to academia soon (check LinkedIn)
    - Future customer + influential advocate
    - Ask about emerging trends in ${po.directorates}
  `);
});
```

### 7. EPSCoR Growth Market Targeting

**Scenario:** Target emerging research institutions with less vendor competition.

**Strategy:**
- EPSCoR states building research capacity
- Less saturated than MIT/Stanford
- State matching funds = 2x budget leverage
- Multi-institution consortia = larger deals

**Query:**
```typescript
const epscorStates = ['WV', 'MS', 'AL', 'NM', 'MT', 'SD', 'ND', 'AK', 'HI', 'ID', 'KS', 'KY', 'LA', 'ME', 'NV', 'NH', 'OK', 'RI', 'SC', 'VT', 'WY'];

const epscorOpps = await importer.searchAllAwards({
  startDateStart: '01/01/2023',
  amountFrom: 200000
}, 1000);

const epscorAwards = epscorOpps
  .map(a => importer.transformToEntity(a))
  .filter(e => epscorStates.includes(e.institution_state));

// Group by state
const byState = new Map<string, NSFAward[]>();
for (const award of epscorAwards) {
  const state = award.institution_state;
  if (!byState.has(state)) byState.set(state, []);
  byState.get(state)!.push(award);
}

Array.from(byState.entries())
  .sort((a, b) => {
    const sumA = a[1].reduce((s, e) => s + e.total_amount, 0);
    const sumB = b[1].reduce((s, e) => s + e.total_amount, 0);
    return sumB - sumA;
  })
  .slice(0, 10)
  .forEach(([state, awards]) => {
    const totalFunding = awards.reduce((s, e) => s + e.total_amount, 0);
    const institutions = new Set(awards.map(a => a.institution_name));

    console.log(`
      EPSCoR State: ${state}
      - Total Awards: ${awards.length}
      - Total Funding: $${(totalFunding / 1e6).toFixed(1)}M
      - Institutions: ${institutions.size}
      - Top Institutions: ${Array.from(institutions).slice(0, 3).join(', ')}

      Market Opportunity:
      - Building research infrastructure from scratch
      - State matching funds may double effective budget
      - Less vendor competition vs coastal elites
      - Hungry for partnerships, site visits, training
      - Potential for long-term exclusive relationships
    `);
  });
```

### 8. Seasonal Sales Planning

**Scenario:** Optimize sales team calendar based on NSF award cycles.

**Strategy:**
- NSF awards cluster around fiscal year (Sept 1) and calendar year (Jan 1)
- Plan outreach 1-3 months after these dates
- Avoid summer (July-Aug) when faculty travel
- Q4 push for calendar year starters

**Analysis:**
```typescript
// Analyze award start date distribution
const startMonths = epscorAwards.reduce((acc, award) => {
  const month = parseInt(award.start_date.split('-')[1]);
  acc[month] = (acc[month] || 0) + 1;
  return acc;
}, {} as Record<number, number>);

console.log('Award Start Date Distribution:');
Object.entries(startMonths)
  .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
  .forEach(([month, count]) => {
    const monthName = new Date(2024, parseInt(month) - 1, 1).toLocaleString('en-US', { month: 'long' });
    const bar = '█'.repeat(Math.round(count / 5));
    console.log(`${monthName.padEnd(12)} ${bar} ${count}`);
  });

console.log(`
Sales Calendar Recommendations:
- August-October: PEAK SEASON (Sept award starts)
  * Staff fully available
  * Conference presence (major CS/engineering conferences)
  * Aggressive outreach to Sept starters

- December-February: SECONDARY PEAK (Jan starts)
  * Holiday slowdown Dec 15-Jan 5
  * Resume aggressive outreach mid-January

- March-May: Steady State
  * Focus on secondary buying window (6-18mo old awards)
  * Nurture relationships, demos, trials

- June-August: SLOWER PERIOD
  * Faculty travel, conferences, vacation
  * Focus on renewals, existing customers
  * Plan for fall peak season
`);
```

---

## Summary

NSF Award Search provides **comprehensive access to computational and engineering research funding** - the perfect complement to NIH Reporter for targeting academic researchers. The key advantages for sales intelligence:

1. **Different Market Segment**: CS, engineering, math, physics vs biomedical
2. **No API Key Required**: Public access, unlimited searches
3. **Confirmed Budgets**: Awarded funds with precise start/end dates
4. **PI Contact Info**: Direct email addresses for outreach
5. **Program Structure**: Directorates and program elements enable precision targeting
6. **Career Tracking**: CAREER awards = early career PIs building new labs
7. **Transfer Detection**: PI relocations = major re-purchasing opportunities
8. **Renewal Windows**: Expiration dates predict renewal preparation buying

**Cross-source power**: Combine NSF + NIH + ORCID + GitHub + PubMed to identify:
- High-budget PIs with multiple funding sources
- Computational biology (both NSF and NIH)
- Open-source contributors (GitHub) with NSF funding
- Publication velocity (PubMed) correlated with NSF awards
- Career trajectories (ORCID employment) validated by funding

**Vault Architecture**: Store each NSF award as individual markdown file with rich frontmatter, link bidirectionally to ORCID profiles, NIH grants, publications, institutions, and GitHub profiles for complete researcher intelligence.
