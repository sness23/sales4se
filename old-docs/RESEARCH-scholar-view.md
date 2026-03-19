# RESEARCH: Scholar View Integration

**Created:** 2025-10-31
**Status:** Planning
**Goal:** Link rich Google Scholar markdown data to party-app and enable viewing

## Overview

We've successfully imported Google Scholar researchers as Parties, but the import script only extracts basic metadata (name, h-index, citations, etc.) into the vault. The original scholar markdown files in `~/data/vaults/scholarmd/scholars/` contain much richer data:

- Full publication lists
- Research interests
- Co-author networks
- Thumbnail images
- Detailed affiliations
- Citation graphs
- Publication trends

**Problem:** How do we link this rich data to the party-app and make it viewable?

## Current State

### What We Have

**Imported to Vault:**
```yaml
# vault/parties/a-bast.md
id: pty_01k8x5pvx6yqtgvctng239v0px
type: Party
party_type: Individual
name: A. Bast
created_at: '2025-10-31T13:01:02.246Z'
```

**Original Scholar File:**
```yaml
# ~/data/vaults/scholarmd/scholars/HctjkPIAAAAJ.md
author_id: HctjkPIAAAAJ
name: A. Bast
affiliations: Professor of Toxicology
h_index: 100
total_citations: 45391
total_articles: 100
scholar_url: https://scholar.google.com/citations?user=HctjkPIAAAAJ
tags: [researcher, high-impact]

# Body contains:
- Full publication list
- Citation trends
- Research areas
- Co-authors
- etc.
```

**Link Created:**
```yaml
# vault/party-identifications/a-bast-google-scholar.md
id: pid_01k8x5pvx6...
party_id: pty_01k8x5pvx6yqtgvctng239v0px
identification_number: HctjkPIAAAAJ  # <-- This is the link!
party_identification_type: GoogleScholar
source_url: https://scholar.google.com/citations?user=HctjkPIAAAAJ
```

### The Connection

We can link via `google_scholar_id`:
1. Party → PartyIdentification → `identification_number` (Google Scholar ID)
2. Google Scholar ID → Scholar markdown filename (`HctjkPIAAAAJ.md`)

## Proposed Solutions

### Option 1: Symlink Scholar Directory into Vault

**Approach:** Create a symlink in vault that points to the scholarmd directory.

```bash
cd /Users/sness/data/dev/doibio/vault
ln -s ~/data/vaults/scholarmd scholarmd
```

**Pros:**
- Simple, no data duplication
- Original files stay in their canonical location
- Obsidian can still read them
- Git-tracked separately

**Cons:**
- Adds external dependency to vault
- Scholar files not version-controlled with vault
- Need to ensure scholarmd directory exists on all systems

**Directory Structure:**
```
vault/
  parties/
  individuals/
  researcher-profiles/
  party-identifications/
  scholarmd/           # <-- symlink to ~/data/vaults/scholarmd
    scholars/
      HctjkPIAAAAJ.md
      ...
```

### Option 2: Copy Scholar Body into Vault

**Approach:** Import script copies the markdown body from scholar files into vault.

**Pros:**
- All data in one place
- No external dependencies
- Fully version-controlled

**Cons:**
- Data duplication
- Need to re-import to update
- Loses connection to original source

### Option 3: API Endpoint for Scholar Files

**Approach:** Add API endpoint that reads scholar files on-demand from scholarmd directory.

```typescript
// GET /api/researchers/:party_id/scholar-file
app.get("/api/researchers/:party_id/scholar-file", async (req, res) => {
  const { party_id } = req.params;

  // 1. Get google_scholar_id from party-identification
  const identification = findPartyIdentification(party_id, 'GoogleScholar');
  const scholarId = identification.identification_number;

  // 2. Read scholar file from ~/data/vaults/scholarmd
  const scholarPath = path.join(
    os.homedir(),
    'data/vaults/scholarmd/scholars',
    `${scholarId}.md`
  );

  // 3. Return parsed markdown with frontmatter + body
  const content = fs.readFileSync(scholarPath, 'utf8');
  const parsed = matter(content);

  res.json({
    frontmatter: parsed.data,
    body: parsed.content,
    html: markdownToHtml(parsed.content)  // Optional
  });
});
```

**Pros:**
- No data duplication
- Always shows latest data
- Clean separation of concerns

**Cons:**
- Requires scholarmd directory to be present
- Extra API call per scholar view
- No version control of scholar data in vault

## Recommended Approach: Hybrid Solution

**Combine Options 1 + 3:** Symlink + API endpoint

### Implementation Plan

#### Phase 1: Create Symlink (5 min)
```bash
cd /Users/sness/data/dev/doibio/vault
ln -s ~/data/vaults/scholarmd scholarmd
```

Add to `.gitignore`:
```
vault/scholarmd
```

Document in vault README:
```markdown
## External Dependencies

- **scholarmd/** - Symlink to ~/data/vaults/scholarmd
  Contains rich Google Scholar data for imported researchers.
  Must be present for full scholar profile viewing.
```

#### Phase 2: Add Scholar File API Endpoint (30 min)

Add to `src/api.ts`:

```typescript
/**
 * GET /api/researchers/:party_id/scholar-file
 * Get the full scholar markdown file from scholarmd directory
 */
app.get("/api/researchers/:party_id/scholar-file", async (req: Request, res: Response) => {
  try {
    const { party_id } = req.params;

    // 1. Find party identification for Google Scholar
    const idsDir = path.join(VAULT, 'party-identifications');
    const files = fs.readdirSync(idsDir).filter(f => f.endsWith('.md'));

    let scholarId: string | null = null;
    for (const file of files) {
      const content = fs.readFileSync(path.join(idsDir, file), 'utf8');
      const parsed = matter(content);
      if (
        parsed.data.party_id === party_id &&
        parsed.data.party_identification_type === 'GoogleScholar'
      ) {
        scholarId = parsed.data.identification_number;
        break;
      }
    }

    if (!scholarId) {
      return res.status(404).json({
        error: "No Google Scholar ID found for this party"
      });
    }

    // 2. Read scholar file
    const scholarPath = path.join(
      os.homedir(),
      'data/vaults/scholarmd/scholars',
      `${scholarId}.md`
    );

    if (!fs.existsSync(scholarPath)) {
      return res.status(404).json({
        error: "Scholar file not found",
        path: scholarPath
      });
    }

    const content = fs.readFileSync(scholarPath, 'utf8');
    const parsed = matter(content);

    res.json({
      scholar_id: scholarId,
      frontmatter: parsed.data,
      body: parsed.content,
      file_path: scholarPath
    });

  } catch (error: any) {
    console.error("Error getting scholar file:", error);
    res.status(500).json({ error: error.message });
  }
});
```

#### Phase 3: Add Scholar View Tab to Party-App (2 hours)

**New Component:** `party-app/src/components/scholar/ScholarView.tsx`

```tsx
import { useQuery } from '@tanstack/react-query';
import { partyApi } from '../../services/api';
import ReactMarkdown from 'react-markdown';

interface ScholarViewProps {
  partyId: string;
}

export function ScholarView({ partyId }: ScholarViewProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['scholar-file', partyId],
    queryFn: () => partyApi.getScholarFile(partyId),
  });

  if (isLoading) return <div>Loading scholar data...</div>;
  if (error) return <div>No scholar data available</div>;
  if (!data) return null;

  return (
    <div className="scholar-view p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">{data.frontmatter.name}</h2>
        <a
          href={data.frontmatter.scholar_url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline"
        >
          View on Google Scholar →
        </a>
      </div>

      {data.frontmatter.thumbnail && (
        <img
          src={data.frontmatter.thumbnail}
          alt={data.frontmatter.name}
          className="w-32 h-32 rounded-full mb-4"
        />
      )}

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <strong>H-Index:</strong> {data.frontmatter.h_index}
        </div>
        <div>
          <strong>Total Citations:</strong> {data.frontmatter.total_citations?.toLocaleString()}
        </div>
        <div>
          <strong>Publications:</strong> {data.frontmatter.total_articles}
        </div>
        <div>
          <strong>Affiliation:</strong> {data.frontmatter.affiliations}
        </div>
      </div>

      <div className="prose prose-lg max-w-none">
        <ReactMarkdown>{data.body}</ReactMarkdown>
      </div>
    </div>
  );
}
```

**Add to API Client:** `party-app/src/services/api.ts`

```typescript
export const partyApi = {
  // ... existing methods ...

  getScholarFile: (partyId: string) =>
    api.get(`/researchers/${partyId}/scholar-file`).then(res => res.data),
};
```

**Add Tab to PartyLayout:** `party-app/src/components/layout/RightPanel.tsx`

```tsx
const TABS = [
  { id: 'highlights', label: 'Highlights' },
  { id: 'profile', label: 'Profile' },
  { id: 'contact-points', label: 'Contact Points' },
  { id: 'scholar', label: 'Research' },  // <-- New tab
  { id: 'relationships', label: 'Relationships' },
  { id: 'related', label: 'Related' },
];

// In render:
{activeTab === 'scholar' && party && (
  <ScholarView partyId={party.id} />
)}
```

#### Phase 4: Enhanced Features (Optional)

**Publication Search & Filter:**
- Filter publications by year
- Search by title/author
- Sort by citations

**Citation Graphs:**
- Visualize citation trends over time
- Compare with other scholars
- Show h-index progression

**Co-author Network:**
- Display co-author relationships
- Link to other parties in system
- Suggest collaborations

## Alternative: Use WWW-App for Viewing

**Simpler approach:** Since www-app can already render markdown/HTML, we could:

1. Add "View Full Profile" button in party-app
2. Opens www-app with URL: `http://local.www.doi.bio/scholar/HctjkPIAAAAJ`
3. WWW-app reads file from vault/scholarmd symlink and renders it

**WWW-App Route:**
```typescript
// www-app/src/routes/scholar/[id].tsx
export default function ScholarPage() {
  const { id } = useParams();
  const scholarData = useScholarData(id);  // Reads from vault/scholarmd

  return <MarkdownRenderer content={scholarData} />;
}
```

**Pros:**
- Leverages existing www-app rendering
- Separation of concerns (party-app = metadata, www-app = full content)
- Can use www-app's existing markdown styling

**Cons:**
- Context switch between apps
- Two separate UIs to maintain
- Less integrated experience

## Data Flow

```
User clicks "Research" tab in party-app
    ↓
party-app → GET /api/researchers/:party_id/scholar-file
    ↓
API server:
  1. Reads vault/party-identifications/*.md
  2. Finds GoogleScholar identification
  3. Extracts identification_number (e.g., "HctjkPIAAAAJ")
  4. Reads ~/data/vaults/scholarmd/scholars/HctjkPIAAAAJ.md
  5. Parses with gray-matter
    ↓
Returns: { scholar_id, frontmatter, body }
    ↓
party-app renders in ScholarView component
```

## Security Considerations

1. **Path Traversal:** Validate scholar_id format (alphanumeric only)
2. **File Existence:** Handle missing scholar files gracefully
3. **Symlink Safety:** Ensure symlink points to expected directory
4. **Access Control:** Consider if scholar data should be restricted

## Testing

```bash
# 1. Create symlink
cd vault && ln -s ~/data/vaults/scholarmd scholarmd

# 2. Test API endpoint
curl http://localhost:9600/api/researchers/pty_01k8x5pvx6yqtgvctng239v0px/scholar-file

# 3. Verify in party-app
# - Open http://localhost:9115
# - Click on "A. Bast"
# - Should see "Research" tab
# - Click tab, should show full scholar data
```

## Future Enhancements

### Rich Scholar Dashboard
- Publication timeline
- Citation impact visualization
- Research keyword cloud
- Collaboration network graph

### Scholar Comparison
- Compare 2+ scholars side-by-side
- Citation trends
- H-index progression
- Shared publications

### Auto-Updates
- Periodic re-fetch from Google Scholar
- Track changes over time
- Alert on new publications

### Export Features
- Export scholar profile as PDF
- Generate CV from data
- Create grant application materials

## Decision: Recommended Path

**Start with Hybrid Approach (Options 1 + 3):**
1. ✅ Create symlink (5 min)
2. ✅ Add API endpoint (30 min)
3. ✅ Add Research tab to party-app (2 hours)
4. ⏳ Polish and enhance based on feedback

**Why not WWW-app?**
- Party-app should be self-contained for party data
- Better UX to keep everything in one app
- Can always add "Open in WWW-app" button later

**Implementation Order:**
1. Phase 1 (symlink) - Do now
2. Phase 2 (API) - Do now
3. Phase 3 (UI) - Do next session
4. Phase 4 (enhancements) - Iterate based on usage

## Next Steps

1. Create symlink: `cd vault && ln -s ~/data/vaults/scholarmd scholarmd`
2. Update `.gitignore` to exclude symlink
3. Add scholar-file API endpoint to `src/api.ts`
4. Test with curl
5. Add Research tab to party-app
6. Install `react-markdown` for rendering
7. Test in browser

## Questions to Consider

1. Should we cache scholar file contents in memory/Redis?
2. Should we support updating scholar data from party-app?
3. Should we import scholar body markdown into vault for offline access?
4. Should we add scholar search by publication/keyword?
5. Should we link publications to other parties (co-authors)?

## References

- Google Scholar ID format: 12 alphanumeric characters
- Scholar files location: `~/data/vaults/scholarmd/scholars/*.md`
- Party identification linking: `party-identifications/*.md`
- Existing researcher endpoints: `/api/researchers/search`, `/api/researchers/:party_id/profile`
