# RESEARCH: NIH RePORTER Data Source

## Overview

NIH RePORTER (Research Portfolio Online Reporting Tools Expenditures and Results) is the **definitive database for U.S. federal biomedical research funding**. It's the ultimate signal for **buying intent** in academic research: researchers with active NIH grants have confirmed budgets, procurement timelines, and purchasing authority.

**The Gold Standard for Research Sales:**
- A PI with an active R01 grant has $250K-$500K/year in direct costs
- Budget start dates = procurement cycles (new money just arrived)
- Budget end dates = urgency signals (use it or lose it)
- Grant renewals = expansion opportunities (planning next 5 years)
- Multiple concurrent grants = high-value account

**Why This Matters:**
- **Budget Authority:** PIs control how grant money is spent
- **Timeline Certainty:** Budget periods are public, predictable
- **Verified Funding:** Unlike "planning to apply," these grants are AWARDED
- **Procurement Signals:** New grants → equipment purchases, software licenses, service contracts
- **Relationship Building:** 5-year grants = 5-year customer relationships

---

## Data Categories & Structure

### 1. Core Project Information

The fundamental identifying information about each research project.

**Available Fields:**
- `appl_id` — Application ID (unique identifier)
- `core_project_num` — Core project number (persistent across years)
- `project_num` — Full project number with type/year suffixes
- `project_serial_num` — Serial component of project number
- `subproject_id` — For multi-project grants (P01, U01, etc.)
- `project_title` — Official title of research project
- `phr_text` — Public health relevance statement (lay summary)
- `abstract_text` — Scientific abstract (technical summary)
- `project_num_split` — Structured breakdown of project number components
  - `appl_type_code` — Application type (1=new, 2=renewal, 5=resubmission)
  - `activity_code` — Activity code (R01, R21, P01, etc.)
  - `ic_code` — Institute/Center code (e.g., CA=Cancer, HL=Heart/Lung)
  - `serial_num` — Serial number
  - `support_year` — Year of support
  - `full_support_year` — Full support year string
  - `suffix_code` — Amendment/revision suffix

**Example Value:**
```json
{
  "appl_id": 9795459,
  "core_project_num": "R01CA123456",
  "project_num": "5R01CA123456-03",
  "project_title": "Mechanisms of Drug Resistance in Cancer Stem Cells",
  "phr_text": "This project will identify new ways to overcome drug resistance in cancer treatment, potentially leading to more effective therapies for patients who do not respond to current treatments.",
  "abstract_text": "Cancer stem cells (CSCs) are a subpopulation of tumor cells with stem-like properties that contribute to therapeutic resistance..."
}
```

---

### 2. Principal Investigator (PI) Information

The researchers leading the project — **the key buying personas for research sales**.

**Available Fields:**
- `principal_investigators` — Array of PI objects
  - `profile_id` — eRA Commons profile ID (can link to ORCID)
  - `first_name` — PI first name
  - `middle_name` — PI middle name
  - `last_name` — PI last name
  - `full_name` — Concatenated full name
  - `title` — Academic title (not always present)
  - `email` — Contact email (not always public)
  - `is_contact_pi` — Boolean (for multi-PI grants)
- `contact_pi_name` — Primary contact PI (string)
- `pi_names` — Search field (first_name, last_name, any_name)

**Example Value:**
```json
{
  "principal_investigators": [
    {
      "profile_id": 2385647,
      "first_name": "Sarah",
      "middle_name": "Jane",
      "last_name": "Johnson",
      "full_name": "Sarah Jane Johnson",
      "is_contact_pi": true
    },
    {
      "profile_id": 8472934,
      "first_name": "Michael",
      "last_name": "Chen",
      "full_name": "Michael Chen",
      "is_contact_pi": false
    }
  ],
  "contact_pi_name": "Sarah Jane Johnson"
}
```

**Key Insights:**
- Multi-PI grants indicate collaboration networks
- Contact PI is the decision-maker for procurement
- Profile IDs can link to eRA Commons → ORCID → publications
- PI name changes indicate institution moves (tracked in RePORTER)

---

### 3. Organization & Institution Data

Where the research is happening — crucial for account-based sales and territory assignment.

**Available Fields:**
- `organization` — Nested object with 17+ subfields
  - `org_name` — Institution name
  - `org_city` — City
  - `org_state` — State (2-letter code)
  - `org_state_name` — Full state name
  - `org_country` — Country
  - `org_zipcode` — ZIP code
  - `org_dept` — Department (e.g., "Department of Biochemistry")
  - `dept_type` — Department category
  - `org_duns` — DUNS number (business identifier)
  - `org_uei` — Unique Entity Identifier (replaced DUNS)
  - `org_fips` — FIPS code (geographic)
  - `org_district` — Congressional district
  - `org_ipf_code` — Intellectual property flag
  - `org_type` — Organization type (university, hospital, nonprofit, etc.)
- `cong_dist` — Congressional district (legacy field)

**Example Value:**
```json
{
  "organization": {
    "org_name": "Stanford University",
    "org_city": "Stanford",
    "org_state": "CA",
    "org_state_name": "California",
    "org_country": "United States",
    "org_zipcode": "94305",
    "org_dept": "Department of Genetics",
    "dept_type": "SCHOOLS OF MEDICINE",
    "org_uei": "HJD6G4SIEU63",
    "org_type": "UNIVERSITIES",
    "org_district": "CA-16"
  }
}
```

**Key Insights:**
- Department type reveals therapeutic area focus
- UEI/DUNS enables linking to business databases (D&B)
- Congressional district useful for policy/advocacy mapping
- Institution changes are tracked (PI moves between universities)

---

### 4. Funding & Budget Information

**The money signals** — who has budget authority, how much, and when.

**Available Fields:**
- `award_amount` — Total award for current year (direct + indirect)
- `award_amount_to_date` — Cumulative awarded across all years
- `direct_cost_amt` — Direct costs (actual research spend)
- `indirect_cost_amt` — Indirect costs (overhead to institution)
- `budget_start` — Budget period start date (YYYY-MM-DD)
- `budget_end` — Budget period end date (YYYY-MM-DD)
- `project_start_date` — Overall project start
- `project_end_date` — Overall project end
- `funding_mechanism` — Grants, Contracts, Cooperative Agreements, etc.
- `activity_code` — Specific mechanism type (R01, R21, P01, etc.)
- `award_type` — Type code (1-9, maps to mechanism)
- `cfda_code` — Catalog of Federal Domestic Assistance code
- `arra_funded` — Boolean (was this American Recovery Act funded?)
- `is_active` — Current funding status
- `fiscal_year` — NIH fiscal year (Oct-Sep)

**Example Value:**
```json
{
  "award_amount": 487523,
  "award_amount_to_date": 2437615,
  "direct_cost_amt": 325000,
  "indirect_cost_amt": 162523,
  "budget_start": "2024-04-01",
  "budget_end": "2025-03-31",
  "project_start_date": "2020-04-01",
  "project_end_date": "2025-03-31",
  "funding_mechanism": "Research Project Grants",
  "activity_code": "R01",
  "is_active": true,
  "fiscal_year": 2024
}
```

**Key Insights for Sales:**
- **Budget Start Date** = procurement window opens (new money just arrived)
- **Budget End Date - 3 months** = urgency signal (spend or return funds)
- **Direct Costs** = actual available budget for equipment/services
- **Multi-year awards** = predictable revenue stream
- **Activity codes reveal grant size:**
  - R01: $250K-$500K/year × 5 years = $1.25M-$2.5M
  - R21: $100K-$200K/year × 2 years (exploratory, high-risk)
  - P01: $1M-$3M/year × 5 years (program project, multi-PI)
  - U01: $500K-$2M/year (cooperative agreement, NIH-involved)
  - R35: $250K/year × 5 years (MIRA, more flexibility)

---

### 5. Agency & Institute Information

Which NIH institute is funding the work — reveals therapeutic area, priority, and program officer contacts.

**Available Fields:**
- `agency_ic_admin` — Administering IC (Institute/Center)
  - `code` — IC code (e.g., CA, HL, NS, AI)
  - `name` — Full IC name (e.g., "National Cancer Institute")
  - `abbreviation` — IC abbreviation (e.g., NCI, NHLBI, NINDS)
- `agency_ic_fundings` — Array of all contributing ICs (some grants have multiple)
  - Same structure as `agency_ic_admin`
- `nih_spending_cats` — NIH-defined spending categories (e.g., "Rare Diseases", "Cancer")
- `spending_categories_desc` — Descriptive text of research categories
- `pref_terms` — Preferred MeSH terms (controlled vocabulary)

**Example Value:**
```json
{
  "agency_ic_admin": {
    "code": "CA",
    "name": "National Cancer Institute",
    "abbreviation": "NCI"
  },
  "agency_ic_fundings": [
    {
      "code": "CA",
      "name": "National Cancer Institute",
      "abbreviation": "NCI"
    }
  ],
  "nih_spending_cats": [
    "Cancer",
    "Rare Diseases",
    "Biotechnology"
  ],
  "pref_terms": [
    "Drug Resistance, Neoplasm",
    "Stem Cells",
    "Antineoplastic Agents"
  ]
}
```

**Institute/Center Codes (27 ICs):**
- **CA** — National Cancer Institute (NCI)
- **HL** — National Heart, Lung, and Blood Institute (NHLBI)
- **NS** — National Institute of Neurological Disorders and Stroke (NINDS)
- **AI** — National Institute of Allergy and Infectious Diseases (NIAID)
- **DK** — National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)
- **GM** — National Institute of General Medical Sciences (NIGMS)
- **MH** — National Institute of Mental Health (NIMH)
- **AG** — National Institute on Aging (NIA)
- **HD** — Eunice Kennedy Shriver National Institute of Child Health and Human Development (NICHD)
- **EY** — National Eye Institute (NEI)
- **ES** — National Institute of Environmental Health Sciences (NIEHS)
- **DA** — National Institute on Drug Abuse (NIDA)
- **AA** — National Institute on Alcohol Abuse and Alcoholism (NIAAA)
- **AR** — National Institute of Arthritis and Musculoskeletal and Skin Diseases (NIAMS)
- **DC** — National Institute on Deafness and Other Communication Disorders (NIDCD)
- **DE** — National Institute of Dental and Craniofacial Research (NIDCR)
- **HG** — National Human Genome Research Institute (NHGRI)
- **EB** — National Institute of Biomedical Imaging and Bioengineering (NIBIB)
- **TR** — National Center for Advancing Translational Sciences (NCATS)
- **LM** — National Library of Medicine (NLM)
- **MD** — National Institute on Minority Health and Health Disparities (NIMHD)
- **RR** — National Center for Research Resources (NCRR) — **defunct, merged into NCATS**
- **TW** — John E. Fogarty International Center (FIC)
- **AT** — National Center for Complementary and Integrative Health (NCCIH)
- **OD** — NIH Office of the Director
- **RM** — NIH Common Fund (cross-cutting initiatives)

**Key Insights:**
- IC determines therapeutic area focus (CA=oncology, HL=cardiology, etc.)
- Multiple ICs = interdisciplinary research (higher complexity)
- Spending categories enable topic-based searches
- MeSH terms link to PubMed publications

---

### 6. Program Officers & NIH Staff

The NIH employees managing the grant — useful for relationship building and understanding priorities.

**Available Fields:**
- `program_officers` — Array of PO objects
  - `profile_id` — eRA Commons profile ID
  - `first_name` — PO first name
  - `middle_name` — PO middle name
  - `last_name` — PO last name
  - `full_name` — Concatenated full name
  - `email` — NIH email (usually public)
  - `phone` — Office phone (sometimes available)

**Example Value:**
```json
{
  "program_officers": [
    {
      "profile_id": 5839274,
      "first_name": "David",
      "last_name": "Martinez",
      "full_name": "David Martinez",
      "email": "david.martinez@nih.gov"
    }
  ]
}
```

**Key Insights:**
- Program officers know upcoming FOAs (funding opportunities)
- POs connect multiple PIs in similar research areas
- Can provide insights on grant renewal likelihood
- Building PO relationships = early intelligence on funding trends

---

### 7. Opportunity & FOA Information

Funding Opportunity Announcements — the "RFPs" of academic research.

**Available Fields:**
- `opportunity_number` — FOA number (e.g., PA-20-185, RFA-CA-21-007)
- `foa_number` — Alias for opportunity_number
- `full_study_section` — IRG (Initial Review Group) name
  - Study section indicates peer review panel
  - Maps to specific research areas (e.g., "Tumor Microenvironment Study Section")
- `award_notice_date` — When grant was officially awarded

**Example Value:**
```json
{
  "opportunity_number": "PA-20-185",
  "full_study_section": "Tumor Microenvironment Study Section (TME)",
  "award_notice_date": "2024-03-15"
}
```

**FOA Prefixes:**
- **PA** — Program Announcement (standard, ongoing)
- **PAR** — Program Announcement with Special Receipt, Referral, Review Dates
- **PAS** — Program Announcement with Set-Aside Funds
- **RFA** — Request for Applications (limited funding, specific goals)
- **NOT** — Notice (changes to existing policies/FOAs)

**Key Insights:**
- FOA determines allowable expenses (equipment, personnel, etc.)
- Study section reveals competitive landscape (who else applied)
- Award notice date = when PI found out they won (celebration time!)

---

### 8. Publications & Outputs

Research outputs funded by the grant — linkable to PubMed, patents, clinical trials.

**Available Fields (via Publication API):**
- `pmid` — PubMed ID
- `pmcid` — PubMed Central ID (open access)
- `applid` — Links publication to project application ID
- `core_project_nums` — Array of core project numbers cited in publication
- `pub_title` — Publication title
- `pub_year` — Year published
- `authors` — Author list
- `journal` — Journal name
- `doi` — Digital Object Identifier

**Available Fields (via Clinical Studies Linkage):**
- `nct_id` — ClinicalTrials.gov identifier (e.g., NCT04582344)
- `trial_title` — Clinical trial title
- `trial_status` — Recruiting, Completed, Terminated, etc.

**Available Fields (via Patents):**
- `patent_id` — USPTO patent number
- `patent_title` — Patent title
- `inventors` — Inventor list
- `patent_org_name` — Institution holding patent

**Example Value (Publication):**
```json
{
  "pmid": 35123456,
  "pmcid": "PMC8765432",
  "applid": 9795459,
  "core_project_nums": ["R01CA123456"],
  "pub_title": "Targeting ABC transporters reverses chemotherapy resistance in cancer stem cells",
  "pub_year": 2023,
  "authors": "Johnson SJ, Chen M, Williams KL, et al.",
  "journal": "Nature Medicine",
  "doi": "10.1038/s41591-023-02345-6"
}
```

**Key Insights:**
- Publications = research productivity (grant renewal likelihood)
- High-impact journals = influential researchers
- Patents = commercialization intent (licensing opportunities)
- Clinical trials = translation to patients (closer to market)

---

### 9. COVID-19 & Special Designations

Pandemic-related and other special funding categories.

**Available Fields:**
- `covid_response` — Boolean or string (NIH COVID-19 funding)
- `is_active` — Currently funded
- `arra_funded` — American Recovery and Reinvestment Act (2009-2010)

**Example Value:**
```json
{
  "covid_response": "Reg-CV",
  "is_active": true,
  "arra_funded": "N"
}
```

**COVID Response Codes:**
- **Reg-CV** — Regular grant with COVID relevance
- **CV** — COVID-specific funding
- **C3** — COVID-19 administrative supplement
- **C4** — COVID-19 emergency supplement

**Key Insights:**
- COVID grants had accelerated timelines (fast decisions)
- ARRA grants signal historical economic stimulus research
- Special designations indicate priority areas (opportunity)

---

## API Access & Technical Details

### API Endpoints

**Base URL:** `https://api.reporter.nih.gov/v2/`

**Primary Endpoints:**
1. **Project Search** — `POST /projects/search`
   - Retrieves grant/project data
   - Supports complex search criteria
   - Returns up to 500 records per request

2. **Publication Search** — `POST /publications/search`
   - Retrieves publication data linked to grants
   - Searches by PMID, project number, PI name, etc.

**API Version:** V2.0 (current as of 2025)

### Authentication

**Public Access:** No API key required
**Rate Limits:**
- Maximum **1 request per second**
- Large batch jobs should run:
  - Weekends
  - Weekdays 9 PM - 5 AM EST
- Non-compliance may result in IP blocking
- Contact for issues: RePORT@mail.nih.gov

### Request Format

**Content-Type:** `application/json`

**Structure:**
```json
{
  "criteria": {
    // Search filters
  },
  "include_fields": [
    // List of fields to return (or omit for all fields)
  ],
  "offset": 0,
  "limit": 500,
  "sort_field": "project_start_date",
  "sort_order": "desc"
}
```

### Search Criteria Examples

**By PI Name:**
```json
{
  "criteria": {
    "pi_names": [
      {
        "first_name": "Sarah",
        "last_name": "Johnson"
      }
    ]
  },
  "include_fields": ["ApplId", "ContactPiName", "Organization", "AwardAmount"],
  "limit": 100
}
```

**By Institution:**
```json
{
  "criteria": {
    "org_names": ["Stanford University"],
    "fiscal_years": [2024, 2025],
    "include_active_projects": true
  },
  "limit": 500
}
```

**By Activity Code (Grant Type):**
```json
{
  "criteria": {
    "activity_codes": ["R01", "R35"],
    "agency_ic_admin": ["CA"],
    "fiscal_years": [2024]
  },
  "limit": 500
}
```

**By Budget Date (Recent Awards):**
```json
{
  "criteria": {
    "budget_start_date": {
      "from_date": "2024-01-01",
      "to_date": "2024-12-31"
    }
  },
  "limit": 500
}
```

**Full-Text Search (Title/Abstract):**
```json
{
  "criteria": {
    "advanced_text_search": {
      "operator": "and",
      "search_field": "terms",
      "search_text": "CRISPR gene editing cancer"
    },
    "use_relevance": true
  },
  "limit": 100
}
```

### Response Format

**Success Response (200 OK):**
```json
{
  "meta": {
    "search_id": "abc123def456",
    "total": 1247,
    "offset": 0,
    "limit": 500,
    "sort_field": "project_start_date",
    "sort_order": "desc"
  },
  "results": [
    {
      "appl_id": 9795459,
      "project_num": "5R01CA123456-03",
      "contact_pi_name": "JOHNSON, SARAH JANE",
      "organization": {
        "org_name": "STANFORD UNIVERSITY",
        "org_city": "STANFORD",
        "org_state": "CA"
      },
      "award_amount": 487523,
      "budget_start": "2024-04-01",
      "budget_end": "2025-03-31"
      // ... more fields
    }
    // ... more results
  ]
}
```

**Error Response (4xx/5xx):**
```json
{
  "error": {
    "code": "INVALID_PARAMETER",
    "message": "Invalid fiscal year: 1999. Must be >= 1985."
  }
}
```

### Pagination

**Maximum Records per Request:** 500
**Maximum Offset:** 14,999 or total record count (whichever is lower)

**Strategy for Large Result Sets:**
1. Use `search_id` from initial request
2. Increment `offset` by `limit` for subsequent requests
3. Continue until `offset + limit >= total`

**Example:**
```python
offset = 0
limit = 500
all_results = []

while True:
    response = search_projects(criteria, offset=offset, limit=limit)
    all_results.extend(response['results'])

    if offset + limit >= response['meta']['total']:
        break

    offset += limit
    time.sleep(1)  # Respect rate limit
```

---

## Python Libraries & Tools

### 1. pynih (Recommended)

**GitHub:** https://github.com/neonwatty/pynih
**PyPI:** `pip install pynih`
**License:** MIT
**Last Updated:** 2024

**Features:**
- Clean API wrapper for RePORTER v2
- Handles pagination automatically
- Type hints and documentation
- Project + Publication search

**Installation:**
```bash
pip install pynih
```

**Basic Usage:**
```python
from pynih import apis

# Search by application ID
search_criteria = {'appl_ids': [9795459]}
include_fields = ['ApplId', 'ProjectTitle', 'ContactPiName', 'Organization']

project_data = apis.query_project_api(
    search_criteria=search_criteria,
    include_fields=include_fields,
    limit=100,
    offset=0
)

# Search by PI name
search_criteria = {
    'pi_names': [{
        'first_name': 'Sarah',
        'last_name': 'Johnson'
    }]
}

results = apis.query_project_api(
    search_criteria=search_criteria,
    include_fields=include_fields,
    limit=500
)

# Search publications by PMID
pub_search = {'pmid': '26657764'}
pub_data = apis.query_publication_api(search_criteria=pub_search)
```

**Advanced: Iterate All Projects for Institution:**
```python
from pynih import apis
import time

def get_all_stanford_grants(fiscal_year=2024):
    """Retrieve all NIH grants for Stanford in a given fiscal year."""
    search_criteria = {
        'org_names': ['Stanford University'],
        'fiscal_years': [fiscal_year],
        'include_active_projects': True
    }

    include_fields = [
        'ApplId', 'ProjectNum', 'ContactPiName', 'ProjectTitle',
        'Organization', 'AwardAmount', 'DirectCostAmt', 'IndirectCostAmt',
        'BudgetStart', 'BudgetEnd', 'ActivityCode', 'AgencyIcAdmin'
    ]

    offset = 0
    limit = 500
    all_grants = []

    while True:
        response = apis.query_project_api(
            search_criteria=search_criteria,
            include_fields=include_fields,
            offset=offset,
            limit=limit
        )

        grants = response.get('results', [])
        all_grants.extend(grants)

        total = response['meta']['total']
        print(f"Retrieved {len(all_grants)} of {total} grants...")

        if offset + limit >= total:
            break

        offset += limit
        time.sleep(1)  # Respect rate limit

    return all_grants

# Usage
stanford_grants = get_all_stanford_grants(2024)
print(f"Total grants: {len(stanford_grants)}")
```

---

### 2. nih-reporter-downloader

**PyPI:** `pip install nih-reporter-downloader`
**Released:** January 16, 2025
**Purpose:** Bulk data downloads from RePORTER

**Installation:**
```bash
pip install nih-reporter-downloader
```

**Use Case:** Downloading large datasets (e.g., all grants for multiple institutions)

**Note:** Limited documentation; check PyPI for latest usage examples.

---

### 3. Manual Implementation with `requests`

For full control, you can use Python's `requests` library directly.

**Installation:**
```bash
pip install requests
```

**Example Implementation:**
```python
import requests
import time
from typing import Dict, List, Optional

class NIHReporterClient:
    """Client for NIH RePORTER API v2."""

    BASE_URL = "https://api.reporter.nih.gov/v2"

    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({
            'Content-Type': 'application/json'
        })

    def search_projects(
        self,
        criteria: Dict,
        include_fields: Optional[List[str]] = None,
        offset: int = 0,
        limit: int = 500,
        sort_field: str = "project_start_date",
        sort_order: str = "desc"
    ) -> Dict:
        """
        Search NIH projects.

        Args:
            criteria: Search filters (dict)
            include_fields: List of fields to return (None = all fields)
            offset: Pagination offset (max 14,999)
            limit: Records per request (max 500)
            sort_field: Field to sort by
            sort_order: 'asc' or 'desc'

        Returns:
            API response dict with 'meta' and 'results'
        """
        url = f"{self.BASE_URL}/projects/search"

        payload = {
            "criteria": criteria,
            "offset": offset,
            "limit": limit,
            "sort_field": sort_field,
            "sort_order": sort_order
        }

        if include_fields:
            payload["include_fields"] = include_fields

        response = self.session.post(url, json=payload)
        response.raise_for_status()

        return response.json()

    def search_publications(
        self,
        criteria: Dict,
        offset: int = 0,
        limit: int = 500
    ) -> Dict:
        """Search NIH-funded publications."""
        url = f"{self.BASE_URL}/publications/search"

        payload = {
            "criteria": criteria,
            "offset": offset,
            "limit": limit
        }

        response = self.session.post(url, json=payload)
        response.raise_for_status()

        return response.json()

    def get_all_results(
        self,
        criteria: Dict,
        include_fields: Optional[List[str]] = None,
        max_results: Optional[int] = None
    ) -> List[Dict]:
        """
        Retrieve all results for a search (handles pagination).

        Args:
            criteria: Search filters
            include_fields: Fields to return
            max_results: Maximum results to retrieve (None = all)

        Returns:
            List of all project dicts
        """
        offset = 0
        limit = 500
        all_results = []

        while True:
            response = self.search_projects(
                criteria=criteria,
                include_fields=include_fields,
                offset=offset,
                limit=limit
            )

            results = response.get('results', [])
            all_results.extend(results)

            total = response['meta']['total']

            # Check if we've reached the limit
            if max_results and len(all_results) >= max_results:
                all_results = all_results[:max_results]
                break

            # Check if we've retrieved all results
            if offset + limit >= total:
                break

            offset += limit
            time.sleep(1)  # Respect rate limit

        return all_results

# Usage
client = NIHReporterClient()

# Find all active R01 grants in cancer research
criteria = {
    'activity_codes': ['R01'],
    'agency_ic_admin': ['CA'],
    'include_active_projects': True,
    'fiscal_years': [2024, 2025]
}

fields = [
    'ApplId', 'ProjectNum', 'ContactPiName', 'ProjectTitle',
    'Organization', 'AwardAmount', 'DirectCostAmt',
    'BudgetStart', 'BudgetEnd', 'PrincipalInvestigators'
]

grants = client.get_all_results(criteria, include_fields=fields)
print(f"Found {len(grants)} active R01 cancer grants")
```

---

## Integration with Other Data Sources

### Linking to ORCID

**Connection Points:**
- eRA Commons `profile_id` → ORCID iD (via NIH requirement since 2020)
- PI first/last name + institution → ORCID search API
- Publications (PMIDs) → ORCID works

**Implementation:**
```python
# In vault/nih-grants/R01CA123456.md frontmatter:
orcid_profiles:
  - "[[orcid-profiles/0000-0003-1234-5678]]"  # Sarah Johnson
  - "[[orcid-profiles/0000-0002-9876-5432]]"  # Michael Chen
```

**Benefits:**
- ORCID provides verified email, full publication history
- Career transitions tracked (institution changes)
- Peer review activity (hidden gem for influence mapping)

---

### Linking to Google Scholar

**Connection Points:**
- PI name → Scholar search
- Publications (via shared PMIDs)
- Institution affiliation

**Implementation:**
```python
# In vault/nih-grants/R01CA123456.md:
scholar_profiles:
  - "[[scholars/sarah-j-johnson]]"
```

**Benefits:**
- Citation metrics (h-index, i10-index)
- Co-author networks
- Research interests (AI-extracted)

---

### Linking to GitHub

**Connection Points:**
- Email (from eRA Commons or publications)
- Name + institution
- Code/data sharing statements in grants

**Implementation:**
```python
# In vault/nih-grants/R01CA123456.md:
github_profiles:
  - "[[github-profiles/sarahjj]]"
```

**Benefits:**
- Open source contributions (code quality, activity)
- Bioinformatics PIs often have GitHub profiles
- Repository stars = community recognition

---

### Linking to Publications (PubMed)

**Connection Points:**
- Direct PMID linkage via RePORTER Publication API
- Core project number → PMIDs

**Implementation:**
```python
# vault/nih-grants/R01CA123456.md:
publications:
  - "[[pubmed/35123456]]"  # Nature Medicine 2023
  - "[[pubmed/34987654]]"  # Cell 2022
```

**Benefits:**
- Track research productivity
- Identify high-impact labs (Nature/Science/Cell pubs)
- Co-author networks → expansion opportunities

---

### Linking to Clinical Trials

**Connection Points:**
- Core project number cited in ClinicalTrials.gov registration
- PI name + institution

**Implementation:**
```python
# vault/nih-grants/R01CA123456.md:
clinical_trials:
  - "[[clinical-trials/NCT04582344]]"
```

**Benefits:**
- Translation to patients = commercialization potential
- Recruiting trials = active research (not just planning)
- Trial sponsors = industry partnerships

---

### Linking to Patents

**Connection Points:**
- USPTO patents linked via iEdison reporting
- Inventor name matching
- Institution assignment

**Implementation:**
```python
# vault/nih-grants/R01CA123456.md:
patents:
  - "[[patents/US11234567B2]]"
```

**Benefits:**
- IP generation = licensing opportunities
- Patent filings = innovation beyond publications
- Exclusive deals (if university has exclusive license)

---

### Linking to LinkedIn

**Connection Points:**
- PI name + institution → LinkedIn search
- Email domain matching
- Career history overlap

**Implementation:**
```python
# vault/nih-grants/R01CA123456.md:
linkedin_profiles:
  - "[[linkedin-profiles/sarahjjohnson]]"
```

**Benefits:**
- Job changes (lab moves = new equipment purchases)
- Industry transitions (startup founding)
- Network connections (who do they know?)

---

### Linking to Institution Records

**Connection Points:**
- Organization UEI/DUNS → institution master record
- Department → research centers/cores

**Implementation:**
```python
# vault/nih-grants/R01CA123456.md:
institution: "[[institutions/stanford-university]]"
department: "[[departments/stanford-genetics]]"
```

**Benefits:**
- Account-based intelligence (all PIs at Stanford)
- Department-level budgets and priorities
- Shared core facilities (sequencing cores, imaging centers)

---

## Vault Storage Structure

### Directory: `vault/nih-grants/`

One markdown file per grant award (using core project number as slug).

**File Naming:**
- Format: `{core_project_num}.md`
- Example: `R01CA123456.md`

**Why Core Project Number?**
- Persistent across budget years (R01CA123456 stays the same, even if full project number changes to 5R01CA123456-03)
- Human-readable (contains activity code + IC + serial)
- Unique identifier

---

### Frontmatter Schema

```yaml
---
id: nih_01JQRST12345ABCDEF  # ULID with nih_ prefix
type: nih-grant
appl_id: 9795459
core_project_num: R01CA123456
project_num: 5R01CA123456-03
project_title: Mechanisms of Drug Resistance in Cancer Stem Cells
activity_code: R01
funding_mechanism: Research Project Grants
fiscal_year: 2024

# Principal Investigators
contact_pi: Sarah Jane Johnson
principal_investigators:
  - name: Sarah Jane Johnson
    profile_id: 2385647
    is_contact: true
    orcid: "[[orcid-profiles/0000-0003-1234-5678]]"
    scholar: "[[scholars/sarah-j-johnson]]"
    github: "[[github-profiles/sarahjj]]"
  - name: Michael Chen
    profile_id: 8472934
    is_contact: false
    orcid: "[[orcid-profiles/0000-0002-9876-5432]]"

# Funding
award_amount: 487523
direct_cost: 325000
indirect_cost: 162523
budget_start: 2024-04-01
budget_end: 2025-03-31
project_start: 2020-04-01
project_end: 2025-03-31
is_active: true

# Organization
institution: "[[institutions/stanford-university]]"
org_name: Stanford University
org_city: Stanford
org_state: CA
org_dept: Department of Genetics
dept_type: SCHOOLS OF MEDICINE

# Agency
agency_ic:
  code: CA
  name: National Cancer Institute
  abbreviation: NCI

# Research Areas
nih_spending_cats:
  - Cancer
  - Rare Diseases
  - Biotechnology
pref_terms:
  - Drug Resistance, Neoplasm
  - Stem Cells
  - Antineoplastic Agents

# Outputs
publications:
  - "[[pubmed/35123456]]"
  - "[[pubmed/34987654]]"
clinical_trials:
  - "[[clinical-trials/NCT04582344]]"
patents: []

# Metadata
last_updated: 2025-01-15T10:30:00Z
data_source: nih-reporter
api_version: v2
---

# Grant: {project_title}

## Public Health Relevance

{phr_text}

## Scientific Abstract

{abstract_text}

## Buying Signals

- **Budget Period:** April 1, 2024 - March 31, 2025
- **Available Budget:** $325,000 (direct costs)
- **Procurement Window:** Q2 2024 (new money just arrived)
- **Urgency Signal:** December 2024 (end of budget period approaching)

## Key Personnel

### Contact PI: [[contacts/{contact-pi-slug}]]

- **Name:** Sarah Jane Johnson, PhD
- **Institution:** [[institutions/stanford-university]]
- **Department:** [[departments/stanford-genetics]]
- **ORCID:** [[orcid-profiles/0000-0003-1234-5678]]
- **Email:** sarah.johnson@stanford.edu
- **Decision Authority:** Budget holder for equipment/services

### Co-Investigator: [[contacts/{co-i-slug}]]

- **Name:** Michael Chen, MD PhD
- **ORCID:** [[orcid-profiles/0000-0002-9876-5432]]

## Research Outputs

### Publications (2 total)

- [[pubmed/35123456]] — *Targeting ABC transporters reverses chemotherapy resistance in cancer stem cells* (Nature Medicine, 2023)
- [[pubmed/34987654]] — *Single-cell RNA-seq reveals drug-tolerant persister cells* (Cell, 2022)

### Clinical Trials (1 active)

- [[clinical-trials/NCT04582344]] — Phase I trial of ABC transporter inhibitor + chemotherapy

## Related Grants

- Previous award: [[nih-grants/R21CA098765]] (exploratory R21)
- Collaborator's grant: [[nih-grants/R01HL234567]] (Michael Chen, separate project)

## Account Notes

- High-impact publications (Nature Med, Cell) → influential lab
- Active clinical trial → translation focus
- Year 5 of 5 → **renewal likely in 2024** (opportunity for long-term partnership)
- Multi-PI structure → complex decision-making (need buy-in from both PIs)

---

*Last synced from NIH RePORTER: 2025-01-15*
```

---

## Use Cases & Sales Intelligence

### 1. New Grant = Immediate Opportunity

**Signal:** `budget_start` within last 30 days
**What It Means:** PI just received new funding
**Action:**
- Congratulations email ("Saw your new R01 award!")
- Offer demos for equipment/software
- Timing is perfect: PI is planning how to spend the money

**Query:**
```json
{
  "criteria": {
    "budget_start_date": {
      "from_date": "2024-11-01",
      "to_date": "2024-11-30"
    },
    "activity_codes": ["R01", "R35"]
  }
}
```

---

### 2. End-of-Year Urgency

**Signal:** `budget_end` within next 90 days
**What It Means:** Use-it-or-lose-it scenario
**Action:**
- "Need to spend remaining budget before [date]?"
- Fast procurement options
- Bundled services (spend more, faster)

**Query:**
```json
{
  "criteria": {
    "budget_end_date": {
      "from_date": "2024-12-01",
      "to_date": "2025-03-31"
    },
    "is_active": true
  }
}
```

---

### 3. Grant Renewal Opportunities

**Signal:** `project_end_date` in next 12 months
**What It Means:** PI preparing renewal application
**Action:**
- Offer preliminary data support
- Discount for "next grant period" commitment
- Testimonials/publications to cite in renewal

**Query:**
```json
{
  "criteria": {
    "project_end_date": {
      "from_date": "2025-01-01",
      "to_date": "2025-12-31"
    }
  }
}
```

---

### 4. High-Value Accounts (Multi-Grant PIs)

**Signal:** PI has 3+ active grants
**What It Means:** Well-funded lab, high purchasing power
**Action:**
- Account-based selling (dedicated rep)
- Volume discounts across multiple grants
- White-glove service

**Strategy:**
1. Search by PI name
2. Count active projects
3. Sum total `direct_cost` across grants

---

### 5. Therapeutic Area Targeting

**Signal:** `agency_ic_admin.code` = specific institute
**What It Means:** Research focus area
**Action:**
- CA (Cancer) → oncology products
- HL (Heart/Lung) → cardiovascular tools
- NS (Neuro) → neuroscience equipment

**Query:**
```json
{
  "criteria": {
    "agency_ic_admin": ["CA"],
    "activity_codes": ["R01"],
    "fiscal_years": [2024]
  }
}
```

---

### 6. Geographic Territory Assignment

**Signal:** `organization.org_state` or `org_city`
**What It Means:** Physical location for field reps
**Action:**
- Assign accounts by state/region
- Plan in-person visits
- Local events (symposia, trade shows)

**Query:**
```json
{
  "criteria": {
    "org_states": ["CA", "MA", "NY"],
    "is_active": true
  }
}
```

---

### 7. Institutional Relationships

**Signal:** `organization.org_name`
**What It Means:** Account-based intelligence
**Action:**
- University-wide agreements
- Core facility partnerships
- Bulk pricing for all PIs

**Query:**
```json
{
  "criteria": {
    "org_names": ["Stanford University", "Harvard University"],
    "fiscal_years": [2024]
  }
}
```

---

### 8. Publication Velocity = Lab Activity

**Signal:** 5+ publications in last 2 years
**What It Means:** Productive lab, likely to renew grants
**Action:**
- High-priority account (stable customer)
- Cross-sell opportunities (new projects = new needs)

**Strategy:**
1. Use Publication API to count PMIDs by core project number
2. Filter for recent publications (2023-2024)
3. Prioritize PIs with high pub rate

---

### 9. Clinical Translation = Commercialization

**Signal:** Linked clinical trials (NCT IDs)
**What It Means:** Moving from bench to bedside
**Action:**
- GMP/GLP products (regulatory-compliant)
- Clinical-grade reagents
- Partnership opportunities (co-development)

---

### 10. Early-Career PIs = Long-Term Relationships

**Signal:** `activity_code` = K99/R00 (career development)
**What It Means:** New independent investigator
**Action:**
- Educational pricing
- Training/support (build loyalty)
- 20-year customer lifetime value

**Query:**
```json
{
  "criteria": {
    "activity_codes": ["K99", "R00"],
    "fiscal_years": [2024]
  }
}
```

---

## TypeScript Implementation

### Entity Definition

```typescript
// src/types/entities.ts

export interface NIHGrant {
  // Identifiers
  id: string;                    // ULID: nih_01JQRST...
  type: 'nih-grant';
  appl_id: number;
  core_project_num: string;
  project_num: string;

  // Project Info
  project_title: string;
  abstract_text?: string;
  phr_text?: string;
  activity_code: string;
  funding_mechanism: string;
  fiscal_year: number;

  // Principal Investigators
  contact_pi: string;
  principal_investigators: Array<{
    name: string;
    profile_id?: number;
    is_contact: boolean;
    orcid?: string;              // Link: [[orcid-profiles/...]]
    scholar?: string;             // Link: [[scholars/...]]
    github?: string;              // Link: [[github-profiles/...]]
  }>;

  // Funding
  award_amount: number;
  direct_cost: number;
  indirect_cost: number;
  budget_start: string;          // YYYY-MM-DD
  budget_end: string;
  project_start: string;
  project_end: string;
  is_active: boolean;

  // Organization
  institution: string;            // Link: [[institutions/...]]
  org_name: string;
  org_city: string;
  org_state: string;
  org_dept?: string;
  dept_type?: string;

  // Agency
  agency_ic: {
    code: string;
    name: string;
    abbreviation: string;
  };

  // Research Areas
  nih_spending_cats?: string[];
  pref_terms?: string[];

  // Outputs
  publications: string[];         // Links: [[pubmed/...]]
  clinical_trials: string[];      // Links: [[clinical-trials/...]]
  patents: string[];              // Links: [[patents/...]]

  // Metadata
  last_updated: string;
  data_source: 'nih-reporter';
  api_version: string;
}
```

---

### Importer Class

```typescript
// src/importers/nih-reporter.ts

import { ulid } from 'ulidx';
import matter from 'gray-matter';
import fs from 'fs/promises';
import path from 'path';
import type { NIHGrant } from '../types/entities';

interface NIHReporterAPIResponse {
  meta: {
    total: number;
    offset: number;
    limit: number;
  };
  results: Array<{
    appl_id: number;
    core_project_num: string;
    project_num: string;
    project_title: string;
    abstract_text?: string;
    phr_text?: string;
    contact_pi_name?: string;
    principal_investigators?: Array<{
      profile_id?: number;
      first_name?: string;
      last_name?: string;
      full_name: string;
      is_contact_pi?: boolean;
    }>;
    organization: {
      org_name: string;
      org_city: string;
      org_state: string;
      org_dept?: string;
      dept_type?: string;
    };
    award_amount: number;
    direct_cost_amt?: number;
    indirect_cost_amt?: number;
    budget_start: string;
    budget_end: string;
    project_start_date: string;
    project_end_date: string;
    is_active: boolean;
    activity_code: string;
    funding_mechanism: string;
    fiscal_year: number;
    agency_ic_admin: {
      code: string;
      name: string;
      abbreviation: string;
    };
    nih_spending_cats?: string[];
    pref_terms?: string[];
    // ... more fields
  }>;
}

export class NIHReporterImporter {
  private baseUrl = 'https://api.reporter.nih.gov/v2';
  private vaultPath: string;

  constructor(vaultPath: string) {
    this.vaultPath = vaultPath;
  }

  /**
   * Search NIH RePORTER projects
   */
  async searchProjects(
    criteria: Record<string, any>,
    includeFields?: string[],
    limit = 500
  ): Promise<NIHReporterAPIResponse> {
    const url = `${this.baseUrl}/projects/search`;

    const payload: Record<string, any> = {
      criteria,
      limit,
      offset: 0
    };

    if (includeFields) {
      payload.include_fields = includeFields;
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`NIH RePORTER API error: ${response.statusText}`);
    }

    return response.json();
  }

  /**
   * Get all results (handles pagination)
   */
  async getAllProjects(
    criteria: Record<string, any>,
    includeFields?: string[]
  ): Promise<any[]> {
    const allResults: any[] = [];
    let offset = 0;
    const limit = 500;

    while (true) {
      const url = `${this.baseUrl}/projects/search`;
      const payload: Record<string, any> = {
        criteria,
        limit,
        offset
      };

      if (includeFields) {
        payload.include_fields = includeFields;
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const data: NIHReporterAPIResponse = await response.json();
      allResults.push(...data.results);

      console.log(`Retrieved ${allResults.length} of ${data.meta.total} grants...`);

      if (offset + limit >= data.meta.total) {
        break;
      }

      offset += limit;

      // Respect rate limit (1 req/sec)
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    return allResults;
  }

  /**
   * Transform API response to NIHGrant entity
   */
  transformToEntity(apiData: NIHReporterAPIResponse['results'][0]): NIHGrant {
    const id = `nih_${ulid()}`;

    const principalInvestigators = (apiData.principal_investigators || []).map(pi => ({
      name: pi.full_name,
      profile_id: pi.profile_id,
      is_contact: pi.is_contact_pi || false,
      // Links will be added during linking phase
    }));

    return {
      id,
      type: 'nih-grant',
      appl_id: apiData.appl_id,
      core_project_num: apiData.core_project_num,
      project_num: apiData.project_num,
      project_title: apiData.project_title,
      abstract_text: apiData.abstract_text,
      phr_text: apiData.phr_text,
      activity_code: apiData.activity_code,
      funding_mechanism: apiData.funding_mechanism,
      fiscal_year: apiData.fiscal_year,

      contact_pi: apiData.contact_pi_name || '',
      principal_investigators: principalInvestigators,

      award_amount: apiData.award_amount,
      direct_cost: apiData.direct_cost_amt || 0,
      indirect_cost: apiData.indirect_cost_amt || 0,
      budget_start: apiData.budget_start,
      budget_end: apiData.budget_end,
      project_start: apiData.project_start_date,
      project_end: apiData.project_end_date,
      is_active: apiData.is_active,

      institution: '', // Will be linked to [[institutions/...]]
      org_name: apiData.organization.org_name,
      org_city: apiData.organization.org_city,
      org_state: apiData.organization.org_state,
      org_dept: apiData.organization.org_dept,
      dept_type: apiData.organization.dept_type,

      agency_ic: apiData.agency_ic_admin,

      nih_spending_cats: apiData.nih_spending_cats,
      pref_terms: apiData.pref_terms,

      publications: [],
      clinical_trials: [],
      patents: [],

      last_updated: new Date().toISOString(),
      data_source: 'nih-reporter',
      api_version: 'v2'
    };
  }

  /**
   * Write grant to markdown file
   */
  async writeGrantFile(grant: NIHGrant): Promise<string> {
    const dir = path.join(this.vaultPath, 'nih-grants');
    await fs.mkdir(dir, { recursive: true });

    const filename = `${grant.core_project_num}.md`;
    const filepath = path.join(dir, filename);

    // Generate markdown body
    const body = this.generateMarkdownBody(grant);

    // Write file with gray-matter
    const content = matter.stringify(body, grant);
    await fs.writeFile(filepath, content, 'utf-8');

    console.log(`✓ Created ${filepath}`);
    return filepath;
  }

  /**
   * Generate markdown body content
   */
  private generateMarkdownBody(grant: NIHGrant): string {
    return `# Grant: ${grant.project_title}

## Public Health Relevance

${grant.phr_text || '*Not available*'}

## Scientific Abstract

${grant.abstract_text || '*Not available*'}

## Buying Signals

- **Budget Period:** ${grant.budget_start} to ${grant.budget_end}
- **Available Budget:** $${grant.direct_cost.toLocaleString()} (direct costs)
- **Project Years:** Year ${this.calculateYear(grant)} of ${this.calculateTotalYears(grant)}
- **Status:** ${grant.is_active ? '✅ Active' : '❌ Inactive'}

## Key Personnel

### Contact PI: ${grant.contact_pi}

${grant.principal_investigators.map(pi =>
  `- **${pi.name}** ${pi.is_contact ? '(Contact PI)' : '(Co-I)'}\n  - Profile ID: ${pi.profile_id || 'N/A'}`
).join('\n')}

## Research Outputs

*(To be linked after publication import)*

## Account Notes

- Activity Code: ${grant.activity_code} (${grant.funding_mechanism})
- Institute: ${grant.agency_ic.abbreviation} (${grant.agency_ic.name})
- Institution: ${grant.org_name}, ${grant.org_city}, ${grant.org_state}
${grant.org_dept ? `- Department: ${grant.org_dept}` : ''}

---

*Last synced from NIH RePORTER: ${grant.last_updated}*
`;
  }

  /**
   * Calculate current year of support
   */
  private calculateYear(grant: NIHGrant): number {
    const match = grant.project_num.match(/-(\d{2})$/);
    return match ? parseInt(match[1]) : 1;
  }

  /**
   * Calculate total years (estimate from project duration)
   */
  private calculateTotalYears(grant: NIHGrant): number {
    const start = new Date(grant.project_start);
    const end = new Date(grant.project_end);
    const years = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365);
    return Math.ceil(years);
  }

  /**
   * Import grants by institution
   */
  async importByInstitution(orgName: string, fiscalYear: number): Promise<void> {
    console.log(`Importing NIH grants for ${orgName} (FY ${fiscalYear})...`);

    const criteria = {
      org_names: [orgName],
      fiscal_years: [fiscalYear],
      include_active_projects: true
    };

    const results = await this.getAllProjects(criteria);

    console.log(`\nFound ${results.length} grants. Creating markdown files...`);

    for (const apiGrant of results) {
      const grant = this.transformToEntity(apiGrant);
      await this.writeGrantFile(grant);
    }

    console.log(`\n✅ Import complete: ${results.length} grants`);
  }

  /**
   * Import grants by PI name
   */
  async importByPI(firstName: string, lastName: string): Promise<void> {
    console.log(`Importing NIH grants for ${firstName} ${lastName}...`);

    const criteria = {
      pi_names: [{
        first_name: firstName,
        last_name: lastName
      }]
    };

    const results = await this.getAllProjects(criteria);

    console.log(`\nFound ${results.length} grants. Creating markdown files...`);

    for (const apiGrant of results) {
      const grant = this.transformToEntity(apiGrant);
      await this.writeGrantFile(grant);
    }

    console.log(`\n✅ Import complete: ${results.length} grants`);
  }
}

// CLI usage
if (import.meta.url === `file://${process.argv[1]}`) {
  const importer = new NIHReporterImporter('./vault');

  // Example: Import all Stanford grants for FY 2024
  await importer.importByInstitution('Stanford University', 2024);

  // Example: Import all grants for a specific PI
  // await importer.importByPI('Sarah', 'Johnson');
}
```

---

### Usage Examples

**Import all grants for an institution:**
```bash
npx tsx src/importers/nih-reporter.ts
```

**Programmatic usage:**
```typescript
import { NIHReporterImporter } from './src/importers/nih-reporter';

const importer = new NIHReporterImporter('./vault');

// Get all active R01 cancer grants
const criteria = {
  activity_codes: ['R01'],
  agency_ic_admin: ['CA'],
  include_active_projects: true
};

const grants = await importer.getAllProjects(criteria);
console.log(`Found ${grants.length} active R01 cancer grants`);

// Write to vault
for (const apiGrant of grants) {
  const grant = importer.transformToEntity(apiGrant);
  await importer.writeGrantFile(grant);
}
```

---

## Cross-Source Linking Strategy

### 1. Link NIH Grants → ORCID Profiles

**Strategy:**
- Match PI name + institution to ORCID search
- Use eRA Commons profile_id (if ORCID linked)
- Validate with publication overlap

**Implementation:**
```typescript
async function linkGrantToOrcid(grant: NIHGrant): Promise<void> {
  for (const pi of grant.principal_investigators) {
    // Search ORCID by name + institution
    const orcidResults = await searchOrcid({
      given_names: pi.name.split(' ')[0],
      family_name: pi.name.split(' ').slice(-1)[0],
      affiliation_org_name: grant.org_name
    });

    if (orcidResults.length === 1) {
      pi.orcid = `[[orcid-profiles/${orcidResults[0].orcid_id}]]`;
    }
  }

  // Re-write grant file with updated links
  await writeGrantFile(grant);
}
```

---

### 2. Link NIH Grants → Publications

**Strategy:**
- Use NIH RePORTER Publication API
- Search by core_project_num
- Create bidirectional links

**Implementation:**
```typescript
async function linkGrantToPublications(grant: NIHGrant): Promise<void> {
  const pubCriteria = {
    core_project_nums: [grant.core_project_num]
  };

  const pubResponse = await fetch(
    'https://api.reporter.nih.gov/v2/publications/search',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ criteria: pubCriteria, limit: 500 })
    }
  );

  const pubData = await pubResponse.json();

  grant.publications = pubData.results.map((pub: any) =>
    `[[pubmed/${pub.pmid}]]`
  );

  // Re-write grant file
  await writeGrantFile(grant);
}
```

---

### 3. Link NIH Grants → Institutions

**Strategy:**
- Normalize institution names (fuzzy matching)
- Create institution master records
- Link via org_name

**Implementation:**
```typescript
async function linkGrantToInstitution(grant: NIHGrant): Promise<void> {
  const instSlug = slugify(grant.org_name); // "stanford-university"
  const instPath = `vault/institutions/${instSlug}.md`;

  // Create institution file if doesn't exist
  if (!await fileExists(instPath)) {
    const institution = {
      id: `inst_${ulid()}`,
      type: 'institution',
      name: grant.org_name,
      city: grant.org_city,
      state: grant.org_state,
      // ... more fields
    };

    await writeInstitutionFile(institution);
  }

  grant.institution = `[[institutions/${instSlug}]]`;
  await writeGrantFile(grant);
}
```

---

## Obsidian Queries & Dashboards

### Dataview: Active Grants by PI

```dataview
TABLE
  contact_pi AS "PI",
  project_title AS "Project",
  award_amount AS "Award",
  budget_end AS "End Date"
FROM "nih-grants"
WHERE is_active = true
SORT budget_end ASC
```

---

### Dataview: Grants Ending Soon (Renewal Targets)

```dataview
TABLE
  contact_pi AS "PI",
  project_title AS "Project",
  project_end AS "End Date",
  award_amount AS "Total Award"
FROM "nih-grants"
WHERE
  is_active = true AND
  date(project_end) <= date(today) + dur(12 months)
SORT project_end ASC
```

---

### Dataview: Top-Funded Institutions

```dataview
TABLE
  sum(rows.award_amount) AS "Total Funding"
FROM "nih-grants"
WHERE is_active = true
GROUP BY org_name
SORT sum(rows.award_amount) DESC
LIMIT 20
```

---

### Dataview: Cancer Research Grants (NCI)

```dataview
TABLE
  contact_pi AS "PI",
  project_title AS "Project",
  direct_cost AS "Direct Costs",
  institution
FROM "nih-grants"
WHERE
  is_active = true AND
  agency_ic.code = "CA"
SORT direct_cost DESC
```

---

## Data Quality & Limitations

### Strengths

1. **Authoritative Source:** NIH is the original source (not aggregated)
2. **Complete Coverage:** All NIH-funded research since 1985
3. **Real-Time Updates:** Weekly updates, budget periods tracked
4. **Verified Data:** Grant awards are legally binding (accurate $$$)
5. **Linkable:** PMID, NCT, patent linkages built-in

### Limitations

1. **NIH Only:** Doesn't include NSF, DOD, industry, or foundation funding
2. **Delayed Updates:** Grants appear 7-10 days after budget start
3. **Publication Lag:** Only PubMed/PMC publications (not preprints, conference abstracts)
4. **Incomplete Patents:** Only issued patents (not applications)
5. **No Contact Info:** PI emails not always public
6. **Institution Changes:** PI moves tracked, but historical affiliation can be messy

### Data Hygiene Tips

- **Deduplicate PIs:** Same person may have multiple profile_ids (name changes, errors)
- **Normalize Institutions:** "Stanford University" vs "STANFORD UNIV" vs "Leland Stanford Junior University"
- **Handle Multi-PI Grants:** Don't double-count award amounts
- **Track Core Project Num:** Full project_num changes yearly, core stays the same
- **Check is_active:** Grants can be terminated early (not always at project_end)

---

## Competitive Intelligence Use Cases

### 1. PI Poaching Alerts

**Scenario:** Top PI moves from Harvard to Stanford
**Signal:** Institution change in new grant award
**Action:** Reach out to offer "new lab setup" packages

**Implementation:**
- Track PIs with prior grants at Institution A
- Alert when new grant appears at Institution B
- Cross-reference with LinkedIn job changes

---

### 2. Funding Landscape Analysis

**Scenario:** Which institutes are increasing cancer immunotherapy funding?
**Signal:** Year-over-year growth in specific MeSH terms
**Action:** Align marketing to hot research areas

**Implementation:**
```python
# Count grants by MeSH term and fiscal year
grants_2023 = search(criteria={'fiscal_years': [2023], 'pref_terms': ['Immunotherapy']})
grants_2024 = search(criteria={'fiscal_years': [2024], 'pref_terms': ['Immunotherapy']})

growth = (len(grants_2024) - len(grants_2023)) / len(grants_2023)
print(f"Immunotherapy grants grew {growth:.1%} YoY")
```

---

### 3. Technology Adoption Signals

**Scenario:** Which labs are buying CRISPR vs traditional gene editing tools?
**Signal:** Abstract mentions "CRISPR-Cas9" in new grants
**Action:** Target CRISPR suppliers to those labs

**Implementation:**
```json
{
  "criteria": {
    "advanced_text_search": {
      "search_text": "CRISPR-Cas9",
      "search_field": "abstract"
    },
    "fiscal_years": [2024]
  }
}
```

---

## Summary: Why NIH RePORTER is Essential

NIH RePORTER is **the most actionable data source** for B2B sales to academic researchers:

1. **Budget Authority:** PIs control $250K-$500K/year (R01) or more
2. **Timing Signals:** Budget start/end dates reveal procurement cycles
3. **Verified Funding:** Not "planning to buy" — they HAVE the money
4. **Long-Term Relationships:** 5-year grants = 5-year revenue streams
5. **Complete Coverage:** Every NIH-funded lab is in here (60% of US biomedical research)

**The Golden Rule:**
> "Follow the money. NIH RePORTER tells you exactly where it is, how much there is, and when it needs to be spent."

---

## Next Steps

1. **Implement TypeScript importer** (see code above)
2. **Link to existing data sources:**
   - NIH grants → ORCID profiles (PI matching)
   - NIH grants → Publications (PMID linkage)
   - NIH grants → Institutions (account-based view)
3. **Build Obsidian dashboards** (Dataview queries)
4. **Create sales playbooks:**
   - New grant workflow
   - End-of-year urgency workflow
   - Grant renewal workflow
5. **Automate weekly syncs** (new awards, budget changes)

---

*Document Version: 1.0*
*Last Updated: 2025-01-15*
*Data Source: NIH RePORTER API v2*
*Next Review: 2025-04-15*
