# Research: Blog System Enhancement Plan

**Date:** 2025-10-30
**Goal:** Extend blog-app to be a full-featured markdown blog with Obsidian/Emacs integration, images, 3D molecular viewers, and editing capabilities

## Design Philosophy

**Keep What Works:**
- ✅ Quick "blog this article" button workflow
- ✅ Markdown-first approach
- ✅ Obsidian/Emacs compatible files
- ✅ Simple, fast UX
- ✅ Git-backed storage

**Add What's Missing:**
- 📝 Full editing capabilities (create, update, delete)
- 🖼️ Image upload and asset management
- 🧬 Embedded 3D molecular viewers
- 🎨 Better markdown rendering
- 📚 Content organization (tags, categories)
- 🔗 Link management (internal + external)

## Architecture Enhancements

### 1. Enhanced Vault Structure

```
vault/
  blog/
    *.md                    # Blog posts (slug-based filenames)
    assets/                 # Media assets
      images/               # Uploaded images
        2025/               # Organized by year
          10/               # Then by month
            hero-image.png
      videos/               # Video files
      models/               # 3D molecular models
        *.pdb
        *.cif
      files/                # Other attachments
    .gitignore              # Ignore large binaries if needed
```

**Benefits:**
- Organized by date (easier to manage)
- Clear asset separation
- Works with git LFS for large files
- Compatible with Obsidian attachment folder settings

### 2. Enhanced Frontmatter Schema

**Current:**
```yaml
id: string
title: string
pubDate: string
author?: string
sourceUrl?: string
sourceFeed?: string
```

**Enhanced:**
```yaml
id: string                    # ULID
title: string                 # Post title
slug: string                  # URL-friendly slug (auto-generated)
pubDate: string               # Publication date (ISO 8601)
updatedDate?: string          # Last modified (ISO 8601)
author: string                # Author name (default: "sness23")
authorEmail?: string          # Author email
status: "draft" | "published"| "archived"  # Publication status
featuredImage?: string        # Path to hero image (relative to blog/)
excerpt?: string              # Short description/summary
tags?: string[]               # Tags (e.g., ["biotech", "ai", "molecules"])
categories?: string[]         # Categories (e.g., ["Technical", "Personal"])
sourceUrl?: string            # Original article URL (if imported)
sourceFeed?: string           # RSS feed name (if imported)
mediumUrl?: string            # Original Medium URL (if migrated)
enableMolecularViewer?: boolean  # Enable mol3d blocks
toc?: boolean                 # Show table of contents
readingTime?: number          # Estimated minutes (auto-calculated)
relatedPosts?: string[]       # IDs of related posts
seo?: object                  # SEO metadata
  description?: string
  keywords?: string[]
  ogImage?: string            # Open Graph image
```

**Validation:**
- Create `vault/_schemas/BlogPost.schema.json`
- Validate on publish/update
- Use AJV validator (already in codebase)

### 3. Enhanced API Endpoints

#### Existing (Keep)
- `GET /api/blog` - List all published posts
- `POST /api/blog/publish` - Quick publish from feed

#### New Endpoints

**Post Management:**
```typescript
// Get single post by ID or slug
GET /api/blog/:idOrSlug

// Create new draft post
POST /api/blog/drafts
Body: { title, content?, tags?, categories?, ... }

// Update existing post
PUT /api/blog/:id
Body: { title?, content?, tags?, status?, ... }

// Delete post (soft delete by default)
DELETE /api/blog/:id
Query: ?hard=true (for permanent deletion)

// Get drafts
GET /api/blog/drafts

// Get by tag
GET /api/blog/tags/:tag

// Get by category
GET /api/blog/categories/:category
```

**Asset Management:**
```typescript
// Upload image/asset
POST /api/blog/assets
Body: multipart/form-data with file
Returns: { url: "./assets/images/2025/10/filename.png" }

// List assets
GET /api/blog/assets

// Delete asset
DELETE /api/blog/assets/:path

// Optimize image (resize, compress)
POST /api/blog/assets/optimize
Body: { path, maxWidth?, quality? }
```

**Search & Discovery:**
```typescript
// Search posts by keyword
GET /api/blog/search?q=keyword

// Get all tags with counts
GET /api/blog/tags

// Get all categories with counts
GET /api/blog/categories

// Get related posts (by tags/content similarity)
GET /api/blog/:id/related
```

**Analytics:**
```typescript
// Track post view
POST /api/blog/:id/view

// Get post stats
GET /api/blog/:id/stats
Returns: { views, readTime, lastModified }
```

### 4. Enhanced Frontend Features

#### Read Mode (Current + Enhancements)
```tsx
// Current: Simple list view
// Enhanced: Rich blog layout

<BlogLayout>
  <Header>
    <Logo />
    <Search />
    <Navigation />
  </Header>

  <PostList>
    <FeaturedPost />  // Hero post with large image
    <PostGrid>
      <PostCard>
        <FeaturedImage />
        <Title />
        <Excerpt />
        <Meta>
          <Date />
          <ReadingTime />
          <Tags />
        </Meta>
      </PostCard>
    </PostGrid>
  </PostList>

  <Sidebar>
    <TagCloud />
    <RecentPosts />
    <Categories />
  </Sidebar>
</BlogLayout>
```

#### Edit Mode (New)
```tsx
<BlogEditor>
  <Toolbar>
    <Button>Save Draft</Button>
    <Button>Publish</Button>
    <Button>Preview</Button>
    <ToggleView>Split | Edit | Preview</ToggleView>
  </Toolbar>

  <EditorPane>
    <FrontmatterForm>
      <Input name="title" />
      <Input name="slug" />
      <TagInput name="tags" />
      <CategorySelect name="categories" />
      <ImageUpload name="featuredImage" />
      <Select name="status" options={["draft", "published"]} />
    </FrontmatterForm>

    <MarkdownEditor>
      <Textarea autoResize spellCheck />
      <ImageUploadButton />
      <InsertMolecularViewerButton />
    </MarkdownEditor>
  </EditorPane>

  <PreviewPane>
    <BlogPostRenderer>
      <RichMarkdown />
      <MolecularViewerBlocks />
    </BlogPostRenderer>
  </PreviewPane>
</BlogEditor>
```

#### Image Upload Flow
```
1. User clicks "Insert Image" or drags file
2. File uploads to POST /api/blog/assets
3. Server saves to vault/blog/assets/images/YYYY/MM/filename.ext
4. Server returns relative path: "./assets/images/2025/10/filename.png"
5. Editor inserts markdown: ![Alt text](./assets/images/2025/10/filename.png)
6. Preview shows rendered image
```

### 5. Markdown Rendering Enhancements

**Current:** Basic ReactMarkdown

**Enhanced:** Rich markdown with custom components

```tsx
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'          // Tables, strikethrough, task lists
import remarkMath from 'remark-math'        // Math notation
import rehypeKatex from 'rehype-katex'      // Render math
import rehypeHighlight from 'rehype-highlight'  // Syntax highlighting
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'

// Custom components
const components = {
  // Code blocks with syntax highlighting
  code({ node, inline, className, children, ...props }) {
    const match = /language-(\w+)/.exec(className || '')

    // Special handling for mol3d blocks
    if (match && match[1] === 'mol3d') {
      return <MolecularViewer script={String(children)} />
    }

    return !inline && match ? (
      <SyntaxHighlighter
        language={match[1]}
        PreTag="div"
        {...props}
      >
        {String(children).replace(/\n$/, '')}
      </SyntaxHighlighter>
    ) : (
      <code className={className} {...props}>
        {children}
      </code>
    )
  },

  // Enhanced image rendering
  img({ src, alt, ...props }) {
    return (
      <figure>
        <img
          src={resolveAssetPath(src)}
          alt={alt}
          loading="lazy"
          {...props}
        />
        {alt && <figcaption>{alt}</figcaption>}
      </figure>
    )
  },

  // Callout blocks (> Note: text)
  blockquote({ children }) {
    // Check if this is a callout
    const text = children[0]?.props?.children
    if (typeof text === 'string' && text.startsWith('Note:')) {
      return <Callout type="note">{children}</Callout>
    }
    return <blockquote>{children}</blockquote>
  }
}

<ReactMarkdown
  remarkPlugins={[remarkGfm, remarkMath]}
  rehypePlugins={[rehypeKatex, rehypeHighlight]}
  components={components}
>
  {markdown}
</ReactMarkdown>
```

### 6. Git Integration

**Auto-commit on publish:**
```typescript
// In api.ts after writing file
async function publishPost(post: BlogPost) {
  // Write markdown file
  const filePath = path.join(VAULT, 'blog', `${post.slug}.md`)
  fs.writeFileSync(filePath, matter.stringify(post.content, post.frontmatter))

  // Git commit
  await gitCommitAndPush({
    paths: [filePath],
    message: `blog: publish "${post.title}"`,
    vault: VAULT
  })

  return post
}

// On update
async function updatePost(id: string, updates: Partial<BlogPost>) {
  // Update file
  const filePath = findPostPath(id)
  // ... update logic ...

  // Git commit
  await gitCommitAndPush({
    paths: [filePath],
    message: `blog: update "${post.title}"`,
    vault: VAULT
  })
}
```

**Benefits:**
- Full version history
- Can revert changes
- See who edited what when
- Works with existing vault git setup

### 7. Search & Discovery

**Full-text search:**
```typescript
// Option 1: Simple grep-based search
function searchPosts(query: string): BlogPost[] {
  return posts.filter(post =>
    post.title.toLowerCase().includes(query.toLowerCase()) ||
    post.content.toLowerCase().includes(query.toLowerCase()) ||
    post.tags?.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
  )
}

// Option 2: Use existing Elasticsearch integration
import { searchDocuments } from './lib/elasticsearch.js'

async function searchPosts(query: string): Promise<BlogPost[]> {
  const results = await searchDocuments(query, { type: 'blog' })
  return results.map(hit => hit._source as BlogPost)
}
```

**Tag cloud:**
```typescript
function getTagCloud(): Array<{ tag: string; count: number }> {
  const tagCounts = new Map<string, number>()

  posts.forEach(post => {
    post.tags?.forEach(tag => {
      tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1)
    })
  })

  return Array.from(tagCounts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
}
```

### 8. Performance Optimizations

**Caching:**
```typescript
// In-memory cache for post list
let postCache: BlogPost[] | null = null
let cacheTime: number = 0
const CACHE_TTL = 5000 // 5 seconds

function getCachedPosts(): BlogPost[] {
  if (postCache && Date.now() - cacheTime < CACHE_TTL) {
    return postCache
  }

  postCache = loadPostsFromDisk()
  cacheTime = Date.now()
  return postCache
}

// Invalidate cache on write
function invalidateCache() {
  postCache = null
}
```

**File watching:**
```typescript
import chokidar from 'chokidar'

// Watch vault/blog for changes
const watcher = chokidar.watch(path.join(VAULT, 'blog', '*.md'))

watcher.on('change', (path) => {
  console.log(`Blog post changed: ${path}`)
  invalidateCache()
  // Broadcast to WebSocket clients
  broadcastUpdate({ type: 'blog_updated', path })
})
```

**Lazy loading:**
```tsx
// Frontend: Infinite scroll
function BlogList() {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(true)

  const loadMore = async () => {
    const newPosts = await fetch(`/api/blog?page=${page}&limit=10`)
    setPosts([...posts, ...newPosts])
    setPage(page + 1)
    setHasMore(newPosts.length === 10)
  }

  return (
    <InfiniteScroll
      dataLength={posts.length}
      next={loadMore}
      hasMore={hasMore}
    >
      {posts.map(post => <PostCard key={post.id} {...post} />)}
    </InfiniteScroll>
  )
}
```

## Implementation Phases

### Phase 1: Foundation (Week 1)
- [ ] Create enhanced frontmatter schema
- [ ] Add `PUT /api/blog/:id` endpoint
- [ ] Add `DELETE /api/blog/:id` endpoint
- [ ] Add `GET /api/blog/:id` endpoint
- [ ] Import Medium posts to vault/blog/
- [ ] Basic edit mode in frontend

### Phase 2: Assets (Week 1-2)
- [ ] Create `vault/blog/assets/` structure
- [ ] Implement `POST /api/blog/assets` (image upload)
- [ ] Add image upload button to editor
- [ ] Download and save Medium article images locally
- [ ] Update markdown rendering with proper image paths

### Phase 3: Rich Markdown (Week 2)
- [ ] Add remark-gfm, rehype-highlight plugins
- [ ] Implement syntax highlighting
- [ ] Add callout blocks
- [ ] Add table of contents generation
- [ ] Better code block rendering

### Phase 4: 3D Viewers (Week 2-3)
- [ ] Implement MolecularViewer component
- [ ] Detect mol3d code blocks
- [ ] Integrate Mol* or NGL viewer
- [ ] Support PDB/CIF file loading
- [ ] Add viewer controls (zoom, rotate, style)

### Phase 5: Polish (Week 3)
- [ ] Add search functionality
- [ ] Implement tag/category filtering
- [ ] Add post stats (views, reading time)
- [ ] Git auto-commit on publish
- [ ] Cache optimization
- [ ] Mobile responsive design

## Dependencies to Add

```json
{
  "dependencies": {
    "remark-gfm": "^4.0.0",
    "remark-math": "^6.0.0",
    "rehype-katex": "^7.0.0",
    "rehype-highlight": "^7.0.0",
    "react-syntax-highlighter": "^15.5.0",
    "chokidar": "^3.5.0",
    "multer": "^1.4.5-lts.1",
    "sharp": "^0.33.0",
    "molstar": "^4.0.0"
  },
  "devDependencies": {
    "@types/multer": "^1.4.11",
    "@types/react-syntax-highlighter": "^15.5.11"
  }
}
```

## Obsidian Integration Notes

**Works out of the box:**
- Markdown files with frontmatter ✅
- Image links with `![](./assets/...)` ✅
- Standard markdown syntax ✅

**Enhance with:**
- Wikilinks: `[[other-post]]` for internal links
- Dataview queries in sidebar
- Templates for new posts
- Hotkeys for quick publishing

**Obsidian vault settings:**
```yaml
# .obsidian/app.json (in vault/blog/)
{
  "attachmentFolderPath": "assets",
  "useMarkdownLinks": true,
  "newLinkFormat": "relative"
}
```

## Success Metrics

**User Experience:**
- ✅ Can publish article from feed in <5 seconds
- ✅ Can edit post in Obsidian and see changes immediately
- ✅ Can upload images with drag-and-drop
- ✅ Can embed 3D molecules with simple syntax
- ✅ Posts look beautiful (images, code, formatting)

**Technical:**
- ✅ All Medium posts migrated with images
- ✅ <500ms page load for blog list
- ✅ Git history for all changes
- ✅ No broken image links
- ✅ Mobile responsive

**Content:**
- ✅ 10+ posts imported from Medium
- ✅ Images displayed correctly
- ✅ Molecular viewer works on structural biology posts
- ✅ Search finds relevant posts
- ✅ Tags organize content well
