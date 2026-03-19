# Entity Storage Research

**Date:** 2025-11-01
**Source:** `/home/sness/data/dev/doibio/vault/`
**Purpose:** Understand how entities are stored as Markdown + YAML frontmatter

## Overview

Entities in the doibio vault are stored as **individual Markdown files** with **YAML frontmatter** for structured data and **Markdown body** for human notes. This hybrid format enables both machine processing and human editing.

## File Format

### Basic Structure

```markdown
---
# YAML Frontmatter (structured data)
id: rsp_01k8z0sgz7f349bc9rvvcyws80
type: researcher-profile
name: Alex Rives
created_at: 2025-11-01T05:30:00.000000Z
---
# Markdown Body (human notes)

## Notes
- Additional context
- Free-form documentation
```

### Complete Example: ResearcherProfile

```markdown
---
id: rsp_01k8z0sgz7f349bc9rvvcyws80
type: researcher-profile
name: Alex Rives
party_id: '[[parties/alex-rives]]'
individual_id: '[[individuals/alex-rives]]'
current_institution: '[[organizations/evolutionaryscale-ai]]'
current_institution_name: EvolutionaryScale
current_position: Research Scientist
orcid_profile: '[[orcid-profiles/alex-rives]]'
scholar_profile: '[[scholars/alex-rives]]'
github_profile: '[[github-profiles/alexrives]]'
pubmed_profile: '[[pubmed-profiles/alex-rives]]'
primary_email: alex@evolutionaryscale.ai
h_index: 25
citation_count: 3500
publications_count: 45
research_areas:
  - Computational Biology
  - Protein Language Models
  - Machine Learning
funding_history:
  - source: NIH
    amount: 500000
    year: 2023
lead_score: 95
lead_temperature: Hot
engagement_level: High
last_contact_date: 2025-10-15
created_at: 2025-11-01T05:30:00.000000Z
updated_at: 2025-11-01T05:30:00.000000Z
---
# Alex Rives - Researcher Profile

## Background
Research scientist at EvolutionaryScale, previously at Meta AI Research. Expert in protein language models and computational biology.

## Key Publications
1. **ESM-2 and ESMFold** - Breakthrough in protein structure prediction
2. **Biological Structure and Function Emerge from Scaling** - Nature 2021
3. **Language models of protein sequences** - PNAS 2020

## Research Interests
- Protein design using machine learning
- Large-scale protein language models
- Applications of AI to drug discovery
- Computational approaches to biology

## Contact History
- 2025-10-15: Email exchange about ESM3 integration
- 2025-09-20: Demo of protein design platform
- 2025-08-10: Initial outreach via LinkedIn

## Opportunities
- **ESM3 Integration** - $50k opportunity, Proposal stage
- Potential collaboration on protein design tools

## Notes
- Very responsive to technical discussions
- Interested in commercial applications of ESM models
- May be decision maker for protein design platform purchase
- Follow up on ESM3 integration proposal by end of month
```

## Frontmatter Data Types

### Primitives

```yaml
# String
name: Alex Rives
email: alex@evolutionaryscale.ai

# Number
h_index: 25
citation_count: 3500

# Boolean
is_active: true
is_verified: false

# Null
middle_name: null

# ISO Date (string)
created_at: 2025-11-01T05:30:00.000000Z
last_contact_date: 2025-10-15
```

### Arrays

```yaml
# Array of strings
research_areas:
  - Computational Biology
  - Protein Language Models
  - Machine Learning

# Array of numbers
years_active:
  - 2018
  - 2019
  - 2020
  - 2021

# Array of objects
funding_history:
  - source: NIH
    amount: 500000
    year: 2023
  - source: NSF
    amount: 300000
    year: 2022
```

### Objects

```yaml
# Nested object
contact_info:
  email: alex@evolutionaryscale.ai
  phone: +1-555-123-4567
  linkedin: linkedin.com/in/alexrives

# Multiple nested objects
social_profiles:
  twitter:
    handle: '@alexrives'
    followers: 5000
  github:
    username: alexrives
    repositories: 23
```

### Wikilinks (Relationships)

```yaml
# Single reference
party_id: '[[parties/alex-rives]]'

# Multiple references
collaborators:
  - '[[individuals/roshan-rao]]'
  - '[[individuals/demis-hassabis]]'

# Nested reference
current_institution: '[[organizations/evolutionaryscale-ai]]'
department: '[[departments/research]]'
```

## Filename Conventions

### Slugification

**Rule:** Lowercase, hyphenated, alphanumeric only

```typescript
function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
```

**Examples:**
- `Alex Rives` → `alex-rives.md`
- `EvolutionaryScale AI` → `evolutionaryscale-ai.md`
- `ESM3 Integration` → `esm3-integration.md`
- `H-Index Score` → `h-index-score.md`

### Filename Patterns

**Pattern 1: Simple Name**
```
individuals/alex-rives.md
organizations/evolutionaryscale-ai.md
```

**Pattern 2: Name + Type Suffix**
```
researcher-profiles/alex-rives-researcher-profile.md
organization-profiles/evolutionaryscale-ai-organization-profile.md
```

**Pattern 3: ID-Based (Rare)**
```
_temp/rsp_01k8z0sgz7f349bc9rvvcyws80.md
```

**Preferred:** Pattern 1 or 2 (human-readable slugs)

### Collision Handling

If two entities have the same slug, append a counter:
```
contacts/john-smith.md
contacts/john-smith-2.md
contacts/john-smith-3.md
```

Or use a disambiguator:
```
contacts/john-smith-meta.md
contacts/john-smith-google.md
```

## Directory Organization

### One Directory Per Entity Type

```
vault/
├── individuals/
│   ├── alex-rives.md
│   ├── roshan-rao.md
│   └── demis-hassabis.md
├── organizations/
│   ├── evolutionaryscale-ai.md
│   ├── meta-ai.md
│   └── deepmind.md
├── researcher-profiles/
│   ├── alex-rives-researcher-profile.md
│   ├── roshan-rao-researcher-profile.md
│   └── demis-hassabis-researcher-profile.md
└── opportunities/
    ├── esm3-integration.md
    ├── protein-design-platform.md
    └── drug-discovery-collaboration.md
```

**Benefits:**
- Easy to browse entities of same type
- Obsidian shows folder hierarchy
- File count per directory manageable
- Clear separation of concerns

### Subdirectories (Rare)

Only used for special cases:
```
vault/
├── _schemas/           # Special: Schemas
├── _logs/             # Special: Logs
├── _indexes/          # Special: Indexes
└── blog/              # Regular entity type
    ├── 2025/          # Subdirectory by year
    │   ├── 01/        # Subdirectory by month
    │   │   ├── post-1.md
    │   │   └── post-2.md
    │   └── 02/
    │       └── post-3.md
    └── 2024/
        └── ...
```

**Generally avoid subdirectories** for entity types - keep flat structure.

## Required vs Optional Fields

### Required Fields (All Entities)

```yaml
id: rsp_01k8z0sgz7f349bc9rvvcyws80  # ULID with prefix (REQUIRED)
type: researcher-profile               # Entity type (REQUIRED)
name: Alex Rives                       # Display name (REQUIRED)
```

### Common Optional Fields

```yaml
created_at: 2025-11-01T05:30:00.000000Z
updated_at: 2025-11-01T05:30:00.000000Z
created_by: usr_01k8z0sgz60d4s7r54d1dfvzxz
updated_by: usr_01k8z0sgz60d4s7r54d1dfvzxz
status: active
tags:
  - important
  - follow-up
```

### Entity-Specific Fields

Each entity type has its own schema defining required/optional fields.

**Example: ResearcherProfile**
```yaml
# Required
id: rsp_...
type: researcher-profile
name: Alex Rives

# Optional but recommended
party_id: '[[parties/alex-rives]]'
current_institution: '[[organizations/...]]'
current_position: Research Scientist
h_index: 25

# Optional
orcid_profile: '[[orcid-profiles/...]]'
research_areas: [...]
lead_score: 95
```

## File Size Considerations

### Frontmatter Size
- **Typical:** 500-2000 bytes
- **Maximum:** ~10KB (YAML parser limit)
- **Recommendation:** Keep frontmatter focused on structured data

### Body Size
- **Typical:** 1-5 KB of Markdown notes
- **Maximum:** No hard limit (Git LFS for very large files)
- **Recommendation:** Keep notes concise, link to external docs for large content

### Total File Size
- **Target:** < 50 KB per file
- **Acceptable:** < 500 KB per file
- **Too Large:** > 1 MB (split into multiple entities)

## Special Characters in YAML

### Quoting Rules

**Strings with special characters need quotes:**
```yaml
# Colons - MUST quote
party_id: '[[parties/alex-rives]]'
url: 'https://example.com'

# Hashes - MUST quote if starts with #
tag: '#research'
channel: '#general'

# At signs - OK without quotes
email: alex@evolutionaryscale.ai

# Brackets - MUST quote
link: '[[some-page]]'

# Quotes within strings - use single quotes around, double inside
description: 'He said "hello"'

# Or escape
description: "He said \"hello\""
```

**Numbers as strings:**
```yaml
# Will be parsed as number
zip_code: 12345

# Force string
zip_code: '12345'
```

### Multiline Strings

**Literal block (preserves newlines):**
```yaml
notes: |
  This is line 1
  This is line 2
  This is line 3
```

**Folded block (joins lines):**
```yaml
description: >
  This long description
  will be folded into
  a single line.
```

## Parsing Entities

### Using gray-matter (Node.js)

```typescript
import * as fs from 'fs';
import matter from 'gray-matter';

// Read file
const filePath = 'vault/researcher-profiles/alex-rives-researcher-profile.md';
const content = fs.readFileSync(filePath, 'utf-8');

// Parse frontmatter + body
const parsed = matter(content);

// Access frontmatter
const frontmatter = parsed.data;
console.log(frontmatter.id);           // rsp_01k8z0sgz7f349bc9rvvcyws80
console.log(frontmatter.name);         // Alex Rives
console.log(frontmatter.h_index);      // 25

// Access body
const body = parsed.content;
console.log(body);  // # Alex Rives - Researcher Profile\n\n## Background\n...

// Reconstruct file
const reconstructed = matter.stringify(body, frontmatter);
fs.writeFileSync(filePath, reconstructed, 'utf-8');
```

### Type Safety (TypeScript)

```typescript
interface ResearcherProfile {
  id: string;
  type: 'researcher-profile';
  name: string;
  party_id?: string;
  individual_id?: string;
  current_institution?: string;
  current_position?: string;
  h_index?: number;
  citation_count?: number;
  research_areas?: string[];
  lead_score?: number;
  lead_temperature?: 'Cold' | 'Warm' | 'Hot';
  created_at?: string;
  updated_at?: string;
}

// Parse with type safety
const parsed = matter(content);
const profile: ResearcherProfile = parsed.data as ResearcherProfile;

// Now TypeScript knows the shape
if (profile.lead_score && profile.lead_score > 80) {
  console.log(`High-value lead: ${profile.name}`);
}
```

## Editing Entities

### Manual Edit (Obsidian or Text Editor)

1. Open `vault/researcher-profiles/alex-rives-researcher-profile.md`
2. Edit frontmatter:
   ```yaml
   lead_score: 95  # Changed from 90
   ```
3. Edit body:
   ```markdown
   ## Notes
   - Updated lead score based on recent engagement
   ```
4. Save file
5. Worker syncs changes to SQLite automatically

### Programmatic Edit

```typescript
import * as fs from 'fs';
import matter from 'gray-matter';

// Read
const filePath = 'vault/researcher-profiles/alex-rives-researcher-profile.md';
const content = fs.readFileSync(filePath, 'utf-8');
const parsed = matter(content);

// Update frontmatter
parsed.data.lead_score = 95;
parsed.data.lead_temperature = 'Hot';
parsed.data.updated_at = new Date().toISOString();

// Update body (optional)
parsed.content += '\n\n## Update\n- Increased lead score after demo\n';

// Write back
const updated = matter.stringify(parsed.content, parsed.data);
fs.writeFileSync(filePath, updated, 'utf-8');

console.log('Updated researcher profile');
```

## Best Practices

### 1. Keep Frontmatter Structured
- Use frontmatter for **queryable data**
- Use body for **human context**

**Good:**
```yaml
---
h_index: 25
citation_count: 3500
---
# Alex Rives

Alex has published extensively in computational biology...
```

**Bad:**
```yaml
---
bio: Alex has published extensively in computational biology and has an h-index of 25 with 3500 citations...
---
```

### 2. Use Consistent Field Names
```yaml
# Good: Consistent
created_at: 2025-11-01T05:30:00Z
updated_at: 2025-11-01T06:00:00Z

# Bad: Inconsistent
createdAt: 2025-11-01T05:30:00Z
updated: 2025-11-01T06:00:00Z
```

### 3. Quote Wikilinks
```yaml
# Always quote wikilinks
party_id: '[[parties/alex-rives]]'

# Not
party_id: [[parties/alex-rives]]  # YAML parse error
```

### 4. Use Arrays for Lists
```yaml
# Good
research_areas:
  - Computational Biology
  - Machine Learning

# Bad (string)
research_areas: Computational Biology, Machine Learning
```

### 5. ISO Dates for Timestamps
```yaml
# Good
created_at: 2025-11-01T05:30:00.000000Z

# Acceptable
created_at: 2025-11-01T05:30:00Z

# Bad
created_at: 11/01/2025
created_at: Nov 1, 2025
```

### 6. Normalize Boolean Values
```yaml
# Good
is_active: true
is_verified: false

# Bad
is_active: yes
is_verified: no
```

## Application to sales4

### TextChannel Entity

```markdown
---
id: tch_01k8z0sgz90e5t8s65e2egwaye
type: text-channel
name: general
slug: general
description: Main discussion channel for sales4ce
created_at: 2025-11-01T00:00:00.000000Z
created_by: '[[users/admin]]'
is_default: true
member_count: 5
last_message_at: 2025-11-01T06:00:00.000000Z
---
# #general

Welcome to the general channel! This is the main discussion area for the sales4ce community.

## Purpose
- General discussions about sales4ce
- Testing latency measurements
- Asking questions
- Sharing findings

## Guidelines
- Be respectful and helpful
- Stay on topic
- Use code blocks for code snippets
```

### DirectMessage Entity

```markdown
---
id: dm_01k8z0sgza1f6u9t76f3fhxbzf
type: direct-message
participants:
  - '[[users/alice]]'
  - '[[ai-assistants/codex]]'
created_at: 2025-11-01T05:30:00.000000Z
created_by: '[[users/alice]]'
ai_model: command-a-03-2025
message_count: 42
last_message_at: 2025-11-01T06:45:00.000000Z
---
# DM: Alice ↔ Codex

AI assistant conversation focused on React development.

## Context
- Codex is specialized in React, TypeScript, and Node.js
- User is building a real-time latency testing framework
```

### Message Entity

```markdown
---
id: msg_01k8z0sgzb2g7v0u87g4giycag
type: message
channel: '[[text-channels/general]]'
author: '[[users/alice]]'
content: Hello everyone!
timestamp: 2025-11-01T06:00:00.000000Z
e2e_latency_us: 1250
server_processing_us: 45
rtl_based_e2e_us: 980
---
# Message: alice in #general

Hello everyone!
```

## Conclusion

The Markdown + YAML frontmatter format provides:
- **Structure** via YAML for machine processing
- **Context** via Markdown for human understanding
- **Flexibility** to add custom fields
- **Readability** for both humans and AI
- **Version control** via Git
- **Tool compatibility** with Obsidian, text editors, etc.

This format is ideal for sales4ce entities where we need both structured channel data and human-readable context/instructions.
