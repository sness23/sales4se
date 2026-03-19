# Entity Relationships Research

**Date:** 2025-11-01
**Source:** `/home/sness/data/dev/doibio/vault/`
**Purpose:** Understand wikilink relationship patterns

## Overview

The doibio vault uses **Obsidian wikilinks** (`[[entity-type/slug]]`) instead of traditional database foreign keys to represent relationships between entities. This creates a **knowledge graph** that works seamlessly with Obsidian and provides bidirectional navigation.

## Wikilink Format

### Basic Syntax

```yaml
# Single reference
party_id: '[[parties/alex-rives]]'

# Multiple references (array)
collaborators:
  - '[[individuals/roshan-rao]]'
  - '[[individuals/demis-hassabis]]'
```

### Components

```
[[entity-type/slug]]
  ├── entity-type: Directory name (e.g., "parties", "individuals")
  └── slug: Filename without .md (e.g., "alex-rives")
```

### Examples

```yaml
# Reference to party
party_id: '[[parties/alex-rives]]'
# Points to: vault/parties/alex-rives.md

# Reference to organization
current_institution: '[[organizations/evolutionaryscale-ai]]'
# Points to: vault/organizations/evolutionaryscale-ai.md

# Reference to opportunity
opportunities:
  - '[[opportunities/esm3-integration]]'
  - '[[opportunities/protein-design-platform]]'
# Points to:
#   - vault/opportunities/esm3-integration.md
#   - vault/opportunities/protein-design-platform.md
```

## Relationship Patterns

### Pattern 1: Parent-Child (Up-References)

**Child entity references parent:**

```yaml
# File: vault/individuals/alex-rives.md
---
id: ind_01k8z0sgz50c3jhq448eepe10c
type: individual
name: Alex Rives
party_id: '[[parties/alex-rives]]'  # Links UP to parent
person_given_name: Alex
person_family_name: Rives
---
```

**Why Up-References?**
- Child knows its parent
- Parent doesn't list all children (avoids updates)
- Obsidian backlinks show children automatically

### Pattern 2: Hub-and-Spoke

**Central hub links to all related entities:**

```yaml
# File: vault/researcher-profiles/alex-rives-researcher-profile.md
---
id: rsp_01k8z0sgz7f349bc9rvvcyws80
type: researcher-profile
name: Alex Rives

# Core identity
party_id: '[[parties/alex-rives]]'
individual_id: '[[individuals/alex-rives]]'

# Institution
current_institution: '[[organizations/evolutionaryscale-ai]]'
current_position: Research Scientist

# External profiles
orcid_profile: '[[orcid-profiles/alex-rives]]'
scholar_profile: '[[scholars/alex-rives]]'
github_profile: '[[github-profiles/alexrives]]'
pubmed_profile: '[[pubmed-profiles/alex-rives]]'
linkedin_profile: '[[linkedin-profiles/alex-rives]]'

# CRM links
contact: '[[contacts/alex-rives]]'
account: '[[accounts/evolutionaryscale]]'
---
```

**ResearcherProfile as Intelligence Hub:**
- Aggregates all data sources
- Single source of truth for researcher
- All external profiles link back to hub
- Easy to find all related entities

### Pattern 3: Peer References

**Entities at same level reference each other:**

```yaml
# File: vault/opportunities/esm3-integration.md
---
id: opp_01k8z0sh033xbq5rebxv2vsw8v
type: opportunity
name: ESM3 Protein Design Platform Integration

# Peer references
account: '[[accounts/evolutionaryscale]]'
contact: '[[contacts/alex-rives]]'
owner: '[[users/sales-rep-1]]'

stage: Proposal/Price Quote
amount: 50000
close_date: 2025-12-31
---
```

### Pattern 4: Many-to-Many

**Array of wikilinks:**

```yaml
# File: vault/researcher-profiles/alex-rives-researcher-profile.md
---
collaborators:
  - '[[individuals/roshan-rao]]'
  - '[[individuals/demis-hassabis]]'
  - '[[individuals/john-jumper]]'

publications:
  - '[[publications/esm2-paper]]'
  - '[[publications/esmfold-paper]]'
  - '[[publications/protein-language-models]]'
---
```

### Pattern 5: Nested References

**Object with multiple wikilinks:**

```yaml
# File: vault/activities/meeting-2025-11-01.md
---
type: activity
activity_type: Meeting
subject: ESM3 Demo

participants:
  - entity: '[[contacts/alex-rives]]'
    role: Attendee
  - entity: '[[users/sales-rep-1]]'
    role: Organizer

related_to:
  opportunity: '[[opportunities/esm3-integration]]'
  account: '[[accounts/evolutionaryscale]]'
---
```

## Bidirectional Navigation

### Obsidian Backlinks

When you open `parties/alex-rives.md`, Obsidian automatically shows:

**Backlinks panel:**
```
Referenced in:
- individuals/alex-rives.md
- researcher-profiles/alex-rives-researcher-profile.md
- contacts/alex-rives.md
- activities/meeting-2025-11-01.md
- opportunities/esm3-integration.md
```

**No manual maintenance** - backlinks are computed automatically!

### Graph View

Obsidian's graph view visualizes relationships:

```
┌──────────────────┐
│  parties/        │
│  alex-rives      │◄─────┐
└──────────────────┘      │
         ▲                │
         │                │
         │                │
┌────────┴────────┐  ┌────┴───────────────┐
│  individuals/   │  │  researcher-       │
│  alex-rives     │  │  profiles/         │
└─────────────────┘  │  alex-rives-...    │
                     └────────────────────┘
                              ▲
                              │
                     ┌────────┴────────┐
                     │  organizations/ │
                     │  evolutionary...│
                     └─────────────────┘
```

## Resolving Wikilinks

### From Wikilink to Entity

**Step 1: Parse wikilink**
```typescript
const wikilink = '[[parties/alex-rives]]';
const match = wikilink.match(/\[\[([^\/]+)\/([^\]]+)\]\]/);

const entityType = match[1];  // "parties"
const slug = match[2];        // "alex-rives"
```

**Step 2: Construct file path**
```typescript
const filePath = `vault/${entityType}/${slug}.md`;
// vault/parties/alex-rives.md
```

**Step 3: Read entity**
```typescript
import * as fs from 'fs';
import matter from 'gray-matter';

const content = fs.readFileSync(filePath, 'utf-8');
const parsed = matter(content);
const entity = parsed.data;
```

### From Entity to Wikilink

```typescript
function toWikilink(entityType: string, slug: string): string {
  return `[[${entityType}/${slug}]]`;
}

// Usage
const link = toWikilink('parties', 'alex-rives');
// "[[parties/alex-rives]]"
```

### Extracting ID from Wikilink

```typescript
function extractId(wikilink: string, db: Database): string | null {
  const match = wikilink.match(/\[\[([^\/]+)\/([^\]]+)\]\]/);
  if (!match) return null;

  const [_, entityType, slug] = match;

  // Query SQLite cache for ID
  const result = db.query(`
    SELECT id FROM ${entityType} WHERE slug = ?
  `, [slug]);

  return result?.id || null;
}
```

## Comparison to Foreign Keys

| Aspect | Wikilinks | Foreign Keys |
|--------|-----------|--------------|
| **Format** | `[[parties/alex-rives]]` | `pty_01k8z0sgz...` |
| **Human-readable** | Yes | No |
| **Click-through** | Yes (in Obsidian) | No |
| **Backlinks** | Automatic | Manual |
| **Rename entity** | Update slug in one place | Update all FKs |
| **Graph view** | Built-in | Requires tool |
| **Query** | Parse then lookup | Direct join |
| **Type safety** | Entity type in link | Separate table |
| **Referential integrity** | Manual | Automatic (DB) |

## Denormalization Strategy

### Store Both ID and Name

```yaml
# Denormalize for performance
current_institution: '[[organizations/evolutionaryscale-ai]]'
current_institution_name: EvolutionaryScale

# Why denormalize?
# - Display name without loading linked entity
# - Faster queries
# - Still have wikilink for navigation
```

### Example: Opportunity

```yaml
---
id: opp_01k8z0sh033xbq5rebxv2vsw8v
name: ESM3 Integration

# Wikilinks (for navigation)
account: '[[accounts/evolutionaryscale]]'
contact: '[[contacts/alex-rives]]'

# Denormalized names (for display)
account_name: EvolutionaryScale
contact_name: Alex Rives

# Denormalized for queries
contact_email: alex@evolutionaryscale.ai
account_industry: Biotechnology
---
```

## Referential Integrity

### No Automatic Enforcement

Unlike databases, wikilinks don't enforce referential integrity:

**Broken link example:**
```yaml
party_id: '[[parties/alex-rivess]]'  # Typo! File doesn't exist
```

**Obsidian shows:** Grayed-out link (not found)

### Manual Validation

**Option 1: Pre-commit Hook**
```bash
# .git/hooks/pre-commit
#!/bin/bash

# Find all wikilinks
# Check if target files exist
# Fail commit if broken links found
```

**Option 2: Validation Script**
```typescript
function validateWikilinks(vaultPath: string): string[] {
  const brokenLinks: string[] = [];

  // Read all .md files
  const files = findMarkdownFiles(vaultPath);

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf-8');
    const wikilinks = extractWikilinks(content);

    for (const link of wikilinks) {
      const targetPath = resolveWikilink(link, vaultPath);
      if (!fs.existsSync(targetPath)) {
        brokenLinks.push(`${file}: ${link} -> ${targetPath}`);
      }
    }
  }

  return brokenLinks;
}
```

## Cascading Updates

### Rename Entity

**Problem:** Entity slug changes
```
OLD: vault/parties/alex-rives.md
NEW: vault/parties/alexander-rives.md
```

**Solution 1: Update all wikilinks** (manual or script)
```yaml
# Before
party_id: '[[parties/alex-rives]]'

# After
party_id: '[[parties/alexander-rives]]'
```

**Solution 2: Use ID-based wikilinks**
```yaml
# Before
party_id: '[[parties/pty_01k8z0sgz42b4r6q43c0ceczqr]]'

# After (same - ID doesn't change)
party_id: '[[parties/pty_01k8z0sgz42b4r6q43c0ceczqr]]'
```

**Trade-off:**
- Slug-based: Human-readable, requires updates on rename
- ID-based: Stable, not human-readable

**Recommendation:** Use slug-based, rarely rename entities

### Delete Entity

**Problem:** Entity deleted, wikilinks become broken

**Solution 1: Archive instead of delete**
```yaml
# Mark as deleted/archived
status: archived
archived_at: 2025-11-01T06:00:00Z
```

**Solution 2: Find and update references**
```typescript
function findReferences(entityType: string, slug: string, vaultPath: string): string[] {
  const wikilink = `[[${entityType}/${slug}]]`;
  const references: string[] = [];

  const files = findMarkdownFiles(vaultPath);
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf-8');
    if (content.includes(wikilink)) {
      references.push(file);
    }
  }

  return references;
}
```

## Application to sales4

### TextChannel Relationships

```yaml
# vault/text-channels/general.md
---
id: tch_01k8z0sgz90e5t8s65e2egwaye
type: text-channel
name: general
created_by: '[[users/admin]]'
members:
  - '[[users/alice]]'
  - '[[users/bob]]'
  - '[[users/charlie]]'
---
```

### DirectMessage Relationships

```yaml
# vault/direct-messages/dm-{uuid}.md
---
id: dm_01k8z0sgza1f6u9t76f3fhxbzf
type: direct-message
participants:
  - '[[users/alice]]'
  - '[[ai-assistants/codex]]'
created_by: '[[users/alice]]'
---
```

### Message Relationships

```yaml
# vault/messages/msg-{uuid}.md
---
id: msg_01k8z0sgzb2g7v0u87g4giycag
type: message
channel: '[[text-channels/general]]'
author: '[[users/alice]]'
reply_to: '[[messages/msg-{parent-uuid}]]'  # Optional
mentions:
  - '[[users/bob]]'
  - '[[users/charlie]]'
---
```

### User Relationships

```yaml
# vault/users/alice.md
---
id: usr_01k8z0sgz60d4s7r54d1dfvzxz
type: user
username: alice
display_name: Alice Smith

# DM relationships
dm_channels:
  - '[[direct-messages/dm-{uuid-1}]]'
  - '[[direct-messages/dm-{uuid-2}]]'

# Text channel memberships
text_channels:
  - '[[text-channels/general]]'
  - '[[text-channels/engineering]]'
---
```

## Best Practices

### 1. Always Quote Wikilinks in YAML

```yaml
# Good
party_id: '[[parties/alex-rives]]'

# Bad (YAML parse error)
party_id: [[parties/alex-rives]]
```

### 2. Use Entity Type Prefix in Link

```yaml
# Good (clear entity type)
account: '[[accounts/evolutionaryscale]]'

# Bad (ambiguous)
account: '[[evolutionaryscale]]'
```

### 3. Denormalize Display Names

```yaml
# Good (fast display)
account: '[[accounts/evolutionaryscale]]'
account_name: EvolutionaryScale

# OK but slower
account: '[[accounts/evolutionaryscale]]'
# Must load account to get name
```

### 4. Validate Links Before Commit

Use pre-commit hook or CI to check for broken wikilinks.

### 5. Archive Instead of Delete

```yaml
status: archived
archived_at: 2025-11-01T06:00:00Z
archived_reason: Duplicate entry
```

## Conclusion

Wikilinks provide a **human-readable, graph-based relationship model** that:
- Works seamlessly with Obsidian
- Enables bidirectional navigation via backlinks
- Creates visual knowledge graphs
- Maintains human readability
- Trades referential integrity for flexibility

For sales4, wikilinks enable:
- Channel → Users (members)
- Message → User (author)
- Message → Channel
- DM → Users (participants)
- User → Channels (memberships)

All with automatic backlinks and graph visualization in Obsidian.
