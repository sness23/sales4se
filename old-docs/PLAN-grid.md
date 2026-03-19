# Plan: Curated Column Grid Layout

## Overview
Transform the video list view from a horizontal grid into a unique **curated column layout** where each vertical column displays a specific subset of videos in a defined order. This creates a magazine/Pinterest-style browsing experience with editorial control over video placement and discovery.

## Concept

### Current State
- Horizontal grid: 3-8 columns depending on screen size
- All videos shown in chronological order
- Auto-wrapping layout

### New State
- **3 vertical columns** (configurable)
- Each column has a **curated list** of videos in specific order
- Order defined in **text configuration files**
- Arrow key navigation in 2D grid
- Each column can have different themes/topics/curation

### Example Layout
```
┌─────────────┬─────────────┬─────────────┐
│  Column 1   │  Column 2   │  Column 3   │
│  "Recent"   │  "SAAS"     │  "Tech"     │
├─────────────┼─────────────┼─────────────┤
│  Video A    │  Video D    │  Video G    │
│  Video B    │  Video E    │  Video H    │
│  Video C    │  Video F    │  Video I    │
│             │             │  Video J    │
└─────────────┴─────────────┴─────────────┘
```

## Use Cases

### Use Case 1: Topic-Based Curation
- Column 1: "Latest Recordings" - newest videos
- Column 2: "SAAS Sales" - all SAAS-related videos
- Column 3: "Product Demos" - demo videos

### Use Case 2: Priority-Based
- Column 1: "Watch Next" - hand-picked priority videos
- Column 2: "Archive" - older content
- Column 3: "YouTube" - external content

### Use Case 3: Project-Based
- Column 1: "Project A"
- Column 2: "Project B"
- Column 3: "Inspiration"

## Configuration Format

### Option 1: YAML File (RECOMMENDED ✓)
```yaml
# vault/videos/grid-layout.yaml
columns:
  - name: "Recent"
    videos:
      - id: "youtube-1"
      - filename: "2024-08-13 06-08-37.mp4"
      - filename: "2024-08-13 05-23-40.mp4"

  - name: "SAAS"
    videos:
      - id: "youtube-1"
      - filename: "2024-07-10 14-13-01.mp4"

  - name: "Archive"
    videos:
      - filename: "2023-12-06 13-09-01.mp4"
      - filename: "2023-12-07 21-13-23.mp4"
```

**Pros**:
- Structured and easy to parse
- Supports metadata (column names, descriptions)
- Human-readable and editable
- Can add more fields later

**Cons**:
- Requires YAML parser
- More verbose than plain text

### Option 2: Simple Text File
```
# vault/videos/column-1.txt
youtube-1
2024-08-13 06-08-37.mp4
2024-08-13 05-23-40.mp4

# vault/videos/column-2.txt
youtube-1
2024-07-10 14-13-01.mp4
```

**Pros**:
- Very simple
- Easy to edit
- No parser needed

**Cons**:
- No column names/metadata
- Harder to maintain multiple files
- No validation

### Option 3: Markdown Files (ALTERNATIVE ✓)
```markdown
# Column: Recent

- youtube-1
- 2024-08-13 06-08-37.mp4
- 2024-08-13 05-23-40.mp4

# Column: SAAS

- youtube-1
- 2024-07-10 14-13-01.mp4
```

**Pros**:
- Markdown is familiar
- Can include descriptions
- Still human-readable
- Works with Obsidian

**Cons**:
- Need to parse markdown structure

**RECOMMENDED**: Start with **YAML** for structure, can add UI editor later

## Video Identification Strategy

### How to Reference Videos

Videos can be identified by:

1. **YouTube videos**: Use `id` field (e.g., `youtube-1`)
2. **Local videos**: Use `filename` (e.g., `2024-08-13 06-08-37.mp4`)
3. **Hybrid**: Support both in same column

### Matching Logic
```typescript
function findVideo(identifier: string, allVideos: Video[]): Video | null {
  // Try by ID first (for YouTube)
  let video = allVideos.find(v => v.id === identifier);

  // Try by filename (for local videos)
  if (!video) {
    video = allVideos.find(v => v.filename === identifier);
  }

  // Try by partial filename match (without .mp4)
  if (!video) {
    video = allVideos.find(v =>
      v.filename === `${identifier}.mp4` ||
      v.filename.startsWith(identifier)
    );
  }

  return video || null;
}
```

## Navigation System

### Current Navigation
- Up/Down arrows: Next/previous video in player mode
- ESC: Toggle list/player
- Click: Select video

### New Navigation (List Mode)

#### Arrow Key Behavior
```
←  Move left one column
→  Move right one column
↑  Move up one video in current column
↓  Move down one video in current column
```

#### Grid State
```typescript
interface GridState {
  selectedColumn: number;  // 0, 1, 2
  selectedRow: number;     // Row within column
}
```

#### Edge Cases
- **Left edge**: Pressing ← on column 0 wraps to last column (or stays)
- **Right edge**: Pressing → on last column wraps to column 0 (or stays)
- **Top edge**: Pressing ↑ on row 0 stays at row 0
- **Bottom edge**: Pressing ↓ on last row stays at last row
- **Uneven columns**: If moving to column with fewer items, select last available row

#### Selection Behavior
- Selected video gets highlighted border/background
- Enter or Space plays selected video
- ESC returns to player with selected video

### Player Mode Navigation
- **Keep existing**: Up/Down for next/prev video in **currently selected column**
- OR: Up/Down navigates through all videos in linear order
- **Decision needed**: Which makes more sense?

## UI/UX Design

### Column Layout

#### Desktop (3 columns)
```
┌────────────────────────────────────────────────┐
│  Recent (12)  │  SAAS (8)   │  Archive (20)    │
├───────────────┼─────────────┼──────────────────┤
│  [thumbnail]  │ [thumbnail] │  [thumbnail]     │
│  Video Title  │ Video Title │  Video Title     │
│  Date         │ Date        │  Date            │
│               │             │                  │
│  [thumbnail]  │ [thumbnail] │  [thumbnail]     │
│  ...          │ ...         │  ...             │
└───────────────┴─────────────┴──────────────────┘
```

#### Mobile/Tablet
- Single column scrolling
- Swipe between columns
- Or: Horizontal scroll through columns

### Column Headers
- Column name (from config)
- Video count
- Optional: Collapse/expand

### Video Card Size
- **Larger than current**: Since only 3 columns, can be bigger
- Show full title (not truncated)
- Bigger thumbnails
- More metadata (duration, tags, date)

### Visual Indicators
- **Selected video**: Bright border, background highlight
- **Currently playing**: Badge/icon
- **Column being navigated**: Subtle highlight

### Empty States
- If column has no videos: Show placeholder
- If video not found: Show error card or skip

## Implementation Architecture

### Data Flow

```
1. Load all videos from API
   ↓
2. Load grid configuration (YAML)
   ↓
3. Parse configuration
   ↓
4. Match video identifiers to actual videos
   ↓
5. Build column structure
   ↓
6. Render grid with selected state
   ↓
7. Handle arrow key navigation
```

### File Structure

```
vault/videos/
  grid-layout.yaml          # Main grid configuration
  grid-layout-alt.yaml      # Alternative layouts (future)

www-app/src/
  types/
    GridConfig.ts           # TypeScript interfaces
  utils/
    gridParser.ts           # Parse YAML config
    videoMatcher.ts         # Match identifiers to videos
  components/
    GridLayout.tsx          # New grid layout component
    GridColumn.tsx          # Individual column
    GridVideoCard.tsx       # Video card in grid
```

### Type Definitions

```typescript
// Grid configuration structure
interface GridConfig {
  columns: GridColumn[];
}

interface GridColumn {
  name: string;
  description?: string;
  videos: VideoIdentifier[];
}

type VideoIdentifier = string;  // ID or filename

// Runtime grid state
interface GridState {
  selectedColumn: number;
  selectedRow: number;
  columns: ResolvedColumn[];
}

interface ResolvedColumn {
  name: string;
  description?: string;
  videos: Video[];  // Actual matched videos
}
```

## Implementation Phases

### Phase 1: Basic Structure (2-3 hours)
1. Create `grid-layout.yaml` with sample data
2. Create `GridConfig` types
3. Parse YAML and match videos
4. Render basic 3-column layout
5. Test with existing videos

### Phase 2: Navigation (1-2 hours)
1. Add grid state management (selectedColumn, selectedRow)
2. Implement arrow key handlers
3. Visual selection indicator
4. Enter/Space to play selected video

### Phase 3: UI Polish (1-2 hours)
1. Column headers with names
2. Larger video cards
3. Better styling
4. Loading states
5. Error handling (missing videos)

### Phase 4: Integration (1 hour)
1. Replace current list view with grid
2. Update player mode navigation
3. Update ESC toggle behavior
4. Test all interactions

### Phase 5: Configuration Management (Future)
1. UI for editing grid layout
2. Multiple layout presets
3. Drag-and-drop video arrangement
4. Auto-save changes

## Default Behavior

### If No Configuration File Exists

**Option A: Auto-generate from all videos**
```yaml
columns:
  - name: "All Videos"
    videos: [all video IDs in order]
```

**Option B: Show error with instructions**
```
No grid layout configured.
Create vault/videos/grid-layout.yaml
```

**Option C: Fallback to old grid view**
- Keep current horizontal grid as fallback

**RECOMMENDED**: Option A (auto-generate single column)

### Initial Configuration

Create default `grid-layout.yaml` with:
- Column 1: All videos in chronological order
- Column 2: YouTube videos only
- Column 3: Recent (last 10 videos)

User can then edit/customize from there.

## Configuration Editing

### Manual Editing
- User edits `grid-layout.yaml` in text editor
- App hot-reloads on file change
- Validation errors shown in UI

### Future: UI Editor
- Drag and drop videos between columns
- Add/remove columns
- Rename columns
- Search and add videos to columns
- Save back to YAML

## Performance Considerations

### Loading
- Parse config file once on load
- Cache parsed structure
- Only re-parse on file change

### Rendering
- Virtualize long columns (react-window)
- Lazy load thumbnails
- Only render visible videos

### Memory
- Max 3 columns × ~50 videos = 150 video refs
- Thumbnails already cached
- Minimal overhead

## Edge Cases & Error Handling

### Missing Videos
- Video ID not found → Skip or show placeholder
- Duplicate video IDs → Show in multiple columns (allowed)
- Empty column → Show "No videos" message

### Invalid Config
- Malformed YAML → Show error, use default
- Missing column name → Use "Column 1", "Column 2"
- No videos in column → Show empty state

### File System
- Config file doesn't exist → Auto-generate default
- Config file permission error → Show error, use default
- Hot reload on config change

## Migration Strategy

### Backward Compatibility
- Old grid view still accessible via setting?
- Or: Completely replace with new grid
- ESC still toggles list/player

### User Experience
- First time: Show intro/tutorial
- Keyboard shortcuts help updated
- Can still click videos to play

## Testing Checklist

- [ ] Load grid configuration from YAML
- [ ] Match video identifiers correctly
- [ ] Render 3 columns with different videos
- [ ] Arrow keys navigate correctly
- [ ] Selection highlights work
- [ ] Enter/Space plays selected video
- [ ] ESC toggles to player with selected video
- [ ] Player mode Up/Down works with columns
- [ ] Missing videos handled gracefully
- [ ] Invalid config shows error
- [ ] Empty columns show placeholder
- [ ] Works on mobile/tablet
- [ ] Thumbnails load correctly
- [ ] Performance with 100+ videos

## Open Questions

1. **Column count**: Fixed at 3 or configurable?
   - **Recommendation**: Start fixed at 3, make configurable later

2. **Column width**: Equal or variable?
   - **Recommendation**: Equal width for simplicity

3. **Column scrolling**: Independent or synchronized?
   - **Recommendation**: Independent (each column scrolls separately)

4. **Navigation wrapping**: Wrap at edges or stop?
   - **Recommendation**: Stop at edges (no wrapping)

5. **Player mode navigation**: Use selected column or all videos?
   - **Recommendation**: Navigate within currently selected column only

6. **Mobile view**: Stack columns or horizontal scroll?
   - **Recommendation**: Horizontal scroll/swipe between columns

7. **Configuration location**: `vault/videos/` or `vault/settings/`?
   - **Recommendation**: `vault/videos/grid-layout.yaml` (closer to content)

## Dependencies

### New Dependencies Required
- **js-yaml**: YAML parsing (~20KB)
  ```bash
  npm install js-yaml
  npm install -D @types/js-yaml
  ```

### Existing Dependencies
- React (state management)
- Tailwind (styling)
- Existing video loading system

## Success Metrics

- Grid configuration loads without errors
- Navigation feels responsive
- Videos match configuration correctly
- User can easily understand column structure
- Easier to find specific videos vs old grid
- Keyboard navigation is intuitive

## Future Enhancements

1. **Smart Columns**
   - Auto-populate by tags
   - Auto-populate by date range
   - Auto-populate by duration

2. **Multiple Layouts**
   - Switch between different grid configs
   - "Work", "Personal", "Inspiration" layouts
   - Keyboard shortcut to switch layouts

3. **Column Filters**
   - Filter by tag within column
   - Search within column
   - Sort options

4. **Visual Customization**
   - Column colors/themes
   - Card sizes
   - Display density

5. **Collaboration**
   - Share grid layouts
   - Import/export configs
   - Version control for layouts

## Implementation Priority

**High Priority (This Session)**:
- Phase 1: Basic structure with YAML parsing
- Phase 2: Navigation system
- Phase 3: UI polish

**Medium Priority (Next Session)**:
- Mobile responsiveness
- Configuration hot-reload
- Error handling edge cases

**Low Priority (Future)**:
- UI editor for grid
- Multiple layouts
- Smart columns

---

## Decision: Go/No-Go

**Recommendation**: ✅ **GO**

This is a unique and powerful feature that:
- Differentiates from all other video platforms
- Provides editorial control over discovery
- Maintains keyboard-first navigation
- Scalable architecture
- Reasonable implementation time (4-6 hours)

**Estimated Total Time**: 4-6 hours for full implementation

**Start with**: YAML configuration + 3-column grid + arrow navigation
