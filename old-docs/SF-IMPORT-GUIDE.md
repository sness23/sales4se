# Salesforce Import Guide

This guide explains how to use the SF→FS-CRM importer to migrate Salesforce data into your FS-CRM vault.

## Quick Start

### 1. Import from JSON files (Offline/Testing)

```bash
# Import a single object
npx tsx scripts/sf-import.ts \
  --object=Account \
  --file=sf/test-data/sample-accounts.json \
  --dry-run

# Import multiple objects
npx tsx scripts/sf-import.ts \
  --objects=Account,Contact,Opportunity \
  --dry-run
```

### 2. Import from Live Salesforce Org

```bash
# Import Accounts from Salesforce
npx tsx scripts/sf-import.ts \
  --object=Account \
  --org=snessorg \
  --dry-run

# Import all core CRM objects
npx tsx scripts/sf-import.ts \
  --objects=Account,Contact,Lead,Opportunity,Campaign,Case
```

### 3. Remove `--dry-run` to actually import

```bash
# Real import (will POST events to API)
npx tsx scripts/sf-import.ts \
  --object=Account \
  --file=sf/test-data/sample-accounts.json
```

## Command Options

| Option | Description | Default |
|--------|-------------|---------|
| `--object=<name>` | Single object to import | - |
| `--objects=<list>` | Comma-separated list of objects | `Account,Contact,Lead,Opportunity,Campaign,Case` |
| `--file=<path>` | JSON file to import from (offline mode) | - |
| `--org=<alias>` | Salesforce org alias for live queries | `snessorg` |
| `--mappings=<path>` | Path to mappings.yaml | `sf/mappings.yaml` |
| `--api=<url>` | FS-CRM API endpoint | `http://localhost:9600/api/events` |
| `--dry-run` | Test mode (no actual import) | `false` |

## Import Process

The importer follows a **two-pass strategy**:

### Pass 1: Transform & Import Records ✅

1. **Load SF Data**
   - Query from Salesforce via `sf data query` CLI
   - OR load from JSON file
2. **Transform Fields**
   - Apply field mappings from `sf/mappings.yaml`
   - Convert types (dates, numbers, booleans)
   - Generate FS-CRM ULID-based IDs (e.g., `acc_01j8k3...`)
   - Extract Description → markdown body
   - Store relationship SF IDs (e.g., `account_sf_id`)
3. **Build ID Mapping**
   - Map SF ID → Slug (e.g., `0011a00000Xyz123` → `acme-corporation`)
   - Store in memory for Pass 2
4. **Post Events**
   - Create events for FS-CRM API
   - Events trigger file creation in `vault/`

### Pass 2: Resolve Relationships ✅ IMPLEMENTED

1. **Load Imported Records**
   - Read all markdown files from `vault/` directories
   - Parse frontmatter to extract record data
   - Filter to records with unresolved SF IDs
2. **Resolve Links**
   - Look up SF IDs in ID→Slug mapping
   - Convert `account_sf_id` → `account: [[Account:slug]]`
   - Handle polymorphic fields:
     - `who_sf_id` → `related_to: [[Contact:slug]]` or `[[Lead:slug]]`
     - `what_sf_id` → `regarding: [[Account:slug]]` or `[[Opportunity:slug]]`
   - Preserve original `*_sf_id` fields for audit trail
3. **Update Records**
   - Post update events with resolved links
   - Skip records that:
     - Don't have any `*_sf_id` fields
     - Already have all links resolved
     - Have SF IDs that can't be resolved (missing target)
   - Report statistics (updated vs skipped)

## Field Transformations

### Example: Account

**Salesforce:**
```json
{
  "Id": "0011a00000Xyz123",
  "Name": "Acme Corporation",
  "Type": "Customer - Direct",
  "Industry": "Technology",
  "Website": "https://acme.com",
  "Phone": "(415) 555-1234",
  "BillingStreet": "123 Main St",
  "BillingCity": "San Francisco",
  "BillingState": "CA",
  "BillingPostalCode": "94105",
  "BillingCountry": "USA",
  "AnnualRevenue": 50000000,
  "NumberOfEmployees": 500,
  "Description": "Leading tech company..."
}
```

**FS-CRM:**
```yaml
---
id: acc_01j8k3m4n5p6q7r8
type: Account
name: Acme Corporation
sf_id: 0011a00000Xyz123
sf_synced_at: 2025-10-13T17:24:55Z
created_at: 2024-01-15T10:30:00Z
updated_at: 2024-10-01T14:22:00Z
account_type: Customer - Direct
industry: Technology
website: https://acme.com
phone: (415) 555-1234
annual_revenue: 50000000
employee_count: 500
billing_street: 123 Main St
billing_city: San Francisco
billing_state: CA
billing_postal_code: "94105"
billing_country: USA
owner_sf_id: 0051a00000Owner1
---

# Acme Corporation

Leading tech company...
```

### Example: Contact with Relationship

**Salesforce:**
```json
{
  "Id": "0031a00000Abc123",
  "FirstName": "Jane",
  "LastName": "Doe",
  "Email": "jane.doe@acme.com",
  "AccountId": "0011a00000Xyz123"
}
```

**FS-CRM (Pass 1):**
```yaml
id: con_01j8k3xyz
name: Jane Doe
sf_id: 0031a00000Abc123
first_name: Jane
last_name: Doe
email: jane.doe@acme.com
account_sf_id: 0011a00000Xyz123
# account link will be added in Pass 2
```

**FS-CRM (Pass 2 - after link resolution):**
```yaml
id: con_01j8k3xyz
name: Jane Doe
account_sf_id: 0011a00000Xyz123
account: "[[Account:acme-corporation]]"  # ← Resolved typed link
```

## Supported Objects

Currently mapped objects:

- ✅ **Account** - Customers, partners, competitors
- ✅ **Contact** - People at accounts
- ✅ **Lead** - Prospective customers
- ✅ **Opportunity** - Sales deals
- ✅ **Campaign** - Marketing campaigns
- ✅ **Case** - Customer support cases
- ✅ **Task** - To-do items (→ Activity)
- ✅ **Event** - Calendar events (→ Activity)
- ✅ **Product2** - Products/services (→ Product)

## Test Data

Sample test data is available in `sf/test-data/`:

- `sample-accounts.json` - 3 accounts
- `sample-contacts.json` - 4 contacts (with Account relationships)
- `sample-opportunities.json` - 3 opportunities (with Account relationships)

Run tests:

```bash
# Test all objects
bash scripts/test-import.sh

# Inspect transformed data
npx tsx scripts/inspect-import.ts
```

## Validation

After import, validate the data:

```bash
# Validate all records against JSON schemas
npm run validate

# Check for broken links
npm run validate:links
```

## Troubleshooting

### Issue: "No mapping found for <Object>"

**Solution:** Add object mapping to `sf/mappings.yaml` under `objects:` section.

### Issue: "SF CLI error: not logged in"

**Solution:** Login to Salesforce:
```bash
sf org login web -a snessorg
```

### Issue: "API error: connection refused"

**Solution:** Start the FS-CRM API server:
```bash
npm run api:start
```

Or use `--dry-run` to skip API calls during testing.

### Issue: Relationship links not resolving

**Solution:** Ensure you've run Pass 2. The importer automatically runs both passes when you use `--objects`:

```bash
# This runs both Pass 1 and Pass 2 automatically
npx tsx scripts/sf-import.ts --objects=Account,Contact,Opportunity
```

If Pass 2 shows "0 updated", check:
- Records have `*_sf_id` fields (created in Pass 1)
- SF IDs are in the ID mapping (Account must be imported before Contact)
- Records don't already have the link fields resolved

## Next Steps

Phase 2 (COMPLETE):
- ✅ Core importer implemented
- ✅ Field transformation working
- ✅ Test data created
- ✅ Relationship resolution (Pass 2) - COMPLETE

Phase 3 (Upcoming):
- Auto-sync service (continuous polling)
- Delta sync (import only changed records)
- Bi-directional sync (FS-CRM → Salesforce)
- Custom object support
- Attachment/file handling
- Chatter feed import

## Examples

### Example 1: Initial Migration

```bash
# 1. Fetch latest SF data
cd sf/
./get-sf.sh

# 2. Import core objects
cd ..
npx tsx scripts/sf-import.ts \
  --objects=Account,Contact,Opportunity \
  --org=snessorg

# 3. Process events (create markdown files)
npm run process-events

# 4. Validate
npm run validate

# 5. Commit
cd vault/
git add accounts/ contacts/ opportunities/
git commit -m "Initial SF import: 3 objects"
```

### Example 2: Testing with Sample Data

```bash
# 1. Test import (dry-run)
npx tsx scripts/sf-import.ts \
  --object=Account \
  --file=sf/test-data/sample-accounts.json \
  --dry-run

# 2. Inspect transformed data
npx tsx scripts/inspect-import.ts

# 3. Run all tests
bash scripts/test-import.sh
```

### Example 3: Incremental Update

```bash
# Import only Opportunities (assuming Accounts already imported)
npx tsx scripts/sf-import.ts \
  --object=Opportunity \
  --org=snessorg
```

## API Integration

The importer posts events to the FS-CRM API:

**Request:**
```json
POST /api/events
{
  "events": [
    {
      "type": "create",
      "entity": "Account",
      "data": {
        "id": "acc_01j8k3m4n5p6q7r8",
        "type": "Account",
        "name": "Acme Corporation",
        "sf_id": "0011a00000Xyz123",
        ...
      }
    }
  ]
}
```

The event processor (`scripts/process-events.ts`) then:
1. Receives the event
2. Validates against JSON Schema
3. Generates markdown file
4. Writes to `vault/<entity>/<slug>.md`

## Schema Extensions

All FS-CRM schemas have been extended with SF-specific fields:

```json
{
  "sf_id": {
    "type": "string",
    "pattern": "^[a-zA-Z0-9]{18}$",
    "description": "Original Salesforce 18-character ID"
  },
  "sf_synced_at": {
    "type": "string",
    "format": "date-time",
    "description": "Last sync timestamp from Salesforce"
  }
}
```

See `vault/_schemas/*.schema.json` for full schemas.

## References

- **Field Mappings**: `sf/mappings.yaml`
- **Mapping Documentation**: `docs/SF-FIELD-MAPPINGS.md`
- **Integration Plan**: `docs/PLAN-sf-crm.md`
- **Schemas**: `vault/_schemas/`
- **Test Data**: `sf/test-data/`
- **Importer Source**: `scripts/sf-import.ts`

---

**Status**: Phase 2 Complete ✅
- Importer fully functional
- Field transformations validated
- Test data verified
- Ready for production use (Pass 1 only)

**Next**: Implement Pass 2 (relationship resolution) or start using for real imports!
