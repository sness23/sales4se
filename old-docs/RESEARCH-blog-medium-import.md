# Research: Medium Post Import Strategy

**Date:** 2025-10-30
**Source:** `docs/medium/` directory
**Target:** `vault/blog/` directory with assets

## Available Medium Posts

**Total:** 10 posts
**Date Range:** 2025-05-10 to 2025-08-12
**Author:** sness23
**Source:** Medium RSS feed

### Post Inventory

| Title | Date | Original URL | Has Tags |
|-------|------|--------------|----------|
| c.doi.bio: Literate Molecules | 2025-08-12 | medium.com/...14792551351d | No |
| First Collaborative Website UI for ChatGPT Agent Mode | 2025-07-25 | medium.com/...18ee851534fc | Yes |
| Vibe-Coded Molecular Metaverse | 2025-07-22 | medium.com/...9982341f5004 | No |
| AI Is Dead, Long Live CI(+AI) | 2025-07-22 | medium.com/...f90fd195a65b | No |
| Mia's Molecule Miracle | 2025-06-24 | medium.com/...506a0c8255d8 | No |
| Three Sticks Woven Together | 2025-05-13 | medium.com/...c58fdb5d34e6 | No |
| Announcing Open Source for doi.bio | 2025-05-12 | medium.com/...741cf0102a78 | No |
| From Salesforce to the Art Studio | 2025-05-12 | medium.com/...bd40e3be83f3 | No |
| From AI Project to Accidental Sales Superpower | 2025-05-11 | medium.com/...d975df2fcbc8 | No |
| Empowering Inductive Bio | 2025-05-10 | medium.com/...da10274e35e9 | No |

## Current Format Analysis

### Existing Frontmatter (docs/medium/)
```yaml
---
title: "Post Title"
date: 2025-08-12
original_url: https://medium.com/@sness23/...
categories: []
source: medium
author: sness23
---
```

**Example with tags:**
```yaml
---
title: "First Collaborative Website UI"
date: 2025-07-25
original_url: https://medium.com/@sness23/...
categories: []
source: medium
author: sness23
tags: biotechnology, techbio, chatgpt, collaboration, ai-agent
---
```

### Target Format (vault/blog/)
```yaml
---
id: 01JAXXX...                    # Generated ULID
title: "Post Title"
slug: "post-title"                # Generated from title
pubDate: 2025-08-12T00:00:00Z     # Converted to ISO 8601
updatedDate: 2025-10-30T12:00:00Z # Import timestamp
author: "sness23"
status: "published"
featuredImage: "./assets/images/2025/08/hero.png"  # If extracted
tags: ["biotech", "ai", "molecules"]
categories: ["Technical"]
mediumUrl: "https://medium.com/@sness23/..."  # Original URL
sourceUrl: "https://medium.com/@sness23/..."
sourceFeed: "Medium (@sness23)"
readingTime: 8                    # Calculated
---
```

## Import Process

### Step 1: Parse Existing Files

```typescript
interface MediumPost {
  title: string
  date: string
  original_url: string
  categories: string[]
  source: string
  author: string
  tags?: string[]
  content: string
}

function parseMediumPost(filepath: string): MediumPost {
  const raw = fs.readFileSync(filepath, 'utf-8')
  const { data, content } = matter(raw)
  return { ...data, content }
}
```

### Step 2: Transform to Target Format

```typescript
import { ulid } from 'ulidx'
import { slugify } from './index.js'

function transformToPost(medium: MediumPost): BlogPost {
  return {
    id: ulid(),
    title: medium.title,
    slug: slugify(medium.title),
    pubDate: new Date(medium.date).toISOString(),
    updatedDate: new Date().toISOString(),
    author: medium.author || 'sness23',
    status: 'published',
    tags: medium.tags ? medium.tags.split(',').map(t => t.trim()) : [],
    categories: inferCategories(medium.title, medium.content),
    mediumUrl: medium.original_url,
    sourceUrl: medium.original_url,
    sourceFeed: 'Medium (@sness23)',
    readingTime: calculateReadingTime(medium.content),
    content: medium.content
  }
}
```

### Step 3: Extract and Download Images

**Image patterns in Medium posts:**
```markdown
![](https://cdn-images-1.medium.com/max/1024/1*e_S3BzS15S_h4qXppgclOQ.png)
```

**Extraction logic:**
```typescript
import axios from 'axios'
import sharp from 'sharp'

async function extractImages(markdown: string, postSlug: string): Promise<string> {
  const imageRegex = /!\[(.*?)\]\((https:\/\/cdn-images-1\.medium\.com\/.*?)\)/g
  let match
  let updatedMarkdown = markdown

  while ((match = imageRegex.exec(markdown)) !== null) {
    const [fullMatch, alt, url] = match

    // Download image
    const response = await axios.get(url, { responseType: 'arraybuffer' })
    const buffer = Buffer.from(response.data)

    // Optimize with sharp
    const optimized = await sharp(buffer)
      .resize(1200, null, { withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer()

    // Save to vault
    const date = new Date()
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const filename = `${postSlug}-${Date.now()}.webp`
    const relativePath = `./assets/images/${year}/${month}/${filename}`
    const fullPath = path.join(VAULT, 'blog', relativePath)

    fs.mkdirSync(path.dirname(fullPath), { recursive: true })
    fs.writeFileSync(fullPath, optimized)

    // Replace URL in markdown
    updatedMarkdown = updatedMarkdown.replace(
      fullMatch,
      `![${alt}](${relativePath})`
    )
  }

  return updatedMarkdown
}
```

### Step 4: Write to Vault

```typescript
async function importMediumPost(filepath: string): Promise<void> {
  // Parse
  const medium = parseMediumPost(filepath)

  // Transform
  const post = transformToPost(medium)

  // Extract and download images
  const contentWithLocalImages = await extractImages(post.content, post.slug)
  post.content = contentWithLocalImages

  // Write to vault
  const filename = `${post.slug}.md`
  const destPath = path.join(VAULT, 'blog', filename)
  const markdown = matter.stringify(post.content, post)
  fs.writeFileSync(destPath, markdown, 'utf-8')

  console.log(`✓ Imported: ${post.title}`)
}
```

### Step 5: Bulk Import Script

```typescript
// src/import-medium.ts

import fs from 'fs'
import path from 'path'

const MEDIUM_DIR = path.join(process.cwd(), 'docs/medium')

async function importAll() {
  const files = fs.readdirSync(MEDIUM_DIR)
    .filter(f => f.endsWith('.md') && f !== 'README.md')

  console.log(`Found ${files.length} Medium posts to import`)

  for (const file of files) {
    const filepath = path.join(MEDIUM_DIR, file)
    try {
      await importMediumPost(filepath)
    } catch (error) {
      console.error(`✗ Failed to import ${file}:`, error)
    }
  }

  console.log(`\n✓ Import complete!`)
}

importAll()
```

**Run with:**
```bash
npm run import:medium
# or
tsx src/import-medium.ts
```

## Category Inference Logic

Since most posts don't have categories, infer from content:

```typescript
function inferCategories(title: string, content: string): string[] {
  const categories: string[] = []

  // Technical indicators
  if (
    /\b(code|programming|typescript|api|database)\b/i.test(title + content) ||
    /```/.test(content)  // Has code blocks
  ) {
    categories.push('Technical')
  }

  // Biotech/Science indicators
  if (
    /\b(molecule|protein|structural biology|drug discovery|biotech)\b/i.test(title + content)
  ) {
    categories.push('Science')
  }

  // Startup/Business indicators
  if (
    /\b(startup|founder|sales|business|fundraising)\b/i.test(title + content)
  ) {
    categories.push('Startup')
  }

  // Personal/Story indicators
  if (
    /\b(my|journey|story|experience|learned)\b/i.test(title) ||
    /first person narrative/i.test(content)
  ) {
    categories.push('Personal')
  }

  // AI/ML indicators
  if (
    /\b(ai|artificial intelligence|machine learning|chatgpt|claude)\b/i.test(title + content)
  ) {
    categories.push('AI')
  }

  return categories.length > 0 ? categories : ['General']
}
```

## Reading Time Calculation

```typescript
function calculateReadingTime(markdown: string): number {
  // Strip code blocks and frontmatter
  const content = markdown
    .replace(/^---[\s\S]*?---/, '')
    .replace(/```[\s\S]*?```/g, '')

  // Count words
  const words = content.trim().split(/\s+/).length

  // Average reading speed: 200 words per minute
  const minutes = Math.ceil(words / 200)

  return minutes
}
```

## Special Handling: Molecular Viewer Posts

**Posts with embedded molecules:**
1. "c.doi.bio: Literate Molecules" - Has mol3d examples
2. "Vibe-Coded Molecular Metaverse" - Has 3D content

**Additional processing:**
```typescript
function hasMolecularContent(content: string): boolean {
  return /```mol3d/i.test(content) ||
         /\b(PDB|protein|structure|molecule viewer)\b/i.test(content)
}

function transformMediumPost(medium: MediumPost): BlogPost {
  const post = transformToPost(medium)

  // Enable molecular viewer if content has mol3d blocks
  if (hasMolecularContent(medium.content)) {
    post.enableMolecularViewer = true
  }

  return post
}
```

## Handling Edge Cases

### Missing Dates
```typescript
// Use file modification time as fallback
if (!post.pubDate) {
  const stats = fs.statSync(filepath)
  post.pubDate = stats.mtime.toISOString()
}
```

### Duplicate Slugs
```typescript
function ensureUniqueSlug(slug: string): string {
  const existing = path.join(VAULT, 'blog', `${slug}.md`)
  if (!fs.existsSync(existing)) {
    return slug
  }

  // Append number
  let counter = 2
  while (fs.existsSync(path.join(VAULT, 'blog', `${slug}-${counter}.md`))) {
    counter++
  }
  return `${slug}-${counter}`
}
```

### Image Download Failures
```typescript
async function extractImages(markdown: string, postSlug: string): Promise<string> {
  // ... extraction logic ...

  try {
    const response = await axios.get(url, {
      responseType: 'arraybuffer',
      timeout: 10000
    })
    // ... save image ...
  } catch (error) {
    console.warn(`⚠ Failed to download image: ${url}`)
    // Keep original URL as fallback
    return markdown
  }
}
```

### Large Images
```typescript
// Optimize all images to reasonable sizes
const optimized = await sharp(buffer)
  .resize(1200, null, {
    withoutEnlargement: true,
    fit: 'inside'
  })
  .webp({ quality: 85 })
  .toBuffer()

// Limit file size
if (optimized.length > 500 * 1024) { // > 500KB
  // Reduce quality
  const smaller = await sharp(buffer)
    .resize(800, null, { withoutEnlargement: true })
    .webp({ quality: 70 })
    .toBuffer()
  return smaller
}
```

## Git Integration

**Commit imported posts:**
```typescript
import { execSync } from 'child_process'

async function commitImportedPosts() {
  try {
    execSync('git add vault/blog/', { cwd: VAULT })
    execSync('git commit -m "blog: import 10 posts from Medium"', { cwd: VAULT })
    execSync('git push', { cwd: VAULT })
    console.log('✓ Changes committed to git')
  } catch (error) {
    console.error('⚠ Git commit failed:', error)
  }
}
```

## Validation After Import

```typescript
async function validateImport() {
  const blogDir = path.join(VAULT, 'blog')
  const files = fs.readdirSync(blogDir).filter(f => f.endsWith('.md'))

  console.log(`\nValidation Report:`)
  console.log(`Total posts: ${files.length}`)

  let errors = 0
  for (const file of files) {
    const filepath = path.join(blogDir, file)
    const content = fs.readFileSync(filepath, 'utf-8')
    const { data } = matter(content)

    // Check required fields
    const required = ['id', 'title', 'slug', 'pubDate', 'author', 'status']
    const missing = required.filter(field => !data[field])

    if (missing.length > 0) {
      console.error(`✗ ${file}: Missing fields: ${missing.join(', ')}`)
      errors++
    }

    // Check for broken image links
    const images = content.match(/!\[.*?\]\((.*?)\)/g) || []
    for (const img of images) {
      const match = img.match(/!\[.*?\]\((.*?)\)/)
      if (match && match[1].startsWith('./assets/')) {
        const imgPath = path.join(blogDir, match[1])
        if (!fs.existsSync(imgPath)) {
          console.error(`✗ ${file}: Missing image: ${match[1]}`)
          errors++
        }
      }
    }
  }

  if (errors === 0) {
    console.log(`✓ All posts valid!`)
  } else {
    console.error(`✗ Found ${errors} errors`)
  }
}
```

## Package.json Scripts

```json
{
  "scripts": {
    "import:medium": "tsx src/import-medium.ts",
    "validate:blog": "tsx src/validate-blog.ts"
  }
}
```

## Expected Results

**After import:**
```
vault/
  blog/
    c-doi-bio-literate-molecules.md
    first-collaborative-website-ui.md
    vibe-coded-molecular-metaverse.md
    ai-is-dead-long-live-ci-ai.md
    mia-s-molecule-miracle.md
    three-sticks-woven-together.md
    announcing-open-source-for-doi-bio.md
    from-salesforce-to-art-studio.md
    from-ai-project-to-sales-superpower.md
    empowering-inductive-bio.md
    assets/
      images/
        2025/
          05/
            (images from May posts)
          06/
            (images from June posts)
          07/
            (images from July posts)
          08/
            (images from August posts)
```

**Statistics:**
- 10 posts imported
- ~15-30 images downloaded and optimized
- All frontmatter validated
- Git history preserved
- Original URLs linked

## Future Enhancements

**Incremental updates:**
```typescript
// Check if post already exists
function isAlreadyImported(mediumUrl: string): boolean {
  const posts = loadAllPosts()
  return posts.some(p => p.mediumUrl === mediumUrl)
}

// Update existing post if Medium version changed
async function syncMediumPost(mediumUrl: string) {
  // Fetch latest from Medium
  // Compare with local version
  // Update if changed
}
```

**Preserve Medium comments:**
```typescript
// Could scrape or use Medium API (if available)
// Store in separate comments/ directory
// Link to posts via ID
```

**SEO metadata:**
```typescript
// Extract from Medium's meta tags
// Add to frontmatter
post.seo = {
  description: extractMetaDescription(mediumHtml),
  keywords: post.tags,
  ogImage: post.featuredImage
}
```
