# Research: 3D Molecular Viewer Integration

**Date:** 2025-10-30
**Goal:** Embed interactive 3D molecular viewers in blog posts using simple markdown syntax
**Target:** Support the c.doi.bio "literate molecules" concept

## Overview

Your c.doi.bio article describes a vision of "literate molecules" - markdown documents where special code blocks (`mol3d`) control a live 3D molecular viewer. We want to bring this to the blog-app.

## Design Philosophy

**Simple syntax:**
````markdown
```mol3d
load 1erm
load 2erm
load 3erm
```
````

**Rich interaction:**
- Rotate, zoom, pan with mouse
- Multiple structures in same scene
- Styling (cartoon, surface, ball-stick)
- Selection and highlighting
- Measurements (distances, angles)
- Animations and states

## Molecular Viewer Options

### Option 1: Mol* (PDB's Official Viewer) ⭐ RECOMMENDED

**Pros:**
- Official PDB viewer (maintained by RCSB PDB + PDBe)
- Excellent performance (WebGL)
- Comprehensive API
- Supports PDB, mmCIF, structure data
- Used by PDB.org, AlphaFold DB, etc.
- Active development
- MIT licensed

**Cons:**
- Larger bundle size (~2MB gzipped)
- Steeper learning curve
- Complex API for simple use cases

**Installation:**
```bash
npm install molstar
```

**Basic usage:**
```typescript
import { Viewer } from 'molstar/lib/mol-plugin-ui/viewer'

const viewer = await Viewer.create('mol-viewer', {
  layoutIsExpanded: false,
  layoutShowControls: false,
  layoutShowRemoteState: false,
  layoutShowSequence: true,
  layoutShowLog: false,
  layoutShowLeftPanel: true,
  viewportShowExpand: false,
  viewportShowSelectionMode: false,
  viewportShowAnimation: false
})

// Load structure
await viewer.loadStructureFromUrl('https://files.rcsb.org/download/1ERM.pdb', 'pdb')
```

**Website:** https://molstar.org/
**Demo:** https://molstar.org/viewer/
**Docs:** https://molstar.org/docs/

### Option 2: NGL Viewer

**Pros:**
- Lightweight (~1MB)
- Simple API
- Good documentation
- Popular in research
- WebGL-based
- Supports PDB, mmCIF, MOL2, SDF

**Cons:**
- Less actively maintained (last major update 2020)
- Fewer features than Mol*
- Smaller community

**Installation:**
```bash
npm install ngl
```

**Basic usage:**
```typescript
import * as NGL from 'ngl'

const stage = new NGL.Stage('mol-viewer')
stage.loadFile('rcsb://1erm', { defaultRepresentation: true })
```

**Website:** http://nglviewer.org/
**GitHub:** https://github.com/nglviewer/ngl

### Option 3: 3Dmol.js

**Pros:**
- Very simple API
- Lightweight
- jQuery-free
- Good for simple visualizations
- WebGL-based

**Cons:**
- Less feature-rich
- Smaller ecosystem
- Limited interactivity

**Installation:**
```bash
npm install 3dmol
```

**Website:** https://3dmol.csb.pitt.edu/

## Recommended Approach: Mol*

We'll use Mol* because:
1. It's the most modern and actively maintained
2. Official PDB support
3. Best performance for complex structures
4. Most comprehensive API
5. Used by major databases

## Implementation Plan

### 1. MolecularViewer Component

**File:** `blog-app/src/components/MolecularViewer.tsx`

```typescript
import React, { useEffect, useRef, useState } from 'react'
import { PluginContext } from 'molstar/lib/mol-plugin/context'
import { createPluginUI } from 'molstar/lib/mol-plugin-ui'
import { renderReact18 } from 'molstar/lib/mol-plugin-ui/react18'
import { PluginConfig } from 'molstar/lib/mol-plugin/config'
import 'molstar/lib/mol-plugin-ui/skin/light.scss'

interface MolecularViewerProps {
  script: string        // The mol3d DSL script
  width?: string        // Container width (default: 100%)
  height?: string       // Container height (default: 600px)
  className?: string
}

interface Command {
  type: 'load' | 'style' | 'select' | 'color' | 'align'
  args: string[]
}

export function MolecularViewer({ script, width = '100%', height = '600px', className }: MolecularViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const pluginRef = useRef<PluginContext | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // Initialize Mol* plugin
    initializeViewer()

    return () => {
      // Cleanup
      if (pluginRef.current) {
        pluginRef.current.dispose()
      }
    }
  }, [])

  useEffect(() => {
    if (pluginRef.current && script) {
      executeScript(script)
    }
  }, [script])

  async function initializeViewer() {
    if (!containerRef.current) return

    try {
      const plugin = await createPluginUI({
        target: containerRef.current,
        render: renderReact18,
        spec: {
          layout: {
            initial: {
              isExpanded: false,
              showControls: false,
              controlsDisplay: 'reactive'
            }
          },
          components: {
            remoteState: 'none'
          }
        }
      })

      pluginRef.current = plugin
      setLoading(false)
    } catch (err) {
      setError(`Failed to initialize viewer: ${err}`)
      setLoading(false)
    }
  }

  async function executeScript(script: string) {
    if (!pluginRef.current) return

    try {
      const commands = parseScript(script)

      for (const cmd of commands) {
        await executeCommand(cmd)
      }
    } catch (err) {
      setError(`Failed to execute script: ${err}`)
    }
  }

  function parseScript(script: string): Command[] {
    const lines = script.trim().split('\n')
    const commands: Command[] = []

    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue

      const [type, ...args] = trimmed.split(/\s+/)
      commands.push({ type: type as any, args })
    }

    return commands
  }

  async function executeCommand(cmd: Command) {
    if (!pluginRef.current) return

    const plugin = pluginRef.current

    switch (cmd.type) {
      case 'load': {
        const pdbId = cmd.args[0]
        const url = `https://files.rcsb.org/download/${pdbId.toUpperCase()}.pdb`

        const data = await plugin.builders.data.download(
          { url },
          { state: { isGhost: true } }
        )

        const trajectory = await plugin.builders.structure.parseTrajectory(data, 'pdb')
        const model = await plugin.builders.structure.createModel(trajectory)
        const structure = await plugin.builders.structure.createStructure(model)

        // Add default representation
        await plugin.builders.structure.representation.addRepresentation(structure, {
          type: 'cartoon',
          color: 'chain-id'
        })

        // Focus camera
        plugin.managers.camera.reset()
        break
      }

      case 'style': {
        // Change representation (cartoon, surface, ball-stick, etc.)
        const [style] = cmd.args
        // Implementation depends on structure selection
        break
      }

      case 'color': {
        // Change coloring scheme
        const [scheme] = cmd.args
        // Implementation depends on structure selection
        break
      }

      case 'select': {
        // Select residues/chains
        const [selection] = cmd.args
        // Implementation of selection logic
        break
      }

      default:
        console.warn(`Unknown command: ${cmd.type}`)
    }
  }

  if (loading) {
    return (
      <div className={`molecular-viewer-loading ${className}`} style={{ width, height }}>
        <div className="spinner">Loading 3D viewer...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={`molecular-viewer-error ${className}`} style={{ width, height }}>
        <div className="error-message">
          <strong>Error:</strong> {error}
        </div>
        <pre>{script}</pre>
      </div>
    )
  }

  return (
    <div className={`molecular-viewer ${className}`} style={{ width, height }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
    </div>
  )
}
```

### 2. Integrate with Markdown Renderer

**File:** `blog-app/src/App.tsx`

```typescript
import ReactMarkdown from 'react-markdown'
import { MolecularViewer } from './components/MolecularViewer'

// Custom code component
const components = {
  code({ node, inline, className, children, ...props }) {
    const match = /language-(\w+)/.exec(className || '')
    const code = String(children).replace(/\n$/, '')

    // Detect mol3d blocks
    if (match && match[1] === 'mol3d') {
      return <MolecularViewer script={code} />
    }

    // Regular code blocks
    return <code className={className} {...props}>{children}</code>
  }
}

// In BlogPost component
<ReactMarkdown components={components}>
  {post.content}
</ReactMarkdown>
```

### 3. Styling

**File:** `blog-app/src/MolecularViewer.css`

```css
.molecular-viewer {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  background: #f5f5f5;
  margin: 2rem 0;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.molecular-viewer-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f5f5;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
}

.molecular-viewer-error {
  padding: 1rem;
  background: #fee;
  border: 1px solid #fcc;
  border-radius: 8px;
}

.molecular-viewer-error .error-message {
  color: #c00;
  margin-bottom: 0.5rem;
}

.molecular-viewer-error pre {
  background: #fff;
  padding: 0.5rem;
  border-radius: 4px;
  overflow-x: auto;
}

/* Override Mol* styles if needed */
.msp-plugin {
  border: none !important;
}
```

## mol3d DSL Specification

### Basic Commands

**Load structure:**
```
load <pdb-id>           # Load from RCSB PDB
load <pdb-id> as <name> # Load with custom name
```

**Examples:**
```mol3d
load 1erm
load 2erm as structure2
load 3erm
```

**Style representations:**
```
style cartoon           # Cartoon representation
style surface           # Surface representation
style ball-stick        # Ball and stick
style spacefill         # Spacefill (CPK)
style ribbon            # Ribbon
style licorice          # Licorice
```

**Color schemes:**
```
color chain             # Color by chain
color residue           # Color by residue type
color secondary         # Color by secondary structure
color rainbow           # Rainbow gradient
color bfactor           # Color by B-factor
color <hex>             # Solid color
```

**Selection:**
```
select chain A          # Select chain A
select residue 100-150  # Select residue range
select ligand           # Select ligands
select protein          # Select protein
select water            # Select water molecules
```

**Camera:**
```
center                  # Center view on selection
zoom 1.5                # Zoom level
rotate x 90             # Rotate around axis
```

**Measurements:**
```
distance A:100 B:200    # Distance between residues
angle A:100 B:150 C:200 # Angle between three points
```

### Advanced Commands

**Named scenes:**
```
scene save overview     # Save current view as "overview"
scene load overview     # Restore saved scene
```

**Animations:**
```
animate spin            # Continuous rotation
animate rock            # Rocking motion
animate stop            # Stop animation
```

**Superposition:**
```
align 1erm 2erm         # Align structures
```

**Labels:**
```
label show              # Show residue labels
label hide              # Hide labels
```

### Example Scripts

**Simple comparison:**
````markdown
```mol3d
# Compare three related structures
load 1erm
load 2erm
load 3erm
style cartoon
color chain
```
````

**Detailed analysis:**
````markdown
```mol3d
# Analyze binding site
load 4hhb
select chain A
style cartoon
color secondary
select ligand
style ball-stick
color orange
center
zoom 1.5
```
````

**Structural alignment:**
````markdown
```mol3d
# Align and compare
load 1erm as ref
load 2erm as query
align ref query
style cartoon
color chain
```
````

## Performance Optimization

### Lazy Loading

Only load Mol* when needed:

```typescript
// Lazy load component
const MolecularViewer = React.lazy(() => import('./components/MolecularViewer'))

// In markdown renderer
{match && match[1] === 'mol3d' && (
  <Suspense fallback={<div>Loading 3D viewer...</div>}>
    <MolecularViewer script={code} />
  </Suspense>
)}
```

### Code Splitting

```typescript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'molstar': ['molstar']
        }
      }
    }
  }
})
```

### Caching

Cache loaded structures:

```typescript
const structureCache = new Map<string, any>()

async function loadStructure(pdbId: string) {
  if (structureCache.has(pdbId)) {
    return structureCache.get(pdbId)
  }

  const structure = await downloadAndParse(pdbId)
  structureCache.set(pdbId, structure)
  return structure
}
```

## Frontmatter Integration

Enable molecular viewer per-post:

```yaml
---
title: "c.doi.bio: Literate Molecules"
enableMolecularViewer: true  # Preload Mol* for this post
---
```

Then conditionally load:

```typescript
// In blog-app
{post.enableMolecularViewer && (
  <link rel="preload" href="/molstar-bundle.js" as="script" />
)}
```

## Extended Features (Future)

### Custom PDB Files

Support uploading custom PDB files:

```mol3d
load ./assets/models/my-protein.pdb
```

**API endpoint:**
```typescript
POST /api/blog/assets/models
Body: multipart/form-data with .pdb or .cif file
```

### Interactive Controls

Add UI controls above viewer:

```tsx
<MolecularViewerControls>
  <Button onClick={() => viewer.setStyle('cartoon')}>Cartoon</Button>
  <Button onClick={() => viewer.setStyle('surface')}>Surface</Button>
  <Button onClick={() => viewer.center()}>Center</Button>
  <Button onClick={() => viewer.screenshot()}>Screenshot</Button>
</MolecularViewerControls>
<MolecularViewer script={script} />
```

### Export Capabilities

```typescript
// Export as image
async function exportImage() {
  const canvas = viewer.plugin.canvas3d?.webgl?.gl.canvas
  if (!canvas) return

  const dataUrl = canvas.toDataURL('image/png')
  const link = document.createElement('a')
  link.download = 'molecule.png'
  link.href = dataUrl
  link.click()
}

// Export as video
async function exportVideo() {
  // Capture frames during animation
  // Encode with ffmpeg.wasm
}
```

### Annotations

Add clickable annotations to structures:

```mol3d
load 1erm
label A:100 "Active site"
label A:150 "Binding pocket"
```

## Testing Strategy

**Unit tests:**
```typescript
// Test DSL parser
describe('MolecularViewer DSL', () => {
  it('parses load commands', () => {
    const script = 'load 1erm'
    const commands = parseScript(script)
    expect(commands).toEqual([{ type: 'load', args: ['1erm'] }])
  })

  it('handles comments', () => {
    const script = '# comment\nload 1erm'
    const commands = parseScript(script)
    expect(commands).toHaveLength(1)
  })
})
```

**Integration tests:**
```typescript
// Test rendering
describe('MolecularViewer Component', () => {
  it('renders loading state', () => {
    render(<MolecularViewer script="load 1erm" />)
    expect(screen.getByText(/loading/i)).toBeInTheDocument()
  })

  it('loads structure', async () => {
    render(<MolecularViewer script="load 1erm" />)
    await waitFor(() => {
      expect(screen.getByRole('region')).toBeInTheDocument()
    })
  })
})
```

## Documentation

**User-facing guide:**

Create `vault/blog/molecular-viewer-guide.md`:

```markdown
# Using 3D Molecular Viewers in Blog Posts

## Basic Syntax

To embed a 3D molecular viewer, use a mol3d code block:

    ```mol3d
    load 1erm
    ```

## Commands

- `load <pdb-id>` - Load a structure from RCSB PDB
- `style <type>` - Change representation (cartoon, surface, ball-stick)
- `color <scheme>` - Change coloring (chain, residue, secondary)
- `select <query>` - Select atoms/residues
- `center` - Center camera on selection

## Examples

### Compare Multiple Structures
    ```mol3d
    load 1erm
    load 2erm
    load 3erm
    style cartoon
    color chain
    ```

### Highlight Binding Site
    ```mol3d
    load 4hhb
    select chain A
    style cartoon
    select ligand
    style ball-stick
    color orange
    center
    ```
```

## Dependencies

```json
{
  "dependencies": {
    "molstar": "^4.0.0"
  }
}
```

## Bundle Size Impact

- Mol* library: ~2MB gzipped
- With code splitting: Only loads on pages with mol3d blocks
- Lazy loading: ~300ms initial load time
- Subsequent loads: Instant (cached)

## Browser Support

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support (some performance limitations)
- Mobile: ⚠️ Limited (WebGL performance)

## Resources

- Mol* docs: https://molstar.org/docs/
- PDB file format: https://www.wwpdb.org/documentation/file-format
- Example structures: https://www.rcsb.org/
