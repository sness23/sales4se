# Identity Resolution System for FS-CRM

## Overview

The Identity Resolution System implements Salesforce Data Cloud-style identity matching for research scientists across multiple data sources (ORCID, Google Scholar, LinkedIn, PubMed, Semantic Scholar, etc.).

**Key Features:**
- **Multi-source identity matching** with configurable confidence scores
- **Fuzzy name matching** using Levenshtein distance
- **Exact ID matching** for ORCID, Google Scholar, email addresses
- **Institutional affiliation matching**
- **Party Model architecture** - canonical identity with multiple external identifications
- **CLI commands** for finding duplicates and merging parties
- **UI display** showing names instead of technical IDs

## Architecture

### Data Model

```
Party (Canonical Identity)
  ├─ name: "Alex Rives"
  ├─ canonical_name: "alex rives" (normalized)
  ├─ party_type: "Individual"
  ├─ unified_score: 0.95 (confidence in unification)
  ├─ merge_source_party_ids: [pty_xxx, pty_yyy] (merged parties)
  │
  ├─ Individual (Demographic Profile)
  │   ├─ person_name: "Alex Rives"
  │   ├─ person_given_name: "Alex"
  │   ├─ person_family_name: "Rives"
  │   └─ canonical_name: "alex rives"
  │
  ├─ PartyIdentification[] (External IDs)
  │   ├─ ORCID: "0000-0002-1234-5678"
  │   │   ├─ confidence_score: 1.0
  │   │   ├─ match_method: "api_verified"
  │   │   ├─ source_url: "https://orcid.org/..."
  │   │   └─ is_verified: true
  │   ├─ GoogleScholar: "ABCD1234"
  │   │   ├─ confidence_score: 0.95
  │   │   └─ match_method: "exact_id"
  │   └─ LinkedIn: "alex-rives"
  │
  ├─ ContactPointEmail[]
  │   └─ alex@evolutionaryscale.ai (is_primary: true)
  │
  ├─ ResearcherProfile
  │   ├─ current_institution: "EvolutionaryScale"
  │   ├─ current_position: "Research Scientist"
  │   ├─ primary_research_area: "Protein Language Models"
  │   ├─ lead_score: 85
  │   ├─ lead_temperature: "Hot"
  │   ├─ h_index: 42
  │   └─ total_citations: 15000
  │
  └─ PartySource[]
      └─ LinkedIn Import (2025-10-30, quality: 90%)
```

### Matching Algorithm

**3-Tier Confidence Scoring:**

1. **Exact Matching (90-100% confidence)**
   - ORCID ID match: 100%
   - Google Scholar ID match: 95%
   - Email address match: 90%

2. **Fuzzy Matching (70-90% confidence)**
   - Name similarity using Levenshtein distance
   - Handles variants: "John Smith" vs "Smith, John"
   - Normalized: lowercase, no accents, no special chars
   - Weight: name_similarity × 0.70

3. **Institutional Matching (50-70% confidence)**
   - Institution name similarity
   - Combined with name for higher confidence
   - Weight: inst_similarity × 0.50

**Overall Confidence** = Average of all match scores

**Suggested Actions:**
- `MERGE` (≥95%) - Very high confidence, auto-merge candidate
- `LINK` (≥80%) - High confidence, suggest linking
- `REVIEW` (≥70%) - Medium confidence, needs manual review
- `NEW` (<70%) - Low confidence, create new party

## Implementation Files

### 1. Schemas (`vault/_schemas/`)

#### `PartyIdentification.schema.json`
```json
{
  "identification_number": "0000-0002-1234-5678",
  "party_identification_type": "ORCID",
  "confidence_score": 1.0,
  "match_method": "api_verified",
  "source_url": "https://orcid.org/0000-0002-1234-5678",
  "discovered_date": "2025-10-30",
  "last_verified_date": "2025-10-30",
  "is_verified": true,
  "is_primary": true
}
```

**Supported Types:**
- ORCID, GoogleScholar, SemanticScholar
- LinkedIn, Twitter, GitHub, ResearchGate
- PubMed, Scopus, Website
- Email, CRM_Contact_ID, etc.

**Match Methods:**
- `exact_id` - Exact external ID match
- `exact_email` - Exact email match
- `fuzzy_name` - Name similarity match
- `co_authorship` - Co-authorship network match
- `institutional` - Institution match
- `manual` - Manual review
- `api_verified` - Verified via API call

#### `Party.schema.json`
```json
{
  "name": "Alex Rives",
  "canonical_name": "alex rives",
  "party_type": "Individual",
  "unified_score": 0.95,
  "merge_source_party_ids": ["pty_old1", "pty_old2"]
}
```

#### `Individual.schema.json`
```json
{
  "name": "Alex Rives",
  "person_name": "Alex Rives",
  "canonical_name": "alex rives",
  "person_given_name": "Alex",
  "person_family_name": "Rives"
}
```

### 2. Identity Matching Engine (`src/lib/identity-resolution.ts`)

**Key Functions:**

```typescript
// Find matching parties
export function findMatchingParties(
  vaultPath: string,
  criteria: {
    name?: string;
    email?: string;
    orcid?: string;
    google_scholar_id?: string;
    institution?: string;
  },
  options?: {
    min_confidence?: number;
    include_low_confidence?: boolean;
  }
): MatchResult

// Calculate name similarity (0.0 - 1.0)
export function calculateNameSimilarity(name1: string, name2: string): number

// Normalize name for matching
export function normalizeName(name: string): string

// Check if two parties should be merged
export function shouldMergeParties(
  vaultPath: string,
  partyId1: string,
  partyId2: string
): { should_merge: boolean; confidence: number; reasons: MatchReason[] }

// Load all entities from vault
export function loadAllParties(vaultPath: string): Party[]
export function loadAllIndividuals(vaultPath: string): Individual[]
export function loadAllPartyIdentifications(vaultPath: string): PartyIdentification[]
export function loadAllContactPointEmails(vaultPath: string): ContactPointEmail[]
export function loadAllResearcherProfiles(vaultPath: string): ResearcherProfile[]
```

### 3. CLI Commands (`src/index.ts`)

#### `match-parties` - Find Potential Duplicates

**Usage:**
```bash
# Search by name
node dist/index.js match-parties --name "Alex Rives"

# Search by email (90% confidence on exact match)
node dist/index.js match-parties --email "alex@evolutionaryscale.ai"

# Search by ORCID (100% confidence)
node dist/index.js match-parties --orcid "0000-0002-1234-5678"

# Search by Google Scholar
node dist/index.js match-parties --google-scholar "ABC123XYZ"

# Search by multiple criteria
node dist/index.js match-parties \
  --name "John Smith" \
  --email "john@example.com" \
  --institution "MIT"

# Adjust minimum confidence threshold
node dist/index.js match-parties \
  --name "Alex Rives" \
  --min-confidence 0.8

# Show all matches including low confidence
node dist/index.js match-parties \
  --name "Alex Rives" \
  --show-all

# JSON output for programmatic use
node dist/index.js match-parties \
  --name "Alex Rives" \
  --json
```

**Example Output:**
```
🔍 Searching for matching parties...

Query:
  Email: alex@evolutionaryscale.ai

Found 1 potential match(es):

1. Alex Rives (pty_01k8ve8hcd08jb93d4cqvbe3s9)
   Confidence: 90.0%
   Person: Alex Rives
   Emails: alex@evolutionaryscale.ai
   Institution: EvolutionaryScale
   Position: Research Scientist
   Match reasons:
     - exact_email: email = "alex@evolutionaryscale.ai" (score: 90.0%)
       Exact email match
   External IDs:
     - ORCID: 0000-0002-1234-5678
     - GoogleScholar: ABC123XYZ

📊 Recommendation:
   Top match: Alex Rives
   Confidence: 90.0%
   Suggested action: LINK

💡 Good match! Consider linking these parties or review manually.
```

#### `merge-parties` - Unify Duplicate Parties

**Usage:**
```bash
# Preview merge (dry run)
node dist/index.js merge-parties pty_source pty_target --dry-run

# Execute merge (requires --force for confirmation)
node dist/index.js merge-parties pty_source pty_target --force
```

**Example Output:**
```
🔄 Party Merge Tool

Source party: Roshan Rao (pty_01xxx)
Target party: Roshan M. Rao (pty_02xxx)

Match analysis:
  Confidence: 92.5%
  Recommended: YES
  Match reasons:
    - fuzzy_name: name = "Roshan Rao" (score: 95.0%)
      Name similarity: 95%
    - exact_email: email = "roshan@example.com" (score: 90.0%)
      Exact email match

📦 Entities to merge:
  1 individual(s)
  2 identification(s)
  1 email(s)
  1 researcher profile(s)

⚠️  This operation will:
   1. Move all related entities from source to target party
   2. Archive the source party
   3. Update the target party's unified_score and merge history

To execute the merge, run with --force
```

### 4. Tables-App UI Updates (`tables-app/src/types.ts`)

**Updated Entity Configs to Display Names:**

```typescript
// Before: Showing ID first
{
  type: 'parties',
  fields: [
    { key: 'id', label: 'ID', type: 'string' },
    { key: 'party_type', label: 'Type', type: 'string' }
  ]
}

// After: Showing name first with confidence score
{
  type: 'parties',
  fields: [
    { key: 'name', label: 'Name', type: 'string' },
    { key: 'party_type', label: 'Type', type: 'string' },
    { key: 'unified_score', label: 'Confidence', type: 'percent' },
    { key: 'id', label: 'ID', type: 'string' }
  ]
}
```

## Usage Workflows

### Workflow 1: Importing from External Source (ORCID)

1. **Fetch data from ORCID:**
   ```bash
   node dist/index.js enrich-researcher pty_01xxx --sources orcid --use-real-apis
   ```

2. **Create PartyIdentification:**
   ```bash
   # TODO: Update enrichment command to auto-create PartyIdentifications
   # For now, manually create via API:
   curl -X POST http://localhost:9600/api/events \
     -H "Content-Type: application/json" \
     -d '{
       "type": "create",
       "entity_type": "party-identification",
       "entity_id": "pid_new",
       "data": {
         "id": "pid_new",
         "name": "Alex Rives - ORCID",
         "party_id": "[[parties/alex-rives]]",
         "identification_number": "0000-0002-1234-5678",
         "party_identification_type": "ORCID",
         "confidence_score": 1.0,
         "match_method": "api_verified",
         "source_url": "https://orcid.org/0000-0002-1234-5678",
         "is_verified": true
       }
     }'
   ```

3. **Check for duplicates:**
   ```bash
   node dist/index.js match-parties --orcid "0000-0002-1234-5678"
   ```

### Workflow 2: Deduplication

1. **Find potential duplicates:**
   ```bash
   node dist/index.js match-parties \
     --name "Alex Rives" \
     --email "alex@example.com" \
     --institution "EvolutionaryScale"
   ```

2. **Review matches and decide:**
   - `MERGE` (≥95%) → Proceed with merge
   - `LINK` (≥80%) → Manual review, likely merge
   - `REVIEW` (≥70%) → Manual review required
   - `NEW` (<70%) → Create new party

3. **Execute merge if confident:**
   ```bash
   node dist/index.js merge-parties pty_source pty_target --dry-run
   node dist/index.js merge-parties pty_source pty_target --force
   ```

### Workflow 3: Batch Deduplication

**Future Enhancement:**
```bash
# Find all potential duplicates in vault
node dist/index.js find-all-duplicates --min-confidence 0.85

# Auto-merge high-confidence matches
node dist/index.js auto-merge-duplicates --min-confidence 0.95 --dry-run
node dist/index.js auto-merge-duplicates --min-confidence 0.95 --execute
```

## Testing

### Test Cases

1. **Exact ORCID Match:**
   ```bash
   node dist/index.js match-parties --orcid "0000-0002-1234-5678"
   # Expected: 100% confidence match
   ```

2. **Exact Email Match:**
   ```bash
   node dist/index.js match-parties --email "alex@evolutionaryscale.ai"
   # Expected: 90% confidence match
   ```

3. **Fuzzy Name Match:**
   ```bash
   node dist/index.js match-parties --name "Roshan Rao"
   # Expected: 70% confidence match (name similarity: 100%, weighted: 70%)
   ```

4. **Multi-Criteria Match:**
   ```bash
   node dist/index.js match-parties \
     --name "Alex Rives" \
     --institution "EvolutionaryScale"
   # Expected: Higher confidence from combined signals
   ```

### Test Results (from implementation)

✅ **Roshan Rao by name:**
- Query: `--name "Roshan Rao"`
- Match: 1 candidate
- Confidence: 70.0%
- Reason: fuzzy_name (100% name similarity, weighted 70%)
- Action: REVIEW

✅ **Alex by email:**
- Query: `--email "alex@evolutionaryscale.ai"`
- Match: 1 candidate
- Confidence: 90.0%
- Reason: exact_email
- Action: LINK

## Future Enhancements

### Phase 1: Complete Merge Implementation
- [ ] Implement full merge logic in `merge-parties` command
- [ ] Update all related entity references (party_id fields)
- [ ] Archive source party markdown file
- [ ] Update target party's `merge_source_party_ids` array
- [ ] Recalculate `unified_score` based on merge quality

### Phase 2: Enrichment Command Updates
- [ ] Auto-create PartyIdentifications when importing from external sources
- [ ] Add `--create-identification` flag to enrichment commands
- [ ] Update `enrich-researcher` to create ORCID/GoogleScholar identifications

### Phase 3: Co-authorship Matching
- [ ] Analyze publication co-authorship networks
- [ ] Calculate co-authorship confidence scores
- [ ] Add `co_authorship` match method

### Phase 4: Batch Processing
- [ ] `find-all-duplicates` command
- [ ] `auto-merge-duplicates` command with confidence threshold
- [ ] Deduplication reports and audit logs

### Phase 5: Machine Learning
- [ ] Train ML model on historical merge decisions
- [ ] Improve confidence scoring with learned weights
- [ ] Active learning from user corrections

## References

- [Salesforce Data Cloud Party Model](https://developer.salesforce.com/docs/atlas.en-us.c360a_api.meta/c360a_api/c360a_api_quick_start.htm)
- [docs/salesforce_party_leads_opportunities_summary.md](/Users/sness/data/dev/doibio/docs/salesforce_party_leads_opportunities_summary.md)
- [ORCID API Documentation](https://info.orcid.org/documentation/api-tutorials/)
- [Google Scholar Unofficial API](https://serpapi.com/google-scholar-profiles-api)
- [Levenshtein Distance Algorithm](https://en.wikipedia.org/wiki/Levenshtein_distance)

## Troubleshooting

### Issue: Low confidence matches

**Solution:** Adjust minimum confidence threshold:
```bash
node dist/index.js match-parties --name "John Smith" --min-confidence 0.6 --show-all
```

### Issue: Missing external identifications

**Solution:** Create PartyIdentifications manually or update enrichment commands:
```bash
# Create ORCID identification
curl -X POST http://localhost:9600/api/events -d '{ ... }'
```

### Issue: Name variations not matching

**Solution:** The system normalizes names (lowercase, no accents), but handle extreme variations manually:
- "J. Smith" vs "John Smith" - may need manual review
- "Maria García" vs "Maria Garcia" - should match (accent removal)
- "李明" vs "Ming Li" - requires language-specific handling

### Issue: Institution name mismatches

**Solution:** Normalize institution names in your import scripts:
- "MIT" → "Massachusetts Institute of Technology"
- "U Michigan" → "University of Michigan"

---

**Document Version:** 1.0
**Last Updated:** 2025-10-30
**Author:** Claude (Anthropic)
**Status:** Implementation Complete (Core Features)
