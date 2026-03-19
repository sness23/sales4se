# VISION: Bulk vs Spider — Two Modes of Intelligence Gathering

> "Sometimes you need a dump truck. Sometimes you need a magnifying glass."

## The Two Modes

There are two fundamentally different ways to gather intelligence about scientists:

### 1. **Bulk Ingestion** (The Dump Truck)

Download entire datasets wholesale:
- NIH publishes a CSV of all funded grants
- ORCID provides a data dump of all profiles
- PubMed offers bulk XML downloads
- Semantic Scholar has a full corpus download

**Characteristics:**
- **Large volume** — Millions of records
- **Complete snapshots** — Get everything at once
- **Structured data** — Usually clean CSV/JSON/XML
- **Offline processing** — No web scraping needed
- **Periodic updates** — Monthly or quarterly refreshes

**Example:**
```bash
# Download NIH RePORTER full dataset
curl -O https://exporter.nih.gov/CSVs/final/RePORTER_PRJ_C_FY2024.csv

# 500,000 rows, 80 columns, 2GB file
# Contains: project numbers, PIs, organizations, funding amounts, abstracts
```

### 2. **Spider Ingestion** (The Magnifying Glass)

Follow links one by one, building a web of connections:
- Start with a scientist's ORCID profile
- Follow links to their publications
- Follow co-author links to their profiles
- Follow grant numbers to NIH Reporter
- Follow institution links to department pages
- Follow lab website links

**Characteristics:**
- **Targeted volume** — Only what's relevant
- **Dynamic discovery** — Find new entities as you go
- **Messy data** — HTML parsing required
- **Real-time scraping** — Active web requests
- **Continuous updates** — Follow new links as they appear

**Example:**
```bash
# Start with one ORCID
fscrm spider start --orcid 0000-0001-2345-6789 --depth 3

# Spider discovers:
# - 67 publications
# - 15 co-authors (followed to their ORCIDs)
# - 3 grants (followed to NIH Reporter)
# - 2 institutions (followed to department pages)
# - 1 lab website (followed for team members)
```

## Why You Need Both

These aren't competing approaches. They're **complementary**.

### Bulk Gives You Breadth

With bulk data, you get:
- **Complete coverage** — Every grant NIH has funded
- **Consistent structure** — Same fields for everyone
- **Easy filtering** — SQL queries over millions of rows
- **Baseline knowledge** — The lay of the land

Example query after bulk ingestion:
```sql
-- Who are the top 10 funded cancer researchers?
SELECT pi_name, organization, SUM(total_cost) as lifetime_funding
FROM nih_grants
WHERE activity_code LIKE 'R01%'
  AND nih_spending_cats LIKE '%cancer%'
GROUP BY pi_name, organization
ORDER BY lifetime_funding DESC
LIMIT 10;
```

You now have a **target list** for spider ingestion.

### Spider Gives You Depth

With spider data, you get:
- **Rich context** — Not just names, but bios, photos, lab descriptions
- **Fresh data** — Real-time from source websites
- **Hidden connections** — Links bulk datasets don't include
- **Supporting evidence** — The full HTML for verification

Example spider session:
```typescript
// Bulk data told us Jane Smith has $15M in NIH funding
// Now spider her ORCID to learn more

const profile = await spider.follow('https://orcid.org/0000-0001-2345-6789')

// Discovered from ORCID:
// - Personal website: https://smithlab.stanford.edu
// - 8 keywords: CRISPR, gene therapy, rare diseases...
// - 67 publications (bulk data only had 45)
// - Twitter: @janesmith_lab
// - Links to 15 co-authors

// Follow to lab website
const labSite = await spider.follow(profile.website)

// Discovered from lab website:
// - 6 current lab members (not in any database)
// - 12 alumni (with current positions)
// - 3 open positions
// - Lab news (recent award, upcoming talks)
// - Collaborators (5 other labs linked)
```

Now you have **the full picture**.

## The Workflow

### Step 1: Bulk Download (Establish Baseline)

```bash
# Download all NIH grants for 2024
fscrm bulk download nih-reporter --year 2024

# Result: 50,000 grants in vault/bulk/nih-reporter/2024/
# Imported to SQLite: 50,000 rows in grants table

# Download ORCID public data dump (quarterly)
fscrm bulk download orcid --snapshot 2024-Q4

# Result: 12M profiles in vault/bulk/orcid/2024-Q4/
# Imported to SQLite: 12M rows in scholars table (basic fields only)
```

**Advantages:**
- ✅ Fast (pre-packaged datasets)
- ✅ Complete (official data dumps)
- ✅ Structured (easy to query)
- ✅ No rate limits (not scraping)

**Limitations:**
- ❌ Stale (quarterly updates)
- ❌ Incomplete (only official fields)
- ❌ No context (just structured data)
- ❌ No links (isolated records)

### Step 2: Identify Targets (Query Baseline)

```sql
-- Find all cancer immunology researchers at Stanford
SELECT s.orcid, s.name, s.affiliation, COUNT(g.id) as grant_count
FROM scholars s
JOIN grants g ON s.orcid = g.pi_orcid
WHERE s.affiliation LIKE '%Stanford%'
  AND g.nih_spending_cats LIKE '%cancer%'
  AND (g.abstract LIKE '%immunology%' OR g.abstract LIKE '%immunotherapy%')
GROUP BY s.orcid, s.name, s.affiliation
HAVING grant_count >= 2
ORDER BY grant_count DESC;
```

**Result:** 47 scholars matched.

These are your **spider targets**.

### Step 3: Spider Deep (Enrich Targets)

```bash
# Spider all 47 scholars
fscrm spider batch \
  --source vault/bulk/queries/stanford-cancer-immunology.json \
  --depth 2 \
  --follow-grants \
  --follow-coauthors

# For each scholar:
# 1. Download full ORCID profile HTML
# 2. Extract: bio, keywords, publications, affiliations, websites
# 3. Follow website link → download lab page
# 4. Follow grant numbers → download NIH project pages
# 5. Follow co-author ORCIDs → download their profiles (depth 2)
# 6. Save all HTML archives with Pocketz
# 7. Extract structured data to JSON
# 8. Generate rich Obsidian markdown
```

**Result after spidering:**

```
vault/
  _archives/
    orcid.org/
      0000-0001-2345-6789/
        2025-10-30T16-42-18Z.html
        2025-10-30T16-42-18Z.json
    nih.gov/
      reporter/
        R01CA234567/
          2025-10-30T17-15-22Z.html
          2025-10-30T17-15-22Z.json
    stanford.edu/
      smithlab/
        2025-10-30T17-22-45Z.html
        2025-10-30T17-22-45Z.json

  scholars/
    jane-smith.md          # Rich profile with bio, photos, keywords
    john-doe.md            # Co-author discovered during spider
    sarah-chen.md          # Another co-author

  grants/
    nih-r01-ca234567.md    # Full grant details, linked to scholar

  organizations/
    stanford-biology.md    # Department page, faculty list
```

Now you have:
- ✅ Current data (downloaded today)
- ✅ Rich context (bios, photos, lab descriptions)
- ✅ Hidden connections (co-authors, collaborators)
- ✅ Archival proof (full HTML saved)
- ✅ Navigable knowledge (Obsidian with links)

### Step 4: Continuous Refresh

**Bulk mode:** Re-download quarterly
```bash
# Every 3 months
fscrm bulk download nih-reporter --year 2025 --quarter Q1
```

**Spider mode:** Re-crawl weekly/monthly
```bash
# Every week for high-priority scholars
fscrm spider refresh \
  --priority high \
  --max-age 7days

# Every month for others
fscrm spider refresh \
  --priority normal \
  --max-age 30days
```

## Directory Organization

### Bulk Datasets

```
vault/bulk/
  nih-reporter/
    2024/
      RePORTER_PRJ_C_FY2024.csv
      RePORTER_PRJABS_C_FY2024.csv
      metadata.json
    2025/
      RePORTER_PRJ_C_FY2025_Q1.csv
      metadata.json

  orcid/
    2024-Q4/
      orcid_public_data_dump_2024_Q4.tar.gz
      extracted/
        0000-0001-2345-6789.json
        0000-0001-2345-6790.json
        ...
      metadata.json

  pubmed/
    2024-baseline/
      pubmed24n0001.xml.gz
      pubmed24n0002.xml.gz
      ...
      metadata.json

  semantic-scholar/
    2024-11-01/
      papers-2024-11-01.jsonl.gz
      authors-2024-11-01.jsonl.gz
      metadata.json
```

**Metadata example:**
```json
{
  "source": "nih-reporter",
  "download_date": "2025-10-30T10:00:00Z",
  "fiscal_year": 2024,
  "record_count": 523456,
  "file_size_bytes": 2147483648,
  "url": "https://exporter.nih.gov/CSVs/final/RePORTER_PRJ_C_FY2024.csv",
  "checksum_md5": "abc123...",
  "imported_to_db": true,
  "imported_at": "2025-10-30T11:23:45Z"
}
```

### Spider Archives

```
vault/_archives/
  orcid.org/
    0000-0001-2345-6789/
      2025-01-15T10-23-45Z.html
      2025-01-15T10-23-45Z.json
      2025-10-30T16-42-18Z.html
      2025-10-30T16-42-18Z.json

  nih.gov/
    reporter/
      R01CA234567/
        2025-03-10T14-52-33Z.html
        2025-03-10T14-52-33Z.json
        2025-10-30T17-15-22Z.html
        2025-10-30T17-15-22Z.json

  stanford.edu/
    bio/
      smithlab/
        2025-10-30T17-22-45Z.html
        2025-10-30T17-22-45Z.json
        2025-10-30T17-22-45Z_files/
          images/
            team-photo.jpg
            jane-headshot.jpg
          css/
            styles.css
          js/
            main.js
```

**Note:** Spider archives are **versioned** (see `VISION-different-versions.md`), while bulk datasets are **snapshotted** by quarter/year.

## Bulk Processing Pipeline

### 1. Download

```typescript
class BulkDownloader {
  async download(source: BulkSource, options: DownloadOptions) {
    const metadata = {
      source: source.name,
      downloadDate: new Date(),
      url: source.url,
      ...options
    }

    // Download file
    const filePath = await fetchLargeFile(source.url, {
      destination: `vault/bulk/${source.name}/${options.snapshot}/`,
      progressCallback: (bytes) => console.log(`Downloaded ${bytes} bytes`)
    })

    // Verify checksum
    const checksum = await computeMD5(filePath)
    if (source.expectedChecksum && checksum !== source.expectedChecksum) {
      throw new Error('Checksum mismatch')
    }

    // Save metadata
    await fs.writeJSON(
      `vault/bulk/${source.name}/${options.snapshot}/metadata.json`,
      metadata
    )

    return { filePath, metadata }
  }
}
```

### 2. Import to SQLite

```typescript
class BulkImporter {
  async import(source: BulkSource, filePath: string) {
    const parser = this.getParser(source.format)  // CSV, JSON, XML

    // Stream large files (don't load entire file in memory)
    const stream = fs.createReadStream(filePath)
    const parser = csv({ headers: true })

    let batch = []
    const BATCH_SIZE = 1000

    for await (const row of stream.pipe(parser)) {
      const normalized = this.normalizeRow(row, source.schema)
      batch.push(normalized)

      if (batch.length >= BATCH_SIZE) {
        await db.insertBatch(source.tableName, batch)
        batch = []
        console.log(`Imported ${stream.bytesRead} bytes`)
      }
    }

    // Import final batch
    if (batch.length > 0) {
      await db.insertBatch(source.tableName, batch)
    }

    // Update metadata
    await db.run(`
      UPDATE bulk_imports
      SET imported = true, imported_at = ?
      WHERE source = ? AND snapshot = ?
    `, [new Date(), source.name, options.snapshot])
  }
}
```

### 3. Index

```typescript
class BulkIndexer {
  async index(source: BulkSource) {
    // Full-text search index
    await db.run(`
      INSERT INTO bulk_fts(source, snapshot, rowid, content)
      SELECT
        '${source.name}',
        '${source.snapshot}',
        rowid,
        ${source.searchableFields.join(' || " " || ')}
      FROM ${source.tableName}
    `)

    // Entity extraction (if applicable)
    if (source.entityType) {
      await db.run(`
        INSERT INTO entities(type, external_id, name, data_source, imported_at)
        SELECT
          '${source.entityType}',
          ${source.idField},
          ${source.nameField},
          '${source.name}',
          CURRENT_TIMESTAMP
        FROM ${source.tableName}
      `)
    }

    console.log(`Indexed ${source.name}`)
  }
}
```

## Spider Processing Pipeline

### 1. Discover

```typescript
class Spider {
  async crawl(startUrl: string, options: SpiderOptions) {
    const queue = new PriorityQueue()
    const visited = new Set()

    queue.enqueue({ url: startUrl, depth: 0, priority: 10 })

    while (!queue.isEmpty()) {
      const { url, depth, priority } = queue.dequeue()

      if (visited.has(url) || depth > options.maxDepth) {
        continue
      }

      // Download with Pocketz
      const archive = await this.download(url)
      visited.add(url)

      // Extract links
      const links = await this.extractLinks(archive.html, options.linkFilter)

      // Enqueue discovered links
      for (const link of links) {
        const linkPriority = this.calculatePriority(link, options)
        queue.enqueue({
          url: link.href,
          depth: depth + 1,
          priority: linkPriority
        })
      }

      // Respect rate limits
      await sleep(options.delayMs)
    }
  }
}
```

### 2. Extract

```typescript
class SpiderExtractor {
  async extract(archive: Archive) {
    const entityType = this.detectEntityType(archive.url)
    const extractor = this.getExtractor(entityType)

    const data = await extractor.extract(archive.html)

    // Save extracted JSON
    await fs.writeJSON(archive.jsonPath, {
      entity_type: entityType,
      extracted_at: new Date(),
      extractor_version: extractor.version,
      source_url: archive.url,
      data: data
    })

    return data
  }
}
```

### 3. Link

```typescript
class SpiderLinker {
  async linkEntities(extractedData: ExtractedData) {
    // Find or create entity
    const entity = await db.upsertEntity({
      type: extractedData.entity_type,
      external_id: extractedData.data.id,
      name: extractedData.data.name,
      data_source: 'spider'
    })

    // Link to related entities
    for (const relatedId of extractedData.data.related_ids) {
      await db.insertLink({
        from_entity_id: entity.id,
        to_entity_external_id: relatedId,
        link_type: extractedData.data.relation_type,
        discovered_at: new Date(),
        source_url: extractedData.source_url
      })
    }
  }
}
```

## Combining Bulk and Spider

The real power comes from using both together:

### Example Workflow: "Find Emerging Cancer Researchers"

**Step 1: Bulk query for recent grants**
```sql
SELECT DISTINCT pi_orcid, pi_name, organization
FROM nih_grants
WHERE activity_code = 'K99'  -- Career development award
  AND nih_spending_cats LIKE '%cancer%'
  AND fiscal_year = 2024
  AND pi_orcid IS NOT NULL;
```

**Result:** 87 early-career researchers.

**Step 2: Spider their profiles**
```bash
fscrm spider batch --source vault/bulk/queries/k99-cancer-2024.json --depth 2
```

**Discovered:**
- Full ORCID profiles (bios, photos, keywords)
- Lab websites (45 have personal labs)
- Postdoc origins (where they did their PhDs)
- Current publications (many not in bulk data yet)
- Twitter accounts (42 active on social media)

**Step 3: Analyze networks**
```sql
-- Who are the most common PhD advisors?
SELECT advisor_orcid, advisor_name, COUNT(*) as mentee_count
FROM scholars s
JOIN relationships r ON s.id = r.from_scholar_id
WHERE r.type = 'phd_advisor'
  AND s.id IN (SELECT id FROM k99_recipients_2024)
GROUP BY advisor_orcid, advisor_name
ORDER BY mentee_count DESC;
```

**Step 4: Spider the advisors**
```bash
fscrm spider batch --source vault/bulk/queries/top-advisors.json --depth 1
```

**Insight:** The top 10 PhD advisors have trained 35% of the 2024 K99 cancer researchers. These are the "talent factories" to watch.

**This analysis required both:**
- **Bulk data** to identify K99 recipients
- **Spider data** to discover PhD advisors (not in bulk data)
- **Bulk data** to count grants per advisor
- **Spider data** to get advisor profiles and current positions

## When to Use Which

### Use Bulk When:

✅ You need **complete coverage** of a domain
✅ The data is **officially published** as a dataset
✅ You're doing **statistical analysis** over large N
✅ You want **consistent structure** across records
✅ You're **establishing a baseline** before deeper investigation

**Examples:**
- "How many NIH R01 grants were awarded in 2024?"
- "What's the average funding for cancer research?"
- "Which institutions received the most grants?"

### Use Spider When:

✅ You need **rich context** beyond structured fields
✅ You're **following connections** between entities
✅ You want **current data** (not quarterly snapshots)
✅ You need **supporting evidence** (full HTML)
✅ You're doing **targeted investigation** of specific individuals/projects

**Examples:**
- "What does Jane Smith's lab actually work on?"
- "Who are her closest collaborators?"
- "What does her personal website say about her research philosophy?"

### Use Both When:

✅ You're doing **serious research** that requires both breadth and depth
✅ You want to **discover patterns in bulk data**, then **investigate specific cases**
✅ You need to **verify bulk data** against original sources
✅ You're building **long-term knowledge infrastructure**

**This is the default mode for FS-CRM.**

## Conclusion: Complementary Intelligence

Bulk and spider aren't competing approaches.

They're **complementary modes** of the same intelligence gathering system.

**Bulk** gives you the map.
**Spider** gives you the territory.

**Bulk** tells you where to look.
**Spider** tells you what you'll find.

**Bulk** is the index.
**Spider** is the book.

Use bulk to **cast a wide net**.
Use spider to **examine the catch**.

Together, they give you **complete intelligence**:
- The breadth of official datasets
- The depth of primary sources
- The structure of databases
- The context of web pages
- The consistency of CSV files
- The richness of HTML

This is how you build **real intelligence infrastructure**.

Not just one or the other.

**Both.**

---

*"Sometimes you need a dump truck. Sometimes you need a magnifying glass. Usually, you need both."*
