# RESEARCH: LinkedIn Data Source

## Overview

LinkedIn is the **world's largest professional network** with 1 billion+ members, and for B2B sales to academic researchers, it reveals the most powerful buying signal of all: **job changes**. A PI moving from Harvard to Stanford needs to rebuild their entire lab — equipment, software licenses, reagents, everything. A postdoc becoming an assistant professor needs to outfit their first independent lab. A researcher joining industry signals commercialization intent.

**The Ultimate Career Transition Intelligence:**
- New faculty positions = $500K-$2M in startup packages (institutional funding)
- Lab relocations = complete equipment refresh
- Promotions to tenure = stability + grant renewal success
- Industry transitions = commercialization opportunities
- Job title changes = scope expansion (bigger budgets)

**Why This Matters for Research Sales:**
- **Timing:** Catch PIs at moment of maximum need (setting up new lab)
- **Budget Authority:** New positions come with institutional startup funds
- **Greenfield Opportunities:** No existing vendor relationships (open to new partners)
- **Network Effects:** Job changes visible to entire network (social proof)
- **Long-Term Relationships:** Win them early = 20-year customer

---

## The LinkedIn Challenge: API Access in 2025

### The Bad News

LinkedIn has **severely restricted** API access since 2015:

1. **Public API Shutdown:** No more open access to profile data
2. **Partner Program Required:** Only approved corporate partners get API access
3. **No Individual Developer Access:** Must be an incorporated company
4. **Restrictive Terms:** Can only access authenticated user's own data
5. **No Bulk Export:** Cannot scrape or mass-download profile data

**Official API Limitations:**
- **Profile API:** Returns only the authenticated user's profile (not others)
- **No Search API:** Cannot programmatically search for people
- **No Network API:** Cannot access 2nd/3rd degree connections en masse
- **Recruiter API:** Only for LinkedIn Recruiter subscribers (~$10K/year/seat)

### The Realistic Approach

Given these constraints, here are the **legal, ethical, and practical** methods for LinkedIn intelligence in 2025:

#### 1. LinkedIn Sales Navigator / Recruiter (Paid, Official)
- **Cost:** $99/month (Sales Navigator) or $170/seat/month (Recruiter)
- **Access:** Advanced search with 40+ filters
- **Export:** Limited CSV exports (50-100 profiles at a time)
- **Legal:** Fully compliant, official product
- **Best For:** Manual prospecting, account research

#### 2. PhantomBuster / Automation Tools (Gray Area)
- **Cost:** $56/month (annual plan)
- **Method:** Browser automation (runs in cloud)
- **Risk:** Violates LinkedIn ToS (possible account ban)
- **Best For:** Automated lead generation (use at own risk)
- **Compliance:** Technically illegal per ToS, widely used anyway

#### 3. Manual Profile Review + Webhooks (Safest)
- **Cost:** Free (just time)
- **Method:** Manually visit profiles, track job changes via RSS/webhooks
- **Legal:** 100% compliant (public data viewing)
- **Best For:** Small lists of high-value targets

#### 4. Third-Party Data Enrichment APIs (Hybrid)
- **Examples:** Clearbit, ZoomInfo, Apollo.io, Hunter.io
- **Method:** They scrape LinkedIn (you don't)
- **Cost:** $100-$500/month
- **Legal:** Gray area (you're not violating ToS, but they might be)

**Our Recommended Approach:**
1. Use **Sales Navigator** for legitimate account research (paid, compliant)
2. Use **manual review** for high-value PIs (track job changes via notifications)
3. Use **data enrichment APIs** to backfill LinkedIn URLs (don't scrape directly)
4. **Never automate** scraping from your main LinkedIn account (use burner if needed)
5. Focus on **public data only** (what's visible without logging in)

---

## Data Categories & Structure

### 1. Basic Profile Information

The core identity and current status of the researcher.

**Available Fields:**
- `linkedin_url` — Canonical profile URL (e.g., linkedin.com/in/roshan-rao-123456)
- `public_identifier` — URL slug (roshan-rao-123456)
- `first_name` — Given name
- `last_name` — Family name
- `full_name` — Display name
- `headline` — Professional tagline (e.g., "Assistant Professor at Stanford | Protein Design")
- `summary` — About section (free text, research interests)
- `location` — City, State (e.g., "Stanford, California")
- `country_code` — ISO country code (US, GB, etc.)
- `profile_picture_url` — Photo URL (public if set)
- `background_cover_image_url` — Banner image URL
- `connections_count` — Number of connections (500+, 1st/2nd/3rd degree)
- `follower_count` — Public followers (if enabled)
- `industry` — Industry category (Research, Higher Education, Biotechnology, etc.)

**Example Value:**
```json
{
  "linkedin_url": "https://www.linkedin.com/in/roshan-rao-evolution",
  "public_identifier": "roshan-rao-evolution",
  "full_name": "Roshan Rao",
  "headline": "Co-founder & CEO at EvolutionaryScale | Protein Language Models",
  "summary": "Building foundation models for biology. Previously research scientist at Meta AI (FAIR) working on ESM protein language models. PhD from Caltech in Computational Biology.",
  "location": "New York, New York",
  "country_code": "US",
  "connections_count": "500+",
  "industry": "Research Services"
}
```

**Key Insights:**
- **Headline changes** signal role transitions (track with alerts)
- **Location changes** indicate lab moves (equipment refresh opportunity)
- **Summary updates** reveal new research directions (buying intent)
- **500+ connections** = well-networked (influencer potential)

---

### 2. Experience / Employment History

**The most valuable data for sales intelligence** — job changes, promotions, tenure.

**Available Fields:**
- `positions` — Array of employment records
  - `title` — Job title (e.g., "Assistant Professor", "Postdoctoral Fellow")
  - `company` — Institution/organization name
  - `company_linkedin_url` — Institution LinkedIn page
  - `location` — City, State
  - `description` — Responsibilities, achievements (free text)
  - `start_date` — Month + Year started
  - `end_date` — Month + Year ended (null = current)
  - `duration` — Calculated duration (e.g., "3 yrs 2 mos")
  - `is_current` — Boolean (current position)
  - `employment_type` — Full-time, Part-time, Contract, etc.
  - `media` — Attachments (publications, presentations, etc.)

**Example Value:**
```json
{
  "positions": [
    {
      "title": "Co-founder & CEO",
      "company": "EvolutionaryScale",
      "company_linkedin_url": "https://www.linkedin.com/company/evolutionaryscale/",
      "location": "New York, New York",
      "description": "Building foundation models for biology to accelerate scientific discovery and bioengineering.",
      "start_date": {
        "month": 6,
        "year": 2023
      },
      "end_date": null,
      "is_current": true,
      "employment_type": "Full-time"
    },
    {
      "title": "Research Scientist",
      "company": "Meta AI (FAIR)",
      "location": "Menlo Park, California",
      "description": "Led development of ESM (Evolutionary Scale Modeling) protein language models.",
      "start_date": {
        "month": 9,
        "year": 2019
      },
      "end_date": {
        "month": 5,
        "year": 2023
      },
      "is_current": false,
      "employment_type": "Full-time",
      "duration": "3 yrs 9 mos"
    }
  ]
}
```

**Buying Signals from Experience Data:**

| Signal | What It Means | Action |
|--------|---------------|--------|
| **New position added** | Just changed jobs | Immediate outreach (lab setup) |
| **End date updated** | Leaving current role | Pre-emptive contact (where next?) |
| **Assistant Professor** | First independent position | Startup package ($500K-$2M) |
| **Associate → Full Professor** | Tenure + promotion | Expanded lab, grant success |
| **Academic → Industry** | Commercialization | Licensing, partnerships |
| **Industry → Academic** | Starting lab | Equipment, software needs |
| **Postdoc → PI** | Maximum need | Full lab setup from scratch |
| **Same title, new institution** | Lab relocation | Complete equipment transfer |

**Career Transition Timeline:**
- **Announcement:** LinkedIn post + headline update (Day 0)
- **Start Date:** Typically 3-6 months after announcement
- **Equipment Orders:** Start 1-3 months before start date
- **Optimal Outreach:** 2-4 weeks after announcement (excitement high, not yet overwhelmed)

---

### 3. Education History

Academic background, degrees, and institutions — reveals research pedigree and network.

**Available Fields:**
- `education` — Array of educational records
  - `school` — Institution name (e.g., "Stanford University")
  - `school_linkedin_url` — Institution LinkedIn page
  - `degree_name` — Degree type (PhD, MS, BS, etc.)
  - `field_of_study` — Major/concentration (e.g., "Computational Biology")
  - `start_date` — Year started
  - `end_date` — Year graduated
  - `grade` — GPA or honors (if listed)
  - `activities` — Clubs, societies, research groups
  - `description` — Thesis title, advisor, achievements

**Example Value:**
```json
{
  "education": [
    {
      "school": "California Institute of Technology",
      "school_linkedin_url": "https://www.linkedin.com/school/caltech/",
      "degree_name": "Doctor of Philosophy (PhD)",
      "field_of_study": "Computational Biology",
      "start_date": { "year": 2015 },
      "end_date": { "year": 2019 },
      "description": "Thesis: Deep learning for protein structure prediction. Advisor: Frances Arnold (Nobel Laureate)"
    },
    {
      "school": "Massachusetts Institute of Technology",
      "degree_name": "Bachelor of Science (BS)",
      "field_of_study": "Biological Engineering",
      "start_date": { "year": 2011 },
      "end_date": { "year": 2015 },
      "grade": "4.0 GPA, summa cum laude"
    }
  ]
}
```

**Key Insights:**
- **PhD institution** = research network (who else graduated from that lab?)
- **PhD advisor** = influence lineage (Nobel laureate = high-impact research)
- **Field of study** = technical expertise (computational = software buyer)
- **Recent PhD** = early-career (educational pricing, loyalty building)
- **Elite institutions** = well-funded, high-impact labs

---

### 4. Skills & Endorsements

Professional competencies and peer-validated expertise.

**Available Fields:**
- `skills` — Array of skill objects
  - `name` — Skill name (e.g., "CRISPR", "Mass Spectrometry", "Python")
  - `endorsement_count` — Number of endorsements
  - `endorsers` — Array of people who endorsed (if visible)

**Example Value:**
```json
{
  "skills": [
    { "name": "Machine Learning", "endorsement_count": 127 },
    { "name": "Protein Engineering", "endorsement_count": 89 },
    { "name": "Deep Learning", "endorsement_count": 76 },
    { "name": "Python", "endorsement_count": 64 },
    { "name": "Computational Biology", "endorsement_count": 58 },
    { "name": "CRISPR", "endorsement_count": 42 }
  ]
}
```

**Key Insights:**
- **High endorsement count** = recognized expertise (influencer)
- **Technical skills** (Python, R, MATLAB) = computational researcher (software buyer)
- **Lab skills** (CRISPR, Mass Spec, Flow Cytometry) = experimental researcher (equipment buyer)
- **Skill overlap** with your product = perfect fit (mention in outreach)

---

### 5. Publications & Projects

Research outputs and professional accomplishments.

**Available Fields:**
- `publications` — Array of publication objects
  - `title` — Publication title
  - `publisher` — Journal/conference name
  - `publication_date` — Month + Year published
  - `description` — Abstract or summary
  - `url` — External link (DOI, PubMed, etc.)
  - `authors` — Co-author list
- `projects` — Array of project objects
  - `title` — Project name
  - `description` — Project summary
  - `start_date` — Month + Year started
  - `end_date` — Month + Year ended
  - `url` — Project link (GitHub, website, etc.)
  - `associated_with` — Linked to position or education

**Example Value (Publications):**
```json
{
  "publications": [
    {
      "title": "Biological structure and function emerge from scaling unsupervised learning to 250 million protein sequences",
      "publisher": "Proceedings of the National Academy of Sciences",
      "publication_date": { "month": 4, "year": 2021 },
      "url": "https://doi.org/10.1073/pnas.2016239118",
      "authors": "Rives A, Meier J, Sercu T, Goyal S, Lin Z, Liu J, Guo D, Ott M, Zitnick CL, Ma J, Fergus R"
    }
  ]
}
```

**Key Insights:**
- **Recent publications** = active researcher (grant funded)
- **High-impact journals** (Nature, Science, Cell) = influential lab
- **First/last author** = PI or senior researcher (decision maker)
- **Publication count** = productivity (grant renewal success)
- **GitHub projects** = computational research (open source ethos)

---

### 6. Honors & Awards

Recognition, grants, and accolades.

**Available Fields:**
- `honors` — Array of honor objects
  - `title` — Award name (e.g., "NIH R01 Grant", "Packard Fellowship")
  - `issuer` — Granting organization
  - `issue_date` — Month + Year awarded
  - `description` — Award details

**Example Value:**
```json
{
  "honors": [
    {
      "title": "Packard Fellowship for Science and Engineering",
      "issuer": "David and Lucile Packard Foundation",
      "issue_date": { "month": 10, "year": 2022 },
      "description": "$875,000 over 5 years for innovative early-career scientists"
    },
    {
      "title": "NIH Director's New Innovator Award (DP2)",
      "issuer": "National Institutes of Health",
      "issue_date": { "month": 9, "year": 2021 },
      "description": "$1.5M over 5 years for exceptionally creative new investigators"
    }
  ]
}
```

**Key Insights:**
- **Major grants** (NIH R01, NSF CAREER, Packard) = confirmed funding
- **Early-career awards** (Searle, Sloan, Pew) = rising stars (invest early)
- **Fellowship = funding** (can specify dollar amounts in outreach)

---

### 7. Certifications & Licenses

Professional credentials and specialized training.

**Available Fields:**
- `certifications` — Array of certification objects
  - `name` — Certification name
  - `authority` — Issuing organization
  - `license_number` — Credential number
  - `start_date` — Month + Year obtained
  - `end_date` — Expiration date
  - `url` — Verification link

**Example Value:**
```json
{
  "certifications": [
    {
      "name": "Certified Biosafety Professional (CBSP)",
      "authority": "American Biological Safety Association",
      "start_date": { "month": 6, "year": 2020 },
      "end_date": { "month": 6, "year": 2025 }
    }
  ]
}
```

**Key Insights:**
- **Biosafety certifications** = BSL-2/BSL-3 work (safety equipment needs)
- **Animal handling** = vivarium research (animal care products)
- **Clinical certifications** = clinical research (regulatory compliance)

---

### 8. Volunteer Experience

Non-profit involvement, editorial boards, peer review.

**Available Fields:**
- `volunteer_work` — Array of volunteer objects
  - `role` — Position title (e.g., "Editorial Board Member")
  - `organization` — Organization name
  - `cause` — Cause area (Science & Technology, Education, etc.)
  - `start_date` — Month + Year started
  - `end_date` — Month + Year ended
  - `description` — Responsibilities

**Example Value:**
```json
{
  "volunteer_work": [
    {
      "role": "Editorial Board Member",
      "organization": "eLife Journal",
      "cause": "Science and Technology",
      "start_date": { "month": 1, "year": 2023 },
      "description": "Reviewing manuscripts in computational biology and protein design"
    }
  ]
}
```

**Key Insights:**
- **Editorial boards** = field influencer (opinion leader)
- **Conference organizing** = network connector
- **Peer review** = active in community

---

### 9. Languages

Multilingual capabilities (useful for international collaboration).

**Available Fields:**
- `languages` — Array of language objects
  - `name` — Language name
  - `proficiency` — Level (Native, Professional, Limited, etc.)

**Example Value:**
```json
{
  "languages": [
    { "name": "English", "proficiency": "Native or Bilingual" },
    { "name": "Tamil", "proficiency": "Professional Working" },
    { "name": "Spanish", "proficiency": "Elementary" }
  ]
}
```

---

### 10. Recommendations

Peer testimonials and endorsements.

**Available Fields (Limited Visibility):**
- `recommendations_count` — Total number of recommendations
- `recommendations` — Array (only visible if user allows)
  - `recommender_name` — Who wrote it
  - `recommender_title` — Their position
  - `relationship` — Managed, Colleague, Reported to, etc.
  - `text` — Recommendation text

**Key Insights:**
- **High recommendation count** = respected by peers
- **Recommendations from famous PIs** = strong network

---

## LinkedIn-Specific Signals (Not in ORCID/GitHub)

### 1. Activity & Posts

LinkedIn is a **social network**, so activity data reveals engagement and influence.

**Available Data (via viewing profile or feed):**
- **Posts:** Articles, research updates, job announcements
- **Reactions:** Likes, comments, shares on others' posts
- **Articles:** Long-form content (thought leadership)
- **Frequency:** How often they post (active vs passive)

**Buying Signals:**
- **"Excited to announce I'm joining..."** = job change (immediate outreach)
- **"Just published in Nature..."** = research success (grant funded)
- **"Looking for postdocs..."** = lab expansion (equipment needs)
- **"Presenting at X conference..."** = travel plans (meet in person)

---

### 2. "Open to Work" / "Hiring" Badges

LinkedIn's built-in signals for job seekers and recruiters.

**Available Data:**
- **Open to Work:** Green badge (looking for opportunities)
- **Hiring:** Purple badge (actively recruiting)

**Buying Signals:**
- **Open to Work** = potential job change (monitor for new position)
- **Hiring** = lab expansion (more people = more equipment)

---

### 3. Profile Views & Search Appearances

**Only visible to profile owner** (not accessible via scraping).

But if you view their profile with Sales Navigator:
- You can see if they've viewed your profile back (mutual interest)
- You can track "profile viewers" (who's researching them)

---

## Vault Storage Structure

### Directory: `vault/linkedin-profiles/`

One markdown file per researcher (using public_identifier as slug).

**File Naming:**
- Format: `{public_identifier}.md`
- Example: `roshan-rao-evolution.md`

**Why public_identifier?**
- Unique to each profile
- Human-readable (contains name)
- Persistent (doesn't change unless user changes custom URL)

---

### Frontmatter Schema

```yaml
---
id: lin_01JQRST12345ABCDEF  # ULID with lin_ prefix
type: linkedin-profile
linkedin_url: https://www.linkedin.com/in/roshan-rao-evolution
public_identifier: roshan-rao-evolution

# Basic Info
full_name: Roshan Rao
first_name: Roshan
last_name: Rao
headline: Co-founder & CEO at EvolutionaryScale | Protein Language Models
summary: |
  Building foundation models for biology. Previously research scientist at Meta AI (FAIR)
  working on ESM protein language models. PhD from Caltech in Computational Biology.
location: New York, New York
country_code: US
industry: Research Services
connections_count: 500+

# Current Position (Most Important!)
current_position:
  title: Co-founder & CEO
  company: EvolutionaryScale
  company_linkedin: "[[institutions/evolutionaryscale]]"
  location: New York, New York
  start_date: 2023-06
  is_current: true

# Career History
positions:
  - title: Co-founder & CEO
    company: EvolutionaryScale
    location: New York, New York
    start_date: 2023-06
    end_date: null
    is_current: true
  - title: Research Scientist
    company: Meta AI (FAIR)
    location: Menlo Park, California
    start_date: 2019-09
    end_date: 2023-05
    duration: 3 yrs 9 mos
  - title: Graduate Research Assistant
    company: California Institute of Technology
    location: Pasadena, California
    start_date: 2015-09
    end_date: 2019-06

# Education
education:
  - school: California Institute of Technology
    degree: PhD
    field: Computational Biology
    start_year: 2015
    end_year: 2019
  - school: Massachusetts Institute of Technology
    degree: BS
    field: Biological Engineering
    start_year: 2011
    end_year: 2015

# Skills (Top 10)
top_skills:
  - name: Machine Learning
    endorsements: 127
  - name: Protein Engineering
    endorsements: 89
  - name: Deep Learning
    endorsements: 76
  - name: Python
    endorsements: 64

# Cross-Links
orcid: "[[orcid-profiles/0000-0003-XXXX-XXXX]]"
scholar: "[[scholars/roshan-rao]]"
github: "[[github-profiles/rmrao]]"
nih_grants: []

# Buying Signals
job_change_date: 2023-06-15  # When did they start current role?
days_since_job_change: 580   # Calculated
career_stage: industry-founder  # Options: postdoc, assistant-prof, associate-prof, full-prof, industry, founder
buying_intent_score: 8.5      # 1-10 scale (job change = high score)

# Metadata
last_updated: 2025-01-15T10:30:00Z
data_source: linkedin-manual  # or linkedin-sales-nav, linkedin-api, phantombuster
---

# LinkedIn Profile: {full_name}

## Current Position

**{current_position.title}** at **{current_position.company}**
- **Started:** {current_position.start_date} ({days_since_job_change} days ago)
- **Location:** {current_position.location}

## Buying Signal Analysis

### Job Change Alert 🚨
- **Previous Role:** Research Scientist at Meta AI (FAIR)
- **New Role:** Co-founder & CEO at EvolutionaryScale
- **Transition Type:** Corporate Research → Startup Founder
- **Timing:** June 2023 (19 months ago)
- **Buying Intent:** **HIGH** (new company = infrastructure build-out)

### Procurement Opportunities
- **Cloud compute** (protein model training)
- **Software licenses** (ML frameworks, data platforms)
- **Lab equipment** (if wet lab component)
- **Consulting services** (biotech strategy)

## Career Timeline

### Co-founder & CEO, EvolutionaryScale (Jun 2023 - Present)
Building foundation models for biology to accelerate scientific discovery.

### Research Scientist, Meta AI (FAIR) (Sep 2019 - May 2023)
Led development of ESM (Evolutionary Scale Modeling) protein language models.

### PhD, Caltech (2015-2019)
Computational Biology. Advisor: Frances Arnold (Nobel Laureate).

## Network & Influence

- **Connections:** 500+ (highly networked)
- **Top Skills:** Machine Learning (127 endorsements), Protein Engineering (89)
- **Education Pedigree:** MIT (BS) → Caltech (PhD) → Meta AI
- **Advisor:** Nobel Laureate Frances Arnold (influence lineage)

## Cross-Source Links

- **ORCID:** [[orcid-profiles/0000-0003-XXXX-XXXX]]
- **Google Scholar:** [[scholars/roshan-rao]]
- **GitHub:** [[github-profiles/rmrao]]
- **NIH Grants:** None (industry, not academic)

## Sales Notes

- **Decision Authority:** CEO = ultimate decision maker
- **Budget:** Startup funding (likely Series A/B, $10M-$50M+)
- **Timeline:** Immediate (building company infrastructure now)
- **Approach:** Founder-focused (efficiency, scale, innovation)
- **Relationship Building:** Attend computational biology conferences, engage with ESM publications

---

*Last updated: 2025-01-15*
*Source: LinkedIn (manual profile view)*
```

---

## Data Collection Methods (Legal & Ethical)

### Method 1: LinkedIn Sales Navigator (Recommended)

**What It Is:** LinkedIn's official paid product for sales prospecting.

**Cost:**
- **Sales Navigator Core:** $99/month (annual) or $120/month (monthly)
- **Sales Navigator Advanced:** $149/month/seat
- **Sales Navigator Advanced Plus:** Custom pricing

**Capabilities:**
- Search 1 billion+ profiles with 40+ filters
- Advanced search: location, industry, job title, company size, seniority
- Boolean search operators (AND, OR, NOT)
- Saved searches with alerts (notifies when matches appear)
- Lead lists (up to 1,500 saved leads per user)
- InMail credits (50/month for outreach)
- TeamLink (see warm introductions via colleagues)
- CSV export (limited: 50-100 profiles at a time)

**What You Can Export:**
- Name, title, company, location
- LinkedIn profile URL
- Current position (company, title, start date)
- Email (if provided or via InMail)

**What You CANNOT Export:**
- Full employment history
- Full education history
- Skills and endorsements
- Publications
- Complete profile data

**Best For:**
- Manual prospecting (browse + export)
- Job change alerts (saved searches)
- Account-based research (specific institutions)

**Implementation:**
```typescript
// Pseudo-code (manual process, not API)
// 1. Create saved search in Sales Navigator
const search = {
  keywords: 'Assistant Professor',
  title: 'Assistant Professor, Associate Professor',
  industry: 'Higher Education, Research',
  location: 'United States',
  companySize: 'Academic Institutions'
};

// 2. Enable alerts for this search
enableAlerts(search, frequency='weekly');

// 3. When alert fires, manually export results
// 4. Import CSV into vault
const profiles = readCSV('sales-nav-export.csv');
for (const profile of profiles) {
  await createLinkedInProfile(profile);
}
```

---

### Method 2: PhantomBuster (Automation, Risky)

**What It Is:** Cloud-based automation tool for LinkedIn scraping.

**Cost:** $56/month (annual plan), $69/month (monthly)

**How It Works:**
1. Install PhantomBuster Chrome extension
2. Authenticate LinkedIn via extension
3. Choose automation (e.g., "LinkedIn Profile Scraper")
4. Provide list of profile URLs
5. PhantomBuster scrapes data in cloud (even when PC is off)
6. Export results as CSV/JSON

**Available Automations:**
- **Profile Scraper:** Extract full profile data from URLs
- **Search Export:** Scrape LinkedIn search results
- **Post Likers:** Get list of people who liked a post
- **Company Employees:** Extract all employees from company page
- **Sales Navigator Export:** Scrape Sales Nav search results

**What You Can Extract:**
- Full profile data (75+ data points)
- Employment history
- Education history
- Skills & endorsements
- Publications
- Contact info (email, phone if public)

**Risks:**
- **Violates LinkedIn ToS** (account ban possible)
- **Rate limiting required** (slow scraping to avoid detection)
- **Burner account recommended** (don't use your main account)
- **Legal gray area** (scraping public data is legal in some jurisdictions)

**Best For:**
- Bulk data collection (100s-1000s of profiles)
- Automated monitoring (daily job change checks)
- Research projects (not sales outreach from scraped data)

**Implementation:**
```typescript
// Example: PhantomBuster API usage
import { PhantomBuster } from 'phantombuster';

const phantom = new PhantomBuster('YOUR_API_KEY');

// Launch profile scraper
const result = await phantom.launch('linkedin-profile-scraper', {
  profileUrls: [
    'https://www.linkedin.com/in/roshan-rao-evolution',
    'https://www.linkedin.com/in/john-doe-123',
    // ... up to 1000 URLs
  ],
  waitTime: 5000,  // Delay between profiles (ms)
  scrapePosts: true
});

// Download results
const profileData = await phantom.getContainerResults(result.containerId);
console.log(profileData); // Array of profile objects
```

**Caution:** Use at your own risk. We recommend Sales Navigator for compliant prospecting.

---

### Method 3: Manual Profile Review + Browser Automation

**What It Is:** Manually visit profiles, copy data, automate via browser DevTools.

**Cost:** Free (just time)

**How It Works:**
1. Create list of target LinkedIn URLs (from papers, NIH grants, etc.)
2. Manually visit each profile
3. Copy-paste data into vault markdown files
4. Use browser automation (Puppeteer) to assist (but don't scrape en masse)

**Best For:**
- Small lists (10-50 high-value targets)
- Compliance-sensitive use cases
- When you need 100% accuracy

**Implementation:**
```typescript
// Browser automation (for single profiles, not mass scraping)
import puppeteer from 'puppeteer';

async function getLinkedInProfile(profileUrl: string) {
  const browser = await puppeteer.launch({ headless: false });
  const page = await browser.newPage();

  // Navigate to profile (requires login)
  await page.goto(profileUrl);
  await page.waitForSelector('.pv-top-card');

  // Extract data
  const profileData = await page.evaluate(() => {
    const name = document.querySelector('.pv-top-card--list li')?.textContent?.trim();
    const headline = document.querySelector('.pv-top-card-section__headline')?.textContent?.trim();
    const location = document.querySelector('.pv-top-card-section__location')?.textContent?.trim();

    return { name, headline, location };
  });

  await browser.close();
  return profileData;
}

// Usage (one at a time, manually reviewed)
const profile = await getLinkedInProfile('https://www.linkedin.com/in/roshan-rao-evolution');
console.log(profile);
```

**Note:** This is for personal research, not automated scraping at scale.

---

### Method 4: Data Enrichment APIs (Hybrid)

**What It Is:** Third-party services that provide LinkedIn data via API.

**Options:**
- **Clearbit** — $99/month, 2,500 lookups/month
- **Hunter.io** — $49/month, 5,000 searches/month
- **Apollo.io** — $49/month, 10,000 contacts
- **ZoomInfo** — Custom pricing (enterprise)
- **Lusha** — $39/month, 480 credits/year

**How It Works:**
1. You provide email or name+company
2. API returns LinkedIn profile URL + enriched data
3. They handle scraping (not you)

**What You Get:**
- LinkedIn profile URL
- Current job title + company
- Work email (verified)
- Phone number (sometimes)
- Company data (size, industry, etc.)

**Legal Status:**
- **You:** Not violating ToS (you're using an API)
- **Them:** Possibly violating ToS (but that's their risk)
- **Compliance:** Generally acceptable for B2B sales

**Best For:**
- Email → LinkedIn URL mapping
- Contact enrichment (add LinkedIn to existing CRM)
- Lead scoring (job title, company size)

**Implementation:**
```typescript
// Example: Clearbit Enrichment API
import clearbit from 'clearbit';

const client = clearbit('YOUR_API_KEY');

// Enrich by email
const person = await client.Enrichment.find({
  email: 'roshan@evolutionaryscale.com'
});

console.log(person.linkedin);
// => { handle: 'roshan-rao-evolution' }

const linkedinUrl = `https://www.linkedin.com/in/${person.linkedin.handle}`;
```

---

## Integration with Other Data Sources

### Linking LinkedIn → ORCID

**Connection Points:**
- Name + institution (current position) → ORCID search
- Email (if available)
- Shared publications (via LinkedIn publications section)

**Implementation:**
```typescript
// Match LinkedIn profile to ORCID
async function linkLinkedInToOrcid(linkedinProfile: LinkedInProfile): Promise<string | null> {
  // Search ORCID by name + current institution
  const orcidResults = await searchOrcid({
    given_names: linkedinProfile.first_name,
    family_name: linkedinProfile.last_name,
    affiliation_org_name: linkedinProfile.current_position.company
  });

  if (orcidResults.length === 1) {
    return orcidResults[0].orcid_id;
  }

  // Fallback: search by education (PhD institution)
  const phdInstitution = linkedinProfile.education.find(e => e.degree === 'PhD');
  if (phdInstitution) {
    const orcidResults2 = await searchOrcid({
      given_names: linkedinProfile.first_name,
      family_name: linkedinProfile.last_name,
      affiliation_org_name: phdInstitution.school
    });

    if (orcidResults2.length === 1) {
      return orcidResults2[0].orcid_id;
    }
  }

  return null; // No match
}
```

---

### Linking LinkedIn → NIH Grants

**Connection Points:**
- Name + institution → NIH RePORTER PI search
- Job change alerts → check for new grants at new institution

**Implementation:**
```typescript
// Find NIH grants for LinkedIn profile
async function linkLinkedInToNIHGrants(linkedinProfile: LinkedInProfile): Promise<string[]> {
  const grantIds: string[] = [];

  // Search NIH RePORTER by PI name + current institution
  const criteria = {
    pi_names: [{
      first_name: linkedinProfile.first_name,
      last_name: linkedinProfile.last_name
    }],
    org_names: [linkedinProfile.current_position.company]
  };

  const grants = await searchNIHGrants(criteria);

  for (const grant of grants) {
    grantIds.push(grant.core_project_num);
  }

  return grantIds;
}
```

---

### Linking LinkedIn → GitHub

**Connection Points:**
- Name (exact match)
- LinkedIn → GitHub link (in profile "Contact Info" section)
- Email (if public on GitHub)

**Implementation:**
```typescript
// Find GitHub profile from LinkedIn
async function linkLinkedInToGitHub(linkedinProfile: LinkedInProfile): Promise<string | null> {
  // Check if LinkedIn profile has GitHub link
  if (linkedinProfile.contact_info?.github_url) {
    return extractGitHubUsername(linkedinProfile.contact_info.github_url);
  }

  // Search GitHub by name
  const githubResults = await searchGitHub(linkedinProfile.full_name);

  // Fuzzy match by name + bio
  for (const ghUser of githubResults) {
    if (ghUser.bio?.includes(linkedinProfile.current_position.company)) {
      return ghUser.login;
    }
  }

  return null;
}
```

---

## Use Cases for Sales Intelligence

### 1. Job Change Alerts (Most Powerful)

**Signal:** New position added, end_date updated on previous position
**What It Means:** PI is moving labs (complete equipment refresh)

**Playbook:**
1. **Alert triggers** (Sales Navigator saved search or manual check)
2. **Research new institution** (startup package size, core facilities)
3. **Timing:** Wait 2-3 weeks (let them settle in)
4. **Outreach:** Congratulations email + "setting up new lab?" offer
5. **Offer:** Discount for "new PI setup package"

**Email Template:**
```
Subject: Congrats on joining [New Institution]!

Hi [Name],

Saw your recent move to [New Institution] — congratulations! Setting up a new lab is
exciting but overwhelming.

We help PIs like you get set up fast with [product]. Many new faculty at [peer institutions]
have used our "New Lab Startup" package to save time and budget.

Would love to share how we can help. Free 30-min consultation?

Best,
[Your Name]
```

---

### 2. Promotion to Tenure

**Signal:** Title change from "Assistant Professor" → "Associate Professor"
**What It Means:** Grant success, lab expansion, job security

**Playbook:**
1. Congratulate on tenure
2. Position as "next phase" tools (not startup, but expansion)
3. Emphasize reliability (long-term partnership)

---

### 3. Academic → Industry Transitions

**Signal:** New position at biotech/pharma company
**What It Means:** Commercialization, licensing, partnerships

**Playbook:**
1. Shift messaging from "research" to "product development"
2. Offer GMP/GLP-grade products
3. Discuss IP licensing, co-development

---

### 4. Postdoc → PI Transitions

**Signal:** First "Assistant Professor" or "Group Leader" position
**What It Means:** Maximum need (starting from scratch)

**Playbook:**
1. Educational pricing (build loyalty)
2. Training + support (they're learning to run a lab)
3. Long-term value (20-year relationship)

---

### 5. Geographic Targeting

**Signal:** Location field
**What It Means:** Territory assignment for field reps

**Playbook:**
1. Filter Sales Navigator by region
2. Assign accounts to local reps
3. Plan in-person visits

---

## Obsidian Queries & Dashboards

### Dataview: Recent Job Changes (Last 90 Days)

```dataview
TABLE
  full_name AS "Name",
  current_position.title AS "New Role",
  current_position.company AS "Institution",
  job_change_date AS "Started",
  days_since_job_change AS "Days Ago"
FROM "linkedin-profiles"
WHERE days_since_job_change <= 90
SORT job_change_date DESC
```

---

### Dataview: New Assistant Professors (Prime Targets)

```dataview
TABLE
  full_name AS "Name",
  current_position.company AS "Institution",
  location AS "Location",
  job_change_date AS "Start Date"
FROM "linkedin-profiles"
WHERE
  contains(current_position.title, "Assistant Professor") AND
  days_since_job_change <= 180
SORT job_change_date DESC
```

---

### Dataview: High-Value Networks (500+ Connections)

```dataview
TABLE
  full_name AS "Name",
  headline AS "Title",
  connections_count AS "Connections",
  industry AS "Industry"
FROM "linkedin-profiles"
WHERE connections_count >= 500
SORT connections_count DESC
```

---

## Summary: Why LinkedIn is Essential for B2B Research Sales

LinkedIn is the **only data source** that reveals:

1. **Job Changes:** The single most powerful buying signal (new lab setup)
2. **Career Stage:** Postdoc vs PI vs tenured (different needs, different budgets)
3. **Geographic Location:** Territory assignment, in-person visits
4. **Network Size:** Influence + reach (500+ connections = influencer)
5. **Activity:** Posts, articles, hiring announcements (engagement signals)

**The Golden Rule:**
> "A researcher changing jobs is a researcher with a budget and a deadline. Catch them in the first 90 days."

**LinkedIn vs Other Sources:**

| Data Point | LinkedIn | ORCID | NIH RePORTER | GitHub |
|------------|----------|-------|--------------|--------|
| **Job changes** | ✅ Real-time | ❌ Lagged | ❌ Not tracked | ❌ No |
| **Current position** | ✅ Self-reported | ✅ Verified | ✅ Grant-linked | ❌ No |
| **Career stage** | ✅ Explicit (title) | ⚠️ Inferred | ⚠️ Grant type | ❌ No |
| **Location** | ✅ City-level | ⚠️ Institution | ✅ Institution | ❌ No |
| **Network** | ✅ Connections | ❌ No | ❌ No | ⚠️ Followers |
| **Activity** | ✅ Posts, articles | ❌ No | ❌ No | ✅ Commits |

---

## Next Steps

1. **Subscribe to Sales Navigator** ($99/month, worth it)
2. **Create saved searches** for job change alerts:
   - "Assistant Professor" + "Higher Education" + "Started new position in last 30 days"
3. **Set up weekly digests** (automated alerts)
4. **Build manual linking workflow:**
   - NIH grant → PI name → LinkedIn search → save profile URL
   - ORCID → employment history → LinkedIn search → link
5. **Track job changes in vault:**
   - Add `job_change_date` field to all profiles
   - Calculate `days_since_job_change` for prioritization
6. **Create outreach playbooks** for each transition type:
   - New PI (startup packages)
   - Promotion (expansion)
   - Lab move (equipment refresh)

---

*Document Version: 1.0*
*Last Updated: 2025-01-15*
*Data Source: LinkedIn Sales Navigator + Manual Research*
*Next Review: 2025-04-15*
