# Research: Current Blog System Architecture

**Date:** 2025-10-30
**Status:** Production (v0.1)

## Overview

The blog system consists of a React frontend (blog-app) and Express API backend with markdown file storage in the vault.

## Current Components

### Frontend (blog-app/)

**Location:** `blog-app/src/App.tsx`

**Features:**
- React + TypeScript + Vite
- ReactMarkdown for rendering
- Simple list view of blog posts
- Displays: title, date, author, source feed
- Empty state with helpful message
- Loads data from `/api/blog`

**UI Structure:**
```
┌─────────────────────────────┐
│ Logo + "blog" header        │
├─────────────────────────────┤
│ Article List:               │
│  ┌────────────────────────┐ │
│  │ Title                  │ │
│  │ Date • Author • Feed   │ │
│  │ Markdown Content       │ │
│  └────────────────────────┘ │
│  ┌────────────────────────┐ │
│  │ Next Article...        │ │
│  └────────────────────────┘ │
└─────────────────────────────┘
```

**Dependencies:**
- `react-markdown` - Markdown rendering

### Backend API (src/api.ts)

**Endpoints:**

1. **GET /api/blog** (lines 4079-4112)
   - Reads all `.md` files from `vault/blog/`
   - Parses frontmatter with `gray-matter`
   - Returns array of post objects
   - Sorts by pubDate (newest first)

2. **POST /api/blog/publish** (lines 4118-4160)
   - Creates new blog post from article
   - Generates slug from title
   - Writes markdown file with frontmatter
   - Used by "quick publish" workflow

**Response Format:**
```typescript
interface BlogPost {
  id: string           // ULID or slug
  title: string
  content: string      // Markdown body
  pubDate: string      // ISO date
  author?: string
  sourceUrl?: string   // Original article URL
  sourceFeed?: string  // RSS feed name
}
```

### Storage (vault/blog/)

**Directory Structure:**
```
vault/
  blog/
    *.md              # Blog post files (slug-based names)
```

**Markdown Format:**
```markdown
---
id: 01HMEXZ5KZ2Q9W3N0Y7G8R6KTB
title: "Post Title"
pubDate: 2025-10-30T12:00:00Z
author: "Author Name"
sourceUrl: "https://..."
sourceFeed: "Feed Name"
---

Markdown content here...
```

## Current Workflow

### "Quick Publish" Flow

1. User finds interesting article in RSS feed
2. Clicks "Blog this" button
3. Frontend calls `POST /api/blog/publish` with article data
4. API creates markdown file in `vault/blog/`
5. Blog-app displays new post immediately

### Read Flow

1. Blog-app loads on page mount
2. Fetches `GET /api/blog`
3. API reads all `.md` files
4. Frontend renders list with ReactMarkdown

## Current Limitations

### No Image Support
- Markdown can reference images, but no upload mechanism
- External URLs work, but not stored locally
- No asset management

### No Editing
- Once published, posts cannot be edited via UI
- Must manually edit markdown files
- No UI for updates or deletes

### Basic Rendering
- ReactMarkdown with default settings
- No syntax highlighting
- No special block types (callouts, etc.)
- No embedded components

### No Media Assets
- No video support
- No 3D model viewers
- No image galleries
- No file attachments

### No Metadata
- Limited frontmatter fields
- No tags/categories
- No featured images
- No SEO fields
- No draft status

## Integration Points

### With FS-CRM Event System
- Currently **not integrated** with event log
- Blog posts are standalone files
- Could be integrated as `blog` entity type

### With Git
- Blog posts stored in git-tracked vault
- No auto-commit on publish
- Manual git workflow required

### With Obsidian
- Files are Obsidian-compatible markdown
- Can be edited in Obsidian
- No wikilinks currently used
- Frontmatter format works with Dataview

## Technical Stack

**Frontend:**
- React 18
- TypeScript
- Vite
- ReactMarkdown

**Backend:**
- Express
- gray-matter (YAML frontmatter)
- Node.js fs module

**Storage:**
- Plain markdown files
- No database integration
- File-based slugs

## Performance

**Load Time:**
- Reads all files on every request
- No caching
- Suitable for <100 posts
- May need optimization for larger blogs

**File I/O:**
- Synchronous file reads
- Single-threaded
- Direct filesystem access

## Current Medium Content

**Location:** `docs/medium/`

**Posts Available:**
1. c.doi.bio: Literate Molecules for Collaborative Structural Biology
2. (Maybe) The First Collaborative Website UI Built Specifically for ChatGPT Agent Mode
3. How I Vibe‑Coded a Molecular Metaverse in an Hour
4. AI Is Dead, Long Live CI(+AI)
5. Mia's Molecule Miracle
6. Three Sticks Woven Together: My Search for Two Co-Founders
7. Announcing Open Source for doi.bio's Node.js Core Infrastructure
8. From Salesforce to the Art Studio
9. From AI Project to Accidental Sales Superpower
10. Empowering Inductive Bio's Next-Generation Drug Discovery

**Format:**
- Already in markdown with frontmatter
- Have original URLs
- Ready to import

## What Works Well

✅ Simple, fast to use
✅ Markdown-based (portable, version-controllable)
✅ Works with Obsidian/Emacs editing
✅ Clean API design
✅ Gray-matter for frontmatter parsing
✅ "Quick blog" workflow is delightful

## What Needs Work

❌ No image uploads or asset management
❌ No editing UI
❌ No delete functionality
❌ No rich media (video, 3D viewers)
❌ Limited frontmatter metadata
❌ No caching or optimization
❌ No git integration
❌ Basic markdown rendering
