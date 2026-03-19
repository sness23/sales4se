# Vision: Git as Living History - The Filesystem That Remembers Everything

**Date:** 2025-10-30
**Author:** Steve Newcomb
**Status:** Vision Document

> "Git is not just a version control system. It's a content-addressable filesystem, an immutable database, a time machine, and a truth-telling oracle all rolled into one. We're going to build a browser that lets us see into its soul."

## The Problem: Data That Flows Like Water

Every day, we pull fresh data about people from the web. Research papers from PubMed. Author profiles from ORCID. Company information from LinkedIn. Grant data from NIH Reporter. News articles. Blog posts. Social media. The data flows in constantly, like a river that never stops.

But here's the thing: **we lose the story**.

When did we first learn about this researcher? What did their profile look like six months ago? Which grant was added when? What changed between yesterday and today? The data flows in, overwrites what was there before, and the history vanishes into the digital void.

**Traditional databases don't remember. They overwrite. They forget.**

And when you're building a CRM for the life sciences—when you're tracking relationships between researchers, companies, grants, papers, and discoveries—**the history IS the story**. The timeline of changes tells you:

- When did this collaboration begin?
- How has this researcher's focus shifted over time?
- Which grant led to which breakthrough?
- What was the sequence of events that led to this discovery?

We need a system that remembers **everything**. Not just the current state, but every state that ever was. Not just the data, but the **story of the data**.

## The Revelation: Git Is a Hidden Treasure

Here's what most people don't realize: **Git is not just for code**.

At its core, Git is a **content-addressable filesystem** and an **immutable object database**. It's one of the most brilliant data structures ever created, hiding in plain sight as a "version control system."

### What Git Really Is

Let me blow your mind with what Git actually contains:

#### 1. A Content-Addressable Object Store

Git stores **everything** as immutable objects, identified by SHA-1 hashes of their content. This means:

- **Identical content = Identical hash** - No matter where or when you store "Alice Johnson works at Genentech," Git recognizes it's the same content
- **Deduplication is automatic** - Store the same researcher bio 100 times? Git stores it once, references it 100 times
- **Tampering is impossible** - Change one byte, the hash changes, the entire chain breaks. It's cryptographically verifiable truth.

#### 2. Four Perfect Object Types

Git has exactly four object types, and they're **perfect** for tracking people and relationships:

**Blobs (Binary Large Objects)**
- Store raw content: markdown files, JSON data, images, PDFs
- Immutable: Once created, never changes
- Content-aware: Same content = same blob, always
- Perfect for: Party records, research papers, profiles

**Trees (Directories)**
- Organize blobs and other trees
- Like a filesystem snapshot
- Immutable: Capture the exact state of a directory
- Perfect for: Organizing parties by type, grouping related data

**Commits (Snapshots)**
- Point to a tree (complete state of vault)
- Include metadata: who, when, why
- Link to parent commits (history chain)
- Perfect for: Tracking every change to every party

**Tags (Named References)**
- Human-readable pointers to commits
- Permanent markers in history
- Perfect for: Milestones, releases, significant events

#### 3. A Directed Acyclic Graph (DAG)

This is where it gets **beautiful**.

Git doesn't store history as a linear timeline. It stores it as a **Directed Acyclic Graph**—a network of nodes (commits) connected by arrows (parent relationships) that **never loops back on itself**.

```
         C5 (merge)
        /  \
    C4      C3
     |      |
    C2      |
     |      |
     +------+
          C1 (root)
```

Why is this profound?

- **Branches are free** - Create parallel timelines, experiment, merge back
- **History is truth** - You can't rewrite history without changing every hash downstream
- **Time travel works** - Jump to any point in history instantly
- **Multiple realities coexist** - Work on different versions simultaneously

**This is EXACTLY how we need to track people and relationships!**

- Person A's data updated from ORCID? That's a branch.
- Person B's data updated from LinkedIn? Another branch.
- Merge them together? Git handles conflicts beautifully.
- Want to see what Person A's profile looked like last month? Travel back in time.

#### 4. Packfiles: Compression Magic

Git is smarter than you think. When it sees similar objects (like two versions of the same researcher's bio), it creates **packfiles**—compressed storage where only the differences are saved.

This means you can store **every version of every person's profile ever** and Git compresses it down to almost nothing. The entire history costs less than storing one snapshot.

#### 5. Distributed & Decentralized

Every Git repository is a complete copy. Clone our vault? You have **the entire history**. Every commit, every change, every timeline. Work offline? No problem. Sync back later? Git merges it beautifully.

This is **perfect** for a distributed CRM where different team members are updating different people's data from different sources.

## The Vision: A Git-Aware Browser for Living History

Here's what we're going to build: **A filesystem browser that treats Git as the living, breathing database it actually is**.

### What This Browser Will Show

Imagine opening our vault and seeing:

#### 1. The Complete Timeline

```
┌────────────────────────────────────────────────────────────┐
│  Timeline for: Alice Johnson (Party pty_alice_01)          │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  Today ●───────● 2 days ago ●───────● 1 week ago         │
│        │        │             │                            │
│        │        │             └─ Added grant: R01CA12345   │
│        │        └─ Updated affiliation: Genentech → UCSF   │
│        └─ Added paper: "CRISPR innovations in..."         │
│                                                            │
│  [Show all 247 changes]                                    │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

Click any point in the timeline, and you see **exactly what the data looked like at that moment**. Not a reconstruction. Not an approximation. The **actual state**, cryptographically verified, pulled straight from Git's immutable object store.

#### 2. Change Visualization

```
┌────────────────────────────────────────────────────────────┐
│  Changes on October 25, 2025 3:42 PM                       │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  vault/parties/alice-johnson.md                            │
│                                                            │
│  -title: Research Scientist                                │
│  +title: Principal Investigator                            │
│                                                            │
│  -institution: Genentech                                   │
│  +institution: UCSF                                        │
│                                                            │
│  +grants:                                                  │
│  +  - id: grt_r01ca12345                                   │
│  +    agency: NIH/NCI                                      │
│  +    amount: $2.5M                                        │
│                                                            │
│  Source: ORCID sync at 2025-10-25T15:42:33Z               │
│  Commit: a3f9c2b                                           │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

Every change, tracked. Every source, recorded. Every moment, preserved.

#### 3. Branching & Merging

```
┌────────────────────────────────────────────────────────────┐
│  Alice Johnson: Multiple Sources                           │
├────────────────────────────────────────────────────────────┤
│                                                            │
│         ORCID Branch                                       │
│           ● title: Principal Investigator                  │
│           ● institution: UCSF                              │
│           ● h-index: 42                                    │
│          /                                                 │
│  Main ●─┤                                                  │
│          \                                                 │
│           ● title: Senior Scientist                        │
│           ● institution: Genentech                         │
│           ● publications: 127                              │
│         LinkedIn Branch                                    │
│                                                            │
│  [Merge branches] [View conflicts] [Accept ORCID]         │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

Data from different sources creates different branches. Our browser lets you see them side-by-side, merge them intelligently, and resolve conflicts with full visibility.

#### 4. The File Tree That Time-Travels

```
┌────────────────────────────────────────────────────────────┐
│  Vault Browser @ Oct 25, 2025 3:42 PM                      │
├────────────────────────────────────────────────────────────┤
│  📁 vault/                                                  │
│    📁 parties/                                              │
│      📄 alice-johnson.md          [23 versions]            │
│      📄 bob-smith.md              [45 versions]            │
│      📄 carol-white.md            [12 versions]            │
│    📁 grants/                                               │
│      📄 r01ca12345.md             [5 versions]             │
│    📁 papers/                                               │
│      📄 crispr-innovations.md     [1 version]              │
│                                                            │
│  ◀ Yesterday    [Jump to date...]    Tomorrow ▶           │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

Scrub through time. See the vault as it was at any moment. Click a file to see its versions. Click a version to see what changed.

#### 5. The Commit Graph

```
┌────────────────────────────────────────────────────────────┐
│  Git DAG: Last 30 Days                                      │
├────────────────────────────────────────────────────────────┤
│                                                            │
│  ●─●─●─●───●─────●──┬─●─●─● main                         │
│              \      /                                       │
│               ●─●─●  orcid-sync                            │
│                                                            │
│  ●─●─●─●─●─● linkedin-sync                                │
│                                                            │
│  Each dot: a commit (snapshot of entire vault)            │
│  Each line: parent relationship                            │
│  Hover: see what changed                                   │
│  Click: jump to that moment                                │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

See the actual Git graph. Understand how data flows. Watch branches merge. Navigate history visually.

### What This Enables

With a Git-aware filesystem browser, we can:

#### Track Data Provenance
- **Where did this data come from?** Check the commit message
- **When did we first learn this?** Check the timeline
- **Who added this?** Check the author
- **What was the source?** Check the commit metadata

Every piece of information has a complete audit trail, automatically.

#### Compare States Across Time
- "Show me Alice's profile from 6 months ago vs. today"
- "What changed between these two commits?"
- "When did Bob's affiliation change?"
- "How many papers did Carol publish this quarter?"

Git's diff engine makes this **instant**, even with millions of changes.

#### Experiment Without Fear
- Create a branch: "what-if-we-merge-these-two-people"
- Try merging conflicting data sources
- If it works: merge to main
- If it doesn't: delete the branch, no harm done

Branches are **free**. Experimentation costs nothing.

#### Collaborate Seamlessly
- Team member A syncs ORCID data
- Team member B syncs LinkedIn data
- Git merges them automatically
- Conflicts? The browser shows exactly what conflicts and why
- Resolve visually, commit, done

#### Recover from Mistakes
- Accidentally deleted a person's entire profile?
- Check out the commit before the deletion
- Restore the file
- Or just revert the bad commit
- History is immutable—mistakes are reversible

#### Build Trust Through Transparency
- **Every change is visible**
- **Every source is traceable**
- **Every decision is documented**
- **Every moment is recoverable**

This is the kind of transparency that builds trust with users, regulators, and collaborators.

## Why This Matters for Our CRM

We're not just building another CRM. We're building a **living memory system** for the life sciences.

In our domain:
- People move between institutions
- Collaborations form and dissolve
- Grants get awarded and completed
- Papers get published and cited
- Discoveries build on each other over years

**The history IS the value.** The relationships revealed over time. The patterns that emerge from the timeline. The connections that become visible when you can see the entire story.

Traditional CRMs give you a snapshot. They say: "Here's what we know about Alice Johnson **right now**."

**We're building a time machine.** We say: "Here's everything we've ever learned about Alice Johnson, from the moment we first heard her name to this very second, with every source, every change, every relationship, every milestone, perfectly preserved and instantly accessible."

## The Technical Marvel of Git

Let's appreciate what Linus Torvalds and the Git community created:

### It's a Database That Scales

- **Linux kernel**: 1.3 million commits, 30,000 developers, 70,000 files
- **Speed**: Branching: instant. Merging: seconds. Diffing: milliseconds
- **Size**: Entire Linux kernel history fits in ~1.5GB (packfiles!)

Our vault will have thousands of people, tens of thousands of relationships, hundreds of thousands of updates. Git handles this **trivially**.

### It's Battle-Tested

Git runs the world's software:
- Every major open source project
- Every tech company
- Millions of developers
- Billions of commits per day

**It just works.** Reliably. Predictably. For decades now.

### It's Well-Understood

Git's internals are thoroughly documented. The tools ecosystem is mature. Every programming language has libraries. Every platform supports it.

Building on Git means building on **solid ground**.

### It's Future-Proof

Git's object model is elegant and stable. No breaking changes in 20 years. Code written for Git 1.0 still works with Git 2.x.

**Our Git-based vault will outlive us all.**

## The Implementation: How We'll Build This

### Phase 1: Git Integration Layer

Build a TypeScript library that wraps Git and exposes its internals:

```typescript
// Read any file at any commit
const profile = await git.readFile('vault/parties/alice.md', commit)

// Get file history
const history = await git.getHistory('vault/parties/alice.md')

// Compare two commits
const diff = await git.diff(commitA, commitB)

// Navigate the DAG
const graph = await git.getGraph()

// Time travel
const vault = await git.checkoutCommit(commit)
```

### Phase 2: React-Based Browser

Build a beautiful, intuitive interface:

**Components:**
- `<Timeline>` - Visual history scrubber
- `<FileTree>` - Browsable vault structure
- `<DiffViewer>` - Side-by-side comparisons
- `<CommitGraph>` - DAG visualization
- `<BranchManager>` - Merge and conflict resolution

**Features:**
- Drag timeline to travel through time
- Click any file to see its versions
- Hover any commit to see what changed
- Visual merge conflict resolution
- Search across entire history

### Phase 3: Smart Integrations

Tie Git history into the rest of our system:

- **Party App**: Show history timeline in left panel
- **Comms App**: Link messages to commits ("Alice updated her profile")
- **Tables App**: Time-travel queries ("Show all leads from Q3 2024")
- **Search App**: Search across all versions ("Find when Bob joined UCSF")

### Phase 4: Advanced Features

Once the foundation is solid:

- **Blame view**: Who added this information and when?
- **Bisect tool**: When did this relationship first appear?
- **Cherry-pick**: Copy specific changes between branches
- **Rebase**: Reorganize history for clarity
- **Submodules**: Link to external data sources

## The Philosophical Beauty

There's something profound about using Git for human data:

**Immutability**: People's histories shouldn't be erased. Git preserves everything.

**Transparency**: Every change is visible. Every source is traceable. Trust through openness.

**Deduplication**: Common data is stored once, referenced everywhere. Elegant efficiency.

**Cryptographic Truth**: SHA-1 hashes make lies impossible. The data speaks for itself.

**Distributed Collaboration**: Everyone can work independently, merge seamlessly. Democracy in action.

**Time as a First-Class Citizen**: Most databases treat time as an afterthought. Git makes time fundamental.

## The Poetry of It

There's poetry in the idea that the same system we use to track code—**the instructions for machines**—can also track people—**the creators of those instructions**.

Git was designed to coordinate the work of thousands of developers scattered across the globe, working on the most complex software projects in history. It tracks every line of code, every decision, every contribution.

**Why not use it to track the people behind those projects?**

The researchers. The collaborators. The institutions. The grants. The discoveries. The connections that make science possible.

Git doesn't just store data. **It tells stories.** Stories of how things came to be. Stories of change and growth. Stories of collaboration and discovery.

**That's what we're building: A storytelling machine.**

## The Call to Action

We have in our `vault/` directory a hidden treasure: `.git/`. It's already there, quietly tracking every change we make, storing every version, preserving every moment.

**Let's unlock its power.**

Let's build a browser that lets us **see** into Git's soul. That makes the invisible visible. That turns the command-line mysteries into visual beauty.

Let's show the world that Git isn't just for code—it's for **knowledge itself**.

## The Future: What Comes Next

Once we have this Git-aware browser, imagine what becomes possible:

### Data Science on History

```sql
-- SQL queries on Git history
SELECT author, COUNT(*) as updates
FROM git_commits
WHERE date > '2025-01-01'
GROUP BY author
```

Run analytics on the commit history itself. Who contributes most? What times of day? Which data sources are most active?

### AI-Powered Insights

```
"Show me all people whose affiliations changed in the last 6 months"
"Find researchers who joined companies that recently got funded"
"Alert me when someone we're tracking publishes a new paper"
```

Our AI can query Git history to find patterns humans would miss.

### Blockchain-Level Provenance

Export the Git hash chain as proof of data integrity. Cryptographically prove: "We knew this on this date, from this source, unchanged since."

### Federation & Synchronization

Push/pull changes between organizations. Share specific branches. Collaborate on shared people data. Git's distributed nature makes this **trivial**.

### Living Documentation

```markdown
# Alice Johnson

[View full history →](git://history/alice-johnson)

## Current Role
Principal Investigator at UCSF
*Changed from Research Scientist on Oct 25, 2025* [see diff →]

## Grants
- R01CA12345 - $2.5M from NIH/NCI
  *Added on Oct 25, 2025* [see commit →]
```

Every piece of data links to its history. Context is always one click away.

## Conclusion: Building the Filesystem That Remembers

We're not just building a CRM feature. We're revealing the hidden power of Git—a tool so brilliant, so elegant, so perfect for our needs that it feels almost like destiny that we're using it for our vault.

**Git is a filesystem that remembers everything.**

**We're building a browser that lets humans see what it remembers.**

**Together, they become a time machine for knowledge.**

This isn't just a technical project. It's a philosophical statement: **History matters. Sources matter. Truth matters. And the tools to understand them should be beautiful, accessible, and empowering.**

Let's build it.

---

## References & Resources

**Git Internals:**
- Official Git Book: https://git-scm.com/book/en/v2/Git-Internals-Git-Objects
- GitHub's Git Database Internals Series
- Git for Computer Scientists

**Similar Inspirations:**
- Fossil SCM - Built-in web UI for Git-like system
- GitX / GitKraken - Visual Git clients
- Obsidian Git Plugin - Version control for notes
- Ward Cunningham's "Smallest Federated Wiki" - Git-based wiki

**Our Implementation:**
- Phase 1: Git integration library (TypeScript)
- Phase 2: React browser components
- Phase 3: Integration with party-app, comms-app, etc.
- Phase 4: Advanced features (blame, bisect, time-travel queries)

**Timeline:**
- Prototype: 2 weeks
- MVP: 4 weeks
- Full feature set: 8 weeks
- Polish & performance: Ongoing

---

**Last Updated:** 2025-10-30
**Status:** Vision Document - Ready for Implementation
**Next Step:** Build Git integration library prototype

*"The best way to predict the future is to invent it."* — Alan Kay

Let's invent a future where history is never lost, truth is always visible, and knowledge accumulates forever. Let's build the filesystem that remembers everything.

🚀
