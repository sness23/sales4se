# Activity Stream Integration Plan
## Embedding Quip Documents & Slack Threads in Record Views

**Date**: 2025-10-13
**Status**: Planning
**Goal**: Provide unified view of all activity (documents, discussions, changes) for each CRM record

---

## Overview

Integrate document editing (Quip) and discussion threads (Slack) directly into record detail views across all apps (sf-app, potentially others). Users should see all activity related to a record in one place without switching apps.

---

## 1. Event Logging for Quip Documents

### Current State
- quip-app directly writes to markdown files via `PUT /api/files/{path}`
- No audit trail of document changes
- No integration with event system

### Proposed Changes

#### A. Add Non-Blocking Event Logging to File Save Endpoint

**Location**: `src/api.ts` - `PUT /api/files/*` handler (lines 418-463)

**Implementation**:
```typescript
// After successful file write
fs.writeFileSync(fullPath, fileContent);

// Log event asynchronously (non-blocking)
eventLog.createEvent('update', {
  entity_type: 'Document',
  entity_id: filePath,
  data: {
    path: filePath,
    content_length: content.length,
    frontmatter: frontmatter
  },
  changes: {
    content: content  // Full new content for history
  }
}).catch(err => console.error('Failed to log document edit event:', err));

res.json({ success: true, ... });
```

**Key Points**:
- Synchronous file write first (fast UX)
- Async event logging (doesn't block response)
- Store full content in `changes.content` for history/rollback
- Failures in event logging don't break saves

#### B. Event Structure

```json
{
  "id": "evt_...",
  "timestamp": "2025-10-13T...",
  "type": "update",
  "entity_type": "Document",
  "entity_id": "accounts/acme-co.md",
  "status": "applied",
  "data": {
    "path": "accounts/acme-co.md",
    "content_length": 1234,
    "frontmatter": {
      "id": "acc_...",
      "name": "Acme Co",
      "type": "Account"
    }
  },
  "changes": {
    "content": "Full markdown content here..."
  }
}
```

**Benefits**:
- Audit trail of all document edits
- Can reconstruct history
- Shows up in event feed (slack-app)
- Can trigger webhooks/notifications

---

## 2. Quip Section in Record Detail Views

### User Experience

When viewing a record detail (Account, Contact, Opportunity, etc.) in sf-app:

```
┌─────────────────────────────────────────┐
│ Acme Corporation - Account Detail      │
├─────────────────────────────────────────┤
│ Account Name: Acme Corporation          │
│ Website: acme.com                       │
│ Industry: Technology                    │
│ ...                                     │
├─────────────────────────────────────────┤
│ 📝 Quip Document                        │
├─────────────────────────────────────────┤
│ [Markdown rendered content]             │
│                                         │
│ Last edited: 2 hours ago by System      │
│ [Edit in Quip] button                   │
└─────────────────────────────────────────┘
```

### Implementation

#### A. New API Endpoint: GET Document by Entity ID

**Endpoint**: `GET /api/documents/by-entity/:entity_type/:entity_id`

**Purpose**: Find the markdown document associated with a CRM entity

**Logic**:
```typescript
// Map entity ID to file path
// For accounts: look in vault/accounts/
// Find file where frontmatter.id === entity_id
// Return: { path, frontmatter, content, last_modified }
```

**Example Response**:
```json
{
  "path": "accounts/acme-co.md",
  "frontmatter": {
    "id": "acc_01...",
    "name": "Acme Corporation",
    "type": "Account"
  },
  "content": "# Meeting Notes\n\n...",
  "last_modified": "2025-10-13T10:30:00Z",
  "content_length": 1234
}
```

#### B. QuipSection Component (sf-app)

**Location**: `sf-app/src/components/QuipSection.tsx`

**Props**:
```typescript
interface QuipSectionProps {
  entityType: string;
  entityId: string;
}
```

**Features**:
- Fetches document content via new API endpoint
- Renders markdown using react-markdown or similar
- Shows "No document yet" if not found
- "Edit in Quip" button that opens quip-app with selected file
- Displays last edit timestamp
- Auto-refreshes on document updates (WebSocket)

**Styling**:
- Collapsible section with 📝 icon
- Markdown rendered with syntax highlighting
- Read-only display (editing happens in quip-app)

#### C. Integration into DetailView

**Location**: `sf-app/src/components/DetailView.tsx`

Add QuipSection after main entity fields:

```tsx
<DetailView ...>
  {/* Existing entity fields */}

  <QuipSection
    entityType={config.type}
    entityId={data.id}
  />

  {/* Slack section comes here */}
</DetailView>
```

---

## 3. Slack Section in Record Detail Views

### User Experience

Show all Slack-style comments/messages for a specific entity:

```
┌─────────────────────────────────────────┐
│ 💬 Slack Discussions (12 messages)      │
├─────────────────────────────────────────┤
│ 👤 System Created - Today 10:30 AM      │
│    Create Account                       │
│                                         │
│ 👤 System Updated - Today 11:45 AM      │
│    Update Account                       │
│    • website: acme.com                  │
│    • industry: Technology               │
│                                         │
│ [View in Slack] button                  │
└─────────────────────────────────────────┘
```

### Implementation

#### A. API: Already Exists!

Use existing event log system:
- `GET /api/events?entity_id={entity_id}` - already returns all events for an entity
- Just need to filter and display in a thread-like format

#### B. SlackSection Component (sf-app)

**Location**: `sf-app/src/components/SlackSection.tsx`

**Props**:
```typescript
interface SlackSectionProps {
  entityId: string;
}
```

**Features**:
- Fetches events via `GET /api/events?entity_id={entity_id}&limit=50`
- Displays in reverse chronological order (most recent first)
- Groups by date (Today, Yesterday, etc.)
- Shows event type emoji (✨ create, ✏️ update, etc.)
- Shows event details in collapsed/expandable format
- "View in Slack" button opens slack-app with that entity's channel selected
- Real-time updates via WebSocket

**Styling**:
- Thread-like display similar to slack-app messages
- Compact view by default
- Click to expand full event details
- Collapsible section with 💬 icon

#### C. Integration into DetailView

Same as Quip section - add after QuipSection:

```tsx
<DetailView ...>
  {/* Existing entity fields */}

  <QuipSection
    entityType={config.type}
    entityId={data.id}
  />

  <SlackSection
    entityId={data.id}
  />
</DetailView>
```

---

## 4. Implementation Order

### Phase 1: Event Logging for Quip (Backend)
**Estimated Time**: 1 hour

1. ✅ Modify `PUT /api/files/*` to log events asynchronously
2. ✅ Test that file saves still work correctly
3. ✅ Verify events appear in event log
4. ✅ Check that events show up in slack-app feed

**Acceptance Criteria**:
- Editing a document in quip-app creates an event
- Event includes full content in changes
- Document saves are not slowed down
- Events visible in slack-app

### Phase 2: Quip Section API (Backend)
**Estimated Time**: 1 hour

1. Create `GET /api/documents/by-entity/:entity_type/:entity_id`
2. Implement logic to find document by entity ID
3. Return document content + metadata
4. Handle "not found" case gracefully

**Acceptance Criteria**:
- Can fetch document for any entity ID
- Returns 404 if no document exists
- Returns last modified timestamp

### Phase 3: Quip Section UI (Frontend)
**Estimated Time**: 2 hours

1. Create QuipSection component
2. Integrate markdown rendering
3. Add "Edit in Quip" button with deep linking
4. Style to match sf-app design
5. Add to DetailView

**Acceptance Criteria**:
- Document renders correctly
- Can click to edit in quip-app
- Shows "No document" state
- Auto-updates when document changes

### Phase 4: Slack Section UI (Frontend)
**Estimated Time**: 2 hours

1. Create SlackSection component
2. Fetch and display events for entity
3. Format as thread-like messages
4. Add "View in Slack" button
5. Add to DetailView

**Acceptance Criteria**:
- All entity events displayed
- Formatted like slack-app messages
- Grouped by date
- Can click to view in slack-app

---

## 5. Design Considerations

### A. Deep Linking Between Apps

**quip-app URL structure**:
```
http://localhost:5174/?file=accounts/acme-co.md
```

**slack-app URL structure**:
```
http://localhost:5173/?channel=acc_01...
```

**sf-app buttons**:
- "Edit in Quip" → Opens quip-app with `?file={path}` param
- "View in Slack" → Opens slack-app with `?channel={entity_id}` param

### B. Section Layout

Each section should be:
- Collapsible (expand/collapse)
- Clearly labeled with icon
- Have a badge showing count (e.g., "12 messages")
- Have action button in header

### C. Performance

**Quip Section**:
- Lazy load (only fetch when expanded)
- Cache document content
- Use WebSocket for real-time updates

**Slack Section**:
- Lazy load (only fetch when expanded)
- Limit to 50 most recent events
- Paginate if needed
- Use WebSocket for real-time updates

### D. Error Handling

**No document found**:
- Show "No document yet" message
- Offer "Create in Quip" button

**API errors**:
- Show error state
- Retry button

**Loading states**:
- Show skeleton/spinner while fetching

---

## 6. Future Enhancements

### Phase N+1: Comments/Reactions
- Allow adding comments directly in sf-app
- Show reactions/likes on events
- @mentions and notifications

### Phase N+2: Inline Editing
- Edit Quip document directly in sf-app (WYSIWYG)
- No need to switch apps

### Phase N+3: Activity Timeline
- Unified timeline showing all activity:
  - Document edits
  - Field changes
  - Comments
  - Status changes
- Filter by type
- Search within timeline

### Phase N+4: Related Entities
- Show related documents (e.g., all docs mentioning this account)
- Show related conversations
- Relationship graph

---

## 7. Technical Debt & Risks

### Risks

1. **Event Log Size**: Storing full document content in every event
   - **Mitigation**: Consider storing diffs instead of full content
   - **Mitigation**: Archive old events after X days

2. **Markdown Rendering Security**: XSS risk with user-generated markdown
   - **Mitigation**: Use sanitized markdown renderer (react-markdown + remark-gfm)
   - **Mitigation**: Escape HTML by default

3. **Performance with Large Documents**: Large markdown docs could slow rendering
   - **Mitigation**: Lazy load sections
   - **Mitigation**: Truncate very long documents with "Show more"

4. **WebSocket Connection Management**: Multiple sections subscribing to updates
   - **Mitigation**: Single WebSocket connection per app
   - **Mitigation**: Smart filtering of messages

### Technical Debt

- Currently no diff/patch system for documents
- No conflict resolution for concurrent edits
- No versioning/rollback UI (events are there, but no UI)

---

## 8. Success Metrics

### User Experience
- ✅ Can view all entity activity in one place
- ✅ Can navigate to detailed views (Quip/Slack) with one click
- ✅ Real-time updates without page refresh

### Technical
- ✅ Document saves < 100ms (event logging doesn't slow down)
- ✅ Section load time < 500ms
- ✅ WebSocket updates < 100ms latency

### Business
- ✅ Complete audit trail of all changes
- ✅ Better context for decision-making
- ✅ Reduced app-switching friction

---

## 9. Open Questions

1. **Document Association**: How do we handle entities with multiple documents?
   - Proposal: Show most recent, link to "View all documents"

2. **Slack Thread Structure**: Should each entity have sub-threads?
   - Proposal: Keep flat for now, add threading later

3. **Permissions**: Who can see documents/threads?
   - Proposal: No permissions for now (all-access MVP)

4. **Mobile**: How do these sections render on mobile?
   - Proposal: Stack vertically, collapse by default

5. **Export**: Can users export the activity stream?
   - Proposal: Future enhancement

---

## 10. Next Steps

1. **Review this plan** with team
2. **Prioritize phases** based on business value
3. **Create tasks** for Phase 1
4. **Start implementation**

---

## Appendix: File Changes Checklist

### Backend (src/)
- [ ] `src/api.ts` - Add event logging to file save endpoint
- [ ] `src/api.ts` - Add `GET /api/documents/by-entity/:type/:id`

### Frontend (sf-app/)
- [ ] `sf-app/src/components/QuipSection.tsx` - New component
- [ ] `sf-app/src/components/SlackSection.tsx` - New component
- [ ] `sf-app/src/components/DetailView.tsx` - Integrate new sections
- [ ] `sf-app/src/App.css` - Styling for new sections

### Testing
- [ ] Test document save event logging
- [ ] Test document retrieval by entity ID
- [ ] Test QuipSection rendering
- [ ] Test SlackSection rendering
- [ ] Test deep linking between apps
- [ ] Test WebSocket updates
