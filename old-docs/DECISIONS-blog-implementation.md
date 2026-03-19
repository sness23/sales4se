# Blog Implementation Decisions

**Date:** 2025-10-30
**Status:** Finalized

## Overview

This document records the final decisions for implementing the enhanced blog system based on user feedback.

## 1. Molecular Viewer: Custom Molstar ⭐

**Decision:** Use custom molstar from `~/github/sness23/molstar0`

**Details:**
- Custom fork of Mol* v5.0.0 with enhanced AI integration
- Includes `smol-cli` - command-line interface with ChimeraX-style commands
- Has PyMOL-style command console (`smol` app)
- Built-in support for interactive REPL
- Tab completion and command history
- AI-enhanced features (details in custom fork)

**Integration approach:**
```json
{
  "dependencies": {
    "molstar": "file:../../../github/sness23/molstar0"
  }
}
```

**Benefits over standard Mol*:**
- Better AI integration (aligns with c.doi.bio vision)
- Command-line interface for scripting
- Enhanced interactivity
- Custom features for structural biology workflows

**Location:** `/home/sness/github/sness23/molstar0`

**Build system:**
- Uses esbuild for fast development
- Dual ESM/CommonJS output
- React-based UI components
- WebGL rendering with `mol-gl`

## 2. Image Storage: Download All Locally ✅

**Decision:** Download and store all images locally in vault

**Structure:**
```
vault/
  blog/
    assets/
      images/
        2025/
          10/
            post-slug-timestamp.webp
```

**Process:**
1. Extract Medium CDN URLs from markdown
2. Download images via axios
3. Optimize with sharp (resize to 1200px max, convert to WebP, 85% quality)
4. Save with organized path: `YYYY/MM/filename.webp`
5. Replace markdown URLs with relative paths

**Benefits:**
- Full control over assets
- Works offline
- Faster loading (optimized images)
- No dependency on Medium CDN
- Git-trackable

**Optimization strategy:**
- Max width: 1200px
- Format: WebP
- Quality: 85%
- File size limit: 500KB (reduce quality if needed)

## 3. Frontmatter Schema: Full Schema 📋

**Decision:** Use comprehensive metadata schema

**Schema:**
```yaml
---
id: string                    # ULID with blg_ prefix
title: string                 # Post title
slug: string                  # URL-friendly slug (auto-generated)
pubDate: string               # Publication date (ISO 8601)
updatedDate: string           # Last modified (ISO 8601)
author: string                # Default: "sness23"
authorEmail: string           # Author email
status: "published"           # Always published (no drafts)
featuredImage: string         # Path to hero image
excerpt: string               # Short description
tags: string[]                # Tags (e.g., ["biotech", "ai"])
categories: string[]          # Categories (auto-inferred + manual)
mediumUrl: string             # Original Medium URL (if imported)
sourceUrl: string             # Original source URL
sourceFeed: string            # Feed name (e.g., "Medium (@sness23)")
enableMolecularViewer: boolean # Enable mol3d blocks
toc: boolean                  # Show table of contents
readingTime: number           # Estimated minutes (auto-calculated)
relatedPosts: string[]        # IDs of related posts
seo:                          # SEO metadata
  description: string
  keywords: string[]
  ogImage: string
---
```

**Validation:**
- Create `vault/_schemas/BlogPost.schema.json`
- Use AJV validator (already in codebase)
- Validate on API operations
- Pre-commit git hook validation

**Category auto-inference:**
- Technical (has code blocks, technical keywords)
- Science (biotech, molecules, structural biology)
- Startup (business, fundraising, sales)
- Personal (first-person narrative, story)
- AI (artificial intelligence, ML, agents)

## 4. Git Workflow: Manual Commits Only 🚫 Auto-commit

**Decision:** No automatic commits, user controls git workflow

**Implementation:**
- Blog-app writes files immediately
- User commits manually via:
  - Command line: `git add vault/blog/ && git commit -m "..."`
  - Obsidian Git plugin (configured for manual trigger)
  - Emacs Magit
- API operations do NOT trigger git commits
- Worker does NOT commit on file changes

**Benefits:**
- User has full control
- Can batch multiple edits into one commit
- Can review changes before committing
- Meaningful commit messages
- Cleaner git history

**User workflows:**
```bash
# After editing in Obsidian or Emacs
cd vault/blog
git add .
git commit -m "blog: update molecular viewer post"
git push

# Or using Obsidian Git plugin
# Settings → Community plugins → Obsidian Git → Manual commit only
# Use Command Palette: "Git: Commit all changes"

# Or using Emacs Magit
# C-x g (magit-status)
# s (stage)
# c c (commit)
# P p (push)
```

## 5. Post Status: Publish Immediately ✨

**Decision:** All posts are published immediately (no draft workflow)

**Rationale:**
- Editing happens offline in Obsidian/Emacs
- User decides when to commit/push (that's the "publish" gate)
- Simpler workflow (no status field needed)
- Aligns with "offline-first" philosophy

**Implementation:**
```yaml
# Frontmatter
status: "published"  # Always this value
```

**Workflow:**
1. Write post in Obsidian/Emacs (not visible until committed)
2. Save file (exists in vault, but not in git)
3. Review in blog-app (reads from filesystem)
4. When satisfied, commit to git
5. Push to remote (now "published")

**Benefits:**
- Git is the draft system (uncommitted = draft)
- No need for separate draft/published logic
- Simple and clean
- Version control is built-in

## 6. Implementation Priority: The Right Order 🎯

**Phase 1: Import Medium Posts** (Week 1)
- Parse Medium markdown from `docs/medium/`
- Download all images locally
- Transform frontmatter to full schema
- Optimize images (WebP, 1200px max)
- Write to `vault/blog/`
- Generate slugs, IDs, reading times
- Infer categories and tags
- Validate all frontmatter

**Phase 2: Asset Management** (Week 1-2)
- Create `POST /api/blog/assets` endpoint
- Support image upload (multipart/form-data)
- Auto-organize by date (YYYY/MM)
- Optimize with sharp
- Return relative path for markdown
- Create asset cleanup utilities
- Add asset listing endpoint

**Phase 3: Molecular Viewer Integration** (Week 2-3)
- Link custom molstar from `~/github/sness23/molstar0`
- Create MolecularViewer React component
- Parse mol3d DSL (load, style, color, select, etc.)
- Integrate with markdown renderer
- Lazy load molstar (code splitting)
- Add viewer controls (reset, center, screenshot)
- Test with c.doi.bio post examples

**Phase 4: Lightweight Editing UI** (Week 3)
- Simple web-based editor (for quick fixes)
- Prefer Obsidian/Emacs for serious editing
- Basic markdown textarea
- Frontmatter form
- Image upload button
- Preview pane
- Save to filesystem (no git commit)
- Minimal UI, not a full editor

## 7. Quick "Blog This" Button: Keep As-Is ⚡

**Decision:** Keep existing one-click publish workflow

**Current behavior:**
- User clicks "Blog this" in feed reader
- Article instantly published to vault/blog/
- No review, no editing
- Appears in blog-app immediately

**Keep:**
- ✅ One-click publish
- ✅ Instant gratification
- ✅ No modal, no interruption
- ✅ Works from RSS feed articles

**Edit later:**
- Open in Obsidian
- Open in Emacs
- Use lightweight web editor (Phase 4)

**Rationale:**
- This workflow is loved (don't break it!)
- Fast capture > perfect content
- Can always refine later with full editing tools
- Obsidian/Emacs provide rich editing experience
- Web editor would never match Emacs anyway

## 8. Asset Organization: By Date 📅

**Decision:** Organize assets by date (YYYY/MM)

**Structure:**
```
vault/
  blog/
    assets/
      images/
        2025/
          05/  # May posts
            announcing-open-source-1683900000.webp
            announcing-open-source-hero.webp
          06/  # June posts
            mias-molecule-miracle-hero.webp
          10/  # October posts
            (new post images)
      videos/
        2025/
          10/
            demo.mp4
      models/
        2025/
          10/
            protein.pdb
```

**Naming convention:**
```
{post-slug}-{timestamp}.{ext}
or
{post-slug}-{descriptor}.{ext}
```

**Benefits:**
- Easy to find recent assets
- Automatic organization (no manual sorting)
- Clean directory structure
- Scales well over time
- Can clean up old assets by date

**Implementation:**
```typescript
const date = new Date()
const year = date.getFullYear()
const month = String(date.getMonth() + 1).padStart(2, '0')
const relativePath = `./assets/images/${year}/${month}/${filename}`
const fullPath = path.join(VAULT, 'blog', relativePath)
```

## Technology Stack Summary

**Frontend (blog-app):**
- React 18 + TypeScript + Vite
- Custom Molstar from `~/github/sness23/molstar0`
- ReactMarkdown with remark-gfm, rehype-highlight
- Sharp for image optimization
- Axios for image downloads

**Backend (src/api.ts):**
- Express endpoints (GET /api/blog, POST /api/blog/publish, etc.)
- Gray-matter for frontmatter parsing
- Multer for file uploads
- Chokidar for file watching
- WebSocket for live updates

**Storage:**
- Markdown files with YAML frontmatter
- Git-tracked vault
- Organized assets by date
- No database (filesystem is database)

**Validation:**
- AJV + JSON Schema
- Pre-commit hooks
- Frontmatter validation
- Link validation

**Development Tools:**
- Obsidian (primary authoring)
- Emacs (alternative authoring)
- Web editor (quick fixes)
- Git (version control)

## Success Criteria

**User Experience:**
- ✅ Can publish from feed in <5 seconds
- ✅ Can edit in Obsidian with full features
- ✅ Can edit in Emacs with full features
- ✅ Images work seamlessly
- ✅ 3D molecular viewers work
- ✅ Posts look beautiful

**Technical:**
- ✅ All 10 Medium posts imported with images
- ✅ Custom molstar integrated
- ✅ Offline editing works
- ✅ Git workflow smooth
- ✅ Fast page loads (<500ms)
- ✅ No broken links

**Content:**
- ✅ 10+ posts migrated
- ✅ All images optimized and local
- ✅ Molecular viewers on structural biology posts
- ✅ Rich formatting (code, tables, callouts)
- ✅ Search works
- ✅ Tags organize content

## Next Steps

1. Create implementation scripts:
   - `src/import-medium.ts` - Import Medium posts
   - `src/optimize-images.ts` - Optimize existing images
   - `src/validate-blog.ts` - Validate all posts

2. Extend API:
   - Add asset upload endpoint
   - Add asset listing endpoint
   - Add edit/delete endpoints

3. Integrate custom molstar:
   - Link to blog-app package.json
   - Create MolecularViewer component
   - Implement mol3d DSL parser

4. Create Obsidian setup:
   - Templates for new posts
   - Dataview dashboards
   - Configure attachment settings

5. Document workflows:
   - Quick publish from feed
   - Edit in Obsidian
   - Edit in Emacs
   - Git workflow

## References

- RESEARCH-blog-current-system.md - Current implementation
- RESEARCH-blog-enhancements-plan.md - Original enhancement plan
- RESEARCH-blog-medium-import.md - Medium import strategy
- RESEARCH-blog-molecular-viewers.md - Molecular viewer integration
- RESEARCH-blog-obsidian-emacs-workflow.md - Editing workflows
- Custom molstar: `/home/sness/github/sness23/molstar0`
