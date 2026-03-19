# Cleaning the Vault and Databases

This guide explains how to clean, reset, and remove data from the FS-CRM vault and databases.

## Overview

The FS-CRM system stores data in multiple locations:
- **Markdown files**: Entity records in `vault/{entity-type}/`
- **SQLite database**: Projection at `vault/crm.db` (with `.db-shm` and `.db-wal` files)
- **Event logs**: Daily logs in `vault/_logs/events-{date}.md`
- **Change logs**: Legacy `vault/changes.log` file
- **Channel data**: Slack/Quip channel databases in `vault/_logs/channels.db`
- **Indexes**: Optional index files in `vault/_indexes/`

## Quick Reference

```bash
# Full reset (recommended for fresh start)
npm run reset

# Clean via CLI app (preserves database structure)
./cli-app/bin/run.js clean

# Full reseed (reset + seed with data)
npm run reseed

# Slow reseed (watch events process in real-time)
npm run reseed:slow
```

## Methods

### 1. `npm run reset` - Complete Data Wipe

**Script**: `scripts/reset-data.ts`

**What it does**:
- Deletes all entity markdown files from `vault/{entity-type}/`
- Deletes SQLite database: `vault/crm.db` (including WAL/SHM files)
- Deletes channel database: `vault/_logs/channels.db` (chat messages)
- Deletes change log: `vault/changes.log`
- Deletes all event logs: `vault/_logs/events-*.md`
- Preserves vault structure (`_schemas/`, `_hooks/`, `settings/`, etc.)

**When to use**:
- Starting fresh with new data
- Troubleshooting data corruption
- Before running `npm run reseed`

**Example**:
```bash
npm run reset
```

**Output**:
```
🧹 Resetting FS-CRM data...

📁 Clearing entity directories:
   ✓ accounts: 15 files
   ✓ contacts: 25 files
   ✓ opportunities: 20 files
   ...

🗄️  Deleted database: vault/crm.db (including WAL/SHM files)
📝 Deleted changes.log
📋 Deleted 3 event log(s)
💬 Deleted channels database (chat messages)

✨ Reset complete! Ready for fresh seeding.
```

### 2. CLI `clean` Command - Selective Cleaning

**Command**: `./cli-app/bin/run.js clean`

**What it does**:
- Deletes all entity markdown files
- Clears database tables (but keeps DB file structure)
- Deletes channel database (chat messages)
- Deletes event logs
- Deletes change log
- Deletes index files in `vault/_indexes/`
- Preserves database file, schemas, hooks, settings

**When to use**:
- Want to keep database file but clear data
- Testing without full reset
- Preserving database migrations/schema

**Example**:
```bash
# With confirmation prompt
./cli-app/bin/run.js clean

# Skip confirmation
./cli-app/bin/run.js clean --force
```

**Output**:
```
⚠️  This will delete all data in vault/
   - All entity records (accounts, contacts, etc.)
   - All event logs
   - Database (crm.db)
   - Change logs
   - Chat messages

   Structure (_schemas, _hooks, settings) will be preserved.

? Are you sure you want to continue? (y/N)

=== Cleaning vault data ===

✓ Cleared 15 records from accounts/
✓ Cleared 25 records from contacts/
✓ Cleared 20 records from opportunities/
✓ Cleared 3 event log files
✓ Cleared database (450 rows deleted)
✓ Deleted change log
✓ Cleared 2 index files
✓ Cleared channels database (chat messages)

✓ Vault cleaned! Removed 60 entity records.
   Structure preserved: _schemas/, _hooks/, _automation/, settings/
```

### 3. `npm run reseed` - Reset + Populate Data

**Script**: Composite command (`reset` → `seed` → `process-events` → `sync-files`)

**What it does**:
1. Runs `npm run reset` (complete wipe)
2. Seeds with sample data (accounts, contacts, opportunities, etc.)
3. Processes events into event log
4. Syncs all files to database

**When to use**:
- Need a clean system with sample data
- Testing with fresh dataset
- After schema changes

**Example**:
```bash
npm run reseed
```

See [README-reseed.md](./README-reseed.md) for full details on seeding.

## Database Files Explained

### Main Database
- **`vault/crm.db`**: Main SQLite database file

### Write-Ahead Log (WAL) Files
- **`vault/crm.db-wal`**: Write-Ahead Log file for transactions
- **`vault/crm.db-shm`**: Shared memory file for WAL mode

SQLite uses WAL mode for better concurrency. These files are automatically managed and will be deleted when you run `npm run reset`.

To manually checkpoint and remove WAL files:
```bash
sqlite3 vault/crm.db "PRAGMA wal_checkpoint(TRUNCATE);"
```

### Channel Databases
- **`vault/_logs/channels.db`**: Slack/Quip channel metadata and messages
- **`vault/_logs/channels.db-wal`**: WAL file for channels DB
- **`vault/_logs/channels.db-shm`**: SHM file for channels DB

**Cleaned by**: `npm run reset`, CLI `clean` command

These store all chat messages from Slack and Quip apps. They are now automatically cleaned when you run reset or clean commands.

## Log Files

### Event Logs
Daily event logs track all CRM operations:
- **Location**: `vault/_logs/events-{YYYY-MM-DD}.md`
- **Format**: Markdown with structured event blocks
- **Cleaned by**: `npm run reset`, CLI `clean` command

Example:
```
vault/_logs/events-2025-10-15.md
```

### Change Log (Legacy)
- **Location**: `vault/changes.log`
- **Format**: JSONL (one JSON object per line)
- **Status**: Legacy system, being phased out in favor of event logs
- **Cleaned by**: `npm run reset`, CLI `clean` command

## Entity Directories

Entity records are stored as markdown files with YAML frontmatter:

```
vault/
  accounts/           # Account records
  contacts/           # Contact records
  opportunities/      # Opportunity records
  leads/              # Lead records
  activities/         # Activity records
  tasks/              # Task records
  campaigns/          # Campaign records
  products/           # Product records
  quotes/             # Quote records
  events/             # Event records
  orders/             # Order records
  contracts/          # Contract records
  assets/             # Asset records
  cases/              # Case records
  knowledge/          # Knowledge articles
```

All are cleared by `npm run reset` and CLI `clean`.

## Preserved Structure

The following are **never deleted** by clean/reset commands:

```
vault/
  _schemas/          # JSON Schema definitions
  _hooks/            # Git validation hooks
  _automation/       # AI agent configs
  settings/          # Configuration files (crm.yaml)
  .obsidian/         # Obsidian workspace settings
```

## Manual Cleaning

### Remove all entity files
```bash
rm -rf vault/{accounts,contacts,opportunities,leads,activities,tasks}/*.md
```

### Remove database completely
```bash
rm -f vault/crm.db*
```

### Remove event logs
```bash
rm -f vault/_logs/events-*.md
```

### Remove change log
```bash
rm -f vault/changes.log
```

### Remove test artifacts
```bash
rm -f test-results/browser-*.png
```

### Remove channel databases
```bash
rm -f vault/_logs/channels.db*
```

## Troubleshooting

### Database is locked
If you get "database is locked" errors:

1. Stop all running processes:
```bash
npm run hooks:disable  # Disable hooks temporarily
killall -9 node        # Stop all Node processes
```

2. Remove WAL files:
```bash
rm -f vault/crm.db-wal vault/crm.db-shm
```

3. Try reset again:
```bash
npm run reset
```

### Event logs are huge
Event logs can grow large with many operations. To archive old logs:

```bash
# Archive logs older than 7 days
find vault/_logs -name "events-*.md" -mtime +7 -exec gzip {} \;

# Or delete them
find vault/_logs -name "events-*.md" -mtime +7 -delete
```

### Orphaned test data
Test messages from latency tests are automatically cleaned, but if you need to manually clean:

```bash
# Edit today's event log and remove blocks containing "two-browser-test-"
vim vault/_logs/events-$(date +%Y-%m-%d).md
```

## Safety Tips

1. **Always commit before cleaning**: Make sure your vault is committed to git
2. **Use `--force` carefully**: The CLI clean command prompts for confirmation by default
3. **Backup important data**: Event logs and databases can't be recovered after deletion
4. **Stop services first**: Stop API, worker, and app servers before cleaning
5. **Check git status**: Run `git status` to see what will be lost

## Related Documentation

- [README-reseed.md](./README-reseed.md) - Complete guide to seeding data
- [CURRENT-oct1425.md](./CURRENT-oct1425.md) - System architecture and data flow
- [README-test-latency.md](./README-test-latency.md) - Testing and test cleanup

## Common Workflows

### Fresh start with sample data
```bash
npm run reseed
```

### Clear data but keep structure
```bash
./cli-app/bin/run.js clean --force
```

### Complete wipe
```bash
npm run reset
```

### Reset and start services
```bash
npm run reset && npm run seed && npm run start:all
```

### Clean test artifacts
```bash
rm -f test-results/*.png
rm -f vault/_logs/channels.db*
```
