# Building Cognitive Infrastructure: Why Your Computer Should Click the Tabs

*How we're moving from "search and click" to "understand and deliver"*

---

I spend a lot of time thinking about wasted human potential.

Not in the grand, philosophical sense—though that's interesting too—but in the mundane, everyday sense. The kind where you watch a brilliant researcher spend three hours clicking through web pages, copying data into spreadsheets, and you think: *This is insane.*

Because here's the thing: **The computer should be doing that.**

## The Tab-Clicking Tax

Let me paint you a picture. You're researching cancer immunology researchers at Stanford. Here's what that looks like today:

1. Google "Jane Smith Stanford cancer"
2. Click her ORCID profile
3. Copy her ORCID ID to a spreadsheet
4. Scroll through her publications
5. Copy interesting paper titles
6. Open NIH Reporter in a new tab
7. Search for "Jane Smith"
8. Click through grant pages
9. Copy grant numbers and amounts
10. Realize you need to do this for 99 more researchers
11. Contemplate your life choices

This is what I call the **Tab-Clicking Tax**—the cognitive overhead of being a human router between web pages and your brain.

The absurd part? Your computer could do all of this. Not "in theory" or "someday with AGI." Right now. Today. With tools that already exist.

## The Download-Everything Paradigm

Here's a radical idea: **What if your computer downloaded everything, understood everything, and just told you what you needed to know?**

Not in a creepy, Big Brother way. In a "personal research assistant who never sleeps" way.

This is what we're building. It's not a CRM. It's not a search engine. It's **cognitive infrastructure**—the digital scaffolding that supports human thinking by handling all the mechanical work computers are actually good at.

### How It Works

The pipeline is deceptively simple:

```
1. Download complete web pages (with Pocketz)
2. Archive everything to disk (HTML + assets + metadata)
3. Index the content (SQLite full-text search)
4. Extract structured data (parsers for each source)
5. Generate Obsidian markdown (with typed links)
6. Deliver insights (you read the markdown, not 100 tabs)
```

Let's break down why each step matters.

## 1. Download Everything (Like Google, But For You)

Google downloads the entire web and indexes it. We do the same thing, but for public data sources you actually care about: ORCID profiles, NIH grants, Semantic Scholar papers, PubMed articles.

But here's the key difference: **We use Pocketz to archive complete web pages.**

Not just the HTML. Not just an API response. The *entire rendering context*:
- HTML source
- CSS stylesheets
- JavaScript files
- Images and media
- Fonts
- Metadata (headers, timestamps, redirects)

Why so thorough? Three reasons:

**Websites change.** That data you saw yesterday might be gone tomorrow. The Internet Archive is great, but it's not guaranteed to have crawled the exact page you need at the exact time you saw it.

**Websites disappear.** Companies fold. Domains expire. APIs get deprecated. If you're building long-term knowledge infrastructure, you can't rely on external services staying up.

**Websites lie (sort of).** Not maliciously, but APIs give you what they *want* to give you. The actual HTML often contains more data—hidden in `<meta>` tags, structured data markup, or dynamically rendered JavaScript. By archiving the full page, we can extract everything.

### The Archive Structure

We organize downloads like this:

```
vault/_archives/
  orcid.org/
    2025-10-30/
      0000-0001-2345-6789.html
      0000-0001-2345-6789.json        # Metadata
      0000-0001-2345-6789_files/      # Assets
  nih.gov/
    reporter/
      2025-10-30/
        project-98765.html
        project-98765.json
        project-98765_files/
```

Why this structure?

- **Organized by source domain** — We know provenance
- **Timestamped by download date** — We know *when* we got it (crucial for time-series analysis)
- **Preserved with all assets** — We can re-render it anytime
- **Metadata in JSON** — We can query it efficiently

This isn't just data hoarding. This is building a **time machine for the web**.

## 2. Index Everything (Make It Queryable)

Raw archives are useless without an index. We build several:

**SQLite Full-Text Search:**
```sql
CREATE VIRTUAL TABLE archives_fts USING fts5(
  url, domain, title, content, html, download_date
);
```

Now you can ask: *"Show me all ORCID profiles we downloaded last week that mention CRISPR."*

**Link Graph:**
```sql
CREATE TABLE archive_links (
  from_archive_id TEXT,
  to_url TEXT,
  link_text TEXT,
  link_type TEXT
);
```

Now you can ask: *"Which scholars link to this paper?"*

**Entity Extraction:**
```sql
CREATE TABLE extracted_entities (
  archive_id TEXT,
  entity_type TEXT,    -- person, org, grant, publication
  entity_id TEXT,
  confidence REAL
);
```

Now you can ask: *"What organizations appear most frequently in our archives?"*

This is where it gets interesting. We're not just storing web pages. We're building a **queryable knowledge graph** of the scientific ecosystem.

## 3. Extract Everything (Understand the Content)

Here's where we diverge from Google. Google indexes keywords. We extract **structured data**.

For each data source, we write a specialized extractor:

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

The extractor reads the archived HTML (not the live web—important!) and produces clean JSON.

Why is this powerful? Because now we can answer semantic queries:

- *"Which scholars at Stanford have raised more than $1M from NIH?"*
- *"Show me all publications from 2024 that cite my work."*
- *"Who are the most-connected cancer immunology researchers in California?"*

These aren't keyword searches. They're **knowledge graph queries**. And they only work because we took the time to extract structured data from messy HTML.

## 4. Generate Obsidian Markdown (Make It Human-Readable)

Structured data in a database is great for machines. But humans need something different. We need:

- **Narrative flow** — Not just fields, but paragraphs and sections
- **Visual navigation** — Graph views, backlinks, clickable connections
- **Contextual search** — Full-text with preview snippets
- **Version history** — Git diffs showing what changed

Enter **Obsidian markdown**:

```markdown
---
id: orcid_0000-0001-2345-6789
type: scholar
name: Dr. Jane Smith
orcid: 0000-0001-2345-6789
archive_source: vault/_archives/orcid.org/2025-10-30/...
---

# Dr. Jane Smith

**ORCID:** [0000-0001-2345-6789](https://orcid.org/...)

## Affiliations
- [[organizations/stanford-university]] — Professor (2020–present)
- [[organizations/ucsf]] — Postdoc (2015–2020)

## Publications
- [[publications/nature-2024-cancer-immunology]]
- [[publications/science-2023-crispr-therapy]]

## Grants
- [[grants/nih-r01-ca234567]] — $2.5M from NCI (2023–2028)

---
**Source:** [View Archive](vault/_archives/orcid.org/...)
```

Now you can:

- **Navigate visually** — Obsidian's graph view shows connections between scholars, grants, and organizations
- **Follow typed links** — Click `[[organizations/stanford-university]]` to see all affiliated scholars
- **Search contextually** — Full-text search with live preview
- **Track changes** — Git shows when Jane Smith added a new publication
- **Build dashboards** — Use Dataview plugin to create custom queries

This is the magic moment: **Structured data becomes navigable knowledge.**

## 5. Deliver Insights (Stop Clicking Tabs)

Here's what the workflow looks like now:

**Old way:**
1. You: Open browser
2. You: Search for scholar
3. You: Click ORCID
4. You: Click publications
5. You: Click NIH Reporter
6. You: Click grants
7. You: Copy data manually
8. You: Repeat 99 more times
9. You: Burn out

**New way:**
1. You: `fscrm download scholars --keyword "cancer immunology" --affiliation "Stanford"`
2. System: Downloads 100 ORCID profiles
3. System: Follows links to NIH Reporter
4. System: Downloads 300 grants
5. System: Extracts structured data
6. System: Generates markdown files
7. System: "Done. Found 100 scholars, 300 grants, 1,200 publications. Open `vault/scholars/` to browse."
8. You: Open Obsidian, see graph view, navigate visually
9. You: Ask follow-up questions, build dashboards, write papers

**Time:** 3 hours → 3 minutes.

**Cognitive load:** 100 tabs → 0 tabs.

**Insight quality:** Keyword matches → Semantic understanding.

This is **Intelligence Augmentation**.

## Why This Matters: The Compound Effect

Here's where it gets really interesting.

Each download adds to your knowledge base:
- More entities
- More connections
- More insights
- Better queries

After a month:
- 1,000 archived pages
- 500 scholar profiles
- 2,000 publications
- 1,500 grants

After a year:
- 10,000 archived pages
- 5,000 scholars
- 20,000 publications
- 15,000 grants
- 500 organizations

You now have a **private Google for your domain.**

But unlike Google:
- It's **YOUR data** (archived locally, not in someone else's cloud)
- It's **STRUCTURED** (not just blue links—actual knowledge graphs)
- It's **CONNECTED** (Obsidian graph view shows relationships)
- It's **QUERYABLE** (SQLite + Dataview for complex questions)
- It's **AUDITABLE** (Git history shows exactly when you learned what)
- It's **OFFLINE** (no internet required after initial download)

And here's the kicker: **It gets smarter over time.**

Because every download:
- Improves your link graph (more connections discovered)
- Refines your extractors (you fix edge cases)
- Enriches your knowledge base (new entities added)
- Enables new questions (queries that were impossible before)

This is the **compound effect of cognitive infrastructure**. It's not just a tool. It's a flywheel.

## The Philosophy: Computers Click, Humans Think

Let me tell you what this is really about.

We live in a world where **the wrong entities are doing the wrong work.**

Computers are good at:
- Repetitive tasks
- Clicking links
- Downloading pages
- Parsing HTML
- Running queries
- Detecting patterns

Humans are good at:
- Asking questions
- Making connections
- Seeing implications
- Generating hypotheses
- Writing papers
- Designing experiments

But today, humans do most of the computer work. We click. We download. We copy-paste. We organize. We update spreadsheets.

Meanwhile, computers sit idle, waiting for us to give them something to compute.

**This is backwards.**

The future—the *correct* future—is one where:
- **Computers do the clicking**
- **Computers do the downloading**
- **Computers do the extracting**
- **Computers do the organizing**
- **Humans do the thinking**

This isn't about replacing humans with AI. This is about **freeing humans to be more human.**

Let the computers handle the mechanical work. Let the humans handle the creative work.

This is what I mean by **Intelligence Augmentation**.

## Not AGI—Just Infrastructure

Here's the beautiful part: We don't need artificial general intelligence to make this work.

We don't need GPT-7 to read web pages. We need **Pocketz** to download them reliably.

We don't need advanced reasoning to extract structured data. We need **good parsers** that understand HTML patterns.

We don't need natural language understanding to organize knowledge. We need **Obsidian markdown** with typed links.

We don't need machine learning to detect changes. We need **Git** to track diffs.

All the pieces exist. We just need to **connect them correctly.**

This is the insight: **The bottleneck isn't AI. It's architecture.**

We don't need smarter algorithms. We need **better infrastructure**.

We don't need more data. We need **structured data**.

We don't need fancier tools. We need **composable tools**.

And once you have the infrastructure in place, the intelligence emerges naturally. Not artificial intelligence—**augmented intelligence**.

## The Vision: A Post-Clicking Future

Imagine a world where:

You wake up and check your daily note in Obsidian. Your system has been running overnight.

```markdown
# 2025-10-31 — Daily Update

## New Scholars Discovered
- [[scholars/john-doe]] — New professor at MIT, works on mRNA vaccines
- [[scholars/sarah-chen]] — Just published in Nature on CRISPR delivery

## Grant Updates
- [[grants/nih-r01-ca234567]] — Status changed to "Active"
- [[grants/nsf-dbi-7654321]] — New publication linked

## Publication Alerts
- 3 new papers cite your work [[publications/your-paper-2023]]
- [[scholars/jane-smith]] published in Science (co-author in your network)

## Network Changes
- New connection found: [[scholars/john-doe]] → [[scholars/jane-smith]]
  (they co-authored [[publications/nature-2025-vaccines]])
```

You didn't click anything. You didn't search anything. Your system just **did its job**—downloading, extracting, connecting, organizing.

Now you can focus on the **interesting questions**:

- *"Should I collaborate with John Doe on mRNA vaccines?"*
- *"Is Sarah Chen's CRISPR delivery method relevant to my work?"*
- *"Why did this grant status change? What can I learn from their timeline?"*

These are **human questions**. Questions that require judgment, creativity, and insight.

But you can't even *ask* these questions if you're spending three hours clicking through tabs.

## Building It: Open Source, Open Data

We're building this system—called **FS-CRM** (Filesystem CRM)—as an open-source project.

Why open source?

Because **cognitive infrastructure should be a public good.**

Just like roads and bridges enable physical commerce, cognitive infrastructure should enable intellectual commerce. And just like we don't want private companies owning all the roads, we shouldn't want them owning all the knowledge infrastructure.

Your research data should live on **your computer**, in **your filesystem**, tracked by **your Git repo**, readable by **your Obsidian vault**.

Not in Salesforce's cloud. Not in Google's index. Not in some startup's database that might not exist in five years.

**Your knowledge. Your infrastructure. Your control.**

And because it's all open source—and built on open formats (Markdown, SQLite, Git)—you can:
- Audit how it works
- Modify it for your needs
- Trust it won't disappear
- Share it with colleagues
- Build on it for new domains

## The Invitation

If you're a researcher who's tired of clicking tabs...

If you're a data scientist who's tired of writing scraping scripts...

If you're a knowledge worker who's tired of being a human router...

**Come build this with us.**

The code is on GitHub. The vision is in the docs. The community is just starting.

We're not building a product. We're building **infrastructure**.

Infrastructure that lets computers do what they're good at—clicking, downloading, parsing, organizing.

So humans can do what *we're* good at—thinking, connecting, creating, discovering.

Because in the end, that's what this is really about:

**Freeing human intelligence to do human things.**

Welcome to the future of cognitive infrastructure.

---

## Learn More

- **GitHub:** [FS-CRM Repository](https://github.com/yourusername/fs-crm)
- **Docs:** `docs/VISION-download-everything.md`
- **Roadmap:** `docs/PLAN-party-app.md`
- **Philosophy:** `docs/VISION-git-as-history.md`

## Get Involved

We're looking for:
- **Parser writers** — Know how to extract data from NIH Reporter? PubMed? Semantic Scholar? Write an extractor!
- **Frontend developers** — Help build the Obsidian plugin and web UI
- **Data scientists** — Design queries and dashboards for the knowledge graph
- **Researchers** — Use the system and tell us what's missing

**Join us in building the post-clicking future.**

---

*"The best use of technology is to automate the mechanical and amplify the creative."*
