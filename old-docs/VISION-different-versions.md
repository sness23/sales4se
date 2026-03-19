# VISION: Different Versions — The Time Machine for Scientific Data

> "Every download is a snapshot. Every version tells a story."

## The Core Insight

When you download a scientist's profile from ORCID today and download it again in three months, **you have two different documents**. Not duplicates—**different versions of the same entity at different points in time**.

This distinction is profound. Because hidden in those differences is **the story of what happened**:

- Did they publish new papers?
- Did they move institutions?
- Did they get a new grant?
- Did they add a co-author?
- Did their research focus shift?

Most systems treat this as a problem to solve: "How do we deduplicate?" or "How do we update the record?"

We treat it as **the entire point**: "How do we preserve every version and make them all queryable?"

## Why Versions Matter

### 1. **Career Trajectories**

Imagine you have 20 snapshots of Dr. Jane Smith's ORCID profile over 5 years:

```
2020-01-15: Postdoc at UCSF, 5 publications
2020-06-20: Postdoc at UCSF, 8 publications
2021-01-10: Postdoc at UCSF, 12 publications (added NIH F32 grant)
2021-08-15: Assistant Professor at Stanford, 15 publications
2022-03-01: Assistant Professor at Stanford, 22 publications (added R01)
2023-01-05: Assistant Professor at Stanford, 35 publications
2024-06-10: Associate Professor at Stanford, 48 publications (added R35)
2025-10-30: Associate Professor at Stanford, 67 publications
```

You can now answer questions like:
- *"What's the typical publication rate for someone to get promoted from assistant to associate professor?"*
- *"How long after getting an R01 do people typically move from postdoc to faculty?"*
- *"Which institutions are most common for postdoc-to-faculty transitions?"*

These questions are **impossible** if you only keep the latest version.

### 2. **Change Detection**

Sometimes the *change itself* is the signal:

```diff
2025-10-15 snapshot:
  affiliation: Stanford University
  email: jsmith@stanford.edu

2025-10-30 snapshot:
  affiliation: MIT
  email: jsmith@mit.edu
```

This is a **job change**. You should know about it. Because:
- Maybe you wanted to collaborate with her
- Maybe she's a grant reviewer you need to avoid
- Maybe her move indicates a new research center opening
- Maybe her old lab has a postdoc position now

The change is the data.

### 3. **Data Archaeology**

Sometimes websites remove information. Sometimes they change their mind about what to publish. Sometimes they correct errors.

If you only keep the latest version, you lose:
- The ability to detect censorship or removal
- The ability to verify historical claims
- The ability to understand why your old analyses gave different results

Example: A scientist removes a publication from their ORCID profile (retracted paper). If you only kept the latest snapshot, you'd never know. But with versions:

```
2024-05-01: 48 publications (including paper X)
2024-06-15: 47 publications (paper X removed)
```

You can:
- Investigate why it was removed
- Check if it was retracted
- Update your own analyses accordingly
- Document the provenance of your old data

### 4. **Temporal Queries**

With versions, you can ask **time-travel questions**:

- *"Who were the top 10 most-cited cancer researchers in 2020?"* (not today—specifically 2020)
- *"Show me all the grants Jane Smith had listed on her profile in January 2023"*
- *"Which publications appeared on her profile between March and June 2024?"*
- *"What was the collaboration network of immunology researchers as of 2022?"*

This is how you do **real longitudinal research**.

## The Architecture of Versions

### Storage Strategy

Every download gets a unique timestamp-based ID:

```
vault/_archives/
  orcid.org/
    0000-0001-2345-6789/
      2024-01-15T10-23-45Z.html
      2024-01-15T10-23-45Z.json
      2024-06-20T14-52-10Z.html
      2024-06-20T14-52-10Z.json
      2025-01-10T09-15-33Z.html
      2025-01-10T09-15-33Z.json
      2025-10-30T16-42-18Z.html
      2025-10-30T16-42-18Z.json
```

**Key principles:**

1. **Immutable snapshots** — Never modify an archive once created
2. **ISO 8601 timestamps** — Sortable, unambiguous, timezone-aware
3. **Entity-based organization** — All versions of the same entity in one directory
4. **Paired files** — HTML (raw data) + JSON (extracted metadata)

### Database Schema

We track versions in SQLite:

```sql
CREATE TABLE archives (
  id TEXT PRIMARY KEY,                    -- UUID
  entity_type TEXT NOT NULL,              -- 'orcid_profile', 'nih_grant', etc.
  entity_id TEXT NOT NULL,                -- '0000-0001-2345-6789', 'R01CA234567'
  downloaded_at TIMESTAMP NOT NULL,       -- When we got it
  url TEXT NOT NULL,                      -- Where we got it from
  html_path TEXT NOT NULL,                -- Path to .html file
  json_path TEXT NOT NULL,                -- Path to .json file
  content_hash TEXT NOT NULL,             -- SHA256 of HTML
  extractor_version TEXT NOT NULL,        -- Which parser version used
  UNIQUE(entity_id, downloaded_at)
);

CREATE INDEX idx_entity_versions ON archives(entity_id, downloaded_at DESC);
CREATE INDEX idx_download_date ON archives(downloaded_at);
CREATE INDEX idx_entity_type ON archives(entity_type);
```

Now we can query:

```sql
-- Get all versions of an entity
SELECT * FROM archives
WHERE entity_id = '0000-0001-2345-6789'
ORDER BY downloaded_at;

-- Get the latest version of each entity
SELECT DISTINCT ON (entity_id) *
FROM archives
ORDER BY entity_id, downloaded_at DESC;

-- Find entities that changed in the last week
SELECT a1.entity_id, a1.downloaded_at, a2.downloaded_at
FROM archives a1
JOIN archives a2 ON a1.entity_id = a2.entity_id
WHERE a1.downloaded_at > a2.downloaded_at
  AND a1.downloaded_at > DATE('now', '-7 days')
  AND a1.content_hash != a2.content_hash;
```

### Change Detection

We compute diffs between versions:

```sql
CREATE TABLE version_changes (
  id TEXT PRIMARY KEY,
  entity_id TEXT NOT NULL,
  from_version_id TEXT NOT NULL,          -- References archives.id
  to_version_id TEXT NOT NULL,            -- References archives.id
  change_type TEXT NOT NULL,              -- 'field_added', 'field_removed', 'field_modified'
  field_path TEXT NOT NULL,               -- 'publications[3].title'
  old_value TEXT,
  new_value TEXT,
  detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY(from_version_id) REFERENCES archives(id),
  FOREIGN KEY(to_version_id) REFERENCES archives(id)
);

CREATE INDEX idx_entity_changes ON version_changes(entity_id, detected_at);
CREATE INDEX idx_change_type ON version_changes(change_type);
```

Example change records:

```json
{
  "entity_id": "0000-0001-2345-6789",
  "from_version": "2025-01-10T09-15-33Z",
  "to_version": "2025-10-30T16-42-18Z",
  "changes": [
    {
      "type": "field_modified",
      "path": "affiliation",
      "old": "Stanford University",
      "new": "MIT"
    },
    {
      "type": "array_item_added",
      "path": "publications[48]",
      "value": {
        "title": "CRISPR therapy for rare diseases",
        "journal": "Nature Medicine",
        "year": 2025
      }
    },
    {
      "type": "field_modified",
      "path": "email",
      "old": "jsmith@stanford.edu",
      "new": "jsmith@mit.edu"
    }
  ]
}
```

### Markdown Versioning

In Obsidian, we represent the **latest version** as the primary markdown file, but include **version history** in the frontmatter:

```markdown
---
id: orcid_0000-0001-2345-6789
type: scholar
name: Dr. Jane Smith
orcid: 0000-0001-2345-6789
current_affiliation: MIT
email: jsmith@mit.edu

# Version tracking
first_seen: 2020-01-15T10:23:45Z
last_updated: 2025-10-30T16:42:18Z
version_count: 20
versions_dir: vault/_archives/orcid.org/0000-0001-2345-6789/

# Recent changes
recent_changes:
  - date: 2025-10-30
    type: affiliation_change
    from: Stanford University
    to: MIT
  - date: 2025-10-15
    type: publication_added
    title: "CRISPR therapy for rare diseases"
---

# Dr. Jane Smith

**Current Affiliation:** [[organizations/mit]]
**Previous:** [[organizations/stanford-university]] (2021-2025)

## Version History

We have **20 snapshots** of this profile spanning **5 years** (2020-2025).

**Recent changes:**
- 🏛️ **2025-10-30:** Moved from Stanford to MIT
- 📄 **2025-10-15:** Published "CRISPR therapy for rare diseases" in Nature Medicine
- 💰 **2024-06-10:** Awarded NIH R35 grant ($3.5M)

[View all versions]([[_archives/orcid.org/0000-0001-2345-6789/]])

## Publications (67)

...
```

Now users can:
- See the current state (primary content)
- Understand the history (version metadata)
- Browse old versions (link to archives)
- Track changes over time (recent changes section)

## Download Cadence

Different entities need different refresh rates:

### High-Frequency (Daily)
- **Preprint servers** (bioRxiv, arXiv) — New papers daily
- **Grant databases** (NIH Reporter) — Status changes frequent
- **News feeds** — By definition, news

### Medium-Frequency (Weekly)
- **ORCID profiles** — Researchers update occasionally
- **Institution pages** — Faculty lists change slowly
- **Conference sites** — CFPs and schedules update

### Low-Frequency (Monthly)
- **Publication records** (PubMed, Semantic Scholar) — Backfill is slow
- **Citation counts** — Changes gradually
- **Lab websites** — Often unmaintained

### Event-Driven (On-Demand)
- **Specific paper lookups** — User requests
- **Deep dives** — Following a lead
- **Verification checks** — Confirming data

We configure this in `vault/settings/download-schedule.yaml`:

```yaml
schedules:
  - entity_type: orcid_profile
    frequency: weekly
    priority: high

  - entity_type: nih_grant
    frequency: daily
    priority: high
    conditions:
      - status: active

  - entity_type: publication
    frequency: monthly
    priority: low

  - entity_type: preprint
    frequency: daily
    priority: medium
```

## The Version Browser

We build a specialized UI for exploring versions:

```typescript
interface VersionBrowser {
  // Timeline view
  showTimeline(entityId: string): {
    snapshots: Array<{
      timestamp: Date
      previewHtml: string
      changesSincePrevious: Change[]
    }>
  }

  // Diff view
  compareTwoVersions(entityId: string, v1: Date, v2: Date): {
    sideBySide: boolean
    unified: boolean
    changes: Change[]
  }

  // Change feed
  getRecentChanges(since: Date, filters?: Filter[]): Change[]

  // Replay mode
  replayHistory(entityId: string, speed: 'slow' | 'medium' | 'fast'): void
}
```

### Timeline View

```
Dr. Jane Smith — Version History

2020 ──●────●────●────●────
       Jan  Mar  Jun  Sep

2021 ──●────●────●────●────
       Jan  Mar  Jun  Sep

2022 ──●────●────●────●────
       Jan  Mar  Jun  Sep

2023 ──●────●────●────●────●────
       Jan  Mar  Jun  Sep  Dec

2024 ──●────●────●────●────
       Jan  Apr  Jul  Oct

2025 ──●────●────●────
       Jan  Jun  Oct

Hover over any dot to see preview.
Click to open full version.
Select two dots to compare.
```

### Diff View

```diff
ORCID Profile: 0000-0001-2345-6789
Comparing: 2024-06-10 vs 2025-10-30

=== Affiliation ===
- Stanford University, Department of Biology
+ MIT, Department of Biological Engineering

=== Publications ===
+ [48] "CRISPR therapy for rare diseases" (2025)
+ [49] "Gene editing in vivo" (2025)
+ [50] "Delivery mechanisms for mRNA" (2025)

=== Grants ===
+ R35GM145678 - $3.5M from NIGMS (2024-2031)

=== Email ===
- jsmith@stanford.edu
+ jsmith@mit.edu
```

### Change Feed

```markdown
# Recent Changes (Last 7 Days)

## 2025-10-30
- 🏛️ **Jane Smith** moved from Stanford to MIT
- 📄 **John Doe** published in Nature (new paper detected)
- 💰 **Sarah Chen** awarded NSF grant ($500K)

## 2025-10-29
- 📄 **Michael Lee** added 3 publications to ORCID
- 🏛️ **Emily Wong** promoted to Associate Professor

## 2025-10-28
- 💰 **Jane Smith** grant status changed to "Active"
- 📄 **David Park** paper cited 50 times (milestone)
```

## Benefits Over Time

### Year 1: Building the Foundation

- Download 5,000 profiles
- Capture initial state
- Begin weekly refresh cycle
- 260,000 snapshots (5,000 entities × 52 weeks)

**Capabilities:**
- Current state queries
- Basic change detection
- Simple diffs

### Year 3: Historical Analysis

- 15,000 profiles
- 3 years of weekly snapshots
- 2.3M snapshots

**New capabilities:**
- Career trajectory analysis
- Trend detection (publication rates, collaboration patterns)
- Change frequency statistics
- Time-travel queries

### Year 5: Longitudinal Research

- 25,000 profiles
- 5 years of data
- 6.5M snapshots

**New capabilities:**
- Cohort studies ("What happened to 2020 postdocs?")
- Predictive models (promotion likelihood, grant success)
- Network evolution (how collaboration networks change)
- Data archaeology (what was removed? when? why?)

### Year 10: Scientific Infrastructure

- 50,000 profiles
- 10 years of history
- 26M snapshots

**New capabilities:**
- Generational studies (career patterns across decades)
- Institutional analysis (which universities produce successful PIs?)
- Field evolution (how research topics shift over time)
- Policy impact (effect of NIH funding changes on careers)

## The Compound Effect

Every download makes the system **more valuable**:

1. **More entities** → Broader coverage
2. **More versions** → Deeper history
3. **More changes** → Better trend detection
4. **More time** → Longitudinal insights

This is not linear growth. This is **exponential insight**.

Because with N entities and T time points, you have:
- N × T snapshots (data points)
- N × (T-1) diffs (changes)
- N × C(T,2) pairwise comparisons (trajectories)
- N² × T collaboration networks (at each time point)

**The more you download, the more you can learn.**

## Implementation Roadmap

### Phase 1: Core Versioning (Weeks 1-2)
- ✅ Design archive directory structure with timestamps
- ✅ Implement version-aware download pipeline
- ⏳ Build SQLite version tracking
- ⏳ Compute content hashes for deduplication

### Phase 2: Change Detection (Weeks 3-4)
- ⏳ JSON diff algorithm
- ⏳ Change classification (field added/removed/modified)
- ⏳ Store changes in database
- ⏳ Generate change summaries

### Phase 3: Version Browser (Weeks 5-6)
- ⏳ Timeline view UI
- ⏳ Side-by-side diff viewer
- ⏳ Change feed dashboard
- ⏳ Replay mode (animate changes over time)

### Phase 4: Markdown Integration (Weeks 7-8)
- ⏳ Version metadata in frontmatter
- ⏳ Recent changes section
- ⏳ Links to archive directory
- ⏳ Git-backed version history

### Phase 5: Smart Scheduling (Weeks 9-10)
- ⏳ Configurable download cadence
- ⏳ Priority queue (high-change entities checked more often)
- ⏳ Event-driven downloads
- ⏳ Bandwidth management

### Phase 6: Analytics (Weeks 11-12)
- ⏳ Career trajectory queries
- ⏳ Change frequency statistics
- ⏳ Trend detection
- ⏳ Time-travel APIs

## Conclusion: The Time Machine

Most systems ask: *"What's the current state?"*

We ask: *"What's the full history?"*

Because the history is where the insights live.

When you can see how things **changed over time**, you can:
- Understand **causality** (what led to this outcome?)
- Detect **patterns** (what's normal? what's unusual?)
- Predict **futures** (what happens next?)
- Audit **decisions** (why did we think that then?)

This is what I mean by **a time machine for scientific data**.

Not just a database of current facts.

A **living archive of every version we've ever seen**.

Every download is a snapshot.

Every version tells a story.

And together, they tell **the story of science itself**.

---

*"The only way to understand the present is to preserve the past."*
