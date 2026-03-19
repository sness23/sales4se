# FS-CRM CLI Application Plan

## Overview

Build a comprehensive CLI application using oclif framework that serves as the primary interface for managing the FS-CRM system, similar to how `@salesforce/cli` works for Salesforce.

## Current State

- oclif framework is set up in `cli-app/` directory
- Base configuration exists in `cli-app/package.json`
- Only example "hello" commands exist
- Functionality currently scattered across:
  - `src/index.ts` - Commander-based CLI with entity creation, validation, init, clean
  - `scripts/` - Various TypeScript scripts for seeding, resetting, processing events
  - `src/api.ts` - REST API server for event processing
  - `src/worker.ts` - File watcher and database sync worker

## Goals

Create a unified, professional CLI that:
1. Replaces the scattered Commander CLI and scripts
2. Provides intuitive commands for all CRM operations
3. Supports plugins and extensibility (oclif native)
4. Includes help documentation and examples
5. Works both locally and when installed globally via npm

## Command Structure

```
fscrm
├── init                    # Initialize vault and config
├── new <type> <name>       # Create new entity (with all options)
├── validate                # Run schema + link validation
├── clean                   # Clear all data (with --force)
├── db
│   ├── clear              # Clear database only
│   ├── status             # Show database statistics
│   └── vacuum             # Optimize database
├── seed
│   ├── all                # Seed all entity types
│   ├── <type>             # Seed specific entity type
│   └── demo               # Seed demo data (smaller dataset)
├── reset                  # Clear all data (alias for clean)
├── reseed                 # Reset + seed + process + sync
├── events
│   ├── list               # List recent events
│   ├── process            # Process pending events
│   └── status             # Show event statistics
├── sync
│   ├── files              # Sync all markdown files to database
│   └── status             # Show sync statistics
├── search
│   ├── <query>            # Full-text search across entities
│   ├── --type <type>      # Filter by entity type
│   └── --field <field>    # Search specific field
├── list <type>            # List entities of type
├── get <type> <id>        # Get specific entity details
├── query                  # Interactive REPL for querying
├── server
│   ├── start              # Start API server
│   ├── stop               # Stop API server
│   └── status             # Show server status
├── worker
│   ├── start              # Start file watcher worker
│   ├── stop               # Stop worker
│   └── status             # Show worker status
├── hooks
│   ├── install            # Install git hooks
│   ├── enable             # Enable hooks
│   ├── disable            # Disable hooks
│   └── status             # Show hooks status
├── config
│   ├── get <key>          # Get config value
│   ├── set <key> <value>  # Set config value
│   └── list               # List all config
└── doctor                 # Run system health checks
```

## Command Implementation Details

### 1. Core Commands

#### `fscrm init`
- **Purpose**: Initialize vault structure and default configuration
- **Implementation**:
  - Create directory structure (all entity dirs, _schemas, _hooks, etc.)
  - Generate default `vault/settings/crm.yaml`
  - Copy schemas from templates
  - Initialize git repo if not exists
  - Output success message with next steps
- **Source**: Migrate from `src/index.ts` init command

#### `fscrm new <type> <name>`
- **Purpose**: Create new entity records
- **Types**: account, contact, opportunity, activity, lead, task, quote, product, campaign, line-item, quote-line, event, order, contract, asset, case, knowledge
- **Options**: All current options from `src/index.ts` new command
- **Implementation**:
  - Generate ULID-based IDs with type prefixes
  - Create markdown file with frontmatter
  - Validate against schema
  - Optional git commit/push with --no-commit, --no-push flags
  - Support interactive mode with prompts for required fields
- **Source**: Migrate from `src/index.ts` new command

#### `fscrm validate`
- **Purpose**: Run schema and link validation
- **Implementation**:
  - Execute frontmatter validator (Node.js)
  - Execute link validator (Python)
  - Display validation errors with file:line references
  - Exit with non-zero status if errors found
- **Source**: Migrate from `src/index.ts` validate command

#### `fscrm clean` / `fscrm reset`
- **Purpose**: Clear all data from vault
- **Implementation**:
  - Require --force flag for confirmation
  - Clear all entity markdown files
  - Delete database file
  - Clear event logs and changes.log
  - Clear indexes
  - Preserve structure (_schemas, _hooks, settings)
- **Source**: Migrate from `src/index.ts` clean command and `scripts/reset-data.ts`

### 2. Database Commands

#### `fscrm db:clear`
- **Purpose**: Clear database tables but preserve file
- **Implementation**:
  - Connect to SQLite database
  - Delete all rows from all tables
  - Keep schema intact
  - Show tables cleared with row counts

#### `fscrm db:status`
- **Purpose**: Show database statistics
- **Implementation**:
  - Query all tables for row counts
  - Show database file size
  - Show last modification time
  - Display schema version if applicable

#### `fscrm db:vacuum`
- **Purpose**: Optimize database
- **Implementation**:
  - Run SQLite VACUUM command
  - Show size before/after
  - Rebuild indexes

### 3. Seeding Commands

#### `fscrm seed:all [count]`
- **Purpose**: Seed all entity types with test data
- **Arguments**:
  - `count` - Number of records per type (default: 10)
- **Options**:
  - `--slow` - Add delays between API calls
  - `--api-url <url>` - API server URL (default: http://localhost:9600)
- **Implementation**:
  - Check API server is running
  - Generate random test data for all entity types
  - Create events via API
  - Show progress with spinner
  - Display summary statistics
- **Source**: Migrate from `scripts/seed-data.ts`

#### `fscrm seed:<type> [count]`
- **Purpose**: Seed specific entity type
- **Types**: accounts, contacts, opportunities, leads, activities, tasks, quotes, products, campaigns, events, orders, contracts, assets, cases, knowledge
- **Implementation**: Same as seed:all but for single type

#### `fscrm seed:demo`
- **Purpose**: Seed curated demo data
- **Implementation**:
  - Create 5 accounts, 10 contacts, 8 opportunities, 5 quotes
  - Link entities logically (contacts → accounts, etc.)
  - Create realistic data flow
  - Good for demos and testing

### 4. Event Commands

#### `fscrm events:list [options]`
- **Purpose**: List events from event logs
- **Options**:
  - `--days <n>` - Events from last N days (default: 7)
  - `--limit <n>` - Max events to show (default: 20)
  - `--status <status>` - Filter by status (pending/applied/failed)
  - `--type <type>` - Filter by event type
  - `--json` - Output as JSON
- **Implementation**:
  - Read event log files from `vault/_logs/`
  - Parse markdown event blocks
  - Filter and paginate results
  - Display in table format

#### `fscrm events:process`
- **Purpose**: Process pending events into markdown files
- **Implementation**:
  - Read pending events from today's log
  - Process each event (create/update/delete)
  - Update event status in log
  - Show statistics (processed/failed)
  - Log any errors
- **Source**: Migrate from `scripts/process-events.ts`

#### `fscrm events:status`
- **Purpose**: Show event statistics
- **Implementation**:
  - Count events by status (pending/applied/failed)
  - Count events by type
  - Show events from last 7 days
  - Display in table format

### 5. Sync Commands

#### `fscrm sync:files`
- **Purpose**: Sync all markdown files to database
- **Implementation**:
  - Walk vault directories
  - Read and parse markdown files
  - Insert/update database records
  - Show progress with file count
  - Display errors if any
- **Source**: Migrate from `scripts/sync-all-files.ts`

#### `fscrm sync:status`
- **Purpose**: Show sync statistics
- **Implementation**:
  - Compare file counts vs database row counts
  - Show last sync time (from changes.log)
  - Show files pending sync
  - Display in table format

### 6. Search and Query Commands

#### `fscrm search <query> [options]`
- **Purpose**: Full-text search across all entities
- **Options**:
  - `--type <type>` - Filter by entity type
  - `--field <field>` - Search specific field
  - `--limit <n>` - Max results (default: 20)
  - `--format <format>` - Output format (table/json/csv)
- **Implementation**:
  - Query database with full-text search
  - Use SQLite FTS if available, otherwise LIKE
  - Display results with highlighting
  - Show entity type, name, ID, excerpt

#### `fscrm list <type> [options]`
- **Purpose**: List entities of specific type
- **Options**:
  - `--limit <n>` - Max results (default: 50)
  - `--sort <field>` - Sort by field
  - `--order <asc|desc>` - Sort order
  - `--format <format>` - Output format
- **Implementation**:
  - Query database for entity type
  - Display in table with key fields
  - Support pagination with --offset

#### `fscrm get <type> <id>`
- **Purpose**: Get detailed entity information
- **Implementation**:
  - Query database for entity
  - Display all fields
  - Show related entities
  - Option to open in editor

#### `fscrm query`
- **Purpose**: Interactive REPL for querying database
- **Implementation**:
  - Start REPL with SQL prompt
  - Support SQL queries
  - Support shorthand queries (e.g., "accounts where stage=customer")
  - Display results in table
  - Provide helper commands (.tables, .schema, .help)

### 7. Server Management Commands

#### `fscrm server:start [options]`
- **Purpose**: Start API server
- **Options**:
  - `--port <port>` - Port number (default: 9500)
  - `--detach` - Run in background
- **Implementation**:
  - Start Express server from `src/api.ts`
  - If detached, save PID to file
  - Show server URL
- **Source**: Migrate from `src/api.ts`

#### `fscrm server:stop`
- **Purpose**: Stop API server
- **Implementation**:
  - Read PID from file
  - Kill process
  - Clean up PID file

#### `fscrm server:status`
- **Purpose**: Show server status
- **Implementation**:
  - Check if server is running (PID file + process check)
  - Test connection to server
  - Show URL and uptime

### 8. Worker Management Commands

#### `fscrm worker:start [options]`
- **Purpose**: Start file watcher worker
- **Options**:
  - `--detach` - Run in background
- **Implementation**:
  - Start worker from `src/worker.ts`
  - Watch vault/ for file changes
  - Sync changes to database
  - If detached, save PID to file
- **Source**: Migrate from `src/worker.ts`

#### `fscrm worker:stop`
- **Purpose**: Stop worker
- **Implementation**:
  - Read PID from file
  - Kill process
  - Clean up PID file

#### `fscrm worker:status`
- **Purpose**: Show worker status
- **Implementation**:
  - Check if worker is running
  - Show files watched
  - Show last sync time

### 9. Hooks Commands

#### `fscrm hooks:install`
- **Purpose**: Install git hooks
- **Implementation**:
  - Symlink vault/_hooks/* to .git/hooks/
  - Make hooks executable
  - Show installed hooks
- **Source**: Migrate from `src/index.ts` install-hooks command

#### `fscrm hooks:enable` / `fscrm hooks:disable`
- **Purpose**: Enable/disable git hooks
- **Implementation**:
  - Rename hooks to .disabled or restore
  - Update hook status

#### `fscrm hooks:status`
- **Purpose**: Show hooks status
- **Implementation**:
  - List all hooks
  - Show enabled/disabled status
  - Show last execution time if available
- **Source**: Migrate from `scripts/toggle-hooks.sh`

### 10. Config Commands

#### `fscrm config:get <key>`
- **Purpose**: Get config value
- **Implementation**:
  - Read from `vault/settings/crm.yaml`
  - Support dot notation for nested keys
  - Display value

#### `fscrm config:set <key> <value>`
- **Purpose**: Set config value
- **Implementation**:
  - Read config file
  - Update value (support nested keys)
  - Validate value if schema exists
  - Write back to file

#### `fscrm config:list`
- **Purpose**: List all config
- **Implementation**:
  - Read config file
  - Display in tree format
  - Show file location

### 11. Utility Commands

#### `fscrm reseed [count]`
- **Purpose**: Complete reset and reseed workflow
- **Implementation**:
  - Run clean --force
  - Run seed:all <count>
  - Run events:process
  - Run sync:files
  - Show total time taken
- **Source**: Combine scripts from package.json reseed script

#### `fscrm doctor`
- **Purpose**: Run system health checks
- **Implementation**:
  - Check Node.js version
  - Check vault directory exists
  - Check database exists and accessible
  - Check git repo status
  - Check API server connectivity (if running)
  - Check Python3 available (for hooks)
  - Run validate (non-blocking)
  - Display report with warnings/errors

## Technical Implementation

### Dependencies to Add

```json
{
  "@oclif/core": "^4" (already installed),
  "@oclif/plugin-help": "^6" (already installed),
  "@oclif/plugin-plugins": "^5" (already installed),
  "inquirer": "^9", // For interactive prompts
  "chalk": "^5", // For colored output
  "ora": "^7", // For spinners
  "cli-table3": "^0.6", // For table output
  "cli-ux": "^6", // For CLI utilities
  "better-sqlite3": "^12", // For database access
  "gray-matter": "^4", // For markdown frontmatter
  "js-yaml": "^4", // For YAML parsing
  "ulidx": "^2", // For ID generation
  "chokidar": "^3", // For file watching
  "execa": "^8" // For spawning processes
}
```

### File Structure

```
cli-app/
├── src/
│   ├── commands/
│   │   ├── init.ts
│   │   ├── new.ts
│   │   ├── validate.ts
│   │   ├── clean.ts
│   │   ├── reset.ts
│   │   ├── reseed.ts
│   │   ├── doctor.ts
│   │   ├── query.ts
│   │   ├── search.ts
│   │   ├── list.ts
│   │   ├── get.ts
│   │   ├── db/
│   │   │   ├── clear.ts
│   │   │   ├── status.ts
│   │   │   └── vacuum.ts
│   │   ├── seed/
│   │   │   ├── all.ts
│   │   │   ├── demo.ts
│   │   │   └── [type].ts (dynamic)
│   │   ├── events/
│   │   │   ├── list.ts
│   │   │   ├── process.ts
│   │   │   └── status.ts
│   │   ├── sync/
│   │   │   ├── files.ts
│   │   │   └── status.ts
│   │   ├── server/
│   │   │   ├── start.ts
│   │   │   ├── stop.ts
│   │   │   └── status.ts
│   │   ├── worker/
│   │   │   ├── start.ts
│   │   │   ├── stop.ts
│   │   │   └── status.ts
│   │   ├── hooks/
│   │   │   ├── install.ts
│   │   │   ├── enable.ts
│   │   │   ├── disable.ts
│   │   │   └── status.ts
│   │   └── config/
│   │       ├── get.ts
│   │       ├── set.ts
│   │       └── list.ts
│   ├── lib/
│   │   ├── vault.ts          # Vault utilities
│   │   ├── database.ts       # Database utilities
│   │   ├── entities.ts       # Entity creation/management
│   │   ├── events.ts         # Event processing
│   │   ├── validation.ts     # Schema/link validation
│   │   ├── seeder.ts         # Data seeding utilities
│   │   ├── server.ts         # Server management
│   │   ├── worker.ts         # Worker management
│   │   ├── process.ts        # Process management (PID files)
│   │   └── output.ts         # Output formatting utilities
│   └── index.ts
├── test/
│   └── commands/
├── package.json
└── README.md
```

### Shared Utilities (`lib/`)

#### `lib/vault.ts`
```typescript
export function getVaultPath(): string
export function ensureVault(): void
export function getEntityDir(type: string): string
export function slugify(name: string): string
export function writeMarkdown(dir: string, filename: string, frontmatter: any, body: string): string
```

#### `lib/database.ts`
```typescript
export function getDatabase(): Database
export function closeDatabase(): void
export function clearDatabase(): Promise<void>
export function getDatabaseStats(): Promise<Stats>
export function queryEntities(type: string, options: QueryOptions): Promise<Entity[]>
```

#### `lib/entities.ts`
```typescript
export function generateId(type: string): string
export function createEntity(type: string, data: any): Promise<string>
export function validateEntity(data: any, schema: any): ValidationResult
export const ENTITY_TYPES: string[]
export const KIND_DIR: Record<string, string>
```

#### `lib/events.ts`
```typescript
export function listEvents(options: ListOptions): Promise<Event[]>
export function processEvents(): Promise<ProcessResult>
export function createEvent(type: string, entityType: string, entityId: string, data: any): Promise<string>
```

#### `lib/validation.ts`
```typescript
export function validateFrontmatter(): Promise<ValidationResult>
export function validateLinks(): Promise<ValidationResult>
export function runValidation(): Promise<boolean>
```

#### `lib/output.ts`
```typescript
export function formatTable(data: any[], columns: Column[]): string
export function formatJson(data: any, pretty?: boolean): string
export function formatCsv(data: any[]): string
export function printSuccess(message: string): void
export function printError(message: string): void
export function printWarning(message: string): void
```

### Configuration

Update `cli-app/package.json`:

```json
{
  "name": "fscrm-cli",
  "version": "1.0.0",
  "description": "CLI for FS-CRM - Filesystem-first AI CRM",
  "bin": {
    "fscrm": "./bin/run.js"
  },
  "oclif": {
    "bin": "fscrm",
    "dirname": "fscrm",
    "commands": "./dist/commands",
    "topicSeparator": ":",
    "topics": {
      "db": {
        "description": "Database management commands"
      },
      "seed": {
        "description": "Data seeding commands"
      },
      "events": {
        "description": "Event processing commands"
      },
      "sync": {
        "description": "File synchronization commands"
      },
      "server": {
        "description": "API server management"
      },
      "worker": {
        "description": "File watcher worker management"
      },
      "hooks": {
        "description": "Git hooks management"
      },
      "config": {
        "description": "Configuration management"
      }
    }
  }
}
```

## Error Handling

- All commands should have try/catch blocks
- Display user-friendly error messages
- Exit with appropriate exit codes:
  - 0: Success
  - 1: General error
  - 2: Validation error
  - 3: Configuration error
  - 4: Database error
- Log errors to stderr
- Support --debug flag for verbose output

## Output Formats

- Default: Human-readable tables with colors
- `--json`: JSON output for scripting
- `--csv`: CSV output for data export
- `--quiet`: Minimal output (errors only)
- `--verbose`: Detailed output with progress

## Testing Strategy

1. **Unit Tests**: Test individual utilities in `lib/`
2. **Command Tests**: Test each command with oclif test framework
3. **Integration Tests**: Test command workflows (init → new → validate)
4. **CI/CD**: Run tests on pull requests

## Documentation

1. **README.md**: Quick start guide and command overview
2. **Command Help**: Each command has detailed help via `fscrm help <command>`
3. **Examples**: Include examples in command descriptions
4. **Guides**: Create guides for common workflows in `docs/`

## Migration Path

1. **Phase 1**: Implement core commands (init, new, validate, clean) ✅
2. **Phase 2**: Implement database commands (db:*)
3. **Phase 3**: Implement seeding commands (seed:*)
4. **Phase 4**: Implement event commands (events:*)
5. **Phase 5**: Implement sync commands (sync:*)
6. **Phase 6**: Implement search/query commands
7. **Phase 7**: Implement server/worker management
8. **Phase 8**: Implement hooks/config commands
9. **Phase 9**: Polish, testing, and documentation
10. **Phase 10**: Deprecate old CLI and scripts

## Future Enhancements

- **Plugins**: Support custom commands via oclif plugins
- **Aliases**: Support command aliases (e.g., `fscrm a` for `fscrm new account`)
- **Templates**: Custom entity templates
- **Import/Export**: Bulk import/export (CSV, JSON)
- **AI Integration**: AI-powered suggestions and automation
- **Web UI**: Launch embedded web UI from CLI
- **Cloud Sync**: Sync to cloud storage
- **Multi-vault**: Support multiple vault configurations
- **Autocomplete**: Shell autocomplete for commands

## Success Criteria

1. All existing functionality from Commander CLI and scripts is replicated
2. Commands are intuitive and discoverable via help
3. Error messages are clear and actionable
4. Performance is acceptable (< 1s for most commands)
5. Tests cover > 80% of code
6. Documentation is comprehensive
7. CLI can be installed globally via npm
8. No breaking changes to existing data structures
