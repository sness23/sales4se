# Plan: Inline Editing for SF-App Detail View

## Overview

Add inline editing capability to the sf-app detail view, allowing users to edit record fields directly in the detail panel. Changes are saved when the user presses Enter, and are persisted to:
1. Global event log (`vault/_logs/events-YYYY-MM-DD.md`)
2. Markdown file on disk (`vault/{entity_type}/{slug}.md`)
3. Salesforce API database (if applicable)

## Current Architecture

### SF-App Structure
- **Location**: `sf-app/src/App.tsx`
- **Detail View**: Right panel that shows selected record details
- **Current State**: Read-only display of record fields
- **Data Flow**: Fetches from API at `http://localhost:9600/api/documents/by-entity/{type}/{id}`

### Storage Layers
1. **Markdown Files** (SSOT): `vault/{entity_type}/{slug}.md`
   - YAML frontmatter with metadata
   - Markdown body content

2. **Global Event Log**: `vault/_logs/events-YYYY-MM-DD.md`
   - Chronological log of all changes
   - Format: timestamp + entity info + change description

3. **Salesforce Database** (external, if synced)
   - Mirror of CRM data
   - Updated via Salesforce API

### Existing API Endpoints
- `GET /api/documents/by-entity/:entity_type/:entity_id` - Fetch record
- `PUT /api/files/*` - Update file content (exists in src/api.ts)
- `POST /api/log-event` - Log to global event stream (exists in src/api.ts)

## Requirements

### Functional Requirements
1. **Inline Editing**
   - User clicks on a field value to edit
   - Field becomes editable (contenteditable or input field)
   - Press Enter to save
   - Press Escape to cancel

2. **Field Types**
   - Text fields (name, description, etc.)
   - Email fields (with validation)
   - Date fields (with date picker)
   - Dropdown fields (status, stage, etc.)
   - Numeric fields (amount, revenue, etc.)
   - Lookup fields (references to other records)

3. **Save Behavior**
   - Immediate save on Enter key
   - Show "Saving..." indicator
   - Show success/error message
   - Update UI optimistically
   - Roll back on error

4. **Data Persistence**
   - Update markdown file frontmatter
   - Log change to global event log
   - Broadcast change via WebSocket (for live updates)

### Non-Functional Requirements
1. **Performance**: Save within 500ms
2. **Validation**: Client-side validation before save
3. **Error Handling**: Clear error messages, rollback on failure
4. **Accessibility**: Keyboard navigation, screen reader support
5. **UX**: Visual feedback, loading states, smooth transitions

## Design

### UI/UX Design

#### Edit Mode States
```
[View Mode]
┌─────────────────────────────┐
│ Name: Acme Corporation      │  ← Click to edit
└─────────────────────────────┘
        ↓ (click)
[Edit Mode]
┌─────────────────────────────┐
│ Name: [Acme Corporation  ]  │  ← Input field with focus
│       ───────────────────   │     (blue border)
│       ✓ Enter to save       │
│       ⨯ Esc to cancel       │
└─────────────────────────────┘
        ↓ (press Enter)
[Saving Mode]
┌─────────────────────────────┐
│ Name: Acme Corporation      │
│       Saving... ⏳          │
└─────────────────────────────┘
        ↓ (save complete)
[View Mode with Success]
┌─────────────────────────────┐
│ Name: Acme Corporation      │
│       Saved! ✓             │  ← Fade out after 2s
└─────────────────────────────┘
```

#### Field Types Implementation

**Text Field**
```jsx
<div className="field">
  <label>Name</label>
  {isEditing ? (
    <input
      type="text"
      value={editValue}
      onChange={(e) => setEditValue(e.target.value)}
      onKeyDown={handleKeyDown}
      onBlur={handleCancel}
      autoFocus
    />
  ) : (
    <span onClick={() => startEdit(field)}>
      {record[field]}
    </span>
  )}
</div>
```

**Date Field**
```jsx
<input
  type="date"
  value={editValue}
  onChange={(e) => setEditValue(e.target.value)}
  onKeyDown={handleKeyDown}
/>
```

**Dropdown Field**
```jsx
<select
  value={editValue}
  onChange={(e) => setEditValue(e.target.value)}
  onKeyDown={handleKeyDown}
>
  {options.map(opt => (
    <option key={opt.value} value={opt.value}>
      {opt.label}
    </option>
  ))}
</select>
```

### Data Flow

```
┌──────────────┐
│  User Action │
│ (Click field)│
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ Enter Edit   │
│    Mode      │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ User Types   │
│   Value      │
└──────┬───────┘
       │
       ▼ (press Enter)
┌──────────────┐
│  Validate    │
│    Input     │
└──────┬───────┘
       │
       ├─ Invalid → Show error, stay in edit mode
       │
       ▼ Valid
┌──────────────┐
│ Optimistic   │
│   Update UI  │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│   API Call   │
│ PUT /api/... │
└──────┬───────┘
       │
       ├─────────────┬──────────────┬────────────────┐
       │             │              │                │
       ▼             ▼              ▼                ▼
┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐
│ Update   │  │ Update   │  │   Log    │  │  Broadcast   │
│Markdown  │  │ Database │  │  Event   │  │  WebSocket   │
│  File    │  │  (if SF) │  │  Log     │  │   Change     │
└──────────┘  └──────────┘  └──────────┘  └──────────────┘
       │
       ├─ Success → Show success message
       │
       ▼ Error
┌──────────────┐
│  Rollback    │
│  Show Error  │
└──────────────┘
```

### API Design

#### Update Record Field Endpoint

**Endpoint**: `PATCH /api/entities/:entity_type/:entity_id`

**Request Body**:
```json
{
  "field": "name",
  "value": "Acme Corporation Updated",
  "author": "user@example.com",
  "timestamp": "2025-10-15T22:10:00Z"
}
```

**Response**:
```json
{
  "success": true,
  "record": {
    "id": "acc_01234567890",
    "type": "Account",
    "name": "Acme Corporation Updated",
    // ... full updated record
  },
  "event_logged": true,
  "sf_updated": false  // or true if Salesforce sync is enabled
}
```

**Error Response**:
```json
{
  "success": false,
  "error": "Validation failed",
  "field": "email",
  "message": "Invalid email format"
}
```

#### Implementation in src/api.ts

```typescript
// PATCH /api/entities/:entity_type/:entity_id
app.patch('/api/entities/:entity_type/:entity_id', async (req, res) => {
  const { entity_type, entity_id } = req.params;
  const { field, value, author, timestamp } = req.body;

  try {
    // 1. Find the markdown file
    const entityDir = KIND_DIR[entity_type]; // e.g., "accounts"
    const files = fs.readdirSync(path.join(VAULT, entityDir));
    const file = files.find(f => {
      const content = fs.readFileSync(path.join(VAULT, entityDir, f), 'utf8');
      const { data } = matter(content);
      return data.id === entity_id;
    });

    if (!file) {
      return res.status(404).json({ error: 'Record not found' });
    }

    const filePath = path.join(VAULT, entityDir, file);

    // 2. Parse current content
    const content = fs.readFileSync(filePath, 'utf8');
    const { data: frontmatter, content: body } = matter(content);

    // 3. Validate the change
    const validation = validateFieldUpdate(entity_type, field, value);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        field,
        message: validation.message
      });
    }

    // 4. Update the frontmatter
    const oldValue = frontmatter[field];
    frontmatter[field] = value;

    // 5. Write updated markdown file
    const updatedContent = matter.stringify(body, frontmatter);
    fs.writeFileSync(filePath, updatedContent, 'utf8');

    // 6. Log to global event log
    const eventLog = {
      timestamp: timestamp || new Date().toISOString(),
      entity_type,
      entity_id,
      entity_name: frontmatter.name || frontmatter.title,
      action: 'field_updated',
      field,
      old_value: oldValue,
      new_value: value,
      author: author || 'unknown'
    };

    logToGlobalEventLog(eventLog);

    // 7. Broadcast change via WebSocket
    broadcast({
      type: 'entity_updated',
      entity_type,
      entity_id,
      field,
      value,
      timestamp
    });

    // 8. Update Salesforce (if enabled)
    let sfUpdated = false;
    if (SF_SYNC_ENABLED) {
      sfUpdated = await updateSalesforceRecord(entity_type, entity_id, { [field]: value });
    }

    // 9. Return success
    res.json({
      success: true,
      record: { ...frontmatter, body },
      event_logged: true,
      sf_updated: sfUpdated
    });

  } catch (error) {
    console.error('Error updating entity:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Helper function to log to global event log
function logToGlobalEventLog(event: any) {
  const date = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  const logPath = path.join(VAULT, '_logs', `events-${date}.md`);

  const logEntry = `
## [${event.timestamp}] ${event.action} - ${event.entity_type}

**Entity**: [${event.entity_name}](../${KIND_DIR[event.entity_type]}/${event.entity_id}.md)
**Field**: ${event.field}
**Old Value**: ${event.old_value}
**New Value**: ${event.new_value}
**Author**: ${event.author}

`;

  fs.appendFileSync(logPath, logEntry, 'utf8');
}

// Helper function to validate field updates
function validateFieldUpdate(entity_type: string, field: string, value: any): { valid: boolean; message?: string } {
  // Email validation
  if (field === 'email' || field === 'Email') {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      return { valid: false, message: 'Invalid email format' };
    }
  }

  // Date validation
  if (field.toLowerCase().includes('date')) {
    if (isNaN(Date.parse(value))) {
      return { valid: false, message: 'Invalid date format' };
    }
  }

  // Amount validation (for Opportunity amounts, etc.)
  if (field === 'amount' || field === 'Amount') {
    if (isNaN(parseFloat(value))) {
      return { valid: false, message: 'Amount must be a number' };
    }
  }

  // Required field validation
  if (field === 'name' || field === 'Name') {
    if (!value || value.trim() === '') {
      return { valid: false, message: 'Name is required' };
    }
  }

  return { valid: true };
}
```

### Frontend Implementation

#### State Management

```typescript
// In sf-app/src/App.tsx

interface EditState {
  isEditing: boolean;
  field: string | null;
  value: any;
  originalValue: any;
  isSaving: boolean;
  error: string | null;
  success: boolean;
}

const [editState, setEditState] = useState<EditState>({
  isEditing: false,
  field: null,
  value: null,
  originalValue: null,
  isSaving: false,
  error: null,
  success: false
});

// Start editing a field
const startEdit = (field: string, currentValue: any) => {
  setEditState({
    isEditing: true,
    field,
    value: currentValue,
    originalValue: currentValue,
    isSaving: false,
    error: null,
    success: false
  });
};

// Cancel editing
const cancelEdit = () => {
  setEditState({
    isEditing: false,
    field: null,
    value: null,
    originalValue: null,
    isSaving: false,
    error: null,
    success: false
  });
};

// Save field update
const saveFieldUpdate = async () => {
  if (!selectedDocument || !editState.field) return;

  setEditState(prev => ({ ...prev, isSaving: true, error: null }));

  try {
    // Optimistic update
    const updatedDocument = {
      ...selectedDocument,
      frontmatter: {
        ...selectedDocument.frontmatter,
        [editState.field]: editState.value
      }
    };
    setSelectedDocument(updatedDocument);

    // API call
    const response = await fetch(
      `http://localhost:9600/api/entities/${selectedDocument.frontmatter.type}/${selectedDocument.frontmatter.id}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          field: editState.field,
          value: editState.value,
          author: 'user@example.com', // TODO: Get from auth
          timestamp: new Date().toISOString()
        })
      }
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to save');
    }

    const result = await response.json();

    // Update with server response
    setSelectedDocument({
      ...selectedDocument,
      frontmatter: result.record
    });

    // Show success
    setEditState({
      isEditing: false,
      field: null,
      value: null,
      originalValue: null,
      isSaving: false,
      error: null,
      success: true
    });

    // Hide success message after 2 seconds
    setTimeout(() => {
      setEditState(prev => ({ ...prev, success: false }));
    }, 2000);

  } catch (error) {
    // Rollback optimistic update
    setSelectedDocument(selectedDocument);

    // Show error
    setEditState(prev => ({
      ...prev,
      isSaving: false,
      error: error.message
    }));
  }
};

// Handle keyboard events
const handleKeyDown = (e: React.KeyboardEvent) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    saveFieldUpdate();
  } else if (e.key === 'Escape') {
    e.preventDefault();
    cancelEdit();
  }
};
```

#### EditableField Component

```typescript
interface EditableFieldProps {
  label: string;
  field: string;
  value: any;
  type?: 'text' | 'email' | 'date' | 'number' | 'select';
  options?: { value: string; label: string }[];
  isEditing: boolean;
  editValue: any;
  onEdit: (field: string, value: any) => void;
  onChange: (value: any) => void;
  onSave: () => void;
  onCancel: () => void;
}

const EditableField: React.FC<EditableFieldProps> = ({
  label,
  field,
  value,
  type = 'text',
  options,
  isEditing,
  editValue,
  onEdit,
  onChange,
  onSave,
  onCancel
}) => {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onCancel();
    }
  };

  return (
    <div className="editable-field">
      <label>{label}</label>
      {isEditing ? (
        <div className="edit-mode">
          {type === 'select' ? (
            <select
              value={editValue}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
            >
              {options?.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ) : (
            <input
              type={type}
              value={editValue}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={onCancel}
              autoFocus
            />
          )}
          <div className="edit-hints">
            <span>✓ Enter to save</span>
            <span>⨯ Esc to cancel</span>
          </div>
        </div>
      ) : (
        <span
          className="view-mode"
          onClick={() => onEdit(field, value)}
        >
          {value || <em>Not set</em>}
        </span>
      )}
    </div>
  );
};
```

### CSS Styling

```css
/* sf-app/src/App.css */

.editable-field {
  margin-bottom: 1rem;
}

.editable-field label {
  display: block;
  font-weight: 600;
  color: #666;
  margin-bottom: 0.25rem;
  font-size: 0.875rem;
}

.editable-field .view-mode {
  display: block;
  padding: 0.5rem;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.editable-field .view-mode:hover {
  background-color: #f0f0f0;
}

.editable-field .view-mode em {
  color: #999;
  font-style: italic;
}

.editable-field .edit-mode input,
.editable-field .edit-mode select {
  width: 100%;
  padding: 0.5rem;
  border: 2px solid #0066cc;
  border-radius: 4px;
  font-size: 1rem;
  box-shadow: 0 0 0 3px rgba(0, 102, 204, 0.1);
}

.editable-field .edit-mode input:focus,
.editable-field .edit-mode select:focus {
  outline: none;
  border-color: #0052a3;
}

.editable-field .edit-hints {
  display: flex;
  gap: 1rem;
  margin-top: 0.25rem;
  font-size: 0.75rem;
  color: #666;
}

.saving-indicator {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background-color: #fff3cd;
  border: 1px solid #ffc107;
  border-radius: 4px;
  font-size: 0.875rem;
  color: #856404;
}

.success-indicator {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background-color: #d4edda;
  border: 1px solid #28a745;
  border-radius: 4px;
  font-size: 0.875rem;
  color: #155724;
  animation: fadeOut 2s forwards;
}

.error-indicator {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background-color: #f8d7da;
  border: 1px solid #dc3545;
  border-radius: 4px;
  font-size: 0.875rem;
  color: #721c24;
}

@keyframes fadeOut {
  0% { opacity: 1; }
  80% { opacity: 1; }
  100% { opacity: 0; }
}
```

## Implementation Steps

### Phase 1: Backend API (src/api.ts)
1. ✅ Add `PATCH /api/entities/:entity_type/:entity_id` endpoint
2. ✅ Implement `logToGlobalEventLog()` helper
3. ✅ Implement `validateFieldUpdate()` helper
4. ✅ Add WebSocket broadcast for entity updates
5. ✅ Test API endpoint with curl/Postman

### Phase 2: Frontend Components (sf-app/src/App.tsx)
1. ✅ Add `EditState` interface and state management
2. ✅ Implement `startEdit()`, `cancelEdit()`, `saveFieldUpdate()` functions
3. ✅ Create `EditableField` component
4. ✅ Update detail view to use `EditableField` components
5. ✅ Add CSS styling for edit mode

### Phase 3: Field Type Support
1. ✅ Text fields (name, description)
2. ✅ Email fields (with validation)
3. ✅ Date fields (with date picker)
4. ✅ Dropdown fields (status, stage)
5. ✅ Numeric fields (amount, revenue)
6. ✅ Lookup fields (references - future enhancement)

### Phase 4: Testing
1. ✅ Unit tests for validation functions
2. ✅ Integration tests for API endpoint
3. ✅ E2E test with Playwright (similar to slack-app test)
4. ✅ Test error handling and rollback
5. ✅ Test WebSocket broadcasting

### Phase 5: Polish & Documentation
1. ✅ Add loading spinners
2. ✅ Improve error messages
3. ✅ Add keyboard shortcuts
4. ✅ Update ARCH-sf-app.md documentation
5. ✅ Add user guide for editing

## Testing Strategy

### Unit Tests (vitest)

```typescript
// tests/unit/validate-field-update.test.ts

import { describe, it, expect } from 'vitest';
import { validateFieldUpdate } from '../../src/api';

describe('validateFieldUpdate', () => {
  it('should validate email format', () => {
    const result = validateFieldUpdate('Contact', 'email', 'invalid-email');
    expect(result.valid).toBe(false);
    expect(result.message).toContain('Invalid email format');
  });

  it('should accept valid email', () => {
    const result = validateFieldUpdate('Contact', 'email', 'user@example.com');
    expect(result.valid).toBe(true);
  });

  it('should validate required name field', () => {
    const result = validateFieldUpdate('Account', 'name', '');
    expect(result.valid).toBe(false);
    expect(result.message).toContain('required');
  });

  it('should validate numeric amounts', () => {
    const result = validateFieldUpdate('Opportunity', 'amount', 'not-a-number');
    expect(result.valid).toBe(false);
    expect(result.message).toContain('must be a number');
  });
});
```

### Integration Tests (vitest + supertest)

```typescript
// tests/integration/entity-update.test.ts

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../../src/api';

describe('PATCH /api/entities/:entity_type/:entity_id', () => {
  let testAccountId: string;

  beforeAll(async () => {
    // Create test account
    const response = await request(app)
      .post('/api/entities/Account')
      .send({ name: 'Test Account' });
    testAccountId = response.body.id;
  });

  it('should update a field', async () => {
    const response = await request(app)
      .patch(`/api/entities/Account/${testAccountId}`)
      .send({
        field: 'name',
        value: 'Updated Test Account',
        author: 'test@example.com'
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.record.name).toBe('Updated Test Account');
  });

  it('should reject invalid email', async () => {
    const response = await request(app)
      .patch(`/api/entities/Contact/${testAccountId}`)
      .send({
        field: 'email',
        value: 'invalid-email',
        author: 'test@example.com'
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toContain('Invalid email format');
  });

  afterAll(async () => {
    // Clean up test data
  });
});
```

### E2E Tests (Playwright)

```typescript
// tests/integration/sf-app-edit.spec.ts

import { test, expect } from '@playwright/test';

test.describe('SF-App Inline Editing', () => {
  test('should edit account name inline', async ({ page }) => {
    // Navigate to sf-app
    await page.goto('http://localhost:3000');

    // Select an account
    await page.click('.list-item:has-text("Acme Corporation")');

    // Click on the Name field to edit
    await page.click('.editable-field:has-text("Name") .view-mode');

    // Type new value
    await page.fill('.editable-field input', 'Acme Corp Updated');

    // Press Enter to save
    await page.keyboard.press('Enter');

    // Wait for success message
    await expect(page.locator('.success-indicator')).toBeVisible();

    // Verify the markdown file was updated
    const fs = require('fs');
    const content = fs.readFileSync('vault/accounts/acme-corp.md', 'utf8');
    expect(content).toContain('name: Acme Corp Updated');

    // Verify the event log was updated
    const eventLog = fs.readFileSync('vault/_logs/events-2025-10-15.md', 'utf8');
    expect(eventLog).toContain('field_updated');
    expect(eventLog).toContain('Acme Corp Updated');
  });

  test('should cancel edit on Escape', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.click('.list-item:first-child');

    const originalName = await page.textContent('.editable-field:has-text("Name") .view-mode');

    await page.click('.editable-field:has-text("Name") .view-mode');
    await page.fill('.editable-field input', 'Should not save');
    await page.keyboard.press('Escape');

    const currentName = await page.textContent('.editable-field:has-text("Name") .view-mode');
    expect(currentName).toBe(originalName);
  });
});
```

## Error Handling

### Client-Side Errors
1. **Validation Errors**: Show inline error message, keep field in edit mode
2. **Network Errors**: Show "Connection lost" message, offer retry
3. **Server Errors**: Show error message, rollback optimistic update

### Server-Side Errors
1. **File Not Found**: Return 404 with clear message
2. **Validation Failed**: Return 400 with field-specific error
3. **Write Errors**: Return 500, log error, suggest retry

### Rollback Strategy
```typescript
// If save fails, rollback to original value
catch (error) {
  setSelectedDocument({
    ...selectedDocument,
    frontmatter: {
      ...selectedDocument.frontmatter,
      [editState.field]: editState.originalValue
    }
  });

  setEditState(prev => ({
    ...prev,
    isSaving: false,
    error: error.message
  }));
}
```

## Performance Considerations

1. **Debouncing**: Don't save on every keystroke (only on Enter)
2. **Optimistic Updates**: Update UI immediately, rollback on error
3. **WebSocket Broadcasting**: Notify other clients of changes in real-time
4. **File Locking**: Prevent concurrent writes (use file system locks)

## Security Considerations

1. **Input Validation**: Validate all inputs on server side
2. **XSS Prevention**: Sanitize user input before displaying
3. **Authorization**: Check user permissions before allowing edits (future)
4. **Audit Trail**: Log all changes to global event log with author info

## Future Enhancements

1. **Undo/Redo**: Add undo stack for field edits
2. **Bulk Edit**: Edit multiple fields at once
3. **Rich Text**: Support markdown editing in body field
4. **Field History**: Show previous values and change history
5. **Conflict Resolution**: Handle concurrent edits from multiple users
6. **Offline Support**: Queue edits when offline, sync when online
7. **Lookup Field Editing**: Edit references to other records
8. **Custom Field Types**: Support custom field types per entity

## Open Questions

1. **Salesforce Sync**: How should we handle Salesforce API errors?
   - Options: Retry, queue for later, show error to user

2. **Concurrent Edits**: How to handle two users editing the same field?
   - Options: Last write wins, merge conflicts, lock field during edit

3. **Field Permissions**: Should some fields be read-only?
   - Options: System fields (ID, type), formula fields, etc.

4. **Body Content**: How to edit the markdown body?
   - Options: Separate modal, inline markdown editor, rich text editor

## Success Criteria

1. ✅ User can click any field to edit
2. ✅ Changes save when Enter is pressed
3. ✅ Changes persist to markdown file, event log, and database
4. ✅ UI updates optimistically with rollback on error
5. ✅ Clear visual feedback for saving and errors
6. ✅ All field types supported (text, email, date, dropdown, number)
7. ✅ Validation works correctly with helpful error messages
8. ✅ E2E tests pass for happy path and error cases
9. ✅ Documentation complete and accurate

## Timeline Estimate

- Phase 1 (Backend API): 3-4 hours
- Phase 2 (Frontend Components): 4-5 hours
- Phase 3 (Field Type Support): 2-3 hours
- Phase 4 (Testing): 3-4 hours
- Phase 5 (Polish & Documentation): 2 hours

**Total: 14-18 hours** over 2-3 days

## References

- Current sf-app implementation: `sf-app/src/App.tsx`
- API server: `src/api.ts`
- Event logging: Existing `POST /api/log-event` endpoint
- File updates: Existing `PUT /api/files/*` endpoint
- Similar feature: Slack-app inline message editing (for reference)
