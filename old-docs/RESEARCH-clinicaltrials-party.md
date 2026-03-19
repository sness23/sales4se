# RESEARCH: ClinicalTrials.gov Data Source

## Overview

**ClinicalTrials.gov** is the world's largest clinical trials registry, maintained by the US National Library of Medicine, with **470,000+ registered studies** from 220+ countries. It's the authoritative source for information about clinical research studies involving human participants, providing critical intelligence about **translational research** — the bridge from bench science to patient care.

**Why ClinicalTrials.gov is a Gold Mine for B2B Sales:**
- **Commercial Intent:** Running a trial = preparing for market (regulatory, commercialization)
- **Budget Confirmed:** Clinical trials cost $5M-$50M+ (funds secured, not hypothetical)
- **Buying Signals:** Patient recruitment = data management tools, biomarker analysis = lab equipment
- **Timeline Visibility:** Trial phases + enrollment status = predictable procurement cycles
- **Sponsor Intelligence:** Industry vs academic sponsors = different sales approaches
- **Therapeutic Areas:** Disease + intervention = precise product targeting

**The Sales Intelligence Value:**
- **Phase 1 trials** = Early safety testing (biomarker tools, safety monitoring)
- **Phase 2/3 trials** = Efficacy + scale (patient management systems, data analytics)
- **Recruiting status** = Active now (immediate buying opportunity)
- **Enrollment numbers** = Scale of operation (100 patients vs 10,000 = budget size)
- **Study locations** = Geographic targeting (multi-site trials = territory planning)
- **Sponsors** = Industry trials = larger budgets, faster procurement

---

## Key Concepts: Why Clinical Trials Matter

### The Clinical Trial Lifecycle

```
Bench Science → Preclinical → Phase 1 → Phase 2 → Phase 3 → FDA Review → Market
                  (Animals)    (Safety) (Efficacy) (Scale)
```

**Investment Scale:**
- **Preclinical:** $1M-$5M (lab equipment, animal studies)
- **Phase 1:** $5M-$10M (safety, 20-80 patients)
- **Phase 2:** $10M-$30M (efficacy, 100-300 patients)
- **Phase 3:** $30M-$100M+ (scale, 1,000-10,000 patients)

**Our Sales Sweet Spot:** Phase 2 and Phase 3 (largest budgets, confirmed commitment)

### Recruitment Status (The Buying Signal)

| Status | What It Means | Buying Window |
|--------|---------------|---------------|
| **Recruiting** | Actively enrolling patients | **NOW** (patient management, lab services) |
| **Active, not recruiting** | Enrollment complete, trial ongoing | Maintenance (data analysis, monitoring) |
| **Completed** | Trial finished | Post-hoc analysis, publications |
| **Withdrawn** | Never started | No opportunity |
| **Suspended** | Temporarily paused | Uncertain (wait for restart) |
| **Terminated** | Stopped early | No opportunity |

**Best Targets:** "Recruiting" trials = active buying mode.

### Sponsor Types (Who's Paying?)

| Sponsor Type | Budget | Decision Speed | Best Approach |
|--------------|--------|----------------|---------------|
| **Industry** (Pharma/Biotech) | $50M-$500M+ | Fast (procurement dept) | Enterprise sales, volume discounts |
| **NIH** | $5M-$20M | Slow (federal procurement) | Academic pricing, grants |
| **Academic** (Universities) | $1M-$10M | Medium (PI decision) | Direct to PI, educational support |
| **Other** (Foundations, etc.) | Varies | Varies | Case-by-case |

**Industry trials = 2-5x larger budgets** than academic trials.

---

## Data Categories & Structure

### 1. Core Trial Identification

Basic metadata for each registered trial.

**Available Fields:**
- `NCTId` — Unique trial identifier (e.g., NCT04582344)
- `OrgStudyId` — Sponsor's internal study ID
- `SecondaryId` — Alternative identifiers (EudraCT, etc.)
- `BriefTitle` — Short study title
- `OfficialTitle` — Full formal title
- `Acronym` — Study acronym (if any)
- `StatusModule` — Study status information
  - `OverallStatus` — Recruiting, Active/not recruiting, Completed, etc.
  - `LastKnownStatus` — Last verified status
  - `WhyStopped` — Reason for termination (if stopped early)
  - `StartDate` — Actual or anticipated start date
  - `PrimaryCompletionDate` — Date primary outcomes measured
  - `CompletionDate` — Date entire study finished
  - `StudyFirstPostDate` — When first posted to ClinicalTrials.gov
  - `LastUpdatePostDate` — Most recent update

**Example Value:**
```json
{
  "NCTId": "NCT04582344",
  "BriefTitle": "Phase 2 Study of Drug X in Metastatic Breast Cancer",
  "OfficialTitle": "A Randomized, Double-Blind, Placebo-Controlled Phase 2 Study to Evaluate the Efficacy and Safety of Drug X in Patients with Metastatic Breast Cancer",
  "OverallStatus": "Recruiting",
  "StartDate": "2023-04-15",
  "PrimaryCompletionDate": "2025-12-31",
  "Enrollment": 250
}
```

**Sales Intelligence:**
- **Recruiting** = buy now
- **Start date** = when spending begins
- **Completion date** = budget horizon
- **Enrollment** = scale of operation

---

### 2. Sponsor & Collaborator Information

**The money behind the trial** — who's funding it and who's collaborating.

**Available Fields:**
- `SponsorCollaboratorsModule`
  - `LeadSponsor` — Primary organization funding the trial
    - `Name` — Organization name
    - `Class` — Industry, NIH, Other US Fed, Other (academic, etc.)
  - `CollaboratorList` — Array of collaborators
    - `Name` — Collaborator name
    - `Class` — Organization type

**Example Value:**
```json
{
  "LeadSponsor": {
    "Name": "Pfizer",
    "Class": "Industry"
  },
  "CollaboratorList": [
    {
      "Name": "Memorial Sloan Kettering Cancer Center",
      "Class": "Other"
    },
    {
      "Name": "National Cancer Institute (NCI)",
      "Class": "NIH"
    }
  ]
}
```

**Sales Intelligence:**

| Sponsor Class | What It Means | Approach |
|---------------|---------------|----------|
| **Industry** | Pharma/biotech company | Enterprise sales, high volume, fast decisions |
| **NIH** | NIH-funded (usually academic PI) | Federal procurement rules, slower, lower margins |
| **Other US Fed** | VA, DoD, CDC, etc. | Government contracting |
| **Other** | Academic institutions, foundations | PI-driven decisions, mid-range budgets |

**Collaborators = expansion opportunities** (e.g., Pfizer trial at MSK = both Pfizer procurement AND MSK site).

---

### 3. Conditions & Diseases

What the trial is studying — enables therapeutic area targeting.

**Available Fields:**
- `ConditionsModule`
  - `ConditionList` — Array of conditions/diseases
    - Example: "Breast Cancer", "Metastatic Breast Cancer", "Triple Negative Breast Cancer"
  - `KeywordList` — Study-specific keywords

**Example Value:**
```json
{
  "ConditionList": [
    "Metastatic Breast Cancer",
    "Triple Negative Breast Cancer"
  ],
  "KeywordList": [
    "HER2-negative",
    "BRCA1 mutation",
    "Immunotherapy"
  ]
}
```

**Sales Use Cases:**
1. **Disease targeting:** All "Diabetes" trials → diabetes care products
2. **Rare diseases:** "Duchenne Muscular Dystrophy" → specialized equipment
3. **Oncology focus:** "Lung Cancer" → oncology diagnostics
4. **Combination targeting:** "Alzheimer's Disease" + "Digital Health" → cognitive assessment tools

---

### 4. Interventions (Drugs, Devices, Procedures)

What's being tested in the trial — the therapeutic intervention.

**Available Fields:**
- `InterventionsModule`
  - `InterventionList` — Array of interventions
    - `InterventionType` — Drug, Device, Biological, Procedure, Behavioral, etc.
    - `InterventionName` — Name of intervention
    - `InterventionDescription` — Details
    - `InterventionArmGroupLabel` — Which study arm uses this
    - `InterventionOtherName` — Alternative names (brand names, etc.)

**Example Value:**
```json
{
  "InterventionList": [
    {
      "InterventionType": "Drug",
      "InterventionName": "Drug X",
      "InterventionDescription": "Novel CDK4/6 inhibitor",
      "InterventionOtherName": ["BrandName-X", "XYZ-123"]
    },
    {
      "InterventionType": "Drug",
      "InterventionName": "Placebo",
      "InterventionDescription": "Matching placebo"
    },
    {
      "InterventionType": "Procedure",
      "InterventionName": "Tumor Biopsy",
      "InterventionDescription": "Pre- and post-treatment biopsies for biomarker analysis"
    }
  ]
}
```

**Sales Targeting by Intervention Type:**

| Intervention Type | Product Opportunities |
|-------------------|----------------------|
| **Drug** | Pharmacokinetic analysis, safety monitoring, drug storage |
| **Device** | Medical devices, implants, diagnostics |
| **Biological** | Biologics storage, cold chain, immunoassays |
| **Procedure** | Surgical equipment, imaging, biopsy tools |
| **Behavioral** | Digital health, wearables, patient-reported outcomes |
| **Diagnostic Test** | Lab equipment, molecular diagnostics, imaging |

---

### 5. Outcome Measures

What the trial is measuring — reveals analytical needs.

**Available Fields:**
- `OutcomesModule`
  - `PrimaryOutcomeList` — Primary efficacy endpoints
    - `PrimaryOutcomeMeasure` — What's being measured
    - `PrimaryOutcomeDescription` — Details
    - `PrimaryOutcomeTimeFrame` — When measured
  - `SecondaryOutcomeList` — Secondary endpoints
    - Same structure as primary
  - `OtherOutcomeList` — Exploratory endpoints

**Example Value:**
```json
{
  "PrimaryOutcomeList": [
    {
      "PrimaryOutcomeMeasure": "Progression-Free Survival (PFS)",
      "PrimaryOutcomeDescription": "Time from randomization to disease progression or death",
      "PrimaryOutcomeTimeFrame": "Up to 24 months"
    }
  ],
  "SecondaryOutcomeList": [
    {
      "SecondaryOutcomeMeasure": "Overall Survival (OS)",
      "SecondaryOutcomeTimeFrame": "Up to 36 months"
    },
    {
      "SecondaryOutcomeMeasure": "Objective Response Rate (ORR)",
      "SecondaryOutcomeDescription": "Percentage of patients with complete or partial response per RECIST 1.1 criteria",
      "SecondaryOutcomeTimeFrame": "Up to 24 months"
    },
    {
      "SecondaryOutcomeMeasure": "Tumor Biomarker Expression",
      "SecondaryOutcomeDescription": "Change in PD-L1 expression from baseline to post-treatment",
      "SecondaryOutcomeTimeFrame": "Baseline, Week 8, Week 16"
    }
  ]
}
```

**Product Opportunities by Outcome Type:**

| Outcome Measure | Product Needs |
|-----------------|---------------|
| **Survival (PFS, OS)** | Long-term data tracking, patient follow-up systems |
| **Response Rate (ORR, DCR)** | Imaging analysis (RECIST), radiology software |
| **Biomarkers** | Lab assays, mass spectrometry, NGS, flow cytometry |
| **Quality of Life** | Patient-reported outcome (PRO) platforms, wearables |
| **Safety** | Adverse event tracking, electronic data capture (EDC) |
| **Pharmacokinetics** | Drug concentration assays, HPLC, LC-MS |

---

### 6. Eligibility Criteria

Who can enroll — reveals patient population and study complexity.

**Available Fields:**
- `EligibilityModule`
  - `EligibilityCriteria` — Full inclusion/exclusion criteria (free text)
  - `HealthyVolunteers` — Accepts healthy volunteers? (Yes/No)
  - `Gender` — All, Male, Female
  - `GenderBased` — Is eligibility based on gender? (Yes/No)
  - `MinimumAge` — Minimum age (e.g., "18 Years")
  - `MaximumAge` — Maximum age (e.g., "75 Years")
  - `StdAgeList` — Standardized age groups (Child, Adult, Older Adult)

**Example Value:**
```json
{
  "EligibilityCriteria": "Inclusion Criteria:\\n- Histologically confirmed metastatic breast cancer\\n- HER2-negative disease\\n- ECOG performance status 0-1\\n- Adequate organ function\\n\\nExclusion Criteria:\\n- Prior treatment with CDK4/6 inhibitors\\n- Active CNS metastases\\n- Uncontrolled diabetes or hypertension",
  "HealthyVolunteers": "No",
  "Gender": "All",
  "MinimumAge": "18 Years",
  "MaximumAge": "N/A",
  "StdAgeList": ["Adult", "Older Adult"]
}
```

**Sales Intelligence:**
- **Inclusion/exclusion criteria** = patient complexity (biomarker testing needs)
- **Age range** = pediatric vs geriatric (different products)
- **Healthy volunteers** = Phase 1 (simpler) vs disease patients (complex)

---

### 7. Study Design

Trial structure and methodology.

**Available Fields:**
- `DesignModule`
  - `StudyType` — Interventional, Observational, Expanded Access
  - `PhaseList` — Clinical trial phase
    - Early Phase 1, Phase 1, Phase 1/Phase 2, Phase 2, Phase 3, Phase 4, N/A
  - `DesignInfo`
    - `DesignAllocation` — Randomized, Non-Randomized, N/A
    - `DesignInterventionModel` — Single Group, Parallel, Crossover, Factorial, Sequential
    - `DesignPrimaryPurpose` — Treatment, Prevention, Diagnostic, Supportive Care, etc.
    - `DesignMaskingInfo`
      - `DesignMasking` — None (Open Label), Single, Double, Triple, Quadruple
      - `DesignWhoMasked` — Participant, Care Provider, Investigator, Outcomes Assessor
  - `EnrollmentInfo`
    - `EnrollmentCount` — Number of participants
    - `EnrollmentType` — Actual or Anticipated

**Example Value:**
```json
{
  "StudyType": "Interventional",
  "PhaseList": ["Phase 2"],
  "DesignInfo": {
    "DesignAllocation": "Randomized",
    "DesignInterventionModel": "Parallel Assignment",
    "DesignPrimaryPurpose": "Treatment",
    "DesignMasking": "Quadruple",
    "DesignWhoMasked": ["Participant", "Care Provider", "Investigator", "Outcomes Assessor"]
  },
  "EnrollmentInfo": {
    "EnrollmentCount": 250,
    "EnrollmentType": "Anticipated"
  }
}
```

**Sales Intelligence by Phase:**

| Phase | Budget Range | Key Products | Decision Maker |
|-------|--------------|--------------|----------------|
| **Phase 1** | $5M-$10M | Safety monitoring, pharmacokinetics | Sponsor (pharma) |
| **Phase 2** | $10M-$30M | Efficacy biomarkers, imaging | Sponsor + CRO |
| **Phase 3** | $30M-$100M+ | EDC systems, patient recruitment, central labs | Sponsor procurement |
| **Phase 4** | $5M-$20M | Real-world evidence, registries | Medical affairs |

**Randomization + Masking = data management complexity** (EDC systems, randomization services).

---

### 8. Locations & Sites

Where the trial is being conducted — geographic targeting for field reps.

**Available Fields:**
- `ContactsLocationsModule`
  - `LocationList` — Array of study sites
    - `LocationFacility` — Site name (e.g., "Memorial Sloan Kettering Cancer Center")
    - `LocationCity` — City
    - `LocationState` — State/province
    - `LocationZip` — ZIP code
    - `LocationCountry` — Country
    - `LocationStatus` — Recruiting, Active/not recruiting, Completed, etc.
    - `LocationContactList` — Site contacts
      - `LocationContactName` — Contact person
      - `LocationContactRole` — Principal Investigator, Study Director, etc.
      - `LocationContactPhone` — Phone number
      - `LocationContactEMail` — Email address

**Example Value:**
```json
{
  "LocationList": [
    {
      "LocationFacility": "Memorial Sloan Kettering Cancer Center",
      "LocationCity": "New York",
      "LocationState": "New York",
      "LocationZip": "10065",
      "LocationCountry": "United States",
      "LocationStatus": "Recruiting",
      "LocationContactList": [
        {
          "LocationContactName": "Jane Doe, MD",
          "LocationContactRole": "Principal Investigator",
          "LocationContactPhone": "212-555-1234",
          "LocationContactEMail": "jane.doe@mskcc.org"
        }
      ]
    },
    {
      "LocationFacility": "Dana-Farber Cancer Institute",
      "LocationCity": "Boston",
      "LocationState": "Massachusetts",
      "LocationCountry": "United States",
      "LocationStatus": "Recruiting"
    }
  ]
}
```

**Sales Intelligence:**
- **Multi-site trials** = larger scale (centralized procurement vs site-by-site)
- **Site status** = "Recruiting" sites are actively buying
- **PI contact info** = direct outreach possible
- **Geographic clustering** = territory assignment (Northeast oncology sites)

---

### 9. Responsible Party & Contacts

Who's managing the trial day-to-day.

**Available Fields:**
- `ContactsLocationsModule`
  - `CentralContactList` — Overall study contacts
    - `CentralContactName` — Name
    - `CentralContactRole` — Contact, Principal Investigator
    - `CentralContactPhone` — Phone
    - `CentralContactEMail` — Email
  - `OverallOfficialList` — Study leadership
    - `OverallOfficialName` — Name
    - `OverallOfficialAffiliation` — Institution
    - `OverallOfficialRole` — Principal Investigator, Study Chair, Study Director

**Example Value:**
```json
{
  "CentralContactList": [
    {
      "CentralContactName": "Clinical Trials Office",
      "CentralContactPhone": "800-555-TRIAL",
      "CentralContactEMail": "trials@sponsor.com"
    }
  ],
  "OverallOfficialList": [
    {
      "OverallOfficialName": "John Smith, MD PhD",
      "OverallOfficialAffiliation": "Memorial Sloan Kettering Cancer Center",
      "OverallOfficialRole": "Study Chair"
    }
  ]
}
```

**Sales Intelligence:**
- **Central contact** = sponsor point-of-contact (enterprise sales)
- **Overall Official** = scientific leader (thought leader, KOL)
- **Study Chair** = decision influencer (advisory board member?)

---

### 10. Links & References

Related documents and external links.

**Available Fields:**
- `ReferencesModule`
  - `ReferenceList` — Publications related to this trial
    - `ReferencePMID` — PubMed ID
    - `ReferenceType` — background, result, derived
    - `ReferenceCitation` — Full citation
  - `AvailIPDList` — Individual participant data sharing plan
  - `SeeAlsoLinkList` — Related websites

**Example Value:**
```json
{
  "ReferenceList": [
    {
      "ReferencePMID": "33876743",
      "ReferenceType": "background",
      "ReferenceCitation": "Smith J et al. Preclinical efficacy of Drug X. Nature. 2021;123(4):567-578."
    },
    {
      "ReferencePMID": "35123456",
      "ReferenceType": "result",
      "ReferenceCitation": "Doe J et al. Phase 1 results of Drug X in solid tumors. J Clin Oncol. 2023;41(5):890-899."
    }
  ]
}
```

**Cross-Linking:**
- ClinicalTrials → PubMed (via PMID)
- ClinicalTrials → NIH grants (some trials list grant numbers)

---

## API Access & Technical Details

### API Endpoints

**Base URL:** `https://clinicaltrials.gov/api/v2/`

**Version:** 2.0 (released March 2024, modernized API)

**Main Endpoints:**

1. **Study Search**
   ```
   GET /studies?query.term={search}&pageSize=100
   ```

2. **Study Details**
   ```
   GET /studies/{NCT_ID}
   ```

3. **Statistics**
   ```
   GET /stats
   ```

### Authentication & Rate Limits

**No API Key Required:** Public API

**Rate Limit:** ~50 requests/minute per IP address

**Best Practices:**
- Implement exponential backoff if rate-limited
- Cache results (trials don't change frequently)
- Use bulk downloads for large datasets

### Example Queries

**Search by Condition:**
```bash
curl "https://clinicaltrials.gov/api/v2/studies?query.term=breast+cancer&pageSize=10&format=json"
```

**Search by Sponsor:**
```bash
curl "https://clinicaltrials.gov/api/v2/studies?query.term=Pfizer&pageSize=10"
```

**Search by Status:**
```bash
curl "https://clinicaltrials.gov/api/v2/studies?filter.overallStatus=RECRUITING&pageSize=100"
```

**Get Specific Trial:**
```bash
curl "https://clinicaltrials.gov/api/v2/studies/NCT04582344?format=json"
```

**Complex Query (Recruiting Cancer Trials):**
```bash
curl "https://clinicaltrials.gov/api/v2/studies?query.cond=cancer&filter.overallStatus=RECRUITING&filter.phase=PHASE2&pageSize=100"
```

---

## Python Libraries & Tools

### 1. pytrials (Recommended)

**GitHub:** https://github.com/jvfe/pytrials
**PyPI:** `pip install pytrials`
**License:** MIT

**Installation:**
```bash
pip install pytrials
```

**Basic Usage:**
```python
from pytrials.client import ClinicalTrials

ct = ClinicalTrials()

# Search for trials
trials = ct.get_study_fields(
    search_expr="breast cancer AND recruiting",
    fields=["NCTId", "BriefTitle", "OverallStatus", "Phase",
            "LeadSponsorName", "Condition", "LocationFacility"],
    max_studies=100,
    fmt="csv"
)

# Convert to DataFrame
import pandas as pd
df = pd.read_csv(trials)

print(df[['NCTId', 'BriefTitle', 'Phase']].head())
```

**Get Full Study Details:**
```python
from pytrials.client import ClinicalTrials

ct = ClinicalTrials()

# Get single study
study = ct.get_full_studies(search_expr="NCT04582344", max_studies=1)

for s in study:
    protocol = s['ProtocolSection']

    # Identification
    nct_id = protocol['IdentificationModule']['NCTId']
    title = protocol['IdentificationModule']['BriefTitle']

    # Sponsor
    sponsor = protocol['SponsorCollaboratorsModule']['LeadSponsor']['Name']

    # Status
    status = protocol['StatusModule']['OverallStatus']
    enrollment = protocol['DesignModule']['EnrollmentInfo']['EnrollmentCount']

    # Conditions
    conditions = protocol['ConditionsModule']['ConditionList']

    # Interventions
    interventions = protocol['ArmsInterventionsModule']['InterventionList']

    print(f"NCT ID: {nct_id}")
    print(f"Title: {title}")
    print(f"Sponsor: {sponsor}")
    print(f"Status: {status}")
    print(f"Enrollment: {enrollment}")
    print(f"Conditions: {', '.join(conditions)}")
    print(f"Interventions: {len(interventions)}")
```

---

### 2. Manual Implementation with `requests`

```python
import requests
import time
from typing import List, Dict, Optional

class ClinicalTrialsClient:
    """Client for ClinicalTrials.gov API v2."""

    BASE_URL = "https://clinicaltrials.gov/api/v2"

    def __init__(self):
        self.session = requests.Session()

    def search_studies(
        self,
        query: Optional[str] = None,
        condition: Optional[str] = None,
        status: Optional[str] = None,
        phase: Optional[str] = None,
        sponsor: Optional[str] = None,
        page_size: int = 100,
        page_token: Optional[str] = None
    ) -> Dict:
        """
        Search clinical trials.

        Args:
            query: Free-text search query
            condition: Disease/condition filter
            status: Overall status (RECRUITING, ACTIVE_NOT_RECRUITING, etc.)
            phase: Trial phase (PHASE1, PHASE2, PHASE3, etc.)
            sponsor: Sponsor name
            page_size: Results per page (max 1000)
            page_token: Pagination token

        Returns:
            API response dict
        """
        url = f"{self.BASE_URL}/studies"

        params = {
            'pageSize': page_size,
            'format': 'json'
        }

        if query:
            params['query.term'] = query
        if condition:
            params['query.cond'] = condition
        if status:
            params['filter.overallStatus'] = status
        if phase:
            params['filter.phase'] = phase
        if sponsor:
            params['query.spons'] = sponsor
        if page_token:
            params['pageToken'] = page_token

        response = self.session.get(url, params=params)
        response.raise_for_status()

        return response.json()

    def get_study(self, nct_id: str) -> Dict:
        """Get full details for a specific trial by NCT ID."""
        url = f"{self.BASE_URL}/studies/{nct_id}"

        params = {'format': 'json'}

        response = self.session.get(url, params=params)
        response.raise_for_status()

        return response.json()

    def get_all_results(
        self,
        query: Optional[str] = None,
        condition: Optional[str] = None,
        status: Optional[str] = None,
        max_results: Optional[int] = None
    ) -> List[Dict]:
        """
        Retrieve all results for a search (handles pagination).

        Args:
            query: Free-text search
            condition: Disease condition
            status: Overall status
            max_results: Maximum results to retrieve (None = all)

        Returns:
            List of study dicts
        """
        all_studies = []
        page_token = None

        while True:
            response = self.search_studies(
                query=query,
                condition=condition,
                status=status,
                page_size=1000,
                page_token=page_token
            )

            studies = response.get('studies', [])
            all_studies.extend(studies)

            # Check if we've reached the limit
            if max_results and len(all_studies) >= max_results:
                all_studies = all_studies[:max_results]
                break

            # Check for next page
            page_token = response.get('nextPageToken')
            if not page_token:
                break

            # Rate limiting
            time.sleep(1)

        return all_studies

# Usage
client = ClinicalTrialsClient()

# Find all recruiting Phase 2/3 cancer trials
trials = client.get_all_results(
    condition='cancer',
    status='RECRUITING',
    max_results=500
)

print(f"Found {len(trials)} recruiting cancer trials")

# Get details for specific trial
study = client.get_study('NCT04582344')
protocol = study['protocolSection']

print(f"Title: {protocol['identificationModule']['briefTitle']}")
print(f"Sponsor: {protocol['sponsorCollaboratorsModule']['leadSponsor']['name']}")
```

---

## TypeScript Implementation

```typescript
// src/importers/clinicaltrials.ts

import { ulid } from 'ulidx';
import matter from 'gray-matter';
import fs from 'fs/promises';
import path from 'path';

export interface ClinicalTrial {
  // Identifiers
  id: string;                    // ULID: clt_01JQRST...
  type: 'clinical-trial';
  nct_id: string;

  // Basic Info
  brief_title: string;
  official_title?: string;
  acronym?: string;
  overall_status: string;
  start_date?: string;
  primary_completion_date?: string;
  enrollment?: number;

  // Sponsor
  lead_sponsor: {
    name: string;
    class: string;              // Industry, NIH, Other
  };
  collaborators: Array<{
    name: string;
    class: string;
  }>;

  // Study Design
  study_type: string;           // Interventional, Observational
  phases: string[];             // Phase 1, Phase 2, etc.
  allocation?: string;          // Randomized, etc.
  intervention_model?: string;
  masking?: string;

  // Clinical
  conditions: string[];
  interventions: Array<{
    type: string;
    name: string;
    description?: string;
  }>;
  primary_outcomes: Array<{
    measure: string;
    time_frame: string;
  }>;

  // Locations
  locations: Array<{
    facility: string;
    city: string;
    state?: string;
    country: string;
    status?: string;
    contact_pi?: string;
  }>;

  // Cross-Links
  pubmed_refs: string[];        // Links: [[pubmed-articles/...]]
  nih_grants: string[];         // Links: [[nih-grants/...]]

  // Metadata
  last_updated: string;
  data_source: 'clinicaltrials-gov';
  url: string;
}

export class ClinicalTrialsImporter {
  private baseUrl = 'https://clinicaltrials.gov/api/v2';
  private vaultPath: string;

  constructor(vaultPath: string) {
    this.vaultPath = vaultPath;
  }

  async searchTrials(
    condition: string,
    status: string = 'RECRUITING',
    maxResults: number = 100
  ): Promise<any[]> {
    const url = `${this.baseUrl}/studies`;

    const params = new URLSearchParams({
      'query.cond': condition,
      'filter.overallStatus': status,
      'pageSize': maxResults.toString(),
      'format': 'json'
    });

    const response = await fetch(`${url}?${params}`);
    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.studies || [];
  }

  async getTrial(nctId: string): Promise<any> {
    const url = `${this.baseUrl}/studies/${nctId}`;

    const response = await fetch(`${url}?format=json`);
    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    return response.json();
  }

  transformToEntity(apiData: any): ClinicalTrial {
    const protocol = apiData.protocolSection;
    const id = `clt_${ulid()}`;

    return {
      id,
      type: 'clinical-trial',
      nct_id: protocol.identificationModule.nctId,

      brief_title: protocol.identificationModule.briefTitle,
      official_title: protocol.identificationModule.officialTitle,
      acronym: protocol.identificationModule.acronym,
      overall_status: protocol.statusModule.overallStatus,
      start_date: protocol.statusModule.startDateStruct?.date,
      primary_completion_date: protocol.statusModule.primaryCompletionDateStruct?.date,
      enrollment: protocol.designModule.enrollmentInfo?.count,

      lead_sponsor: protocol.sponsorCollaboratorsModule.leadSponsor,
      collaborators: protocol.sponsorCollaboratorsModule.collaborators || [],

      study_type: protocol.designModule.studyType,
      phases: protocol.designModule.phases || [],
      allocation: protocol.designModule.designInfo?.allocation,
      intervention_model: protocol.designModule.designInfo?.interventionModel,
      masking: protocol.designModule.designInfo?.masking,

      conditions: protocol.conditionsModule.conditions || [],
      interventions: protocol.armsInterventionsModule?.interventions || [],
      primary_outcomes: protocol.outcomesModule?.primaryOutcomes || [],

      locations: (protocol.contactsLocationsModule?.locations || []).map((loc: any) => ({
        facility: loc.facility,
        city: loc.city,
        state: loc.state,
        country: loc.country,
        status: loc.status
      })),

      pubmed_refs: [],
      nih_grants: [],

      last_updated: new Date().toISOString(),
      data_source: 'clinicaltrials-gov',
      url: `https://clinicaltrials.gov/study/${protocol.identificationModule.nctId}`
    };
  }

  async writeTrialFile(trial: ClinicalTrial): Promise<string> {
    const dir = path.join(this.vaultPath, 'clinical-trials');
    await fs.mkdir(dir, { recursive: true });

    const filename = `${trial.nct_id}.md`;
    const filepath = path.join(dir, filename);

    const body = `# ${trial.brief_title}

## Status: ${trial.overall_status}

**Enrollment:** ${trial.enrollment || 'N/A'} participants
**Phase:** ${trial.phases.join(', ') || 'N/A'}
**Sponsor:** ${trial.lead_sponsor.name} (${trial.lead_sponsor.class})

## Conditions

${trial.conditions.map(c => `- ${c}`).join('\\n')}

## Interventions

${trial.interventions.map(i => `- **${i.type}:** ${i.name}`).join('\\n')}

## Study Sites (${trial.locations.length})

${trial.locations.map(loc =>
  `- **${loc.facility}** (${loc.city}, ${loc.state || loc.country}) - ${loc.status || 'Unknown status'}`
).join('\\n')}

---

*Last updated: ${trial.last_updated}*
`;

    const content = matter.stringify(body, trial);
    await fs.writeFile(filepath, content, 'utf-8');

    console.log(`✓ Created ${filepath}`);
    return filepath;
  }
}
```

---

## Summary: Why ClinicalTrials.gov is Essential

ClinicalTrials.gov reveals **commercial intent** and **confirmed budgets**:

1. **Recruiting trials** = active buying mode (patient systems, lab services)
2. **Industry sponsors** = $50M-$500M budgets (enterprise sales)
3. **Trial phases** = product fit (Phase 1 = safety, Phase 3 = scale)
4. **Locations** = geographic targeting (multi-site = volume)
5. **Outcomes** = analytical needs (biomarkers = lab equipment)

**The Golden Rule:**
> "A recruiting Phase 3 industry-sponsored trial with 1,000 patients = $50M-$100M budget, confirmed funding, and immediate procurement needs."

---

## Next Steps

1. **Install pytrials:** `pip install pytrials`
2. **Build importer:** TypeScript class for vault storage
3. **Link cross-sources:**
   - ClinicalTrials → PubMed (via PMIDs)
   - ClinicalTrials → NIH grants (via grant numbers in some trials)
   - ClinicalTrials → Institutions (via sponsor/location names)
4. **Create dashboards:**
   - Recruiting trials by therapeutic area
   - Industry-sponsored trials by phase
   - Multi-site trials (geographic clusters)

---

*Document Version: 1.0*
*Last Updated: 2025-01-15*
*Data Source: ClinicalTrials.gov API v2*
*Next Review: 2025-04-15*
