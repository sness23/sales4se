# TODO List - October 14, 2025

Current branch: `embed-slack-sf`

## 🔥 High Priority

### Salesforce Import - Pass 2 (Relationship Resolution) ✅ COMPLETE
**Status**: ✅ Complete
**Completed**: October 14, 2025
**References**: `docs/PHASE-2-COMPLETE.md:154`, `docs/SF-IMPORT-GUIDE.md:79`, `scripts/sf-import.ts:645`

- [x] Implement Pass 2: Resolve Relationships (`scripts/sf-import.ts:645-831`)
  - [x] Load all imported records from vault
  - [x] Resolve `*_sf_id` → typed links (`[[Account:slug]]`)
  - [x] Handle polymorphic fields (`WhoId`, `WhatId`)
  - [x] Post update events with resolved links
  - [x] Test with sample data (`scripts/test-pass2.ts`)
- [x] Update documentation with Pass 2 examples
- [ ] Run complete SF data dump with `sf/get-sf.sh` (Production Ready)
- [ ] Import all core objects with relationships (Production Ready)
- [ ] Validate imported data
- [ ] Commit to vault

**Implementation Details:**
- Added `gray-matter` import for parsing markdown frontmatter
- Implemented `resolveAllRelationships()` method with vault file reading
- Added helper methods: `getVaultDir()`, `hasUnresolvedLinks()`, `countResolvedLinks()`, `postUpdateEvent()`
- Polymorphic field resolution handled in existing `RelationshipResolver.resolvePolymorphicFields()`
- Created test script: `scripts/test-pass2.ts`

**Usage:**
```bash
# Import with relationship resolution (both passes)
npx tsx scripts/sf-import.ts --objects=Account,Contact,Opportunity

# Test Pass 2
npx tsx scripts/test-pass2.ts
```

### Activity Stream Integration ✅ COMPLETE
**Status**: ✅ Complete
**Completed**: October 14, 2025
**References**: `ACTIVITY_STREAM_INTEGRATION_PLAN.md`, `sf-app/src/components/QuipSection.tsx`, `sf-app/src/components/SlackSection.tsx`

#### Phase 1: Event Logging for Quip ✅ COMPLETE
- [x] Modify `PUT /api/files/*` to log events asynchronously
- [x] Test that file saves still work correctly
- [x] Verify events appear in event log
- [x] Check that events show up in slack-app feed

#### Phase 2: Quip Section API (Backend) ✅ COMPLETE
- [x] Create `GET /api/documents/by-entity/:entity_type/:entity_id` endpoint (`src/api.ts:605-662`)
- [x] Implement logic to find document by entity ID
- [x] Return document content + metadata
- [x] Handle "not found" case gracefully
- [x] Test with different entity types

#### Phase 3: Quip Section UI (Frontend) ✅ COMPLETE
- [x] Create `sf-app/src/components/QuipSection.tsx` component
- [x] Integrate markdown rendering (@uiw/react-md-editor)
- [x] Add "Open in Full Editor" button with deep linking
- [x] Style to match sf-app design (QuipSection.css)
- [x] Add to `DetailView.tsx`
- [x] Show "No document" state
- [x] Add auto-refresh on document changes (WebSocket)
- [x] Implement auto-save functionality (2s debounce)

#### Phase 4: Slack Section UI (Frontend) ✅ COMPLETE
- [x] Create `sf-app/src/components/SlackSection.tsx` component
- [x] Fetch and display events for entity
- [x] Format as thread-like messages
- [x] Add "View in Slack" button with deep linking
- [x] Add to `DetailView.tsx`
- [x] Group messages by date
- [x] Add real-time updates via WebSocket
- [x] Implement message input and send functionality

**Implementation Highlights:**
- QuipSection uses MDEditor for inline editing with preview
- SlackSection displays activity feed with user messages
- Both components have WebSocket integration for real-time updates
- Deep linking between sf-app, quip-app, and slack-app
- Proper error handling and loading states
- Successfully builds with no TypeScript errors

## 🔧 Medium Priority

### Event Processing
**References**: `scripts/process-events.ts:231,235`

- [ ] Implement update event processing (line 231)
- [ ] Implement delete event processing (line 235)
- [ ] Add comprehensive error handling
- [ ] Test with various event types

### IRC CLI Improvements
**References**: `irc-cli/src/commands/index.ts:382`, `irc-cli/src/app.ts:228`

- [ ] Add detailed help for specific IRC commands (line 382)
- [ ] Implement unread count logic (line 228)
- [ ] Test IRC client functionality
- [ ] Document IRC CLI usage

### Salesforce Auto-Sync Service
**Status**: 📋 Planned
**References**: `docs/PLAN-sf-auto-sync.md`

- [ ] Implement core sync service (`scripts/sf-sync-service.ts`)
  - [ ] Change detection (poll SF for `LastModifiedDate > lastSync`)
  - [ ] Data transformation (SF JSON → FS-CRM format)
  - [ ] Event emission (POST `/api/events`)
  - [ ] Batch processing (100 records/batch)
- [ ] Create sync configuration file (`sf/sync-config.yaml`)
- [ ] Implement state management (`sf/sync-state.json`)
  - [ ] Track sync watermarks per object
  - [ ] Store sync history
  - [ ] Handle resumable sync
- [ ] Add ID mapping cache for relationship resolution
- [ ] Implement retry logic and dead letter queue
- [ ] Add health check endpoints
  - [ ] `GET /api/sync/health`
  - [ ] `GET /api/sync/stats`
- [ ] Create monitoring script (`scripts/monitor-sync.ts`)
- [ ] Set up deployment (systemd, Docker, or cron)
- [ ] Test with SF sandbox
- [ ] Document operational procedures

## 📝 Documentation & Testing

### Documentation Updates
- [ ] Update main README with latest features
- [ ] Add examples for activity stream integration
- [ ] Document SF auto-sync setup and operation
- [ ] Create troubleshooting guide for common issues
- [ ] Update API documentation with new endpoints

### Testing
- [x] **Add integration tests for activity stream** (`tests/integration/activity-stream.test.ts`)
  - [x] Document API endpoint tests (GET /api/documents/by-entity)
  - [x] Messages API endpoint tests (POST /api/messages)
  - [x] File API tests (GET/PUT /api/files)
  - [x] Event stream tests for activity feed
  - [x] Security tests (path traversal, input validation)
  - [x] All 25 tests passing ✅
- [ ] Write tests for SF relationship resolution
- [ ] Test WebSocket functionality across apps
- [ ] Test deep linking between apps (sf-app ↔ quip-app ↔ slack-app)
- [ ] Performance testing for large document rendering
- [ ] Test event log with high volume

## 🎯 Future Enhancements

### Phase 3+: SF Import Enhancements
- [ ] Delta sync (query `LastModifiedDate > threshold`)
- [ ] Import only changed records
- [ ] Merge with existing data
- [ ] Bi-directional sync (push updates back to SF)
- [ ] Track local changes
- [ ] Conflict resolution

### Advanced SF Import Features
- [ ] Custom objects support
- [ ] Attachments/files import
- [ ] Chatter feed import
- [ ] Record types handling
- [ ] Multi-select picklists
- [ ] Formula fields

### Activity Stream Future Features
- [ ] Allow adding comments directly in sf-app
- [ ] Show reactions/likes on events
- [ ] @mentions and notifications
- [ ] Inline editing of Quip documents
- [ ] Unified activity timeline
  - [ ] Filter by type
  - [ ] Search within timeline
- [ ] Related entities view
  - [ ] Show related documents
  - [ ] Show related conversations
  - [ ] Relationship graph

### System Improvements
- [ ] WebSocket connection management optimization
- [ ] Document versioning/rollback UI
- [ ] Diff/patch system for documents
- [ ] Conflict resolution for concurrent edits
- [ ] Export activity stream functionality
- [ ] Mobile responsive design for activity sections
- [ ] Permissions system for documents/threads

## 🐛 Technical Debt & Known Issues

### From Codebase
- **Event Log Size**: Storing full document content in every event
  - Consider storing diffs instead of full content
  - Archive old events after X days
- **Markdown Rendering Security**: XSS risk with user-generated markdown
  - Use sanitized markdown renderer
  - Escape HTML by default
- **Performance**: Large documents could slow rendering
  - Lazy load sections
  - Truncate with "Show more"
- **No diff/patch system** for documents
- **No conflict resolution** for concurrent edits
- **No versioning/rollback UI** (events are there, but no UI)

### Infrastructure
- [ ] Set up log rotation for sync service
- [ ] Configure backup strategy for vault
- [ ] Set up alerts for sync failures
- [ ] Monitor API performance metrics
- [ ] Database backup automation

## 📊 Current State

### Completed Features ✅
- SF Import Pass 1 (core object import)
- SF Import Pass 2 (relationship resolution)
- Field mappings for 9 SF objects
- Extended schemas with SF fields
- Event-sourced architecture (REST API + Worker)
- SQLite sync projection
- Git-backed vault with hooks
- Basic CLI tool (init, new, validate)
- Three web apps (sf-app, slack-app, quip-app)
- WebSocket real-time updates
- Quip event logging integration
- **Activity Stream Integration (Phases 1-4)**
  - Document API endpoint
  - QuipSection component with inline editing
  - SlackSection component with activity feed
  - Real-time WebSocket updates
  - Deep linking between apps

### In Progress 🚧
- Event processing (update/delete handlers)
- Salesforce auto-sync service planning

### Blocked/Waiting ⏳
- SF auto-sync service (depends on Pass 2)
- Bi-directional sync (depends on delta sync)
- Advanced features (depends on core completion)

---

## Notes

- Current working on `embed-slack-sf` branch
- Vault has uncommitted changes
- Focus: Complete activity stream integration, then SF Pass 2
- Target: Production-ready SF sync by end of week

**Last Updated**: October 14, 2025
**Next Review**: October 15, 2025
