# Joined Tables in Markdown: A Guide to Relationships in FS-CRM

## What Are Joined Tables? (Database 101)

In traditional **relational databases** (like PostgreSQL, MySQL, or Salesforce's underlying database), data is stored in separate tables, and relationships between entities are established through **foreign keys** and **JOIN operations**.

### Example: Traditional Database Approach

**Accounts Table:**
```
id              | name          | industry
001ABC123       | TechStart Inc | Software
001XYZ789       | Acme Corp     | Manufacturing
```

**Contacts Table:**
```
id              | name       | account_id    | email
003DEF456       | Jane Smith | 001ABC123     | jane@techstart.com
003GHI789       | John Doe   | 001ABC123     | john@techstart.com
003JKL012       | Bob Lee    | 001XYZ789     | bob@acme.com
```

To get "all contacts for TechStart Inc", you'd write a **SQL JOIN**:
```sql
SELECT contacts.name, contacts.email
FROM contacts
INNER JOIN accounts ON contacts.account_id = accounts.id
WHERE accounts.name = 'TechStart Inc';
```

This **joins** the two tables together on the fly.

### The Three Types of Relationships

1. **One-to-Many (most common)**
   - One Account has many Contacts
   - One Opportunity has many Line Items
   - Implementation: Foreign key in the "many" table pointing to the "one" table
   - Example: `contacts.account_id → accounts.id`

2. **Many-to-One (inverse of above)**
   - Many Contacts belong to one Account
   - Same implementation, just viewed from the other direction

3. **Many-to-Many (requires junction table)**
   - Many Contacts can be related to many Opportunities
   - Many Leads can be in many Campaigns
   - Implementation: Requires a **junction table** (also called join table, bridge table, or associative entity)

   **Example: CampaignMember Junction Table**
   ```
   id        | campaign_id | lead_id     | status
   CM001     | CMP123      | LED456      | Sent
   CM002     | CMP123      | LED789      | Responded
   CM003     | CMP456      | LED456      | Sent
   ```
   This allows:
   - Campaign CMP123 to have multiple Leads (LED456, LED789)
   - Lead LED456 to be in multiple Campaigns (CMP123, CMP456)

## How FS-CRM Handles Relationships in Markdown

Your system **doesn't have traditional tables or JOINs**. Instead, it uses **two approaches** to represent relationships:

### Approach 1: Typed Wiki Links in Frontmatter

Store relationships as Obsidian-style wiki links directly in YAML frontmatter.

**Example: Contact → Account relationship**
```yaml
---
id: con_01k7xyz
type: Contact
name: Jane Smith
first_name: Jane
last_name: Smith
account: "[[Account:techstart-inc]]"        # Wiki link
account_sf_id: 001ABC123                     # Salesforce ID for sync
---
# Jane Smith

Contact notes here.
```

**This replaces:**
- Database foreign key: `account_id = 001ABC123`
- SQL JOIN: Query becomes file read + link parse
- "Joining" happens when you **click the link** in Obsidian

**How sync works:**
1. **Load (SF → Vault)**: `AccountId = 001ABC123` → Look up Account file with that SF ID → Generate `[[Account:techstart-inc]]` link
2. **Save (Vault → SF)**: Parse `[[Account:techstart-inc]]` → Read `techstart-inc.md` frontmatter → Extract `sf_id` → Update SF with `AccountId`

### Approach 2: Related Entity Lists in Body

For **one-to-many** relationships (where the "many" side has too many records to list in frontmatter), generate a section in the markdown body.

**Example: Account showing all related Contacts**
```markdown
---
id: acc_01k7abc
type: Account
name: TechStart Inc
---
# TechStart Inc

Account notes here.

## Related Entities

### Contacts (12)
- [[Contact:jane-smith]] - Jane Smith (CEO)
- [[Contact:john-doe]] - John Doe (CTO)
- [[Contact:sally-jones]] - Sally Jones (VP Sales)
... (more contacts)

### Opportunities (5)
- [[Opportunity:techstart-2025-deal]] - TechStart 2025 Deal ($500K)
- [[Opportunity:techstart-expansion]] - TechStart Expansion ($250K)
... (more opportunities)
```

**This replaces:**
- Reverse lookup query: `SELECT * FROM contacts WHERE account_id = '001ABC123'`
- Generated during sync by scanning all Contact files for matching `account` links

### Your Current Hybrid Approach

Based on your schemas and planning docs, you're using:

1. **Frontmatter links for "many-to-one"**: Contact → Account, Opportunity → Account, Contact → ReportsTo
2. **Body sections for "one-to-many"**: Account → Contacts, Account → Opportunities
3. **Separate entity files for junction tables**: OpportunityLineItem, QuoteLineItem

## Junction Tables in Your System

### What You Have

You've already implemented some junction entities:

#### 1. OpportunityLineItem (Products on Opportunities)
```yaml
---
id: oli_123
type: OpportunityLineItem
opportunity: "[[Opportunity:techstart-2025-deal]]"
product: "[[Product:enterprise-license]]"
quantity: 100
unit_price: 5000
total_price: 500000
---
```

**This represents the many-to-many relationship:**
- One Opportunity can have many Products
- One Product can appear on many Opportunities
- Junction entity stores: which Opportunity + which Product + quantity/price

#### 2. QuoteLineItem (Products on Quotes)
```yaml
---
id: qli_456
type: QuoteLineItem
quote: "[[Quote:techstart-q4-quote]]"
product: "[[Product:enterprise-license]]"
quantity: 50
unit_price: 4800
---
```

**Same pattern for Quote-Product relationships**

### What You're Missing (Common Salesforce Junction Objects)

Based on standard Salesforce data model, you're missing several common junction tables:

#### 1. **CampaignMember** (Leads/Contacts in Campaigns)

**The relationship:**
- Many Leads can be in many Campaigns
- Many Campaigns contain many Leads
- Extra data: member status, response date

**What it would look like:**
```yaml
---
id: cmb_789
type: CampaignMember
campaign: "[[Campaign:q4-webinar-series]]"
lead: "[[Lead:jane-smith]]"                    # or contact: for Contacts
status: Sent
has_responded: false
first_responded_date: null
sf_id: 00vXXXXXX
---
# Jane Smith - Q4 Webinar Series

Campaign member notes here.
```

**Without this junction entity:**
- You can't track which Leads are in which Campaigns
- You can't store campaign-specific data per member (status, response)
- Reporting on campaign effectiveness is difficult

#### 2. **OpportunityContactRole** (Contacts on Opportunities with Roles)

**The relationship:**
- One Opportunity can have many Contacts involved (decision maker, influencer, etc.)
- One Contact can be involved in many Opportunities
- Extra data: role, is_primary

**What it would look like:**
```yaml
---
id: ocr_012
type: OpportunityContactRole
opportunity: "[[Opportunity:techstart-2025-deal]]"
contact: "[[Contact:jane-smith]]"
role: Decision Maker
is_primary: true
sf_id: 00rXXXXXX
---
# Jane Smith - TechStart 2025 Deal (Decision Maker)

Notes about this person's involvement in this deal.
```

**Without this junction entity:**
- Opportunities only have one `primary_contact` link (many deals have multiple stakeholders)
- You can't track different roles people play in deals
- You can't query "all opportunities where Jane is a decision maker"

#### 3. **AccountContactRelationship** (Contacts at Multiple Accounts)

**The relationship:**
- Some Contacts work at multiple companies (consultants, board members)
- Tracks relationships between Contacts and Accounts beyond primary account
- Extra data: role, is_direct, is_active

**What it would look like:**
```yaml
---
id: acr_345
type: AccountContactRelationship
account: "[[Account:acme-corp]]"
contact: "[[Contact:jane-smith]]"
role: Board Member
is_direct: true
is_active: true
start_date: '2024-01-15'
sf_id: 099XXXXXXX
---
# Jane Smith @ Acme Corp (Board Member)

Relationship notes here.
```

**Without this junction entity:**
- Contacts can only belong to one `account` (not realistic for consultants, board members)
- You can't model complex organizational relationships

#### 4. **Task** (separate from Activity)

You have a Task schema, but it's worth noting this is sort of a junction-like entity:

**The relationship:**
- Tasks can be related to Contacts, Leads, Accounts, or Opportunities (polymorphic)
- Extra data: status, priority, due date, assigned to

**Your current schema has this covered**, just noting it for completeness.

## Querying Relationships in Your System

### Database Way (Traditional)
```sql
-- Get all Contacts for Account "TechStart Inc"
SELECT c.name, c.email
FROM contacts c
INNER JOIN accounts a ON c.account_id = a.id
WHERE a.name = 'TechStart Inc';
```

### Your Markdown Way

**Option 1: File scanning**
```typescript
// Find all Contact files with account link to techstart-inc
const contacts = [];
const contactFiles = glob.sync('vault/contacts/*.md');
for (const file of contactFiles) {
  const frontmatter = parseFrontmatter(file);
  if (frontmatter.account === '[[Account:techstart-inc]]') {
    contacts.push(frontmatter);
  }
}
```

**Option 2: Obsidian Dataview query**
```dataview
TABLE name, email, title
FROM "vault/contacts"
WHERE account = [[Account:techstart-inc]]
SORT name ASC
```

**Option 3: Pre-generated links in body**
The Account file already has the list in its "## Related Entities" section:
```markdown
## Related Entities

### Contacts (3)
- [[Contact:jane-smith]] - Jane Smith (CEO)
- [[Contact:john-doe]] - John Doe (CTO)
- [[Contact:sally-jones]] - Sally Jones (VP Sales)
```

## Trade-offs: Database vs Markdown

| Aspect | Traditional Database | Your Markdown System |
|--------|---------------------|---------------------|
| **Performance** | Fast queries with indexes | Slower (scan files or use generated lists) |
| **Query Language** | SQL (powerful, complex) | File scanning or Dataview (simpler) |
| **Schema Enforcement** | Database constraints | JSON Schema validation + git hooks |
| **Human Readable** | No (binary data) | Yes (plain text markdown) |
| **Version Control** | Difficult | Easy (git) |
| **Obsidian Integration** | None | Native (click links, graph view) |
| **Referential Integrity** | Database enforces | Git hooks validate |
| **Multi-User Edits** | Concurrency control | Git merge conflicts |
| **Scalability** | High (millions of rows) | Medium (thousands of files) |
| **AI Friendly** | Needs API | Direct file read (very AI-friendly) |

## What You Should Add

Based on your current implementation, I recommend adding:

### Priority 1: CampaignMember
**Why:** Campaigns are useless without tracking who's in them
**Impact:** High - unlocks marketing automation
**Complexity:** Medium - straightforward junction table

### Priority 2: OpportunityContactRole
**Why:** Most deals have multiple stakeholders
**Impact:** High - better deal tracking
**Complexity:** Medium - polymorphic relationship (Contact OR Lead)

### Priority 3: AccountContactRelationship
**Why:** Enables complex org charts
**Impact:** Medium - nice to have for enterprise sales
**Complexity:** Low - simple junction table

## Implementation Example: CampaignMember

### 1. Create Schema
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "CampaignMember.schema.json",
  "type": "object",
  "required": ["id", "type", "campaign", "status"],
  "properties": {
    "id": {
      "type": "string",
      "pattern": "^cmb_"
    },
    "type": {
      "const": "CampaignMember"
    },
    "campaign": {
      "type": "string",
      "description": "Link to campaign [[Campaign:slug]]"
    },
    "campaign_sf_id": {
      "type": "string",
      "pattern": "^[a-zA-Z0-9]{18}$"
    },
    "lead": {
      "type": "string",
      "description": "Link to lead [[Lead:slug]] (mutually exclusive with contact)"
    },
    "lead_sf_id": {
      "type": "string"
    },
    "contact": {
      "type": "string",
      "description": "Link to contact [[Contact:slug]] (mutually exclusive with lead)"
    },
    "contact_sf_id": {
      "type": "string"
    },
    "status": {
      "type": "string",
      "enum": ["Sent", "Responded", "Clicked", "Converted", "Error"]
    },
    "has_responded": {
      "type": "boolean"
    },
    "first_responded_date": {
      "type": "string",
      "format": "date-time"
    },
    "sf_id": {
      "type": "string",
      "pattern": "^[a-zA-Z0-9]{18}$"
    }
  },
  "additionalProperties": true
}
```

### 2. Create Directory
```bash
mkdir -p vault/campaign-members
```

### 3. Add to CLI
```typescript
// In src/index.ts
const KIND_DIR = {
  account: "accounts",
  contact: "contacts",
  opportunity: "opportunities",
  campaign: "campaigns",
  campaignmember: "campaign-members",  // Add this
  // ...
}

function idFor(kind: string): string {
  const ulid = ulidx();
  const prefixes = {
    account: "acc_",
    campaign: "cmp_",
    campaignmember: "cmb_",  // Add this
    // ...
  };
  return prefixes[kind] + ulid;
}
```

### 4. Example File
**vault/campaign-members/jane-smith-q4-webinar.md:**
```markdown
---
id: cmb_01k7j5abc123
type: CampaignMember
campaign: "[[Campaign:q4-webinar-series]]"
campaign_sf_id: 701ABC123
lead: "[[Lead:jane-smith]]"
lead_sf_id: 00QXYZ789
status: Responded
has_responded: true
first_responded_date: '2025-10-15T14:32:00Z'
sf_id: 00vDEF456
created_at: '2025-10-14T09:00:00Z'
---
# Jane Smith - Q4 Webinar Series

Jane responded to the webinar invitation and registered for Session 3.

## Notes
- Expressed interest in enterprise features
- Asked about pricing
- Scheduled follow-up call
```

### 5. Update Campaign Files to Show Members
**vault/campaigns/q4-webinar-series.md:**
```markdown
---
id: cmp_01k7j4xyz
type: Campaign
name: Q4 Webinar Series
status: active
---
# Q4 Webinar Series

Campaign description here.

## Campaign Members (247)

### Responded (23)
- [[CampaignMember:jane-smith-q4-webinar]] - Jane Smith (Lead)
- [[CampaignMember:john-doe-q4-webinar]] - John Doe (Contact)
... (more)

### Sent (224)
- [[CampaignMember:bob-jones-q4-webinar]] - Bob Jones (Lead)
... (more)
```

## Summary

**"Joined tables" in your system means:**

1. **Foreign keys** → Typed wiki links in frontmatter: `account: "[[Account:slug]]"`
2. **SQL JOINs** → Click links in Obsidian or scan files programmatically
3. **Junction tables** → Separate entity types in their own directories (OpportunityLineItem, QuoteLineItem)
4. **Referential integrity** → Git hooks validate links exist
5. **Reverse lookups** → Pre-generated "Related Entities" sections in parent files

**What you're missing:**
- CampaignMember (high priority)
- OpportunityContactRole (high priority)
- AccountContactRelationship (medium priority)

**Your design is sound!** You're not missing anything fundamental. You've correctly identified that:
- Junction tables = separate markdown files in their own directory
- Foreign keys = wiki links in frontmatter
- JOINs = file scanning or Obsidian queries

The question is whether you need more junction entities to fully model your CRM relationships. For a basic CRM, you have enough. For marketing automation or complex deal tracking, add the missing junction entities above.
