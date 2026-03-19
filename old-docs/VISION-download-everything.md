# VISION: Download Everything — Intelligence Augmentation Through Comprehensive Archival

> "Like Google, but smarter. We download everything, understand everything, extract everything."

## The Core Philosophy

We operate like Google's crawlers, but with a crucial difference: **we actually understand the content**. While Google indexes the web to answer questions, we download the web to augment your intelligence. We are building an **Intelligence Augmentation platform** where your computer does the clicking, the saving, the extracting, and the delivering—while you focus on the insights.

### The Simple Truth

**You shouldn't have to click through tabs. Your computer should.**

Every researcher, every analyst, every knowledge worker spends hours clicking through web pages, reading documentation, downloading PDFs, copying data into spreadsheets. This is backwards. The computer should do the mechanical work. You should do the thinking.

## The Download-Everything Paradigm

### 1. Archive First, Process Later

```
Source Web Data
    ↓
Download EVERYTHING with Pocketz
    ↓
Store Raw Archives on Disk
    ↓
Index Everything
    ↓
Extract Structured Data
    ↓
Generate Obsidian Markdown
    ↓
Deliver Insights to User
```

**The cardinal rule: Always start with source data.**

We never trust APIs alone. We never trust live endpoints alone. We download the HTML, the CSS, the JavaScript, the images—everything. Because:

1. **Websites change** — The data you saw yesterday might be gone tomorrow
2. **Websites disappear** — Companies go out of business, domains expire
3. **Websites lie** — Only by examining the raw HTML can we see what's really there
4. **APIs are incomplete** — They give you what they want to give you, not what's actually on the page

### 2. Pocketz: The Universal Archiver

**Pocketz** is our weapon of choice because it:
- Downloads complete web pages (HTML + assets)
- Preserves the page exactly as rendered
- Stores archives in a structured, indexable format
- Handles dynamic content (JavaScript-rendered pages)
- Captures metadata (timestamps, URLs, headers)
- Works reliably at scale

Every web page we touch gets Pocketz'd to disk:

```bash
/vault/_archives/
  sources.doi.bio/
    2025-10-30/
      scholar-profile-12345.html
      scholar-profile-12345.json      # Metadata
      scholar-profile-12345_files/    # Assets
  orcid.org/
    2025-10-30/
      0000-0001-2345-6789.html
      0000-0001-2345-6789.json
      0000-0001-2345-6789_files/
  nih.gov/
    reporter/
      2025-10-30/
        project-98765.html
        project-98765.json
        project-98765_files/
```

**Why this structure?**
- Organized by source domain (we know provenance)
- Timestamped by download date (we know when we got it)
- Preserved with all assets (we can re-render it anytime)
- Metadata in JSON (we can query it efficiently)

### 3. Index Everything

Raw archives are useless without an index. We build multiple indexes:

**SQLite Full-Text Search:**
```sql
CREATE VIRTUAL TABLE archives_fts USING fts5(
  url,
  domain,
  title,
  content,
  html,
  download_date
);
```

**Entity Extraction Index:**
```sql
CREATE TABLE extracted_entities (
  archive_id TEXT,
  entity_type TEXT,  -- person, org, grant, publication
  entity_id TEXT,
  confidence REAL,
  extracted_at TIMESTAMP
);
```

**Link Graph:**
```sql
CREATE TABLE archive_links (
  from_archive_id TEXT,
  to_url TEXT,
  link_text TEXT,
  link_type TEXT  -- external, internal, citation
);
```

Now we can answer questions like:
- "Show me all NIH grants downloaded last week"
- "Which ORCID profiles link to this paper?"
- "What's the full-text of the page where we found this email?"

### 4. Extract Everything

Once we have the raw data, we extract structured information using specialized parsers:

**ORCID Profile Extractor:**
```typescript
class OrcidExtractor {
  extract(html: string): {
    orcid: string
    name: string
    affiliations: Affiliation[]
    publications: Publication[]
    grants: Grant[]
    emails: string[]
    websites: string[]
    keywords: string[]
  }
}
```

**NIH Reporter Extractor:**
```typescript
class NIHReporterExtractor {
  extract(html: string): {
    projectNumber: string
    title: string
    piName: string
    piOrcid?: string
    organization: string
    funding: FundingDetails
    abstract: string
    publications: Publication[]
    terms: string[]
  }
}
```

**Semantic Scholar Extractor:**
```typescript
class SemanticScholarExtractor {
  extract(html: string): {
    paperId: string
    title: string
    authors: Author[]
    abstract: string
    citations: Citation[]
    references: Reference[]
    tldr?: string
    venue: string
    year: number
  }
}
```

Each extractor:
- Reads from the archived HTML (not live web)
- Produces structured JSON
- Links back to the source archive
- Records extraction timestamp and version

### 5. Generate Obsidian Markdown

The final step: transform structured data into **beautiful, navigable Obsidian documents**.

```markdown
---
id: orcid_0000-0001-2345-6789
type: scholar
name: Dr. Jane Smith
orcid: 0000-0001-2345-6789
archive_source: vault/_archives/orcid.org/2025-10-30/0000-0001-2345-6789.html
extracted_at: 2025-10-30T15:23:45Z
---

# Dr. Jane Smith

**ORCID:** [0000-0001-2345-6789](https://orcid.org/0000-0001-2345-6789)

## Affiliations
- [[organizations/stanford-university]] — Professor of Biology (2020–present)
- [[organizations/ucsf]] — Postdoc (2015–2020)

## Publications
- [[publications/nature-2024-cancer-immunology]]
- [[publications/science-2023-crispr-therapy]]
- [[publications/cell-2022-gene-editing]]

## Grants
- [[grants/nih-r01-ca234567]] — $2.5M from NCI (2023–2028)
- [[grants/nih-r21-gm123456]] — $450K from NIGMS (2021–2024)

## Contact
- Email: jsmith@stanford.edu
- Website: https://smithlab.stanford.edu
- Twitter: [@janesmith_lab](https://twitter.com/janesmith_lab)

---

**Source Archive:** [View Original Page]([[_archives/orcid.org/2025-10-30/0000-0001-2345-6789.html]])
```

Now the user can:
- Navigate with Obsidian's graph view
- Click through to related entities
- See the source archive link (for verification)
- Search across all scholars with Dataview
- Build custom dashboards

## Why This Is Smarter Than Google

### Google's Approach
1. Crawl the web
2. Index keywords
3. Rank pages by relevance
4. Show blue links
5. User clicks, reads, extracts manually

### Our Approach
1. Download complete pages (Pocketz)
2. Index keywords AND extract entities
3. Generate structured knowledge graph
4. Show Obsidian documents with typed links
5. User navigates graph, insights pre-extracted

### The Key Difference

**Google tells you WHERE the information is.
We tell you WHAT the information says.**

Google is a librarian pointing at shelves.
We're a research assistant who read all the books and wrote you a summary.

## Use Cases: Intelligence Augmentation in Action

### Use Case 1: Scholar Research

**Old Way (Manual):**
1. Google "Jane Smith Stanford cancer"
2. Click ORCID profile
3. Copy ORCID to spreadsheet
4. Click publications
5. Copy titles to spreadsheet
6. Open NIH Reporter
7. Search for Jane Smith
8. Copy grant numbers
9. Repeat for 100 scholars
10. Hours of clicking, copying, pasting

**New Way (Automated):**
1. `fscrm download scholar orcid:0000-0001-2345-6789`
2. System downloads ORCID profile with Pocketz
3. System extracts structured data
4. System follows links to NIH Reporter
5. System downloads grant pages
6. System generates `[[scholars/jane-smith.md]]`
7. Done in seconds

### Use Case 2: Grant Intelligence

**Old Way:**
1. Visit NIH Reporter weekly
2. Search for keywords
3. Read through results
4. Open each grant page
5. Copy relevant data
6. Miss updates between checks

**New Way:**
1. Configure download rules: "All NCI R01 grants with 'immunology' keyword"
2. System downloads daily
3. System extracts data
4. System generates `[[grants/nih-r01-ca234567.md]]`
5. System detects changes (diffs against last week's archive)
6. System notifies you: "3 new immunology grants awarded"

### Use Case 3: Publication Tracking

**Old Way:**
1. Check Semantic Scholar for author updates
2. Check PubMed for citations
3. Check Google Scholar for preprints
4. Manually track which papers you've read
5. Miss new papers between checks

**New Way:**
1. System monitors `[[scholars/jane-smith.md]]` publication list
2. System downloads new papers automatically
3. System extracts abstracts, authors, citations
4. System generates `[[publications/nature-2024-cancer-immunology.md]]`
5. System creates backlinks from co-authors
6. You see: "Jane Smith published in Nature. 3 co-authors in your network."

## Architecture: How It All Works

### The Download Pipeline

```typescript
class DownloadPipeline {
  async downloadEntity(url: string, entityType: EntityType) {
    // 1. Download with Pocketz
    const archive = await pocketz.download(url, {
      output: `/vault/_archives/${domain}/${today}/`,
      saveAssets: true,
      metadata: true
    })

    // 2. Index the archive
    await db.insertArchive({
      id: archive.id,
      url: url,
      domain: domain,
      html: archive.html,
      downloadDate: new Date(),
      entityType: entityType
    })

    // 3. Extract structured data
    const extractor = getExtractor(entityType)
    const data = await extractor.extract(archive.html)

    // 4. Store extracted data
    await db.insertEntity(data)

    // 5. Generate markdown
    const markdown = await markdownGenerator.generate(data, archive)

    // 6. Write to vault
    await fs.writeFile(`/vault/${entityType}s/${data.slug}.md`, markdown)

    // 7. Commit to git
    await git.commit(`Download ${entityType}: ${data.name}`)

    // 8. Follow links (recursive download)
    if (data.linkedEntities.length > 0) {
      await this.downloadLinkedEntities(data.linkedEntities)
    }
  }
}
```

### The Extract Pipeline

```typescript
class ExtractPipeline {
  async reprocessArchive(archiveId: string) {
    // 1. Load archive from disk
    const archive = await loadArchive(archiveId)

    // 2. Detect entity type
    const entityType = detectEntityType(archive.url, archive.html)

    // 3. Get latest extractor (might be updated)
    const extractor = getExtractor(entityType, version: 'latest')

    // 4. Re-extract data
    const data = await extractor.extract(archive.html)

    // 5. Diff against previous extraction
    const previousData = await db.getEntity(data.id)
    const diff = diffEntities(previousData, data)

    // 6. Update if changed
    if (diff.changed) {
      await db.updateEntity(data)
      await regenerateMarkdown(data, archive)
      await git.commit(`Update ${entityType}: ${diff.changes}`)
    }
  }
}
```

### The Index Pipeline

```typescript
class IndexPipeline {
  async indexArchive(archiveId: string) {
    const archive = await loadArchive(archiveId)

    // 1. Full-text index
    await db.insertIntoFTS({
      archiveId: archive.id,
      content: extractTextContent(archive.html),
      title: extractTitle(archive.html),
      url: archive.url
    })

    // 2. Extract links
    const links = extractLinks(archive.html)
    await db.insertLinks(links.map(link => ({
      fromArchive: archive.id,
      toUrl: link.href,
      linkText: link.text,
      linkType: classifyLink(link)
    })))

    // 3. Extract structured data (JSON-LD, microdata)
    const structuredData = extractStructuredData(archive.html)
    await db.insertStructuredData(structuredData)

    // 4. Extract entities (NER)
    const entities = await entityExtractor.extract(archive.html)
    await db.insertExtractedEntities(entities)
  }
}
```

## The Pocketz Advantage

Why Pocketz specifically?

### 1. Complete Archival

Pocketz doesn't just save HTML—it saves the **entire rendering context**:
- HTML source
- CSS stylesheets
- JavaScript files
- Images and media
- Fonts
- Metadata (headers, redirects, timestamps)

This means we can:
- Re-render the page exactly as it appeared
- Extract data that was JavaScript-generated
- Verify our extractions against the original
- Detect when websites change their structure

### 2. Deterministic Storage

Pocketz uses a predictable directory structure:
```
archive-name.html           # Main HTML
archive-name.json           # Metadata
archive-name_files/         # Assets
  css/
  js/
  images/
  fonts/
```

This makes:
- Indexing straightforward
- Asset linking reliable
- Programmatic access easy
- Git storage efficient (large binaries in `_files/`)

### 3. Offline-First

Once downloaded with Pocketz, we never need the internet again:
- Extractors read from disk
- Re-processing doesn't require re-downloading
- Can develop extractors on airplane
- Can audit data provenance offline

### 4. Version Control Friendly

Pocketz archives work beautifully with Git:
- HTML is text (diffable)
- JSON metadata is text (diffable)
- Assets in separate directory (git-ignore if too large)
- Can track changes to source websites over time

## The Science We Do

With comprehensive archives, we can do **real data science**:

### 1. Temporal Analysis

```sql
-- How has this scholar's publication rate changed over time?
SELECT
  strftime('%Y', download_date) as year,
  COUNT(*) as publications_discovered
FROM archives
WHERE entity_type = 'scholar'
  AND entity_id = 'orcid:0000-0001-2345-6789'
GROUP BY year
```

### 2. Provenance Tracking

```sql
-- Where did we learn about this email address?
SELECT
  url,
  download_date,
  html
FROM archives
WHERE html LIKE '%jsmith@stanford.edu%'
ORDER BY download_date
```

### 3. Change Detection

```typescript
// What changed on this profile between last month and today?
const oldArchive = await getArchive({
  url: 'https://orcid.org/0000-0001-2345-6789',
  date: '2025-09-30'
})

const newArchive = await getArchive({
  url: 'https://orcid.org/0000-0001-2345-6789',
  date: '2025-10-30'
})

const diff = diffHTML(oldArchive.html, newArchive.html)
console.log('Changes detected:', diff)
```

### 4. Link Analysis

```sql
-- Which organizations are most connected in our network?
SELECT
  to_url,
  COUNT(*) as inbound_links
FROM archive_links
WHERE to_url LIKE '%organization%'
GROUP BY to_url
ORDER BY inbound_links DESC
LIMIT 20
```

### 5. Entity Co-occurrence

```sql
-- Which scholars frequently co-publish?
SELECT
  a.entity_id as scholar_a,
  b.entity_id as scholar_b,
  COUNT(*) as copublications
FROM extracted_entities a
JOIN extracted_entities b
  ON a.archive_id = b.archive_id
WHERE a.entity_type = 'scholar'
  AND b.entity_type = 'scholar'
  AND a.entity_id < b.entity_id
GROUP BY scholar_a, scholar_b
HAVING copublications > 5
```

## The Obsidian Advantage

Why generate Obsidian markdown instead of keeping everything in SQLite?

### 1. Human-Readable Knowledge Base

Obsidian gives us:
- **Graph view** — Visualize connections between scholars, grants, organizations
- **Backlinks** — See all mentions of an entity across all documents
- **Search** — Full-text search with preview
- **Tags** — Organize by domain, project, importance
- **Daily notes** — Track what we learned each day

### 2. Git-Friendly

Markdown in Git means:
- Every change is tracked
- Can review diffs: "What changed about Jane Smith's profile?"
- Can revert mistakes
- Can collaborate (merge conflicts are readable)

### 3. Composable Queries

With Dataview plugin:

```dataview
TABLE
  affiliation,
  length(publications) as pub_count,
  sum(grants.funding) as total_funding
FROM "scholars"
WHERE contains(keywords, "immunology")
SORT total_funding DESC
```

### 4. Custom Views

Can create custom dashboard notes:

```markdown
# My Immunology Network

## Top Scholars
![[dataview-top-scholars]]

## Recent Publications
![[dataview-recent-pubs]]

## Active Grants
![[dataview-active-grants]]

## Organizations
![[dataview-orgs]]
```

## The Intelligence Augmentation Vision

This isn't just a data pipeline. It's **cognitive infrastructure**.

### Before: Manual Research

```
Your Brain → Your Hands → Browser → Website → Your Eyes → Your Brain
```

**Bottleneck:** Your hands and eyes. You can only click so fast, read so fast.

### After: Augmented Intelligence

```
Your Brain → System → Internet → Archives → Extractors → Markdown → Your Brain
```

**Bottleneck:** None. System works 24/7. You review insights when ready.

### The Augmentation Loop

1. **You ask:** "Find all cancer immunology researchers at Stanford"
2. **System downloads:** 50 ORCID profiles, 200 publications, 30 grants
3. **System extracts:** Names, emails, affiliations, grant amounts, publication titles
4. **System generates:** `[[scholars/*.md]]`, `[[publications/*.md]]`, `[[grants/*.md]]`
5. **System delivers:** "Found 50 scholars. Top 10 by citation count: [[scholars/jane-smith.md]]..."
6. **You review:** Open graph view, see connections, identify collaborators
7. **You ask:** "Download all publications from these 10 scholars"
8. **System repeats:** Loop continues, knowledge compounds

### The Compound Effect

Each download adds to your knowledge base:
- More entities
- More connections
- More insights
- Better queries

After a year:
- 10,000 archived pages
- 5,000 scholar profiles
- 20,000 publications
- 15,000 grants
- 500 organizations

You now have a **private Google** for your domain.

But unlike Google:
- It's YOUR data (archived locally)
- It's STRUCTURED (not just blue links)
- It's CONNECTED (Obsidian graph)
- It's QUERYABLE (SQLite + Dataview)
- It's AUDITABLE (Git history)

## Implementation Roadmap

### Phase 1: Core Pipeline (Weeks 1-2)
- ✅ Set up Pocketz integration
- ✅ Design archive directory structure
- ✅ Build SQLite indexes
- ✅ Implement basic download command

### Phase 2: Extractors (Weeks 3-4)
- ⏳ ORCID profile extractor
- ⏳ NIH Reporter extractor
- ⏳ Semantic Scholar extractor
- ⏳ PubMed extractor

### Phase 3: Markdown Generation (Weeks 5-6)
- ⏳ Scholar markdown generator
- ⏳ Publication markdown generator
- ⏳ Grant markdown generator
- ⏳ Organization markdown generator

### Phase 4: Automation (Weeks 7-8)
- ⏳ Scheduled downloads (daily/weekly)
- ⏳ Change detection
- ⏳ Recursive link following
- ⏳ Priority queue

### Phase 5: Intelligence (Weeks 9-10)
- ⏳ Entity relationship inference
- ⏳ Co-occurrence analysis
- ⏳ Temporal trend detection
- ⏳ Anomaly detection

### Phase 6: Polish (Weeks 11-12)
- ⏳ Web UI for browsing archives
- ⏳ Custom Obsidian theme
- ⏳ Advanced Dataview queries
- ⏳ Export to reports

## Success Metrics

How do we know this is working?

### Quantitative
- **Download rate:** Archives per day
- **Extraction accuracy:** % of fields successfully extracted
- **Index coverage:** % of archives indexed
- **Markdown quality:** % of valid frontmatter
- **Git commits:** Changes per day

### Qualitative
- **User satisfaction:** "I never click tabs anymore"
- **Discovery rate:** "I found 10 new collaborators this week"
- **Time saved:** "Used to take 2 hours, now takes 2 minutes"
- **Insight quality:** "I can answer questions I couldn't before"

### The Ultimate Metric

**Can the user ask questions that were previously impossible to answer?**

- "Which scholars have grants from both NIH and NSF?"
- "Show me all publications from 2024 that cite my work"
- "Who at Stanford works on CRISPR and has raised >$1M?"
- "What's the network map of immunology researchers in California?"

If yes → **Intelligence successfully augmented** ✅

## Conclusion: The Post-Clicking Future

We're building a world where:
- **Computers do the clicking**
- **Computers do the downloading**
- **Computers do the extracting**
- **Computers do the organizing**
- **Humans do the thinking**

This is Intelligence Augmentation.

Like Google, we download everything.
Unlike Google, we understand everything.

Because we're not building a search engine.
We're building **a cognitive extension of your brain**.

Welcome to the future.
Welcome to FS-CRM.

---

*"The best way to predict the future is to archive it."*
