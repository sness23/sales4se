# VISION: Metadata-Driven Entity System

## Overview

This document outlines the vision for transforming our CRM into a **metadata-driven, multi-version, open-source platform** where entities are defined declaratively rather than hardcoded. Think Salesforce's object definitions meets npm's ecosystem meets event sourcing.

## Core Philosophy

**"Vibe code it to get it running"** — Customers install the base CRM, then customize it by:
1. Choosing canonical data models (Salesforce v56, v60, custom healthcare, etc.)
2. Installing community-contributed modules via npm-style namespaces
3. Hot-reloading entity definitions without restarting
4. Multi-version support via event log namespacing

## Current State (Hardcoded Entities)

### What We Have Today

**17 hardcoded entities** requiring changes in 5+ places per entity:

1. **Type definition** in `src/index.ts` — `KIND_DIR` mapping
2. **ID prefix** in `src/index.ts` — `idFor()` function
3. **JSON Schema** in `vault/_schemas/{Entity}.schema.json`
4. **SQLite DDL** in `src/lib/database.ts` — `initSchema()` method
5. **Create handler** in `src/lib/database.ts` — `applyCreate()` switch case
6. **Update handler** in `src/lib/database.ts` — `applyUpdate()` switch case
7. **Delete handler** in `src/lib/database.ts` — `applyDelete()` switch case

**Example: Adding "CustomEntity" today requires:**
```typescript
// 1. KIND_DIR mapping
const KIND_DIR = {
  // ... existing entities
  "custom-entity": "custom-entities"
}

// 2. ID prefix
function idFor(kind: Kind) {
  const prefix = {
    // ... existing prefixes
    "custom-entity": "cst_"
  }[kind];
}

// 3. JSON Schema file
vault/_schemas/CustomEntity.schema.json

// 4. SQLite table
this.db.exec(`
  CREATE TABLE IF NOT EXISTS custom_entities (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    // ... 50 more fields
  );
`)

// 5. Insert logic
case 'CustomEntity':
  this.db.prepare(`INSERT INTO custom_entities ...`).run(...)
  break
```

**Problems:**
- High friction for adding entities
- Salesforce has 150+ standard objects (we have 17)
- No multi-version support
- Hard to accept community contributions
- Requires TypeScript/database knowledge to extend

## Future State (Metadata-Driven)

### Metadata Structure

**Location:** `vault/_metadata/entities/{namespace}/{version}/{entity}.entity.yml`

**Example:** `vault/_metadata/entities/@salesforce/v60/Account.entity.yml`

```yaml
# Entity Metadata Definition
# This file defines an entity in the CRM system
# Changes are hot-reloaded automatically

# === Core Identity ===
entity:
  name: Account
  label: Account
  labelPlural: Accounts
  namespace: "@salesforce/v60"
  version: "60.0"
  apiName: Account

  # ID configuration
  idPrefix: acc_
  idFormat: ulid

  # File storage
  directory: accounts
  slugField: name

  # Salesforce compat
  sfObjectType: Account
  sfApiVersion: "60.0"

# === JSON Schema (for Markdown frontmatter) ===
schema:
  type: object
  required: [id, type, name]
  properties:
    id:
      type: string
      pattern: "^acc_"
      description: "FS-CRM unique identifier (ULID format)"

    name:
      type: string
      minLength: 1
      description: "Account name"

    industry:
      type: string
      enum: [Agriculture, Banking, Technology, ...]
      x-picklist:
        type: standard
        restricted: true
        label: Industry

    # Relationships use typed links
    parent_account:
      type: string
      description: "Typed link to parent Account: [[accounts/slug]]"
      x-relationship:
        targetEntity: Account
        targetDirectory: accounts
        linkType: parent

# === SQLite Schema (separate but linked) ===
database:
  table: accounts

  # Columns map from schema properties
  columns:
    id:
      type: TEXT
      primaryKey: true
      fromSchema: id

    name:
      type: TEXT
      notNull: true
      fromSchema: name

    industry:
      type: TEXT
      fromSchema: industry

    # Relationships denormalized into foreign keys
    parent_account_id:
      type: TEXT
      fromSchema: parent_account
      extractFrom: wikilink  # [[accounts/slug]] -> acc_01abc...
      foreignKey:
        table: accounts
        column: id
        onDelete: SET NULL

  indexes:
    - name: idx_accounts_name
      columns: [name]
    - name: idx_accounts_industry
      columns: [industry]

# === Event Handlers (generated from metadata) ===
events:
  # Handlers auto-generated from database.columns
  # Can override for custom logic
  onCreate:
    mapping: auto  # Auto-maps event.data -> database.columns

  onUpdate:
    mapping: auto

  onDelete:
    mapping: auto

# === API Configuration ===
api:
  enabled: true
  endpoints:
    list: /api/entities/accounts
    get: /api/entities/accounts/:id
    create: POST /api/events (entity_type=Account)
    update: POST /api/events (entity_type=Account, operation=update)
    delete: POST /api/events (entity_type=Account, operation=delete)

  # REST API customization
  rest:
    allowBulk: true
    maxPageSize: 200
    defaultFields: [id, name, industry, created_at]

# === Validation Rules ===
validation:
  frontmatter:
    validator: ajv
    schemaPath: auto  # Generated from schema section

  links:
    enabled: true
    validateTargets: true  # Check [[accounts/foo]] file exists

  custom:
    - name: prevent_self_parent
      description: "Account cannot be its own parent"
      condition: "parent_account_id != id"

# === Community Module Metadata ===
module:
  author: "@salesforce"
  license: MIT
  homepage: https://github.com/salesforce/crm-metadata
  dependencies:
    - "@salesforce/core@^1.0.0"
  tags: [salesforce, standard, account, b2b]
```

### Multi-Version Event Log

**Event log supports namespaces and versions:**

```markdown
# vault/_logs/2025-10-29.md

## Event: acc_01abc...
- **Timestamp:** 2025-10-29T10:15:00Z
- **Type:** create
- **Namespace:** @salesforce/v60
- **Entity Type:** Account
- **Entity ID:** acc_01abc123
- **Status:** pending

**Data:**
\`\`\`json
{
  "id": "acc_01abc123",
  "type": "Account",
  "name": "Acme Corp",
  "industry": "Technology"
}
\`\`\`

---

## Event: acc_02xyz...
- **Timestamp:** 2025-10-29T10:16:00Z
- **Type:** create
- **Namespace:** @salesforce/v56
- **Entity Type:** Account
- **Entity ID:** acc_02xyz456
- **Status:** pending

**Data:**
\`\`\`json
{
  "id": "acc_02xyz456",
  "type": "Account",
  "name": "GlobalTech Inc",
  "sic_code": "7372"
}
\`\`\`
```

**Why this matters:**
- Salesforce API versions change frequently (v56 → v60 → v62)
- Breaking changes happen (field renames, picklist values change)
- Customer might be mid-migration from v56 → v60
- Old data in v56 format, new data in v60 format
- System handles both simultaneously via namespace routing

### Architecture Changes

```
┌─────────────────────────────────────────────────────────┐
│                   Metadata Registry                      │
│  (loads *.entity.yml from vault/_metadata/entities)     │
│                                                          │
│  - @salesforce/v56/Account.entity.yml                   │
│  - @salesforce/v60/Account.entity.yml                   │
│  - @community/healthcare/Patient.entity.yml             │
│  - @community/nonprofit/Donor.entity.yml                │
└───────────────────┬─────────────────────────────────────┘
                    │ hot reload on file change
                    ↓
┌─────────────────────────────────────────────────────────┐
│              Schema Generator (new)                      │
│                                                          │
│  1. JSON Schema → vault/_schemas/{namespace}/            │
│  2. SQLite DDL  → dynamically in CRMDatabase            │
│  3. TypeScript  → src/types/generated/entities.d.ts     │
│  4. API Routes  → dynamically registered in Express     │
└───────────────────┬─────────────────────────────────────┘
                    │
                    ↓
┌─────────────────────────────────────────────────────────┐
│            Event Log (immutable, append-only)           │
│  vault/_logs/YYYY-MM-DD.md                              │
│                                                          │
│  Events now include:                                     │
│    - namespace: "@salesforce/v60"                       │
│    - schema_version: "60.0"                             │
│    - entity_metadata_hash: "sha256:..."                 │
└───────────────────┬─────────────────────────────────────┘
                    │
                    ↓
┌─────────────────────────────────────────────────────────┐
│               Worker Process (enhanced)                  │
│                                                          │
│  1. Read event from log                                  │
│  2. Look up metadata by namespace + version             │
│  3. Dynamically apply using metadata-defined mapping    │
│  4. Write to markdown + SQLite                          │
└─────────────────────────────────────────────────────────┘
```

### Developer Experience

#### 1. CLI Scaffolding

```bash
# Interactive wizard
fscrm entity add

? Entity name: CustomWidget
? Namespace: @mycompany
? Based on template: [Standard, Salesforce Object, Blank]
? Add to git? Yes

✓ Created vault/_metadata/entities/@mycompany/v1/CustomWidget.entity.yml
✓ Generated JSON Schema
✓ Generated SQLite table
✓ Registered API endpoints
✓ Git committed: "Add CustomWidget entity"

# From existing Salesforce object
fscrm entity import --sfdc --object CustomObject__c

? Namespace for this entity: @mycompany
? Map Salesforce version: v60

✓ Imported CustomObject__c as CustomObject
✓ Metadata saved to vault/_metadata/entities/@mycompany/v60/CustomObject.entity.yml
```

#### 2. Hot Reload

```bash
# Terminal 1: API + Worker running
npm run start

# Terminal 2: Edit metadata
vim vault/_metadata/entities/@mycompany/v1/CustomWidget.entity.yml

# System output:
🔄 Detected change: CustomWidget.entity.yml
✓ Revalidated metadata
✓ Regenerated JSON Schema
✓ Updated SQLite table (ALTER TABLE custom_widgets ADD COLUMN new_field TEXT)
✓ Reregistered API routes
✅ CustomWidget entity reloaded successfully
```

#### 3. Community Modules

**Install a community module:**
```bash
# Browse community modules
fscrm module search healthcare

# Install module
fscrm module install @community/healthcare-crm

✓ Downloaded @community/healthcare-crm@1.2.0
✓ Extracted 15 entity definitions to vault/_metadata/entities/@community/healthcare-crm/
  - Patient.entity.yml
  - Provider.entity.yml
  - Appointment.entity.yml
  - Insurance.entity.yml
  - ...
✓ Installed dependencies: @salesforce/core@1.0.0
✓ Hot-reloaded all entities

# List installed modules
fscrm module list

@salesforce/v60          (built-in)   17 entities
@community/healthcare    1.2.0         15 entities
@community/nonprofit     2.0.1         8 entities
@mycompany               -             3 entities

Total: 43 entities across 4 namespaces
```

**Publish a community module:**
```bash
# Package your custom entities
fscrm module package

? Module name: @mycompany/real-estate-crm
? Version: 1.0.0
? Description: Real estate CRM entities (Property, Listing, Showing)
? License: MIT
? Public registry: Yes

✓ Packaged 5 entities
✓ Created package.json
✓ Published to registry

Your module is now available:
npm install -g fscrm-module-real-estate-crm
```

### Migration Path

**Phase 1: Metadata Registry (1-2 weeks)**
- [ ] Create `MetadataRegistry` class to load `*.entity.yml` files
- [ ] Define entity metadata schema (YAML format above)
- [ ] Build YAML parser + validator
- [ ] Hot reload on file change (chokidar)
- [ ] Extract current 17 entities to metadata files

**Phase 2: Schema Generator (2-3 weeks)**
- [ ] Generate JSON Schema from metadata
- [ ] Generate SQLite DDL from metadata
- [ ] Generate TypeScript types from metadata
- [ ] Dynamic table creation/alteration
- [ ] Validation against metadata

**Phase 3: Dynamic Event Handlers (2-3 weeks)**
- [ ] Replace `applyCreate()` switch statement with metadata lookup
- [ ] Replace `applyUpdate()` switch statement with metadata lookup
- [ ] Replace `applyDelete()` switch statement with metadata lookup
- [ ] Relationship extraction from wikilinks (via metadata)
- [ ] Multi-namespace event routing

**Phase 4: CLI + DX (1-2 weeks)**
- [ ] `fscrm entity add` command (interactive wizard)
- [ ] `fscrm entity import --sfdc` (Salesforce import)
- [ ] Hot reload implementation
- [ ] Entity metadata validation

**Phase 5: Community Modules (2-3 weeks)**
- [ ] Module packaging format
- [ ] `fscrm module install` command
- [ ] NPM-style namespacing
- [ ] Module registry (GitHub-based initially)
- [ ] Dependency resolution

**Phase 6: Multi-Version Support (2-3 weeks)**
- [ ] Namespace + version in event log
- [ ] Version routing in worker
- [ ] Schema migration tools
- [ ] Side-by-side version testing

**Total: 10-16 weeks to full metadata-driven system**

## Benefits

### For Developers
- **5-minute entity addition** (vs 30+ minutes today)
- **No TypeScript required** (YAML editing only)
- **Hot reload** (no restarts)
- **Type safety** (generated TypeScript types)
- **Version control friendly** (YAML diffs are readable)

### For Customers
- **Vibe code to production** — Install, pick modules, customize
- **Community ecosystem** — Thousands of contributed entity packs
- **Salesforce compatibility** — Import any SF object definition
- **Multi-version safety** — Upgrade at your own pace
- **Open source** — No vendor lock-in

### For the Ecosystem
- **Standardized canonical models** — `@salesforce/v60`, `@hubspot/v3`
- **Industry-specific packs** — Healthcare, nonprofit, real estate
- **Composable modules** — Mix and match entity definitions
- **Version transparency** — Explicit SF version compatibility

## Example Use Cases

### Use Case 1: Healthcare Startup
```bash
# Install base CRM
npm install -g fscrm
fscrm init

# Install Salesforce v60 (base entities)
fscrm module install @salesforce/v60

# Install healthcare pack
fscrm module install @community/healthcare-crm

# Add 3 custom entities for their specific workflow
fscrm entity add TherapySession
fscrm entity add InsuranceClaim
fscrm entity add TreatmentPlan

# Start with 40+ entities (17 SF + 15 healthcare + 8 custom)
npm run start
```

### Use Case 2: Salesforce Migration
```bash
# Customer migrating from SF v56 → v60
fscrm module install @salesforce/v56
fscrm module install @salesforce/v60

# Import all custom objects from production
fscrm entity import --sfdc --all --namespace @mycompany

# Events specify version
POST /api/events
{
  "namespace": "@salesforce/v56",
  "entity_type": "Account",
  "operation": "create",
  "data": { ... v56 format ... }
}

POST /api/events
{
  "namespace": "@salesforce/v60",
  "entity_type": "Account",
  "operation": "create",
  "data": { ... v60 format ... }
}

# System handles both simultaneously
```

### Use Case 3: Community Contributor
```bash
# Developer creates nonprofit entities
cd vault/_metadata/entities/@mynpo/v1/

# Define Donor, Grant, Program, Volunteer entities
vim Donor.entity.yml
vim Grant.entity.yml
vim Program.entity.yml
vim Volunteer.entity.yml

# Test locally
fscrm validate

# Package and publish
fscrm module package
fscrm module publish

# Now anyone can install
fscrm module install @mynpo/nonprofit-essentials
```

## Open Questions

1. **Schema evolution:** How do we handle breaking changes in metadata?
   - **Proposed:** Semantic versioning + migration scripts in metadata

2. **Performance:** Will dynamic routing be slower than hardcoded?
   - **Proposed:** Metadata compiled to in-memory registry at startup

3. **Type safety:** How to preserve TypeScript types?
   - **Proposed:** Codegen on metadata change → `src/types/generated/`

4. **Salesforce API parity:** Do we auto-sync SF metadata changes?
   - **Proposed:** `fscrm sync --sfdc` command polls SF API for changes

5. **Conflict resolution:** What if two modules define "Account"?
   - **Proposed:** Namespace isolation + opt-in entity aliasing

## Comparison to Salesforce

| Feature | Salesforce | FS-CRM (Future) |
|---------|-----------|-----------------|
| Entity definition | UI clicks | YAML metadata |
| Schema changes | UI + Apex | Hot-reload YAML |
| Multi-version | Single org version | Multi-namespace |
| Custom objects | Limited (800 max) | Unlimited |
| Community sharing | AppExchange | npm-style modules |
| Version control | Change sets | Git + YAML |
| Event sourcing | Platform Events | Built-in |
| Cost | $25-300/user/mo | Open source |

## Success Metrics

**After implementation:**
- ⏱️ Time to add entity: **30 min → 5 min** (6x faster)
- 📦 Entity count: **17 → 50+** (with community modules)
- 🔧 Customization friction: **High → Low**
- 🌍 Community modules: **0 → 20+** (year 1 goal)
- 🚀 Time to customer production: **Days → Hours**

## Next Steps

1. **Validate vision** with team/early customers
2. **Design metadata schema** (get feedback on YAML structure)
3. **Build MetadataRegistry** (Phase 1 above)
4. **Extract 1-2 entities** to metadata as proof-of-concept
5. **Iterate** on DX and hot reload

---

**TL;DR:** We're building a metadata-driven, multi-version, open-source CRM where customers "vibe code" their way to production by composing community-contributed entity modules that work with canonical data models (Salesforce, HubSpot, etc). Entities are defined in YAML, hot-reloaded, and event-sourced. Think Salesforce + npm + Rails migrations + event sourcing.
