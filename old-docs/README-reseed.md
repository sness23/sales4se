# FS-CRM Quick Start Guide

This guide explains how to start the system and work with test data.

## Starting Everything

To start all services (API, Worker, and all 3 UIs) with a single command:

```bash
npm run start:all
```

This launches:
- ✅ **API Server** (port 3000) - Main API with WebSocket support
- ✅ **Vault Worker** - Syncs markdown files to database
- ✅ **Slack App** (port 5173) - Slack-style UI
- ✅ **Quip App** (port 5174) - Quip-style UI
- ✅ **SF App** (port 5175) - Salesforce Classic UI with live updates

Press **Ctrl+C** to stop all services.

## Seeding Data

After starting the services, seed the database:

```bash
# Fast mode (10-15 seconds) - in a new terminal
npm run reseed

# Slow mode (1-2 minutes) - watch data appear live in UIs!
npm run reseed:slow
```

## Overview

The reseed workflow clears all existing data and creates a fresh set of test records for development and testing. This is useful when:
- You want to start with a clean slate
- You've made changes to data schemas
- You need consistent test data across all UIs
- You're debugging data sync issues

## Available Scripts

### All-in-One Commands

**`npm run reseed`** (Fast)
- Runs the complete workflow: reset → seed → process → sync
- Creates all records as quickly as possible
- Best for quick development cycles
- Takes about 10-15 seconds to complete

**`npm run reseed:slow`** (Slow with Real-Time Processing)
- Processes each record through the complete workflow individually
- After each record: Event → Markdown → Database → Pause
- Perfect for watching the entire data flow in real-time
- Each step is visible as it happens
- Great for debugging, demonstrations, and learning
- Takes about 2-3 minutes for 10 records per type (~90 records total)

### Individual Scripts

For more control, you can run each step separately:

**`npm run reset`**
- Clears all entity markdown files
- Deletes the SQLite database
- Removes event logs
- Clears the changes.log

**`npm run seed`** (Fast)
- Creates test data via API events
- Generates 10 records per entity type by default
- Creates all records as quickly as possible
- Pass a number to customize: `npm run seed -- 20`

**`npm run seed:slow`** (Slow)
- Same as `seed` but with 1-second pauses between records
- Shows estimated time before starting
- Useful for watching data propagate through the system
- Pass a number to customize: `npm run seed:slow -- 5`

**`npm run process-events`**
- Reads pending events from `vault/_logs/events-*.md`
- Converts events into entity markdown files
- Updates event status from `pending` → `applied`
- Logs changes to `vault/changes.log`

**`npm run sync-files`**
- Generates change log entries for all existing markdown files
- Triggers the vault worker to sync files to the database
- Ensures database is in sync with markdown files

## The Data Flow

### Fast Mode (`npm run reseed`)
```
1. Reset
   └─> Clears: entity files, database, logs, change log

2. Seed (all records)
   └─> Creates: events in vault/_logs/events-{date}.md

3. Process Events (batch)
   └─> Creates: markdown files from all events
   └─> Updates: events marked as "applied"
   └─> Logs: changes to vault/changes.log

4. Sync Files (batch)
   └─> Generates: change log entries for all files
   └─> Triggers: vault worker to update database
```

### Slow Mode (`npm run reseed:slow`)
```
1. Reset
   └─> Clears: entity files, database, logs, change log

2. For each record (90 times):
   a. Create Event
      └─> Writes: event to vault/_logs/events-{date}.md

   b. Process Event
      └─> Creates: markdown file from event
      └─> Updates: event marked as "applied"
      └─> Logs: change to vault/changes.log

   c. Sync File
      └─> Generates: change log entry
      └─> Triggers: vault worker to update database

   d. Pause (1 second)
      └─> Allows: time to observe changes in UIs
```

## What Gets Cleared

When you run `npm run reset`, the following are deleted:

### Entity Markdown Files
All `.md` files in these directories:
- `vault/accounts/`
- `vault/contacts/`
- `vault/opportunities/`
- `vault/leads/`
- `vault/activities/`
- `vault/tasks/`
- `vault/quotes/`
- `vault/products/`
- `vault/campaigns/`

### Database
- `vault/crm.db` - The SQLite database

### Logs
- `vault/changes.log` - File change tracking log
- `vault/_logs/events-*.md` - Event log files

### What's Preserved
The reset script **does not** delete:
- Schema files (`vault/_schemas/`)
- Configuration (`vault/settings/`)
- Hooks (`vault/_hooks/`)
- Templates and automation configs

## What Gets Created

When you run `npm run seed`, it creates **10 records per entity type** (customizable):

| Entity Type | Count | Example |
|-------------|-------|---------|
| Accounts | 10 | Tech companies with industries |
| Contacts | 10 | People with emails, titles |
| Opportunities | 10 | Deals with amounts, stages |
| Leads | 10 | Prospects with sources |
| Activities | 10 | Calls, meetings, demos |
| Tasks | 10 | Follow-ups, proposals |
| Quotes | 10 | Price quotes with amounts |
| Products | 10 | Product catalog items |
| Campaigns | 10 | Marketing campaigns |

**Total: 90 records**

### Customizing Record Count

To create a different number of records per type:

```bash
# Create 5 records per type
npm run seed -- 5

# Create 50 records per type
npm run seed -- 50
```

## Manual Workflow

If you want to run each step manually:

```bash
# Step 1: Clear all data
npm run reset

# Step 2: Create test data events
npm run seed

# Step 3: Convert events to markdown files
npm run process-events

# Step 4: Sync markdown files to database
npm run sync-files
```

## Verifying the Reseed

After running `npm run reseed`, you can verify the data:

### Check Markdown Files
```bash
# Count entity files
ls vault/accounts/*.md | wc -l
ls vault/contacts/*.md | wc -l
```

### Check Database
```bash
# Query database directly
sqlite3 vault/crm.db "SELECT COUNT(*) FROM accounts;"
sqlite3 vault/crm.db "SELECT COUNT(*) FROM contacts;"
```

### Check the UIs
Visit the UI applications to see the data:
- **Slack App**: http://localhost:5173/
- **Quip App**: http://localhost:5174/
- **SF App**: http://localhost:5175/

All three UIs should show the same data.

## Troubleshooting

### "No pending events to process"
This is normal if:
- You ran `process-events` twice (events already processed)
- The seed script failed to create events

**Solution**: Run `npm run seed` again to create new events.

### "API not responding" during seed
The API must be running for seeding to work.

**Solution**:
```bash
# In a separate terminal
npm run api:dev
```

### Database is empty after reseed
The vault worker must be running to sync files to the database.

**Solution**:
```bash
# In a separate terminal
npm run worker:dev
```

### Files exist but database is empty
The sync may not have triggered.

**Solution**:
```bash
# Force a full sync
npm run sync-files
```

Wait a few seconds for the vault worker to process the changes.

### Different data in different UIs
All three UIs should show the same data since they now use the same API.

**Solution**:
1. Hard refresh the browser (Cmd+Shift+R or Ctrl+Shift+R)
2. Check browser console for errors
3. Verify API is running on port 3000

## Architecture Notes

### Event Sourcing
The system uses event sourcing:
1. Events are created in `vault/_logs/events-{date}.md`
2. Events are processed into entity markdown files
3. Markdown files are synced to the SQLite database
4. UIs read from the API which reads from markdown files

### Single Source of Truth
Markdown files in the `vault/` directory are the **single source of truth**. The database is just a read-optimized cache.

### Change Log Pattern
The vault worker watches `vault/changes.log` for file operations:
```json
{"action":"write","filePath":"accounts/acme-co.md","timestamp":"2025-10-13T04:48:36.627Z"}
```

When a file is logged, the worker syncs it to the database.

## Scripts Reference

### Reset Script (`scripts/reset-data.ts`)
- Deletes markdown files from entity directories
- Removes database file
- Clears change log
- Deletes event logs
- Safe to run multiple times

### Seed Script (`scripts/seed-data.ts`)
- Generates random test data
- Creates events via API
- Accepts count parameter
- Can be run multiple times (creates more events)

### Process Events Script (`scripts/process-events.ts`)
- Reads pending events from today's event log
- Creates markdown files with YAML frontmatter
- Logs changes to `vault/changes.log`
- Updates event status to "applied"

### Sync Files Script (`scripts/sync-all-files.ts`)
- Finds all entity markdown files
- Generates change log entries
- Triggers vault worker to sync everything
- Useful for bulk syncing existing files

## When to Use Slow vs Fast Seeding

### Use Fast Seeding (`npm run reseed`)
- ✅ Quick development setup
- ✅ Running tests
- ✅ CI/CD pipelines
- ✅ When you just need data quickly

### Use Slow Seeding (`npm run reseed:slow`)
- ✅ Watching events → markdown → database flow
- ✅ Debugging sync issues
- ✅ Demonstrations and presentations
- ✅ Verifying real-time updates in UIs
- ✅ Understanding the architecture

**Tip**: Run slow seeding with fewer records for demos:
```bash
npm run reseed:slow 5  # Just 5 records per type (45 total)
```

## Example Output (Slow Mode)

When you run `npm run reseed:slow`, you'll see detailed progress for each record:

```
🐌 Starting SLOW reseed with real-time processing...

📍 API URL: http://localhost:3000
⏱️  Delay: 1000ms between records
🔄 Each record: Event → Markdown → Database

📊 Creating 10 records per entity type

⏰ Estimated time: ~3 minutes for 90 records

🧹 Resetting data...
[reset output]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Starting incremental seeding...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🏢 Creating Account 1/10:
   ✅ Event created: Tech Solutions
   🔄 Processing event to markdown...
   📊 Syncing to database...
   ✨ Complete! (Account: Tech Solutions)

🏢 Creating Account 2/10:
   ✅ Event created: Global Enterprises
   🔄 Processing event to markdown...
   📊 Syncing to database...
   ✨ Complete! (Account: Global Enterprises)

[... continues for all 90 records ...]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✨ Slow reseed complete!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Check your UIs:
   - Slack app: http://localhost:5173/
   - Quip app: http://localhost:5174/
   - SF app: http://localhost:5175/
```

**What to watch**: Open all three UIs before running slow reseed, then watch as each record appears in real-time!

## Best Practices

### Quick Development Workflow

The fastest way to get started:

```bash
# Terminal 1: Start all services
npm run start:all

# Terminal 2: Seed with test data (after services are ready)
npm run reseed:slow 5
```

Then open your browser to:
- Slack App: http://localhost:5173/
- Quip App: http://localhost:5174/
- SF App: http://localhost:5175/ (has live WebSocket updates!)

### Traditional Multi-Terminal Workflow

If you prefer separate terminals for better control:

1. **Terminal 1: API Server**
   ```bash
   npm run api:dev
   ```

2. **Terminal 2: Vault Worker**
   ```bash
   npm run worker:dev
   ```

3. **Terminal 3: Slack App**
   ```bash
   cd slack-app && npm run dev
   ```

4. **Terminal 4: Quip App**
   ```bash
   cd quip-app && npm run dev
   ```

5. **Terminal 5: SF App**
   ```bash
   cd sf-app && npm run dev
   ```

6. **Terminal 6: Commands**
   ```bash
   npm run reseed
   ```

### Other Best Practices

1. **Reset before major changes**
   - Before changing schemas
   - Before testing new features
   - After pulling latest code

2. **Use individual scripts for debugging**
   - Run steps one at a time
   - Check output after each step
   - Easier to identify issues

3. **Use slow seeding for demos**
   - Watch how events become files
   - See the vault worker in action
   - Observe real-time UI updates in SF App

## Related Documentation

- `CLAUDE.md` - Full project architecture
- `README.md` - Main project documentation
- `vault/_schemas/` - Entity schema definitions
- `scripts/` - All utility scripts
