# Salesforce-to-FS-CRM Integration Plan

## Executive Summary

This document outlines a comprehensive strategy for integrating Salesforce (SF) metadata and data exports with our filesystem-based CRM (FS-CRM) system. The goal is to enable seamless ingestion of Salesforce org data while maintaining our markdown-first, git-native architecture.

---

## 1. Metadata Architecture Comparison

### 1.1 Salesforce Metadata Model

**Structure:**
- **Object-Based:** Everything centers around sObjects (Standard Objects + Custom Objects)
- **XML Manifests:** Metadata is described in XML files (`package.xml`, object definitions)
- **Field Definitions:** Rich type system with ~1000+ standard objects and extensible custom objects
- **Describe API:** REST/SOAP endpoints provide runtime schema introspection

**Metadata Sources:**
```
sf/sf-dump-*/out/
├── sobjects.json              # List of all 1000+ sObjects (Account, Contact, Lead, etc.)
├── metadata-types.json        # Metadata type catalog (Objects, Fields, Layouts, etc.)
├── EntityDefinition.json      # All entities with metadata (QualifiedApiName, IsCustomObject, etc.)
├── FieldDefinition.json       # All fields across all objects (DataType, Length, IsNillable, etc.)
├── describes/<Object>.json    # Per-object field schema + picklist values
└── manifest-copy/package.xml  # Deployment manifest
```

**Key Characteristics:**
- **Strongly Typed:** Every field has explicit type (String, Number, Date, Picklist, Reference, etc.)
- **Relational:** Foreign keys via Lookup/Master-Detail relationships (e.g., `AccountId` → `Account`)
- **Hierarchical:** Objects can have child relationships (e.g., Account → Contacts)
- **Validation Rules:** Formula fields, validation expressions, workflow rules embedded in metadata
- **Picklist Values:** Enumerated choice fields with API names and labels
- **Record Types:** Multiple layouts/processes per object type

### 1.2 FS-CRM Metadata Model

**Structure:**
- **File-Based:** Each entity is a markdown file with YAML frontmatter
- **JSON Schema Validation:** Entity types defined in `vault/_schemas/*.schema.json`
- **Flexible Schema:** `additionalProperties: true` allows extension fields
- **Typed Links:** Custom `[[Type:slug]]` syntax for inter-entity references

**Metadata Sources:**
```
vault/
├── _schemas/                  # JSON Schema definitions
│   ├── Account.schema.json    # Minimal schema: id, type, name + flexible fields
│   ├── Contact.schema.json
│   ├── Opportunity.schema.json
│   └── ...
├── accounts/                  # Entity records
│   └── acme-corp.md           # Frontmatter + markdown body
└── contacts/
    └── jane-doe.md
```

**Key Characteristics:**
- **Loosely Typed:** Only `id`, `type`, `name` required; rest is flexible
- **Human-Readable:** Markdown body for notes, YAML frontmatter for structured data
- **Git-Native:** Changes tracked via commits, branches, PRs
- **Link-Based Relationships:** Uses typed wikilinks instead of foreign keys
- **Schema-Validated:** Pre-commit hooks validate frontmatter against JSON Schema

---

## 2. Data Format Comparison

### 2.1 Salesforce Data Format

**Example: Account sObject**
```json
{
  "Id": "0011a00000Xyz123",
  "Name": "Acme Corporation",
  "Type": "Customer",
  "Industry": "Technology",
  "Website": "https://acme.com",
  "BillingStreet": "123 Main St",
  "BillingCity": "San Francisco",
  "BillingState": "CA",
  "BillingPostalCode": "94105",
  "BillingCountry": "USA",
  "Phone": "(415) 555-1234",
  "AnnualRevenue": 50000000,
  "NumberOfEmployees": 500,
  "OwnerId": "0051a00000Abc789",
  "CreatedDate": "2024-01-15T10:30:00.000+0000",
  "LastModifiedDate": "2024-10-01T14:22:00.000+0000",
  "Custom__Field__c": "Custom Value"
}
```

**Characteristics:**
- **18-character IDs:** Salesforce's globally unique identifiers
- **Compound Fields:** Address split into Street/City/State/PostalCode/Country
- **Foreign Keys:** `OwnerId` references `User` object
- **Custom Fields:** Suffixed with `__c`
- **System Fields:** `CreatedDate`, `LastModifiedDate`, `SystemModstamp`
- **Flat Structure:** No nested objects (except via relationships)

### 2.2 FS-CRM Data Format

**Example: Account**
```markdown
---
id: acc_01j8k3m4n5p6q7r8s9t0
type: Account
name: Acme Corporation
website: https://acme.com
industry: Technology
lifecycle_stage: customer
owner: [[User:john-smith]]
created_at: 2024-01-15T10:30:00Z
updated_at: 2024-10-01T14:22:00Z
---

# Acme Corporation

## Overview
Long-standing technology partner with strong growth trajectory.

## Key Contacts
- [[Contact:jane-ceo-acme]] - CEO
- [[Contact:bob-cto-acme]] - CTO

## Recent Activity
- 2024-09-15: Signed new enterprise agreement
- 2024-08-01: Completed Q3 product demo
```

**Characteristics:**
- **ULID-based IDs:** Sortable, timestamp-encoded unique IDs (e.g., `acc_01j8k3...`)
- **Flat Frontmatter:** Key-value pairs in YAML
- **Typed Links:** `[[User:john-smith]]` instead of foreign key IDs
- **Markdown Body:** Freeform notes, meeting logs, activity streams
- **Human-Readable:** Optimized for Obsidian/markdown editors
- **Git-Friendly:** Text-based diffs, easy to merge

---

## 3. Field Mapping Strategy

### 3.1 Core Field Mappings

| Salesforce Field | FS-CRM Field | Notes |
|-----------------|--------------|-------|
| `Id` | `sf_id` | Preserve original SF ID for sync |
| `Name` | `name` | Direct mapping |
| `Type` | `account_type` | Rename to avoid conflict with entity type |
| `Industry` | `industry` | Direct mapping |
| `Website` | `website` | Direct mapping |
| `Phone` | `phone` | Direct mapping |
| `OwnerId` | `owner_sf_id` + `owner` | Store SF ID + resolve to user link |
| `CreatedDate` | `created_at` | Convert ISO8601 → Unix timestamp or ISO |
| `LastModifiedDate` | `updated_at` | Convert ISO8601 → Unix timestamp or ISO |
| `Custom__Field__c` | `custom_field` | Strip `__c` suffix, convert to snake_case |

### 3.2 Address Field Handling

**Salesforce** (5 separate fields):
```json
{
  "BillingStreet": "123 Main St",
  "BillingCity": "San Francisco",
  "BillingState": "CA",
  "BillingPostalCode": "94105",
  "BillingCountry": "USA"
}
```

**FS-CRM** (options):

**Option A: Composite Field**
```yaml
billing_address: "123 Main St, San Francisco, CA 94105, USA"
```

**Option B: Nested Object**
```yaml
billing_address:
  street: "123 Main St"
  city: "San Francisco"
  state: "CA"
  postal_code: "94105"
  country: "USA"
```

**Recommendation:** Use Option A (composite) for simplicity, but support Option B in schema if needed.

### 3.3 Relationship Field Handling

**Salesforce:**
```json
{
  "AccountId": "0011a00000Xyz123",
  "Account": {
    "Name": "Acme Corporation"
  }
}
```

**FS-CRM:**
```yaml
account_sf_id: "0011a00000Xyz123"  # Preserve for sync
account: "[[Account:acme-corporation]]"  # Typed link
```

**Strategy:**
1. Store original SF ID in `<relation>_sf_id` field
2. Resolve to slug using SF ID → Entity name mapping
3. Create typed link `[[EntityType:slug]]`
4. If target entity doesn't exist yet, queue for creation

---

## 4. Integration Architecture

### 4.1 Data Flow Diagram

```
┌─────────────────┐
│  Salesforce Org │
└────────┬────────┘
         │ get-sf.sh
         ▼
┌──────────────────┐
│  SF Dump Files   │  (JSON exports)
│  - sobjects.json │
│  - EntityDef.json│
│  - FieldDef.json │
│  - describes/    │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  SF→FS Compiler  │  (NEW: scripts/sf-import.ts)
│  - Parse SF JSON │
│  - Map fields    │
│  - Resolve links │
│  - Generate MD   │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Event Queue     │  (POST /api/events)
│  - create events │
│  - update events │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Event Processor │  (scripts/process-events.ts)
│  - Write MD files│
│  - Validate schema│
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  vault/*.md      │  (Final records)
└──────────────────┘
```

### 4.2 Compiler Architecture

**New Script: `scripts/sf-import.ts`**

```typescript
interface SFImportConfig {
  sfDumpDir: string;          // Path to sf-dump-YYYYMMDD-HHMMSS/
  entityMappings: {
    [sfObject: string]: {
      fsEntity: string;       // e.g., "Account" → "Account"
      fieldMappings: {
        [sfField: string]: string | FieldTransformer;
      };
      skipFields?: string[];  // Fields to ignore
      customTransform?: (sfRecord: any) => any;
    };
  };
  relationshipResolver: RelationshipResolver;
  apiUrl: string;             // FS-CRM API endpoint
}

class SFImporter {
  // Phase 1: Load SF metadata
  loadSObjectList(): string[];
  loadDescribe(objectName: string): SFDescribe;
  loadEntityDefinitions(): EntityDef[];
  loadFieldDefinitions(): FieldDef[];

  // Phase 2: Load SF data (via SOQL exports or REST API)
  queryRecords(objectName: string, fields: string[]): Promise<any[]>;

  // Phase 3: Transform records
  transformRecord(sfRecord: any, mapping: EntityMapping): FSRecord;
  resolveRelationships(record: FSRecord): FSRecord;
  generateSlug(name: string, existingSlugs: Set<string>): string;

  // Phase 4: Generate events
  createEvent(record: FSRecord): CreateEvent;

  // Phase 5: Post to API
  postEvents(events: CreateEvent[]): Promise<void>;
}
```

**Key Functions:**

```typescript
// Field transformation examples
const fieldTransformers = {
  // Custom field name cleaner
  stripCustomSuffix: (value: any, sfFieldName: string) => {
    const fsFieldName = sfFieldName.replace(/__c$/, '').toLowerCase();
    return { [fsFieldName]: value };
  },

  // Address composer
  composeAddress: (record: any, prefix: 'Billing' | 'Shipping') => {
    return [
      record[`${prefix}Street`],
      record[`${prefix}City`],
      record[`${prefix}State`],
      record[`${prefix}PostalCode`],
      record[`${prefix}Country`]
    ].filter(Boolean).join(', ');
  },

  // Reference resolver
  resolveReference: (sfId: string, objectType: string, idMap: Map<string, string>) => {
    const slug = idMap.get(sfId);
    return slug ? `[[${objectType}:${slug}]]` : null;
  }
};
```

---

## 5. Implementation Plan

### Phase 1: Metadata Analysis (Week 1)

**Objective:** Understand Salesforce org structure and build mapping configuration

**Tasks:**
1. ✅ Extract SF metadata using `get-sf.sh`
2. ⬜ Analyze `EntityDefinition.json` to identify core vs. custom objects
3. ⬜ Review `FieldDefinition.json` to catalog all fields per object
4. ⬜ Create initial field mapping config (`sf/mappings.yaml`):
   ```yaml
   Account:
     fs_entity: Account
     fields:
       Id: { target: sf_id, preserve: true }
       Name: { target: name, required: true }
       Type: { target: account_type }
       Industry: { target: industry }
       Website: { target: website }
       Phone: { target: phone }
       OwnerId: { target: owner_sf_id, resolve: User }
       # ... more mappings
     compound_fields:
       billing_address:
         fields: [BillingStreet, BillingCity, BillingState, BillingPostalCode, BillingCountry]
         format: "{BillingStreet}, {BillingCity}, {BillingState} {BillingPostalCode}, {BillingCountry}"
   ```

5. ⬜ Extend FS-CRM schemas to include `sf_id` and other SF-specific fields:
   ```json
   {
     "properties": {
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
   }
   ```

**Deliverables:**
- `sf/mappings.yaml` - Complete field mapping configuration
- Updated JSON schemas in `vault/_schemas/`
- Documentation: `docs/SF-FIELD-MAPPINGS.md`

---

### Phase 2: Core Object Import (Weeks 2-3)

**Objective:** Implement importer for core CRM objects (Account, Contact, Opportunity)

**Tasks:**
1. ⬜ Implement `scripts/sf-import.ts`:
   - SF JSON parser
   - Field mapper with transformers
   - Slug generator (name → kebab-case)
   - Event emitter

2. ⬜ Implement relationship resolver:
   ```typescript
   class RelationshipResolver {
     private sfIdToSlug: Map<string, string> = new Map();

     // Two-pass approach:
     // Pass 1: Build ID → Slug mapping
     buildIdMap(records: SFRecord[]): void {
       for (const record of records) {
         const slug = generateSlug(record.Name);
         this.sfIdToSlug.set(record.Id, slug);
       }
     }

     // Pass 2: Resolve references
     resolveLinks(record: FSRecord): FSRecord {
       for (const [key, value] of Object.entries(record)) {
         if (key.endsWith('_sf_id')) {
           const entityType = key.replace(/_sf_id$/, '');
           const slug = this.sfIdToSlug.get(value as string);
           if (slug) {
             record[entityType] = `[[${capitalize(entityType)}:${slug}]]`;
           }
         }
       }
       return record;
     }
   }
   ```

3. ⬜ Test import pipeline:
   ```bash
   # Import Accounts
   npm run sf:import -- --object Account --sf-dump sf/sf-dump-20251013-051257

   # Import Contacts (depends on Accounts for relationship resolution)
   npm run sf:import -- --object Contact --sf-dump sf/sf-dump-20251013-051257

   # Import Opportunities
   npm run sf:import -- --object Opportunity --sf-dump sf/sf-dump-20251013-051257
   ```

4. ⬜ Verify imported data:
   - Check `vault/accounts/`, `vault/contacts/`, `vault/opportunities/`
   - Validate frontmatter against schemas
   - Test typed links resolve correctly
   - Verify no data loss (compare SF record counts with FS-CRM record counts)

**Deliverables:**
- `scripts/sf-import.ts` - Functional importer
- `scripts/sf-import-all.sh` - Batch import script
- Test data: 100+ imported records across 3 entity types
- Import log: `sf/import-log.json` with success/failure counts

---

### Phase 3: Data Sync Strategy (Week 4)

**Objective:** Design incremental sync to keep FS-CRM up-to-date with Salesforce

**Approaches:**

#### Option A: Full Re-Import (Simple but Inefficient)
```bash
# Weekly cron job
0 2 * * 0 /home/sness/github/sness23/sales/scripts/resync-sf.sh
```

**Pros:**
- Simple to implement
- Guaranteed consistency
- No complex change tracking

**Cons:**
- Overwrites local changes
- Slow for large orgs
- High API call volume

#### Option B: Delta Sync (Efficient but Complex)
```typescript
interface DeltaSyncConfig {
  lastSyncTime: string;  // ISO timestamp
  objects: string[];     // [Account, Contact, ...]
}

class DeltaSyncer {
  // Query SF for records modified since lastSyncTime
  async fetchModifiedRecords(objectName: string, since: string): Promise<any[]> {
    const soql = `
      SELECT Id, LastModifiedDate, (SELECT * FROM ${objectName})
      FROM ${objectName}
      WHERE LastModifiedDate > ${since}
    `;
    return await sfQuery(soql);
  }

  // Update existing FS-CRM records
  async updateRecord(sfRecord: any): Promise<void> {
    const fsRecord = await findBySFId(sfRecord.Id);
    if (fsRecord) {
      // Merge SF updates with local changes (conflict resolution)
      const merged = mergeRecords(fsRecord, transformRecord(sfRecord));
      await updateVaultFile(fsRecord.path, merged);
    } else {
      // Create new record if not found
      await createRecord(sfRecord);
    }
  }
}
```

**Pros:**
- Efficient (only fetches changes)
- Preserves local edits
- Scalable to large datasets

**Cons:**
- Requires conflict resolution logic
- More complex to implement
- Needs `sf_synced_at` field tracking

#### Option C: Bi-Directional Sync (Most Complex)
- FS-CRM → SF: Push local changes back to Salesforce
- SF → FS-CRM: Pull SF changes to local vault
- Requires: Change tracking, conflict detection, merge strategies

**Recommendation:** Start with Option A (full re-import) for MVP, migrate to Option B (delta sync) in Phase 4.

---

### Phase 4: Advanced Features (Weeks 5-6)

**Objective:** Handle complex SF features

#### 4.1 Custom Objects
```yaml
# sf/mappings.yaml
CustomProduct__c:
  fs_entity: CustomProduct
  fields:
    Name: { target: name }
    ProductCode__c: { target: product_code }
    Category__c: { target: category }
```

#### 4.2 Multi-Select Picklists
```yaml
# SF: Technologies__c = "JavaScript;Python;Go"
# FS-CRM:
technologies:
  - JavaScript
  - Python
  - Go
```

#### 4.3 Attachments/Files
```yaml
# SF: Attachment.Body (base64 blob)
# FS-CRM:
attachments:
  - name: "proposal.pdf"
    path: "vault/_attachments/acc_xyz/proposal.pdf"
    sf_id: "00P1a00000Abc123"
```

**Implementation:**
```typescript
async function importAttachment(sfAttachment: any, entityPath: string): Promise<void> {
  const attachmentsDir = path.join(path.dirname(entityPath), '_attachments');
  fs.mkdirSync(attachmentsDir, { recursive: true });

  const filePath = path.join(attachmentsDir, sfAttachment.Name);
  const fileData = Buffer.from(sfAttachment.Body, 'base64');
  fs.writeFileSync(filePath, fileData);

  return {
    name: sfAttachment.Name,
    path: path.relative(VAULT, filePath),
    sf_id: sfAttachment.Id
  };
}
```

#### 4.4 Chatter Feed
```markdown
# Acme Corporation

## Chatter Feed

### 2024-10-01 14:30 - John Doe
Just closed the Q4 deal! 🎉

### 2024-09-25 10:15 - Jane Smith
Following up on the product demo from last week.
```

**Implementation:**
- Query `FeedItem` object for each Account/Opportunity
- Append to markdown body as timestamped entries
- Preserve original post IDs for sync tracking

---

## 6. Schema Extension Strategy

### 6.1 Dynamic Schema Generation

Instead of manually defining every SF field, generate schemas from `FieldDefinition.json`:

```typescript
async function generateSchemaFromSF(objectName: string): Promise<JSONSchema> {
  const fields = await loadFieldDefinitions(objectName);

  const schema: JSONSchema = {
    $schema: "https://json-schema.org/draft/2020-12/schema",
    type: "object",
    required: ["id", "type", "name", "sf_id"],
    properties: {
      id: { type: "string", pattern: "^acc_" },
      type: { const: objectName },
      name: { type: "string", minLength: 1 },
      sf_id: { type: "string", pattern: "^[a-zA-Z0-9]{18}$" }
    },
    additionalProperties: true
  };

  for (const field of fields) {
    schema.properties[toSnakeCase(field.QualifiedApiName)] = {
      type: mapSFTypeToJSON(field.DataType),
      description: field.Label,
      ...(field.IsNillable ? {} : { required: true })
    };
  }

  return schema;
}

function mapSFTypeToJSON(sfType: string): string {
  const typeMap: Record<string, string> = {
    'string': 'string',
    'int': 'integer',
    'double': 'number',
    'boolean': 'boolean',
    'date': 'string',          // with format: date
    'datetime': 'string',      // with format: date-time
    'reference': 'string',     // SF ID or typed link
    'picklist': 'string',      // with enum
    'multipicklist': 'array',  // items: { type: string, enum: [...] }
  };
  return typeMap[sfType] || 'string';
}
```

### 6.2 Schema Versioning

Store SF-generated schemas separately from handcrafted ones:

```
vault/
├── _schemas/
│   ├── Account.schema.json          # Handcrafted base schema
│   ├── Contact.schema.json
│   └── generated/                    # Auto-generated from SF
│       ├── Account.sf.schema.json   # Full SF schema
│       ├── Contact.sf.schema.json
│       └── CustomObject__c.sf.schema.json
```

**Validation Strategy:**
1. Validate against base schema (strict)
2. If validation fails, validate against SF schema (lenient)
3. Log warnings for fields not in base schema

---

## 7. Conflict Resolution

### 7.1 Conflict Scenarios

| Scenario | SF State | FS-CRM State | Resolution |
|----------|----------|--------------|------------|
| SF Update | Modified | Unmodified | Accept SF changes |
| Local Edit | Unmodified | Modified | Keep local changes, log warning |
| Concurrent Edit | Modified | Modified | Prompt user or use merge strategy |
| SF Delete | Deleted | Exists | Archive FS-CRM file (move to `vault/_archive/`) |
| Local Delete | Exists | Deleted | Restore from SF or skip |

### 7.2 Merge Strategies

**Strategy 1: Timestamp-Based (Simple)**
```typescript
function mergeByTimestamp(sfRecord: any, fsRecord: any): any {
  if (sfRecord.LastModifiedDate > fsRecord.updated_at) {
    return transformRecord(sfRecord);  // SF wins
  } else {
    return fsRecord;  // FS-CRM wins
  }
}
```

**Strategy 2: Field-Level Merge (Advanced)**
```typescript
function mergeByField(sfRecord: any, fsRecord: any): any {
  const merged = { ...fsRecord };

  for (const [key, sfValue] of Object.entries(sfRecord)) {
    const fsValue = fsRecord[key];

    if (fsValue === undefined) {
      merged[key] = sfValue;  // New field from SF
    } else if (sfValue !== fsValue) {
      // Conflict: check field-level timestamps or prompt user
      merged[key] = resolveFieldConflict(key, sfValue, fsValue);
    }
  }

  return merged;
}
```

**Strategy 3: Git-Based (Ideal)**
- Import SF changes as a git branch: `sf-sync-20241013`
- Create PR with changes
- Review and merge via standard git workflow
- Automatic merge for non-conflicting changes

---

## 8. Data Quality & Validation

### 8.1 Import Validation

```typescript
interface ImportValidation {
  totalRecords: number;
  imported: number;
  skipped: number;
  failed: number;
  errors: Array<{
    sfId: string;
    sfName: string;
    error: string;
    record: any;
  }>;
}

async function validateImport(results: ImportValidation): Promise<void> {
  // Check record counts
  if (results.imported + results.skipped + results.failed !== results.totalRecords) {
    throw new Error('Record count mismatch');
  }

  // Check for broken links
  const brokenLinks = await findBrokenLinks();
  if (brokenLinks.length > 0) {
    console.warn(`Found ${brokenLinks.length} broken links`);
  }

  // Check for duplicate slugs
  const duplicateSlugs = await findDuplicateSlugs();
  if (duplicateSlugs.length > 0) {
    throw new Error(`Duplicate slugs found: ${duplicateSlugs.join(', ')}`);
  }

  // Validate against schemas
  await validateAllRecords();
}
```

### 8.2 Data Enrichment

During import, enhance records with computed fields:

```typescript
function enrichRecord(fsRecord: FSRecord): FSRecord {
  return {
    ...fsRecord,
    // Generate search keywords from name + description
    search_keywords: generateKeywords(fsRecord.name, fsRecord.description),

    // Extract domain from website
    domain: extractDomain(fsRecord.website),

    // Compute relationship counts
    related_contacts_count: countRelatedEntities(fsRecord, 'Contact'),
    related_opportunities_count: countRelatedEntities(fsRecord, 'Opportunity'),

    // Add import metadata
    import_metadata: {
      imported_at: new Date().toISOString(),
      sf_dump: 'sf-dump-20251013-051257',
      importer_version: '1.0.0'
    }
  };
}
```

---

## 9. Testing Strategy

### 9.1 Unit Tests

```typescript
describe('SFImporter', () => {
  it('should transform SF Account to FS-CRM Account', () => {
    const sfAccount = {
      Id: '0011a00000Xyz123',
      Name: 'Acme Corp',
      Industry: 'Technology',
      Website: 'https://acme.com'
    };

    const fsAccount = transformRecord(sfAccount, accountMapping);

    expect(fsAccount.sf_id).toBe('0011a00000Xyz123');
    expect(fsAccount.name).toBe('Acme Corp');
    expect(fsAccount.industry).toBe('Technology');
    expect(fsAccount.website).toBe('https://acme.com');
  });

  it('should resolve lookup relationships', () => {
    const sfContact = {
      Id: '0031a00000Abc456',
      Name: 'John Doe',
      AccountId: '0011a00000Xyz123'
    };

    const idMap = new Map([['0011a00000Xyz123', 'acme-corp']]);
    const fsContact = transformAndResolve(sfContact, contactMapping, idMap);

    expect(fsContact.account).toBe('[[Account:acme-corp]]');
    expect(fsContact.account_sf_id).toBe('0011a00000Xyz123');
  });
});
```

### 9.2 Integration Tests

```bash
# Test full import pipeline
npm run test:sf-import

# Test specific object
npm run test:sf-import -- --object Account

# Test delta sync
npm run test:sf-delta-sync
```

### 9.3 Manual Testing

1. Import SF dev org with known data
2. Verify records in Obsidian vault
3. Test link navigation (Cmd+Click on `[[Account:acme-corp]]`)
4. Validate search functionality
5. Test git workflow (commit, push, PR)

---

## 10. Deployment & Operations

### 10.1 Import Workflow

```bash
#!/bin/bash
# scripts/sf-full-import.sh

# 1. Fetch latest SF data
cd sf/
./get-sf.sh

# 2. Find latest dump
LATEST_DUMP=$(ls -td sf-dump-* | head -1)

# 3. Run import
cd ..
npm run sf:import -- --sf-dump "sf/$LATEST_DUMP" --objects Account,Contact,Opportunity,Lead,Campaign

# 4. Process events
npm run process-events

# 5. Sync to database
npm run sync-files

# 6. Validate
npm run validate

# 7. Commit changes
cd vault
git add .
git commit -m "Import from SF dump: $LATEST_DUMP"
git push origin main
```

### 10.2 Monitoring

```typescript
interface ImportMetrics {
  start_time: string;
  end_time: string;
  duration_seconds: number;
  objects_imported: string[];
  records_by_object: Record<string, number>;
  errors: number;
  warnings: number;
  disk_usage_mb: number;
}

// Log to monitoring service
async function logImportMetrics(metrics: ImportMetrics): Promise<void> {
  await fetch('http://localhost:9600/api/metrics/sf-import', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(metrics)
  });
}
```

### 10.3 Rollback Strategy

```bash
# If import fails, rollback to previous state
git reset --hard HEAD~1
git clean -fd

# Restore database from backup
sqlite3 vault/crm.db < backups/crm-$(date +%Y%m%d).db.backup
```

---

## 11. Future Enhancements

### 11.1 Bi-Directional Sync
- Push local changes back to Salesforce via REST API
- Track dirty records with `fs_modified: true` flag
- Batch updates using SF Bulk API

### 11.2 Real-Time Sync
- Subscribe to SF Platform Events or Change Data Capture (CDC)
- Stream changes via webhooks to FS-CRM API
- Instant updates without polling

### 11.3 Custom Field UI
- Web UI for managing field mappings (`sf/mappings.yaml`)
- Visual schema diff tool (SF vs. FS-CRM)
- Import preview with sample records

### 11.4 Multi-Org Support
- Support multiple SF orgs (dev, staging, prod)
- Org-specific mapping configs
- Isolated import pipelines

---

## 12. Conclusion

This plan provides a comprehensive strategy for integrating Salesforce data into FS-CRM while preserving our markdown-first, git-native architecture. The phased approach allows for incremental delivery and validation at each stage.

**Key Success Factors:**
1. **Flexible Schema:** Use `additionalProperties: true` to accommodate SF's rich field set
2. **Relationship Mapping:** Two-pass ID resolution ensures typed links work correctly
3. **Conflict Resolution:** Git-based workflow provides clear audit trail and merge capabilities
4. **Data Quality:** Validation at every step prevents corrupted imports
5. **Incremental Sync:** Delta sync reduces API calls and preserves local changes

**Next Steps:**
1. Review and approve this plan
2. Begin Phase 1 (Metadata Analysis)
3. Build initial prototype for Account object
4. Iterate based on feedback
