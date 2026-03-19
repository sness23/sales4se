# ResearchGate Academic Social Network - Academic Data Source Research

**Document #15 in Academic Data Sources Series**
**Data Source:** ResearchGate
**Focus:** Academic social networking platform (profiles, publications, Q&A, collaboration)
**API Type:** NO OFFICIAL API - Web scraping only (with legal/ethical concerns)
**Coverage:** 25M+ registered users, publications from all disciplines
**Access Model:** Free registration, web interface only, scraping violates ToS
**Sales Intelligence Value:** MODERATE - Rich social signals and engagement metrics, but difficult access

---

## Executive Summary

**ResearchGate is the world's largest academic social networking platform** with 25+ million registered users, focused on collaboration, discovery, and interaction between researchers. Unlike traditional bibliometric databases (Scopus, Dimensions), ResearchGate provides **social engagement signals** including profile views, publication reads, recommendations, Q&A participation, and follower networks.

**CRITICAL LIMITATION: ResearchGate does NOT provide an official API.** Their Terms of Service explicitly prohibit automated data collection, web scraping, or using bots/scripts to access the platform. This makes legitimate programmatic data access extremely difficult and legally questionable.

**Why ResearchGate is Interesting (Despite Access Challenges):**

1. **Social Engagement Metrics:** Reads, recommendations, profile views, Q&A participation
2. **Researcher Behavior:** Who reads what, download patterns, topic interests
3. **Collaboration Signals:** Projects, co-author networks, institutional affiliations
4. **Early-Stage Research:** Preprints and unpublished work shared before formal publication
5. **Research Questions:** Q&A section reveals pain points and knowledge gaps
6. **Global Reach:** Strong presence in Europe, Asia, and developing countries
7. **Interdisciplinary Coverage:** Sciences and some humanities (vs Academia.edu)

**Key Differentiators vs Other Data Sources:**

| Feature | ResearchGate | Academia.edu | ORCID | Dimensions |
|---------|--------------|--------------|-------|------------|
| User Base | 25M+ | 200M+ | 15M+ | N/A |
| Primary Focus | Collaboration | Publication sharing | Identity | Data integration |
| Q&A Forum | Yes | No | No | No |
| Project Collaboration | Yes | No | No | No |
| Metrics | RIS (Research Interest) | Basic stats | None | Comprehensive |
| API Access | None | None | REST API | DSL API (paid) |
| Scraping Allowed | No (ToS violation) | No (ToS violation) | N/A (API exists) | N/A (API exists) |
| Primary Strength | Social signals | Humanities reach | Identity authority | Cross-entity linking |

**Primary Sales Use Cases (If Data Accessible):**

- **Engagement Scoring:** High reads + recommendations = influential researcher
- **Topic Trends:** Popular Q&A topics reveal market pain points
- **Early Adopter Identification:** Active users = tech-savvy researchers
- **Collaboration Mapping:** Project participation = team science needs
- **Geographic Intelligence:** European/Asian researchers underrepresented in US databases
- **Research Questions Mining:** Q&A section = unmet needs and problems to solve
- **Preprint Tracking:** Early-stage research signals before publication

**IMPORTANT ETHICAL/LEGAL NOTICE:**

ResearchGate's Terms of Service prohibit scraping, crawling, or automated data collection. This document provides information for:
1. **Educational purposes** - Understanding ResearchGate's data structure
2. **Manual research** - Legitimate individual profile review for sales outreach
3. **Partnership opportunities** - Potential collaboration with ResearchGate for data access
4. **Alternative approaches** - Using ResearchGate as a lead discovery tool (manual browsing)

**DO NOT implement automated scraping of ResearchGate without explicit written permission from Digital Science (ResearchGate's parent company) and legal counsel review.**

---

## 1. Platform Overview and Data Categories

### 1.1 Researcher Profiles (25M+ users)

**Profile Components:**

- **Basic Info:**
  - Name, title, current institution
  - Department and research group
  - Contact information (email, often hidden)
  - Location (city, country)
  - Profile photo

- **Academic Identity:**
  - ORCID ID (if linked)
  - Google Scholar ID (if linked)
  - Institutional email verification status
  - Position/career stage (PhD student, PostDoc, Professor, etc.)

- **Research Profile:**
  - Research interests (tags/keywords)
  - Skills and expertise
  - Disciplines and sub-disciplines
  - Bio/introduction

- **Engagement Metrics:**
  - Research Interest Score (RIS) - replaced defunct RG Score in 2022
  - Publication reads (total and recent)
  - Recommendations received
  - Citations (aggregated from publications)
  - Profile views
  - Followers and following counts

- **Activity:**
  - Recent publications added
  - Questions asked and answered
  - Projects initiated or joined
  - Recommendations given
  - Last activity date

**Sales Intelligence Signals:**
- **High RIS + Active:** Influential researcher, worth prioritizing
- **Many Followers:** Opinion leader in their field
- **Active Q&A:** Engaged user, responsive to outreach
- **Recent Activity:** Currently active researcher (not dormant account)
- **Institution Type:** University vs industry vs government
- **Email Verified:** Legitimate researcher (not bot-generated profile)

### 1.2 Publications (~40M+ papers)

**Publication Metadata:**

- **Bibliographic:**
  - Title, authors, affiliations
  - Journal/conference name
  - Publication date, volume, issue, pages
  - DOI, PubMed ID, arXiv ID
  - ISBN (for books)

- **Full-Text:**
  - PDF uploads (author-deposited)
  - Preprints (before peer review)
  - Postprints (author's final version)
  - Publisher PDFs (often violate copyright)

- **Engagement Metrics:**
  - Reads (total and recent)
  - Recommendations
  - Citations (from other RG publications)
  - Downloads
  - Shares

- **Contextual:**
  - Research items citing this publication
  - Research items this publication cites
  - Related publications
  - Topics/keywords
  - Source (uploaded by author vs auto-imported)

**Important Note:** Many publications on ResearchGate are uploaded by authors without checking publisher copyright policies, leading to potential copyright violations. This is a major criticism of the platform.

**Sales Intelligence Signals:**
- **High Reads + Low Citations:** Practitioner interest (applied research)
- **Recent Preprints:** Early-stage research = future grant applications
- **Multiple Co-Authors:** Collaborative researcher = team needs
- **Industry Co-Authors:** Commercial partnerships = budget
- **Open Access:** Researcher values data sharing

### 1.3 Questions & Answers (Millions of Q&A pairs)

**Q&A Structure:**

- **Questions:**
  - Question text (title + detailed description)
  - Asker's profile
  - Timestamp
  - Research topics/tags
  - Number of followers (watching for answers)
  - Number of answers received
  - Upvotes/engagement

- **Answers:**
  - Answer text
  - Answerer's profile
  - Timestamp
  - Upvotes/recommendations
  - Comments/discussion threads
  - "Best answer" designation (by asker)

- **Topics:**
  - Categorized by research area
  - Tagged with specific keywords
  - Searchable and discoverable

**Example Q&A Categories:**
- Research methods and techniques
- Statistical analysis questions
- Equipment recommendations
- Software troubleshooting
- Protocol optimization
- Career advice
- Grant application tips
- Collaboration requests

**Sales Intelligence Signals:**
- **Equipment Questions:** "What microscope should I use for...?" = purchase intent
- **Software Questions:** "Best tool for analyzing...?" = software needs
- **Method Questions:** "How to optimize...?" = training/consulting opportunity
- **Repeat Questions:** Same question from multiple users = market pain point
- **Unanswered Questions:** Unmet needs
- **Active Answerers:** Experts and influencers (target for testimonials)

### 1.4 Projects (Collaborative research initiatives)

**Project Components:**

- **Project Info:**
  - Project title and description
  - Research goals and objectives
  - Project status (ongoing, completed)
  - Start and end dates
  - Funding sources (if disclosed)

- **Team:**
  - Project owner/PI
  - Team members (co-investigators)
  - Institutional affiliations
  - Roles and responsibilities

- **Outputs:**
  - Related publications
  - Datasets
  - Protocols
  - Code repositories
  - Presentations

- **Engagement:**
  - Followers (interested researchers)
  - Collaboration requests
  - Updates and milestones

**Sales Intelligence Signals:**
- **Large Teams:** Multi-institution projects = larger budgets
- **Active Projects:** Currently running = active research operations
- **Industry Partners:** Commercial validation
- **Grant-Funded:** Explicitly stated funding = budget available
- **Multiple Outputs:** Productive teams = high-volume users

### 1.5 Research Items (Broader content beyond publications)

**Additional Content Types:**

- **Datasets:** Research data files (with descriptions)
- **Code:** Software, scripts, analysis code
- **Protocols:** Experimental procedures (e.g., from protocols.io)
- **Posters:** Conference posters (PDFs)
- **Presentations:** Slide decks (PowerPoint, PDF)
- **Chapters:** Book chapters
- **Preprints:** Unpublished manuscripts
- **Theses:** PhD dissertations, Master's theses
- **Technical Reports:** Institutional reports

**Sales Intelligence Signals:**
- **Code Sharing:** Researcher uses computational methods = software needs
- **Protocol Sharing:** Open science practitioner = reproducibility tools interest
- **Dataset Sharing:** Big data researcher = storage/compute needs
- **Conference Posters:** Active conference attendee = face-to-face opportunities

### 1.6 Institutional Pages

**Institution Profiles:**

- Institution name and location
- Member count (researchers affiliated)
- Departments and research groups
- Top publications
- Trending research topics
- Recruitment/job postings (paid feature)

**Sales Intelligence Signals:**
- **Member Growth:** Expanding institution = new hires = new customers
- **Top Publications:** Research strengths and priorities
- **Department Trends:** Growing research areas

---

## 2. Access Methods (WARNING: Legal/Ethical Concerns)

### 2.1 Official Stance: NO API

**ResearchGate's Terms of Service (Section 3.2):**

> "You agree not to: ...employ any mechanisms, devices, software, scripts, robots, or any other means or processes (including crawlers, browser plugins, add-ons, or any other technology) when using the Service, or use any such means to access, scrape or copy content, data, or profiles on or from the Service."

**Translation:** Automated data collection is explicitly prohibited and violates ToS.

**Consequences of ToS Violation:**
- Account termination
- IP address blocking
- Legal action (CFAA in US, similar laws elsewhere)
- Reputational damage

**Official Position:** ResearchGate has repeatedly stated they will NOT provide an API for external data access. This is a deliberate business decision to maintain control over their data and user experience.

### 2.2 Legitimate Access Methods

**1. Manual Browsing (Individual Use):**
- Log in with personal account
- Search for researchers by name, institution, topic
- View public profiles manually
- Take notes for CRM (manual data entry)
- **Pros:** Legal, respects ToS
- **Cons:** Time-consuming, not scalable

**2. ResearchGate for Recruiting (Paid Service):**
- Universities can pay to post job openings
- Access to candidate search tools
- Legitimate business relationship with ResearchGate
- **Pros:** Official partnership, legal access
- **Cons:** Expensive, limited to recruitment use case

**3. Partnership with Digital Science:**
- Negotiate data licensing agreement with ResearchGate's parent company
- Potential for bulk data export or API access
- Requires legal contract and payment
- **Pros:** Legal, comprehensive data access
- **Cons:** Very expensive, requires business justification

**4. User-Provided Data (GDPR-Compliant):**
- Ask researchers to share their RG profile link during signup
- Allow users to import their RG data themselves
- Integrate "Connect with ResearchGate" button (if available)
- **Pros:** User consent, legal
- **Cons:** Requires user action, incomplete data

### 2.3 Technical Scraping Approaches (For Educational Purposes Only)

**DISCLAIMER:** The following information is provided solely for educational understanding of ResearchGate's technical structure. **DO NOT implement these techniques without explicit written permission from ResearchGate and consultation with legal counsel.**

**Challenge: JavaScript-Heavy Site**

ResearchGate uses heavy JavaScript rendering, making simple HTTP requests insufficient. Content is dynamically loaded via AJAX, requiring browser automation.

**Scraping Tools (Theoretical):**

1. **Selenium (Python):**
   - Browser automation
   - Handles JavaScript rendering
   - Slow, resource-intensive

2. **Playwright (Python/Node.js):**
   - Modern browser automation
   - Faster than Selenium
   - Supports headless mode

3. **Puppeteer (Node.js):**
   - Chrome/Chromium automation
   - Fast, reliable
   - Good for single-page scraping

4. **Third-Party APIs (SerpAPI, etc.):**
   - Some services offer ResearchGate search scrapers
   - **WARNING:** These also violate ResearchGate ToS
   - May be legal for the API provider but not for end users

**Theoretical Scraping Workflow (DO NOT IMPLEMENT):**

```python
# EDUCATIONAL EXAMPLE ONLY - DO NOT USE IN PRODUCTION

from playwright.sync_api import sync_playwright
import time

def scrape_profile_EDUCATIONAL_ONLY(profile_url):
    """
    EDUCATIONAL EXAMPLE ONLY
    This violates ResearchGate Terms of Service
    DO NOT USE without written permission from ResearchGate
    """

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        # Navigate to profile
        page.goto(profile_url)

        # Wait for dynamic content to load
        page.wait_for_selector('.researcher-profile')

        # Extract data using CSS selectors
        profile_data = {
            'name': page.query_selector('h1.researcher-name').text_content(),
            'institution': page.query_selector('.institution').text_content(),
            'ris_score': page.query_selector('.ris-score').text_content(),
            # ... more fields
        }

        browser.close()

        return profile_data

# DO NOT RUN THIS CODE
# This is a Terms of Service violation
```

**Detection and Anti-Scraping Measures:**

ResearchGate employs multiple anti-scraping techniques:
- **Rate limiting:** Blocks IPs making too many requests
- **CAPTCHA challenges:** Detects bot behavior
- **User-Agent checking:** Identifies automated tools
- **Behavioral analysis:** Monitors click patterns, timing, mouse movements
- **Login requirements:** Many pages require authentication
- **Dynamic content loading:** Makes scraping more complex
- **Legal action:** Actively pursues ToS violators

**Bottom Line:** While technically possible, scraping ResearchGate is:
1. Illegal (violates ToS, potentially CFAA)
2. Detectable (will get blocked)
3. Ethically questionable (violates user expectations)
4. Risky (legal and reputational consequences)

### 2.4 Recommended Approach: Manual Research + Enrichment

**Practical Workflow for Sales Intelligence:**

**Step 1: Manual Lead Discovery**
- Use ResearchGate search to identify researchers by topic
- Browse manually, note interesting profiles
- Extract public information (name, institution, recent publications)
- Record RG profile URL in CRM

**Step 2: Enrich from Other Sources**
- Use researcher name + institution to find ORCID profile
- Pull comprehensive publication data from OpenAlex (free API)
- Pull grant data from NIH/NSF APIs (free)
- Pull citation metrics from Dimensions (paid API)
- Pull patents from USPTO PatentsView (free API)

**Step 3: Cross-Reference**
- Verify researcher identity across sources
- Build comprehensive profile from legal data sources
- Use RG profile as supplementary social signal (manually noted)

**Step 4: Outreach**
- Use RG messaging for initial contact (manual, one-by-one)
- Reference researcher's recent RG activity (publications, Q&A)
- Personalize based on their research interests
- Respect RG community norms (no spam, genuine interest)

This approach:
- ✅ Respects ResearchGate ToS (manual use only)
- ✅ Leverages legal data sources for bulk data
- ✅ Uses RG for social signals and engagement
- ✅ Scales reasonably with combination of manual + automated (other sources)

---

## 3. Data Structure (For Educational Understanding)

### 3.1 Researcher Profile Structure

**Typical Profile URL Format:**
```
https://www.researchgate.net/profile/First_Last_Number
```

**Example:**
```
https://www.researchgate.net/profile/Jennifer_Doudna
```

**HTML Structure (Simplified):**

```html
<div class="researcher-profile">
  <div class="profile-header">
    <h1 class="researcher-name">Jennifer Doudna</h1>
    <div class="institution">University of California, Berkeley</div>
    <div class="department">Department of Molecular and Cell Biology</div>
    <div class="location">Berkeley, California, United States</div>
  </div>

  <div class="metrics">
    <div class="ris-score">
      <span class="score-value">42.5</span>
      <span class="score-label">Research Interest Score</span>
    </div>
    <div class="citations">
      <span class="value">125,432</span>
      <span class="label">Citations</span>
    </div>
    <div class="publications-count">
      <span class="value">287</span>
      <span class="label">Publications</span>
    </div>
  </div>

  <div class="research-interests">
    <h3>Research Interests</h3>
    <ul class="interests-list">
      <li><a href="/topic/CRISPR">CRISPR</a></li>
      <li><a href="/topic/Gene-Editing">Gene Editing</a></li>
      <li><a href="/topic/RNA-Biology">RNA Biology</a></li>
    </ul>
  </div>

  <div class="publications-section">
    <h3>Recent Publications</h3>
    <!-- Publication cards -->
  </div>
</div>
```

**Key CSS Selectors (Educational):**
- Researcher name: `h1.researcher-name`
- Institution: `.institution`
- RIS Score: `.ris-score .score-value`
- Citation count: `.metrics .citations .value`
- Publication count: `.metrics .publications-count .value`
- Research interests: `.interests-list li a`
- Recent publications: `.publication-card`

### 3.2 Publication Structure

**Typical Publication URL Format:**
```
https://www.researchgate.net/publication/XXXXXXXXX_Title_Words
```

**Data Fields (If Scraped - EDUCATIONAL ONLY):**

```typescript
interface ResearchGatePublication {
  // Identifiers
  rg_id: string;                    // ResearchGate internal ID
  doi?: string;
  pmid?: string;

  // Bibliographic
  title: string;
  authors: {
    name: string;
    rg_profile_url?: string;
    institution?: string;
  }[];

  // Publication venue
  journal?: string;
  conference?: string;
  publication_date: string;
  volume?: string;
  issue?: string;
  pages?: string;

  // Engagement metrics (ResearchGate-specific)
  reads: {
    total: number;
    last_week: number;
    last_month: number;
  };
  recommendations: number;
  citations_on_rg: number;           // Citations within RG

  // Content
  abstract?: string;
  keywords: string[];
  full_text_available: boolean;      // PDF uploaded?

  // Source
  added_by: string;                  // User who added it
  added_date: string;
  source: 'author_upload' | 'auto_import' | 'claimed';
}
```

### 3.3 Q&A Structure

**Question URL Format:**
```
https://www.researchgate.net/post/Question_Title_Words
```

**Data Fields (Educational):**

```typescript
interface ResearchGateQuestion {
  // Identifiers
  rg_post_id: string;
  url: string;

  // Content
  question_title: string;
  question_text: string;             // Detailed description

  // Asker
  asker: {
    name: string;
    rg_profile_url: string;
    institution: string;
    ris_score?: number;
  };

  // Metadata
  asked_date: string;
  topics: string[];                  // Research areas
  tags: string[];                    // Keywords

  // Engagement
  followers: number;                 // Watching for answers
  views: number;
  answers_count: number;

  // Answers
  answers: {
    answer_id: string;
    answer_text: string;
    answerer: {
      name: string;
      rg_profile_url: string;
      institution: string;
    };
    answered_date: string;
    upvotes: number;
    is_best_answer: boolean;
    comments: {
      commenter: string;
      comment_text: string;
      date: string;
    }[];
  }[];
}
```

---

## 4. Metrics and Scoring Systems

### 4.1 Research Interest Score (RIS)

**Introduced:** March 2022 (replaced the controversial RG Score)

**Components:**

The Research Interest Score combines four factors with specific weightings:

1. **Citations (50% weight):**
   - Citations to researcher's publications
   - Only counts citations from publications on ResearchGate
   - Self-citations excluded
   - Higher weight reflects traditional academic impact

2. **Recommendations (25% weight):**
   - Number of times publications were recommended by other researchers
   - Social validation signal
   - Indicates perceived quality beyond citations

3. **Full-Text Reads (15% weight):**
   - Number of times full PDFs were downloaded/viewed
   - Shows practical interest and usage
   - Authors/co-authors don't count

4. **Other Reads (10% weight):**
   - Views of publication page (without full-text download)
   - Indicates browse interest
   - Lower weight than full-text reads

**Calculation:**
```
RIS = (Citations × 0.50) +
      (Recommendations × 0.25) +
      (Full-Text Reads × 0.15) +
      (Other Reads × 0.10)
```

**Important Notes:**
- Only counts interactions from logged-in ResearchGate users
- Self-interactions (author viewing own work) excluded
- Algorithm details not fully transparent
- Changes over time as activity accumulates
- Not directly comparable to h-index or other traditional metrics

**Sales Intelligence Interpretation:**

| RIS Range | Interpretation | Sales Priority |
|-----------|----------------|----------------|
| 0-5 | New user or inactive | Low |
| 5-15 | Average researcher | Medium |
| 15-30 | Active, engaged researcher | High |
| 30-50 | Highly influential | Very High |
| 50+ | Top researcher in field | Critical (key opinion leader) |

### 4.2 Publication Metrics

**Reads:**
- **Total Reads:** All-time views (cumulative)
- **Recent Reads:** Last 7 days, last 30 days
- **Read Rate:** Velocity of reads (trending up/down?)

**Interpretation:**
- High total reads = classic paper or popular topic
- High recent reads = trending paper, current relevance
- Sudden spike = media coverage, Twitter virality

**Recommendations:**
- Peer endorsement ("I recommend this publication")
- Social validation beyond formal citations
- Can accumulate faster than citations (no peer review delay)

**Interpretation:**
- High recommendations/citation ratio = practitioner interest
- Low recommendations despite citations = academic-only appeal

**Citations on ResearchGate:**
- Only counts citations from other RG publications
- Subset of total citations (cf. Google Scholar, Scopus)
- Underestimates true impact but shows RG network effect

### 4.3 Profile Metrics

**Followers:**
- Other researchers following your profile
- Notified of new publications, questions, answers
- Social network metric

**Interpretation:**
- High followers = influential in RG community
- Follower growth = rising prominence

**Profile Views:**
- Number of times profile was viewed
- Indicates discoverability and interest

**Interpretation:**
- High views = visible researcher
- Views/follower ratio = how discoverable vs how followed

**Publications Count:**
- Number of publications linked to profile
- Can be author-uploaded or auto-imported (with claiming)

**Interpretation:**
- High count = productive researcher
- Recent additions = currently active

---

## 5. Sales Intelligence Use Cases (Manual Research)

### 5.1 Lead Discovery via Topic Search

**Scenario:** Find researchers working on "CRISPR diagnostics" for targeted outreach

**Manual Workflow:**

1. **Search ResearchGate:**
   - Go to https://www.researchgate.net
   - Search "CRISPR diagnostics"
   - Filter by "Publications" or "Researchers"

2. **Identify High-Value Profiles:**
   - Look for researchers with:
     - RIS > 20 (influential)
     - Recent publications (last 2 years)
     - University affiliation (not industry, they're customers)
     - Located in target geographic region

3. **Manual Data Collection:**
   - Note researcher name, institution, RG profile URL
   - Record in CRM manually
   - Note recent publication titles (conversation starters)
   - Check for Q&A activity (shows engagement)

4. **Enrichment via Legal APIs:**
   - Search OpenAlex for researcher by name + institution
   - Pull ORCID if available
   - Get full publication list, citations, grants
   - Build comprehensive profile

5. **Personalized Outreach:**
   - Send RG message (manual, one-by-one)
   - Reference specific recent paper
   - Ask about their research (genuine interest)
   - Offer value (tool, webinar, consultation)

**Sales Signal Interpretation:**
- Researcher actively sharing preprints = early adopter
- Asking Q&A questions = current pain points
- Multiple lab members on RG = team leader

### 5.2 Q&A Mining for Pain Points

**Scenario:** Identify unmet needs in research community

**Manual Workflow:**

1. **Browse Q&A by Topic:**
   - Navigate to Q&A section
   - Filter by research area (e.g., "Bioinformatics")
   - Sort by "Recent" or "Most Answers"

2. **Identify Recurring Themes:**
   - Look for questions like:
     - "What software do you recommend for...?"
     - "How to analyze large-scale...?"
     - "Best practices for...?"
   - Note frequency of similar questions

3. **Analyze Answers:**
   - What tools are people recommending?
   - Are there gaps in available solutions?
   - Are people frustrated with current options?

4. **Extract Insights:**
   - Common problems = market opportunities
   - Highly upvoted answers = respected experts (targets for testimonials)
   - Unanswered questions = unmet needs

5. **Product/Marketing Action:**
   - Develop features addressing common questions
   - Create content (blog posts, tutorials) answering questions
   - Reach out to active answerers (potential champions)

**Example Insights:**

- "20 questions in last month asking for RNA-seq analysis tools for non-bioinformaticians"
  - **Action:** Develop user-friendly RNA-seq product, create tutorial content

- "Frequent questions about image analysis speed/automation"
  - **Action:** Emphasize performance in product messaging, offer automation features

### 5.3 Institutional Intelligence

**Scenario:** Research a target institution before sales call

**Manual Workflow:**

1. **Find Institution Page:**
   - Search ResearchGate for "Harvard University" (example)
   - Navigate to institutional page

2. **Analyze Institution Metrics:**
   - Number of members (size of potential customer base)
   - Top departments (where is research concentrated?)
   - Trending topics (what are they working on?)
   - Recent publications (research strengths)

3. **Identify Key Researchers:**
   - Who are the most active/influential researchers?
   - Who has highest RIS scores?
   - Who is publishing in target areas?

4. **Map Department Structure:**
   - Which departments are represented?
   - How many researchers per department?
   - Identify potential champions in each department

5. **Competitive Intelligence:**
   - Compare to competitor institutions
   - Benchmark research output and engagement
   - Identify relative strengths/weaknesses

**Use Case:**
Before calling Harvard Medical School, identify:
- Top 5 researchers in immunology (your product area)
- Recent publications by target department
- Q&A activity showing current challenges
- Research trends (what's hot right now?)

Personalize pitch: "I noticed Dr. X in your department recently published on Y..."

### 5.4 Early-Stage Research Tracking

**Scenario:** Identify emerging research areas before they become mainstream

**Manual Workflow:**

1. **Monitor Preprints:**
   - Preprints appear on RG before formal publication
   - Often months/years before peer review
   - Early signal of research direction

2. **Track Rising Topics:**
   - Browse "Trending" publications
   - Note topics with sudden increases in reads/recommendations
   - Identify emerging methods, technologies

3. **Follow Innovators:**
   - Identify researchers sharing early-stage work
   - Follow their profiles for updates
   - Watch for grant announcements, new projects

4. **Anticipate Market Needs:**
   - Emerging methods require new tools
   - Contact researchers early (before competitors)
   - Offer beta access, collaboration

**Example:**
- 2012: CRISPR preprints appear on RG
- Early adopters sharing protocols, asking Q&A questions
- Forward-thinking companies contacted these researchers early
- Result: Early customer development, product-market fit

### 5.5 Collaboration Network Mapping

**Scenario:** Understand researcher's collaboration patterns

**Manual Workflow:**

1. **Analyze Co-Author Networks:**
   - Review researcher's publication list
   - Note frequent co-authors
   - Identify institutions represented

2. **Project Participation:**
   - Check researcher's active projects
   - Who else is on the team?
   - What institutions are involved?

3. **Geographic Distribution:**
   - Where are collaborators located?
   - International collaborations?
   - Industry partnerships?

4. **Sales Strategy:**
   - Multi-institution collaborations = larger opportunity
   - Industry partnerships = commercial interest
   - International = potential for global deployment

**Use Case:**
Researcher collaborating with 5 institutions across 3 countries?
- Pitch enterprise licenses (multi-site)
- Emphasize cloud/remote collaboration features
- Target all institutions in network (expand deal)

---

## 6. Ethical Considerations and Best Practices

### 6.1 Why Scraping is Problematic

**Legal Issues:**
- **Terms of Service Violation:** Explicitly prohibited
- **Computer Fraud and Abuse Act (CFAA):** US law criminalizing unauthorized access
- **GDPR Violations:** User data collected without consent (EU)
- **Copyright Infringement:** Downloading uploaded PDFs may violate publisher rights

**Ethical Issues:**
- **User Expectations:** Researchers share data expecting academic use, not commercial scraping
- **Platform Sustainability:** Scraping bypasses revenue model, harms platform
- **Community Trust:** Violates norms of academic social network
- **Researcher Privacy:** Some researchers share data privately (within RG network)

**Practical Issues:**
- **Data Quality:** Auto-generated profiles, incorrect affiliations, duplicate publications
- **Detection:** Will get blocked, wasting development effort
- **Maintenance:** Site changes break scrapers constantly
- **Legal Risk:** Lawsuits, cease-and-desist orders, reputational damage

### 6.2 Legitimate Alternative Approaches

**1. Use ResearchGate for Discovery Only:**
- Browse manually to find researchers
- Note names, institutions, topics of interest
- Enrich from legal data sources (ORCID, OpenAlex, NIH, etc.)
- Use RG profile URL as reference (don't scrape content)

**2. Respect One-to-One Communication:**
- Use RG messaging for personalized outreach (manual)
- Don't mass message (spam)
- Engage genuinely with researcher's work
- Offer value, don't just sell

**3. Create Value for RG Community:**
- Answer questions in your expertise area
- Share knowledge, build reputation
- Researchers will come to you (inbound)
- Thought leadership > cold outreach

**4. Partner with ResearchGate (Enterprise):**
- Explore data licensing agreements
- Official partnership for recruitment/services
- Expensive but legal and ethical
- Supports platform sustainability

**5. Encourage User Data Sharing:**
- Add "Connect ResearchGate" button to signup flow
- Ask users to share their RG profile during onboarding
- User consent = legal and ethical
- Build features that integrate RG data (with permission)

### 6.3 Comparison to Academia.edu

**Why Not Scrape Academia.edu Either?**

Academia.edu has similar ToS restrictions:
- Also prohibits automated data collection
- Even larger user base (200M+ vs RG's 25M)
- Stronger in humanities vs RG's science focus
- Same legal/ethical issues apply

**Legitimate Differences:**
- Academia.edu has "Premium" tier (paid features)
- Some institutions have data licensing agreements
- Less active Q&A community than RG
- Fewer social engagement metrics

**Recommendation:** Use neither for scraping. Use both for manual lead discovery + enrichment from legal APIs.

---

## 7. Data Source Comparison and Integration Strategy

### 7.1 ResearchGate vs Other Academic Data Sources

| Data Source | Strengths | Weaknesses | API Access | Best Use Case |
|-------------|-----------|------------|------------|---------------|
| **ResearchGate** | Social signals, Q&A, engagement metrics | No API, ToS prohibits scraping | None | Manual lead discovery, community insights |
| **Academia.edu** | Huge user base (200M+), humanities | Less features than RG, no API | None | Manual humanities research |
| **ORCID** | Authoritative identity, publication list | Limited metadata, self-reported | Free REST API | Identity resolution, publication IDs |
| **OpenAlex** | Free, comprehensive (250M works), no auth | No social signals | Free REST API | Bulk publication data |
| **Dimensions** | Cross-entity linking, grants, patents | Expensive subscription required | Paid DSL API | Comprehensive enrichment |
| **PubMed** | Deep biomedical indexing, free | Biomedical only, no grants | Free REST API | Biomedical research |
| **NIH Reporter** | US federal grants, project details | US-only, limited to NIH/agencies | Free API | Grant intelligence |
| **Google Scholar** | Largest coverage (400M+), free | No API, scraping ToS violation | None | Manual reference checking |

### 7.2 Recommended Integration Architecture

**The "One Big Happy Vault" Approach with ResearchGate:**

```
┌─────────────────────────────────────────────────────────────┐
│                    CRM Lead/Contact Record                   │
└─────────────────────────────────────────────────────────────┘
                            │
                ┌───────────┴───────────┐
                │                       │
        ┌───────▼─────────┐    ┌───────▼─────────┐
        │ Primary Identity│    │  Social Signals  │
        │   (ORCID API)   │    │  (Manual RG)     │
        └───────┬─────────┘    └───────┬─────────┘
                │                       │
        ┌───────▼─────────────────┐    │
        │   Publications           │    │
        │   (OpenAlex API - FREE)  │    │
        └───────┬─────────────────┘    │
                │                       │
        ┌───────▼─────────┐            │
        │   Grants         │            │
        │   (NIH/NSF API)  │            │
        └───────┬─────────┘            │
                │                       │
        ┌───────▼────────────┐         │
        │  Patents            │         │
        │  (USPTO API)        │         │
        └───────┬────────────┘         │
                │                       │
        ┌───────▼─────────────────┐    │
        │  Cross-Entity Enrichment │    │
        │  (Dimensions API - PAID) │    │
        └─────────────────────────┘    │
                                        │
        ┌───────────────────────────────▼──────┐
        │  Manual RG Notes (Not Scraped)        │
        │  - RG Profile URL                     │
        │  - RIS Score (manually noted)         │
        │  - Recent Q&A activity (manually noted│
        │  - Engagement observations            │
        └───────────────────────────────────────┘
```

**Workflow:**

1. **Manual Discovery:** Browse ResearchGate to find researchers in target area
2. **Extract Identity:** Note researcher name, institution, RG profile URL
3. **ORCID Lookup:** Search ORCID API by name + institution → get ORCID iD
4. **Bulk Enrichment:** Use ORCID iD to query:
   - OpenAlex (publications, citations, collaborations)
   - Dimensions (grants, patents, clinical trials) - if paid subscription
   - NIH Reporter (US grants)
   - USPTO PatentsView (patents)
5. **Manual RG Notes:** Record RG-specific insights in CRM:
   - RIS Score
   - Recent Q&A activity
   - Engagement level
   - Profile completeness
6. **Personalized Outreach:** Use combined data for highly personalized contact

**Benefits:**
- ✅ Legal (no RG scraping)
- ✅ Comprehensive (data from multiple authoritative sources)
- ✅ Scalable (APIs handle bulk data)
- ✅ Rich (social signals from manual RG observation)
- ✅ Maintainable (APIs stable, ToS-compliant)

### 7.3 Vault Structure (No RG Scraping)

```
vault/
  orcid-profiles/              # Primary identity source
    *.md
  openalex-works/              # Publications (free API)
    *.md
  dimensions-publications/     # Enriched publications (paid API)
    *.md
  dimensions-grants/           # Grants (paid API)
    *.md
  nih-projects/                # US federal grants (free API)
    *.md
  uspto-patents/               # Patents (free API)
    *.md

  # ResearchGate data (MANUAL ONLY - no scraping)
  researchgate-notes/          # Manual observations
    researcher-name.md         # Hand-written notes from RG browsing
```

**Example researchgate-notes/jennifer-doudna.md:**

```yaml
---
id: rg_note_01HMEXZ5KZ2Q9W3N0Y7G8R6KTB
type: researchgate-manual-note
researcher_name: "Jennifer Doudna"
orcid: "0000-0001-9947-1621"

# ResearchGate profile (manually noted)
rg_profile_url: "https://www.researchgate.net/profile/Jennifer_Doudna"
rg_ris_score: 45.3                      # Manually noted during visit
rg_followers: 12543                     # Manually noted
rg_publications_count: 287              # Manually noted

# Observations (manual, not scraped)
rg_active: true                         # Has recent activity
rg_recent_activity: "Published preprint on CRISPR diagnostics on 2024-10-15"
rg_qa_active: true                      # Answers questions regularly
rg_recent_qa: "Answered question about Cas13 protocols on 2024-10-20"

# Manual notes
notes: |
  - Very active on ResearchGate (weekly posts)
  - Shares preprints early (good for early-stage engagement)
  - Engaged in Q&A (responsive to community)
  - High RIS score indicates influence
  - Consider for early beta program

observed_date: "2024-11-15"
tags:
  - researchgate
  - crispr
  - highly-active
  - key-opinion-leader
---
```

**Key Points:**
- No scraped data (ToS-compliant)
- Manual observations recorded
- Linked to ORCID for enrichment from legal sources
- Used for sales intelligence without violating ToS

---

## 8. Sales Intelligence Scoring Framework

### 8.1 Multi-Source Composite Score

Combine data from multiple sources to create comprehensive lead scores:

```python
def calculate_researcher_score(researcher_data):
    """
    Calculate composite researcher score from multiple data sources
    ResearchGate data is MANUAL observations only (no scraping)
    """

    score = 0

    # Publication impact (from OpenAlex - free API)
    citation_count = researcher_data['openalex']['citation_count']
    h_index = researcher_data['openalex']['h_index']
    score += min(citation_count / 100, 50)  # Max 50 points
    score += min(h_index * 2, 30)           # Max 30 points

    # Funding (from NIH/NSF APIs - free)
    total_funding = researcher_data['nih']['total_funding_usd']
    active_grants = researcher_data['nih']['active_grant_count']
    score += min(total_funding / 100000, 40)  # $10M = 40 points
    score += active_grants * 5                # 5 points per active grant

    # Patents (from USPTO API - free)
    patent_count = researcher_data['uspto']['patent_count']
    recent_patents = researcher_data['uspto']['patents_last_3_years']
    score += patent_count * 3                 # 3 points per patent
    score += recent_patents * 5               # 5 points for recent patents

    # ResearchGate engagement (MANUAL observations only)
    if researcher_data.get('researchgate_manual_notes'):
        rg = researcher_data['researchgate_manual_notes']

        # RIS Score (manually noted)
        ris_score = rg.get('rg_ris_score', 0)
        score += min(ris_score, 50)           # Max 50 points

        # Activity level (manually observed)
        if rg.get('rg_active'):
            score += 10
        if rg.get('rg_qa_active'):
            score += 10
        if rg.get('rg_recent_activity'):
            score += 15

    # Collaboration (from Dimensions API - paid, or OpenAlex)
    institution_count = researcher_data['collaborations']['unique_institutions']
    international = researcher_data['collaborations']['international']
    score += min(institution_count * 3, 30)   # Multi-institution bonus
    if international:
        score += 20                           # International collaboration bonus

    return min(score, 300)  # Cap at 300 points


# Example usage
researcher = {
    'name': 'Jennifer Doudna',
    'orcid': '0000-0001-9947-1621',
    'openalex': {
        'citation_count': 125432,
        'h_index': 87
    },
    'nih': {
        'total_funding_usd': 5000000,
        'active_grant_count': 3
    },
    'uspto': {
        'patent_count': 15,
        'patents_last_3_years': 5
    },
    'researchgate_manual_notes': {
        'rg_ris_score': 45.3,
        'rg_active': True,
        'rg_qa_active': True,
        'rg_recent_activity': 'Published preprint 2024-10-15'
    },
    'collaborations': {
        'unique_institutions': 12,
        'international': True
    }
}

score = calculate_researcher_score(researcher)
print(f"Researcher Score: {score}/300")

# Categorize
if score > 200:
    priority = "HOT LEAD - Immediate Outreach"
elif score > 150:
    priority = "WARM LEAD - High Priority"
elif score > 100:
    priority = "QUALIFIED LEAD - Normal Priority"
else:
    priority = "PROSPECT - Nurture Campaign"

print(f"Priority: {priority}")
```

### 8.2 Signal Types and Weighting

| Signal Type | Data Source | Access Method | Weight | Rationale |
|-------------|-------------|---------------|--------|-----------|
| **Citations** | OpenAlex | Free API | High | Established impact |
| **H-Index** | OpenAlex | Free API | Medium | Career achievement |
| **Grant Funding** | NIH/NSF APIs | Free API | Very High | Budget available |
| **Active Grants** | NIH Reporter | Free API | Critical | Current operations |
| **Patents** | USPTO | Free API | High | Commercialization intent |
| **Recent Patents** | USPTO | Free API | Very High | Active innovation |
| **RIS Score** | ResearchGate | Manual observation | Medium | Community influence |
| **RG Activity** | ResearchGate | Manual observation | Medium | Engagement level |
| **RG Q&A** | ResearchGate | Manual observation | Low | Pain point visibility |
| **Collaborations** | Dimensions/OpenAlex | Paid/Free API | Medium | Team size indicator |
| **International** | Dimensions/OpenAlex | Paid/Free API | Medium | Global reach |

---

## 9. Implementation Recommendations

### 9.1 What to Build (Legal Approach)

**✅ DO Build:**

1. **ORCID Integration:**
   - Free API access
   - Authoritative identity
   - Publication lists

2. **OpenAlex Importer:**
   - Free, comprehensive publication data
   - 250M works, no authentication required
   - Citations, collaborations, institutions

3. **NIH/NSF Grant Importer:**
   - Free APIs
   - Critical funding intelligence
   - Project details, amounts, timelines

4. **USPTO Patent Importer:**
   - Free API
   - Commercialization signals
   - Inventor/assignee data

5. **Dimensions Enrichment (If Budget Allows):**
   - Paid API
   - Cross-entity linking (grants→publications→patents)
   - Most comprehensive data

6. **ResearchGate Manual Notes System:**
   - CRM fields for RG observations
   - URL storage for RG profiles
   - Manual data entry from browsing
   - No scraping - human-curated insights

**❌ DO NOT Build:**

1. **ResearchGate Scraper:**
   - Violates Terms of Service
   - Legal risk (CFAA, GDPR)
   - Will get blocked/detected
   - Reputational damage

2. **Academia.edu Scraper:**
   - Same issues as RG
   - Also violates ToS

3. **Google Scholar Scraper:**
   - ToS violation
   - Use OpenAlex instead (legal, free)

4. **Any Automated RG Data Collection:**
   - Browser automation = still scraping
   - Third-party scraping APIs = also violate ToS
   - No legitimate workarounds

### 9.2 Hybrid Manual + Automated Workflow

**Phase 1: Manual Discovery (ResearchGate)**
- Sales/marketing team browses RG manually
- Identifies researchers in target areas
- Records names, institutions, RG profile URLs
- Notes RIS scores, recent activity, Q&A participation
- Creates manual notes in CRM

**Phase 2: Automated Enrichment (Legal APIs)**
- System searches ORCID by name + institution
- If found: pulls ORCID profile data
- System queries OpenAlex by ORCID → publications, citations
- System queries NIH Reporter by researcher name → grants
- System queries USPTO by inventor name → patents
- (Optional) System queries Dimensions by ORCID → comprehensive enrichment

**Phase 3: Scoring and Prioritization**
- Calculate composite lead score (multi-source)
- Rank researchers by priority
- Segment by:
  - Research area
  - Institution type
  - Geographic region
  - Funding level
  - Engagement level (from RG observations)

**Phase 4: Personalized Outreach**
- Use RG messaging (manual, one-by-one) or email
- Reference specific publications, grants, Q&A posts
- Offer value relevant to research (tools, webinars, consulting)
- Track responses in CRM

**Phase 5: Continuous Monitoring**
- Periodically re-check legal APIs for updates (new grants, publications)
- Sales team re-visits RG profiles manually (quarterly)
- Update manual notes with new observations
- Adjust lead scores based on activity changes

### 9.3 Resource Requirements

**For Legal Approach:**

**Development Time:**
- ORCID integration: 2-3 days
- OpenAlex integration: 3-5 days
- NIH Reporter integration: 2-3 days
- USPTO PatentsView integration: 3-4 days
- Dimensions integration (optional): 5-7 days
- Manual notes system: 1-2 days
- Scoring and prioritization: 2-3 days
- **Total: 3-4 weeks**

**Ongoing Costs:**
- ORCID API: FREE
- OpenAlex API: FREE
- NIH Reporter API: FREE
- USPTO PatentsView API: FREE
- Dimensions API: ~$10K-50K/year (depends on usage)
- Manual labor (sales team browsing RG): ~2-4 hours/week

**Maintenance:**
- API monitoring: 1-2 hours/week
- Data quality checks: 2-3 hours/week
- Schema updates: as needed (quarterly?)

**ROI Calculation:**
- Legal approach: $10K-50K/year (if using Dimensions)
- Scraping approach:
  - Development: 2-3 weeks (similar)
  - Legal risk: $50K-500K (potential lawsuit, cease-and-desist, IP blocking)
  - Reputational damage: Priceless (negative)
  - Detection/maintenance: Ongoing battle, high engineer time
- **Verdict: Legal approach is CHEAPER and SAFER**

---

## 10. Summary and Recommendations

### 10.1 Key Takeaways

**ResearchGate Value:**
- ✅ Largest academic social network (25M+ users)
- ✅ Rich social engagement signals (RIS, reads, recommendations, Q&A)
- ✅ Collaboration features (projects, co-authors)
- ✅ Early-stage research (preprints, unpublished work)
- ✅ Strong European/Asian coverage (complements US-centric sources)

**ResearchGate Limitations:**
- ❌ NO OFFICIAL API (deal-breaker for automated data collection)
- ❌ Terms of Service explicitly prohibit scraping
- ❌ Legal risks (CFAA, GDPR, copyright)
- ❌ Ethical concerns (user expectations, community trust)
- ❌ Data quality issues (auto-generated profiles, copyright violations)
- ❌ Detection/blocking (anti-scraping measures)

**Recommended Approach:**
1. **Use ResearchGate for Manual Lead Discovery**
   - Browse by topic, institution, keywords
   - Identify high-value researchers
   - Record basic info (name, institution, RG URL)
   - Note social signals manually (RIS score, activity)

2. **Enrich from Legal Data Sources**
   - ORCID API (identity, publications)
   - OpenAlex API (comprehensive publications, free)
   - NIH/NSF APIs (grants, funding)
   - USPTO API (patents, commercialization)
   - Dimensions API (cross-entity enrichment, paid)

3. **Combine for Comprehensive Intelligence**
   - Multi-source composite lead scoring
   - Prioritize based on funding + impact + engagement
   - Personalize outreach with RG + publication + grant insights

4. **Respect Community Norms**
   - Manual outreach only (no spam)
   - Genuine engagement (answer Q&A, add value)
   - Think leadership (build reputation)
   - Long-term relationships > short-term extraction

### 10.2 Comparison to Other Social/Academic Networks

| Platform | User Base | Primary Use | API Access | Best For | Avoid For |
|----------|-----------|-------------|------------|----------|-----------|
| **ResearchGate** | 25M | Collaboration, sharing | None | Manual discovery, social signals | Automated scraping |
| **Academia.edu** | 200M | Publication sharing | None | Humanities research | Automated scraping |
| **ORCID** | 15M | Identity, CV | Free REST API | Identity resolution | Deep enrichment |
| **LinkedIn** | 900M | Professional networking | Paid API | Industry professionals | Academic researchers |
| **Twitter/X** | 500M+ | Public discourse | Paid API | Influencer ID, trending topics | Comprehensive data |
| **Google Scholar** | All academics | Citation search | None | Manual reference checking | Automated scraping |

**Verdict:** For academic researchers, use **ORCID + OpenAlex + NIH/NSF APIs** for automated data collection, and **ResearchGate + LinkedIn** for manual discovery and social intelligence.

### 10.3 Final Recommendation for CRM Integration

**Tier 1 (Essential - Free APIs):**
- ✅ ORCID (identity)
- ✅ OpenAlex (publications)
- ✅ NIH Reporter (grants)
- ✅ USPTO PatentsView (patents)

**Tier 2 (Enhanced - Paid API):**
- ✅ Dimensions (cross-entity linking, international grants, clinical trials)

**Tier 3 (Supplementary - Manual):**
- ✅ ResearchGate (social signals, manual observation)
- ✅ LinkedIn (professional network, industry connections)
- ✅ Google Scholar (citation checking, manual reference)

**DON'T:**
- ❌ Scrape ResearchGate
- ❌ Scrape Academia.edu
- ❌ Scrape Google Scholar
- ❌ Violate any platform Terms of Service
- ❌ Risk legal action for short-term data gains

**Total Cost:**
- Free APIs: $0/year
- Dimensions API: ~$10K-50K/year (optional but valuable)
- Manual labor: ~2-4 hours/week (sales team browsing)
- **ROI: High** (legal, sustainable, comprehensive)

### 10.4 Alternative: Partnership with Digital Science

**If ResearchGate data is critical for your business:**

Consider negotiating a **data licensing agreement** with Digital Science (ResearchGate's parent company):

**Pros:**
- Legal, sanctioned access to RG data
- Potentially bulk exports or custom API
- Partnership opportunities (co-marketing, integration)
- No risk of ToS violations, legal action

**Cons:**
- Expensive (likely $50K-250K/year minimum)
- Requires business justification (large market, high revenue)
- Negotiations can take 6-12 months
- May have restrictions on data usage

**When to Consider:**
- Your product specifically targets academic researchers
- Annual revenue > $10M (can justify cost)
- ResearchGate data is business-critical (not just nice-to-have)
- Willing to wait for partnership vs quick solution

**Contact:**
- Digital Science: https://www.digital-science.com/
- ResearchGate Business Development: (contact via Digital Science)

---

**Document Created:** 2024-11-15
**Last Updated:** 2024-11-15
**Research Sources:** ResearchGate Terms of Service, academic literature on scholarly social networks, web scraping ethics, legal analysis (CFAA, GDPR)
**Next Document:** #16 - Altmetric or Semantic Scholar
