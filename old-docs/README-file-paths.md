# File Path Conventions

**Created:** 2025-10-31

## Canonical Path Structure

All data files in this project use `/Users/sness/data` as the **canonical path**, regardless of the operating system.

### Path Mapping

```
Canonical (macOS):  /Users/sness/data
Mounted (Linux):    /home/sness/data
```

### Why This Matters

The data directory is mounted on Linux systems for easy access, but **all code should reference the canonical macOS path**:

```typescript
// ✅ CORRECT - Use canonical path
const VAULT = '/Users/sness/data/dev/doibio/vault';
const SCHOLARMD = '/Users/sness/data/vaults/scholarmd';

// ❌ INCORRECT - Don't use Linux mount path
const VAULT = '/home/sness/data/dev/doibio/vault';
```

### Directory Structure

```
/Users/sness/data/
  dev/
    doibio/                    # Main project directory
      vault/                   # CRM vault (event-sourced)
        _logs/                 # Event logs and channels.db
        parties/               # Party markdown files
        individuals/           # Individual markdown files
        party-identifications/ # Cross-system ID resolution
        scholarmd/             # Symlink to ../../../vaults/scholarmd
      party-app/               # Party management UI
      comms-app/               # Chat/messaging UI
      ...
  vaults/
    scholarmd/                 # Google Scholar data (external)
      scholars/                # Scholar markdown files
        hctjkpiaaaaj.md        # Scholar profiles (lowercase filenames)
        ...
```

### Symlinks

The project uses symlinks to connect external data directories:

```bash
# Scholar data symlink
cd /Users/sness/data/dev/doibio/vault
ln -s ../../../vaults/scholarmd scholarmd
```

This creates:
```
/Users/sness/data/dev/doibio/vault/scholarmd → /Users/sness/data/vaults/scholarmd
```

### Code Guidelines

1. **Always use canonical paths** in TypeScript/JavaScript code
2. **Use relative paths** when possible for better portability
3. **Document external dependencies** (like scholarmd symlink) in `.gitignore` and docs
4. **Test path resolution** on both macOS and Linux when making filesystem changes

### Testing Considerations

When running tests:

- On macOS: Paths resolve directly to `/Users/sness/data`
- On Linux: OS automatically translates via mount point to `/home/sness/data`
- Tests should be path-agnostic by using environment variables or constants

### Environment Variables

For maximum portability, consider using:

```typescript
const DATA_ROOT = process.env.DATA_ROOT || '/Users/sness/data';
const VAULT = path.join(DATA_ROOT, 'dev/doibio/vault');
```

### Common Pitfalls

❌ **Hardcoding Linux paths**
```typescript
const db = '/home/sness/data/dev/doibio/vault/_logs/channels.db';
```

✅ **Using canonical paths**
```typescript
const db = '/Users/sness/data/dev/doibio/vault/_logs/channels.db';
```

❌ **Assuming current working directory**
```typescript
const vault = './vault';  // May fail depending on where process is run
```

✅ **Using absolute canonical paths**
```typescript
const vault = '/Users/sness/data/dev/doibio/vault';
```

### Related Documentation

- `.gitignore` - Lists excluded symlinks and external directories
- `docs/RESEARCH-scholar-view.md` - Scholar data integration using symlinks
- `docs/PLAN-google-scholar-vault.md` - Google Scholar import architecture
