# PLAN: Salesforce Core Entities Implementation

This document outlines our roadmap for building a complete Salesforce-compatible CRM in Markdown, covering all core entities from the [DOC-salesforce-core-entities.md](./DOC-salesforce-core-entities.md) reference.

---

## Current State

### ✅ Implemented (9 entities)

**Core CRM (100%):**
- Account
- Contact
- Lead
- Opportunity

**Sales Process Helpers (partial):**
- Campaign
- Product (equivalent to Product2)
- Quote

**Activities & Content (partial):**
- Task
- Activity (generic - combines Note/Event)

**Status:** 73 validated test records across all entity types. Fully Obsidian-compatible with folder-based wikilinks.

---

## Gap Analysis

Based on Salesforce's standard objects, we're missing critical sales and service functionality:

### Missing Core Sales Features
- **OpportunityLineItem** - Products on opportunities (can't track what's being sold)
- **QuoteLineItem** - Products on quotes (quotes have no line-item detail)
- **Pricebook / PricebookEntry** - Price lists (no multi-price support)
- **OpportunityContactRole** - Multiple contacts per deal (can't track decision makers vs influencers)
- **Campaign Member** - Lead/Contact participation tracking

### Missing Post-Sale Features
- **Order** - Convert won opportunities to orders
- **Contract** - Agreements and renewal tracking
- **Asset** - Customer-owned products (install base)

### Missing Service Features
- **Case** - Support tickets
- **Knowledge** - Knowledge base articles
- **Entitlement** - SLA management

### Missing Activity Detail
- **Event** - Calendar meetings (separate from tasks)
- **EmailMessage** - Email tracking

### Missing Relationship Tracking
- **AccountContactRelation** - Many-to-many account-contact links
- **OpportunityTeamMember** - Deal collaboration

---

## Implementation Phases

### Phase 1: Complete Core Sales (Priority 1)
**Goal:** Enable full deal management with product line items and multiple stakeholders

#### 1.1 OpportunityLineItem
**Why:** Critical for tracking what products are on each deal
**Schema:**
```json
{
  "id": "oli_*",
  "type": "OpportunityLineItem",
  "opportunity": "[[opportunities/slug]]",
  "product": "[[products/slug]]",
  "quantity": 1,
  "unit_price": 0,
  "discount_percent": 0,
  "total_price": 0,
  "description": ""
}
```
**CLI:** `fscrm new line-item --opportunity slug --product slug --quantity 5 --price 1000`
**Notes:** File name = `{opportunity-slug}-{product-slug}.md`

#### 1.2 QuoteLineItem
**Why:** Quotes need product detail for proposals
**Schema:**
```json
{
  "id": "qli_*",
  "type": "QuoteLineItem",
  "quote": "[[quotes/slug]]",
  "product": "[[products/slug]]",
  "quantity": 1,
  "unit_price": 0,
  "discount_percent": 0,
  "total_price": 0,
  "description": ""
}
```
**CLI:** `fscrm new quote-line --quote slug --product slug --quantity 10 --price 1500`
**Notes:** File name = `{quote-slug}-{product-slug}.md`

#### 1.3 OpportunityContactRole
**Why:** Track multiple stakeholders on deals
**Implementation:** Embedded as markdown sections (no separate files)

**In Opportunity file:**
```markdown
### Contacts
- [[jane-doe]] - Decision Maker (primary)
- [[john-smith]] - Technical Buyer
- [[amanda-foster]] - Economic Buyer
```

**In Contact file:**
```markdown
## Opportunities
- [[q1-2025-enterprise-deal]] - Decision Maker (primary)
- [[retail-analytics-suite]] - Influencer
```

**Benefits:**
- Obsidian backlinks automatically show all relationships
- Navigate bidirectionally with Cmd+Click
- Graph view visualizes connections
- No separate junction files to maintain
- Human-readable

**CLI:** Updates handled by modifying existing files, not creating new entities

#### 1.4 Event (separate from Activity)
**Why:** Distinguish calendar meetings from general activities
**Schema:**
```json
{
  "id": "evt_*",
  "type": "Event",
  "subject": "",
  "start_datetime": "",
  "end_datetime": "",
  "location": "",
  "related_to": "[[entity/slug]]",
  "attendees": ["[[contacts/slug]]"],
  "description": ""
}
```
**CLI:** `fscrm new event "Customer Demo" --start "2025-10-20T14:00" --duration 60`

---

### Phase 2: Post-Sale & Revenue Management (Priority 2)
**Goal:** Track what happens after the deal closes

#### 2.1 Order
**Why:** Convert won opportunities to orders for fulfillment
**Schema:**
```json
{
  "id": "ord_*",
  "type": "Order",
  "name": "",
  "account": "[[accounts/slug]]",
  "opportunity": "[[opportunities/slug]]",
  "status": "Draft|Activated|Fulfilled|Cancelled",
  "total_amount": 0,
  "order_date": "",
  "activation_date": ""
}
```
**CLI:** `fscrm new order "Acme Corp 2025 Order" --opportunity slug --account slug`

#### 2.2 Contract
**Why:** Track agreements and renewals
**Schema:**
```json
{
  "id": "ctr_*",
  "type": "Contract",
  "name": "",
  "account": "[[accounts/slug]]",
  "status": "Draft|Activated|Signed|Expired|Cancelled",
  "start_date": "",
  "end_date": "",
  "contract_term": 12,
  "total_value": 0,
  "renewal_opportunity": "[[opportunities/slug]]"
}
```
**CLI:** `fscrm new contract "Acme 3-Year Agreement" --account slug --term 36 --value 150000`

#### 2.3 Asset
**Why:** Track what customers own for upsell and support
**Schema:**
```json
{
  "id": "ast_*",
  "type": "Asset",
  "name": "",
  "account": "[[accounts/slug]]",
  "product": "[[products/slug]]",
  "status": "Purchased|Installed|Active|Retired",
  "quantity": 1,
  "purchase_date": "",
  "install_date": "",
  "serial_number": ""
}
```
**CLI:** `fscrm new asset "Enterprise Platform License" --account slug --product slug --quantity 100`

---

### Phase 3: Service & Support (Priority 3)
**Goal:** Enable customer support workflows

#### 3.1 Case
**Why:** Essential for post-sale customer support
**Schema:**
```json
{
  "id": "cas_*",
  "type": "Case",
  "subject": "",
  "account": "[[accounts/slug]]",
  "contact": "[[contacts/slug]]",
  "asset": "[[assets/slug]]",
  "status": "New|In Progress|Escalated|On Hold|Closed",
  "priority": "Low|Medium|High|Critical",
  "origin": "Email|Phone|Web|Chat",
  "case_number": "",
  "description": ""
}
```
**CLI:** `fscrm new case "Login issue" --account slug --contact slug --priority High`

#### 3.2 Knowledge
**Why:** Build a knowledge base for self-service and agents
**Schema:**
```json
{
  "id": "ka_*",
  "type": "Knowledge",
  "title": "",
  "article_number": "",
  "status": "Draft|Published|Archived",
  "category": "",
  "summary": "",
  "keywords": []
}
```
**CLI:** `fscrm new knowledge "How to Reset Password"`

---

### Phase 4: Marketing & Campaign Tracking (Priority 4)
**Goal:** Track lead source and campaign effectiveness

#### 4.1 Campaign Member
**Why:** Connect leads/contacts to campaigns for attribution
**Implementation:** Embedded as markdown sections (no separate files)

**In Campaign file:**
```markdown
### Leads
- [[sarah-johnson]] - Responded (2025-10-01)
- [[michael-rodriguez]] - Attended (2025-10-05)
- [[emily-chen]] - Converted → [[accounts/dataflow-systems]]

### Contacts
- [[jane-doe]] - Responded (2025-09-28)
- [[robert-chen]] - Attended (2025-10-05)
```

**In Lead/Contact file:**
```markdown
## Campaigns
- [[q4-2025-enterprise-outreach]] - Responded (2025-10-01)
- [[linkedin-ads-enterprise]] - Sent
```

**Notes:** Use either Leads or Contacts section (or both) depending on campaign participants
**CLI:** Manual markdown editing or helper commands to add members

---

### Phase 5: Advanced Relationships (Priority 5)
**Goal:** Model complex B2B2C scenarios

#### 5.1 AccountContactRelation
**Why:** Many-to-many account-contact relationships (B2B2C scenarios)
**Implementation:** Embedded as markdown sections (no separate files)

**In Account file:**
```markdown
### Contacts
- [[jane-doe]] - VP Engineering (Direct, Active)
- [[john-smith]] - Director IT (Partner: [[acme-subsidiary]], Active)
```

**In Contact file:**
```markdown
## Accounts
- [[acme-corporation]] - VP Engineering (Direct, Active)
- [[acme-subsidiary]] - Consultant (Indirect, Active)
```

**Notes:** Use role annotations and relationship type (Direct/Indirect) in the link descriptions

#### 5.2 OpportunityTeamMember
**Why:** Multiple sales reps collaborating on deals
**Implementation:** Embedded as markdown sections (no separate files)

**In Opportunity file:**
```markdown
### Team
- @steven-ness - Account Executive (Owner)
- @sarah-sales - Sales Engineer
- @mike-sdr - SDR (sourced)
- @jen-manager - Manager (oversight)
```

**Notes:** Use @username convention for internal users vs [[contact]] for external stakeholders

---

### Phase 6: Email & File Management (Priority 6)

#### 6.1 EmailMessage
**Why:** Track email correspondence with customers
**Schema:**
```json
{
  "id": "em_*",
  "type": "EmailMessage",
  "subject": "",
  "from_address": "",
  "to_address": "",
  "related_to": "[[entity/slug]]",
  "status": "Draft|Sent|Received|Bounced",
  "sent_date": "",
  "has_attachment": false
}
```

#### 6.2 ContentDocument (File attachments)
**Why:** Link files to records
**Notes:** May use file system directly with `[[file:path]]` links instead

---

### Phase 7: Pricing & Product Catalog (Priority 7)
**Goal:** Multi-pricebook support for different customer segments

#### 7.1 Pricebook
**Why:** Different price lists (standard, wholesale, enterprise)
**Schema:**
```json
{
  "id": "pb_*",
  "type": "Pricebook",
  "name": "",
  "is_active": true,
  "is_standard": false,
  "description": ""
}
```

#### 7.2 PricebookEntry
**Why:** Product pricing per pricebook
**Schema:**
```json
{
  "id": "pbe_*",
  "type": "PricebookEntry",
  "pricebook": "[[pricebooks/slug]]",
  "product": "[[products/slug]]",
  "unit_price": 0,
  "is_active": true,
  "currency": "USD"
}
```

---

## Technical Implementation Details

### Directory Structure Updates

**New directories needed:**
```
vault/
  line-items/             # OpportunityLineItem (separate files)
  quote-lines/            # QuoteLineItem (separate files)
  events/                 # Event (calendar)
  orders/                 # Order
  contracts/              # Contract
  assets/                 # Asset
  cases/                  # Case
  knowledge/              # Knowledge articles
  emails/                 # EmailMessage
  pricebooks/             # Pricebook
  pricebook-entries/      # PricebookEntry (separate files)
```

**Embedded in existing files (no new directories):**
- **OpportunityContactRole** → Section in opportunities + contacts
- **CampaignMember** → Section in campaigns + leads/contacts
- **AccountContactRelation** → Section in accounts + contacts
- **OpportunityTeamMember** → Section in opportunities

### CLI Updates Needed

**src/index.ts:**
- Extend `Kind` type with all new entities
- Add to `KIND_DIR` mapping
- Add to `idFor()` prefix mapping
- Add entity-specific frontmatter logic in `new` command
- Update `ensureVault()` with new directories

**vault/_hooks/validate_frontmatter.mjs:**
- Add new directories to `walk()` calls

**vault/_hooks/validate_links.py:**
- Add new folders to `FOLDERS` array

### Naming Convention for Line Items

For line items with structured data, use composite slugs:
- Format: `{parent-slug}-{child-slug}.md`
- Example: `q1-2025-deal-enterprise-platform.md` (OpportunityLineItem)
- Example: `acme-corp-quote-professional-plan.md` (QuoteLineItem)
- Example: `standard-pricebook-enterprise-platform.md` (PricebookEntry)

**Not needed for embedded relationships** (OpportunityContactRole, CampaignMember, etc.)

### Schema Validation Approach

**For line item files:**
1. Required parent links exist (opportunity, quote, product, etc.)
2. Calculated fields match (total_price = unit_price × quantity - discount)
3. Parent entity exists and is accessible

**For embedded relationships:**
1. Markdown link validation already handles existence (validate_links.py)
2. Obsidian backlinks verify bidirectional consistency
3. No schema validation needed for markdown sections (flexible format)

### Obsidian Integration

**Graph view benefits:**
- See which products appear on most deals
- Find key contacts across multiple opportunities
- Trace campaign → lead → opportunity → order lifecycle

**Dataview queries to enable:**
```dataview
# All line items for an opportunity
LIST FROM "line-items" WHERE opportunity = [[opportunities/some-deal]]

# All contacts on an opportunity (via embedded section)
# (Read from opportunity file's "Contacts" section - manual)

# Total deal value (sum line items from line-items folder)
TABLE sum(total_price) as "Total" FROM "line-items"
WHERE opportunity = [[opportunities/some-deal]]
GROUP BY opportunity

# Open cases by priority
TABLE account, priority, status FROM "cases"
WHERE status != "Closed" SORT priority DESC

# Contracts expiring in next 90 days
TABLE account, end_date FROM "contracts"
WHERE end_date <= date(today) + dur(90 days)

# Campaign leads by status (via embedded section)
# (Read from campaign file's "Leads" section - manual)
```

**Note:** Embedded relationships (contact roles, campaign members) are markdown text, not queryable via Dataview. Use Obsidian's built-in backlinks panel and graph view to navigate these relationships.

---

## Success Criteria

### Phase 1 Success Metrics
- [ ] Can add 3+ products to an opportunity with quantities and pricing
- [ ] Quote shows detailed line items with subtotals
- [ ] Can assign 3+ contacts to an opportunity with different roles
- [ ] Calendar events are distinct from general activities
- [ ] All 73+ existing records remain valid

### Phase 2 Success Metrics
- [ ] Closed-won opportunity can be converted to an order
- [ ] Can track multi-year contracts with renewal dates
- [ ] Customer's install base visible via assets
- [ ] Assets link to support cases

### Phase 3 Success Metrics
- [ ] Can log and track support cases from submission to resolution
- [ ] Knowledge articles searchable and linkable from cases
- [ ] Case count and resolution time visible per account

### Phase 4 Success Metrics
- [ ] Leads can be associated with campaigns
- [ ] Campaign ROI visible (members → converted opportunities)

---

## Migration Strategy

### For Existing Test Data

**When adding OpportunityLineItem:**
1. Keep existing opportunities unchanged (backward compatible)
2. Create sample line items for 3-4 key opportunities
3. Add "Products" or "Line Items" section to opportunity body linking to line item files

**When adding OpportunityContactRole:**
1. Add "### Contacts" section to 3-4 existing opportunities
2. Add "## Opportunities" section to existing contacts
3. Use descriptive role annotations (e.g., "- [[jane-doe]] - Decision Maker (primary)")

**When adding CampaignMember:**
1. Add "### Leads" and "### Contacts" sections to existing campaigns
2. Add "## Campaigns" section to existing leads and contacts
3. Include participation status and dates

**When adding Cases:**
1. Create 5-10 sample cases across different accounts
2. Link to existing contacts and (future) assets

**Principle:** All additions are backward-compatible. Existing records don't break. Embedded relationships are purely additive markdown sections.

---

## Next Steps

### Immediate Actions (Week 1)
1. ✅ Document plan (this file)
2. Implement Phase 1.1: OpportunityLineItem
3. Implement Phase 1.2: QuoteLineItem
4. Update existing quotes/opportunities with sample line items
5. Validate all 80+ records

### Short Term (Week 2-3)
1. Implement Phase 1.3: OpportunityContactRole
2. Implement Phase 1.4: Event
3. Implement Phase 3.1: Case
4. Generate additional test data for new entities

### Medium Term (Month 2)
1. Complete Phase 2 (Order, Contract, Asset)
2. Complete Phase 3 (Knowledge)
3. Complete Phase 4 (Campaign Member)

### Long Term (Month 3+)
1. Phase 5: Advanced relationships
2. Phase 6: Email tracking
3. Phase 7: Multi-pricebook support
4. Consider: User management, Territory2, RecordTypes

---

## Open Questions

1. **Calculated fields:** Should total_price auto-calculate in frontmatter or just be validated?
2. **Validation:** Should line items validate that quantity × price = total?
3. **CLI ergonomics:** Should we add bulk operations (e.g., `fscrm add-products --opportunity slug --csv products.csv`)?
4. **Obsidian plugins:** Should we recommend specific Dataview queries in templates?
5. **Database sync:** How should embedded relationships (markdown sections) map to SQL? Extract to junction tables or store as JSON?
6. **Bidirectional sync:** Should CLI commands automatically update both sides of embedded relationships (e.g., add contact to opportunity AND opportunity to contact)?
7. **Format standardization:** Should embedded relationship sections follow a strict format for easier parsing, or stay flexible/human-readable?

---

## Resources

- [DOC-salesforce-core-entities.md](./DOC-salesforce-core-entities.md) - Salesforce object reference
- [CLAUDE.md](../CLAUDE.md) - System architecture and design principles
- [PLAN-first.md](./PLAN-first.md) - Getting started guide
- Salesforce documentation: https://developer.salesforce.com/docs/atlas.en-us.object_reference.meta/object_reference/

---

**Last Updated:** 2025-10-13
**Status:** Planning phase complete, ready for Phase 1 implementation
