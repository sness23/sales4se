# Salesforce Auto-Sync Implementation Plan

## Executive Summary

This document outlines an automated data synchronization system that pulls data from Salesforce using the `@salesforce/cli` and imports it into FS-CRM. The system will run continuously, detecting changes in Salesforce and updating the local markdown vault in near real-time.

---

## 1. Salesforce CLI Overview

### 1.1 Installation & Setup

```bash
# Install Salesforce CLI globally
npm install -g @salesforce/cli

# Verify installation
sf --version
# @salesforce/cli/2.x.x linux-x64 node-v20.x.x

# Authenticate to Salesforce org
sf org login web --alias production
# Opens browser for OAuth login

# List connected orgs
sf org list

# Display org details
sf org display --target-org production
```

### 1.2 Core CLI Commands for Data Sync

| Command | Purpose | Output |
|---------|---------|--------|
| `sf data query` | Execute SOQL queries | JSON records |
| `sf data get record` | Fetch single record | JSON record |
| `sf data export tree` | Export related records | JSON tree |
| `sf org display` | Get org metadata | Org info + API version |
| `sf sobject describe` | Get object schema | Field definitions |
| `sf sobject list` | List all sObjects | Object names |

---

## 2. Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Salesforce Org (Production)               │
│  - Accounts, Contacts, Opportunities, Leads, etc.           │
└────────────────────────┬────────────────────────────────────┘
                         │ sf data query (SOQL)
                         │ sf data export tree
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              SF Sync Service (scripts/sf-sync-service.ts)    │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Change Detection                                     │  │
│  │  - Poll SF for LastModifiedDate > lastSync           │  │
│  │  - Track sync watermark in sync-state.json           │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Data Transformation                                  │  │
│  │  - SF JSON → FS-CRM format                           │  │
│  │  - ID resolution (SF ID → slug)                      │  │
│  │  - Field mapping (mappings.yaml)                     │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Event Emission                                       │  │
│  │  - POST /api/events (create/update/delete)           │  │
│  │  - Batch processing (100 records/batch)              │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP POST
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              FS-CRM API Server (src/api.ts)                  │
│  - Receives events                                           │
│  - Validates against schemas                                 │
│  - Writes to event log (vault/_logs/events-*.md)            │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│          Event Processor (scripts/process-events.ts)         │
│  - Reads pending events                                      │
│  - Creates/updates markdown files                            │
│  - Updates event status (pending → applied)                  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              Vault Worker (src/worker.ts)                    │
│  - Watches file changes                                      │
│  - Syncs to SQLite database (vault/crm.db)                   │
│  - Broadcasts updates via WebSocket                          │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. Data Query Strategies

### 3.1 SOQL Query Patterns

**Pattern 1: Delta Query (Efficient)**
```sql
-- Query records modified since last sync
SELECT Id, Name, Industry, Website, Phone, OwnerId,
       LastModifiedDate, CreatedDate
FROM Account
WHERE LastModifiedDate > 2024-10-13T00:00:00Z
ORDER BY LastModifiedDate ASC
LIMIT 2000
```

**Pattern 2: Full Export (Initial Sync)**
```sql
-- Export all records (paginated)
SELECT Id, Name, Industry, Website, Phone, OwnerId,
       LastModifiedDate, CreatedDate
FROM Account
ORDER BY CreatedDate ASC
```

**Pattern 3: Related Records (Parent-Child)**
```sql
-- Query Account with related Contacts
SELECT Id, Name, Industry,
       (SELECT Id, FirstName, LastName, Email
        FROM Contacts)
FROM Account
WHERE LastModifiedDate > 2024-10-13T00:00:00Z
```

### 3.2 CLI Query Execution

```typescript
import { execSync } from 'child_process';

interface SOQLQueryOptions {
  targetOrg: string;
  query: string;
  useToolingApi?: boolean;
  resultFormat?: 'json' | 'csv';
}

function executeSOQL(options: SOQLQueryOptions): any[] {
  const { targetOrg, query, useToolingApi = false, resultFormat = 'json' } = options;

  const cmd = [
    'sf', 'data', 'query',
    '--target-org', targetOrg,
    '--query', `"${query.replace(/"/g, '\\"')}"`,
    '--result-format', resultFormat,
    useToolingApi ? '--use-tooling-api' : '',
    '--json'
  ].filter(Boolean).join(' ');

  try {
    const output = execSync(cmd, {
      encoding: 'utf8',
      maxBuffer: 50 * 1024 * 1024  // 50MB buffer for large queries
    });

    const result = JSON.parse(output);

    if (result.status !== 0) {
      throw new Error(`SOQL query failed: ${result.message}`);
    }

    return result.result.records || [];
  } catch (error: any) {
    console.error('SOQL execution error:', error.message);
    throw error;
  }
}

// Example usage
const accounts = executeSOQL({
  targetOrg: 'production',
  query: `
    SELECT Id, Name, Industry, Website, Phone,
           LastModifiedDate, CreatedDate
    FROM Account
    WHERE LastModifiedDate > 2024-10-01T00:00:00Z
    LIMIT 100
  `
});
```

### 3.3 Pagination Handling

Salesforce SOQL queries are limited to 2000 records per batch. Use pagination:

```typescript
async function queryAllRecords(
  targetOrg: string,
  baseQuery: string
): Promise<any[]> {
  const allRecords: any[] = [];
  let offset = 0;
  const batchSize = 2000;
  let hasMore = true;

  while (hasMore) {
    const query = `${baseQuery} LIMIT ${batchSize} OFFSET ${offset}`;
    const records = executeSOQL({ targetOrg, query });

    allRecords.push(...records);

    if (records.length < batchSize) {
      hasMore = false;
    } else {
      offset += batchSize;
    }

    console.log(`Fetched ${allRecords.length} records so far...`);
  }

  return allRecords;
}
```

**Alternative: Query Locator Pattern**
```typescript
async function queryWithLocator(
  targetOrg: string,
  query: string
): Promise<any[]> {
  const allRecords: any[] = [];

  // Initial query
  let result = executeSOQL({ targetOrg, query });
  allRecords.push(...result);

  // Check for more records using nextRecordsUrl
  while (result.nextRecordsUrl) {
    const cmd = `sf data query --target-org ${targetOrg} --query-locator "${result.nextRecordsUrl}" --json`;
    const output = JSON.parse(execSync(cmd, { encoding: 'utf8' }));
    result = output.result;
    allRecords.push(...result.records);
  }

  return allRecords;
}
```

---

## 4. Sync State Management

### 4.1 Sync State Schema

```typescript
interface SyncState {
  lastSyncTime: string;           // ISO timestamp
  lastSyncedRecordId: string;     // For resumable sync
  totalRecordsSynced: number;
  objectStates: {
    [objectName: string]: {
      lastModifiedDate: string;   // Watermark per object
      recordCount: number;
      lastSyncedId: string;
      errors: number;
    };
  };
  syncHistory: Array<{
    startTime: string;
    endTime: string;
    recordsSynced: number;
    errors: number;
    status: 'success' | 'partial' | 'failed';
  }>;
}
```

**Storage: `sf/sync-state.json`**
```json
{
  "lastSyncTime": "2024-10-13T14:30:00Z",
  "totalRecordsSynced": 15420,
  "objectStates": {
    "Account": {
      "lastModifiedDate": "2024-10-13T14:25:00Z",
      "recordCount": 523,
      "lastSyncedId": "0011a00000Xyz123",
      "errors": 0
    },
    "Contact": {
      "lastModifiedDate": "2024-10-13T14:28:00Z",
      "recordCount": 1842,
      "lastSyncedId": "0031a00000Abc456",
      "errors": 2
    }
  },
  "syncHistory": [
    {
      "startTime": "2024-10-13T14:00:00Z",
      "endTime": "2024-10-13T14:30:00Z",
      "recordsSynced": 147,
      "errors": 2,
      "status": "success"
    }
  ]
}
```

### 4.2 State Persistence

```typescript
import fs from 'fs';
import path from 'path';

const STATE_FILE = path.join(__dirname, '../sf/sync-state.json');

class SyncStateManager {
  private state: SyncState;

  constructor() {
    this.load();
  }

  load(): void {
    if (fs.existsSync(STATE_FILE)) {
      this.state = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    } else {
      this.state = {
        lastSyncTime: new Date(0).toISOString(),
        lastSyncedRecordId: '',
        totalRecordsSynced: 0,
        objectStates: {},
        syncHistory: []
      };
    }
  }

  save(): void {
    fs.writeFileSync(STATE_FILE, JSON.stringify(this.state, null, 2), 'utf8');
  }

  getLastSyncTime(objectName: string): string {
    return this.state.objectStates[objectName]?.lastModifiedDate ||
           new Date(0).toISOString();
  }

  updateObjectState(objectName: string, lastModifiedDate: string, count: number): void {
    if (!this.state.objectStates[objectName]) {
      this.state.objectStates[objectName] = {
        lastModifiedDate: '',
        recordCount: 0,
        lastSyncedId: '',
        errors: 0
      };
    }

    this.state.objectStates[objectName].lastModifiedDate = lastModifiedDate;
    this.state.objectStates[objectName].recordCount += count;
    this.state.lastSyncTime = new Date().toISOString();
    this.save();
  }

  recordSyncHistory(stats: {
    startTime: string;
    endTime: string;
    recordsSynced: number;
    errors: number;
    status: 'success' | 'partial' | 'failed';
  }): void {
    this.state.syncHistory.push(stats);
    // Keep only last 100 sync runs
    if (this.state.syncHistory.length > 100) {
      this.state.syncHistory = this.state.syncHistory.slice(-100);
    }
    this.save();
  }
}
```

---

## 5. Sync Service Implementation

### 5.1 Core Sync Service

**File: `scripts/sf-sync-service.ts`**

```typescript
#!/usr/bin/env tsx
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';

interface SyncConfig {
  targetOrg: string;
  pollInterval: number;          // milliseconds
  batchSize: number;
  objects: Array<{
    name: string;
    fields: string[];
    enabled: boolean;
    priority: number;             // Higher priority syncs first
  }>;
  apiUrl: string;
}

class SalesforceSyncService {
  private config: SyncConfig;
  private stateManager: SyncStateManager;
  private isRunning: boolean = false;
  private mappings: any;

  constructor(configPath: string) {
    this.config = yaml.load(fs.readFileSync(configPath, 'utf8')) as SyncConfig;
    this.stateManager = new SyncStateManager();
    this.mappings = this.loadMappings();
  }

  async start(): Promise<void> {
    console.log('🚀 Starting Salesforce Sync Service...');
    console.log(`   Target Org: ${this.config.targetOrg}`);
    console.log(`   Poll Interval: ${this.config.pollInterval}ms`);
    console.log(`   Objects: ${this.config.objects.map(o => o.name).join(', ')}`);

    this.isRunning = true;

    // Initial full sync
    await this.fullSync();

    // Start polling loop
    this.startPolling();
  }

  async fullSync(): Promise<void> {
    console.log('\n📥 Starting full sync...');
    const startTime = new Date().toISOString();
    let totalSynced = 0;
    let totalErrors = 0;

    for (const obj of this.config.objects.filter(o => o.enabled)) {
      console.log(`\n🔄 Syncing ${obj.name}...`);

      try {
        const records = await this.queryObject(obj.name, obj.fields, null);
        console.log(`   Found ${records.length} records`);

        const { synced, errors } = await this.processRecords(obj.name, records);
        totalSynced += synced;
        totalErrors += errors;

        // Update watermark
        if (records.length > 0) {
          const lastModified = this.getLatestModifiedDate(records);
          this.stateManager.updateObjectState(obj.name, lastModified, synced);
        }
      } catch (error: any) {
        console.error(`   ❌ Error syncing ${obj.name}:`, error.message);
        totalErrors++;
      }
    }

    const endTime = new Date().toISOString();
    this.stateManager.recordSyncHistory({
      startTime,
      endTime,
      recordsSynced: totalSynced,
      errors: totalErrors,
      status: totalErrors === 0 ? 'success' : 'partial'
    });

    console.log(`\n✅ Full sync complete: ${totalSynced} records synced, ${totalErrors} errors`);
  }

  async deltaSync(): Promise<void> {
    let totalSynced = 0;
    let totalErrors = 0;

    for (const obj of this.config.objects.filter(o => o.enabled)) {
      const lastSync = this.stateManager.getLastSyncTime(obj.name);

      try {
        const records = await this.queryObject(obj.name, obj.fields, lastSync);

        if (records.length > 0) {
          console.log(`🔄 ${obj.name}: ${records.length} changes detected`);

          const { synced, errors } = await this.processRecords(obj.name, records);
          totalSynced += synced;
          totalErrors += errors;

          const lastModified = this.getLatestModifiedDate(records);
          this.stateManager.updateObjectState(obj.name, lastModified, synced);
        }
      } catch (error: any) {
        console.error(`❌ Error syncing ${obj.name}:`, error.message);
        totalErrors++;
      }
    }

    if (totalSynced > 0) {
      console.log(`✅ Delta sync: ${totalSynced} records synced, ${totalErrors} errors`);
    }
  }

  async queryObject(
    objectName: string,
    fields: string[],
    modifiedSince: string | null
  ): Promise<any[]> {
    const fieldList = fields.join(', ');
    let query = `SELECT ${fieldList} FROM ${objectName}`;

    if (modifiedSince) {
      query += ` WHERE LastModifiedDate > ${modifiedSince}`;
    }

    query += ` ORDER BY LastModifiedDate ASC`;

    return await this.executeSOQLWithPagination(query);
  }

  async executeSOQLWithPagination(query: string): Promise<any[]> {
    const allRecords: any[] = [];
    let offset = 0;
    const limit = this.config.batchSize;

    while (true) {
      const paginatedQuery = `${query} LIMIT ${limit} OFFSET ${offset}`;
      const records = executeSOQL({
        targetOrg: this.config.targetOrg,
        query: paginatedQuery
      });

      allRecords.push(...records);

      if (records.length < limit) {
        break;
      }

      offset += limit;
    }

    return allRecords;
  }

  async processRecords(
    objectName: string,
    records: any[]
  ): Promise<{ synced: number; errors: number }> {
    let synced = 0;
    let errors = 0;

    // Process in batches to avoid overwhelming API
    const batchSize = 100;
    for (let i = 0; i < records.length; i += batchSize) {
      const batch = records.slice(i, i + batchSize);
      const events = batch.map(record => this.transformToEvent(objectName, record));

      try {
        await this.postEvents(events);
        synced += batch.length;
      } catch (error: any) {
        console.error(`   ❌ Failed to post batch:`, error.message);
        errors += batch.length;
      }

      // Rate limiting: pause between batches
      await this.sleep(100);
    }

    return { synced, errors };
  }

  transformToEvent(objectName: string, sfRecord: any): any {
    const mapping = this.mappings[objectName];
    if (!mapping) {
      throw new Error(`No mapping found for ${objectName}`);
    }

    // Apply field mappings
    const fsRecord: any = {
      id: this.generateId(mapping.fs_entity),
      type: mapping.fs_entity,
      sf_id: sfRecord.Id,
      sf_synced_at: new Date().toISOString()
    };

    for (const [sfField, mapping] of Object.entries(mapping.fields || {})) {
      if (sfRecord[sfField] !== undefined && sfRecord[sfField] !== null) {
        fsRecord[mapping.target] = sfRecord[sfField];
      }
    }

    return {
      type: 'create',  // or 'update' based on existence
      entity_type: mapping.fs_entity,
      entity_id: fsRecord.id,
      data: fsRecord
    };
  }

  async postEvents(events: any[]): Promise<void> {
    for (const event of events) {
      const response = await fetch(`${this.config.apiUrl}/api/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event)
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }
    }
  }

  startPolling(): void {
    setInterval(async () => {
      if (this.isRunning) {
        await this.deltaSync();
      }
    }, this.config.pollInterval);
  }

  stop(): void {
    console.log('🛑 Stopping Salesforce Sync Service...');
    this.isRunning = false;
  }

  private getLatestModifiedDate(records: any[]): string {
    return records.reduce((latest, record) => {
      const modDate = new Date(record.LastModifiedDate);
      return modDate > new Date(latest) ? record.LastModifiedDate : latest;
    }, new Date(0).toISOString());
  }

  private loadMappings(): any {
    const mappingsPath = path.join(__dirname, '../sf/mappings.yaml');
    return yaml.load(fs.readFileSync(mappingsPath, 'utf8'));
  }

  private generateId(entityType: string): string {
    const prefix = entityType.toLowerCase().substring(0, 3);
    const ulid = /* ulid generation */;
    return `${prefix}_${ulid}`;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Main entry point
async function main() {
  const configPath = process.argv[2] || path.join(__dirname, '../sf/sync-config.yaml');
  const service = new SalesforceSyncService(configPath);

  // Handle graceful shutdown
  process.on('SIGINT', () => {
    service.stop();
    process.exit(0);
  });

  await service.start();
}

if (require.main === module) {
  main().catch(console.error);
}
```

### 5.2 Configuration File

**File: `sf/sync-config.yaml`**

```yaml
targetOrg: production
pollInterval: 60000  # 1 minute
batchSize: 2000
apiUrl: http://localhost:9600

objects:
  - name: Account
    enabled: true
    priority: 1
    fields:
      - Id
      - Name
      - Type
      - Industry
      - Website
      - Phone
      - BillingStreet
      - BillingCity
      - BillingState
      - BillingPostalCode
      - BillingCountry
      - OwnerId
      - CreatedDate
      - LastModifiedDate

  - name: Contact
    enabled: true
    priority: 2
    fields:
      - Id
      - FirstName
      - LastName
      - Name
      - Email
      - Phone
      - Title
      - AccountId
      - OwnerId
      - CreatedDate
      - LastModifiedDate

  - name: Opportunity
    enabled: true
    priority: 3
    fields:
      - Id
      - Name
      - StageName
      - Amount
      - CloseDate
      - Probability
      - AccountId
      - OwnerId
      - CreatedDate
      - LastModifiedDate

  - name: Lead
    enabled: true
    priority: 4
    fields:
      - Id
      - FirstName
      - LastName
      - Name
      - Email
      - Phone
      - Company
      - Status
      - LeadSource
      - OwnerId
      - CreatedDate
      - LastModifiedDate

  - name: Task
    enabled: true
    priority: 5
    fields:
      - Id
      - Subject
      - Status
      - Priority
      - ActivityDate
      - WhoId
      - WhatId
      - OwnerId
      - CreatedDate
      - LastModifiedDate

  - name: Event
    enabled: true
    priority: 6
    fields:
      - Id
      - Subject
      - StartDateTime
      - EndDateTime
      - WhoId
      - WhatId
      - OwnerId
      - CreatedDate
      - LastModifiedDate
```

---

## 6. Relationship Resolution

### 6.1 ID Mapping Cache

```typescript
class IdMappingCache {
  private sfIdToSlug: Map<string, { slug: string; type: string }> = new Map();
  private cacheFile: string;

  constructor(cacheFile: string) {
    this.cacheFile = cacheFile;
    this.load();
  }

  load(): void {
    if (fs.existsSync(this.cacheFile)) {
      const data = JSON.parse(fs.readFileSync(this.cacheFile, 'utf8'));
      this.sfIdToSlug = new Map(Object.entries(data));
    }
  }

  save(): void {
    const data = Object.fromEntries(this.sfIdToSlug);
    fs.writeFileSync(this.cacheFile, JSON.stringify(data, null, 2), 'utf8');
  }

  set(sfId: string, slug: string, type: string): void {
    this.sfIdToSlug.set(sfId, { slug, type });
  }

  get(sfId: string): { slug: string; type: string } | undefined {
    return this.sfIdToSlug.get(sfId);
  }

  resolve(sfId: string): string | null {
    const mapping = this.sfIdToSlug.get(sfId);
    return mapping ? `[[${mapping.type}:${mapping.slug}]]` : null;
  }
}

// Usage in sync service
class SalesforceSyncService {
  private idCache: IdMappingCache;

  constructor(configPath: string) {
    // ...
    this.idCache = new IdMappingCache('sf/id-mapping-cache.json');
  }

  transformToEvent(objectName: string, sfRecord: any): any {
    const fsRecord = {
      // ... base fields ...
    };

    // Resolve relationship fields
    if (sfRecord.OwnerId) {
      const ownerLink = this.idCache.resolve(sfRecord.OwnerId);
      if (ownerLink) {
        fsRecord.owner = ownerLink;
      }
      fsRecord.owner_sf_id = sfRecord.OwnerId;
    }

    if (sfRecord.AccountId) {
      const accountLink = this.idCache.resolve(sfRecord.AccountId);
      if (accountLink) {
        fsRecord.account = accountLink;
      }
      fsRecord.account_sf_id = sfRecord.AccountId;
    }

    // Cache this record's mapping
    const slug = this.generateSlug(fsRecord.name);
    this.idCache.set(sfRecord.Id, slug, objectName);
    this.idCache.save();

    return fsRecord;
  }
}
```

---

## 7. Scheduling & Deployment

### 7.1 Systemd Service (Linux)

**File: `/etc/systemd/system/sf-sync.service`**

```ini
[Unit]
Description=Salesforce Sync Service for FS-CRM
After=network.target

[Service]
Type=simple
User=sness
WorkingDirectory=/home/sness/github/sness23/sales
ExecStart=/usr/bin/tsx scripts/sf-sync-service.ts sf/sync-config.yaml
Restart=always
RestartSec=10
StandardOutput=append:/var/log/sf-sync.log
StandardError=append:/var/log/sf-sync-error.log

# Environment
Environment="NODE_ENV=production"
Environment="PATH=/usr/bin:/usr/local/bin"

[Install]
WantedBy=multi-user.target
```

**Installation:**
```bash
# Copy service file
sudo cp sf-sync.service /etc/systemd/system/

# Reload systemd
sudo systemctl daemon-reload

# Enable service (start on boot)
sudo systemctl enable sf-sync

# Start service
sudo systemctl start sf-sync

# Check status
sudo systemctl status sf-sync

# View logs
sudo journalctl -u sf-sync -f
```

### 7.2 Docker Container

**File: `Dockerfile.sf-sync`**

```dockerfile
FROM node:20-alpine

# Install Salesforce CLI
RUN npm install -g @salesforce/cli

# Create app directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY scripts/ ./scripts/
COPY sf/ ./sf/

# Authenticate to Salesforce (using auth URL)
# This would be passed as environment variable or volume mount
COPY .sfdx/ /root/.sfdx/

# Run sync service
CMD ["tsx", "scripts/sf-sync-service.ts", "sf/sync-config.yaml"]
```

**docker-compose.yml**

```yaml
version: '3.8'

services:
  sf-sync:
    build:
      context: .
      dockerfile: Dockerfile.sf-sync
    container_name: sf-sync-service
    restart: always
    environment:
      - NODE_ENV=production
      - API_URL=http://api:9500
    volumes:
      - ./sf:/app/sf
      - ./scripts:/app/scripts
      - sf-cache:/app/.cache
    networks:
      - crm-network
    depends_on:
      - api

  api:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: fscrm-api
    restart: always
    ports:
      - "9500:9500"
    volumes:
      - ./vault:/app/vault
    networks:
      - crm-network

networks:
  crm-network:
    driver: bridge

volumes:
  sf-cache:
```

**Run:**
```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f sf-sync

# Stop
docker-compose down
```

### 7.3 Cron Job (Simple Alternative)

```bash
# Edit crontab
crontab -e

# Add entry (run every 5 minutes)
*/5 * * * * cd /home/sness/github/sness23/sales && /usr/bin/tsx scripts/sf-sync-service.ts --once >> /var/log/sf-sync.log 2>&1
```

---

## 8. Monitoring & Alerting

### 8.1 Health Check Endpoint

```typescript
// Add to src/api.ts
app.get('/api/sync/health', (req, res) => {
  const stateFile = path.join(__dirname, '../sf/sync-state.json');

  if (!fs.existsSync(stateFile)) {
    return res.status(503).json({ status: 'unhealthy', reason: 'No sync state found' });
  }

  const state: SyncState = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
  const lastSync = new Date(state.lastSyncTime);
  const now = new Date();
  const minutesSinceLastSync = (now.getTime() - lastSync.getTime()) / 1000 / 60;

  if (minutesSinceLastSync > 10) {
    return res.status(503).json({
      status: 'unhealthy',
      reason: 'Sync stale',
      minutesSinceLastSync
    });
  }

  res.json({
    status: 'healthy',
    lastSyncTime: state.lastSyncTime,
    totalRecordsSynced: state.totalRecordsSynced,
    minutesSinceLastSync
  });
});

app.get('/api/sync/stats', (req, res) => {
  const stateFile = path.join(__dirname, '../sf/sync-state.json');
  const state: SyncState = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
  res.json(state);
});
```

### 8.2 Monitoring Script

```typescript
// scripts/monitor-sync.ts
async function checkSyncHealth(): Promise<void> {
  const response = await fetch('http://localhost:9600/api/sync/health');
  const health = await response.json();

  if (health.status !== 'healthy') {
    console.error('🚨 Sync service unhealthy:', health);
    await sendAlert(health);
  } else {
    console.log('✅ Sync service healthy');
  }
}

async function sendAlert(health: any): Promise<void> {
  // Send email, Slack message, PagerDuty, etc.
  await fetch('https://hooks.slack.com/services/YOUR/WEBHOOK/URL', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: `⚠️ SF Sync Alert: ${health.reason}`,
      attachments: [{
        color: 'danger',
        fields: [
          { title: 'Status', value: health.status, short: true },
          { title: 'Minutes Since Last Sync', value: health.minutesSinceLastSync, short: true }
        ]
      }]
    })
  });
}

// Run every 5 minutes
setInterval(checkSyncHealth, 5 * 60 * 1000);
```

---

## 9. Error Handling & Recovery

### 9.1 Retry Logic

```typescript
class RetryableError extends Error {
  constructor(message: string, public retryAfter: number = 5000) {
    super(message);
  }
}

async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delayMs: number = 1000
): Promise<T> {
  let lastError: Error;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;

      if (error instanceof RetryableError) {
        console.warn(`Attempt ${attempt}/${maxRetries} failed: ${error.message}`);
        await sleep(error.retryAfter);
      } else {
        // Non-retryable error
        throw error;
      }
    }
  }

  throw new Error(`Failed after ${maxRetries} attempts: ${lastError!.message}`);
}

// Usage
async function queryObjectWithRetry(objectName: string): Promise<any[]> {
  return await withRetry(async () => {
    try {
      return await this.queryObject(objectName, fields, lastSync);
    } catch (error: any) {
      if (error.message.includes('RATE_LIMIT_EXCEEDED')) {
        throw new RetryableError('Rate limit exceeded', 60000); // Wait 1 minute
      }
      throw error;
    }
  });
}
```

### 9.2 Dead Letter Queue

```typescript
interface FailedRecord {
  timestamp: string;
  objectName: string;
  sfRecord: any;
  error: string;
  retryCount: number;
}

class DeadLetterQueue {
  private queueFile: string;
  private queue: FailedRecord[] = [];

  constructor(queueFile: string) {
    this.queueFile = queueFile;
    this.load();
  }

  load(): void {
    if (fs.existsSync(this.queueFile)) {
      this.queue = JSON.parse(fs.readFileSync(this.queueFile, 'utf8'));
    }
  }

  save(): void {
    fs.writeFileSync(this.queueFile, JSON.stringify(this.queue, null, 2), 'utf8');
  }

  add(objectName: string, sfRecord: any, error: Error): void {
    this.queue.push({
      timestamp: new Date().toISOString(),
      objectName,
      sfRecord,
      error: error.message,
      retryCount: 0
    });
    this.save();
  }

  async retryAll(): Promise<void> {
    const toRetry = [...this.queue];
    this.queue = [];
    this.save();

    for (const record of toRetry) {
      try {
        await this.processRecord(record);
        console.log(`✅ Retry successful for ${record.objectName}:${record.sfRecord.Id}`);
      } catch (error: any) {
        console.error(`❌ Retry failed for ${record.objectName}:${record.sfRecord.Id}`);
        record.retryCount++;

        if (record.retryCount < 5) {
          this.queue.push(record);
        } else {
          console.error(`⚠️ Max retries exceeded, discarding record`);
        }
      }
    }

    this.save();
  }

  size(): number {
    return this.queue.length;
  }
}
```

---

## 10. Authentication Management

### 10.1 Persistent Authentication

The Salesforce CLI stores authentication in `~/.sfdx/`:

```bash
# Authenticate once (persists)
sf org login web --alias production --set-default

# Verify authentication
sf org display --target-org production

# List all authenticated orgs
sf org list

# Refresh expired token
sf org login refresh --target-org production
```

### 10.2 JWT-Based Auth (Headless)

For server environments without browser:

```bash
# Generate connected app
# 1. Setup → App Manager → New Connected App
# 2. Enable OAuth Settings
# 3. Enable "Use digital signatures" and upload certificate

# Generate certificate
openssl req -x509 -newkey rsa:2048 -keyout server.key -out server.crt -days 365 -nodes

# Authenticate using JWT
sf org login jwt \
  --client-id YOUR_CLIENT_ID \
  --jwt-key-file server.key \
  --username your@email.com \
  --alias production \
  --set-default
```

### 10.3 Token Refresh in Service

```typescript
class AuthManager {
  private lastRefresh: Date = new Date(0);
  private refreshInterval: number = 3600000; // 1 hour

  async ensureAuthenticated(targetOrg: string): Promise<void> {
    const now = new Date();
    const timeSinceRefresh = now.getTime() - this.lastRefresh.getTime();

    if (timeSinceRefresh > this.refreshInterval) {
      console.log('🔐 Refreshing Salesforce authentication...');
      execSync(`sf org login refresh --target-org ${targetOrg}`, {
        stdio: 'inherit'
      });
      this.lastRefresh = now;
    }
  }
}
```

---

## 11. Performance Optimization

### 11.1 Parallel Processing

```typescript
async function syncAllObjects(): Promise<void> {
  // Sync high-priority objects in parallel
  const highPriority = this.config.objects
    .filter(o => o.enabled && o.priority <= 3)
    .sort((a, b) => a.priority - b.priority);

  await Promise.all(
    highPriority.map(obj => this.syncObject(obj))
  );

  // Then sync lower priority objects
  const lowPriority = this.config.objects
    .filter(o => o.enabled && o.priority > 3);

  for (const obj of lowPriority) {
    await this.syncObject(obj);
  }
}
```

### 11.2 Bulk API for Large Datasets

```bash
# For very large queries (>50k records), use Bulk API
sf data query --target-org production \
  --query "SELECT Id, Name FROM Account" \
  --bulk \
  --wait 10 \
  --result-format json
```

```typescript
function executeBulkQuery(query: string): any[] {
  const cmd = `sf data query --target-org ${this.config.targetOrg} --query "${query}" --bulk --wait 10 --result-format json --json`;
  const output = execSync(cmd, { encoding: 'utf8', maxBuffer: 100 * 1024 * 1024 });
  const result = JSON.parse(output);
  return result.result.records;
}
```

---

## 12. Testing Strategy

### 12.1 Unit Tests

```typescript
describe('SalesforceSyncService', () => {
  it('should transform SF record to FS-CRM format', () => {
    const sfAccount = {
      Id: '0011a00000Xyz123',
      Name: 'Acme Corp',
      Industry: 'Technology',
      LastModifiedDate: '2024-10-13T10:00:00Z'
    };

    const event = service.transformToEvent('Account', sfAccount);

    expect(event.entity_type).toBe('Account');
    expect(event.data.sf_id).toBe('0011a00000Xyz123');
    expect(event.data.name).toBe('Acme Corp');
    expect(event.data.industry).toBe('Technology');
  });

  it('should handle pagination correctly', async () => {
    const records = await service.queryAllRecords('Account', 'SELECT Id FROM Account');
    expect(records.length).toBeGreaterThan(2000);
  });
});
```

### 12.2 Integration Tests

```bash
# Test sync service end-to-end
npm run test:sf-sync

# Test with SF sandbox
SF_TARGET_ORG=sandbox npm run sf:sync
```

---

## 13. Deployment Checklist

- [ ] Install Salesforce CLI: `npm install -g @salesforce/cli`
- [ ] Authenticate to SF org: `sf org login web --alias production`
- [ ] Create sync config: `sf/sync-config.yaml`
- [ ] Create field mappings: `sf/mappings.yaml`
- [ ] Test sync service: `npm run sf:sync -- --once`
- [ ] Set up systemd service or Docker container
- [ ] Configure monitoring and alerting
- [ ] Test error recovery (kill service mid-sync)
- [ ] Verify data integrity (compare record counts)
- [ ] Set up log rotation
- [ ] Document operational procedures

---

## 14. Operational Commands

```bash
# Manual sync (one-time)
npm run sf:sync -- --once

# Start sync service
npm run sf:sync

# Check sync health
curl http://localhost:9600/api/sync/health

# View sync stats
curl http://localhost:9600/api/sync/stats

# Retry failed records
npm run sf:retry-dlq

# Reset sync state (full re-sync)
rm sf/sync-state.json && npm run sf:sync -- --once

# View sync logs
tail -f /var/log/sf-sync.log
```

---

## Conclusion

This auto-sync implementation provides a robust, production-ready solution for continuously synchronizing Salesforce data into FS-CRM using the official Salesforce CLI. The system is:

- **Reliable**: Retry logic, dead letter queue, state management
- **Efficient**: Delta sync, pagination, batch processing
- **Scalable**: Parallel processing, bulk API support
- **Observable**: Health checks, monitoring, detailed logging
- **Maintainable**: Configuration-driven, modular architecture

**Next Steps:**
1. Implement Phase 1: Core sync service with Account object
2. Add monitoring and alerting
3. Test in production-like environment
4. Iterate based on performance metrics
