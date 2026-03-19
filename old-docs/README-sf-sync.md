# SF-SYNC(1) - Salesforce Entity Synchronization

## NAME

**sf-sync** - bidirectional sync between Salesforce and FS-CRM vault

## SYNOPSIS

```bash
npx tsx scripts/sf-sync-leads.ts <command> [options]
```

## DESCRIPTION

Synchronizes Salesforce entities with local markdown files in the vault. Maintains state between syncs for incremental updates using LastModifiedDate watermarks. Supports create, read, and update operations in both directions.

## COMMANDS

**load** [--full]
Load entities from Salesforce to vault. Default is incremental sync from last watermark. Use `--full` to ignore watermark and sync all records.

**save**
Save modified vault entities to Salesforce. Creates new records or updates existing ones based on presence of `sf_id` field. Writes SF ID back to local files after create.

**list**
Display all entities in vault with sync status, showing synced vs unsynced records and summary statistics.

**status**
Show sync state including last sync timestamp, direction (load/save), and cumulative statistics (total loaded, saved, errors).

## OPTIONS

**--full**
Perform full sync, ignoring last sync watermark. Only valid with `load` command.

## ENVIRONMENT

**SF_ORG**
Salesforce org alias for CLI commands. Defaults to 'snessorg'.

**API_URL**
Event API endpoint for posting entity changes. Defaults to 'http://localhost:9600/api'. Optional - sync continues if unavailable.

## FILES

**scripts/sf-sync-leads.ts**
Lead entity sync script.

**sf/sync-state-leads.json**
Persistent sync state with watermarks and statistics.

**vault/leads/**
Lead entity markdown files with YAML frontmatter.

**sf/mappings.yaml**
Field mapping definitions (Salesforce ↔ FS-CRM).

## FIELD MAPPINGS

### SF Lead → FS-CRM Lead

| Salesforce Field    | FS-CRM Field      | Type    |
|---------------------|-------------------|---------|
| FirstName           | first_name        | string  |
| LastName            | last_name         | string  |
| Name                | name              | string  |
| Company             | company           | string  |
| Title               | title             | string  |
| Email               | email             | string  |
| Phone               | phone             | string  |
| MobilePhone         | mobile_phone      | string  |
| Status              | status            | string  |
| Rating              | rating            | string  |
| LeadSource          | lead_source       | string  |
| Industry            | industry          | string  |
| NumberOfEmployees   | employee_count    | integer |
| AnnualRevenue       | annual_revenue    | number  |
| Description         | description       | string  |
| Street              | street            | string  |
| City                | city              | string  |
| State               | state             | string  |
| PostalCode          | postal_code       | string  |
| Country             | country           | string  |
| Website             | website           | string  |
| OwnerId             | owner_sf_id       | string  |
| CreatedById         | created_by_sf_id  | string  |
| LastModifiedById    | updated_by_sf_id  | string  |
| CreatedDate         | created_at        | ISO8601 |
| LastModifiedDate    | updated_at        | ISO8601 |
| Id                  | sf_id             | string  |

### Notes

- Description field is written to markdown body, not frontmatter
- Null and undefined values are filtered from frontmatter
- ULID generated with `led_` prefix for new local leads

## EXAMPLES

### Load all leads from Salesforce
```bash
npx tsx scripts/sf-sync-leads.ts load --full
```

### Incremental sync (only changed records)
```bash
npx tsx scripts/sf-sync-leads.ts load
```

### Save local leads to Salesforce
```bash
npx tsx scripts/sf-sync-leads.ts save
```

### Check sync status
```bash
npx tsx scripts/sf-sync-leads.ts status
```

### List all leads
```bash
npx tsx scripts/sf-sync-leads.ts list
```

## EXIT STATUS

**0** - Success
**1** - Usage error or fatal exception

Individual record errors during sync do not cause non-zero exit (errors tracked in state file).

## SYNC BEHAVIOR

### Load Direction (SF → Vault)

1. Query SF with SOQL using LastModifiedDate filter
2. For each SF record:
   - Check if exists locally by `sf_id`
   - If exists: update local fields, preserve local `id`
   - If new: generate ULID `id`, create file
3. Write markdown file with frontmatter + body
4. Update state watermark to max(LastModifiedDate)

### Save Direction (Vault → SF)

1. Find local files with `updated_at > last_sync`
2. For each modified local record:
   - If has `sf_id`: update SF record via CLI
   - If no `sf_id`: create SF record, write returned ID to local
3. Update state watermark to current timestamp

### Incremental Sync

Watermarks track last sync timestamp. Load uses `WHERE LastModifiedDate > watermark`. Save uses `updated_at > watermark` file filter. Use `--full` to ignore watermark.

## STATE FILE SCHEMA

```json
{
  "lastSync": "2025-10-14T19:47:14.909Z",
  "lastSyncDirection": "load",
  "stats": {
    "totalLoaded": 6,
    "totalSaved": 2,
    "lastLoadCount": 3,
    "lastSaveCount": 1,
    "errors": 0
  }
}
```

## MARKDOWN FILE FORMAT

```yaml
---
id: led_01k7j46e8qjb51ramr2x8g54hy
type: Lead
name: John Doe
first_name: John
last_name: Doe
company: Acme Corp
title: VP Sales
email: john.doe@acme.com
phone: 555-1234
status: Open - Not Contacted
sf_id: 00QKW00001ApszI2AR
sf_synced_at: '2025-10-14T19:47:14.840Z'
created_at: '2025-10-14T15:30:23.000Z'
updated_at: '2025-10-14T15:30:23.000Z'
created_by_sf_id: 0051a000000Q6dsAAC
updated_by_sf_id: 0051a000000Q6dsAAC
owner_sf_id: 0051a000000Q6dsAAC
---
# John Doe

Lead description and notes go here.
```

## DEPENDENCIES

- **Salesforce CLI** - `sf` command must be installed and authenticated
- **Node.js** - v18+ with ES modules support
- **tsx** - TypeScript execution engine
- **npm packages** - ulidx, gray-matter, js-yaml

## SEE ALSO

sf-data(1), sf-org(1), vault/_schemas/Lead.schema.json, sf/mappings.yaml

## NOTES

- Event API posting is non-fatal (continues if unavailable)
- Product sync script available at scripts/sf-sync-products.ts
- Schema validation occurs via git pre-commit hooks (not in sync script)
- Markdown files are SSOT; SF is treated as cache/mirror

## AUTHORS

FS-CRM Salesforce Sync
Generated via Claude Code
