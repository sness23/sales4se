# VISION: Targeted Intelligence — Not Google, Something Smarter

> "Google downloads everything. We download what matters."

## The Key Distinction

When people hear "we download the web like Google," they imagine crawling billions of pages indiscriminately.

That's not what we're doing.

**Google's mission:** Index the entire web so anyone can find anything.

**Our mission:** Download everything *relevant to our task* so we can understand *this specific domain*.

This distinction is profound.

## The Difference

### Google's Approach: Breadth-First

```
1. Crawl everything
2. Index everything
3. Let users query
4. Rank results by relevance
```

**Result:** Billions of pages, most of which you'll never look at.

### Our Approach: Depth-First

```
1. Define the task (understand cancer immunology researchers)
2. Identify relevant sources (ORCID, NIH Reporter, PubMed)
3. Download targeted data (only cancer immunology profiles)
4. Extract structured information
5. Build knowledge graph
```

**Result:** Thousands of pages, all of which are relevant.

## What "Relevant to Our Task" Means

### The Task Defines the Scope

**Task:** Build a knowledge base of cancer immunology researchers.

**Relevant sources:**
- ✅ ORCID profiles (who they are)
- ✅ NIH Reporter (grants they've received)
- ✅ PubMed (papers they've published)
- ✅ Semantic Scholar (citations, collaborations)
- ✅ Lab websites (team, research focus)
- ✅ Institution pages (affiliations, departments)

**Irrelevant sources:**
- ❌ General news sites
- ❌ Social media profiles (unless directly linked)
- ❌ Commercial databases behind paywalls
- ❌ Unrelated scientific domains
- ❌ Personal blogs (unless they're researchers' official sites)

### The Filter Is the Intelligence

The art is in knowing **what to download** and **what to skip**.

Too broad: You waste storage and processing on irrelevant data.
Too narrow: You miss important connections and context.

The right scope: **Enough to answer your questions, not so much that you drown in noise.**

## Examples of Targeted Intelligence

### Example 1: "Who are the leading mRNA vaccine researchers?"

**Naive approach (Google-style):**
- Crawl all of PubMed (35M articles)
- Crawl all of ORCID (12M profiles)
- Search for "mRNA vaccine" in everything
- Get 100,000 matches, most irrelevant

**Targeted approach (our style):**

**Step 1: Seed list**
```sql
-- Start with NIH grants mentioning mRNA vaccines
SELECT DISTINCT pi_orcid
FROM nih_grants
WHERE abstract LIKE '%mRNA vaccine%'
  OR abstract LIKE '%messenger RNA vaccine%'
  AND fiscal_year >= 2020;
```
Result: 234 researchers.

**Step 2: Spider profiles**
```bash
fscrm spider batch --source vault/queries/mrna-vaccine-pis.json --depth 2
```

**Step 3: Follow publications**
- Download their PubMed papers
- Filter by keyword relevance
- Extract co-authors
- Add co-authors to spider queue (depth 2)

**Result:**
- 234 primary researchers
- 1,823 co-authors (discovered via publications)
- 5,420 publications (all relevant to mRNA vaccines)
- 892 grants (directly funding this research)

**Storage:** ~15GB of archives (vs. 500TB for all of PubMed).

**Relevance:** 100% (every profile relates to mRNA vaccines).

### Example 2: "Map the collaboration network of CRISPR researchers at Stanford"

**Naive approach:**
- Download all Stanford faculty pages
- Download all their publications
- Download all CRISPR papers
- Try to match them up

**Targeted approach:**

**Step 1: Bulk filter**
```sql
-- Find Stanford researchers with CRISPR grants
SELECT s.orcid, s.name, COUNT(g.id) as grant_count
FROM scholars s
JOIN grants g ON s.orcid = g.pi_orcid
WHERE s.affiliation LIKE '%Stanford%'
  AND (g.abstract LIKE '%CRISPR%' OR g.title LIKE '%CRISPR%')
GROUP BY s.orcid, s.name
HAVING grant_count >= 1;
```
Result: 23 researchers.

**Step 2: Spider networks**
```bash
fscrm spider batch \
  --source vault/queries/stanford-crispr.json \
  --depth 3 \
  --follow-coauthors \
  --filter-publications "CRISPR"
```

**Step 3: Build collaboration graph**
```typescript
// Extract co-authorship from publications
for (const scholar of stanfordCrisprScholars) {
  const pubs = await getPubsForScholar(scholar.orcid)
  for (const pub of pubs) {
    for (const coauthor of pub.authors) {
      await db.insertCollaboration({
        from: scholar.orcid,
        to: coauthor.orcid,
        publication: pub.id,
        year: pub.year
      })
    }
  }
}
```

**Result:**
- 23 Stanford CRISPR researchers (primary targets)
- 347 collaborators (discovered via publications)
- 1,203 CRISPR-related publications
- 89 institutions connected to Stanford via co-authorship

**Storage:** ~8GB of archives.

**Insight:** Stanford has strong CRISPR collaboration with MIT, Harvard, UCSF, and surprisingly, Broad Institute (43 joint publications).

### Example 3: "Track NIH funding trends in rare disease research"

**Naive approach:**
- Download all NIH grants (500,000+)
- Search for "rare disease" in all abstracts
- Process everything

**Targeted approach:**

**Step 1: Bulk download NIH data**
```bash
fscrm bulk download nih-reporter --years 2020-2024
```
Result: 2.3M grants (5 years).

**Step 2: Filter for rare diseases**
```sql
SELECT *
FROM nih_grants
WHERE nih_spending_cats LIKE '%rare disease%'
  OR abstract LIKE '%rare disease%'
  OR abstract LIKE '%orphan disease%'
  OR title LIKE '%rare disease%';
```
Result: 12,847 grants (0.5% of total).

**Step 3: Spider only these PIs**
```bash
fscrm spider batch --source vault/queries/rare-disease-pis.json
```

**Result:**
- 3,421 unique PIs working on rare diseases
- Rich profiles for targeted researchers
- Publications focused on rare diseases
- Collaboration networks in this specific domain

**Storage:** ~25GB (bulk CSVs) + ~12GB (spider archives) = 37GB total.

**Efficiency:** Processed 0.5% of NIH grants in detail, skipped the other 99.5%.

## The Targeting Strategy

### 1. Start with Structured Data (Bulk)

Use bulk datasets to **identify targets**:
- NIH grants → Which PIs to spider
- ORCID dump → Which profiles to enrich
- PubMed baseline → Which papers to download in full

**Advantages:**
- Fast filtering (SQL queries)
- Complete coverage (official datasets)
- Easy to update (quarterly dumps)

### 2. Enrich with Spider Data

Use spider to **add depth**:
- ORCID profiles → Bios, keywords, links
- Lab websites → Team, photos, news
- Grant pages → Full abstracts, updates
- Publication pages → Full text, citations

**Advantages:**
- Current data (real-time scraping)
- Rich context (HTML, images, formatting)
- Hidden links (not in structured data)

### 3. Iterate and Expand

Use discoveries to **guide next steps**:
- Found 20 co-authors? Spider them too.
- Found 5 key institutions? Download their faculty pages.
- Found 10 related grants? Follow those PIs.

**Advantages:**
- Dynamic scope (expands as you learn)
- Organic growth (follow the connections)
- Self-limiting (stops when no new relevant entities found)

## The Storage Advantage

### Google's Problem: Scale

**Google indexes:** ~400 billion web pages
**Storage required:** ~100+ petabytes (estimated)
**Challenge:** Keeping it all up to date

### Our Advantage: Selectivity

**We index:** ~100,000 relevant pages per domain
**Storage required:** ~500GB per domain
**Advantage:** Can run on a single machine

**Example domain breakdown:**

| Domain | Entities | Archives | Storage |
|--------|----------|----------|---------|
| Cancer immunology | 5,000 scholars | 50,000 versions | 150GB |
| CRISPR research | 3,000 scholars | 30,000 versions | 90GB |
| Rare diseases | 3,500 scholars | 35,000 versions | 105GB |
| mRNA vaccines | 2,500 scholars | 25,000 versions | 75GB |
| Gene therapy | 4,000 scholars | 40,000 versions | 120GB |
| **Total** | **18,000 scholars** | **180,000 versions** | **540GB** |

**This fits on a laptop.**

Compare to trying to store all of PubMed (35M articles) + ORCID (12M profiles) + NIH Reporter (2.3M grants) = multiple terabytes of mostly irrelevant data.

## The Processing Advantage

### Google's Challenge: Everything

- Process billions of pages
- Extract signals from noise
- Rank by relevance (PageRank, etc.)
- Serve results in milliseconds

**Requires:** Massive distributed infrastructure, thousands of servers.

### Our Advantage: Targeted

- Process thousands of pages
- Everything is already relevant (pre-filtered)
- No ranking needed (it's all signal)
- Build knowledge graph offline

**Requires:** Single server, modest compute.

**Example processing pipeline:**

```typescript
// Process all archives for a domain
async function processArchives(domain: Domain) {
  const archives = await getArchivesForDomain(domain)

  for (const archive of archives) {
    // Extract structured data
    const data = await extractors[archive.type].extract(archive.html)

    // Store in database
    await db.insertEntity(data)

    // Generate markdown
    await markdown.generate(data, archive)

    // Detect changes if previous version exists
    const prevVersion = await getPreviousVersion(archive.entity_id)
    if (prevVersion) {
      const diff = computeDiff(prevVersion.data, data)
      await db.insertChanges(diff)
    }
  }
}

// Runtime for 50,000 archives: ~2 hours on single machine
```

No need for distributed processing. No need for map-reduce. Just a simple loop.

## The Intelligence Advantage

### Google: Keyword Matching

```
User: "cancer immunology researchers stanford"
Google: Here are 2.3M pages with those keywords
User: *clicks through 50 pages*
User: *copies data manually*
```

### Us: Semantic Understanding

```
User: "cancer immunology researchers at Stanford"
System: Found 47 scholars matching:
  - Affiliation: Stanford University
  - Research area: Cancer immunology
  - Active grants: ≥1
System: Generated profiles for all 47
User: *opens Obsidian graph view*
User: *sees network of collaborations*
```

**The difference:** We already understand what you're looking for because we only downloaded relevant data and extracted structured information from it.

## The Task-Oriented Philosophy

The key insight: **We're not building a general-purpose search engine. We're building task-specific intelligence systems.**

### Task 1: Scholar Research
- **Scope:** Cancer immunology researchers
- **Sources:** ORCID, NIH Reporter, PubMed, Semantic Scholar
- **Storage:** ~150GB
- **Entities:** 5,000 scholars, 50,000 publications, 15,000 grants

### Task 2: Grant Intelligence
- **Scope:** NIH R01 grants in rare diseases
- **Sources:** NIH Reporter, ORCID (for PIs), PubMed (for papers)
- **Storage:** ~75GB
- **Entities:** 3,500 PIs, 12,000 grants, 80,000 publications

### Task 3: Publication Tracking
- **Scope:** CRISPR papers from 2020-2025
- **Sources:** PubMed, Semantic Scholar, arXiv (preprints)
- **Storage:** ~120GB
- **Entities:** 4,000 papers, 8,000 authors, 60,000 citations

**Each task is separate. Each has targeted scope. Each is manageable.**

## The Continuous Growth Model

Unlike Google (which must re-crawl the entire web), we grow **organically**:

### Year 1: Foundation
- Download initial seed list (bulk data)
- Spider top 1,000 profiles
- Build baseline knowledge graph
- **Storage:** 50GB

### Year 2: Expansion
- Weekly refresh of active entities
- Follow new links discovered
- Add 2,000 new profiles
- **Storage:** 150GB (+100GB)

### Year 3: Maturation
- Daily monitoring of high-priority entities
- Deep historical data (3 years of versions)
- Add 3,000 new profiles
- **Storage:** 300GB (+150GB)

### Year 5: Rich Archive
- Complete career trajectories
- Network evolution over time
- Predictive models possible
- **Storage:** 600GB (+300GB)

**Growth is linear, not exponential** (unlike trying to mirror the entire web).

## Comparison: Our Approach vs. Google

| Aspect | Google | Us |
|--------|--------|-----|
| **Scope** | Entire web (400B pages) | Targeted domains (100K pages) |
| **Download strategy** | Breadth-first (everything) | Depth-first (relevant) |
| **Filtering** | After download (PageRank) | Before download (SQL queries) |
| **Storage** | 100+ petabytes | 500GB per domain |
| **Processing** | Distributed (1000s of servers) | Single machine |
| **Refresh rate** | Monthly (for most pages) | Daily (for important entities) |
| **Result type** | Blue links | Structured knowledge |
| **User action** | Click and read | Navigate graph |
| **Insight** | "Here's where to look" | "Here's what we found" |

## Why This Matters: Focus Enables Depth

By targeting our downloads, we can afford to:

### 1. **Keep Everything**
- Every version of every page
- Complete archives with assets
- Full HTML for re-processing

### 2. **Process Deeply**
- Extract structured data
- Detect changes over time
- Build rich relationships
- Generate semantic markdown

### 3. **Update Frequently**
- Daily updates for important entities
- Weekly for normal priority
- Monthly for low priority

### 4. **Maintain Quality**
- Verify extractions against HTML
- Audit changes manually if needed
- Fix parser bugs and re-process
- Human review of edge cases

**None of this is possible at Google scale.**

But it's all possible at **task scale**.

## Conclusion: Smarter, Not Bigger

We're not trying to be Google.

We're trying to be **smarter than Google for specific tasks**.

Google knows a little about everything.

We know **everything about something**.

Google is a library with 400 billion books.

We're a curated collection of 100,000 important books in your field.

Google gives you **keywords**.

We give you **understanding**.

Google says: *"Here are 2.3M pages that might be relevant."*

We say: *"Here are 47 scholars who are definitely relevant, with full profiles, collaboration networks, funding history, and recent activity."*

This is the power of **targeted intelligence**.

Download what matters.

Understand it deeply.

Keep it forever.

That's not Google.

**That's something smarter.**

---

*"The whole web is noise. The right data is signal."*
