# Research: Obsidian & Emacs Workflow for Blog Editing

**Date:** 2025-10-30
**Goal:** Seamless blog post editing in Obsidian and Emacs with bidirectional sync

## Design Philosophy

**Write anywhere, publish everywhere:**
- ✅ Edit in Obsidian (visual + markdown)
- ✅ Edit in Emacs (pure markdown)
- ✅ Edit in blog-app UI (web)
- ✅ Files stay in sync automatically
- ✅ Git tracks all changes

**Obsidian-first approach:**
- Obsidian is the primary authoring environment
- Use Obsidian's linking, tagging, and organization
- Blog-app reads Obsidian-compatible markdown
- No proprietary formats

## Vault Structure for Obsidian

```
vault/
  blog/                         # Open as Obsidian vault
    *.md                        # Blog posts
    assets/                     # Attachments
      images/
      videos/
      models/
    _templates/                 # Obsidian templates
      blog-post.md              # New post template
      mol3d-post.md             # Template with molecular viewer
    .obsidian/                  # Obsidian settings
      app.json                  # Vault settings
      workspace.json            # Layout
      templates.json            # Template settings
      community-plugins.json    # Plugin list
```

## Obsidian Configuration

### Vault Settings

**File:** `vault/blog/.obsidian/app.json`

```json
{
  "attachmentFolderPath": "assets",
  "useMarkdownLinks": true,
  "newLinkFormat": "relative",
  "showFrontmatter": true,
  "promptDelete": true,
  "alwaysUpdateLinks": true,
  "strictLineBreaks": true,
  "spellcheck": true,
  "foldHeading": true,
  "foldIndent": true,
  "showLineNumber": false,
  "pdfExportSettings": {
    "pageSize": "A4",
    "landscape": false,
    "margin": "0",
    "downscalePercent": 100
  }
}
```

**Key settings explained:**
- `attachmentFolderPath: "assets"` - All images go to assets/
- `useMarkdownLinks: true` - Standard markdown links, not wikilinks for assets
- `newLinkFormat: "relative"` - Relative paths (./assets/image.png)
- `showFrontmatter: true` - Always show YAML frontmatter
- `alwaysUpdateLinks: true` - Auto-update when files move

### Templates

**File:** `vault/blog/_templates/blog-post.md`

```markdown
---
id: {{id}}
title: "{{title}}"
slug: {{slug}}
pubDate: {{date}}
updatedDate: {{date}}
author: sness23
status: draft
tags: []
categories: []
featuredImage:
excerpt:
enableMolecularViewer: false
---

# {{title}}

Write your introduction here...

## Section 1

Content...

## Conclusion

Summary...

---

**Related posts:**
-

**Tags:** {{tags}}
```

**File:** `vault/blog/_templates/mol3d-post.md`

```markdown
---
id: {{id}}
title: "{{title}}"
slug: {{slug}}
pubDate: {{date}}
author: sness23
status: draft
tags: [molecules, structural-biology]
categories: [Science]
enableMolecularViewer: true
---

# {{title}}

## Overview

Describe the molecular structure...

## 3D Visualization

```mol3d
load 1erm
style cartoon
color chain
```

## Analysis

Discuss the structure...
```

### Recommended Plugins

**Core workflow:**
1. **Templater** - Advanced templating (better than core templates)
2. **Dataview** - Query and list posts by tag/category
3. **Calendar** - Navigate posts by date
4. **Excalidraw** - Diagrams and sketches
5. **Admonition** - Callout boxes
6. **Table Editor** - Visual table editing

**Publishing workflow:**
7. **Git** - Commit changes directly from Obsidian
8. **Obsidian Publish** - Optional: sync to Obsidian Publish
9. **Advanced URI** - Deep linking to specific posts

**Install via Obsidian:**
Settings → Community plugins → Browse

### Templater Configuration

**File:** `vault/blog/.obsidian/plugins/templater-obsidian/templates/new-post.md`

```markdown
<%*
// Generate ULID
function ulid() {
  const time = Date.now()
  const random = Math.random().toString(36).substring(2, 15)
  return 'blg_' + time.toString(36) + random
}

// Generate slug
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

const title = await tp.system.prompt("Post title")
const slug = slugify(title)
const id = ulid()
const date = tp.date.now("YYYY-MM-DDTHH:mm:ssZ")
-%>
---
id: <% id %>
title: "<% title %>"
slug: <% slug %>
pubDate: <% date %>
updatedDate: <% date %>
author: sness23
status: draft
tags: []
categories: []
featuredImage:
excerpt:
---

# <% title %>

Start writing...
```

### Dataview Dashboards

**File:** `vault/blog/README.md` (Obsidian home page)

````markdown
# Blog Dashboard

## Recent Posts

```dataview
TABLE pubDate as "Published", status as "Status", tags as "Tags"
FROM ""
WHERE file.name != "README"
SORT pubDate DESC
LIMIT 10
```

## Drafts

```dataview
LIST
FROM ""
WHERE status = "draft" AND file.name != "README"
SORT file.mtime DESC
```

## By Tag

```dataview
TABLE length(rows) as "Count"
FROM ""
WHERE file.name != "README"
FLATTEN tags
GROUP BY tags
SORT length(rows) DESC
```

## By Category

```dataview
TABLE length(rows) as "Count"
FROM ""
WHERE file.name != "README"
FLATTEN categories
GROUP BY categories
SORT length(rows) DESC
```

## Posts with Molecular Viewers

```dataview
LIST
FROM ""
WHERE enableMolecularViewer = true
SORT pubDate DESC
```
````

## Emacs Configuration

### Markdown Mode Setup

**File:** `~/.emacs.d/init.el` (or `~/.config/emacs/init.el`)

```elisp
;; Markdown mode
(use-package markdown-mode
  :ensure t
  :mode (("README\\.md\\'" . gfm-mode)
         ("\\.md\\'" . markdown-mode)
         ("\\.markdown\\'" . markdown-mode))
  :init
  (setq markdown-command "pandoc"
        markdown-enable-math t
        markdown-enable-wiki-links t
        markdown-italic-underscore t
        markdown-asymmetric-header t
        markdown-fontify-code-blocks-natively t
        markdown-gfm-uppercase-checkbox t))

;; YAML mode for frontmatter
(use-package yaml-mode
  :ensure t
  :mode ("\\.ya?ml\\'")
  :hook (yaml-mode . (lambda ()
                       (define-key yaml-mode-map (kbd "RET") 'newline-and-indent))))

;; Auto-insert frontmatter for new blog posts
(use-package autoinsert
  :ensure nil
  :config
  (setq auto-insert-directory "~/.emacs.d/templates/")
  (setq auto-insert-query nil)
  (define-auto-insert
    '(markdown-mode . "Blog Post")
    ["blog-post.md" my/insert-blog-frontmatter])
  (auto-insert-mode 1))

(defun my/insert-blog-frontmatter ()
  "Insert blog post frontmatter template."
  (let* ((title (read-string "Post title: "))
         (slug (downcase (replace-regexp-in-string "[^a-z0-9]+" "-" title)))
         (id (format "blg_%s" (format-time-string "%s")))
         (date (format-time-string "%Y-%m-%dT%H:%M:%SZ")))
    (insert (format "---
id: %s
title: \"%s\"
slug: %s
pubDate: %s
updatedDate: %s
author: sness23
status: draft
tags: []
categories: []
---

# %s

" id title slug date date title))))

;; Live preview with grip (GitHub-flavored markdown)
(use-package grip-mode
  :ensure t
  :bind (:map markdown-mode-command-map
              ("g" . grip-mode)))

;; Org-like folding in markdown
(use-package outline-minor-mode
  :ensure nil
  :hook (markdown-mode . outline-minor-mode))
```

### Useful Emacs Keybindings

**Navigation:**
- `C-c C-n` - Next heading
- `C-c C-p` - Previous heading
- `C-c C-f` - Forward same level
- `C-c C-b` - Backward same level

**Editing:**
- `C-c C-s b` - Bold
- `C-c C-s i` - Italic
- `C-c C-s c` - Code
- `C-c C-l` - Insert link
- `C-c C-i` - Insert image

**Frontmatter:**
- `M-x yaml-mode` - Switch to YAML mode for frontmatter editing

### Custom Functions

```elisp
;; Publish blog post (change status to published)
(defun my/blog-publish ()
  "Change blog post status from draft to published."
  (interactive)
  (save-excursion
    (goto-char (point-min))
    (when (re-search-forward "^status: draft$" nil t)
      (replace-match "status: published")
      (let ((now (format-time-string "%Y-%m-%dT%H:%M:%SZ")))
        (when (re-search-forward "^updatedDate: .*$" nil t)
          (replace-match (format "updatedDate: %s" now))))
      (save-buffer)
      (message "Post published!"))))

;; Insert molecular viewer block
(defun my/blog-insert-mol3d ()
  "Insert mol3d code block."
  (interactive)
  (let ((pdb-id (read-string "PDB ID: ")))
    (insert (format "```mol3d
load %s
style cartoon
color chain
```\n" pdb-id))))

;; Generate slug from title
(defun my/blog-generate-slug ()
  "Generate slug from post title."
  (interactive)
  (save-excursion
    (goto-char (point-min))
    (when (re-search-forward "^title: \"\\(.*\\)\"$" nil t)
      (let* ((title (match-string 1))
             (slug (downcase (replace-regexp-in-string "[^a-z0-9]+" "-" title))))
        (when (re-search-forward "^slug: .*$" nil t)
          (replace-match (format "slug: %s" slug))
          (message "Slug updated: %s" slug))))))

;; Keybindings
(define-key markdown-mode-map (kbd "C-c p") 'my/blog-publish)
(define-key markdown-mode-map (kbd "C-c m") 'my/blog-insert-mol3d)
(define-key markdown-mode-map (kbd "C-c s") 'my/blog-generate-slug)
```

## File Watching & Auto-Sync

### Backend File Watcher

**File:** `src/api.ts` (add to existing)

```typescript
import chokidar from 'chokidar'

// Watch vault/blog for changes
const blogWatcher = chokidar.watch(path.join(VAULT, 'blog', '*.md'), {
  ignored: /(^|[\/\\])\../, // Ignore hidden files
  persistent: true,
  ignoreInitial: true
})

blogWatcher
  .on('add', path => {
    console.log(`[Blog] File added: ${path}`)
    invalidateCache()
    broadcastUpdate({ type: 'blog_added', path })
  })
  .on('change', path => {
    console.log(`[Blog] File changed: ${path}`)
    invalidateCache()
    broadcastUpdate({ type: 'blog_updated', path })
  })
  .on('unlink', path => {
    console.log(`[Blog] File deleted: ${path}`)
    invalidateCache()
    broadcastUpdate({ type: 'blog_deleted', path })
  })

// Broadcast to WebSocket clients
function broadcastUpdate(event: any) {
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(event))
    }
  })
}
```

### Frontend Auto-Reload

**File:** `blog-app/src/App.tsx`

```typescript
useEffect(() => {
  // Connect to WebSocket for live updates
  const ws = new WebSocket('ws://localhost:9600')

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data)

    if (data.type?.startsWith('blog_')) {
      console.log('Blog updated, reloading...')
      loadPosts() // Reload post list
    }
  }

  return () => ws.close()
}, [])
```

## Git Integration

### Obsidian Git Plugin

**Install:** Settings → Community plugins → "Obsidian Git"

**Configuration:**
```json
{
  "commitMessage": "blog: {{date}} update",
  "autoSaveInterval": 5,
  "autoPullInterval": 5,
  "autoPush": true,
  "pullBeforePush": true,
  "disablePush": false,
  "listChangedFilesInMessageBody": true
}
```

**Workflow:**
1. Edit post in Obsidian
2. Save (Cmd+S)
3. Plugin auto-commits every 5 minutes
4. Plugin auto-pushes to remote

### Emacs Magit

```elisp
;; Magit for git
(use-package magit
  :ensure t
  :bind (("C-x g" . magit-status)
         ("C-x M-g" . magit-dispatch)))

;; Auto-commit on save (optional)
(defun my/blog-auto-commit ()
  "Auto-commit blog changes."
  (when (string-match "/vault/blog/" buffer-file-name)
    (shell-command
     (format "cd %s && git add %s && git commit -m 'blog: update %s'"
             (file-name-directory buffer-file-name)
             (file-name-nondirectory buffer-file-name)
             (file-name-nondirectory buffer-file-name)))))

;; Enable for markdown files
(add-hook 'after-save-hook 'my/blog-auto-commit)
```

### Command-line Git

```bash
# In vault/blog directory
cd vault/blog

# Commit changes
git add *.md
git commit -m "blog: update posts"
git push

# Or use watch script
npm run blog:watch
```

**Package.json script:**
```json
{
  "scripts": {
    "blog:watch": "nodemon --watch vault/blog --ext md,png,jpg --exec 'git -C vault/blog add . && git -C vault/blog commit -m \"blog: auto-update\" && git -C vault/blog push || true'"
  }
}
```

## Workflow Examples

### Workflow 1: Quick Edit in Obsidian

1. Open `vault/blog` in Obsidian
2. Navigate to post via sidebar or search
3. Edit markdown
4. Add images via drag-drop (saved to assets/)
5. Save (Cmd+S)
6. Git plugin auto-commits and pushes
7. Blog-app receives WebSocket update
8. Frontend auto-reloads

**Time:** ~2 minutes from edit to live

### Workflow 2: New Post in Obsidian

1. Cmd+N (new note) in Obsidian
2. Select "Blog Post" template
3. Fill in title, tags, categories
4. Write content
5. Insert images via drag-drop
6. Insert mol3d blocks via snippet
7. Preview in reading mode
8. Change status to "published"
9. Save
10. Auto-commits via Git plugin

**Time:** ~5-10 minutes

### Workflow 3: Edit in Emacs

1. Open file: `emacs vault/blog/my-post.md`
2. Edit frontmatter (YAML mode)
3. Edit content (Markdown mode)
4. Preview with `M-x grip-mode`
5. Publish with `C-c p`
6. Commit with `C-x g` (Magit)

**Time:** ~3-5 minutes

### Workflow 4: Quick Publish from Feed (Existing)

1. Find article in feed reader app
2. Click "Blog this"
3. Article instantly published

**Time:** ~5 seconds

## Asset Management

### Images in Obsidian

**Drag-and-drop:**
1. Drag image into Obsidian editor
2. Image saved to `assets/images/YYYY/MM/`
3. Markdown link inserted: `![](./assets/images/2025/10/image.png)`
4. Works in blog-app immediately

**Paste from clipboard:**
1. Copy image to clipboard
2. Paste in Obsidian (Cmd+V)
3. Image saved and linked automatically

### Images in Emacs

**Using iimage-mode:**
```elisp
(use-package iimage
  :ensure nil
  :config
  (setq iimage-mode-image-regex-alist
        '(("\\.png\\'" . png)
          ("\\.jpe?g\\'" . jpeg)
          ("\\.gif\\'" . gif)))
  :hook (markdown-mode . iimage-mode))
```

**Manual insertion:**
```elisp
(defun my/blog-insert-image ()
  "Insert image link."
  (interactive)
  (let* ((file (read-file-name "Image file: " "assets/images/"))
         (alt (read-string "Alt text: ")))
    (insert (format "![%s](./%s)" alt file))))

(define-key markdown-mode-map (kbd "C-c i") 'my/blog-insert-image)
```

## Linking Between Posts

### Obsidian Wikilinks

**Internal links:**
```markdown
[[another-post]]
[[another-post|Custom Text]]
```

**Convert to markdown links for blog-app:**

Add to `src/api.ts`:
```typescript
function convertWikilinksToMarkdown(content: string): string {
  // [[slug]] → [slug](./slug.md)
  return content.replace(
    /\[\[([^\]|]+)(\|([^\]]+))?\]\]/g,
    (match, slug, _, text) => {
      const linkText = text || slug
      return `[${linkText}](./blog/${slug})`
    }
  )
}
```

### Emacs org-like Links

```elisp
(defun my/blog-insert-post-link ()
  "Insert link to another blog post."
  (interactive)
  (let* ((posts (directory-files "vault/blog" nil "\\.md$"))
         (post (completing-read "Link to post: " posts))
         (slug (file-name-sans-extension post))
         (text (read-string "Link text: " slug)))
    (insert (format "[%s](./blog/%s)" text slug))))

(define-key markdown-mode-map (kbd "C-c l") 'my/blog-insert-post-link)
```

## Sync Considerations

### Conflict Resolution

**If edited in multiple places simultaneously:**

1. Git will detect conflicts
2. Obsidian Git plugin shows conflict notification
3. Open file, resolve conflicts manually
4. Commit resolution

**Prevention:**
- Enable auto-pull in Obsidian Git (poll every 5 min)
- Always pull before editing in Emacs

### Frontmatter Validation

**Pre-commit hook:**

```bash
#!/bin/sh
# .git/hooks/pre-commit

# Validate blog post frontmatter
for file in vault/blog/*.md; do
  if ! node dist/index.js validate --file "$file"; then
    echo "Frontmatter validation failed: $file"
    exit 1
  fi
done
```

## Performance

**File watching:**
- Minimal CPU impact (chokidar is efficient)
- Only watches `*.md` files, not entire vault
- Debounced updates (300ms)

**WebSocket updates:**
- Instant notification to frontend
- No polling required
- Minimal bandwidth

**Git operations:**
- Auto-commit every 5 minutes (configurable)
- Batches multiple changes
- Only pushes if changes exist

## Best Practices

1. **Always pull before editing** (especially in Emacs)
2. **Use descriptive commit messages**
3. **Test frontmatter after editing** (run validator)
4. **Preview before publishing** (check formatting)
5. **Backup regularly** (git is your backup)
6. **Use templates** (consistent structure)
7. **Tag consistently** (aids discovery)
8. **Add alt text to images** (accessibility)

## Troubleshooting

**Images not showing in blog-app:**
- Check path is relative: `./assets/...`
- Verify file exists in vault
- Check file permissions

**Obsidian not auto-committing:**
- Check Git plugin settings
- Verify git credentials
- Check git status manually

**Emacs frontmatter broken:**
- Use YAML mode in frontmatter section
- Check indentation (2 spaces)
- Validate with `npm run validate:blog`

**File changes not syncing:**
- Restart API server
- Check file watcher logs
- Verify WebSocket connection

## Future Enhancements

1. **Obsidian plugin** - Custom plugin for blog publishing
2. **Emacs package** - Dedicated blog-mode
3. **Mobile editing** - Obsidian mobile → auto-sync
4. **Collaborative editing** - Multiple authors
5. **Version history UI** - Browse git history in blog-app
6. **Draft previews** - Preview URL before publishing
