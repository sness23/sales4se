# Plan: Relationships via Frontmatter Links

## Overview

Store relationships as Obsidian-style links directly in YAML frontmatter properties, replacing plain-text fields with typed wiki links. This keeps relationship data structured and queryable while maintaining Obsidian integration.

## Core Concept

**Instead of plain text in frontmatter:**
```yaml
---
id: led_123
type: Lead
name: Jane Smith
company: TechStart Inc
---
```

**Use wiki links in frontmatter:**
```yaml
---
id: led_123
type: Lead
name: Jane Smith
company: "[[Account:techstart-inc]]"
account_link: "[[Account:techstart-inc]]"
---
```

## Goals

1. **Structured Relationships**: Keep links in queryable frontmatter, not free-form body
2. **Obsidian Integration**: Links clickable in Obsidian's frontmatter view
3. **Parse-Friendly**: YAML remains valid and parseable
4. **SF Sync Compatible**: Convert links ↔ SF IDs during sync
5. **Dataview Queries**: Enable Obsidian Dataview queries across relationships

## Entity Relationship Mapping

### Lead Fields with Links

**Frontmatter Structure:**
```yaml
---
id: led_01k7j46eah13d6xacdgerpvc2j
type: Lead
name: Jane Smith
first_name: Jane
last_name: Smith
company: TechStart Inc                           # Keep original text
account_link: "[[Account:techstart-inc]]"        # NEW: Link to Account
title: CEO
email: jane@techstart.com
phone: 555-9999
status: Open - Not Contacted
rating: Hot
sf_id: 00QKW00001ApszN2AR
account_sf_id: 001XYZ789                          # SF Account ID
converted_contact_link: "[[Contact:jane-smith]]" # If converted
converted_opportunity_link: "[[Opportunity:techstart-2025-deal]]" # If converted
---
# Jane Smith

Lead notes here.
```

**Key Changes:**
- Add `account_link` field with wiki link
- Keep original `company` text for display/search
- Add `account_sf_id` for SF sync mapping
- Add conversion links: `converted_contact_link`, `converted_opportunity_link`

### Contact Fields with Links

**Frontmatter Structure:**
```yaml
---
id: con_01k7xyz
type: Contact
name: Jane Smith
first_name: Jane
last_name: Smith
email: jane@techstart.com
phone: 555-1234
account_link: "[[Account:techstart-inc]]"        # Link to Account
account_sf_id: 001XYZ789                          # SF Account ID
reports_to_link: "[[Contact:john-doe]]"          # Reports To
reports_to_sf_id: 003ABC456                       # SF Contact ID
title: CEO
department: Executive
sf_id: 003DEF123
---
# Jane Smith

Contact notes here.
```

**Key Changes:**
- Add `account_link` for Account relationship
- Keep `account_sf_id` for SF sync
- Add `reports_to_link` for manager relationship
- Keep `reports_to_sf_id` for SF sync

### Opportunity Fields with Links

**Frontmatter Structure:**
```yaml
---
id: opp_01k7qrs
type: Opportunity
name: TechStart 2025 Deal
account_link: "[[Account:techstart-inc]]"        # Account
account_sf_id: 001XYZ789
primary_contact_link: "[[Contact:jane-smith]]"   # Primary Contact
contact_sf_id: 003DEF123
amount: 500000
close_date: '2025-12-31'
stage: Qualification
probability: 25
sf_id: 006GHI789
---
# TechStart 2025 Deal

Opportunity notes here.
```

**Key Changes:**
- Add `account_link` for Account relationship
- Add `primary_contact_link` for primary contact
- Keep SF ID fields for sync

### Account Fields with Links

**Frontmatter Structure:**
```yaml
---
id: acc_01k7abc
type: Account
name: TechStart Inc
industry: Software
website: https://techstart.com
phone: 555-0100
annual_revenue: 5000000
employee_count: 150
parent_account_link: "[[Account:techstart-global]]"  # Parent Account
parent_account_sf_id: 001PARENT
sf_id: 001XYZ789
---
# TechStart Inc

Account notes here.
```

**Key Changes:**
- Add `parent_account_link` for parent account relationship
- No child links in frontmatter (too many, see Alternative below)

### Campaign Fields with Links

**Frontmatter Structure:**
```yaml
---
id: cmp_01k7def
type: Campaign
name: Q4 2025 Webinar Series
campaign_type: Webinar
status: In Progress
start_date: '2025-10-01'
end_date: '2025-12-31'
parent_campaign_link: "[[Campaign:2025-marketing]]"  # Parent Campaign
parent_campaign_sf_id: 701PARENT
sf_id: 701JKL012
---
# Q4 2025 Webinar Series

Campaign notes here.
```

**Key Changes:**
- Add `parent_campaign_link` for hierarchy

## Link Syntax Standards

### Format Rules

1. **Always quote links in YAML**: `account_link: "[[Account:techstart-inc]]"`
2. **Use typed links**: `[[Type:slug]]` format only
3. **Keep parallel SF ID field**: For sync mapping
4. **Preserve original text fields**: For display/search when useful

### Naming Convention

**Field Suffixes:**
- `*_link` - Wiki link to another entity
- `*_sf_id` - Salesforce ID (18-char)
- `*` (no suffix) - Original text/data

**Examples:**
- `account_link` + `account_sf_id` + `company` (text)
- `contact_link` + `contact_sf_id`
- `reports_to_link` + `reports_to_sf_id`

## Child Relationships (One-to-Many)

### Problem
Account can have 100s of Leads/Contacts/Opportunities. Listing all in frontmatter is impractical.

### Solution: Hybrid Approach

**Frontmatter**: Parent links only (many-to-one)
```yaml
---
account_link: "[[Account:techstart-inc]]"
---
```

**Body Section**: Child lists (one-to-many)
```markdown
## Related Records

### Leads (37)
- [[Lead:jane-smith]] - Jane Smith (CEO)
- [[Lead:john-doe]] - John Doe (CTO)
... (truncated, see query)

View all: `dataview query here`

### Contacts (12)
... similar

### Opportunities (5)
... similar
```

**Rationale:**
- Frontmatter: Clean, structured, parent links only
- Body: Dynamic lists, can be truncated or generated
- Dataview: Query for full lists in Obsidian

## Sync Implementation

### Load (SF → Vault)

**Step 1: Load Entity Data**
```typescript
async load() {
  const sfLeads = await queryLeads();

  for (const sfLead of sfLeads) {
    const lead = transform(sfLead);

    // Step 2: Resolve SF IDs to wiki links
    if (sfLead.AccountId) {
      const accountSlug = await findAccountSlugBySfId(sfLead.AccountId);
      if (accountSlug) {
        lead.account_link = `[[Account:${accountSlug}]]`;
        lead.account_sf_id = sfLead.AccountId;
      }
    }

    // Step 3: Write to vault
    writeToVault(lead);
  }
}
```

**SF ID → Wiki Link Resolution:**
1. Query for SF Account ID from Lead
2. Find local Account file with matching `sf_id`
3. Extract slug from filename
4. Build wiki link: `[[Account:slug]]`
5. Store in `account_link` field

### Save (Vault → SF)

**Step 1: Parse Wiki Links**
```typescript
async save() {
  const leads = findModifiedLeads();

  for (const lead of leads) {
    // Step 2: Extract SF IDs from links
    if (lead.account_link) {
      const accountSlug = parseWikiLink(lead.account_link);
      const accountSfId = await findAccountSfIdBySlug(accountSlug);

      // Step 3: Update SF with ID
      await updateLeadInSF(lead.sf_id, {
        AccountId: accountSfId,
        // ... other fields
      });
    }
  }
}
```

**Wiki Link → SF ID Resolution:**
1. Parse wiki link: `[[Account:techstart-inc]]` → `techstart-inc`
2. Find Account file with slug `techstart-inc.md`
3. Read frontmatter, extract `sf_id`
4. Use SF ID in Salesforce API call

### Bi-Directional Sync Flow

**Scenario: User creates Account link in Lead**

1. User edits `vault/leads/jane-smith.md`:
   ```yaml
   account_link: "[[Account:techstart-inc]]"
   ```

2. User runs `save` command

3. Script resolves link:
   - Parse: `techstart-inc`
   - Find: `vault/accounts/techstart-inc.md`
   - Read: `sf_id: 001XYZ789`

4. Script updates SF:
   ```bash
   sf data update record -s Lead -i 00Q... -v "AccountId=001XYZ789"
   ```

5. Next `load` command:
   - SF Lead now has `AccountId: 001XYZ789`
   - Script resolves back to `[[Account:techstart-inc]]`
   - Confirms link is correct

## YAML Parsing Considerations

### Challenge: Wiki Links in YAML

YAML parsers may interpret `[[text]]` as special syntax.

**Solution: Quote all links**
```yaml
# BAD - may break parser
account_link: [[Account:techstart-inc]]

# GOOD - quoted string
account_link: "[[Account:techstart-inc]]"
```

### Testing
```typescript
import * as yaml from 'js-yaml';

const frontmatter = {
  account_link: "[[Account:techstart-inc]]"
};

const yamlString = yaml.dump(frontmatter);
// Output: account_link: "[[Account:techstart-inc]]"

const parsed = yaml.load(yamlString);
// parsed.account_link === "[[Account:techstart-inc]]" ✓
```

## Obsidian Integration

### Frontmatter Display

Obsidian renders frontmatter links as clickable:
```yaml
account_link: "[[Account:techstart-inc]]"
```
→ Shows as clickable link in Properties panel

### Dataview Queries

Query related records via frontmatter links:

**List all Leads for an Account:**
```dataview
TABLE name, title, status
FROM "vault/leads"
WHERE account_link = [[Account:techstart-inc]]
SORT name ASC
```

**List all Opportunities for a Contact:**
```dataview
TABLE name, amount, stage, close_date
FROM "vault/opportunities"
WHERE primary_contact_link = [[Contact:jane-smith]]
SORT close_date ASC
```

**Find Contacts reporting to manager:**
```dataview
TABLE name, title, email
FROM "vault/contacts"
WHERE reports_to_link = [[Contact:john-doe]]
```

### Graph View

Obsidian's graph view automatically shows:
- Nodes: All entities
- Edges: All wiki links (from frontmatter + body)
- Types: Colored by entity type

## Schema Updates

### JSON Schema Changes

**Lead.schema.json:**
```json
{
  "properties": {
    "company": {
      "type": "string",
      "description": "Company name (text)"
    },
    "account_link": {
      "type": "string",
      "pattern": "^\\[\\[Account:[a-z0-9-]+\\]\\]$",
      "description": "Wiki link to Account"
    },
    "account_sf_id": {
      "type": "string",
      "pattern": "^[a-zA-Z0-9]{18}$",
      "description": "Salesforce Account ID"
    },
    "converted_contact_link": {
      "type": "string",
      "pattern": "^\\[\\[Contact:[a-z0-9-]+\\]\\]$"
    },
    "converted_opportunity_link": {
      "type": "string",
      "pattern": "^\\[\\[Opportunity:[a-z0-9-]+\\]\\]$"
    }
  }
}
```

**Validation Rules:**
- Links must match `[[Type:slug]]` pattern
- Slug must match existing file
- SF ID must be 18 characters

## Implementation Checklist

### Phase 1: Core Infrastructure
- [ ] Add wiki link parser utility: `parseWikiLink(link: string): {type, slug}`
- [ ] Add link builder utility: `buildWikiLink(type: string, slug: string): string`
- [ ] Add SF ID resolver: `findSfIdBySlug(type: string, slug: string): string | null`
- [ ] Add slug resolver: `findSlugBySfId(type: string, sfId: string): string | null`
- [ ] Update JSON schemas with `*_link` and `*_sf_id` fields

### Phase 2: Lead Sync Updates
- [ ] During load, resolve `AccountId` → `account_link`
- [ ] Store `account_sf_id` in frontmatter
- [ ] During save, parse `account_link` → `AccountId`
- [ ] Handle case: link exists but no SF ID (create Account?)
- [ ] Handle case: SF ID exists but no local file (warning)

### Phase 3: Contact Sync
- [ ] Implement `sf-sync-contacts.ts`
- [ ] Add `account_link` resolution
- [ ] Add `reports_to_link` resolution
- [ ] Test parent and peer relationships

### Phase 4: Opportunity Sync
- [ ] Implement `sf-sync-opportunities.ts`
- [ ] Add `account_link` resolution
- [ ] Add `primary_contact_link` resolution
- [ ] Test multiple relationship types

### Phase 5: Account Sync
- [ ] Implement `sf-sync-accounts.ts`
- [ ] Add `parent_account_link` resolution
- [ ] Add child lists in body (Leads, Contacts, Opps)
- [ ] Test hierarchy

### Phase 6: Validation
- [ ] Add git pre-commit hook to validate links
- [ ] Check all wiki links resolve to files
- [ ] Check SF IDs match linked files
- [ ] Warn on broken links

## Advantages

1. **Structured Data**: Links in frontmatter, queryable by tools
2. **Obsidian Dataview**: Advanced queries via frontmatter
3. **Type Safety**: JSON Schema validates link format
4. **SF Sync Clean**: Clear mapping between links and SF IDs
5. **No Duplication**: Links in frontmatter, not repeated in body
6. **Parse-Friendly**: Standard YAML, no special parsing

## Disadvantages

1. **Frontmatter Clutter**: Many `*_link` + `*_sf_id` pairs
2. **Not Intuitive**: Users must understand link + ID pairs
3. **Manual Editing**: Harder to manually create links (must match slug)
4. **Child Lists Still Needed**: One-to-many requires body sections anyway
5. **Schema Complexity**: More fields to validate
6. **Migration**: Must convert all existing plain-text fields

## Open Questions

1. **Link Updates**: If Account slug changes, update all Lead links?
   - **Proposed**: Yes, run batch update script

2. **Broken Links**: What if linked file deleted?
   - **Proposed**: Git pre-commit hook warns, blocks commit

3. **SF ID Missing**: What if Account has no `sf_id` yet?
   - **Proposed**: Can't sync link, warn user

4. **Circular Resolution**: Lead → Account → Contact → Lead?
   - **Proposed**: Not a problem, directed graph

5. **Performance**: Resolving 100s of links per sync?
   - **Proposed**: Build in-memory index first

## Success Criteria

- [ ] Lead `account_link` resolves to Account file
- [ ] Link clickable in Obsidian Properties panel
- [ ] Dataview queries work across links
- [ ] SF sync converts links ↔ IDs correctly
- [ ] Git hooks validate all links
- [ ] No broken links after sync
- [ ] Schema validation passes

## Next Steps

1. Review with user
2. Compare with body-section approach (PLAN-joins-in-md.md)
3. Choose approach or hybrid
4. Implement link parser utilities
5. Update Lead sync with link resolution
6. Test with real data
