# VISION: Shared Resources & Virtual Labs — The Power of Many Vaults

> "In Randy's lab, I could access all his papers. Now imagine that, but with 1,000 labs."

## The Core Vision

**doi.bio is free software that runs on your computer.**

Your vault lives on your machine. Your data belongs to you. You control what you download, what you keep, and what you share.

But here's where it gets powerful: **Your vault can join a network of other vaults.**

Optionally. Voluntarily. With full control over what you share.

This is how we create **Virtual Labs**—distributed networks of researchers sharing papers, preprints, and data, just like physical labs do, but without the walls.

## The Physical Lab Model

### What Made Randy's Lab Work

When I was in **Randy J. Read's lab** at Cambridge, the value wasn't just Randy's expertise. It was the **shared resources**:

- **Paper collection** — Randy had accumulated 30 years of crystallography papers
- **Lab library** — Shelves of printed journals, marked up with notes
- **Shared workspace** — Everyone could access the same files
- **Collective knowledge** — Ask anyone in the lab about a technique
- **Informal sharing** — "Hey, did you see that paper in Nature? It's on my desk."

This wasn't just *Randy's* resources. It was **our collective resources** as a lab.

### What Made George's Lab Work

In **George Tzanetakis's lab** at UVic, it was similar but different:

- **Complete CMJ collection** — Every Computer Music Journal back issue
- **Audio libraries** — Decades of recorded samples and experimental results
- **Code repositories** — Shared MATLAB and C++ implementations
- **Equipment access** — Everyone could use the synthesizers and hardware
- **Coffee conversations** — "I found this weird artifact in the frequency domain..."

Again, the value was **shared access to resources** plus **informal knowledge exchange**.

### The Common Pattern

Physical labs work because they pool resources:
1. **Centralized storage** — Papers, books, equipment in one place
2. **Shared access** — Everyone in the lab can use everything
3. **Collective growth** — Each person adds to the shared pool
4. **Informal discovery** — Stumble upon things others found interesting
5. **Trust network** — You know these people, you trust their curation

**The problem:** This only works within the physical boundaries of one lab.

**The opportunity:** What if we could do this *virtually*, across labs, across institutions, across the world?

## The Virtual Lab Model

### Your Vault, Your Choice

You run doi.bio on your laptop:

```bash
npm install -g @doibio/fscrm
fscrm init ~/my-vault
```

Your vault contains:
- Papers you've downloaded
- Researcher profiles you're tracking
- Grants you're monitoring
- Your notes and annotations
- Your knowledge graph

**This is yours. You control it. It lives on your machine.**

But now you have a choice:

```bash
# Option 1: Stay private (default)
fscrm config network.mode private

# Option 2: Join a virtual lab
fscrm lab join "Cancer Immunology Network"

# Option 3: Share only with specific people
fscrm lab create "My Research Group" --members alice@example.com,bob@example.com
```

### What Joining a Virtual Lab Means

When you join a virtual lab, you:

1. **Share your resource index** (not the files themselves—just metadata)
2. **Gain access to others' indexes** (you can see what they have)
3. **Request resources** (download papers from their vaults)
4. **Contribute back** (others can request from your vault)

**Crucially:** You control what you share at granular level:

```yaml
# vault/settings/sharing.yaml
sharing:
  mode: virtual_lab
  lab_id: cancer-immunology-network-2024

  share:
    # What you're willing to share
    - type: papers
      filter: public_domain_only

    - type: preprints
      filter: all  # I'm happy to share all my preprints

    - type: researcher_profiles
      filter: all  # My curated scholar profiles

  do_not_share:
    # What you keep private
    - type: papers
      filter: unpublished  # My drafts stay private

    - type: notes
      filter: all  # My personal notes are mine

    - type: datasets
      filter: proprietary  # Lab data stays locked
```

### The Network Effect

Now imagine 100 researchers in "Cancer Immunology Network":

**You download:**
- 500 papers about CAR-T therapy
- 200 researcher profiles
- 50 grant proposals

**Network has:**
- 50,000 papers (100 people × 500 avg)
- 20,000 profiles
- 5,000 grants

**You now have access to 100× more resources** without downloading them all.

### How It Works: Distributed Discovery

```typescript
// You search for a paper in your local vault
const result = await fscrm.search("CRISPR cancer immunotherapy 2024")

// Not found locally? Check the network
if (!result) {
  const networkResults = await lab.searchNetwork({
    query: "CRISPR cancer immunotherapy 2024",
    lab: "cancer-immunology-network",
    max_results: 20
  })

  // Results show who has what:
  // "Alice has this paper (downloaded 2024-03-15)"
  // "Bob has this paper (downloaded 2024-05-20)"
  // "Charlie has this paper (downloaded 2024-06-10)"

  // You pick one to request
  const paper = networkResults[0]

  // Request from Alice
  await lab.requestResource({
    from: paper.owner,
    resource_id: paper.id,
    message: "Hi Alice, working on CRISPR delivery mechanisms, this looks relevant!"
  })

  // Alice gets notification, approves (or not)
  // Paper syncs to your vault
  // You now have it locally
}
```

**The magic:** You didn't download 50,000 papers. You searched across them and pulled only what you needed.

## The Protocol: Vault-to-Vault Communication

### Discovery Phase

```
Your Vault                     Lab Index Server                  Other Vaults
     |                                |                                |
     |---> "I have 500 papers" ------>|                                |
     |     (publish index)            |                                |
     |                                |<---- "I have 600 papers" ------|
     |                                |      (Alice publishes)         |
     |                                |<---- "I have 450 papers" ------|
     |                                |      (Bob publishes)           |
     |                                |                                |
     |<--- Lab index (1,550 papers) --|                                |
     |     (you can query)            |                                |
```

### Request Phase

```
Your Vault                     Alice's Vault
     |                                |
     |--- "Do you have paper X?" ---->|
     |                                |
     |                                |- Check sharing rules
     |                                |- Check trust level
     |                                |- Generate download token
     |                                |
     |<-- "Yes, here's a token" ------|
     |                                |
     |--- "Send paper X" ------------>|
     |    (with token)                |
     |                                |
     |<-- Paper X (encrypted) --------|
     |                                |
     |- Verify signature              |
     |- Store locally                 |
     |- Send thanks                   |
     |                                |
     |--- "Thanks! ⭐⭐⭐⭐⭐" ------->|
```

### Trust Phase

```typescript
interface TrustMetrics {
  // Reputation in the network
  contributions: number        // Papers shared
  requests_fulfilled: number   // % of requests approved
  quality_score: number        // Avg rating from recipients
  time_in_network: number      // Days since joining

  // Your personal trust
  personal_rating: number      // Your rating of this person
  shared_interests: string[]   // Overlapping research areas
  mutual_connections: number   // People you both trust
}

// Before requesting from someone:
const trust = await lab.getTrustScore("alice@example.com")

if (trust.quality_score > 4.0 && trust.contributions > 50) {
  // Alice is a good contributor, likely to approve
  await requestPaper(paper_id)
} else {
  // Maybe request from someone else first
}
```

## The Virtual Lab Types

### 1. Public Labs (Open Networks)

**Example:** "Cancer Immunology Network"

- Anyone can join
- Index is public
- Requests are auto-approved (within rate limits)
- Like a public library

**Use case:** Broad scientific community, public papers only.

### 2. Private Labs (Invitation-Only)

**Example:** "Stanford Bioinformatics Group"

- Invitation required
- Vetted members only
- Shared resources include preprints, drafts
- Like a departmental library

**Use case:** Research groups, collaborating institutions.

### 3. Project Labs (Time-Limited)

**Example:** "COVID-19 Rapid Response Network (2020-2023)"

- Created for specific project
- Disbanded after project ends
- Archival mode (read-only after closure)
- Like a task force

**Use case:** Crisis response, specific collaborations.

### 4. Personal Labs (Your Inner Circle)

**Example:** "My PhD Students & Postdocs"

- You create it
- You control membership
- Full access to your resources
- Like your physical lab

**Use case:** Your actual research group.

## The Benefits: More Than Just Papers

### 1. Collective Intelligence

**Before Virtual Labs:**
- You: "I wonder if anyone has studied XYZ?"
- You: *searches Google Scholar*
- You: *finds 50,000 results*
- You: *reads abstracts for 2 hours*
- You: *gives up*

**After Virtual Labs:**
- You: "I wonder if anyone has studied XYZ?"
- You: *searches lab network*
- Lab: "Alice read 5 papers on XYZ last month (rated 4/5)"
- Lab: "Bob downloaded 12 papers on XYZ (rated mixed)"
- Lab: "Charlie has 'XYZ' in her vault but hasn't rated them"
- You: "Let me see what Alice found most useful"
- You: *requests her top 3 papers*
- You: *reads actually relevant papers*

**The difference:** You benefit from Alice's curation.

### 2. Serendipitous Discovery

In a physical lab, you stumble upon papers on people's desks:

*"Oh, what's this Nature paper doing here? Let me skim it... Wow, this is relevant to my work!"*

In a virtual lab:

```typescript
// Daily digest email
"Papers added to the lab this week:

Alice added 'CRISPR delivery via nanoparticles' (Nature 2024)
  - Tagged: delivery, nanotech, in-vivo
  - Alice's note: 'Game-changer for our project'

Bob added 'CAR-T toxicity mechanisms' (Science 2024)
  - Tagged: car-t, side-effects, immunology
  - Bob's note: 'Explains why we saw that weird result'

Charlie added 'Machine learning for protein folding' (Cell 2024)
  - Tagged: ml, proteins, structure
  - Charlie's note: 'Could apply this to our antibody design?'
"
```

You see what your labmates found interesting **without having to ask**.

### 3. Reduced Redundancy

**Problem:** 100 researchers in the network independently download the same hot paper from Nature.

**Without virtual labs:**
- 100 separate downloads
- 100 copies stored
- Nature's server hit 100 times
- Wasted bandwidth

**With virtual labs:**
- First person downloads → adds to vault
- Others see "Alice has this paper"
- They request from Alice's vault
- P2P transfer (fast, local)
- Nature's server hit once
- Bandwidth saved

**Benefit:** Efficient, respectful of publishers, faster for users.

### 4. Preservation

**Problem:** That obscure 1987 paper you need isn't available anywhere online.

**Without virtual labs:**
- Hope someone scanned it
- Email 20 people asking
- Wait days for responses
- Maybe never find it

**With virtual labs:**
- Search: "Smith et al. 1987 X-ray crystallography"
- Lab: "Bob has this paper (scanned from library 2019)"
- Request from Bob
- Receive in 5 minutes

**Benefit:** Collective preservation of scientific knowledge.

## The Implementation

### Phase 1: Local-First Architecture

Your vault works **completely offline** by default:

```bash
# All these work without network
fscrm search "cancer"
fscrm show scholar jane-smith
fscrm list grants --sort funding
fscrm graph collaborations
```

No servers required. No cloud accounts. Just your filesystem.

### Phase 2: Opt-In Networking

When you're ready:

```bash
# Connect to lab index server (federated)
fscrm lab join cancer-immunology-network

# Or host your own lab
fscrm lab create my-lab --host local --port 9600
```

**Key point:** You can self-host your own lab network. No central authority required.

### Phase 3: P2P Resource Sharing

```typescript
class VirtualLab {
  // Publish your index to lab
  async publishIndex() {
    const index = {
      vault_id: this.vaultId,
      owner: this.email,
      resources: await this.getShareableResources(),
      sharing_rules: this.sharingRules,
      last_updated: new Date()
    }

    await this.labServer.publish(index)
  }

  // Search the lab network
  async searchNetwork(query: string) {
    const results = await this.labServer.search(query)

    // Results include: who has it, when they got it, their rating
    return results.map(r => ({
      paper_id: r.id,
      title: r.title,
      owner: r.vault_owner,
      downloaded: r.download_date,
      rating: r.user_rating,
      notes: r.public_notes
    }))
  }

  // Request a resource
  async requestResource(owner: string, resource_id: string) {
    // Send request to owner's vault
    const token = await this.sendRequest(owner, resource_id)

    // Download directly from their vault (P2P)
    const resource = await this.downloadFromPeer(owner, resource_id, token)

    // Store locally
    await this.storeResource(resource)

    // Send thanks + rating
    await this.sendFeedback(owner, resource_id, { rating: 5, note: "Super helpful!" })
  }
}
```

### Phase 4: Trust & Reputation

```typescript
interface ReputationSystem {
  // Track contributions
  recordContribution(vault_id: string, resource_id: string): void

  // Track request fulfillment
  recordFulfillment(vault_id: string, approved: boolean): void

  // Track ratings
  recordRating(vault_id: string, rating: number, comment: string): void

  // Calculate trust score
  getTrustScore(vault_id: string): TrustScore

  // Detect bad actors
  detectAbuse(vault_id: string): boolean
}

// Bad actors can be rate-limited or banned by lab admins
// But your vault always works locally—no one can lock you out of your own data
```

## Real-World Scenarios

### Scenario 1: Joining a Public Lab

**You:**
```bash
# Search for public labs
fscrm lab search --topic "cancer immunology"

# Results:
# - Cancer Immunology Network (2,341 members, 125,000 papers)
# - CRISPR Cancer Research Group (456 members, 23,000 papers)
# - Immunotherapy Development Lab (789 members, 45,000 papers)

# Join the big one
fscrm lab join cancer-immunology-network

# Configure sharing
fscrm config sharing.papers public_domain_only
fscrm config sharing.profiles all
```

**What happens:**
- Your vault publishes an index of your shareable resources
- You gain read access to 125,000 papers (can search, can request)
- Others gain read access to your resources

**You search:**
```bash
fscrm search "CAR-T cell exhaustion" --network

# Results:
# 1. "Mechanisms of CAR-T exhaustion" (local - you have this)
# 2. "Preventing T cell exhaustion in immunotherapy" (Alice's vault)
# 3. "Metabolic factors in CAR-T function" (Bob's vault)
# 4. "Engineering exhaustion-resistant CAR-T" (Charlie's vault)
```

**You request:**
```bash
fscrm request paper_id=abc123 --from alice@example.com

# Alice auto-approves (public lab, good standing)
# Paper downloads to your vault
# You can now read it offline
```

### Scenario 2: Creating a Private Lab

**You (PI):**
```bash
# Create a lab for your research group
fscrm lab create "Smith Lab - Stanford" \
  --private \
  --invite alice@stanford.edu,bob@stanford.edu,charlie@stanford.edu

# Share more liberally with your group
fscrm config sharing.papers all
fscrm config sharing.notes all
fscrm config sharing.datasets proprietary_ok
```

**Your students:**
```bash
# They receive email invitations
fscrm lab accept smith-lab-stanford

# They configure sharing
fscrm config sharing.papers all
fscrm config sharing.notes all
```

**What this enables:**
- Everyone in your lab sees what everyone else has
- Students can access your 20-year paper collection
- You can access papers they've found
- Shared notes and annotations
- Like having a physical lab library, but distributed

**Real use case:**
```bash
Alice: "Hey, does anyone have that 2019 paper on X?"
# Instead of asking in Slack...

Alice: fscrm search "2019 X" --lab smith-lab
# Lab: "Yes, you (PI) have it, and Bob has it"
# Alice: fscrm request paper_id=xyz --from pi@stanford.edu
# Paper arrives in 30 seconds
```

### Scenario 3: Cross-Institutional Collaboration

**Stanford + MIT + Harvard working on joint project:**

```bash
# Create a project lab
fscrm lab create "CRISPR-Cancer-Consortium" \
  --project \
  --duration 3years \
  --invite stanford.edu/*,mit.edu/*,harvard.edu/*

# All three institutions join
# 50 researchers total
# Each contributes their papers, data, profiles
```

**Result:**
- Shared resource pool across institutions
- No centralized server (each institution hosts their own vault infrastructure)
- Papers sync P2P when requested
- Project ends → lab goes read-only (archival mode)

### Scenario 4: Global Crisis Response

**COVID-19 Rapid Response (March 2020):**

```bash
# Hundreds of researchers join emergency network
fscrm lab join covid19-rapid-response

# Everyone shares aggressively
fscrm config sharing.papers all
fscrm config sharing.preprints all
fscrm config sharing.datasets all

# Papers flow freely
# - No permission needed
# - No delays
# - No paywalls (within legal limits)
# - Just science, fast
```

**Impact:**
- 5,000 researchers
- 200,000 papers shared
- Real-time updates as preprints drop
- Informal peer review via ratings and notes
- Faster science during crisis

## The Legal & Ethical Framework

### What's Legal to Share

✅ **Allowed:**
- Your own papers (always)
- Open access papers (CC-BY, CC0, etc.)
- Preprints (arXiv, bioRxiv, medRxiv)
- Public domain works
- Works you have permission to share
- Fair use excerpts (with citation)

❌ **Not allowed:**
- Copyrighted papers you don't have rights to share
- Publisher PDFs (unless open access)
- Proprietary datasets
- Confidential documents

**Our approach:** Conservative defaults, user responsibility.

```typescript
// Before sharing, check copyright
async function canShare(paper: Paper): boolean {
  // Check license
  if (paper.license === 'CC-BY' || paper.license === 'CC0') return true
  if (paper.license === 'public-domain') return true

  // Check if it's your own work
  if (paper.authors.includes(currentUser.orcid)) return true

  // Check if it's a preprint
  if (paper.source === 'arxiv' || paper.source === 'biorxiv') return true

  // Otherwise, don't auto-share
  return false
}
```

### The Ethics

**We believe:**
- Science should be open (but we respect copyright law)
- Researchers should share (but voluntarily, not forced)
- Knowledge should flow (but with proper attribution)
- Privacy matters (your vault, your data, your choice)

**We don't:**
- Encourage piracy (use legal sources)
- Centralize control (it's your network)
- Track your reading (local-first)
- Sell your data (open source, non-commercial)

## The Federation Model

**Not one big network. Many small networks.**

```
┌─────────────────────────────────────────────────────┐
│                                                     │
│  Cancer Immunology Network (2,341 members)         │
│  ├─ Public lab                                     │
│  ├─ Anyone can join                                │
│  └─ Index server: labs.doi.bio/cancer-immuno       │
│                                                     │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│                                                     │
│  Smith Lab - Stanford (7 members)                  │
│  ├─ Private lab                                    │
│  ├─ Invitation only                                │
│  └─ Self-hosted: vault.smithlab.stanford.edu       │
│                                                     │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│                                                     │
│  Crystallography Archive (125 members)             │
│  ├─ Public lab                                     │
│  ├─ Preservation focus                             │
│  └─ Index server: crystal-archive.org              │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**You can be in multiple labs simultaneously:**

```bash
fscrm lab list

# Your labs:
# 1. Cancer Immunology Network (public)
# 2. Smith Lab - Stanford (private)
# 3. CRISPR Cancer Consortium (project)
# 4. My PhD Students (personal)
```

## The Infrastructure

### Minimal Server Requirements

The lab index server is **lightweight**:

```typescript
// All it does:
interface LabIndexServer {
  // Accept index updates from vaults
  publishIndex(vault_id: string, index: ResourceIndex): void

  // Answer search queries
  search(query: string): SearchResult[]

  // Facilitate P2P connections
  connect(requester_id: string, provider_id: string): ConnectionToken
}

// That's it. No file storage. No processing. Just indexing.
```

**Storage:** ~10GB for a lab of 1,000 members (just metadata).

**Bandwidth:** Minimal (vaults talk P2P; server only coordinates).

**Cost:** Can run on $5/month VPS.

### Self-Hosting

Anyone can host a lab:

```bash
# Install lab server
npm install -g @doibio/lab-server

# Run it
lab-server start --port 9600 --storage /var/lab-data

# Configure your vault to use it
fscrm config lab.server http://localhost:9600
```

**No lock-in. No vendor dependency. Just federated infrastructure.**

## The Dream: 10 Years Out

### Year 1 (2025): Foundation
- 100 early adopters
- 5 public labs
- 20 private labs
- 10,000 papers shared

### Year 3 (2027): Growth
- 5,000 users
- 50 public labs
- 500 private labs
- 500,000 papers shared
- First cross-institutional project labs

### Year 5 (2029): Maturity
- 50,000 users
- 500 public labs
- 5,000 private labs
- 5M papers shared
- Standard in several institutions

### Year 10 (2034): Ubiquity
- 500,000 users
- 5,000 public labs
- 50,000 private labs
- 50M papers shared
- **The way science is done**

**At that point:**
- Every researcher has a vault
- Every lab has a virtual lab
- Papers flow freely (legally)
- Knowledge is preserved
- Science is faster

## Conclusion: The Power of Many

In Randy's lab, I had access to one professor's 30-year collection.

In a virtual lab of 1,000 researchers, I have access to **30,000 person-years** of collected papers.

That's not 1,000× better.

**That's transformative.**

Because it's not just about volume. It's about:
- **Curation** (what did experts find valuable?)
- **Context** (notes, ratings, use cases)
- **Currency** (fresh downloads, not stale archives)
- **Community** (ask questions, get answers)
- **Continuity** (labs don't dissolve when PIs retire)

This is what **Virtual Labs** enable.

**Your vault.**
**Your choice.**
**Our collective power.**

---

*"In a physical lab, you can borrow papers from one professor. In a virtual lab, you can borrow from 1,000."*
