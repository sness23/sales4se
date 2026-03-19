# Vision: Field Selection Strategy - What Goes Where?

**Date:** 2025-11-01
**Status:** 🎯 Vision Document
**Purpose:** Concrete guidelines for choosing frontmatter vs Markdown

## Executive Summary

This document provides **concrete criteria** for deciding whether a field goes in YAML frontmatter (structured, queryable) or Markdown body (unstructured, flexible).

**Golden Rule**: When in doubt, put it in **Markdown**. You can always promote to frontmatter later if you discover you need to query it.

## Decision Tree

```
Is this field needed?
  ↓
  NO → Don't store it at all
  ↓
  YES → Continue...

Is it used for lookups/queries?
  ↓
  NO → Put in Markdown
  ↓
  YES → Continue...

Is it machine-readable (not free-text)?
  ↓
  NO → Put in Markdown (search with grep)
  ↓
  YES → Continue...

Is it stable (rarely changes)?
  ↓
  NO → Put in Markdown (evolves frequently)
  ↓
  YES → Put in Frontmatter
```

## Frontmatter Fields (YAML)

### Category 1: Identity Fields

**Always in frontmatter** - Required for entity identity

| Field | Type | Example | Why Frontmatter |
|-------|------|---------|----------------|
| `id` | String (ULID) | `pty_01k8z...` | Primary key for lookups |
| `type` | String | `party`, `channel` | Entity type classification |
| `name` | String | `Roshan Rao` | Primary display name, used in searches |
| `canonical_name` | String | `roshan rao` | Normalized for matching/deduplication |
| `slug` | String | `roshan-rao` | URL-friendly identifier |

**Example**:
```yaml
---
id: pty_01k8z0sgzf2258hpac7jtv43j4
type: party
name: Roshan Rao
canonical_name: roshan rao
slug: roshan-rao
---
```

### Category 2: Classification Fields

**In frontmatter** if used for filtering

| Field | Type | Example | Why Frontmatter |
|-------|------|---------|----------------|
| `party_type` | Enum | `Individual`, `Organization` | Filter: "Show all Organizations" |
| `channel_type` | Enum | `text-channel`, `party-channel`, `dm-channel` | Filter: "Show only Party channels" |
| `status` | Enum | `active`, `archived` | Filter: "Show active only" |

**Example**:
```yaml
---
party_type: Individual  # Used to filter: "Show all people"
channel_type: party-channel  # Used to filter: "Show Party channels"
status: active  # Used to filter: "Hide archived"
---
```

**Counter-example** (DO NOT DO):
```yaml
---
industry: Biotechnology  # ❌ BAD - Never used to filter, free-text
rating: Hot  # ❌ BAD - Subjective, changes, not actually used
---
```

### Category 3: Relationship Fields

**Always in frontmatter** - Required for joins and navigation

| Field | Type | Example | Why Frontmatter |
|-------|------|---------|----------------|
| `individual_id` | Wikilink | `[[individuals/roshan-rao]]` | Join to Individual entity |
| `channel_id` | Wikilink | `[[channels/party-roshan-rao]]` | Link to Party's channel |
| `primary_organization` | Wikilink | `[[parties/evolutionaryscale]]` | Relationship to Organization |
| `belongs_to` | Wikilink | `[[parties/roshan-rao]]` | Channel belongs to Party |

**Example**:
```yaml
---
# Relationships (critical!)
individual_id: '[[individuals/roshan-rao]]'
channel_id: '[[channels/party-roshan-rao]]'
primary_organization: '[[parties/evolutionaryscale]]'
---
```

### Category 4: Timestamp Fields

**Always in frontmatter** - Required for sorting and auditing

| Field | Type | Example | Why Frontmatter |
|-------|------|---------|----------------|
| `created_at` | ISO 8601 | `2025-11-01T00:00:00.000000Z` | Sort by creation date |
| `updated_at` | ISO 8601 | `2025-11-01T06:00:00.000000Z` | Sort by last update |
| `last_message_at` | ISO 8601 | `2025-11-01T06:00:00.000000Z` | Sort channels by activity |

**Example**:
```yaml
---
created_at: 2025-11-01T00:00:00.000000Z
updated_at: 2025-11-01T06:00:00.000000Z
last_message_at: 2025-11-01T06:00:00.000000Z
---
```

### Category 5: Aggregates/Counts

**In frontmatter** if used for sorting or filtering

| Field | Type | Example | Why Frontmatter |
|-------|------|---------|----------------|
| `message_count` | Integer | `127` | Sort: "Most active channels" |
| `member_count` | Integer | `5` | Sort: "Largest channels" |
| `unread_count` | Integer | `3` | Filter: "Channels with unread messages" |

**Example**:
```yaml
---
message_count: 127  # Sort by activity
member_count: 5  # Sort by size
unread_count: 3  # Show unread badge
---
```

**Counter-example** (DO NOT DO):
```yaml
---
employee_count: 50  # ❌ BAD - Approximate, outdated quickly
annual_revenue: 5000000  # ❌ BAD - Ballpark estimate, not precise
---
```

## Markdown Fields (Unstructured)

### Category 1: Free-Text Descriptions

**Always in Markdown** - Narrative, contextual information

| Field | Example | Why Markdown |
|-------|---------|--------------|
| Description | "AI research company..." | Free-text, rich formatting |
| Background | "Founded by former Meta AI researchers..." | Narrative, evolves |
| Notes | "Met at conference..." | Constantly updated |
| Summary | "Expert in protein language models..." | Context-dependent |

**Example**:
```markdown
# Roshan Rao

Research scientist at EvolutionaryScale, expert in protein language models.

## Background
Former Meta AI researcher who co-developed the ESM protein language model
family. PhD from Stanford in computational biology. Joined EvolutionaryScale
in January 2024 to lead protein design research.

## Notes
Met Roshan at AAAS 2024 conference. Very approachable and interested in
collaboration. Mentioned they're working on ESM-3 which could integrate
with our platform.
```

### Category 2: Contextual/Nuanced Fields

**In Markdown** - Requires explanation or context

| Field | Frontmatter (Bad) | Markdown (Good) |
|-------|-------------------|-----------------|
| Industry | `industry: Other` | `## Industry\nBiotechnology / AI Research / Computational Biology\n\n_Note: Sits at intersection of biotech and AI..._` |
| Position | `position: Scientist` | `## Current Position\nResearch Scientist at EvolutionaryScale\n- Focus: Protein language models\n- Reports to: Alex Rives` |
| Revenue | `annual_revenue: 5000000` | `## Funding\nSeries A, approximately $100M+ (estimated based on team size and market position)` |

**Example**:
```markdown
## Industry
Biotechnology / AI Research / Computational Biology

The company sits at the intersection of biotech and AI. They're not really
"biotechnology" in the traditional sense - more like a pure AI research lab
that happens to focus on biology. The ESM models are transformers applied
to protein sequences, so it's fundamentally machine learning work.

## Current Position
Research Scientist at EvolutionaryScale
- **Focus**: Protein language models (ESM family)
- **Reports to**: Alex Rives (CTO)
- **Team size**: ~8 researchers
- **Started**: January 2024
- **Previous**: Meta AI (2018-2023)

## Funding
Series A round, approximately $100M+ (estimated based on team size,
office space in SF, and typical Series A valuations for AI companies).
Not publicly disclosed.
```

### Category 3: Lists and Collections

**In Markdown** - Complex, nested, or long lists

| Field | Why Markdown |
|-------|--------------|
| Publications | Complex objects with titles, dates, citations |
| Research Areas | Free-form list, evolves |
| Team Members | Names, roles, context |
| Meetings | Chronological log with notes |
| Action Items | Checklists with context |

**Example**:
```markdown
## Key Publications

1. **Biological structure and function emerge from scaling unsupervised learning to 250 million protein sequences**
   - Journal: Nature (2021)
   - Citations: 2000+
   - Key contribution: Introduced ESM-1b, showed emergent properties at scale
   - Link: https://doi.org/10.1073/pnas.2016239118

2. **Evolutionary-scale prediction of atomic-level protein structure with a language model**
   - Journal: Science (2023)
   - Citations: 500+
   - Key contribution: ESMFold - competitive with AlphaFold2
   - Link: https://doi.org/10.1126/science.ade2574

## Research Areas
- Protein language models (ESM family)
- Evolutionary-scale modeling
- Structural biology and protein design
- Transfer learning for biology
- Large-scale unsupervised learning

## Meeting Notes

### 2025-11-05 - Follow-up Call
Roshan loved the proposal! Moving to next stage. He wants to bring in
Alex Rives (CTO) for technical review.

**Action items:**
- [x] Send proposal (done 2025-11-01)
- [x] Schedule follow-up (done 2025-11-05)
- [ ] Prepare technical demo for Alex
- [ ] Draft partnership agreement

### 2025-11-01 - Initial Outreach
Cold called Roshan to discuss potential collaboration. Very interested
in our protein design platform. Mentioned they're working on ESM-3...
```

### Category 4: Approximate/Outdated Data

**In Markdown** - Not precise, changes frequently

| Field | Why Markdown |
|-------|--------------|
| Employee count | Approximate, outdated quickly |
| Revenue | Ballpark estimate, not precise |
| Market share | Subjective, changes |
| Office size | Rough estimate |

**Example**:
```markdown
## Company Size
- **Employees**: ~50 (as of November 2024)
  - Growing rapidly - was ~30 in January 2024
  - Mostly research scientists and engineers
- **Offices**: San Francisco HQ
  - ~10,000 sq ft in SOMA
  - Lab space for wet-lab validation

## Revenue
Not publicly disclosed. Likely pre-revenue (research phase) or
early revenue from pilot customers. Funded by Series A ($100M+).

_Note: These are estimates based on LinkedIn employee count and
public information. May be outdated._
```

### Category 5: Contact Information

**In Markdown** - Multiple contact methods, context

| Field | Why Markdown |
|-------|--------------|
| Email addresses | Multiple addresses with context |
| Phone numbers | Work vs mobile, international |
| Social profiles | Multiple platforms |
| Addresses | Full addresses with notes |

**Example**:
```markdown
## Contact Information

### Email
- **Work**: roshan@evolutionaryscale.ai (primary)
- **Personal**: roshan.rao@gmail.com (backup)
- **Meta alumni**: roshan@fb.com (inactive, but still monitored)

_Preference: Use work email for business inquiries._

### Social
- **Twitter**: @roshan_rao (active, posts about research)
- **LinkedIn**: linkedin.com/in/roshan-rao
- **GitHub**: github.com/rmrao (check for code examples)
- **Google Scholar**: [profile link]
- **ORCID**: 0000-0001-2345-6789

### Phone
+1 (555) 123-4567 (work - OK to call)

_Note: Roshan prefers email for initial contact. Phone for urgent matters only._

## Office Location
EvolutionaryScale HQ
123 Mission St, Suite 500
San Francisco, CA 94105

_Note: Often works remotely on Fridays._
```

## Real-World Examples

### Example 1: Party (Individual)

**Frontmatter** (10 fields - essential only):
```yaml
---
id: pty_01k8z0sgzf2258hpac7jtv43j4
type: party
name: Roshan Rao
canonical_name: roshan rao
party_type: Individual
slug: roshan-rao
individual_id: '[[individuals/roshan-rao]]'
channel_id: '[[channels/party-roshan-rao]]'
primary_organization: '[[parties/evolutionaryscale]]'
created_at: 2025-11-01T00:00:00.000000Z
updated_at: 2025-11-01T06:00:00.000000Z
---
```

**Markdown** (everything else):
```markdown
# Roshan Rao

Research scientist at EvolutionaryScale, expert in protein language models.

## Industry
Biotechnology / AI Research / Computational Biology

## Current Position
Research Scientist at EvolutionaryScale
- Focus: Protein language models
- Team: ~8 researchers
- Started: January 2024

## Background
- Meta AI (2018-2023)
- Stanford PhD (2018)
- MIT undergrad

## Research Areas
- Protein language models (ESM)
- Structural biology
- Transfer learning for biology

## Key Publications
[... detailed publications with citations ...]

## Contact Information
[... multiple contact methods with preferences ...]

## Meeting Notes
[... chronological log of all meetings ...]

## Action Items
[... current action items with owners ...]
```

### Example 2: Party (Organization)

**Frontmatter** (10 fields):
```yaml
---
id: pty_01k8z0sgyz3wxgtb7k2fc3fcx3
type: party
name: EvolutionaryScale
canonical_name: evolutionaryscale
party_type: Organization
slug: evolutionaryscale
organization_id: '[[organizations/evolutionaryscale]]'
channel_id: '[[channels/party-evolutionaryscale]]'
created_at: 2025-11-01T00:00:00.000000Z
updated_at: 2025-11-01T06:00:00.000000Z
---
```

**Markdown** (everything else):
```markdown
# EvolutionaryScale

AI research company developing protein design tools.

## Industry
Biotechnology / AI Research / Computational Biology

Founded by former Meta AI researchers who created the ESM protein language
models. Positioned at the intersection of AI and biotech.

## Company Details
- **Founded**: 2023
- **Headquarters**: San Francisco, CA
- **Employees**: ~50 (as of Nov 2024)
- **Funding**: Series A, $100M+ (estimated)
- **Website**: https://evolutionaryscale.ai

## Products
- **ESM-3**: Third-generation protein language model
- **Protein Design Platform**: In development, early access for partners

## Key People
- Alex Rives - Co-founder, CTO (formerly Meta AI)
- Roshan Rao - Research Scientist (formerly Meta AI)
- [... more team members ...]

## Competitive Landscape
### Direct Competitors
- **DeepMind**: AlphaFold (structure prediction)
- **Meta AI**: ESM-1/2 (research only, not commercial)
- **Baker Lab**: RoseTTAFold

### Market Position
EvolutionaryScale is the commercial spin-out from Meta AI's ESM research.
Key advantage: Original research team + commercial focus.

## Partnership Opportunities
[... notes on potential collaboration ...]

## Meeting History
[... all meetings with this company ...]
```

### Example 3: TextChannel

**Frontmatter** (13 fields):
```yaml
---
id: tch_01k8z0sgz90e5t8s65e2egwaye
type: text-channel
channel_type: text-channel
name: general
slug: general
description: Main discussion channel
created_at: 2025-11-01T00:00:00.000000Z
created_by: '[[users/admin]]'
is_default: true
is_archived: false
member_count: 5
message_count: 127
last_message_at: 2025-11-01T06:00:00.000000Z
members:
  - id: '[[users/alice]]'
    name: Alice Smith
  - id: '[[users/bob]]'
    name: Bob Johnson
---
```

**Markdown** (everything else):
```markdown
# #general

Welcome to the general channel!

## Purpose
Main discussion area for sales4ce latency testing and general chat.

## Guidelines
- Be respectful and professional
- Stay on topic when possible
- Test latency measurements
- Share interesting findings
- Ask questions - there are no dumb questions!

## AI Instructions

You are an AI assistant in the #general channel.

Provide helpful responses to user questions about:
- sales4ce usage and features
- Latency measurement techniques
- Real-time messaging architecture
- TypeScript and React best practices

Track all latency measurements and provide statistics when asked.

## Channel History

### 2025-11-01 - Channel Created
Channel created by Admin as the default text channel.
Initial members: Alice, Bob.

### 2025-11-01 - First Messages
Alice sent first message: "Testing latency!"
Bob replied: "Looks good!"
127 messages exchanged in first day.

## Pinned Messages
[... important messages pinned for reference ...]

## Resources
- [sales4 Documentation](../docs/INDEX.md)
- [Latency Testing Guide](../docs/PLAN-event-log-architecture.md)
```

## Anti-Patterns to Avoid

### ❌ Anti-Pattern 1: Picklist in Frontmatter

**Bad**:
```yaml
---
industry: Biotechnology  # ❌ Constrained to picklist values
type: Customer  # ❌ Doesn't capture nuance (also prospect? also partner?)
rating: Hot  # ❌ Subjective, changes daily
---
```

**Good**:
```markdown
## Industry
Biotechnology / AI Research / Computational Biology

Positioned at intersection - not pure biotech, more AI research focused on
biology applications.

## Relationship Type
- Current customer (ESM-3 pilot)
- Potential partner (co-development opportunity)
- Former prospect (converted Oct 2024)

## Current Status
**Hot** - Active deal in progress, strong engagement

_Last updated: 2025-11-01 by Alice_
```

### ❌ Anti-Pattern 2: Precise Numbers for Estimates

**Bad**:
```yaml
---
annual_revenue: 5000000  # ❌ Precise number for rough estimate
employee_count: 50  # ❌ Will be outdated next month
---
```

**Good**:
```markdown
## Company Size
- **Employees**: ~50 (as of Nov 2024)
  - Growing rapidly - was ~30 in Jan 2024
  - Expect to hit 100 by end of 2025

## Revenue
Not publicly disclosed. Likely pre-revenue or early revenue phase.
Funded by Series A ($100M+), so revenue not critical yet.

_These are rough estimates - not precise figures._
```

### ❌ Anti-Pattern 3: Complex Nested Objects in Frontmatter

**Bad**:
```yaml
---
contact_methods:
  emails:
    - address: roshan@evolutionaryscale.ai
      type: work
      preferred: true
    - address: roshan.rao@gmail.com
      type: personal
      preferred: false
  phones:
    - number: +1-555-123-4567
      type: work
      preferred: true
  # ... more nested complexity
---
```

**Good**:
```markdown
## Contact Information

### Email (Primary Contact Method)
- **Work**: roshan@evolutionaryscale.ai ⭐ Preferred
- **Personal**: roshan.rao@gmail.com (backup)

_Use work email for business inquiries._

### Phone
- **Work**: +1 (555) 123-4567
- **Mobile**: +1 (555) 987-6543 (emergencies only)

_Prefers email - call only if urgent._
```

### ❌ Anti-Pattern 4: Null-Heavy Frontmatter

**Bad**:
```yaml
---
id: pty_abc
name: Roshan Rao
industry: null  # ❌ Not captured yet
annual_revenue: null  # ❌ Unknown
employee_count: null  # ❌ For individuals!
billing_address: null  # ❌ Not relevant
shipping_address: null  # ❌ Not relevant
fax: null  # ❌ Really?
---
```

**Good**:
```yaml
---
# Only essential fields - no nulls!
id: pty_abc
type: party
name: Roshan Rao
party_type: Individual
# ... only fields with values
---
```

## Migration Checklist

When adding a new field to an entity, ask:

- [ ] **Is this field essential?** (If no → don't add it)
- [ ] **Will I filter/sort by this?** (If no → Markdown)
- [ ] **Is it machine-readable?** (If no → Markdown)
- [ ] **Is it stable?** (If no → Markdown)
- [ ] **Is it a relationship?** (If yes → Frontmatter wikilink)
- [ ] **Is it a timestamp?** (If yes → Frontmatter)
- [ ] **Is it an aggregate count?** (If yes, and used for sorting → Frontmatter)

**When in doubt**: Put it in **Markdown**. You can always promote later.

## Conclusion

**Frontmatter = Minimal, Essential, Queryable**
- Identity fields (id, name, type)
- Classification fields (party_type, channel_type)
- Relationships (wikilinks)
- Timestamps (created_at, updated_at)
- Counts (message_count, member_count)

**Markdown = Rich, Contextual, Flexible**
- Descriptions (free-text)
- Context (nuanced information)
- Lists (publications, meetings)
- Estimates (employee count, revenue)
- Contact info (multiple methods with preferences)

**Result**: Simple schema + Rich content = Best of both worlds! 🎯
