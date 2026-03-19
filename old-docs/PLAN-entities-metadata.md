# PLAN: Metadata-Driven Entity System Implementation

## Overview

This document provides a detailed implementation and testing plan for transforming FS-CRM from hardcoded entities to a metadata-driven architecture. Based on the vision in `VISION-entities-metadata.md`.

**Timeline:** 10-16 weeks (6 phases)
**Risk Level:** Medium-High (requires architectural refactoring)
**Rollback Strategy:** Feature flags + parallel implementation (old system stays until new system proven)

---

## Phase 1: Metadata Registry (Weeks 1-2)

### Goals
- Load and parse entity metadata from YAML files
- Hot-reload on file changes
- Validate metadata schema
- Build in-memory registry

### Implementation Tasks

#### 1.1: Define Metadata Schema
**Files:** `vault/_schemas/EntityMetadata.schema.json`

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["entity", "schema", "database"],
  "properties": {
    "entity": {
      "type": "object",
      "required": ["name", "namespace", "version"],
      "properties": {
        "name": { "type": "string", "pattern": "^[A-Z][a-zA-Z0-9_]*$" },
        "namespace": { "type": "string", "pattern": "^@[a-z0-9-]+(/[a-z0-9-]+)?$" },
        "version": { "type": "string", "pattern": "^\\d+\\.\\d+(\\.\\d+)?$" }
      }
    },
    "schema": { "type": "object" },
    "database": {
      "type": "object",
      "required": ["table", "columns"],
      "properties": {
        "table": { "type": "string" },
        "columns": { "type": "object" }
      }
    }
  }
}
```

**Acceptance Criteria:**
- [ ] Schema validates valid entity metadata
- [ ] Schema rejects invalid namespace formats
- [ ] Schema enforces required fields

**Test:** `tests/unit/metadata/schema-validation.test.ts`

---

#### 1.2: Create MetadataRegistry Class
**Files:** `src/lib/metadata-registry.ts`

```typescript
import { watch } from 'chokidar'
import { readFileSync, readdirSync } from 'fs'
import { join } from 'path'
import { parse } from 'yaml'
import Ajv from 'ajv'

export interface EntityMetadata {
  entity: {
    name: string
    label: string
    labelPlural: string
    namespace: string
    version: string
    apiName: string
    idPrefix: string
    idFormat: 'ulid' | 'uuid'
    directory: string
    slugField: string
  }
  schema: any // JSON Schema object
  database: {
    table: string
    columns: Record<string, ColumnDef>
    indexes?: IndexDef[]
  }
  events?: {
    onCreate?: { mapping: 'auto' | 'custom' }
    onUpdate?: { mapping: 'auto' | 'custom' }
    onDelete?: { mapping: 'auto' | 'custom' }
  }
  api?: {
    enabled: boolean
    endpoints?: Record<string, string>
  }
}

export interface ColumnDef {
  type: 'TEXT' | 'INTEGER' | 'REAL' | 'BLOB'
  primaryKey?: boolean
  notNull?: boolean
  default?: any
  fromSchema: string // Maps to schema property
  extractFrom?: 'wikilink' | 'direct'
  foreignKey?: {
    table: string
    column: string
    onDelete: 'CASCADE' | 'SET NULL' | 'RESTRICT'
  }
}

export interface IndexDef {
  name: string
  columns: string[]
  unique?: boolean
}

export class MetadataRegistry {
  private entities: Map<string, EntityMetadata> = new Map()
  private metadataDir: string
  private validator: Ajv
  private watcher?: any

  constructor(metadataDir: string) {
    this.metadataDir = metadataDir
    this.validator = new Ajv()
    // Load schema for validation
    const schema = JSON.parse(
      readFileSync(join(__dirname, '../vault/_schemas/EntityMetadata.schema.json'), 'utf-8')
    )
    this.validator.addSchema(schema, 'EntityMetadata')
  }

  /**
   * Load all entity metadata from disk
   */
  public loadAll(): void {
    const namespaceDirs = readdirSync(this.metadataDir, { withFileTypes: true })
      .filter(d => d.isDirectory())

    for (const nsDir of namespaceDirs) {
      const namespace = nsDir.name
      const versionDirs = readdirSync(join(this.metadataDir, namespace), { withFileTypes: true })
        .filter(d => d.isDirectory())

      for (const verDir of versionDirs) {
        const version = verDir.name
        const entityFiles = readdirSync(join(this.metadataDir, namespace, version))
          .filter(f => f.endsWith('.entity.yml'))

        for (const file of entityFiles) {
          const path = join(this.metadataDir, namespace, version, file)
          this.loadEntity(path, namespace, version)
        }
      }
    }

    console.log(`✓ Loaded ${this.entities.size} entity definitions`)
  }

  /**
   * Load a single entity metadata file
   */
  private loadEntity(filePath: string, namespace: string, version: string): void {
    try {
      const content = readFileSync(filePath, 'utf-8')
      const metadata = parse(content) as EntityMetadata

      // Validate against schema
      const valid = this.validator.validate('EntityMetadata', metadata)
      if (!valid) {
        throw new Error(`Invalid metadata: ${JSON.stringify(this.validator.errors)}`)
      }

      // Create composite key: namespace/version/EntityName
      const key = `${namespace}/${version}/${metadata.entity.name}`
      this.entities.set(key, metadata)

      console.log(`✓ Loaded entity: ${key}`)
    } catch (err) {
      console.error(`✗ Failed to load ${filePath}:`, err)
      throw err
    }
  }

  /**
   * Get entity metadata by namespace, version, and name
   */
  public getEntity(namespace: string, version: string, entityName: string): EntityMetadata | undefined {
    const key = `${namespace}/${version}/${entityName}`
    return this.entities.get(key)
  }

  /**
   * Get all entities for a namespace/version
   */
  public getEntitiesByNamespace(namespace: string, version?: string): EntityMetadata[] {
    const results: EntityMetadata[] = []
    for (const [key, metadata] of this.entities.entries()) {
      const [ns, ver] = key.split('/')
      if (ns === namespace && (!version || ver === version)) {
        results.push(metadata)
      }
    }
    return results
  }

  /**
   * Get all loaded entities
   */
  public getAllEntities(): EntityMetadata[] {
    return Array.from(this.entities.values())
  }

  /**
   * Watch for file changes and hot-reload
   */
  public watchForChanges(callback?: (metadata: EntityMetadata) => void): void {
    this.watcher = watch(`${this.metadataDir}/**/*.entity.yml`, {
      persistent: true,
      ignoreInitial: true,
    })

    this.watcher.on('change', (path: string) => {
      console.log(`🔄 Detected change: ${path}`)
      // Extract namespace and version from path
      const parts = path.split('/')
      const version = parts[parts.length - 2]
      const namespace = parts[parts.length - 3]

      this.loadEntity(path, namespace, version)

      if (callback) {
        const entityName = parts[parts.length - 1].replace('.entity.yml', '')
        const metadata = this.getEntity(namespace, version, entityName)
        if (metadata) callback(metadata)
      }
    })

    this.watcher.on('add', (path: string) => {
      console.log(`➕ New entity file: ${path}`)
      const parts = path.split('/')
      const version = parts[parts.length - 2]
      const namespace = parts[parts.length - 3]
      this.loadEntity(path, namespace, version)
    })

    console.log('👀 Watching for metadata changes...')
  }

  /**
   * Stop watching for changes
   */
  public stopWatching(): void {
    if (this.watcher) {
      this.watcher.close()
    }
  }

  /**
   * Reload all metadata (useful for testing)
   */
  public reload(): void {
    this.entities.clear()
    this.loadAll()
  }
}
```

**Acceptance Criteria:**
- [ ] Loads all `.entity.yml` files from `vault/_metadata/entities/{namespace}/{version}/`
- [ ] Validates metadata against JSON Schema
- [ ] Provides lookup by namespace + version + entity name
- [ ] Hot-reloads on file changes
- [ ] Handles malformed YAML gracefully

**Tests:** `tests/unit/metadata/registry.test.ts`

```typescript
import { MetadataRegistry } from '@/lib/metadata-registry'
import { mkdirSync, writeFileSync, unlinkSync } from 'fs'
import { join } from 'path'

describe('MetadataRegistry', () => {
  const testDir = join(__dirname, 'fixtures/metadata')
  let registry: MetadataRegistry

  beforeEach(() => {
    mkdirSync(testDir, { recursive: true })
    registry = new MetadataRegistry(testDir)
  })

  afterEach(() => {
    registry.stopWatching()
  })

  it('loads entity metadata from disk', () => {
    // Create test entity
    const accountDir = join(testDir, '@salesforce/v60')
    mkdirSync(accountDir, { recursive: true })
    writeFileSync(
      join(accountDir, 'Account.entity.yml'),
      `
entity:
  name: Account
  namespace: "@salesforce/v60"
  version: "60.0"
  idPrefix: acc_
  directory: accounts
schema:
  type: object
database:
  table: accounts
  columns:
    id: { type: TEXT, primaryKey: true }
      `
    )

    registry.loadAll()
    const metadata = registry.getEntity('@salesforce/v60', 'v60', 'Account')

    expect(metadata).toBeDefined()
    expect(metadata?.entity.name).toBe('Account')
    expect(metadata?.entity.namespace).toBe('@salesforce/v60')
  })

  it('validates metadata schema', () => {
    const badDir = join(testDir, '@test/v1')
    mkdirSync(badDir, { recursive: true })
    writeFileSync(
      join(badDir, 'Bad.entity.yml'),
      `
entity:
  name: Bad
  # Missing required fields
schema: {}
      `
    )

    expect(() => registry.loadAll()).toThrow(/Invalid metadata/)
  })

  it('hot-reloads on file changes', (done) => {
    const testEntityDir = join(testDir, '@test/v1')
    mkdirSync(testEntityDir, { recursive: true })
    const filePath = join(testEntityDir, 'Test.entity.yml')

    writeFileSync(filePath, `
entity:
  name: Test
  namespace: "@test/v1"
  version: "1.0"
  idPrefix: tst_
  directory: tests
schema:
  type: object
database:
  table: tests
  columns:
    id: { type: TEXT }
    `)

    registry.loadAll()
    registry.watchForChanges((metadata) => {
      expect(metadata.entity.name).toBe('Test')
      done()
    })

    // Trigger change
    setTimeout(() => {
      writeFileSync(filePath, `
entity:
  name: Test
  namespace: "@test/v1"
  version: "1.0"
  idPrefix: tst_
  directory: tests
  label: "Updated Label"
schema:
  type: object
database:
  table: tests
  columns:
    id: { type: TEXT }
      `)
    }, 100)
  })
})
```

---

#### 1.3: Extract Account Entity to Metadata
**Files:** `vault/_metadata/entities/@salesforce/v60/Account.entity.yml`

Convert existing `vault/_schemas/Account.schema.json` + hardcoded SQL into metadata format.

**Acceptance Criteria:**
- [ ] Account.entity.yml validates against EntityMetadata schema
- [ ] Contains all fields from current Account schema
- [ ] Includes SQLite column mappings
- [ ] Registry successfully loads Account metadata

**Test:** Manual validation + registry unit test

---

### Testing Strategy (Phase 1)

**Unit Tests:**
- `tests/unit/metadata/schema-validation.test.ts` — Schema validation
- `tests/unit/metadata/registry.test.ts` — Registry operations
- `tests/unit/metadata/hot-reload.test.ts` — File watching

**Integration Tests:**
- `tests/integration/metadata/load-all-entities.test.ts` — Load all 17 entities

**Manual Testing:**
- [ ] Create malformed YAML, verify error handling
- [ ] Edit Account.entity.yml, verify hot-reload
- [ ] Check console output for clear error messages

**Success Metrics:**
- ✅ Registry loads 1 entity (Account) from metadata
- ✅ Hot-reload works (< 500ms detection-to-reload)
- ✅ Schema validation catches 10+ error cases
- ✅ Zero memory leaks in file watcher

---

## Phase 2: Schema Generator (Weeks 3-5)

### Goals
- Generate JSON Schema from metadata
- Generate SQLite DDL from metadata
- Generate TypeScript types from metadata
- Dynamic table creation/alteration

### Implementation Tasks

#### 2.1: JSON Schema Generator
**Files:** `src/lib/schema-generator.ts`

```typescript
import { EntityMetadata } from './metadata-registry'
import { writeFileSync } from 'fs'
import { join } from 'path'

export class SchemaGenerator {
  /**
   * Generate JSON Schema for entity frontmatter validation
   */
  public generateJSONSchema(metadata: EntityMetadata): any {
    const { entity, schema } = metadata

    // Add required system fields
    const generatedSchema = {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      $id: `${entity.name}.schema.json`,
      type: 'object',
      required: ['id', 'type', ...(schema.required || [])],
      properties: {
        id: {
          type: 'string',
          pattern: `^${entity.idPrefix}`,
          description: `${entity.name} unique identifier (${entity.idFormat.toUpperCase()} format)`,
        },
        type: {
          const: entity.name,
          description: 'Entity type',
        },
        created_at: {
          type: 'string',
          format: 'date-time',
          description: 'Record creation timestamp',
        },
        updated_at: {
          type: 'string',
          format: 'date-time',
          description: 'Record last modification timestamp',
        },
        ...schema.properties,
      },
      additionalProperties: true,
    }

    return generatedSchema
  }

  /**
   * Write JSON Schema to vault/_schemas/{namespace}/
   */
  public writeJSONSchema(
    metadata: EntityMetadata,
    schemaDir: string
  ): void {
    const schema = this.generateJSONSchema(metadata)
    const { namespace, version, name } = metadata.entity

    // Create namespace directory
    const nsDir = join(schemaDir, namespace.replace('@', ''), version)
    const filePath = join(nsDir, `${name}.schema.json`)

    writeFileSync(filePath, JSON.stringify(schema, null, 2))
    console.log(`✓ Generated JSON Schema: ${filePath}`)
  }
}
```

**Acceptance Criteria:**
- [ ] Generates valid JSON Schema from metadata
- [ ] Includes system fields (id, type, timestamps)
- [ ] Writes to correct namespace directory
- [ ] Handles nested properties and relationships

**Tests:** `tests/unit/schema-generator/json-schema.test.ts`

---

#### 2.2: SQLite DDL Generator
**Files:** `src/lib/ddl-generator.ts`

```typescript
import { EntityMetadata, ColumnDef, IndexDef } from './metadata-registry'

export class DDLGenerator {
  /**
   * Generate CREATE TABLE statement from metadata
   */
  public generateCreateTable(metadata: EntityMetadata): string {
    const { table, columns, indexes } = metadata.database

    const columnDefs = Object.entries(columns)
      .map(([name, def]) => this.columnToSQL(name, def))
      .join(',\n        ')

    const foreignKeys = Object.entries(columns)
      .filter(([_, def]) => def.foreignKey)
      .map(([name, def]) => this.foreignKeyToSQL(name, def))
      .filter(Boolean)
      .join(',\n        ')

    let sql = `CREATE TABLE IF NOT EXISTS ${table} (\n        ${columnDefs}`

    if (foreignKeys) {
      sql += `,\n        ${foreignKeys}`
    }

    sql += '\n      );'

    // Add indexes
    if (indexes && indexes.length > 0) {
      const indexSQL = indexes.map(idx => this.indexToSQL(table, idx)).join('\n\n      ')
      sql += `\n\n      ${indexSQL}`
    }

    return sql
  }

  /**
   * Convert column definition to SQL
   */
  private columnToSQL(name: string, def: ColumnDef): string {
    let sql = `${name} ${def.type}`

    if (def.primaryKey) sql += ' PRIMARY KEY'
    if (def.notNull) sql += ' NOT NULL'
    if (def.default !== undefined) {
      sql += ` DEFAULT ${typeof def.default === 'string' ? `'${def.default}'` : def.default}`
    }

    return sql
  }

  /**
   * Convert foreign key to SQL
   */
  private foreignKeyToSQL(name: string, def: ColumnDef): string | null {
    if (!def.foreignKey) return null

    const { table, column, onDelete } = def.foreignKey
    return `FOREIGN KEY (${name}) REFERENCES ${table}(${column}) ON DELETE ${onDelete}`
  }

  /**
   * Convert index definition to SQL
   */
  private indexToSQL(table: string, idx: IndexDef): string {
    const unique = idx.unique ? 'UNIQUE ' : ''
    const columns = idx.columns.join(', ')
    return `CREATE ${unique}INDEX IF NOT EXISTS ${idx.name} ON ${table}(${columns});`
  }

  /**
   * Generate ALTER TABLE to add column
   */
  public generateAddColumn(table: string, columnName: string, def: ColumnDef): string {
    const columnSQL = this.columnToSQL(columnName, def)
    return `ALTER TABLE ${table} ADD COLUMN ${columnSQL};`
  }
}
```

**Acceptance Criteria:**
- [ ] Generates valid SQLite CREATE TABLE statements
- [ ] Handles primary keys, foreign keys, indexes
- [ ] Supports ALTER TABLE for adding columns
- [ ] Generates correct SQL types (TEXT, INTEGER, REAL)

**Tests:** `tests/unit/ddl-generator/create-table.test.ts`

```typescript
import { DDLGenerator } from '@/lib/ddl-generator'

describe('DDLGenerator', () => {
  const generator = new DDLGenerator()

  it('generates CREATE TABLE for simple entity', () => {
    const metadata = {
      entity: { name: 'Account', namespace: '@salesforce/v60', version: '60.0' },
      database: {
        table: 'accounts',
        columns: {
          id: { type: 'TEXT', primaryKey: true, fromSchema: 'id' },
          name: { type: 'TEXT', notNull: true, fromSchema: 'name' },
          website: { type: 'TEXT', fromSchema: 'website' },
        },
        indexes: [
          { name: 'idx_accounts_name', columns: ['name'] },
        ],
      },
    } as any

    const sql = generator.generateCreateTable(metadata)

    expect(sql).toContain('CREATE TABLE IF NOT EXISTS accounts')
    expect(sql).toContain('id TEXT PRIMARY KEY')
    expect(sql).toContain('name TEXT NOT NULL')
    expect(sql).toContain('CREATE INDEX IF NOT EXISTS idx_accounts_name')
  })

  it('generates foreign key constraints', () => {
    const metadata = {
      database: {
        table: 'contacts',
        columns: {
          id: { type: 'TEXT', primaryKey: true, fromSchema: 'id' },
          account_id: {
            type: 'TEXT',
            fromSchema: 'account',
            foreignKey: {
              table: 'accounts',
              column: 'id',
              onDelete: 'SET NULL',
            },
          },
        },
      },
    } as any

    const sql = generator.generateCreateTable(metadata)

    expect(sql).toContain('FOREIGN KEY (account_id)')
    expect(sql).toContain('REFERENCES accounts(id)')
    expect(sql).toContain('ON DELETE SET NULL')
  })
})
```

---

#### 2.3: TypeScript Type Generator
**Files:** `src/lib/type-generator.ts`

```typescript
import { EntityMetadata } from './metadata-registry'
import { writeFileSync } from 'fs'
import { join } from 'path'

export class TypeGenerator {
  /**
   * Generate TypeScript interface from metadata
   */
  public generateInterface(metadata: EntityMetadata): string {
    const { entity, schema } = metadata

    const properties = Object.entries(schema.properties || {})
      .map(([key, prop]: [string, any]) => {
        const optional = !schema.required?.includes(key) ? '?' : ''
        const type = this.jsonSchemaTypeToTS(prop)
        const comment = prop.description ? `  /** ${prop.description} */\n` : ''
        return `${comment}  ${key}${optional}: ${type}`
      })
      .join('\n')

    return `
/**
 * ${entity.label} entity (${entity.namespace}@${entity.version})
 * Generated from metadata - DO NOT EDIT MANUALLY
 */
export interface ${entity.name} {
  /** Unique identifier */
  id: string
  /** Entity type */
  type: '${entity.name}'
  /** Creation timestamp */
  created_at: string
  /** Last update timestamp */
  updated_at: string
${properties}
}
`.trim()
  }

  /**
   * Convert JSON Schema type to TypeScript type
   */
  private jsonSchemaTypeToTS(prop: any): string {
    if (prop.const) return `'${prop.const}'`
    if (prop.enum) return prop.enum.map((v: any) => `'${v}'`).join(' | ')

    switch (prop.type) {
      case 'string':
        return 'string'
      case 'number':
      case 'integer':
        return 'number'
      case 'boolean':
        return 'boolean'
      case 'array':
        return `${this.jsonSchemaTypeToTS(prop.items)}[]`
      case 'object':
        return 'Record<string, any>' // Could be more sophisticated
      default:
        return 'any'
    }
  }

  /**
   * Write TypeScript definitions to file
   */
  public writeTypes(
    metadata: EntityMetadata,
    outDir: string
  ): void {
    const iface = this.generateInterface(metadata)
    const { namespace, version, name } = metadata.entity

    const nsDir = join(outDir, namespace.replace('@', ''), version)
    const filePath = join(nsDir, `${name}.d.ts`)

    writeFileSync(filePath, iface)
    console.log(`✓ Generated TypeScript types: ${filePath}`)
  }

  /**
   * Generate barrel export for all entities
   */
  public generateIndex(metadataList: EntityMetadata[], outDir: string): void {
    const exports = metadataList
      .map(m => `export * from './${m.entity.namespace.replace('@', '')}/${m.entity.version}/${m.entity.name}'`)
      .join('\n')

    writeFileSync(
      join(outDir, 'index.d.ts'),
      `// Generated entity types - DO NOT EDIT\n${exports}\n`
    )
  }
}
```

**Acceptance Criteria:**
- [ ] Generates valid TypeScript interfaces
- [ ] Maps JSON Schema types to TS types correctly
- [ ] Includes JSDoc comments from descriptions
- [ ] Creates barrel export (index.d.ts)

**Tests:** `tests/unit/type-generator/interface.test.ts`

---

#### 2.4: Integrate Generators with Database
**Files:** `src/lib/database.ts` (modify)

```typescript
import { MetadataRegistry } from './metadata-registry'
import { DDLGenerator } from './ddl-generator'

export class CRMDatabase {
  private db: Database
  private metadataRegistry: MetadataRegistry
  private ddlGenerator: DDLGenerator

  constructor(dbPath: string, metadataDir: string) {
    this.db = new Database(dbPath)
    this.metadataRegistry = new MetadataRegistry(metadataDir)
    this.ddlGenerator = new DDLGenerator()

    // Load metadata and create tables
    this.metadataRegistry.loadAll()
    this.initSchemaFromMetadata()
  }

  /**
   * Initialize database schema from metadata (replaces hardcoded initSchema)
   */
  private initSchemaFromMetadata(): void {
    const entities = this.metadataRegistry.getAllEntities()

    for (const metadata of entities) {
      const ddl = this.ddlGenerator.generateCreateTable(metadata)
      this.db.exec(ddl)
      console.log(`✓ Created table: ${metadata.database.table}`)
    }
  }

  /**
   * Hot-reload handler for metadata changes
   */
  public handleMetadataChange(metadata: EntityMetadata): void {
    console.log(`🔄 Reloading entity: ${metadata.entity.name}`)

    // Check if table exists
    const tableExists = this.db
      .prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name=?`)
      .get(metadata.database.table)

    if (tableExists) {
      // TODO: ALTER TABLE logic for schema evolution
      console.log(`⚠️  Table ${metadata.database.table} exists, skipping for now`)
    } else {
      // Create new table
      const ddl = this.ddlGenerator.generateCreateTable(metadata)
      this.db.exec(ddl)
      console.log(`✓ Created new table: ${metadata.database.table}`)
    }
  }
}
```

**Acceptance Criteria:**
- [ ] Database constructor loads metadata and creates tables
- [ ] Replaces hardcoded `initSchema()` method
- [ ] Hot-reload triggers table updates
- [ ] Existing hardcoded entities still work (backwards compat)

**Tests:** `tests/integration/database/metadata-tables.test.ts`

---

### Testing Strategy (Phase 2)

**Unit Tests:**
- Schema generator tests (JSON Schema, DDL, TypeScript)
- Generator output validation
- Type mapping correctness

**Integration Tests:**
- `tests/integration/generators/full-pipeline.test.ts` — Metadata → Schemas → Tables
- Database initialization from metadata
- Hot-reload triggers schema regeneration

**Manual Testing:**
- [ ] Generate Account entity schemas, inspect output
- [ ] Verify SQLite table created correctly
- [ ] Check TypeScript types compile without errors
- [ ] Edit metadata, verify hot-reload updates everything

**Success Metrics:**
- ✅ Account entity fully generated from metadata (JSON Schema + SQL + TS)
- ✅ Database initializes 1 metadata-driven table
- ✅ Hot-reload regenerates schemas in < 1 second
- ✅ Generated TypeScript types pass `tsc --noEmit`

---

## Phase 3: Dynamic Event Handlers (Weeks 6-8)

### Goals
- Replace switch statements with metadata-driven event handlers
- Support multi-namespace event routing
- Automatic field mapping from metadata
- Relationship extraction (wikilinks → foreign keys)

### Implementation Tasks

#### 3.1: Event Namespace Support
**Files:** `src/lib/event-log.ts` (modify)

Add namespace + version to event schema:

```typescript
export interface Event {
  id: string
  timestamp: string
  namespace: string // NEW: @salesforce/v60
  version: string   // NEW: 60.0
  type: 'create' | 'update' | 'delete' | 'batch'
  entity_type: string
  entity_id: string
  data: any
  status: 'pending' | 'applied' | 'failed'
  error?: string
}
```

**Acceptance Criteria:**
- [ ] Event log markdown includes namespace + version
- [ ] EventLog class parses namespace from events
- [ ] Backwards compatible with old events (default namespace)

**Tests:** `tests/unit/event-log/namespace.test.ts`

---

#### 3.2: Dynamic Event Applier
**Files:** `src/lib/event-applier.ts` (new)

```typescript
import { EntityMetadata, MetadataRegistry } from './metadata-registry'
import { Database } from 'better-sqlite3'

export class EventApplier {
  constructor(
    private db: Database,
    private registry: MetadataRegistry
  ) {}

  /**
   * Apply event using metadata-driven logic
   */
  public applyEvent(event: any): void {
    const { namespace, version, entity_type, type } = event

    // Look up metadata
    const metadata = this.registry.getEntity(namespace || '@salesforce/v60', version || 'v60', entity_type)
    if (!metadata) {
      throw new Error(`No metadata found for ${namespace}/${version}/${entity_type}`)
    }

    // Route to operation handler
    switch (type) {
      case 'create':
        return this.applyCreate(event, metadata)
      case 'update':
        return this.applyUpdate(event, metadata)
      case 'delete':
        return this.applyDelete(event, metadata)
      default:
        throw new Error(`Unknown event type: ${type}`)
    }
  }

  /**
   * Apply create event using metadata
   */
  private applyCreate(event: any, metadata: EntityMetadata): void {
    const { data } = event
    const { table, columns } = metadata.database
    const now = new Date().toISOString()

    // Build record with timestamps
    const record = {
      ...data,
      created_at: data.created_at || now,
      updated_at: now,
    }

    // Auto-map fields from metadata
    const columnNames = Object.keys(columns)
    const values: any[] = []
    const placeholders: string[] = []

    for (const colName of columnNames) {
      const colDef = columns[colName]
      const schemaField = colDef.fromSchema

      let value = record[schemaField]

      // Extract foreign key from wikilink if needed
      if (colDef.extractFrom === 'wikilink' && value) {
        value = this.extractIdFromWikilink(value)
      }

      values.push(value ?? null)
      placeholders.push('?')
    }

    // Generate and execute INSERT
    const sql = `
      INSERT OR REPLACE INTO ${table} (${columnNames.join(', ')})
      VALUES (${placeholders.join(', ')})
    `

    this.db.prepare(sql).run(...values)
    console.log(`✓ Created ${metadata.entity.name}: ${record.id}`)
  }

  /**
   * Apply update event using metadata
   */
  private applyUpdate(event: any, metadata: EntityMetadata): void {
    const { entity_id, data } = event
    const { table, columns } = metadata.database
    const now = new Date().toISOString()

    // Build SET clause dynamically
    const setClauses: string[] = []
    const values: any[] = []

    for (const [colName, colDef] of Object.entries(columns)) {
      if (colName === 'id') continue // Don't update primary key

      const schemaField = colDef.fromSchema
      if (!(schemaField in data)) continue // Only update provided fields

      let value = data[schemaField]

      // Extract foreign key from wikilink if needed
      if (colDef.extractFrom === 'wikilink' && value) {
        value = this.extractIdFromWikilink(value)
      }

      setClauses.push(`${colName} = ?`)
      values.push(value)
    }

    // Always update timestamp
    setClauses.push('updated_at = ?')
    values.push(now)

    // Add WHERE clause value
    values.push(entity_id)

    const sql = `
      UPDATE ${table}
      SET ${setClauses.join(', ')}
      WHERE id = ?
    `

    this.db.prepare(sql).run(...values)
    console.log(`✓ Updated ${metadata.entity.name}: ${entity_id}`)
  }

  /**
   * Apply delete event using metadata
   */
  private applyDelete(event: any, metadata: EntityMetadata): void {
    const { entity_id } = event
    const { table } = metadata.database

    this.db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(entity_id)
    console.log(`✓ Deleted ${metadata.entity.name}: ${entity_id}`)
  }

  /**
   * Extract ULID from wikilink: [[accounts/acme-corp]] -> acc_01abc...
   */
  private extractIdFromWikilink(wikilink: string): string | null {
    // Match [[folder/slug]] pattern
    const match = wikilink.match(/\[\[([^/]+)\/([^\]]+)\]\]/)
    if (!match) return null

    const [_, folder, slug] = match

    // Query database to find ID by slug
    // This requires knowing which table to query (could be in metadata)
    // For now, simplified: parse from account field → accounts table
    const folderToTable: Record<string, string> = {
      accounts: 'accounts',
      contacts: 'contacts',
      opportunities: 'opportunities',
      // ... etc
    }

    const targetTable = folderToTable[folder]
    if (!targetTable) return null

    const result = this.db
      .prepare(`SELECT id FROM ${targetTable} WHERE name = ?`)
      .get(slug.replace(/-/g, ' ')) // Convert slug back to name

    return result?.id || null
  }
}
```

**Acceptance Criteria:**
- [ ] Replaces hardcoded `applyCreate/Update/Delete` switch statements
- [ ] Auto-maps fields from event.data to database columns
- [ ] Extracts foreign keys from wikilinks
- [ ] Routes events by namespace + version
- [ ] Backwards compatible with @salesforce/v60 events

**Tests:** `tests/unit/event-applier/apply-create.test.ts`

---

#### 3.3: Integrate Event Applier with Worker
**Files:** `src/worker.ts` (modify)

```typescript
import { CRMDatabase } from './lib/database'
import { EventLog } from './lib/event-log'
import { MetadataRegistry } from './lib/metadata-registry'
import { EventApplier } from './lib/event-applier'

const metadataDir = join(__dirname, '../vault/_metadata/entities')
const registry = new MetadataRegistry(metadataDir)
registry.loadAll()

const db = new CRMDatabase(dbPath, metadataDir)
const eventLog = new EventLog(vaultPath)
const applier = new EventApplier(db.getDb(), registry)

// Watch for metadata changes and reload
registry.watchForChanges((metadata) => {
  console.log(`🔄 Metadata changed: ${metadata.entity.name}`)
  db.handleMetadataChange(metadata)
})

// Process events
function processEvents() {
  const events = eventLog.getPendingEvents()

  for (const event of events) {
    try {
      // Use metadata-driven applier
      applier.applyEvent(event)
      eventLog.markApplied(event.id)
    } catch (err) {
      console.error(`Failed to apply event ${event.id}:`, err)
      eventLog.markFailed(event.id, err.message)
    }
  }
}
```

**Acceptance Criteria:**
- [ ] Worker uses EventApplier instead of hardcoded database methods
- [ ] Events routed to correct metadata by namespace
- [ ] Hot-reload updates event handlers
- [ ] Existing events continue to work

**Tests:** `tests/integration/worker/metadata-events.test.ts`

---

### Testing Strategy (Phase 3)

**Unit Tests:**
- Event applier field mapping
- Wikilink extraction logic
- Namespace routing

**Integration Tests:**
- `tests/integration/worker/process-metadata-event.test.ts` — Full event flow
- Create/update/delete via metadata-driven handlers
- Multi-namespace event handling

**E2E Tests:**
- `tests/e2e/metadata-event-flow.test.ts` — API → Event Log → Worker → Database → Markdown
- Create Account via API with namespace
- Verify SQLite updated correctly
- Verify markdown file created

**Manual Testing:**
- [ ] Create Account event with @salesforce/v60
- [ ] Create Account event with @salesforce/v56 (if metadata exists)
- [ ] Verify both routed correctly
- [ ] Check database has correct values
- [ ] Edit metadata, verify hot-reload updates handlers

**Success Metrics:**
- ✅ Worker processes metadata-driven events for Account
- ✅ Zero hardcoded switch statements remain
- ✅ Multi-namespace events routed correctly
- ✅ Backwards compatibility: old events still work

---

## Phase 4: CLI + DX (Weeks 9-10)

### Goals
- Interactive entity wizard
- CLI scaffolding commands
- Hot-reload notifications
- Developer-friendly error messages

### Implementation Tasks

#### 4.1: Entity Add Command
**Files:** `src/commands/entity-add.ts`

```typescript
import { Command } from 'commander'
import inquirer from 'inquirer'
import { writeFileSync, mkdirSync } from 'fs'
import { join } from 'path'
import { MetadataRegistry } from '@/lib/metadata-registry'

export const entityAddCommand = new Command('entity')
  .command('add')
  .description('Add a new entity via interactive wizard')
  .option('--namespace <namespace>', 'Entity namespace (e.g., @mycompany)')
  .option('--from <template>', 'Template: standard, salesforce, blank')
  .action(async (options) => {
    // Interactive prompts
    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'name',
        message: 'Entity name (PascalCase):',
        validate: (input) => /^[A-Z][a-zA-Z0-9]*$/.test(input) || 'Must be PascalCase',
      },
      {
        type: 'input',
        name: 'namespace',
        message: 'Namespace:',
        default: options.namespace || '@mycompany',
        validate: (input) => /^@[a-z0-9-]+/.test(input) || 'Must start with @',
      },
      {
        type: 'input',
        name: 'version',
        message: 'Version:',
        default: 'v1',
      },
      {
        type: 'list',
        name: 'template',
        message: 'Based on template:',
        choices: ['standard', 'salesforce', 'blank'],
        default: options.from || 'standard',
      },
      {
        type: 'input',
        name: 'idPrefix',
        message: 'ID prefix (3 letters):',
        default: answers => answers.name.substring(0, 3).toLowerCase() + '_',
        validate: (input) => /^[a-z]{3}_$/.test(input) || 'Must be 3 lowercase letters + _',
      },
      {
        type: 'input',
        name: 'directory',
        message: 'Directory name (kebab-case):',
        default: answers => answers.name.toLowerCase() + 's',
      },
      {
        type: 'confirm',
        name: 'addToGit',
        message: 'Add to git?',
        default: true,
      },
    ])

    // Generate metadata file
    const template = getTemplate(answers.template)
    const metadata = {
      ...template,
      entity: {
        ...template.entity,
        name: answers.name,
        namespace: answers.namespace,
        version: answers.version,
        idPrefix: answers.idPrefix,
        directory: answers.directory,
      },
    }

    // Write to disk
    const metadataDir = join(
      process.cwd(),
      'vault/_metadata/entities',
      answers.namespace.replace('@', ''),
      answers.version
    )
    mkdirSync(metadataDir, { recursive: true })

    const filePath = join(metadataDir, `${answers.name}.entity.yml`)
    writeFileSync(filePath, stringify(metadata))

    console.log(`✓ Created ${filePath}`)

    // Git commit
    if (answers.addToGit) {
      await gitCommit(filePath, `Add ${answers.name} entity`)
      console.log(`✓ Committed to git`)
    }

    console.log(`
✅ Entity ${answers.name} created successfully!

Next steps:
  1. Edit ${filePath} to add fields
  2. Restart services or wait for hot-reload
  3. Create records: fscrm new ${answers.directory} "Name"
    `)
  })

function getTemplate(type: string): any {
  switch (type) {
    case 'standard':
      return {
        entity: {
          label: 'Entity',
          labelPlural: 'Entities',
          apiName: 'Entity',
          idFormat: 'ulid',
          slugField: 'name',
        },
        schema: {
          type: 'object',
          required: ['id', 'type', 'name'],
          properties: {
            name: {
              type: 'string',
              minLength: 1,
              description: 'Entity name',
            },
          },
        },
        database: {
          table: 'entities',
          columns: {
            id: { type: 'TEXT', primaryKey: true, fromSchema: 'id' },
            name: { type: 'TEXT', notNull: true, fromSchema: 'name' },
            created_at: { type: 'TEXT', fromSchema: 'created_at' },
            updated_at: { type: 'TEXT', fromSchema: 'updated_at' },
          },
          indexes: [
            { name: 'idx_entities_name', columns: ['name'] },
          ],
        },
      }
    // ... other templates
  }
}
```

**Acceptance Criteria:**
- [ ] Interactive wizard guides user through entity creation
- [ ] Validates inputs (PascalCase, namespace format)
- [ ] Generates valid entity metadata file
- [ ] Optionally commits to git
- [ ] Shows helpful next steps

**Tests:** `tests/integration/cli/entity-add.test.ts`

---

#### 4.2: Entity Import Command (Salesforce)
**Files:** `src/commands/entity-import.ts`

```typescript
import { Command } from 'commander'
import jsforce from 'jsforce'
import inquirer from 'inquirer'

export const entityImportCommand = new Command('entity')
  .command('import')
  .description('Import entity from Salesforce')
  .option('--sfdc', 'Import from Salesforce')
  .option('--object <name>', 'Salesforce object API name')
  .option('--namespace <namespace>', 'Target namespace')
  .action(async (options) => {
    if (!options.sfdc) {
      console.error('Only --sfdc import supported currently')
      process.exit(1)
    }

    // Connect to Salesforce
    const answers = await inquirer.prompt([
      { type: 'input', name: 'username', message: 'Salesforce username:' },
      { type: 'password', name: 'password', message: 'Salesforce password + token:' },
      { type: 'input', name: 'object', message: 'Object API name:', default: options.object },
      { type: 'input', name: 'namespace', message: 'Namespace:', default: options.namespace || '@mycompany' },
      { type: 'input', name: 'version', message: 'Salesforce API version:', default: 'v60' },
    ])

    const conn = new jsforce.Connection()
    await conn.login(answers.username, answers.password)

    // Describe object
    const describe = await conn.sobject(answers.object).describe()

    console.log(`Found: ${describe.label} (${describe.name})`)
    console.log(`Fields: ${describe.fields.length}`)

    // Convert to metadata format
    const metadata = convertSalesforceToMetadata(describe, answers.namespace, answers.version)

    // Write to file
    const filePath = join(
      process.cwd(),
      'vault/_metadata/entities',
      answers.namespace.replace('@', ''),
      answers.version,
      `${describe.name}.entity.yml`
    )

    mkdirSync(dirname(filePath), { recursive: true })
    writeFileSync(filePath, stringify(metadata))

    console.log(`✓ Imported ${describe.name} to ${filePath}`)
  })

function convertSalesforceToMetadata(describe: any, namespace: string, version: string): any {
  // Convert SF field types to JSON Schema types
  const schemaProperties: any = {}
  const dbColumns: any = {}

  for (const field of describe.fields) {
    // Skip system fields handled elsewhere
    if (['Id', 'CreatedDate', 'LastModifiedDate'].includes(field.name)) continue

    // Map SF field type to JSON Schema type
    const schemaType = mapSalesforceType(field.type)
    schemaProperties[field.name] = {
      type: schemaType,
      description: field.label,
    }

    // Handle picklists
    if (field.type === 'picklist' && field.picklistValues.length > 0) {
      schemaProperties[field.name].enum = field.picklistValues.map((v: any) => v.value)
    }

    // Map to database column
    dbColumns[field.name.toLowerCase()] = {
      type: mapToSQLiteType(schemaType),
      notNull: !field.nillable,
      fromSchema: field.name,
    }
  }

  return {
    entity: {
      name: describe.name,
      label: describe.label,
      labelPlural: describe.labelPlural,
      namespace,
      version,
      idPrefix: describe.keyPrefix.toLowerCase() + '_',
      directory: describe.name.toLowerCase() + 's',
      apiName: describe.name,
      idFormat: 'ulid',
      sfObjectType: describe.name,
      sfApiVersion: version,
    },
    schema: {
      type: 'object',
      required: ['id', 'type', 'name'],
      properties: schemaProperties,
    },
    database: {
      table: describe.name.toLowerCase() + 's',
      columns: dbColumns,
    },
  }
}
```

**Acceptance Criteria:**
- [ ] Connects to Salesforce via jsforce
- [ ] Fetches object describe metadata
- [ ] Converts SF fields to metadata format
- [ ] Handles picklists, relationships, required fields
- [ ] Writes valid entity metadata file

**Tests:** `tests/integration/cli/entity-import-sfdc.test.ts` (requires SF sandbox)

---

#### 4.3: Hot Reload Notifications
**Files:** `src/worker.ts` (enhance)

Add console notifications for hot-reload events:

```typescript
registry.watchForChanges((metadata) => {
  console.log(`
🔄 Detected change: ${metadata.entity.name}.entity.yml
✓ Revalidated metadata
✓ Regenerated JSON Schema
✓ Updated SQLite table
✓ Reregistered API routes
✅ ${metadata.entity.name} entity reloaded successfully
  `)

  db.handleMetadataChange(metadata)
})
```

**Acceptance Criteria:**
- [ ] Clear, colorful console output
- [ ] Shows what changed
- [ ] Indicates success/failure
- [ ] Timestamps for audit

---

### Testing Strategy (Phase 4)

**Unit Tests:**
- Template generation
- Salesforce metadata conversion
- Input validation

**Integration Tests:**
- `tests/integration/cli/entity-workflow.test.ts` — Full add → edit → reload flow
- Salesforce import (mocked jsforce)

**Manual Testing:**
- [ ] Run `fscrm entity add`, complete wizard
- [ ] Verify metadata file created
- [ ] Edit file, verify hot-reload notification
- [ ] Run `fscrm entity import --sfdc --object Account`
- [ ] Verify Account imported correctly

**Success Metrics:**
- ✅ Entity creation time: < 2 minutes (wizard to working entity)
- ✅ Hot-reload notification: < 1 second
- ✅ Salesforce import: works for Account, Contact, Opportunity
- ✅ Zero errors for valid inputs

---

## Phase 5: Community Modules (Weeks 11-13)

### Goals
- Module packaging format
- Module installation/uninstallation
- NPM-style namespacing
- Dependency resolution
- Community registry (GitHub-based)

### Implementation Tasks

#### 5.1: Module Packaging Format
**Files:** `vault/_metadata/entities/@namespace/module.json`

```json
{
  "name": "@community/healthcare-crm",
  "version": "1.2.0",
  "description": "Healthcare CRM entities (Patient, Provider, Appointment, Insurance)",
  "author": "Community Contributors",
  "license": "MIT",
  "homepage": "https://github.com/fscrm/healthcare-module",
  "repository": "https://github.com/fscrm/healthcare-module",
  "keywords": ["healthcare", "patient", "provider", "ehr"],
  "entities": [
    "Patient.entity.yml",
    "Provider.entity.yml",
    "Appointment.entity.yml",
    "Insurance.entity.yml"
  ],
  "dependencies": {
    "@salesforce/core": "^1.0.0"
  },
  "fscrm": {
    "minVersion": "0.1.0",
    "canonical": "healthcare"
  }
}
```

**Acceptance Criteria:**
- [ ] JSON schema for module.json
- [ ] Semantic versioning
- [ ] Dependency declaration
- [ ] Entity manifest

---

#### 5.2: Module Install Command
**Files:** `src/commands/module-install.ts`

```typescript
import { Command } from 'commander'
import { exec } from 'child_process'
import { promisify } from 'util'
import { join } from 'path'

const execAsync = promisify(exec)

export const moduleInstallCommand = new Command('module')
  .command('install <module>')
  .description('Install a community module')
  .action(async (moduleName) => {
    console.log(`📦 Installing ${moduleName}...`)

    // Download from npm or GitHub
    const moduleUrl = resolveModuleUrl(moduleName)
    const tempDir = await downloadModule(moduleUrl)

    // Read module.json
    const moduleJson = JSON.parse(
      readFileSync(join(tempDir, 'module.json'), 'utf-8')
    )

    // Check dependencies
    const deps = moduleJson.dependencies || {}
    for (const [dep, version] of Object.entries(deps)) {
      console.log(`Checking dependency: ${dep}@${version}`)
      // Verify dependency installed
    }

    // Copy entities to vault/_metadata/entities/{namespace}
    const namespace = moduleJson.name.split('/')[0]
    const targetDir = join(
      process.cwd(),
      'vault/_metadata/entities',
      namespace.replace('@', ''),
      `v${moduleJson.version.split('.')[0]}`
    )

    mkdirSync(targetDir, { recursive: true })

    for (const entityFile of moduleJson.entities) {
      const src = join(tempDir, entityFile)
      const dest = join(targetDir, entityFile)
      copyFileSync(src, dest)
      console.log(`✓ Installed ${entityFile}`)
    }

    // Write module manifest
    const manifestPath = join(targetDir, 'module.json')
    writeFileSync(manifestPath, JSON.stringify(moduleJson, null, 2))

    console.log(`✅ ${moduleName} installed successfully!`)
    console.log(`Entities: ${moduleJson.entities.length}`)
    console.log(`
Restart services to load new entities:
  npm run start
    `)
  })

function resolveModuleUrl(moduleName: string): string {
  // Check if it's an npm package
  if (moduleName.startsWith('@')) {
    return `https://registry.npmjs.org/${moduleName}/-/${moduleName.split('/')[1]}-latest.tgz`
  }

  // Check if it's a GitHub repo
  if (moduleName.includes('/')) {
    return `https://github.com/${moduleName}/archive/main.tar.gz`
  }

  throw new Error('Invalid module name')
}
```

**Acceptance Criteria:**
- [ ] Downloads module from npm or GitHub
- [ ] Validates module.json schema
- [ ] Checks dependencies
- [ ] Copies entities to correct namespace directory
- [ ] Shows installation progress

**Tests:** `tests/integration/cli/module-install.test.ts`

---

#### 5.3: Module List Command
**Files:** `src/commands/module-list.ts`

```typescript
export const moduleListCommand = new Command('module')
  .command('list')
  .description('List installed modules')
  .action(() => {
    const metadataDir = join(process.cwd(), 'vault/_metadata/entities')
    const namespaces = readdirSync(metadataDir, { withFileTypes: true })
      .filter(d => d.isDirectory())

    console.log('\nInstalled modules:\n')

    for (const ns of namespaces) {
      const nsPath = join(metadataDir, ns.name)
      const versions = readdirSync(nsPath, { withFileTypes: true })
        .filter(d => d.isDirectory())

      for (const ver of versions) {
        const verPath = join(nsPath, ver.name)
        const moduleJsonPath = join(verPath, 'module.json')

        if (existsSync(moduleJsonPath)) {
          const module = JSON.parse(readFileSync(moduleJsonPath, 'utf-8'))
          const builtIn = ns.name.startsWith('salesforce') ? '(built-in)' : ''
          console.log(`@${ns.name}/${ver.name}  ${module.version || '-'}  ${builtIn}  ${module.entities.length} entities`)
        } else {
          // Custom entities (no module.json)
          const entities = readdirSync(verPath).filter(f => f.endsWith('.entity.yml'))
          console.log(`@${ns.name}/${ver.name}  -  ${entities.length} entities`)
        }
      }
    }

    console.log()
  })
```

**Acceptance Criteria:**
- [ ] Lists all installed modules
- [ ] Shows version, entity count
- [ ] Distinguishes built-in vs community modules

**Tests:** `tests/integration/cli/module-list.test.ts`

---

#### 5.4: Community Registry (GitHub-based)
**Files:** `registry/README.md` (new repo: `fscrm/module-registry`)

Create a GitHub repo that maintains a registry of community modules:

```markdown
# FS-CRM Module Registry

Community-contributed entity modules for FS-CRM.

## Available Modules

### @community/healthcare-crm
- **Version:** 1.2.0
- **Entities:** Patient, Provider, Appointment, Insurance
- **Install:** `fscrm module install @community/healthcare-crm`
- **Repo:** https://github.com/fscrm/healthcare-module

### @community/nonprofit
- **Version:** 2.0.1
- **Entities:** Donor, Grant, Program, Volunteer
- **Install:** `fscrm module install @community/nonprofit`
- **Repo:** https://github.com/fscrm/nonprofit-module

## Submit a Module

1. Create a GitHub repo with your entity definitions
2. Add `module.json` manifest
3. Submit PR to this registry with your module info
```

**Acceptance Criteria:**
- [ ] Registry repo created
- [ ] Module submission guidelines
- [ ] Automated validation of submissions (GitHub Actions)

---

### Testing Strategy (Phase 5)

**Unit Tests:**
- Module manifest validation
- Dependency resolution logic
- URL resolution

**Integration Tests:**
- `tests/integration/modules/install-uninstall.test.ts` — Full module lifecycle
- Module installation from GitHub
- Module listing

**Manual Testing:**
- [ ] Publish test module to GitHub
- [ ] Install with `fscrm module install`
- [ ] List modules with `fscrm module list`
- [ ] Verify entities loaded correctly
- [ ] Uninstall and verify cleanup

**Success Metrics:**
- ✅ Module installation time: < 30 seconds
- ✅ 3+ community modules published
- ✅ Registry has submission workflow
- ✅ Dependencies resolved correctly

---

## Phase 6: Multi-Version Support (Weeks 14-16)

### Goals
- Side-by-side version support
- Version routing in event handlers
- Schema migration tools
- Version compatibility testing

### Implementation Tasks

#### 6.1: Multi-Version Event Routing
**Files:** `src/lib/event-applier.ts` (enhance)

Already implemented in Phase 3, but add comprehensive testing:

```typescript
// Events with different namespaces/versions coexist
const v56Event = {
  namespace: '@salesforce/v56',
  version: '56.0',
  entity_type: 'Account',
  data: { sic_code: '7372' } // Old SF field
}

const v60Event = {
  namespace: '@salesforce/v60',
  version: '60.0',
  entity_type: 'Account',
  data: { industry: 'Technology' } // New SF field
}

applier.applyEvent(v56Event) // Routes to v56 metadata
applier.applyEvent(v60Event) // Routes to v60 metadata
```

**Acceptance Criteria:**
- [ ] Events route to correct metadata by namespace/version
- [ ] Multiple versions of same entity coexist
- [ ] No conflicts between versions
- [ ] Audit trail shows which version was used

**Tests:** `tests/integration/multi-version/routing.test.ts`

---

#### 6.2: Version Migration Tool
**Files:** `src/commands/migrate-version.ts`

```typescript
export const migrateVersionCommand = new Command('migrate')
  .command('version')
  .description('Migrate entities from one version to another')
  .requiredOption('--from <namespace/version>', 'Source namespace/version')
  .requiredOption('--to <namespace/version>', 'Target namespace/version')
  .option('--entity <type>', 'Entity type to migrate (or all)')
  .action(async (options) => {
    const [fromNs, fromVer] = options.from.split('/')
    const [toNs, toVer] = options.to.split('/')

    console.log(`Migrating from ${fromNs}@${fromVer} to ${toNs}@${toVer}`)

    // Load both metadata versions
    const fromMeta = registry.getEntity(fromNs, fromVer, options.entity)
    const toMeta = registry.getEntity(toNs, toVer, options.entity)

    if (!fromMeta || !toMeta) {
      console.error('Metadata not found for migration')
      process.exit(1)
    }

    // Analyze differences
    const diff = compareMetadata(fromMeta, toMeta)
    console.log(`\nField changes:`)
    console.log(`  Added: ${diff.added.join(', ')}`)
    console.log(`  Removed: ${diff.removed.join(', ')}`)
    console.log(`  Renamed: ${diff.renamed.map(r => `${r.from} → ${r.to}`).join(', ')}`)

    // Confirm migration
    const { confirm } = await inquirer.prompt([
      { type: 'confirm', name: 'confirm', message: 'Proceed with migration?' }
    ])

    if (!confirm) return

    // Create migration events
    const records = db.getAll(`SELECT * FROM ${fromMeta.database.table}`)

    for (const record of records) {
      const migratedData = mapFields(record, diff.fieldMapping)

      // Create event with new namespace/version
      eventLog.createEvent({
        namespace: toNs,
        version: toVer,
        type: 'create',
        entity_type: toMeta.entity.name,
        data: migratedData,
      })
    }

    console.log(`✅ Migrated ${records.length} records`)
  })
```

**Acceptance Criteria:**
- [ ] Analyzes metadata differences between versions
- [ ] Shows field additions/removals/renames
- [ ] Creates migration events
- [ ] Preserves data integrity
- [ ] Logs migration audit trail

**Tests:** `tests/integration/migration/version-migration.test.ts`

---

#### 6.3: Version Compatibility Matrix
**Files:** `docs/VERSION-COMPATIBILITY.md`

Document compatibility between different metadata versions:

```markdown
# Version Compatibility Matrix

| Source Version | Target Version | Status | Notes |
|----------------|----------------|--------|-------|
| @salesforce/v56 | @salesforce/v60 | ✅ Supported | Auto-migration available |
| @salesforce/v60 | @salesforce/v56 | ⚠️ Lossy | Some fields dropped |
| @salesforce/v56 | @community/healthcare | ❌ Incompatible | Different canonical models |

## Field Mappings

### Account: v56 → v60
- `sic_code` → `industry` (manual mapping required)
- `annual_revenue` → `annual_revenue` (compatible)
```

**Acceptance Criteria:**
- [ ] Matrix documents all known version pairs
- [ ] Field mapping guide for breaking changes
- [ ] Automated compatibility testing

---

### Testing Strategy (Phase 6)

**Unit Tests:**
- Version routing logic
- Field mapping functions
- Compatibility detection

**Integration Tests:**
- `tests/integration/multi-version/side-by-side.test.ts` — Multiple versions simultaneously
- `tests/integration/migration/full-migration.test.ts` — v56 → v60 migration

**E2E Tests:**
- `tests/e2e/multi-version-workflow.test.ts` — Create records in v56, migrate to v60, verify integrity

**Manual Testing:**
- [ ] Install both @salesforce/v56 and @salesforce/v60
- [ ] Create Account in v56 format
- [ ] Create Account in v60 format
- [ ] Verify both in database
- [ ] Run migration tool
- [ ] Verify migrated records work correctly

**Success Metrics:**
- ✅ Side-by-side versions work without conflicts
- ✅ Migration tool: 100% data preservation for compatible fields
- ✅ Compatibility matrix covers all Salesforce API versions (v50-v62)
- ✅ Zero cross-version data corruption

---

## Rollback Strategy

### Feature Flags

**Files:** `src/config.ts`

```typescript
export const config = {
  features: {
    metadataDrivenEntities: process.env.FEATURE_METADATA_ENTITIES === 'true',
    multiVersionSupport: process.env.FEATURE_MULTI_VERSION === 'true',
    hotReload: process.env.FEATURE_HOT_RELOAD === 'true',
  }
}
```

**Rollback Plan:**
1. Disable feature flags
2. Restart services
3. System reverts to hardcoded entities
4. Data intact (SQLite unchanged)

### Backwards Compatibility

- **Keep hardcoded entities until Phase 3 complete**
- **Metadata entities in separate namespace (@salesforce/v60)**
- **Old events continue to work**
- **Database schema unchanged**

---

## Risk Mitigation

### High-Risk Areas

1. **Database schema evolution** (ALTER TABLE during hot-reload)
   - **Mitigation:** Backup database before schema changes, atomic transactions

2. **Wikilink extraction logic** (foreign key resolution)
   - **Mitigation:** Extensive unit tests, fallback to null on failure

3. **Multi-version conflicts** (same entity, different schemas)
   - **Mitigation:** Namespace isolation, separate tables if needed

4. **Hot-reload race conditions** (file change during event processing)
   - **Mitigation:** File debouncing (500ms), mutex on metadata registry

### Testing Coverage Goals

- **Unit tests:** > 85% coverage
- **Integration tests:** All happy paths + 10 error scenarios
- **E2E tests:** 5+ critical user flows
- **Performance tests:** < 100ms overhead for metadata lookup

---

## Success Criteria (Overall)

### Functional
- [ ] ✅ Add entity in < 5 minutes (vs 30+ today)
- [ ] ✅ 17 existing entities converted to metadata
- [ ] ✅ Hot-reload works in < 1 second
- [ ] ✅ Multi-namespace events routed correctly
- [ ] ✅ 3+ community modules published
- [ ] ✅ Salesforce import works for 10+ standard objects

### Non-Functional
- [ ] ✅ Zero data loss during migration
- [ ] ✅ < 5% performance degradation vs hardcoded
- [ ] ✅ Backwards compatible with existing vault data
- [ ] ✅ Developer documentation complete
- [ ] ✅ CLI help text comprehensive

### Adoption
- [ ] ✅ 5+ early adopters using metadata entities
- [ ] ✅ 10+ custom entities created by customers
- [ ] ✅ Community registry has submission workflow
- [ ] ✅ GitHub stars on module repos

---

## Timeline Summary

| Phase | Duration | Deliverables |
|-------|----------|--------------|
| **1. Metadata Registry** | 2 weeks | MetadataRegistry class, hot-reload, Account.entity.yml |
| **2. Schema Generator** | 3 weeks | JSON Schema, DDL, TypeScript generators, dynamic tables |
| **3. Dynamic Event Handlers** | 3 weeks | EventApplier, namespace routing, wikilink extraction |
| **4. CLI + DX** | 2 weeks | `entity add`, `entity import`, hot-reload notifications |
| **5. Community Modules** | 3 weeks | Module install/list, registry, packaging |
| **6. Multi-Version Support** | 3 weeks | Side-by-side versions, migration tool, compatibility |
| **Total** | **16 weeks** | Full metadata-driven system |

---

## Next Steps (Immediate)

1. **Review this plan** with team, get feedback
2. **Set up project tracking** (GitHub Projects or Linear)
3. **Create feature branch** (`feature/metadata-entities`)
4. **Start Phase 1** (Metadata Registry)
5. **Write initial tests** (TDD approach)
6. **Document decisions** in `docs/ADR/` (Architecture Decision Records)

---

## Open Questions for Team

1. **Should we support YAML + JSON for metadata?** (YAML easier, JSON more tooling)
2. **Hot-reload safety:** Should we require confirmation for breaking changes?
3. **Community module licensing:** What's our stance on proprietary modules?
4. **Performance:** Should we cache compiled metadata or always read from YAML?
5. **Versioning:** Do we need canary deployments for metadata changes?

---

**Document Status:** Draft v1.0
**Author:** Claude + Human (vibing)
**Last Updated:** 2025-10-29
**Next Review:** After Phase 1 completion
