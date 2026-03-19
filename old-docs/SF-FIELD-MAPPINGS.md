# Salesforce to FS-CRM Field Mappings

This document describes how Salesforce fields are mapped to FS-CRM frontmatter fields during import.

## Overview

The SF-to-FS-CRM integration maps Salesforce sObject fields to YAML frontmatter in markdown files while preserving data fidelity and maintaining human readability.

**Configuration File**: `sf/mappings.yaml`

## Mapping Strategy

### 1. Core Principles

- **Preserve SF ID**: Always store the original Salesforce 18-character ID in `sf_id` field
- **Human-Readable Names**: Convert Salesforce field names from PascalCase to snake_case
- **Typed Links**: Replace foreign key IDs with typed wikilinks (e.g., `[[Account:acme-corp]]`)
- **Flexible Schema**: Use `additionalProperties: true` to accept custom fields
- **Metadata Tracking**: Track sync timestamps and audit fields

### 2. Field Name Transformations

| Salesforce | FS-CRM | Rule |
|-----------|--------|------|
| `Id` | `sf_id` | Preserve original ID |
| `Name` | `name` | Direct mapping (required) |
| `Type` | `{entity}_type` | Rename to avoid conflict with entity type |
| `AccountId` | `account_sf_id` + `account` | Store ID + create typed link |
| `Custom__Field__c` | `custom_field` | Strip `__c` suffix, convert to snake_case |
| `LastModifiedDate` | `sf_synced_at` | ISO8601 timestamp |

### 3. Relationship Resolution

Salesforce uses 18-character IDs for foreign keys. FS-CRM uses typed wikilinks.

**Two-Pass Strategy:**
1. **Pass 1**: Import all records and build `SF_ID → Slug` mapping
2. **Pass 2**: Resolve all relationships and create typed links

**Example:**
```json
// Salesforce Contact
{
  "Id": "0031a00000Abc456",
  "Name": "John Doe",
  "AccountId": "0011a00000Xyz123"
}
```

```yaml
# FS-CRM Contact
---
id: con_01j8k3m4n5p6q7r8
type: Contact
name: John Doe
sf_id: 0031a00000Abc456
account_sf_id: 0011a00000Xyz123
account: "[[Account:acme-corporation]]"
sf_synced_at: 2025-10-13T05:48:00Z
---
```

## Global Field Mappings

These fields apply to **all** Salesforce objects:

| Salesforce Field | FS-CRM Field | Type | Description |
|-----------------|--------------|------|-------------|
| `Id` | `sf_id` | string | Original SF ID (18 chars) |
| `CreatedDate` | `created_at` | date-time | Record creation timestamp |
| `LastModifiedDate` | `updated_at` | date-time | Last modification timestamp |
| `LastModifiedDate` | `sf_synced_at` | date-time | Last sync from SF |
| `CreatedById` | `created_by_sf_id` | string | SF User ID |
| `LastModifiedById` | `updated_by_sf_id` | string | SF User ID |
| `OwnerId` | `owner_sf_id` + `owner` | string | SF User ID + typed link |

### Fields to Skip

The following system fields are **not** imported:
- `SystemModstamp` - Internal SF timestamp
- `IsDeleted` - Only relevant for change data capture
- `MasterRecordId` - Merge tracking
- `LastActivityDate`, `LastViewedDate`, `LastReferencedDate` - Auto-computed

## Object-Specific Mappings

### Account

| Salesforce Field | FS-CRM Field | Type | Notes |
|-----------------|--------------|------|-------|
| `Name` | `name` | string | **Required** |
| `Type` | `account_type` | string | Renamed to avoid conflict |
| `Industry` | `industry` | string | |
| `Website` | `website` | string (uri) | |
| `Phone` | `phone` | string | |
| `Fax` | `fax` | string | |
| `AnnualRevenue` | `annual_revenue` | number | |
| `NumberOfEmployees` | `employee_count` | integer | Renamed for clarity |
| `Description` | markdown body | string | Goes to body, not frontmatter |
| `BillingStreet` | `billing_street` | string | Part of billing address |
| `BillingCity` | `billing_city` | string | |
| `BillingState` | `billing_state` | string | |
| `BillingPostalCode` | `billing_postal_code` | string | |
| `BillingCountry` | `billing_country` | string | |
| `ShippingStreet` | `shipping_street` | string | Part of shipping address |
| `ShippingCity` | `shipping_city` | string | |
| `ShippingState` | `shipping_state` | string | |
| `ShippingPostalCode` | `shipping_postal_code` | string | |
| `ShippingCountry` | `shipping_country` | string | |
| `ParentId` | `parent_account_sf_id` + `parent_account` | string | Hierarchical relationship |

**ID Prefix**: `acc_`

### Contact

| Salesforce Field | FS-CRM Field | Type | Notes |
|-----------------|--------------|------|-------|
| `Name` | `name` | string | **Required** (computed) |
| `FirstName` | `first_name` | string | |
| `LastName` | `last_name` | string | **Required** |
| `Title` | `title` | string | Job title |
| `Department` | `department` | string | |
| `Email` | `email` | string (email) | |
| `Phone` | `phone` | string | |
| `MobilePhone` | `mobile_phone` | string | |
| `Fax` | `fax` | string | |
| `AccountId` | `account_sf_id` + `account` | string | **Required** link to Account |
| `ReportsToId` | `reports_to_sf_id` + `reports_to` | string | Hierarchical relationship |
| `Description` | markdown body | string | |
| `MailingStreet` | `mailing_street` | string | Part of mailing address |
| `MailingCity` | `mailing_city` | string | |
| `MailingState` | `mailing_state` | string | |
| `MailingPostalCode` | `mailing_postal_code` | string | |
| `MailingCountry` | `mailing_country` | string | |

**ID Prefix**: `con_`

### Lead

| Salesforce Field | FS-CRM Field | Type | Notes |
|-----------------|--------------|------|-------|
| `Name` | `name` | string | **Required** (computed) |
| `FirstName` | `first_name` | string | |
| `LastName` | `last_name` | string | **Required** |
| `Company` | `company` | string | **Required** |
| `Title` | `title` | string | Job title |
| `Email` | `email` | string (email) | |
| `Phone` | `phone` | string | |
| `MobilePhone` | `mobile_phone` | string | |
| `Website` | `website` | string (uri) | |
| `LeadSource` | `lead_source` | string | |
| `Status` | `status` | string | |
| `Rating` | `rating` | string | |
| `Industry` | `industry` | string | |
| `NumberOfEmployees` | `employee_count` | integer | |
| `AnnualRevenue` | `annual_revenue` | number | |
| `Description` | markdown body | string | |
| `Street` | `street` | string | Part of address |
| `City` | `city` | string | |
| `State` | `state` | string | |
| `PostalCode` | `postal_code` | string | |
| `Country` | `country` | string | |

**ID Prefix**: `led_`

### Opportunity

| Salesforce Field | FS-CRM Field | Type | Notes |
|-----------------|--------------|------|-------|
| `Name` | `name` | string | **Required** |
| `AccountId` | `account_sf_id` + `account` | string | **Required** link to Account |
| `Amount` | `amount` | number | Deal value |
| `CloseDate` | `close_date` | date | **Required** |
| `StageName` | `stage` | string | **Required** |
| `Probability` | `probability` | integer | Win probability (0-100) |
| `Type` | `opportunity_type` | string | Renamed |
| `LeadSource` | `lead_source` | string | |
| `NextStep` | `next_step` | string | |
| `ForecastCategory` | `forecast_category` | string | |
| `IsClosed` | `is_closed` | boolean | |
| `IsWon` | `is_won` | boolean | |
| `Description` | markdown body | string | |

**ID Prefix**: `opp_`

### Campaign

| Salesforce Field | FS-CRM Field | Type | Notes |
|-----------------|--------------|------|-------|
| `Name` | `name` | string | **Required** |
| `Type` | `campaign_type` | string | Renamed |
| `Status` | `status` | string | |
| `StartDate` | `start_date` | date | |
| `EndDate` | `end_date` | date | |
| `ExpectedRevenue` | `expected_revenue` | number | |
| `BudgetedCost` | `budgeted_cost` | number | |
| `ActualCost` | `actual_cost` | number | |
| `ExpectedResponse` | `expected_response` | number | |
| `NumberSent` | `number_sent` | integer | |
| `IsActive` | `is_active` | boolean | |
| `Description` | markdown body | string | |
| `ParentId` | `parent_campaign_sf_id` + `parent_campaign` | string | Campaign hierarchy |

**ID Prefix**: `cmp_`

### Case

| Salesforce Field | FS-CRM Field | Type | Notes |
|-----------------|--------------|------|-------|
| `CaseNumber` | `case_number` | string | Auto-generated |
| `Subject` | `name` | string | **Required** |
| `Status` | `status` | string | |
| `Priority` | `priority` | string | |
| `Type` | `case_type` | string | Renamed |
| `Reason` | `reason` | string | |
| `Origin` | `origin` | string | |
| `AccountId` | `account_sf_id` + `account` | string | Link to Account |
| `ContactId` | `contact_sf_id` + `contact` | string | Link to Contact |
| `ParentId` | `parent_case_sf_id` + `parent_case` | string | Case hierarchy |
| `Description` | markdown body | string | |
| `IsClosed` | `is_closed` | boolean | |

**ID Prefix**: `cse_`

### Task & Event (Activities)

Both Task and Event map to the same FS-CRM `Activity` entity.

| Salesforce Field | FS-CRM Field | Type | Notes |
|-----------------|--------------|------|-------|
| `Subject` | `name` | string | **Required** |
| `Status` | `status` | string | Task only |
| `Priority` | `priority` | string | Task only |
| `ActivityDate` | `due_date` | date | Task only |
| `StartDateTime` | `start_time` | date-time | Event only, **Required** |
| `EndDateTime` | `end_time` | date-time | Event only |
| `DurationInMinutes` | `duration_minutes` | integer | Event only |
| `Location` | `location` | string | Event only |
| `IsAllDayEvent` | `is_all_day` | boolean | Event only |
| `WhoId` | `who_sf_id` + `related_to` | string | **Polymorphic**: Contact or Lead |
| `WhatId` | `what_sf_id` + `regarding` | string | **Polymorphic**: Account, Opp, etc. |
| `Description` | markdown body | string | |
| `IsClosed` | `is_completed` | boolean | Task only |

**ID Prefix**: `act_`

**Polymorphic Field Resolution**: `WhoId` and `WhatId` can reference multiple object types. The importer must query the object type before resolving the typed link.

### Product2

| Salesforce Field | FS-CRM Field | Type | Notes |
|-----------------|--------------|------|-------|
| `Name` | `name` | string | **Required** |
| `ProductCode` | `product_code` | string | SKU/code |
| `Description` | markdown body | string | |
| `IsActive` | `is_active` | boolean | |
| `Family` | `product_family` | string | Product category |

**ID Prefix**: `prd_`

## Advanced Field Handling

### Address Fields

Salesforce stores addresses as 5 separate fields. FS-CRM can:

**Option A: Keep Separate** (Recommended)
```yaml
billing_street: "123 Main St"
billing_city: "San Francisco"
billing_state: "CA"
billing_postal_code: "94105"
billing_country: "USA"
```

**Option B: Composite Field**
```yaml
billing_address: "123 Main St, San Francisco, CA 94105, USA"
```

The `compose_address` transformer in `mappings.yaml` supports Option B.

### Multi-Select Picklists

Salesforce uses semicolon-delimited strings:

```json
{
  "Technologies__c": "JavaScript;Python;Go"
}
```

FS-CRM converts to YAML array:

```yaml
technologies:
  - JavaScript
  - Python
  - Go
```

### Custom Fields

Custom fields ending with `__c` are transformed:

| Salesforce | FS-CRM | Transformation |
|-----------|--------|----------------|
| `Custom__Field__c` | `custom_field` | Strip `__c`, convert to snake_case |
| `Integration_Key__c` | `integration_key` | Strip `__c`, snake_case |

### Description/Notes Fields

Long-text fields like `Description` go to the markdown **body** instead of frontmatter:

```markdown
---
id: acc_01j8k3m4n5p6q7r8
type: Account
name: Acme Corporation
---

# Overview

Acme Corporation is a leading technology company specializing in...

## Key Products

- Product A
- Product B
```

## Import Workflow

### Step 1: Load Salesforce Data

Use the SF CLI or REST API to query records:

```bash
sf data query -o snessorg \
  -q "SELECT Id, Name, Industry, Website FROM Account" \
  --json > accounts.json
```

### Step 2: Build ID → Slug Mapping

```typescript
const sfIdToSlug = new Map<string, string>();
for (const record of accounts) {
  const slug = slugify(record.Name);
  sfIdToSlug.set(record.Id, slug);
}
```

### Step 3: Transform Records

```typescript
function transformAccount(sfRecord: any): FSRecord {
  return {
    id: generateULID('acc'),
    type: 'Account',
    name: sfRecord.Name,
    sf_id: sfRecord.Id,
    website: sfRecord.Website,
    industry: sfRecord.Industry,
    sf_synced_at: new Date().toISOString(),
    // ... more fields
  };
}
```

### Step 4: Resolve Relationships

```typescript
function resolveLinks(record: FSRecord): FSRecord {
  if (record.account_sf_id) {
    const slug = sfIdToSlug.get(record.account_sf_id);
    if (slug) {
      record.account = `[[Account:${slug}]]`;
    }
  }
  return record;
}
```

### Step 5: Generate Markdown

```typescript
function writeMarkdown(record: FSRecord, body: string) {
  const frontmatter = yaml.stringify(record);
  const content = `---\n${frontmatter}---\n\n# ${record.name}\n\n${body}`;
  fs.writeFileSync(`vault/accounts/${slug}.md`, content);
}
```

## Validation

All imported records are validated against JSON Schemas in `vault/_schemas/`:

```bash
npm run validate
```

The validator checks:
- Required fields are present
- Field types match schema
- `sf_id` matches pattern `^[a-zA-Z0-9]{18}$`
- Typed links resolve to existing files
- No duplicate slugs

## Testing

Unit tests for field transformations:

```typescript
describe('SF Field Mapping', () => {
  it('should transform Account fields correctly', () => {
    const sfAccount = {
      Id: '0011a00000Xyz123',
      Name: 'Acme Corp',
      Industry: 'Technology',
      Website: 'https://acme.com',
    };

    const fsAccount = transformRecord(sfAccount, accountMapping);

    expect(fsAccount.sf_id).toBe('0011a00000Xyz123');
    expect(fsAccount.name).toBe('Acme Corp');
    expect(fsAccount.industry).toBe('Technology');
  });
});
```

## Future Enhancements

### Bi-Directional Sync

Track which fields are modified locally vs. in Salesforce:

```yaml
# Field-level tracking
_field_sources:
  name: local  # Modified in FS-CRM
  website: salesforce  # Synced from SF
  industry: conflict  # Changed in both
```

### Attachment/File Handling

```yaml
attachments:
  - name: "proposal.pdf"
    path: "vault/_attachments/acc_xyz/proposal.pdf"
    sf_id: "00P1a00000Abc123"
```

### Chatter Feed Integration

Append Chatter posts to markdown body:

```markdown
## Chatter Feed

### 2024-10-01 14:30 - John Doe
Just closed the Q4 deal! 🎉

### 2024-09-25 10:15 - Jane Smith
Following up on product demo.
```

## References

- **Mapping Config**: `sf/mappings.yaml`
- **JSON Schemas**: `vault/_schemas/*.schema.json`
- **Object Analysis**: `sf/sf-dump-*/out/sobject-analysis.json`
- **Plan Document**: `docs/PLAN-sf-crm.md`
- **SF Object Reference**: https://developer.salesforce.com/docs/atlas.en-us.object_reference.meta/object_reference/

## Summary

This mapping strategy enables seamless import of Salesforce data into FS-CRM while:

✅ Preserving data fidelity (via `sf_id`)
✅ Maintaining human readability (snake_case, typed links)
✅ Supporting flexible schemas (additional properties)
✅ Enabling bi-directional sync (field tracking)
✅ Validating data integrity (JSON Schema + link validation)

For implementation details, see `docs/PLAN-sf-crm.md` Phase 2.
