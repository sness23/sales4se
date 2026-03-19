# PLAN-first.md: Getting Started with FS-CRM

This guide walks you through the essential first steps to get the FS-CRM repository up and running.

## Prerequisites

Before starting, ensure you have:

- **Node.js** (v18 or higher recommended)
- **npm** (comes with Node.js)
- **Git** (for version control and hooks)
- **Obsidian** (optional, but recommended for the full CRM experience)
- **Python 3** (required for link validation hooks)

## Step-by-Step Setup

### 1. Install Dependencies

Run npm install to fetch all required packages:

```bash
npm install
```

This installs:
- TypeScript compiler and runtime (`tsx`, `typescript`)
- CLI framework (`commander`)
- Schema validation (`ajv`, `ajv-formats`)
- YAML/frontmatter parsing (`gray-matter`, `js-yaml`)
- ULID generation (`ulidx`)

### 2. Build the TypeScript CLI

Compile the TypeScript source to JavaScript:

```bash
npm run build
```

This creates the `dist/` directory with the compiled `fscrm` CLI tool.

**Verify the build:**
```bash
node dist/index.js --help
```

You should see the CLI command list.

### 3. Initialize the Vault Structure

Run the init command to create the CRM vault structure:

```bash
npm run init
# OR: node dist/index.js init
```

This creates:
- `vault/` directory with subdirectories:
  - `_schemas/` - JSON Schema definitions for each entity type
  - `_hooks/` - Git pre-commit and pre-push validation scripts
  - `_automation/` - AI agent configurations (future)
  - `settings/` - Configuration files (`crm.yaml`)
  - `accounts/`, `contacts/`, `opportunities/`, `activities/` - Entity record directories
- Sample schema files for Account, Contact, Opportunity, and Activity entities
- Validation scripts (frontmatter + link validators)

### 4. Install Git Hooks

Set up automatic validation on commits and pushes:

```bash
node dist/index.js install-hooks
```

This installs:
- **pre-commit hook**: Validates frontmatter against JSON Schemas
- **pre-push hook**: Validates typed links and referential integrity

**What the hooks do:**
- Prevent commits with invalid YAML frontmatter
- Catch dangling references (`[[Account:nonexistent]]`)
- Ensure ID prefixes match entity types (`acc_`, `con_`, `opp_`, `act_`)

### 5. Set Up Git for the Vault (Recommended)

The vault can be a git repository (or git submodule) for version control:

```bash
cd vault
git init
git remote add origin <your-vault-repo-url>
cd ..
```

**Benefits of git-backed vault:**
- Automatic versioning of all CRM changes
- Full audit trail with commit history
- Automatic backup to remote repository
- Collaboration support with merge conflict resolution

### 6. Create Your First Records

Test the system by creating sample records:

```bash
# Create an account (auto-commits and pushes if vault is a git repo)
node dist/index.js new account "Acme Corporation"

# Create a contact linked to that account
node dist/index.js new contact --account acme-corporation "Jane Doe" --email jane@acme.co

# Create an opportunity
node dist/index.js new opportunity --account acme-corporation "Q1 2025 Enterprise Deal"

# Create an activity
node dist/index.js new activity "Discovery Call Notes"
```

Records are created as Markdown files in `vault/{entity-type}/`.

**Git Integration:**
- If `vault/` is a git repository, each entity creation automatically:
  1. Creates the markdown file
  2. Commits with message: `"Create Account: Acme Corporation"`
  3. Pushes to remote

**Git Control Flags:**
```bash
# Create without committing
node dist/index.js new account "Test Corp" --no-commit

# Commit but don't push
node dist/index.js new account "Test Corp" --no-push
```

### 7. Validate the Vault

Run the full validation suite:

```bash
npm run validate
# OR: node dist/index.js validate
```

This runs both validators:
1. **Frontmatter validation**: Checks YAML against JSON Schemas
2. **Link validation**: Verifies all `[[Type:slug]]` references resolve

**Expected output:**
```
✓ Frontmatter validation passed
✓ Link validation passed
```

### 8. Open in Obsidian (Optional but Recommended)

To get the full CRM experience:

1. Open Obsidian
2. Select "Open folder as vault"
3. Navigate to `vault/` directory
4. Click "Open"

**Obsidian features you can now use:**
- Click on `[[Account:acme-corporation]]` links to navigate between records
- View backlinks panel to see all references to an entity
- Use graph view to visualize relationships
- Install Dataview plugin for dynamic CRM dashboards
- Use templates for consistent record creation

## Verify Your Setup

Run these checks to ensure everything is working:

### Check 1: CLI is Built
```bash
node dist/index.js --version
```

### Check 2: Vault Structure Exists
```bash
ls -la vault/
```

Should show: `_schemas/`, `_hooks/`, `accounts/`, `contacts/`, `opportunities/`, `activities/`

### Check 3: Hooks are Installed
```bash
ls -la .git/hooks/
```

Should show executable `pre-commit` and `pre-push` files

### Check 4: Validation Passes
```bash
npm run validate
```

Should show no errors

## Common Issues

### "command not found: node"
Install Node.js from https://nodejs.org/

### Build fails with TypeScript errors
Ensure you're using Node.js v18+ and have run `npm install`

### Hooks not running
- Ensure hooks are executable: `chmod +x .git/hooks/pre-commit .git/hooks/pre-push`
- Verify Python 3 is installed: `python3 --version`

### Validation fails on sample records
Check that:
- Frontmatter syntax is valid YAML
- ID fields have correct prefixes (`acc_`, `con_`, etc.)
- Typed links match existing file slugs

### Git push fails or warnings about no remote
If vault is a git repository but git operations fail:
- Check if remote is configured: `cd vault && git remote -v`
- Set up remote: `cd vault && git remote add origin <url>`
- Manual push: `cd vault && git push`
- Use `--no-commit` flag to skip git operations during testing

## Next Steps

Now that your vault is set up:

1. **Read the Architecture**: Review `CLAUDE.md` for the full system design
2. **Customize Schemas**: Edit `vault/_schemas/*.schema.json` to match your CRM needs
3. **Create Templates**: Add Obsidian templates for consistent record creation
4. **Explore Dataview**: Install the Dataview plugin for dynamic queries
5. **Review the Blueprint**: Read `docs/fs_crm_obsidian_native_ai_crm_system_design_blueprint.md` for the philosophical foundation

## Development Workflow

For ongoing development:

```bash
# During development (uses tsx, no build needed)
npm run dev -- new account "Test Corp"

# For production use (requires build)
npm run build
node dist/index.js new account "Test Corp"

# Run validation frequently
npm run validate

# Commit with confidence (hooks run automatically)
git add .
git commit -m "Add new account records"
```

## Getting Help

- **CLI Commands**: Run `node dist/index.js --help` or `node dist/index.js [command] --help`
- **Architecture Questions**: See `CLAUDE.md` in the repository root
- **Schema Format**: Review JSON Schema files in `vault/_schemas/`
- **Validation Logic**: Check `vault/_hooks/validate_frontmatter.mjs` and `validate_links.py`

---

**You're ready to build your filesystem-first CRM!** 🚀
