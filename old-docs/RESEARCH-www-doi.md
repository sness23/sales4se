# WWW-App Research: Architecture and Integration Analysis

**Date**: 2025-10-25
**Purpose**: Deep dive into www-app architecture to understand how it works and plan integration with the existing doibio server setup.

## Executive Summary

www-app is a lightweight Express-based markdown content server that uses **subdomain-based virtual hosting** to serve markdown content from vault directories. It shares the "vault" concept with the main doibio project but uses vaults fundamentally differently:

- **doibio vault**: Event-sourced CRM system with entity-type directories (accounts/, contacts/, etc.)
- **www-app vaults**: Subdomain-specific content directories (vaults/sness/, vaults/esm/, etc.)

The app converts markdown files to HTML using Showdown with custom wiki-link extensions and serves them through Handlebars templates with multiple layout options.

---

## Architecture Overview

### Technology Stack

```
Express.js (Node.js web server)
├── vhost (virtual hosting for subdomains)
├── express-handlebars (templating)
├── showdown (markdown → HTML conversion)
└── Security: 100KB file limit, chunked reading
```

**Port**: 3000 (runs independently)

### Core Components

#### 1. **server.js** - Main Application Entry Point

```javascript
// Virtual hosting setup
app.use(vhost('*.doi.bio', subdomain_app));  // Catches all subdomains
app.use(vhost('doi.bio', subdomain_app));    // Root domain

// Example route handling
app.get('*', (req, res) => {
  const host = subdomainHelper.getHost(req);           // e.g., "sness"
  const basePath = subdomainHelper.getBasePath(req, host);  // e.g., "vaults/sness/"
  const filePath = subdomainHelper.getFilePath(req, basePath);  // e.g., "vaults/sness/alphafold3.md"

  processRequest(res, path.join(__dirname, filePath), req, host);
});
```

**Key Features**:
- Virtual hosting routes subdomains to different vault directories
- Handlebars view engine with 3 layouts: `main`, `ads`, `paper`
- Static file serving for CSS, images, videos, PDFs, etc.
- Serves on port 3000

#### 2. **subdomainHelper.js** - Subdomain to Vault Mapping

Maps subdomains to vault directories:

```javascript
function getBasePath(req, host) {
  if (req.hostname == "sness.doi.bio") {
    return "vaults/sness/";
  } else if (req.hostname == "mchr1.doi.bio") {
    return "vaults/mchr1/";
  } else if (host == 'root') {
    return "vaults/doi/";  // Root domain content
  } else {
    return "vaults/" + host + "/";  // Generic subdomain mapping
  }
}

function getFilePath(req, basePath) {
  let myp = req.path;
  let my0 = decodeURIComponent(myp).substring(1);
  let filePath = basePath + (my0 === "" ? "index" : my0);

  // Only append .md if no extension found
  const hasExtension = /\.[a-zA-Z0-9]+$/.test(filePath);
  return hasExtension ? filePath : filePath + '.md';
}
```

**Behavior**:
- `sness.doi.bio/alphafold3` → `vaults/sness/alphafold3.md`
- `doi.bio/about` → `vaults/doi/about.md`
- `esm.doi.bio/` → `vaults/esm/index.md`
- Supports direct file paths with extensions (PDF, JSON, etc.)

#### 3. **requestProcessor.js** - Request Handling Logic

Determines how to serve files based on type:

```javascript
function processRequest(res, absolutePath, req, host) {
  // Static files (images, videos, PDFs, etc.) served directly
  const staticExtensions = [
    '.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.ico',
    '.html', '.css', '.js',
    '.woff', '.woff2', '.ttf', '.otf', '.eot',
    '.pdf', '.json',
    '.mp4', '.webm', '.ogg', '.mkv', '.avi', '.mov',
    '.pdb', '.cif', '.mol', '.sdf', '.xyz',  // Molecular data!
    '.csv', '.tsv', '.xml', '.zip', '.gz', '.tar',
    '.txt', '.log'
  ];

  if (isStaticFile) {
    return res.sendFile(absolutePath);
  }

  // Prefer .html over .md if exists
  if (absolutePath.endsWith('.md')) {
    const htmlPath = absolutePath.replace(/\.md$/, '.html');
    if (fs.existsSync(htmlPath)) {
      return res.sendFile(htmlPath);
    }
  }

  // .ads.md files use special layout
  if (absolutePath.endsWith('.ads.md')) {
    layout = 'ads';
    view = 'adshow';
  }

  // Convert markdown and render
  let out = getMarkdownFile(absolutePath);
  res.render(view, {
    content: out,
    title: req.path,
    host: host,
    display_host: host != "root" && host != "doi" ? host : "",
    iframeUrl: req.path + ".ads",
    layout: layout
  });
}
```

**Special Handling**:
- `.ads.md` files use `ads` layout and `adshow` view (for sidebar content)
- Static files bypass markdown processing
- HTML fallback: if `file.html` exists, serve it instead of `file.md`
- 404 returns empty space (` `)

#### 4. **contentHelper.js** - Secure File Reading

Reads markdown files with security constraints:

```javascript
const MAXSIZE = 100000;   // 100KB max file size
const CHUNK_SIZE = 8192;  // 8KB chunks for streaming

function getMarkdownFile(absolutePath) {
  // Check file size first
  if (stats.size > MAXSIZE) {
    console.warn(`File too large: ${stats.size} bytes`);
    return false;
  }

  // Read in chunks
  while (totalBytesRead < MAXSIZE && totalBytesRead < stats.size) {
    // Read 8KB chunk
    // Check for special delimiter: 42 dashes ("------------------------------------------")
    // If found, stop reading and return content before delimiter
    if (line.trim() === '-'.repeat(42)) {
      return converter.makeHtml(processedData);
    }
  }

  return converter.makeHtml(processedData);
}
```

**Security Features**:
- **File size limit**: 100KB maximum (prevents DoS)
- **Chunked reading**: 8KB chunks (memory efficient)
- **Special delimiter**: `------------------------------------------` (42 dashes) truncates content
- Returns `false` if file doesn't exist or is too large

#### 5. **converter.js** - Markdown Processing with Custom Extensions

Showdown converter with three custom extensions:

```javascript
// Extension 1: Same link text - [[page]] → <a href="/page">page</a>
const sameLinkTextExtension = {
  type: 'lang',
  regex: /\[\[([^\|\]]+)\]\]/g,
  replace: '<a href="/$1">$1</a>',
};

// Extension 2: Different link text - [[page|text]] → <a href="/page">text</a>
const differentLinkTextExtension = {
  type: 'lang',
  regex: /\[\[([^\|]+)\|([^\]]+)\]\]/g,
  replace: '<a href="/$1">$2</a>',
};

// Extension 3: Video embedding - ![title](url) → responsive iframe
const videoExtension = {
  type: 'lang',
  regex: /!\[([^\]]+)\]\(([^)]+)\)/g,
  replace: '<p>$1</p>\n<iframe class="responsive-video" width="560" height="315" src="$2" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>',
}

const converter = new showdown.Converter({
  extensions: [videoExtension, sameLinkTextExtension, differentLinkTextExtension],
});
```

**Extension Processing Order**:
1. **Video extension first** (prevents wiki-link regex from matching video syntax)
2. **Same link text** (simpler pattern)
3. **Different link text** (more complex pattern)

**Examples**:
- `[[alphafold3]]` → `<a href="/alphafold3">alphafold3</a>`
- `[[josh_abramson|Josh Abramson]]` → `<a href="/josh_abramson">Josh Abramson</a>`
- `![ESM3 Demo](https://youtube.com/...)` → Responsive iframe embed

---

## Vault Structure

### Subdomain-Based Organization

```
www-app/vaults/
├── doi/              # Root domain content (doi.bio)
│   ├── index.md
│   ├── about.md
│   ├── papers.md
│   ├── platform.md
│   └── contact.md
├── sness/            # sness.doi.bio content
│   ├── index.md
│   └── ...
├── mchr1/            # mchr1.doi.bio content
│   └── ...
└── esm/              # esm.doi.bio content (scientific papers)
    ├── alphafold3.md
    ├── alphafold3.ads.md  # Sidebar content
    ├── alphafold3.refs.md
    ├── esm3.md
    ├── josh_abramson.md   # Author pages
    ├── alexander_rives.md
    ├── evolutionaryscale.md
    └── esm3/              # Subdirectories supported
        ├── esm3.a1.full.md
        └── ...
```

### Content File Examples

**Main content** (`alphafold3.md`):
```markdown
Accurate structure prediction of biomolecular interactions with AlphaFold3

# Source
[[10.1038/s41586-024-07487-w]]

# Authors
[[josh_abramson|Josh Abramson]] ^ 17 `Core Contributor, [[google_deepmind|Google DeepMind]], [[london|London]], UK.`
[[jonas_adler|Jonas Adler]] ^ 17 `Core Contributor, [[google_deepmind|Google DeepMind]], [[london|London]], UK.`
...
```

**Sidebar content** (`alphafold3.ads.md`):
```markdown
[[evolutionaryscale|EvolutionaryScale.ai]] ad

[[isomorphic_labs|Isomorphic Labs]]
```

**Key Characteristics**:
- Heavy use of `[[wiki_links]]` for cross-referencing
- Author/entity pages with metadata
- `.ads.md` files provide related content for sidebars
- Supports nested directories (e.g., `esm3/` subdirectory)

---

## Templating System

### Layouts

#### 1. **main.handlebars** - Default Layout

Full-featured layout with navigation, footer, search, and sidebar iframe:

```handlebars
<!DOCTYPE html>
<html lang="en">
  <head>
    <title>doi.bio {{#if display_host}}{{display_host}} - {{/if}}{{title}}</title>
    <link rel="stylesheet" type="text/css" href="/css/style.css">
  </head>
  <body>
    <!-- Navigation bar with doi.bio branding -->
    <nav class="navbar">
      <a href="/" class="nav-logo">doi.bio{{#if display_host}}<span class="nav-subdomain">/{{display_host}}</span>{{/if}}</a>
      <div class="nav-links">
        <a href="/about">About</a>
        <a href="/papers">Papers</a>
        <a href="/platform">Platform</a>
        <a href="/contact">Contact</a>
      </div>
    </nav>

    <!-- Main content area -->
    <main class="main-content">
      {{{body}}}  <!-- Rendered view content -->

      <!-- Search form (Google or direct URL) -->
      <div class="search-container">
        <form action="https://www.google.com/search" method="GET">
          <input type="text" id="search-query" name="q" placeholder="Search or enter URL...">
        </form>
      </div>
    </main>

    <!-- Sidebar iframe for .ads content -->
    <div class="iframe-container">
      <iframe src="{{iframeUrl}}"></iframe>  <!-- e.g., /alphafold3.ads -->
    </div>

    <!-- Footer with branding and links -->
    <footer class="footer">
      <div class="footer-brand">
        <div class="footer-logo">doi.bio</div>
        <p>Intelligence Augmentation for Molecular Discovery</p>
      </div>
      <!-- ... -->
    </footer>

    <script>
      // Esc key focuses search box
      document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
          document.getElementById('search-query').focus();
        }
      });

      // Support direct URL navigation
      function handleSearch(event) {
        const query = input.value.trim();
        if (query.startsWith('http://') || query.startsWith('https://')) {
          window.location.href = query;
          return false;
        }
        return true;  // Let Google search happen
      }
    </script>
  </body>
</html>
```

**Features**:
- Navigation bar with subdomain indicator
- Sidebar iframe for related content (`.ads` files)
- Google search with direct URL support (type URL, press Enter)
- Esc key focuses search box
- Footer with branding

#### 2. **ads.handlebars** - Sidebar Layout

Minimal layout for iframe sidebar content:

```handlebars
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>doi.bio {{host}}</title>
    <link rel="stylesheet" type="text/css" href="/css/adsstyle.css">
  </head>
  <body>
    {{{body}}}
    <script>
      // Make links in iframe update parent window
      const links = document.querySelectorAll('a');
      links.forEach(link => {
        link.addEventListener('click', function(event) {
          event.preventDefault();
          window.parent.location.href = this.href;
        });
      });
    </script>
  </body>
</html>
```

**Features**:
- Minimal chrome (no nav/footer)
- Custom stylesheet (`adsstyle.css`)
- JavaScript makes links update parent window (breaks out of iframe)

#### 3. **paper.handlebars** - Academic Paper Layout

*Not examined in detail, but exists for specialized paper presentation*

### Views

#### **showdown.handlebars** - Default View

```handlebars
<h1>
<a href="https://{{display_host}}.doi.bio">{{display_host}}</a>{{#if display_host}}.{{/if}}<a href="https://doi.bio">doi.bio</a>{{title}}</h1>

{{{content}}}
```

**Output Example**:
```html
<h1><a href="https://esm.doi.bio">esm</a>.<a href="https://doi.bio">doi.bio</a>/alphafold3</h1>
<!-- Rendered markdown content -->
```

#### **adshow.handlebars** - Ads View

```handlebars
{{{content}}}
```

Just the raw content (no heading wrapper).

---

## Comparison with Doibio Vault

### Similarities

| Aspect | www-app vaults | doibio vault |
|--------|---------------|--------------|
| **Storage** | Markdown files | Markdown files (+ SQLite) |
| **Links** | `[[wiki_links]]` | `[[folder/slug]]` |
| **Organization** | Directory-based | Directory-based |
| **Git-backed** | (Presumed) | Yes (tracked in git) |
| **Content-first** | Yes | Yes (event-sourced projection) |

### Fundamental Differences

| Aspect | www-app vaults | doibio vault |
|--------|---------------|--------------|
| **Purpose** | **Content publishing** (papers, docs, wikis) | **CRM data** (accounts, contacts, deals) |
| **Organization** | **Subdomain-based** (`vaults/sness/`, `vaults/esm/`) | **Entity-type-based** (`accounts/`, `contacts/`, `opportunities/`) |
| **Schema** | Freeform markdown | JSON Schema validated frontmatter |
| **IDs** | None (slug-based routing) | ULID with type prefixes (`acc_`, `con_`, `opp_`) |
| **Data Source** | Direct file editing | Event-sourced (immutable event log) |
| **Database** | None | SQLite projection (`vault/crm.db`) |
| **Validation** | None | AJV + git hooks |
| **API** | Static file serving | REST API + WebSocket (port 9500) |
| **Processing** | Showdown markdown → HTML | `gray-matter` + SQLite sync |
| **Automation** | None | Worker process syncs events → markdown + DB |

### Key Insight

**www-app vaults** are for **human-edited content** (papers, wikis, documentation) served as a static website.

**doibio vault** is for **machine-generated CRM data** with strict schemas, validation, and two-way sync (markdown ↔ SQLite).

They solve different problems despite using similar "vault" terminology.

---

## Integration Opportunities

### 1. **Serve www-app Content Through Doibio API**

Currently:
- www-app: Port 3000 (Express + vhost)
- doibio: Port 9500 (API) + multiple frontend apps (9100-9112)

**Option A: Proxy Pattern**
```javascript
// In doibio src/api.ts
app.use('/docs/*', proxy('http://localhost:3000'));
```

**Option B: Shared Express Instance**
- Run both doibio API and www-app subdomain routing on same Express server
- Use vhost for `*.doi.bio` subdomains (www-app)
- Use regular routes for `/api/*` (doibio API)

### 2. **Unified Vault Storage**

Create `vault/www/` directory for www-app content:
```
vault/
  _schemas/           # CRM schemas
  _logs/              # Event log
  accounts/           # CRM entities
  contacts/
  opportunities/
  www/                # ← NEW: www-app content
    doi/
    sness/
    esm/
  crm.db              # CRM database
```

**Benefits**:
- Single git repo for all content
- Unified backup/version control
- Potential for cross-referencing (CRM → docs)

### 3. **React Wrapper for Markdown Content**

www-app currently uses Handlebars for templating. Could wrap in React:

**Architecture**:
```
React App (Vite)
├── Markdown Fetcher (API call to doibio)
├── Showdown Converter (client-side)
├── React Router (subdomain-aware routing)
└── React Components (nav, sidebar, footer)
```

**Benefits**:
- Modern SPA experience
- Client-side routing (faster navigation)
- Reusable React components across all doibio apps
- State management for search, navigation, etc.

**Challenges**:
- Need to serve markdown content via API
- Client-side wiki-link resolution
- SEO considerations (SSR? Static generation?)

### 4. **CRM Integration Features**

Link CRM entities to documentation:

**Example**: Account page with knowledge base link
```yaml
---
id: acc_01ABC
type: account
name: "EvolutionaryScale AI"
docs_subdomain: "esm"
docs_page: "evolutionaryscale"
---
```

**Use Cases**:
- Link accounts to technical documentation
- Embed docs in CRM UI (iframe or React component)
- Track which docs are viewed by which accounts
- Generate docs from CRM data (product catalogs, case studies)

---

## Technical Considerations

### Security

**www-app Security Features** (Good):
- ✅ File size limit (100KB)
- ✅ Chunked reading (8KB chunks)
- ✅ Subdomain isolation (vaults separated by directory)

**Potential Issues**:
- ⚠️ No path traversal validation (relies on subdomain mapping)
- ⚠️ Direct file serving (could expose unexpected files)
- ⚠️ No authentication (all content public)

**Recommendations for Integration**:
1. Add path traversal protection (`path.normalize()` + validation)
2. Whitelist file extensions for direct serving
3. Optional: Add authentication middleware for private vaults
4. Rate limiting for API endpoints

### Performance

**www-app Approach**:
- Reads files on every request (no caching)
- 8KB chunked reading (memory efficient)
- No database (simple, but limited query capability)

**doibio Approach**:
- Worker syncs markdown → SQLite (enables queries)
- API queries SQLite (fast)
- Markdown files are projection (human-readable, git-tracked)

**Optimization Options**:
1. **In-memory cache**: Cache converted HTML for frequently accessed docs
2. **Pre-rendering**: Generate static HTML at build time (like Gatsby/Next.js)
3. **CDN**: Serve static content from CDN
4. **SQLite indexing**: Index www content in SQLite for search

### Scalability

**Current State**:
- www-app: Simple file serving (scales well for read-heavy workloads)
- doibio: Event-sourced with worker (scales with queue depth)

**Integration Scaling**:
- Multiple workers could process different content types
- Redis queue for www content updates
- Separate SQLite databases for CRM vs. www content

---

## Recommended Integration Plan

### Phase 1: Coexistence (Minimal Changes)

1. Keep www-app on port 3000
2. Keep doibio API on port 9500
3. Use nginx to route subdomains:
   - `*.doi.bio` → www-app (port 3000)
   - `api.doi.bio` → doibio (port 9500)
   - `local.*.doi.bio` → doibio frontend apps (ports 9100-9112)

**Pros**: No code changes, works immediately
**Cons**: Two separate servers to manage

### Phase 2: Unified API (Moderate Changes)

1. Move www-app content to `vault/www/`
2. Add www-app routes to doibio `src/api.ts`:
   ```typescript
   app.use(vhost('*.doi.bio', wwwSubdomainRouter));
   app.use('/api/*', crmApiRouter);
   ```
3. Use existing www-app code (subdomainHelper, requestProcessor, etc.)
4. Run everything on port 9500

**Pros**: Single server, unified port, shared vault
**Cons**: Moderate refactoring, need to handle route conflicts

### Phase 3: React Integration (Major Changes)

1. Create new Vite app: `www-app-react/`
2. Build React components for:
   - Markdown rendering (Showdown converter)
   - Wiki-link navigation
   - Search interface
   - Sidebar/ads
3. Serve markdown content via doibio API:
   ```typescript
   app.get('/api/www/:subdomain/:page', (req, res) => {
     const content = getMarkdownFile(req.params);
     res.json({ content, title, metadata });
   });
   ```
4. Client-side routing and rendering

**Pros**: Modern SPA, reusable components, better UX
**Cons**: Significant development effort, SEO challenges

### Phase 4: Full Integration (Advanced)

1. Index www content in SQLite (like CRM data)
2. Add search across all content (CRM + www)
3. Link CRM entities to documentation
4. Use event-sourced architecture for www content updates
5. Real-time collaboration on docs (WebSocket + CRDT)

**Pros**: Powerful unified platform
**Cons**: Complex architecture, substantial engineering

---

## Conclusion

**www-app** is a well-designed, lightweight markdown content server with clever features:
- Subdomain-based virtual hosting
- Custom wiki-link extensions
- Security-conscious file reading
- Multiple layout/view options
- Special `.ads.md` sidebar content

**Integration Path Forward**:
1. **Short-term**: Run in parallel (nginx routing)
2. **Medium-term**: Unified Express server with shared vault
3. **Long-term**: React SPA with markdown API + potential event-sourcing

**Key Decision Points**:
- **How important is SEO?** (Static generation vs. SPA vs. SSR)
- **Public vs. private content?** (Authentication requirements)
- **Search functionality?** (Client-side vs. server-side indexing)
- **CRM integration?** (Link entities to docs? Generate docs from CRM?)

The architecture is sound and integrating it with doibio is definitely feasible. The question is how deeply to integrate based on product requirements.
