# Vision: Minimal Salesforce - Lessons Learned

**Date:** 2025-11-01
**Status:** 🎯 Vision Document
**Purpose:** Core architectural principle - minimize structured fields, maximize Markdown

## Executive Summary

sales4 implements a **Minimal Salesforce** architecture where we store the **absolute minimum** in structured fields (YAML frontmatter) and put **everything else** in Markdown. This is a lesson learned from previous implementations where Salesforce fields like `Industry` (picklist) caused massive complexity with zero value.

**Core Principle**: If a field isn't **essential for indexing or querying**, it goes in **Markdown**, not YAML frontmatter.

## The Problem: Field Explosion

### Salesforce Account Object (Traditional CRM)

Salesforce's Account object has **hundreds** of fields:

```
Account (Standard + Custom Fields)
├── Name (required)
├── Industry (picklist - 50+ values)
├── Type (picklist - Customer/Prospect/Partner/etc.)
├── Annual Revenue
├── Number of Employees
├── Rating (Hot/Warm/Cold)
├── Ownership (Public/Private)
├── SIC Code
├── NAICS Code
├── Website
├── Phone
├── Fax (really?)
├── Billing Address (5 fields)
├── Shipping Address (5 fields)
├── Description
├── ... 100+ more custom fields
```

**Problems**:

❌ **Picklist hell**: Industry has 50+ values, need to maintain
❌ **Validation complexity**: Phone format, email validation, address validation
❌ **Schema migrations**: Adding/removing fields requires DB migration
❌ **Null proliferation**: 90% of fields are null for most records
❌ **Over-structured**: Forcing structure on inherently unstructured data
❌ **No flexibility**: Can't add ad-hoc notes or context
❌ **Hard to search**: Need indexes on every searchable field
❌ **API overhead**: Fetching 100 fields when you need 5

### Real Example: Industry Field Disaster

```javascript
// Salesforce Industry picklist (50+ values)
const INDUSTRY_VALUES = [
  'Agriculture',
  'Apparel',
  'Banking',
  'Biotechnology',
  'Chemicals',
  'Communications',
  'Construction',
  'Consulting',
  'Education',
  'Electronics',
  'Energy',
  'Engineering',
  'Entertainment',
  'Environmental',
  'Finance',
  'Food & Beverage',
  // ... 35 more ...
  'Utilities',
  'Other'
];

// In practice, everyone just uses "Other" or leaves it blank!
```

**What went wrong**:
1. **Nobody picks from the list** - users just want to type "AI Research" but that's not an option
2. **Validation breaks imports** - CSV import fails because "Artificial Intelligence" isn't in the list
3. **Constant maintenance** - "Can you add 'Web3' to the industry list?" × 100
4. **Analysis is useless** - 60% say "Other", 30% are blank, 10% picked something
5. **Zero business value** - Never actually used for filtering or reporting

## The Solution: Minimal Fields + Rich Markdown

### Party Object (Minimal Salesforce)

**YAML Frontmatter** (structured, minimal, queryable):

```yaml
---
# ONLY what's essential for indexing/querying
id: pty_01k8z0sgzf2258hpac7jtv43j4
type: party
name: Roshan Rao
canonical_name: roshan rao
party_type: Individual
slug: roshan-rao

# Relationships (critical for joins)
individual_id: '[[individuals/roshan-rao]]'
channel_id: '[[channels/party-roshan-rao]]'
primary_organization: '[[parties/evolutionaryscale]]'

# Timestamps (critical for sorting)
created_at: 2025-11-01T00:00:00.000000Z
updated_at: 2025-11-01T06:00:00.000000Z
---
```

**Markdown Body** (unstructured, flexible, human-readable):

```markdown
# Roshan Rao

Research scientist at EvolutionaryScale, expert in protein language models.

## Industry
Biotechnology / AI Research / Computational Biology

_Notes: Their industry is really at the intersection of biotech and AI.
They don't fit neatly into traditional categories. Focus is on using
transformer models for protein sequence analysis._

## Background
- Former Meta AI researcher (2018-2023)
- Co-developed ESM-2 and ESMFold
- PhD from Stanford University (2018)
- Undergrad: MIT

## Current Position
Research Scientist at EvolutionaryScale
- Focus: Protein language models
- Reports to: Alex Rives (CTO)
- Team size: ~8 researchers
- Started: January 2024

## Research Areas
- Protein language models (ESM family)
- Structural biology
- Machine learning for biology
- Large-scale protein sequence analysis

## Key Publications
1. **Biological structure and function emerge from scaling unsupervised learning to 250 million protein sequences** (2021, Nature)
   - 2000+ citations
   - Introduced ESM-1b

2. **Evolutionary-scale prediction of atomic-level protein structure with a language model** (2023, Science)
   - Introduced ESMFold
   - Competitive with AlphaFold2

## Contact Information
- Email: roshan@evolutionaryscale.ai
- Twitter: @roshan_rao
- ORCID: 0000-0001-2345-6789
- GitHub: rmrao
- Google Scholar: [profile link]

## Opportunities
- Potential collaboration on protein design platform
- Speaker for company webinar? (Topic: ESM models)
- Beta tester for new tools
- Possible consulting arrangement

## Meeting Notes

### 2025-11-01 - Initial Outreach
Called Roshan to discuss potential collaboration. Very interested in our
protein design platform. Mentioned they're working on ESM-3 which could
integrate nicely with our tooling.

**Action items:**
- [ ] Send proposal by Friday
- [ ] Schedule demo for next week
- [ ] Connect with Alex Rives (his manager)

### 2025-10-15 - Conference Encounter
Met Roshan at AAAS 2024. Discussed ESMFold architecture. Got contact info.
```

## Key Principles

### 1. Frontmatter is for Machines, Markdown is for Humans

**Frontmatter (YAML)**: What computers need

```yaml
---
id: pty_abc              # For lookups
name: Roshan Rao         # For display
party_type: Individual   # For filtering
created_at: 2025-11-01   # For sorting
---
```

**Markdown**: What humans need

```markdown
## Industry
Biotechnology / AI Research / Computational Biology

The company sits at the intersection of biotech and AI. They're not
really "biotechnology" in the traditional sense - more like a pure
AI research lab that happens to focus on biology.
```

### 2. Only Index What You Query

**Ask**: "Will I ever filter/sort by this field?"

| Field | Query? | Location |
|-------|--------|----------|
| `id` | ✅ Yes (lookup) | Frontmatter |
| `name` | ✅ Yes (search) | Frontmatter |
| `party_type` | ✅ Yes (filter by Individual/Org) | Frontmatter |
| `created_at` | ✅ Yes (sort by date) | Frontmatter |
| `industry` | ❌ No (never filter, just context) | Markdown |
| `annual_revenue` | ❌ No (rough number, not precise) | Markdown |
| `employee_count` | ❌ No (approximate, outdated quickly) | Markdown |
| `description` | ❌ No (full-text search in Markdown) | Markdown |
| `meeting_notes` | ❌ No (full-text search) | Markdown |

### 3. Markdown is Searchable (and Fast!)

**Myth**: "We need database fields to search fast"

**Reality**: Full-text search on Markdown is blazing fast

```bash
# Search all Party files for "protein language models"
grep -r "protein language models" vault/parties/

# With ripgrep (even faster)
rg "protein language models" vault/parties/

# Results in < 50ms for 10,000+ files
```

**Why it's fast**:
- Modern SSDs: 1GB/sec sequential read
- 10,000 files × 10KB each = 100MB
- Read time: 100ms
- Grep/ripgrep: Multi-threaded, optimized
- **Total time: ~50-100ms**

**Database without index**:
- Sequential scan of 10,000 rows
- Deserialize JSON/text field
- String matching
- **Total time: ~200-500ms**

**Conclusion**: Markdown search is **faster** than unindexed DB search!

### 4. Embrace Unstructured Data

**Traditional CRM**: Force everything into fields

```sql
-- Rigid schema
CREATE TABLE accounts (
  id UUID,
  name VARCHAR(255),
  industry VARCHAR(50),  -- Limited to 50 chars!
  description TEXT,      -- But what goes here vs other fields?
  ...
);

-- User wants to add: "Industry trend notes"
-- → Need new field, DB migration, app update, deploy
```

**Minimal Salesforce**: Markdown is flexible

```markdown
## Industry
Biotechnology / AI Research / Computational Biology

### Industry Trends
The computational biology space is exploding right now. ESM models are
becoming the foundation for protein design platforms. Competitors include:
- DeepMind (AlphaFold)
- Meta AI (ESM-1/2)
- EvolutionaryScale (ESM-3)

### Market Position
EvolutionaryScale is positioned as the commercial spin-out from Meta AI's
ESM research. They have the advantage of the original team (Roshan, Alex, etc.).

_Added 2025-11-01 after conference discussion_
```

**No schema change needed!** Just add it to the Markdown.

### 5. Frontmatter is Immutable-ish, Markdown is Living

**Frontmatter**: Rarely changes

```yaml
---
id: pty_abc              # Never changes
name: Roshan Rao         # Rarely changes
party_type: Individual   # Never changes
created_at: 2025-11-01   # Never changes
---
```

**Markdown**: Constantly evolving

```markdown
## Meeting Notes

### 2025-11-05 - Follow-up Call
Roshan loved the proposal! Moving to next stage...

### 2025-11-01 - Initial Outreach
...
```

**Git tracks all changes**:

```bash
git log vault/parties/roshan-rao.md
# Shows all updates to meeting notes, context, etc.
```

## Field Selection Criteria

### Essential Frontmatter Fields (YAML)

Include in frontmatter if **ALL** of these are true:

✅ **Machine-readable format** (not free-text)
✅ **Used for indexing** (need to filter/sort)
✅ **Stable** (doesn't change often)
✅ **Single value** (not lists or complex objects)
✅ **Critical for relationships** (foreign keys/wikilinks)

**Examples**:
- ✅ `id` - unique identifier (lookup)
- ✅ `name` - primary display name (search)
- ✅ `party_type` - Individual/Organization (filter)
- ✅ `created_at` - timestamp (sort)
- ✅ `primary_organization` - wikilink (relationship)

### Markdown-Only Fields

Put in Markdown if **ANY** of these are true:

✅ **Free-text** (not constrained format)
✅ **Context-dependent** (nuanced, requires explanation)
✅ **Changes frequently** (meeting notes, status updates)
✅ **Complex/nested** (lists of publications, notes)
✅ **Nice-to-have** (not critical for queries)

**Examples**:
- ✅ `industry` - free text, context-dependent
- ✅ `description` - narrative text
- ✅ `annual_revenue` - approximate, not precise
- ✅ `employee_count` - changes, approximate
- ✅ `meeting_notes` - constantly evolving
- ✅ `research_areas` - free-form list
- ✅ `publications` - complex objects

## Comparison: Traditional vs Minimal

### Traditional Salesforce Account

**Database Schema** (100+ fields):

```sql
CREATE TABLE accounts (
  id UUID PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  industry VARCHAR(50),           -- Picklist hell!
  type VARCHAR(50),               -- Picklist!
  annual_revenue DECIMAL(15,2),   -- Precise? No. Just ballpark.
  number_of_employees INTEGER,    -- Outdated immediately
  rating VARCHAR(10),             -- Hot/Warm/Cold - useless
  website VARCHAR(255),
  phone VARCHAR(20),
  fax VARCHAR(20),                -- WHO USES FAX?
  billing_street VARCHAR(255),
  billing_city VARCHAR(100),
  billing_state VARCHAR(50),
  billing_postal_code VARCHAR(20),
  billing_country VARCHAR(50),
  shipping_street VARCHAR(255),
  shipping_city VARCHAR(100),
  shipping_state VARCHAR(50),
  shipping_postal_code VARCHAR(20),
  shipping_country VARCHAR(50),
  description TEXT,
  -- ... 70+ more fields
);
```

**Actual data**:

```json
{
  "id": "001...",
  "name": "EvolutionaryScale",
  "industry": "Other",              // ← Useless!
  "type": null,                     // ← Null
  "annual_revenue": null,           // ← Null
  "number_of_employees": 50,        // ← Outdated (was 30 last year)
  "rating": null,                   // ← Null
  "website": "https://evolutionaryscale.ai",
  "phone": null,                    // ← Null
  "fax": null,                      // ← Null
  "billing_street": null,           // ← Null
  "billing_city": null,             // ← Null
  // ... 70 more null fields
}
```

**90% null fields!** What a waste.

### Minimal Salesforce Party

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

Founded by former Meta AI researchers who created the ESM protein
language models. Positioned at the intersection of AI and biotech.

## Company Details
- **Founded**: 2023
- **Headquarters**: San Francisco, CA
- **Employees**: ~50 (as of Nov 2024)
- **Funding**: Series A, $100M+ (estimated)
- **Website**: https://evolutionaryscale.ai

## Products
- ESM-3 (protein language model)
- Protein design platform (in development)

## Key People
- Alex Rives - Co-founder, CTO
- Roshan Rao - Research Scientist
- Former Meta AI team

## Competitive Landscape
- DeepMind (AlphaFold)
- Meta AI (ESM-1/2, research only)
- Baker Lab (RoseTTAFold)

## Notes
Met the team at AAAS 2024. Very impressed with ESM-3 capabilities.
Potential partnership opportunity.
```

**Benefits**:
- ✅ **10 fields** vs 100+
- ✅ **Rich context** in Markdown
- ✅ **No null proliferation**
- ✅ **Flexible** - add anything without schema change
- ✅ **Searchable** - full-text search on Markdown
- ✅ **Version controlled** - Git tracks all changes

## SQLite Cache (Optional)

For performance-critical queries, we can cache frontmatter in SQLite:

```sql
-- Minimal SQLite schema (OPTIONAL - derived from Markdown)
CREATE TABLE parties (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  canonical_name TEXT NOT NULL,
  party_type TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX idx_parties_name ON parties(canonical_name);
CREATE INDEX idx_parties_type ON parties(party_type);
CREATE INDEX idx_parties_created ON parties(created_at);
```

**Use SQLite for**:
- Fast filtering: `WHERE party_type = 'Individual'`
- Fast sorting: `ORDER BY created_at DESC`
- Fast joins: `JOIN parties ON ...`

**Use Markdown for**:
- Full-text search: `grep "protein language models"`
- Context reading: Open file and read
- Human browsing: Open in Obsidian

**SQLite is derived** from Markdown (event processor updates it):

```
Event: party.updated
  ↓
Event Processor reads event
  ↓
Updates vault/parties/roshan-rao.md
  ↓
Updates SQLite cache (optional)
```

**Can rebuild SQLite** from Markdown anytime:

```bash
rm vault/crm.db
node bin/run.js rebuild-cache
# Reads all Markdown frontmatter, rebuilds SQLite
```

## Migration Strategy

### Converting from Traditional Salesforce

**Step 1**: Identify truly essential fields

```javascript
// Traditional Account: 100 fields
const accountFields = await sf.query('SELECT * FROM Account LIMIT 1');
console.log(Object.keys(accountFields).length);  // 127 fields!

// Find non-null fields
const nonNullFields = Object.entries(accountFields)
  .filter(([key, value]) => value !== null)
  .map(([key]) => key);
console.log(nonNullFields);
// → ['Id', 'Name', 'Website', 'CreatedDate', 'LastModifiedDate']
// Only 5 out of 127!
```

**Step 2**: Extract to Markdown

```javascript
// Convert Account to Party Markdown
function accountToPartyMarkdown(account) {
  // Frontmatter: Essential fields only
  const frontmatter = {
    id: `pty_${ulid()}`,
    type: 'party',
    name: account.Name,
    canonical_name: account.Name.toLowerCase(),
    party_type: 'Organization',
    created_at: account.CreatedDate,
    updated_at: account.LastModifiedDate,
  };

  // Markdown: Everything else
  const markdown = `# ${account.Name}

${account.Description || ''}

## Industry
${account.Industry || 'Not specified'}

## Company Details
- **Employees**: ${account.NumberOfEmployees || 'Unknown'}
- **Revenue**: ${account.AnnualRevenue ? `$${account.AnnualRevenue}` : 'Unknown'}
- **Website**: ${account.Website || 'Not available'}
- **Phone**: ${account.Phone || 'Not available'}

## Address
${formatAddress(account)}

## Notes
Imported from Salesforce on ${new Date().toISOString()}
`;

  return matter.stringify(markdown, frontmatter);
}
```

**Step 3**: Verify nothing lost

```bash
# All data is preserved - just moved to Markdown
# Can search Markdown files for anything that was in DB fields
rg "Annual Revenue" vault/parties/
```

## Benefits for sales4

### 1. No Picklist Hell

**Traditional**:
```javascript
// Need to maintain picklists
const INDUSTRY_VALUES = [...50+ values...];
const TYPE_VALUES = [...20+ values...];
const RATING_VALUES = [...10+ values...];
```

**Minimal Salesforce**:
```markdown
## Industry
Whatever the user wants to type!
```

### 2. No Schema Migrations

**Traditional**:
```sql
-- Want to add "Industry Trends" field?
ALTER TABLE accounts ADD COLUMN industry_trends TEXT;
-- Deploy DB migration
-- Update app code
-- Update API
-- Redeploy everything
```

**Minimal Salesforce**:
```markdown
## Industry Trends
Just add it to the Markdown!
```

### 3. Rich Context

**Traditional**:
```json
{
  "description": "AI research company" // ← That's all you get
}
```

**Minimal Salesforce**:
```markdown
## Description
AI research company developing protein language models.

Founded by former Meta AI researchers who created the ESM models.
Positioned at intersection of AI and biotech.

### Background
The team published landmark papers in Nature and Science on using
transformer models for protein sequence analysis...

### Competitive Position
Leader in protein language models, competing with DeepMind's AlphaFold...
```

### 4. Git-Versioned

**Traditional**:
```sql
-- Changed description? No history!
UPDATE accounts SET description = 'New description';
-- Old value is GONE
```

**Minimal Salesforce**:
```bash
git log vault/parties/evolutionaryscale.md
# See all changes
git diff HEAD~1 vault/parties/evolutionaryscale.md
# See exactly what changed
```

### 5. AI-Friendly

**Traditional**:
```json
// AI gets JSON with 100 fields, 90 are null
{
  "name": "EvolutionaryScale",
  "industry": "Other",
  "annual_revenue": null,
  "employees": 50,
  // ... 96 more mostly-null fields
}
```

**Minimal Salesforce**:
```markdown
# EvolutionaryScale

AI research company developing protein design tools...

[Rich, contextual information that LLMs can understand]
```

LLMs are **trained on Markdown**, not JSON schemas!

## Conclusion

**Minimal Salesforce** = Minimal structured fields + Rich Markdown content

**Rule of thumb**:
- **Frontmatter**: Only what you query/filter/sort
- **Markdown**: Everything else

**Benefits**:
- ✅ **Simpler schema** (10 fields vs 100+)
- ✅ **No picklist hell**
- ✅ **No migrations** (just edit Markdown)
- ✅ **Rich context** (unlimited Markdown)
- ✅ **Fast search** (grep is blazing fast)
- ✅ **Git-versioned** (full history)
- ✅ **AI-friendly** (LLMs love Markdown)
- ✅ **Human-friendly** (readable in any editor)

This is the **perfected version** where we learn from Salesforce's mistakes and build something better.
