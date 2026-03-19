# Picklist Implementation Plan

## Overview

This document outlines the design and implementation plan for adding **picklist support** to the FS-CRM system. Picklists are dropdown fields with predefined values, a core concept in Salesforce CRM that we need to support for proper data validation, UI rendering, and Salesforce compatibility.

## What are Picklists?

A **picklist** is a field type that allows users to select from a predefined list of values. In Salesforce, picklists are used for fields like:

- **Account.Industry**: Technology, Finance, Healthcare, Manufacturing, etc.
- **Opportunity.Stage**: Prospecting, Qualification, Proposal, Negotiation, Closed Won, Closed Lost
- **Lead.Status**: New, Working, Qualified, Unqualified
- **Case.Priority**: Low, Medium, High, Critical
- **Contact.LeadSource**: Web, Phone Inquiry, Partner Referral, Purchased List

### Types of Picklists

1. **Standard Picklist**: Single selection from predefined values
2. **Multi-Select Picklist**: Multiple selections allowed (semicolon-separated)
3. **Dependent Picklist**: Values change based on another field (controlling field)
4. **Restricted Picklist**: Only predefined values allowed (no custom values)

## Current State

### What We Have

- **Markdown files** with YAML frontmatter as source of truth
- **JSON Schema validation** for entity types
- **Inline editing** in sf-app with text input fields
- **Type definitions** for entities (Account, Contact, Opportunity, etc.)

### What's Missing

- ❌ No picklist field definitions
- ❌ No UI dropdowns for restricted fields
- ❌ No validation for picklist values
- ❌ No metadata about available options
- ❌ No Salesforce picklist sync

## Design Goals

1. **Schema-Driven**: Picklist definitions live in JSON Schema
2. **Validation**: Enforce valid values at write time (git hooks, API)
3. **UI Rendering**: Automatically render dropdowns in sf-app
4. **Salesforce Compatibility**: Support SF picklist metadata format
5. **Extensibility**: Easy to add new picklist fields
6. **Backward Compatible**: Existing free-text fields remain unchanged

## Architecture

### 1. Schema Definition Format

Extend JSON Schema with picklist metadata using custom keywords:

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "industry": {
      "type": "string",
      "x-picklist": {
        "type": "standard",
        "restricted": true,
        "values": [
          { "value": "Technology", "label": "Technology", "default": false },
          { "value": "Finance", "label": "Financial Services", "default": false },
          { "value": "Healthcare", "label": "Healthcare", "default": false },
          { "value": "Manufacturing", "label": "Manufacturing", "default": false },
          { "value": "Retail", "label": "Retail", "default": false },
          { "value": "Other", "label": "Other", "default": true }
        ]
      },
      "enum": ["Technology", "Finance", "Healthcare", "Manufacturing", "Retail", "Other"]
    },
    "lifecycle_stage": {
      "type": "string",
      "x-picklist": {
        "type": "standard",
        "restricted": false,
        "values": [
          { "value": "Lead", "label": "Lead" },
          { "value": "MQL", "label": "Marketing Qualified Lead" },
          { "value": "SQL", "label": "Sales Qualified Lead" },
          { "value": "Opportunity", "label": "Opportunity" },
          { "value": "Customer", "label": "Customer" },
          { "value": "Churned", "label": "Churned" }
        ]
      }
    }
  }
}
```

#### Schema Keywords

- **`x-picklist`**: Custom keyword marking field as picklist
  - **`type`**: `"standard"` | `"multi-select"` | `"dependent"`
  - **`restricted`**: Boolean - if true, only enum values allowed
  - **`values`**: Array of `{ value, label, default?, active? }` objects
  - **`controllingField`**: (for dependent picklists) Field that controls values
  - **`dependentValues`**: (for dependent picklists) Map of controlling value → available values

- **`enum`**: JSON Schema standard keyword for validation (when restricted=true)

### 2. Picklist Metadata File

Store all picklist definitions in a central metadata file for easy UI consumption:

**`vault/_schemas/picklists.json`**:

```json
{
  "Account": {
    "industry": {
      "type": "standard",
      "restricted": true,
      "label": "Industry",
      "values": [
        { "value": "Technology", "label": "Technology" },
        { "value": "Finance", "label": "Financial Services" },
        { "value": "Healthcare", "label": "Healthcare" },
        { "value": "Manufacturing", "label": "Manufacturing" },
        { "value": "Retail", "label": "Retail" },
        { "value": "Other", "label": "Other", "default": true }
      ]
    },
    "account_type": {
      "type": "standard",
      "restricted": true,
      "label": "Account Type",
      "values": [
        { "value": "Customer", "label": "Customer" },
        { "value": "Prospect", "label": "Prospect" },
        { "value": "Partner", "label": "Partner" },
        { "value": "Competitor", "label": "Competitor" },
        { "value": "Other", "label": "Other" }
      ]
    }
  },
  "Opportunity": {
    "stage": {
      "type": "standard",
      "restricted": true,
      "label": "Stage",
      "values": [
        { "value": "Prospecting", "label": "Prospecting", "probability": 10 },
        { "value": "Qualification", "label": "Qualification", "probability": 20 },
        { "value": "Needs Analysis", "label": "Needs Analysis", "probability": 30 },
        { "value": "Proposal", "label": "Proposal/Price Quote", "probability": 50 },
        { "value": "Negotiation", "label": "Negotiation/Review", "probability": 70 },
        { "value": "Closed Won", "label": "Closed Won", "probability": 100 },
        { "value": "Closed Lost", "label": "Closed Lost", "probability": 0 }
      ]
    },
    "type": {
      "type": "standard",
      "restricted": false,
      "label": "Opportunity Type",
      "values": [
        { "value": "New Business", "label": "New Business" },
        { "value": "Existing Business", "label": "Existing Customer - Upgrade" },
        { "value": "Existing Business - Replacement", "label": "Existing Customer - Replacement" },
        { "value": "Existing Business - Downgrade", "label": "Existing Customer - Downgrade" }
      ]
    },
    "lead_source": {
      "type": "standard",
      "restricted": false,
      "label": "Lead Source",
      "values": [
        { "value": "Web", "label": "Web" },
        { "value": "Phone Inquiry", "label": "Phone Inquiry" },
        { "value": "Partner Referral", "label": "Partner Referral" },
        { "value": "Purchased List", "label": "Purchased List" },
        { "value": "Other", "label": "Other" }
      ]
    }
  },
  "Contact": {
    "lead_source": {
      "type": "standard",
      "restricted": false,
      "label": "Lead Source",
      "values": [
        { "value": "Web", "label": "Web" },
        { "value": "Phone Inquiry", "label": "Phone Inquiry" },
        { "value": "Partner Referral", "label": "Partner Referral" },
        { "value": "Purchased List", "label": "Purchased List" },
        { "value": "Other", "label": "Other" }
      ]
    }
  },
  "Lead": {
    "status": {
      "type": "standard",
      "restricted": true,
      "label": "Status",
      "values": [
        { "value": "New", "label": "New - Not Contacted" },
        { "value": "Working", "label": "Working - Contacted" },
        { "value": "Nurturing", "label": "Nurturing" },
        { "value": "Qualified", "label": "Qualified" },
        { "value": "Unqualified", "label": "Unqualified" }
      ]
    },
    "rating": {
      "type": "standard",
      "restricted": false,
      "label": "Rating",
      "values": [
        { "value": "Hot", "label": "Hot" },
        { "value": "Warm", "label": "Warm" },
        { "value": "Cold", "label": "Cold" }
      ]
    }
  },
  "Case": {
    "status": {
      "type": "standard",
      "restricted": true,
      "label": "Status",
      "values": [
        { "value": "New", "label": "New" },
        { "value": "Working", "label": "Working" },
        { "value": "Escalated", "label": "Escalated" },
        { "value": "Closed", "label": "Closed" }
      ]
    },
    "priority": {
      "type": "standard",
      "restricted": true,
      "label": "Priority",
      "values": [
        { "value": "Low", "label": "Low" },
        { "value": "Medium", "label": "Medium" },
        { "value": "High", "label": "High" },
        { "value": "Critical", "label": "Critical" }
      ]
    },
    "origin": {
      "type": "standard",
      "restricted": false,
      "label": "Case Origin",
      "values": [
        { "value": "Email", "label": "Email" },
        { "value": "Phone", "label": "Phone" },
        { "value": "Web", "label": "Web" },
        { "value": "Chat", "label": "Chat" }
      ]
    }
  }
}
```

### 3. API Changes

#### GET /api/picklists

Return all picklist definitions for UI rendering:

```typescript
// GET /api/picklists
{
  "Account": {
    "industry": {
      "type": "standard",
      "restricted": true,
      "label": "Industry",
      "values": [...]
    },
    ...
  },
  ...
}

// GET /api/picklists/Account
{
  "industry": { ... },
  "account_type": { ... }
}

// GET /api/picklists/Account/industry
{
  "type": "standard",
  "restricted": true,
  "label": "Industry",
  "values": [...]
}
```

#### Field Update Validation

When updating a field via `PUT /api/{entity}/{id}`, validate against picklist:

```typescript
// api/routes/update.ts
async function validateFieldUpdate(entityType: string, field: string, value: any) {
  const picklists = loadPicklists();
  const fieldPicklist = picklists[entityType]?.[field];

  if (!fieldPicklist) {
    return; // Not a picklist field, allow any value
  }

  if (fieldPicklist.restricted) {
    const validValues = fieldPicklist.values.map(v => v.value);
    if (!validValues.includes(value)) {
      throw new Error(
        `Invalid value "${value}" for field "${field}". ` +
        `Must be one of: ${validValues.join(', ')}`
      );
    }
  }
}
```

### 4. UI Components (sf-app)

#### Picklist Field Renderer

Create a new component for rendering picklist fields:

**`sf-app/src/components/PicklistField.tsx`**:

```tsx
import { useState } from 'react';
import './PicklistField.css';

interface PicklistValue {
  value: string;
  label: string;
  default?: boolean;
}

interface PicklistFieldProps {
  value: string;
  values: PicklistValue[];
  restricted: boolean;
  onSave: (value: string) => Promise<void>;
  editable?: boolean;
}

export default function PicklistField({
  value,
  values,
  restricted,
  onSave,
  editable = true
}: PicklistFieldProps) {
  const [editing, setEditing] = useState(false);
  const [selectedValue, setSelectedValue] = useState(value);
  const [customValue, setCustomValue] = useState('');

  const handleSave = async () => {
    const finalValue = selectedValue === '__custom__' ? customValue : selectedValue;
    await onSave(finalValue);
    setEditing(false);
  };

  const handleCancel = () => {
    setSelectedValue(value);
    setCustomValue('');
    setEditing(false);
  };

  if (!editing) {
    return (
      <div className="picklist-field">
        <span
          className="picklist-value"
          onClick={() => editable && setEditing(true)}
        >
          {value || '—'}
        </span>
      </div>
    );
  }

  return (
    <div className="picklist-field editing">
      <select
        value={selectedValue}
        onChange={(e) => setSelectedValue(e.target.value)}
        className="picklist-select"
      >
        <option value="">-- None --</option>
        {values.map(v => (
          <option key={v.value} value={v.value}>
            {v.label}
          </option>
        ))}
        {!restricted && (
          <option value="__custom__">-- Custom Value --</option>
        )}
      </select>

      {!restricted && selectedValue === '__custom__' && (
        <input
          type="text"
          value={customValue}
          onChange={(e) => setCustomValue(e.target.value)}
          placeholder="Enter custom value..."
          className="picklist-custom-input"
        />
      )}

      <div className="picklist-actions">
        <button onClick={handleSave} className="save-btn">Save</button>
        <button onClick={handleCancel} className="cancel-btn">Cancel</button>
      </div>
    </div>
  );
}
```

#### Integration with EditableField

Update `EditableField.tsx` to detect picklist fields and render appropriately:

```tsx
// sf-app/src/components/EditableField.tsx
import { usePicklists } from '../hooks/usePicklists';
import PicklistField from './PicklistField';

export default function EditableField({
  entityType,
  entityId,
  field,
  value,
  onSave
}: EditableFieldProps) {
  const { picklists } = usePicklists();
  const fieldPicklist = picklists?.[entityType]?.[field];

  if (fieldPicklist) {
    return (
      <PicklistField
        value={value}
        values={fieldPicklist.values}
        restricted={fieldPicklist.restricted}
        onSave={onSave}
      />
    );
  }

  // Fall back to text input for non-picklist fields
  return <TextInputField value={value} onSave={onSave} />;
}
```

#### Picklist Hook

**`sf-app/src/hooks/usePicklists.ts`**:

```typescript
import { useState, useEffect } from 'react';

interface PicklistDefinition {
  type: 'standard' | 'multi-select' | 'dependent';
  restricted: boolean;
  label: string;
  values: Array<{
    value: string;
    label: string;
    default?: boolean;
  }>;
}

interface PicklistsMap {
  [entityType: string]: {
    [field: string]: PicklistDefinition;
  };
}

export function usePicklists() {
  const [picklists, setPicklists] = useState<PicklistsMap | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('http://localhost:9600/api/picklists')
      .then(res => res.json())
      .then(data => {
        setPicklists(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  return { picklists, loading, error };
}
```

### 5. Validation Layer

#### Git Hook Validation

Update `vault/_hooks/validate_frontmatter.mjs` to validate picklist values:

```javascript
// vault/_hooks/validate_frontmatter.mjs
import picklists from '../_schemas/picklists.json' assert { type: 'json' };

function validatePicklistField(entityType, field, value) {
  const fieldDef = picklists[entityType]?.[field];

  if (!fieldDef) {
    return; // Not a picklist field
  }

  if (fieldDef.restricted) {
    const validValues = fieldDef.values.map(v => v.value);
    if (!validValues.includes(value)) {
      throw new Error(
        `Invalid picklist value for ${entityType}.${field}: "${value}". ` +
        `Must be one of: ${validValues.join(', ')}`
      );
    }
  }
}

// In validation loop:
for (const [field, value] of Object.entries(frontmatter)) {
  validatePicklistField(entityType, field, value);
}
```

### 6. Salesforce Integration

#### Picklist Metadata Fetch

Fetch picklist definitions from Salesforce and store in `picklists.json`:

```bash
# CLI command to sync picklists
node dist/index.js sync-picklists --entity Account --entity Opportunity
```

**Implementation**:

```typescript
// src/commands/sync-picklists.ts
import { Connection } from '@salesforce/core';
import fs from 'fs';
import path from 'path';

async function syncPicklists(entityTypes: string[]) {
  const conn = await Connection.create({ /* auth */ });
  const picklists: any = {};

  for (const entityType of entityTypes) {
    const metadata = await conn.metadata.read('CustomObject', entityType);
    picklists[entityType] = {};

    for (const field of metadata.fields) {
      if (field.type === 'Picklist' || field.type === 'MultiselectPicklist') {
        picklists[entityType][field.fullName] = {
          type: field.type === 'MultiselectPicklist' ? 'multi-select' : 'standard',
          restricted: field.restricted,
          label: field.label,
          values: field.valueSet.valueSetDefinition.value.map((v: any) => ({
            value: v.fullName,
            label: v.label,
            default: v.default || false,
            active: !v.isActive ? false : true
          }))
        };
      }
    }
  }

  const outputPath = path.join(process.cwd(), 'vault', '_schemas', 'picklists.json');
  fs.writeFileSync(outputPath, JSON.stringify(picklists, null, 2));
  console.log(`✓ Synced picklists to ${outputPath}`);
}
```

#### Reverse Sync (FS-CRM → Salesforce)

When syncing records back to Salesforce, validate picklist values:

```typescript
// Before updating SF
const picklistDef = picklists.Account.industry;
if (picklistDef.restricted && !picklistDef.values.some(v => v.value === record.industry)) {
  throw new Error(`Cannot sync invalid picklist value: ${record.industry}`);
}
```

## Implementation Phases

### Phase 1: Schema & Metadata (Week 1)

- [ ] Create `vault/_schemas/picklists.json` with initial definitions
- [ ] Update entity schemas with `x-picklist` and `enum` keywords
- [ ] Add picklist validation to `validate_frontmatter.mjs` git hook
- [ ] Test validation with valid/invalid picklist values

**Deliverables**:
- ✅ Picklists defined for Account, Opportunity, Contact, Lead, Case
- ✅ Git hook rejects invalid picklist values
- ✅ Documentation in schema files

### Phase 2: API Layer (Week 2)

- [ ] Implement `GET /api/picklists` endpoint
- [ ] Implement `GET /api/picklists/:entity` endpoint
- [ ] Implement `GET /api/picklists/:entity/:field` endpoint
- [ ] Add picklist validation to field update endpoints
- [ ] Return validation errors with available values

**Deliverables**:
- ✅ API serves picklist metadata
- ✅ Field updates validate against picklists
- ✅ Clear error messages for invalid values

### Phase 3: UI Components - sf-app (Week 3)

- [ ] Create `PicklistField.tsx` component
- [ ] Create `usePicklists` hook
- [ ] Update `EditableField.tsx` to detect picklist fields
- [ ] Add CSS styles for dropdown rendering
- [ ] Handle restricted vs. non-restricted picklists
- [ ] Add "Custom Value" option for non-restricted fields

**Deliverables**:
- ✅ Dropdown fields render for picklist fields in detail view
- ✅ Free-text input still available for non-restricted picklists
- ✅ Validation errors shown in UI

### Phase 4: Extended UI Support (Week 4)

- [ ] Add picklist support to slack-app message commands
- [ ] Add picklist support to quip-app document metadata
- [ ] Create picklist filter dropdowns in list views
- [ ] Add bulk update with picklist validation
- [ ] Implement dependent picklists (if needed)

**Deliverables**:
- ✅ All apps support picklist editing
- ✅ Filters work with picklist fields
- ✅ Bulk operations validate picklists

### Phase 5: Salesforce Integration (Week 5)

- [ ] Implement `sync-picklists` CLI command
- [ ] Fetch picklist metadata from Salesforce
- [ ] Map SF picklist format to FS-CRM format
- [ ] Auto-generate `picklists.json` from SF metadata
- [ ] Add picklist validation to SF sync operations

**Deliverables**:
- ✅ One-command picklist sync from Salesforce
- ✅ Automatic updates when SF picklists change
- ✅ Bidirectional sync validates picklist values

## Testing Strategy

### Unit Tests

```typescript
// Test picklist validation
describe('Picklist Validation', () => {
  it('should accept valid picklist value', () => {
    expect(() => validatePicklist('Account', 'industry', 'Technology')).not.toThrow();
  });

  it('should reject invalid restricted picklist value', () => {
    expect(() => validatePicklist('Account', 'industry', 'InvalidValue'))
      .toThrow('Invalid picklist value');
  });

  it('should allow custom value for non-restricted picklist', () => {
    expect(() => validatePicklist('Account', 'lifecycle_stage', 'CustomStage'))
      .not.toThrow();
  });
});
```

### Integration Tests

```typescript
// Test picklist UI rendering
test('should render dropdown for picklist field', async () => {
  await page.goto('http://localhost:9001');
  await page.click('text=Acme Corp');

  const industryField = page.locator('[data-field="industry"]');
  await industryField.click();

  // Should show dropdown, not text input
  const select = page.locator('select');
  await expect(select).toBeVisible();

  // Should have correct options
  const options = await select.locator('option').allTextContents();
  expect(options).toContain('Technology');
  expect(options).toContain('Finance');
});
```

### End-to-End Tests

```bash
# Test complete flow
1. Create account with valid industry
2. Try to create account with invalid industry → should fail
3. Edit account industry via UI dropdown
4. Verify markdown file updated
5. Sync to Salesforce → should succeed
6. Try to sync invalid value → should fail with clear error
```

## Migration Strategy

### For Existing Records

1. **Identify fields that should be picklists**:
   ```bash
   # Find all unique values for a field
   cat vault/accounts/*.md | grep "^industry:" | sort | uniq
   ```

2. **Create picklist definitions** based on actual data

3. **Add validation gradually**:
   - Start with non-restricted picklists (allow custom values)
   - Monitor for outliers
   - Once stabilized, make restricted (enum validation)

4. **Data cleanup script**:
   ```typescript
   // Clean up non-standard values
   async function normalizePicklistValues() {
     const accounts = loadAllAccounts();
     const industryMap = {
       'Tech': 'Technology',
       'Software': 'Technology',
       'Finance': 'Financial Services',
       // ...
     };

     for (const account of accounts) {
       if (industryMap[account.industry]) {
         account.industry = industryMap[account.industry];
         saveAccount(account);
       }
     }
   }
   ```

### Rollout Plan

1. **Week 1-2**: Schema + Validation (non-blocking warnings)
2. **Week 3-4**: UI components (opt-in for new records)
3. **Week 5**: Data cleanup + make validation enforcing
4. **Week 6**: SF sync integration
5. **Week 7**: Monitor + fix edge cases
6. **Week 8**: Full rollout

## Edge Cases & Considerations

### Multi-Select Picklists

```json
{
  "product_interests": {
    "type": "multi-select",
    "restricted": true,
    "values": [
      { "value": "CRM", "label": "CRM Platform" },
      { "value": "Analytics", "label": "Analytics Suite" },
      { "value": "Marketing", "label": "Marketing Automation" }
    ]
  }
}
```

Stored as semicolon-separated: `"CRM;Analytics;Marketing"`

UI renders as multi-select dropdown or checkbox group.

### Dependent Picklists

```json
{
  "country": {
    "type": "standard",
    "restricted": true,
    "values": [
      { "value": "US", "label": "United States" },
      { "value": "CA", "label": "Canada" }
    ]
  },
  "state": {
    "type": "dependent",
    "restricted": true,
    "controllingField": "country",
    "dependentValues": {
      "US": [
        { "value": "CA", "label": "California" },
        { "value": "NY", "label": "New York" },
        { "value": "TX", "label": "Texas" }
      ],
      "CA": [
        { "value": "ON", "label": "Ontario" },
        { "value": "QC", "label": "Quebec" },
        { "value": "BC", "label": "British Columbia" }
      ]
    }
  }
}
```

UI automatically filters state options based on selected country.

### Default Values

When creating new records, use default picklist value if specified:

```typescript
function getDefaultValue(entityType: string, field: string): string | undefined {
  const picklist = picklists[entityType]?.[field];
  const defaultOption = picklist?.values.find(v => v.default);
  return defaultOption?.value;
}

// In record creation
const newAccount = {
  id: generateId(),
  type: 'Account',
  name: accountName,
  industry: getDefaultValue('Account', 'industry') || '', // Falls back to default
  // ...
};
```

### Inactive Values

Salesforce picklists can have inactive values (still valid for existing records, not shown for new records):

```json
{
  "values": [
    { "value": "Legacy Product", "label": "Legacy Product", "active": false }
  ]
}
```

UI behavior:
- Show inactive values when editing existing records that have them
- Hide inactive values when creating new records or picking new values

## Documentation

### User Documentation

**docs/USER-GUIDE-picklists.md**:
- What are picklists?
- How to use dropdown fields in UI
- Understanding restricted vs. non-restricted
- Adding custom values (when allowed)

### Developer Documentation

**docs/DEV-GUIDE-picklists.md**:
- Schema format and validation
- Adding new picklist fields
- API endpoints and responses
- UI component integration
- Salesforce sync process

### API Documentation

Update **docs/API-QUICKSTART.md** with:

```markdown
## Picklist Endpoints

### GET /api/picklists
Returns all picklist definitions

### GET /api/picklists/:entity
Returns picklists for specific entity type

### GET /api/picklists/:entity/:field
Returns definition for specific picklist field

### Field Update Validation
PUT/POST requests validate picklist values:
- Restricted picklists: Only enum values accepted
- Non-restricted picklists: Any value accepted
- Error response includes valid values
```

## Success Metrics

- [ ] All standard Salesforce picklist fields defined
- [ ] 100% of picklist field updates validated before commit
- [ ] UI renders dropdowns for 100% of picklist fields
- [ ] Zero invalid picklist values in production data
- [ ] Successful bidirectional SF sync with picklist validation
- [ ] <100ms average API response time for picklist metadata

## Future Enhancements

1. **Global Picklists**: Shared picklist definitions across entities
2. **Picklist Analytics**: Track most/least used values
3. **Dynamic Picklists**: Values loaded from external API
4. **AI Suggestions**: ML-based picklist value recommendations
5. **Picklist History**: Track when values were added/removed/changed
6. **Bulk Picklist Updates**: Change many records at once
7. **Custom Picklist UI**: Drag-and-drop value ordering, colors, icons

## Related Documents

- [API Quick Start](./API-QUICKSTART.md)
- [Schema Validation](./DESIGN-schema-validation.md)
- [SF-App Inline Editing](./PLAN-sf-app-edit.md)
- [Salesforce Integration](./DESIGN-salesforce-sync.md)

---

**Last Updated**: 2025-10-16
**Status**: Planning Phase
**Owner**: Engineering Team
**Review Date**: TBD
