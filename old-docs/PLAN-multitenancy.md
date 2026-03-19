# Multi-Tenancy Architecture Plan

**Version:** 1.1
**Date:** 2025-10-15
**Status:** Draft

## Executive Summary

This document outlines the plan to transform FS-CRM from a single-vault system into a multi-tenant workspace architecture similar to Discord or Slack. Users will be able to create and switch between multiple independent "sites," each with its own data directory, Salesforce org connection, and isolated CRM data.

**Target Market**: Tiny startups selling SaaS software (laser-focused use case).

**Current Scope**: Up to 20 sites per installation (soft limit for UI/UX purposes).

**Future Architecture**: Unlimited sites in a true multi-user system where each customer gets one site (one site per user model).

## Goals

1. **Workspace Isolation**: Each site maintains completely independent data in separate vault directories
2. **Multi-Org Support**: Each site syncs to a different Salesforce org
3. **Familiar UX**: Implement a Slack-like workspace switcher in the left sidebar
4. **Seamless Switching**: Allow instant switching between sites without data conflicts
5. **Backward Compatibility**: Support migration from single-vault setups

## Current State Analysis

### Existing Architecture

The current FS-CRM system assumes a single vault:

```
vault/                    # Single source of truth
  _schemas/              # JSON schemas
  _hooks/                # Git hooks
  _automation/           # AI configs
  settings/              # Config (crm.yaml)
  accounts/
  contacts/
  opportunities/
  activities/
```

**Key Assumptions:**
- Single `vault/` directory at project root
- CLI commands operate on implicit vault path
- Single Salesforce org configuration in `vault/settings/crm.yaml`
- Git hooks validate only the current vault
- Obsidian opens one vault at a time

### Limitations

1. **Single Org Constraint**: Cannot manage multiple Salesforce orgs simultaneously
2. **No Workspace Segregation**: Cannot separate personal CRM from work CRM
3. **Shared Context**: All records exist in one namespace
4. **Git Coupling**: One repository per CRM instance

## Requirements

### Functional Requirements

#### FR1: Workspace Management
- Create new sites with unique names and slugs
- List all available sites
- Delete/archive sites
- Set active/default site

#### FR2: Data Isolation
- Each site has independent vault directory
- Each site has separate git repository (optional)
- Each site maintains own schemas, hooks, and configs
- No cross-site data leakage

#### FR3: Configuration Per Site
- Each site stores Salesforce org credentials separately
- Each site has independent `crm.yaml` settings
- Each site can have different validation rules
- Each site can have different AI automation configs

#### FR4: UI/UX
- Workspace switcher in left sidebar (vertical list of circular avatars with two-letter labels)
- Visual indicator of active site (border/glow effect)
- Quick switch between sites (click to switch)
- Display site name/description on hover
- Each site has unique color for avatar background

#### FR5: CLI Support
- Global site commands: `fscrm site create`, `fscrm site list`, `fscrm site switch`
- Context-aware entity commands (operate on active site)
- Override active site with `--site` flag

#### FR6: Migration
- Migrate existing single-vault setup to first site
- Import vault from external directory
- Export site data for backup

### Non-Functional Requirements

#### NFR1: Performance
- Instant site switching (<100ms perceived latency)
- Lazy loading of site data (only load active site)
- Support 20 sites efficiently (current scope)
- Architecture designed to scale to unlimited sites (future multi-user model)

#### NFR2: Data Integrity
- Each site's git hooks run independently
- Validation scoped to site boundaries
- No shared state between sites

#### NFR3: Security
- Encrypted storage of per-site Salesforce credentials
- No credential leakage between sites

#### NFR4: Usability
- Obsidian can open multiple vaults simultaneously (user workflow)
- Clear visual distinction of which site is active
- Keyboard shortcuts for site switching (Cmd+1-9)

## Proposed Architecture

### Directory Structure

```
fs-crm/                          # Project root
  src/                           # TypeScript source
  dist/                          # Compiled CLI
  docs/                          # Documentation

  sites/                         # NEW: Multi-site container
    _global/                     # Global config and state
      config.json                # Site registry
      active-site.json           # Currently active site
      credentials.enc            # Encrypted Salesforce credentials (all sites)

    acme-corp/                   # Site 1 (workspace slug)
      vault/                     # Vault for this site
        _schemas/
        _hooks/
        _automation/
        settings/
          crm.yaml               # Site-specific config
        accounts/
        contacts/
        opportunities/
        activities/
      .git/                      # Optional: per-site git repo
      site.json                  # Site metadata

    personal-crm/                # Site 2
      vault/
      .git/
      site.json

    client-xyz/                  # Site 3
      vault/
      site.json
```

### Data Models

#### Site Metadata (`sites/{slug}/site.json`)

```json
{
  "id": "sit_01JXXX...",           // ULID with sit_ prefix
  "slug": "acme-corp",             // URL-safe identifier
  "name": "Acme Corp CRM",         // Human-readable name
  "description": "Main corporate Salesforce instance",
  "label": "AC",                   // Two-letter label (like Slack workspaces)
  "color": "#4A90E2",              // Hex color for UI
  "createdAt": "2025-10-15T...",
  "updatedAt": "2025-10-15T...",
  "salesforceOrg": {
    "orgId": "00D...",             // Salesforce Org ID
    "instanceUrl": "https://...",
    "credentialKey": "acme-corp"   // Reference to credentials.enc
  },
  "gitRepo": {
    "enabled": true,
    "remote": "git@github.com:..."
  }
}
```

**Note on Labels**: Sites use two-letter labels (e.g., "AC", "PC", "XY") displayed in circular avatars like Slack workspaces. Custom icons may be added in future versions.

#### Global Site Registry (`sites/_global/config.json`)

```json
{
  "version": "1.0",
  "sites": [
    {
      "id": "sit_01JXXX...",
      "slug": "acme-corp",
      "name": "Acme Corp CRM",
      "path": "sites/acme-corp"
    },
    {
      "id": "sit_01JYYY...",
      "slug": "personal-crm",
      "name": "Personal CRM",
      "path": "sites/personal-crm"
    }
  ],
  "defaultSite": "acme-corp"
}
```

#### Active Site State (`sites/_global/active-site.json`)

```json
{
  "slug": "acme-corp",
  "lastSwitched": "2025-10-15T14:30:00Z"
}
```

### CLI Architecture Changes

#### New Site Commands

```bash
# Site management
fscrm site create <name> [--slug=...] [--description=...] [--label=...]
fscrm site list
fscrm site switch <slug>
fscrm site delete <slug> [--confirm]
fscrm site info [slug]
fscrm site rename <slug> <new-name>

# Site initialization
fscrm site init <slug>              # Initialize vault structure for site
fscrm site import <path> --as=<slug>  # Import existing vault as new site

# Salesforce org connection
fscrm site connect <slug> --org-url=<url>  # OAuth flow to connect SF org
fscrm site disconnect <slug>
```

#### Modified Entity Commands

All existing commands gain site awareness:

```bash
# Operate on active site (default)
fscrm new account "Acme Inc"

# Override with --site flag
fscrm new account "Acme Inc" --site=personal-crm

# Validate specific site
fscrm validate --site=acme-corp

# Validate all sites
fscrm validate --all-sites
```

#### Implementation Strategy

1. **Context Resolution** (src/context.ts):
   ```typescript
   export interface SiteContext {
     site: Site;
     vaultPath: string;
     configPath: string;
   }

   export async function resolveContext(opts?: { site?: string }): Promise<SiteContext> {
     const slug = opts?.site || await getActiveSite();
     const site = await loadSite(slug);
     return {
       site,
       vaultPath: path.join(SITES_ROOT, site.slug, 'vault'),
       configPath: path.join(SITES_ROOT, site.slug, 'vault/settings/crm.yaml')
     };
   }
   ```

2. **Site Registry** (src/sites.ts):
   ```typescript
   export class SiteRegistry {
     static async list(): Promise<Site[]>
     static async get(slug: string): Promise<Site>
     static async create(opts: CreateSiteOpts): Promise<Site>
     static async delete(slug: string): Promise<void>
     static async setActive(slug: string): Promise<void>
     static async getActive(): Promise<Site>
   }
   ```

3. **Path Resolution Refactor**:
   - Replace hardcoded `vault/` paths with context-aware helpers
   - All file operations use `context.vaultPath`
   - Schema lookups use `${context.vaultPath}/_schemas`

### Future Architecture Vision

The current multi-tenancy design supports up to 20 sites per installation, suitable for a consultant or small team managing multiple client Salesforce orgs. However, the architecture is designed to evolve into a true SaaS platform:

**Current Model (v1)**:
- Single user/team manages up to 20 customer sites
- All sites stored locally in one installation
- Each site = one customer's Salesforce org

**Future Model (v2 - Multi-User SaaS)**:
- Unlimited sites (one per customer/user)
- Cloud-hosted with database backend
- User authentication and authorization
- Site assigned to specific user/customer
- Vault files stored in cloud storage (S3, etc.)
- Same UI/UX paradigm (site switcher), but sites loaded from API

**Migration Path**:
The site registry and context resolution architecture is designed to be database-agnostic, allowing smooth migration from file-based storage to database-backed multi-tenancy without rewriting core business logic.

### UI Architecture (Future Web App)

#### Component Hierarchy

```
AppLayout
├── SiteSwitcher (left sidebar)
│   ├── SiteAvatar (per site - circular with 2-letter label)
│   └── AddSiteButton
├── MainContent
│   ├── EntityBrowser (accounts/contacts/etc)
│   └── RecordDetail
└── TopBar
    └── ActiveSiteIndicator
```

#### Site Switcher Component

```typescript
interface SiteSwitcherProps {
  sites: Site[];
  activeSiteSlug: string;
  onSwitch: (slug: string) => void;
  onAdd: () => void;
}

interface SiteAvatarProps {
  label: string;        // Two-letter label (e.g., "AC")
  color: string;        // Background color for avatar
  isActive: boolean;    // Active state styling
  siteName: string;     // For tooltip
}

// Render vertical list of circular avatars with two-letter labels
// Background color from site.color, white text
// Highlight active site with border/glow
// Show tooltip on hover with full site name
// Click to switch, long-press for context menu
```

#### State Management

```typescript
// Global app state
interface AppState {
  sites: Site[];
  activeSite: Site | null;
  entities: {
    [siteSlug: string]: {
      accounts: Account[];
      contacts: Contact[];
      // ... lazy loaded per site
    }
  };
}

// On site switch:
// 1. Save current site state
// 2. Update activeSite
// 3. Lazy load new site's entities
// 4. Update URL to /sites/{slug}/...
```

### Obsidian Integration

#### Multi-Vault Workflow

Obsidian natively supports multiple vaults but only one can be open per window. Two approaches:

**Approach A: Multi-Window (Recommended)**
- Each site opens in separate Obsidian window
- Use Obsidian's vault switcher: `Cmd+O` → Open another vault
- User manages windows manually
- Pro: Native Obsidian behavior
- Con: Window management overhead

**Approach B: Symlink Active Vault**
- Single `vault/` symlink at project root
- Symlink points to `sites/{active-site}/vault`
- Switch updates symlink
- Pro: Single Obsidian window
- Con: Requires Obsidian restart on switch; risk of data loss if switching mid-edit

**Decision**: Use Approach A. Provide helper command:

```bash
fscrm site open <slug> --obsidian
# Opens sites/{slug}/vault in Obsidian
```

### Salesforce Sync Architecture

#### Per-Site Sync Configuration

Each site maintains independent sync state:

```typescript
// sites/{slug}/vault/settings/crm.yaml
salesforce:
  orgId: "00D..."
  instanceUrl: "https://acme.my.salesforce.com"
  apiVersion: "59.0"

sync:
  direction: "bidirectional"  # pull-only, push-only, bidirectional
  schedule: "0 */6 * * *"      # Cron for auto-sync
  conflicts: "vault-wins"      # vault-wins, sf-wins, manual

  mappings:
    - vault: "accounts"
      sfObject: "Account"
      fields:
        name: "Name"
        industry: "Industry"
        website: "Website"
```

#### Sync Command

```bash
# Sync active site
fscrm sync

# Sync specific site
fscrm sync --site=acme-corp

# Sync all sites
fscrm sync --all-sites

# Dry run
fscrm sync --dry-run --site=personal-crm
```

#### Conflict Resolution

When syncing multiple sites to different Salesforce orgs:
- Each site's sync is completely independent
- No cross-site data sharing
- Each site tracks its own `lastSyncTime` in `vault/settings/.sync-state.json`
- Conflicts only occur within a single site's vault ↔ SF org relationship

### Security Considerations

#### Credential Management

**Current**: Implicit Salesforce OAuth (not implemented)

**Proposed**: Encrypted per-site credentials

```typescript
// sites/_global/credentials.enc (encrypted with user passphrase or OS keychain)
{
  "acme-corp": {
    "accessToken": "00D...",
    "refreshToken": "...",
    "instanceUrl": "https://...",
    "expiresAt": "2025-10-16T..."
  },
  "personal-crm": {
    "accessToken": "...",
    // ...
  }
}
```

**Implementation:**
- Use `keytar` (Electron) or OS keychain for encryption key
- CLI prompts for passphrase on first use
- Cache decrypted credentials in memory for session
- Never write plaintext credentials to disk

#### Git Repository Strategy

**Option 1: Monorepo** (Single git repo for all sites)
```
fs-crm/.git          # One repo, subdirs for sites
  sites/
    acme-corp/
    personal-crm/
```
- Pro: Simpler git hook setup
- Con: All sites in one repo; credential risk if shared

**Option 2: Multi-Repo** (Per-site git repos)
```
fs-crm/              # No root .git
  sites/
    acme-corp/.git   # Independent repo
    personal-crm/.git
```
- Pro: True isolation; can share one site's repo without exposing others
- Con: Complex hook management

**Recommendation**: Support both. Let user choose via `fscrm site create --git-mode=independent|shared`.

### Migration Strategy

#### Phase 1: Existing Users (Single Vault)

For users with existing `vault/` at project root:

```bash
# Auto-detect and migrate
fscrm migrate-to-multitenancy

# Prompts:
# - Site name? (default: "Primary CRM")
# - Site slug? (default: "primary")
# - Move vault? (default: yes)

# Result:
# 1. Creates sites/_global/config.json
# 2. Moves vault/ → sites/primary/vault/
# 3. Creates sites/primary/site.json
# 4. Sets primary as active site
# 5. Updates .gitignore
```

#### Phase 2: New Users

```bash
# First-time setup
fscrm init

# Prompts:
# - Create first site? (yes)
# - Site name? (default: "My CRM")
# - Site slug? (default: "my-crm")

# Result: creates sites/my-crm/vault with full structure
```

#### Backward Compatibility

- Old commands continue to work (operate on active site)
- Existing scripts don't break
- Users opt-in to multi-tenancy via migration command

## Implementation Phases

### Phase 1: Core Infrastructure (Week 1-2)

**Deliverables:**
- [ ] Site registry data model (`src/sites.ts`)
- [ ] Directory structure creation
- [ ] Site CRUD operations
- [ ] Context resolution (`src/context.ts`)
- [ ] Active site tracking
- [ ] Path resolution refactor (replace hardcoded `vault/` paths)

**CLI Commands:**
- `fscrm site create`
- `fscrm site list`
- `fscrm site switch`
- `fscrm site delete`

**Tests:**
- Unit tests for site registry
- Integration tests for site switching
- Path resolution tests

### Phase 2: Entity Command Integration (Week 3)

**Deliverables:**
- [ ] Refactor all entity commands to use context
- [ ] Add `--site` flag to all commands
- [ ] Update validation to support per-site execution
- [ ] Refactor git hooks to be site-aware

**CLI Commands:**
- `fscrm new account --site=...`
- `fscrm validate --site=...`
- `fscrm validate --all-sites`

**Tests:**
- Test entity creation in different sites
- Test validation across sites
- Ensure no data leakage between sites

### Phase 3: Migration & Onboarding (Week 4)

**Deliverables:**
- [ ] Migration command for existing vaults
- [ ] Improved `fscrm init` for multi-tenancy
- [ ] Documentation updates
- [ ] Migration guide

**CLI Commands:**
- `fscrm migrate-to-multitenancy`
- `fscrm site import <path>`

**Tests:**
- Test migration from single vault
- Test clean install flow
- Test import of external vault

### Phase 4: Salesforce Integration (Week 5-6)

**Deliverables:**
- [ ] Per-site credential management
- [ ] Encrypted credential storage
- [ ] OAuth flow per site
- [ ] Per-site sync configuration
- [ ] Multi-site sync orchestration

**CLI Commands:**
- `fscrm site connect <slug>`
- `fscrm site disconnect <slug>`
- `fscrm sync --site=...`
- `fscrm sync --all-sites`

**Tests:**
- Test credential encryption/decryption
- Test per-site OAuth flow
- Test sync isolation
- Test conflict resolution

### Phase 5: UI/UX (Week 7-8) - Future Web App

**Deliverables:**
- [ ] Site switcher component
- [ ] Site management UI
- [ ] Active site indicator
- [ ] Keyboard shortcuts
- [ ] Site creation wizard

**Components:**
- `SiteSwitcher.tsx`
- `SiteAvatar.tsx` (circular avatar with two-letter label)
- `AddSiteModal.tsx`
- `SiteSettingsPanel.tsx`

**Tests:**
- Component tests for site switcher
- E2E tests for site switching flow
- Accessibility tests

### Phase 6: Advanced Features (Week 9+)

**Deliverables:**
- [ ] Site export/import for backup
- [ ] Site archival (soft-delete for inactive sites)
- [ ] Site activity dashboard (per-site analytics only)
- [ ] Bulk operations across sites (e.g., validate all, sync all)
- [ ] Site health monitoring and alerts

**Note**: No cross-site analytics or site templates. Each site represents a separate customer and remains completely isolated. Focus is laser-targeted at tiny SaaS startups.

## Technical Considerations

### Git Hook Challenges

**Problem**: Git hooks run at repo root, but we need per-site validation.

**Solution 1**: Monorepo with smart hooks
```bash
# .git/hooks/pre-commit
# Detect which sites have changes via git diff
# Run validation only for modified sites
```

**Solution 2**: Per-site repos (if using multi-repo strategy)
```bash
# sites/acme-corp/.git/hooks/pre-commit
# Only validates this site's vault
```

### Obsidian Vault Switching

**Challenge**: Obsidian doesn't support programmatic vault switching.

**Workarounds:**
1. **URI Protocol**: Use `obsidian://open?vault=...` URIs
   ```bash
   fscrm site open acme-corp --obsidian
   # Opens: obsidian://open?vault=/abs/path/to/sites/acme-corp/vault
   ```

2. **Manual Workflow**: Document how to use Obsidian's native vault switcher

3. **Symlink Approach** (risky): Update symlink and prompt user to restart Obsidian

### Performance at Scale

**Concern**: Loading 10+ sites with thousands of records each.

**Optimizations:**
- Lazy load site data (only active site in memory)
- Cache site metadata separately from entity data
- Index sites for fast lookup (slug → path map)
- Stream large entity lists
- Keep site registry lightweight (metadata only)

**Design Principle**: Sites are completely isolated. No cross-site operations, analytics, or search. Each site represents a separate customer with its own Salesforce org.

## Risks & Mitigation

### Risk 1: Data Loss During Migration

**Impact**: High
**Likelihood**: Medium

**Mitigation:**
- Backup vault before migration
- Dry-run mode for migration command
- Rollback mechanism (restore from backup)
- Extensive testing on sample vaults

### Risk 2: Credential Leakage

**Impact**: Critical
**Likelihood**: Low

**Mitigation:**
- Encrypt credentials at rest
- Use OS keychain for encryption keys
- Never log credentials
- Add credentials.enc to .gitignore
- Security audit of credential handling code

### Risk 3: Site Confusion

**Impact**: Medium
**Likelihood**: Medium

**Mitigation:**
- Clear visual indicators of active site
- Confirmation prompts for destructive actions
- Site name in CLI output
- Color-coding in UI

### Risk 4: Git Conflicts in Monorepo

**Impact**: Medium
**Likelihood**: High (if using monorepo)

**Mitigation:**
- Support per-site repos as alternative
- Educate users on monorepo vs multi-repo tradeoffs
- Provide merge conflict resolution guide
- Consider git worktrees for advanced users

### Risk 5: Obsidian UX Friction

**Impact**: Low
**Likelihood**: High

**Mitigation:**
- Document multi-vault workflow clearly
- Provide `fscrm site open` helper command
- Consider Obsidian plugin for seamless switching
- Accept this as Obsidian limitation (multi-window is native behavior)

## Success Metrics

### User Adoption
- % of users who create 2+ sites within first month
- Average number of sites per user
- Daily active site switches

### Data Integrity
- Zero data leakage incidents between sites
- Validation pass rate per site
- Successful migrations from single-vault

### Performance
- Site switch time <100ms (p95)
- Sync completion time per site
- UI responsiveness with 5+ sites

### Developer Experience
- CLI command completion time
- Number of bugs related to site context
- Documentation clarity score (user surveys)

## Design Decisions

### Resolved

1. **Site Limits**: ✅ Soft limit of 20 sites for current implementation. Future architecture will support unlimited sites with one site per user in a multi-user system.
2. **Cross-Site Analytics**: ✅ No cross-site analytics. Each customer/site is completely siloed.
3. **Site Templates**: ✅ No site templates. Laser-focused on tiny SaaS startups only.
4. **Site Labels**: ✅ Two-letter labels (like Slack) for current implementation. Custom icons are future enhancement.
5. **Site Sharing**: ✅ No site sharing. Each site represents a separate customer.

### Open Questions

1. **Site Archival**: Soft-delete vs hard-delete? Archive old sites?
2. **Naming Conflicts**: Prevent site slug collisions across renames?
3. **Default Site**: Should first site always be default, or prompt user?
4. **Label Generation**: Auto-generate two-letter labels from site name, or require manual input?
5. **Site Limit Enforcement**: Hard limit at 20, or soft warning with allow override?
6. **Multi-User Migration Path**: How to migrate from current 20-site-per-install to unlimited-sites-one-per-user?

## References

### Similar Implementations
- **Slack**: Workspace switcher in left sidebar, Cmd+K to switch
- **Discord**: Server list on far left, circular icons, hover for name
- **Notion**: Workspace dropdown in top-left, no visual switcher
- **VS Code**: Workspace trust, profile switcher

### Technical Resources
- [Obsidian URI Protocol](https://help.obsidian.md/Extending+Obsidian/Obsidian+URI)
- [Salesforce Multi-Org Patterns](https://developer.salesforce.com/docs/atlas.en-us.api_rest.meta/api_rest/intro_rest.htm)
- [Node.js Keytar](https://github.com/atom/node-keytar) - Secure credential storage

## Appendix

### Example User Workflow

**Scenario**: Consultant managing 3 CRM instances

1. **Setup**:
   ```bash
   fscrm site create "Client A" --slug=client-a
   fscrm site create "Client B" --slug=client-b
   fscrm site create "Personal Network" --slug=personal
   ```

2. **Daily Use**:
   ```bash
   # Morning: Check Client A deals
   fscrm site switch client-a
   fscrm new activity "Kickoff Call with Acme"

   # Afternoon: Update Client B
   fscrm site switch client-b
   fscrm new opportunity "Q4 Expansion"

   # Evening: Personal networking
   fscrm site switch personal
   fscrm new contact "Jane Doe - Met at conference"
   ```

3. **Sync**:
   ```bash
   # End of day: sync all sites to their respective SF orgs
   fscrm sync --all-sites
   ```

4. **Obsidian**:
   - Opens Client A vault in one window
   - Opens Personal vault in another window
   - Uses backlinks to navigate relationships

### Alternative Architectures Considered

#### Alternative 1: Database-Backed Multi-Tenancy

Use SQLite/Postgres with `site_id` on all tables instead of separate vaults.

**Rejected because**:
- Violates "Markdown is SSOT" principle
- Loses human-readability
- Incompatible with Obsidian
- Complex schema migrations

#### Alternative 2: Single Vault with Namespacing

Keep one vault, prefix all records with site slug: `[client-a] Acme Corp.md`

**Rejected because**:
- Still no true isolation
- Credential management complex
- Validation harder
- User confusion

#### Alternative 3: Separate Project Directories

Each site is a separate clone of the entire fs-crm repo.

**Rejected because**:
- Code duplication
- No unified CLI
- Update/maintenance nightmare
- No workspace switcher UX

## Conclusion

Multi-tenancy transforms FS-CRM from a single-instance tool into a professional multi-org CRM platform. By modeling the architecture after familiar patterns (Slack/Discord), we maintain intuitive UX while achieving true data isolation. The phased implementation allows incremental delivery and validates each component before building the next layer.

**Current Scope**: Support up to 20 sites per installation, each representing a separate customer's Salesforce org. Sites are completely isolated with two-letter labels (like Slack), no cross-site analytics, and laser-focused on tiny SaaS startups.

**Future Vision**: Evolution to unlimited sites in a true multi-user architecture where each customer gets exactly one site (one site per user model), enabling FS-CRM to scale as a SaaS platform itself.

**Next Steps:**
1. ✅ Review and approve this plan
2. Refine remaining open questions (archival strategy, label generation, etc.)
3. Create GitHub issues for Phase 1 tasks
4. Begin implementation of site registry

---

**Document History:**
- 2025-10-15: Initial draft (v1.0)
- 2025-10-15: Updated with design decisions (v1.1)
  - Added two-letter labels instead of icons
  - Removed cross-site analytics and site templates
  - Clarified 20-site limit and future unlimited architecture
  - Confirmed focus on tiny SaaS startups only
