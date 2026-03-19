# Plan: Relationships and Links in Markdown Files

## Overview

Implement bidirectional relationship links in markdown files to create a navigable graph of CRM entities. Each entity will have sections listing related records with Obsidian-style links.

## Goals

1. **Parent → Child Links**: Show child records in parent entities (e.g., Account shows all Leads)
2. **Child → Parent Links**: Show parent entity in child records (e.g., Lead shows Account)
3. **Obsidian Integration**: Use `[[Type:slug]]` syntax for typed links
4. **Automatic Updates**: Regenerate relationship sections during sync
5. **Query Performance**: Efficient lookups using `sf_id` and file scanning

## Entity Relationships

### Lead → Account (via Company match)
**Current State**: Lead has `company` field (string)
**Target State**: Lead has link to Account if one exists with matching name

**Lead File Structure**:
```markdown
---
id: led_01k7j46eah13d6xacdgerpvc2j
type: Lead
name: Jane Smith
company: TechStart Inc
# ... other fields
---
# Jane Smith

Lead description here.

## Related Entities

### Account
- [[Account:techstart-inc]] - TechStart Inc

### Converted To
- [[Contact:jane-smith]] (if converted)
- [[Opportunity:techstart-2025-deal]] (if converted)
```

### Account → Leads, Contacts, Opportunities
**Current State**: No relationship tracking
**Target State**: Account shows all related entities

**Account File Structure**:
```markdown
---
id: acc_01k7abcdef123
type: Account
name: TechStart Inc
# ... other fields
---
# TechStart Inc

Account description here.

## Related Entities

### Leads (3)
- [[Lead:jane-smith]] - Jane Smith (CEO)
- [[Lead:john-doe]] - John Doe (CTO)
- [[Lead:bob-johnson]] - Bob Johnson (VP Sales)

### Contacts (2)
- [[Contact:jane-smith]] - Jane Smith
- [[Contact:john-doe]] - John Doe

### Opportunities (1)
- [[Opportunity:techstart-2025-deal]] - TechStart 2025 Deal ($500K)
```

### Contact → Account
**Contact File Structure**:
```markdown
---
id: con_01k7xyz
type: Contact
name: Jane Smith
account_sf_id: 001abc123
# ... other fields
---
# Jane Smith

Contact notes here.

## Related Entities

### Account
- [[Account:techstart-inc]] - TechStart Inc

### Opportunities (2)
- [[Opportunity:techstart-2025-deal]] - TechStart 2025 Deal ($500K)
- [[Opportunity:techstart-expansion]] - TechStart Expansion ($250K)
```

### Opportunity → Account, Contact
**Opportunity File Structure**:
```markdown
---
id: opp_01k7qrs
type: Opportunity
name: TechStart 2025 Deal
account_sf_id: 001abc123
# ... other fields
---
# TechStart 2025 Deal

Opportunity notes here.

## Related Entities

### Account
- [[Account:techstart-inc]] - TechStart Inc

### Primary Contact
- [[Contact:jane-smith]] - Jane Smith (CEO)

### Related Activities (5)
- [[Activity:call-2025-10-01]] - Discovery Call
- [[Activity:demo-2025-10-05]] - Product Demo
- [[Activity:proposal-2025-10-10]] - Proposal Review
```

## Implementation Strategy

### Phase 1: Read-Only Link Generation (Current Sprint)

**Scope**: Generate relationship sections during **load** operations (SF → Vault)

**Implementation**:
1. During load, after writing entity to vault
2. Query related entities by:
   - Account → Leads: Find leads with matching `company` name
   - Account → Contacts: Find contacts with matching `account_sf_id`
   - Account → Opportunities: Find opportunities with matching `account_sf_id`
   - Lead → Account: Find account with matching company name
   - Contact → Account: Look up account by `account_sf_id`
   - Opportunity → Account: Look up account by `account_sf_id`
3. Build "## Related Entities" section with typed links
4. Append section to markdown body

**Pros**:
- Simple implementation
- No SF schema changes needed
- Works immediately with existing data

**Cons**:
- Links only updated during sync
- Manual file edits won't update relationships

### Phase 2: Two-Way Sync with Relationship Updates (Future)

**Scope**: Update relationships during **save** operations (Vault → SF)

**Implementation**:
1. When saving entity, detect link changes in "## Related Entities" section
2. Parse typed links to determine relationship changes
3. Update related SF records (e.g., set AccountId on Contact)
4. Trigger re-sync of affected entities

**Pros**:
- True bidirectional relationship management
- Edit links in Obsidian, sync to SF

**Cons**:
- Complex implementation
- Requires parsing markdown links
- Must handle relationship constraints

### Phase 3: Real-Time Link Maintenance (Future)

**Scope**: Maintain links across all operations

**Implementation**:
1. Git pre-commit hook parses all typed links
2. Validates link targets exist
3. Auto-updates backlinks (e.g., when Account created, update all matching Leads)
4. Maintains link index for fast lookups

**Pros**:
- Always up-to-date links
- Works without sync
- Git enforces referential integrity

**Cons**:
- Slower commits
- Complex indexing logic

## Technical Details

### Link Syntax

Use Obsidian typed links: `[[Type:slug]]`

**Examples**:
- `[[Account:techstart-inc]]`
- `[[Lead:jane-smith]]`
- `[[Contact:john-doe]]`
- `[[Opportunity:techstart-2025-deal]]`

**Rationale**:
- Native Obsidian support
- Type prefix enables disambiguation
- Slug matches filename

### Slug Generation

Slugs match existing `slugify()` function:
- Lowercase
- Replace spaces with hyphens
- Remove special characters
- Example: "TechStart Inc" → "techstart-inc"

### Markdown Section Structure

```markdown
---
# Frontmatter
---
# Entity Name

Entity description and notes.

## Related Entities

### Parent Type
- [[Type:slug]] - Display Name (metadata)

### Child Type (count)
- [[Type:slug1]] - Display Name 1 (metadata)
- [[Type:slug2]] - Display Name 2 (metadata)

## Custom Sections
User-added content here.
```

**Rules**:
1. "## Related Entities" section is auto-generated
2. Must appear after entity description
3. Before any user-added sections
4. Regenerated on every sync (overwrites existing)

### Relationship Queries

**Query Methods**:

1. **By Company Name Match** (Lead → Account):
   ```typescript
   findAccountByName(companyName: string): string | null {
     // Scan vault/accounts/ for matching name
     // Return slug if found
   }
   ```

2. **By SF ID** (Contact/Opportunity → Account):
   ```typescript
   findAccountBySfId(sfId: string): string | null {
     // Scan vault/accounts/ for matching sf_id
     // Return slug if found
   }
   ```

3. **By Parent SF ID** (Account → Contacts/Opportunities):
   ```typescript
   findContactsByAccountSfId(accountSfId: string): Array<{slug: string, name: string}> {
     // Scan vault/contacts/ for matching account_sf_id
     // Return array of {slug, name}
   }
   ```

4. **By Company Name** (Account → Leads):
   ```typescript
   findLeadsByCompanyName(companyName: string): Array<{slug: string, name: string, title?: string}> {
     // Scan vault/leads/ for matching company field
     // Return array of {slug, name, title}
   }
   ```

### Performance Considerations

**Challenge**: Scanning all files for relationships is O(n) per entity

**Solutions**:
1. **In-Memory Cache**: Build index on load, refresh periodically
2. **Incremental Updates**: Only update affected entities
3. **Batch Processing**: Update all relationships after full sync
4. **Index File**: Maintain `vault/.index/relationships.json` with mappings

**Recommended**: Start with simple scanning, optimize if slow

## Phase 1 Implementation Checklist

### Core Infrastructure
- [ ] Add `RelationshipBuilder` class to sync script
- [ ] Implement `findAccountByName()` method
- [ ] Implement `findAccountBySfId()` method
- [ ] Implement `findLeadsByCompanyName()` method
- [ ] Implement `findContactsByAccountSfId()` method
- [ ] Implement `findOpportunitiesByAccountSfId()` method
- [ ] Add `buildRelationshipsSection()` method
- [ ] Add `appendRelationshipsToBody()` method

### Lead Sync Updates
- [ ] After loading Lead, find related Account
- [ ] Build relationships section with Account link
- [ ] Append to Lead markdown body

### Account Sync (New Entity)
- [ ] Implement `sf-sync-accounts.ts` based on Lead template
- [ ] Add Account field mappings
- [ ] After loading Account, find related Leads
- [ ] Find related Contacts (if Account sync exists)
- [ ] Find related Opportunities (if Account sync exists)
- [ ] Build relationships section with all links
- [ ] Append to Account markdown body

### Testing
- [ ] Create test Account in SF
- [ ] Create test Leads with matching company name
- [ ] Run `load` and verify links appear
- [ ] Update Account name, verify Leads update
- [ ] Test with 0, 1, and many related records

### Documentation
- [ ] Update README-sf-sync.md with relationship docs
- [ ] Add examples of relationship sections
- [ ] Document query methods

## Example Workflow

### Scenario: New Lead "Jane Smith" at "TechStart Inc"

**Step 1**: Sync Lead from SF
```bash
npx tsx scripts/sf-sync-leads.ts load
```

**Result**: `vault/leads/jane-smith.md` created
```markdown
---
id: led_123
name: Jane Smith
company: TechStart Inc
---
# Jane Smith

## Related Entities

### Account
- [[Account:techstart-inc]] - TechStart Inc
```

**Step 2**: User opens in Obsidian, clicks Account link

**Result**: Opens `vault/accounts/techstart-inc.md`
```markdown
---
id: acc_456
name: TechStart Inc
---
# TechStart Inc

## Related Entities

### Leads (1)
- [[Lead:jane-smith]] - Jane Smith (CEO)
```

**Step 3**: User edits Lead title in Obsidian, saves, syncs
```bash
npx tsx scripts/sf-sync-leads.ts save
```

**Result**: Title updated in SF, local file updated, links preserved

## Open Questions

1. **Name Changes**: If Account name changes, do we update company field on all Leads?
   - **Proposed**: Yes, during Account save, update all matching Leads

2. **Link Conflicts**: What if multiple Accounts match company name?
   - **Proposed**: Link to first match, log warning

3. **Deleted Records**: What if linked entity is deleted?
   - **Proposed**: Leave broken link, git hooks warn on commit

4. **Manual Links**: Should users be able to add custom links in relationships section?
   - **Proposed**: No, auto-generated section only. Users add links elsewhere.

5. **Circular Dependencies**: Lead → Account → Lead loops?
   - **Proposed**: Not a problem, directed graph allows cycles

## Success Criteria

- [ ] Lead files show linked Account (if exists)
- [ ] Account files show all related Leads
- [ ] Links use `[[Type:slug]]` syntax
- [ ] Links clickable in Obsidian
- [ ] Relationships update on every sync
- [ ] No broken links (or warnings logged)
- [ ] Performance acceptable (<5s for 1000 records)

## Non-Goals (Out of Scope)

- Editing relationships via markdown (Phase 2)
- Real-time link updates without sync (Phase 3)
- Relationship validation in git hooks (Phase 3)
- SF relationship field updates from markdown (Phase 2)
- Many-to-many relationships (future consideration)

## Next Steps

1. Review plan with user
2. Implement `RelationshipBuilder` class
3. Update Lead sync to add Account links
4. Test with existing data
5. Implement Account sync with child links
6. Iterate based on feedback
