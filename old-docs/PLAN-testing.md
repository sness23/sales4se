# PLAN: Testing Strategy for FS-CRM

Comprehensive testing plan to ensure reliability and prevent regressions as we expand the CRM system.

---

## Testing Goals

1. **Prevent Regressions** - Ensure existing functionality doesn't break when adding new features
2. **Validate Data Integrity** - All markdown files remain valid and properly structured
3. **Ensure Schema Compliance** - Frontmatter matches JSON schemas
4. **Verify Link Integrity** - All Obsidian links resolve correctly
5. **Test CLI Functionality** - Commands create valid records
6. **Enable CI/CD** - Automated testing on every commit

---

## Test Framework Selection

**Choice: Vitest**

**Why Vitest:**
- Native ESM support (matches our `"type": "module"`)
- TypeScript support out of the box
- Fast and modern
- Jest-compatible API
- Great for both unit and integration tests

**Alternatives considered:**
- Node.js built-in test runner (too basic for our needs)
- Jest (requires more config for ESM)
- Mocha (older, less TypeScript-friendly)

---

## Test Structure

```
tests/
  unit/
    cli.test.ts           # CLI command unit tests
    slugify.test.ts       # Utility function tests
    idFor.test.ts         # ID generation tests
  integration/
    create-entities.test.ts    # End-to-end entity creation
    validation.test.ts         # Full validation workflow
  validators/
    frontmatter.test.ts   # Schema validation tests
    links.test.ts         # Link validation tests (calls Python)
  vault/
    markdown-integrity.test.ts  # Existing vault files stay valid
    schema-compliance.test.ts   # All records match schemas
  fixtures/
    sample-records/       # Test markdown files
    test-vault/           # Temporary vault for tests
```

---

## Test Categories

### 1. Unit Tests (tests/unit/)

**Test individual functions in isolation**

#### cli.test.ts
```typescript
describe('slugify', () => {
  it('converts name to kebab-case', () => {
    expect(slugify('Acme Corporation')).toBe('acme-corporation')
  })

  it('removes special characters', () => {
    expect(slugify('Company! & Co.')).toBe('company-co')
  })

  it('handles edge cases', () => {
    expect(slugify('---test---')).toBe('test')
    expect(slugify('')).toBe('')
  })
})

describe('idFor', () => {
  it('generates account IDs with acc_ prefix', () => {
    const id = idFor('account')
    expect(id).toMatch(/^acc_[a-z0-9]{26}$/)
  })

  it('generates different IDs for each entity type', () => {
    expect(idFor('contact')).toMatch(/^con_/)
    expect(idFor('lead')).toMatch(/^led_/)
    expect(idFor('opportunity')).toMatch(/^opp_/)
  })

  it('generates unique IDs', () => {
    const id1 = idFor('account')
    const id2 = idFor('account')
    expect(id1).not.toBe(id2)
  })
})
```

#### writeMarkdown.test.ts
```typescript
describe('writeMarkdown', () => {
  it('creates file with correct frontmatter', () => {
    const tmpDir = mkdtempSync(path.join(tmpdir(), 'test-'))
    const fm = { id: 'acc_123', type: 'Account', name: 'Test' }
    const body = '# Test\n\nContent'

    writeMarkdown(tmpDir, 'test.md', fm, body)

    const content = readFileSync(path.join(tmpDir, 'test.md'), 'utf8')
    const parsed = matter(content)
    expect(parsed.data.id).toBe('acc_123')
    expect(parsed.content.trim()).toContain('# Test')
  })
})
```

---

### 2. Integration Tests (tests/integration/)

**Test complete workflows end-to-end**

#### create-entities.test.ts
```typescript
describe('Entity Creation', () => {
  let testVault: string

  beforeEach(() => {
    testVault = mkdtempSync(path.join(tmpdir(), 'vault-'))
    process.env.TEST_VAULT = testVault
  })

  afterEach(() => {
    rmSync(testVault, { recursive: true })
  })

  it('creates account with valid structure', async () => {
    const result = execSync(
      'node dist/index.js new account "Test Corp"',
      { cwd: ROOT, env: { ...process.env } }
    )

    const files = readdirSync(path.join(testVault, 'accounts'))
    expect(files).toContain('test-corp.md')

    const content = readFileSync(
      path.join(testVault, 'accounts', 'test-corp.md'),
      'utf8'
    )
    const parsed = matter(content)
    expect(parsed.data.type).toBe('Account')
    expect(parsed.data.name).toBe('Test Corp')
    expect(parsed.data.id).toMatch(/^acc_/)
  })

  it('creates contact linked to account', async () => {
    execSync('node dist/index.js new account "Acme Corp"')
    execSync(
      'node dist/index.js new contact --account acme-corp "Jane Doe" --email jane@acme.co'
    )

    const content = readFileSync(
      path.join(testVault, 'contacts', 'jane-doe.md'),
      'utf8'
    )
    const parsed = matter(content)
    expect(parsed.data.account).toBe('[[accounts/acme-corp]]')
    expect(parsed.data.email).toBe('jane@acme.co')
  })

  it('creates all entity types without errors', async () => {
    const entities = [
      'account "Test Account"',
      'contact --account test-account "Test Contact"',
      'lead "Test Lead" --email test@example.com',
      'opportunity --account test-account "Test Opp"',
      'campaign "Test Campaign"',
      'product "Test Product" --price 1000',
      'task "Test Task"',
      'activity "Test Activity"',
      'quote "Test Quote" --account test-account'
    ]

    for (const entity of entities) {
      expect(() => {
        execSync(`node dist/index.js new ${entity}`)
      }).not.toThrow()
    }
  })
})
```

#### validation.test.ts
```typescript
describe('Validation Workflow', () => {
  it('passes validation with valid records', async () => {
    // Create valid test records
    execSync('node dist/index.js new account "Valid Corp"')
    execSync('node dist/index.js new contact --account valid-corp "Valid Contact"')

    // Should not throw
    expect(() => {
      execSync('node dist/index.js validate')
    }).not.toThrow()
  })

  it('fails validation with invalid frontmatter', async () => {
    // Create account with invalid ID prefix
    const invalidFile = path.join(testVault, 'accounts', 'invalid.md')
    writeFileSync(invalidFile, `---
id: wrong_123
type: Account
name: Invalid
---
# Invalid
`)

    expect(() => {
      execSync('node dist/index.js validate')
    }).toThrow()
  })

  it('fails validation with dangling links', async () => {
    const danglingFile = path.join(testVault, 'contacts', 'dangling.md')
    writeFileSync(danglingFile, `---
id: con_123
type: Contact
name: Dangling
account: '[[accounts/nonexistent]]'
---
# Dangling
`)

    expect(() => {
      execSync('node dist/index.js validate')
    }).toThrow()
  })
})
```

---

### 3. Validator Tests (tests/validators/)

**Test the validation logic itself**

#### frontmatter.test.ts
```typescript
import Ajv from 'ajv'
import addFormats from 'ajv-formats'

describe('Frontmatter Validation', () => {
  let ajv: Ajv

  beforeEach(() => {
    ajv = new Ajv({ allErrors: true, strict: false, validateSchema: false })
    addFormats(ajv)
  })

  it('validates Account schema', () => {
    const schema = JSON.parse(
      readFileSync('vault/_schemas/Account.schema.json', 'utf8')
    )
    const validate = ajv.compile(schema)

    const validAccount = {
      id: 'acc_01k7djy3vnezx59arwm93xs613',
      type: 'Account',
      name: 'Test Corp',
      lifecycle_stage: 'prospect'
    }

    expect(validate(validAccount)).toBe(true)
  })

  it('rejects Account with wrong ID prefix', () => {
    const schema = JSON.parse(
      readFileSync('vault/_schemas/Account.schema.json', 'utf8')
    )
    const validate = ajv.compile(schema)

    const invalid = {
      id: 'con_123', // Wrong prefix
      type: 'Account',
      name: 'Test'
    }

    expect(validate(invalid)).toBe(false)
    expect(validate.errors).toBeDefined()
  })

  it('validates all entity schemas', () => {
    const schemas = [
      'Account', 'Contact', 'Lead', 'Opportunity',
      'Campaign', 'Product', 'Quote', 'Task', 'Activity'
    ]

    for (const entityType of schemas) {
      const schema = JSON.parse(
        readFileSync(`vault/_schemas/${entityType}.schema.json`, 'utf8')
      )

      // Should compile without errors
      expect(() => ajv.compile(schema)).not.toThrow()
    }
  })
})
```

#### links.test.ts
```typescript
describe('Link Validation', () => {
  it('validates Obsidian wikilinks', async () => {
    // Create test vault
    mkdirSync(path.join(testVault, 'accounts'))
    mkdirSync(path.join(testVault, 'contacts'))

    writeFileSync(
      path.join(testVault, 'accounts', 'acme.md'),
      `---
id: acc_123
type: Account
name: Acme
---
# Acme
`
    )

    writeFileSync(
      path.join(testVault, 'contacts', 'jane.md'),
      `---
id: con_456
type: Contact
name: Jane
account: '[[accounts/acme]]'
---
# Jane
`
    )

    // Run Python validator
    const result = spawnSync('python3', ['vault/_hooks/validate_links.py'], {
      cwd: testVault
    })

    expect(result.status).toBe(0)
    expect(result.stdout.toString()).toContain('Links OK')
  })

  it('detects dangling links', async () => {
    writeFileSync(
      path.join(testVault, 'contacts', 'dangling.md'),
      `---
id: con_789
type: Contact
name: Dangling
account: '[[accounts/nonexistent]]'
---
# Dangling
`
    )

    const result = spawnSync('python3', ['vault/_hooks/validate_links.py'])

    expect(result.status).not.toBe(0)
    expect(result.stdout.toString()).toContain('Dangling')
  })
})
```

---

### 4. Vault Integrity Tests (tests/vault/)

**Test that existing vault files remain valid**

#### markdown-integrity.test.ts
```typescript
describe('Vault Markdown Integrity', () => {
  it('all markdown files have valid frontmatter', () => {
    const folders = [
      'accounts', 'contacts', 'leads', 'opportunities',
      'campaigns', 'products', 'quotes', 'tasks', 'activities'
    ]

    for (const folder of folders) {
      const dir = path.join('vault', folder)
      if (!existsSync(dir)) continue

      const files = readdirSync(dir).filter(f => f.endsWith('.md'))

      for (const file of files) {
        const content = readFileSync(path.join(dir, file), 'utf8')

        // Should parse without errors
        expect(() => matter(content)).not.toThrow()

        const parsed = matter(content)

        // Should have required fields
        expect(parsed.data.id).toBeDefined()
        expect(parsed.data.type).toBeDefined()
        expect(parsed.data.id).toMatch(/^[a-z]{3}_[a-z0-9]{26}$/)
      }
    }
  })

  it('all files have correct ID prefixes', () => {
    const prefixMap = {
      accounts: 'acc_',
      contacts: 'con_',
      leads: 'led_',
      opportunities: 'opp_',
      campaigns: 'cmp_',
      products: 'prd_',
      quotes: 'quo_',
      tasks: 'tsk_',
      activities: 'act_'
    }

    for (const [folder, prefix] of Object.entries(prefixMap)) {
      const dir = path.join('vault', folder)
      if (!existsSync(dir)) continue

      const files = readdirSync(dir).filter(f => f.endsWith('.md'))

      for (const file of files) {
        const content = readFileSync(path.join(dir, file), 'utf8')
        const parsed = matter(content)

        expect(parsed.data.id).toMatch(new RegExp(`^${prefix}`))
      }
    }
  })

  it('all wikilinks use folder-based format', () => {
    const folders = ['contacts', 'opportunities', 'quotes']
    const linkPattern = /\[\[([^\]]+)\]\]/g

    for (const folder of folders) {
      const dir = path.join('vault', folder)
      if (!existsSync(dir)) continue

      const files = readdirSync(dir).filter(f => f.endsWith('.md'))

      for (const file of files) {
        const content = readFileSync(path.join(dir, file), 'utf8')
        const matches = content.matchAll(linkPattern)

        for (const match of matches) {
          const link = match[1]

          // Should NOT contain colons (old format)
          expect(link).not.toContain(':')

          // Should contain forward slash OR be a simple slug
          expect(link).toMatch(/^[a-z0-9\-\/]+$/)
        }
      }
    }
  })
})
```

#### schema-compliance.test.ts
```typescript
describe('Schema Compliance', () => {
  let ajv: Ajv

  beforeEach(() => {
    ajv = new Ajv({ allErrors: true, strict: false, validateSchema: false })
    addFormats(ajv)
  })

  it('all vault records pass schema validation', () => {
    const typeToFolder = {
      Account: 'accounts',
      Contact: 'contacts',
      Lead: 'leads',
      Opportunity: 'opportunities',
      Campaign: 'campaigns',
      Product: 'products',
      Quote: 'quotes',
      Task: 'tasks',
      Activity: 'activities'
    }

    for (const [entityType, folder] of Object.entries(typeToFolder)) {
      const schemaPath = `vault/_schemas/${entityType}.schema.json`
      const schema = JSON.parse(readFileSync(schemaPath, 'utf8'))
      const validate = ajv.compile(schema)

      const dir = path.join('vault', folder)
      if (!existsSync(dir)) continue

      const files = readdirSync(dir).filter(f => f.endsWith('.md'))

      for (const file of files) {
        const content = readFileSync(path.join(dir, file), 'utf8')
        const parsed = matter(content)

        const isValid = validate(parsed.data)

        if (!isValid) {
          console.error(`Validation failed for ${folder}/${file}:`)
          console.error(validate.errors)
        }

        expect(isValid).toBe(true)
      }
    }
  })
})
```

---

## Test Data Management

### Test Fixtures

Create sample data for isolated testing:

```
tests/fixtures/
  valid-records/
    account.md
    contact.md
    opportunity.md
  invalid-records/
    bad-id-prefix.md
    missing-required.md
    dangling-link.md
  schemas/
    (copies of vault/_schemas for testing)
```

### Test Vault

For integration tests, create a temporary vault:

```typescript
function createTestVault(): string {
  const tmpDir = mkdtempSync(path.join(tmpdir(), 'fscrm-test-'))

  // Copy schemas
  cpSync('vault/_schemas', path.join(tmpDir, '_schemas'), { recursive: true })
  cpSync('vault/_hooks', path.join(tmpDir, '_hooks'), { recursive: true })

  // Create entity directories
  const dirs = [
    'accounts', 'contacts', 'leads', 'opportunities',
    'campaigns', 'products', 'quotes', 'tasks', 'activities'
  ]

  for (const dir of dirs) {
    mkdirSync(path.join(tmpDir, dir))
  }

  return tmpDir
}
```

---

## Test Scripts

Add to `package.json`:

```json
{
  "scripts": {
    "test": "vitest",
    "test:watch": "vitest --watch",
    "test:coverage": "vitest --coverage",
    "test:unit": "vitest tests/unit",
    "test:integration": "vitest tests/integration",
    "test:vault": "vitest tests/vault"
  }
}
```

---

## Coverage Goals

**Minimum coverage targets:**
- **Unit tests:** 80% line coverage
- **Integration tests:** All CLI commands
- **Vault tests:** 100% of existing records validated

**Critical paths to cover:**
- Entity creation (all 9 types)
- ID generation (unique, correct prefixes)
- Link validation (valid + dangling)
- Schema validation (valid + invalid)
- File operations (read, write, update)

---

## CI/CD Integration

### GitHub Actions workflow (.github/workflows/test.yml)

```yaml
name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Setup Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.11'

      - name: Install Python dependencies
        run: pip install pyyaml

      - name: Install dependencies
        run: npm ci

      - name: Build
        run: npm run build

      - name: Run tests
        run: npm test

      - name: Validate vault
        run: npm run validate
```

---

## Testing Workflow

### Before Adding New Features

1. Run full test suite: `npm test`
2. Ensure vault validation passes: `npm run validate`
3. Check coverage: `npm run test:coverage`

### When Adding New Entity Types

1. Add unit tests for new entity creation
2. Update vault integrity tests to include new folder
3. Create fixtures for valid/invalid examples
4. Add integration test for full workflow

### Before Committing

```bash
npm run build       # Build passes
npm test           # All tests pass
npm run validate   # Vault validation passes
git add .
git commit -m "..."
```

---

## Known Test Challenges

### 1. Python Validator Testing
- **Challenge:** Testing Python code from Node.js tests
- **Solution:** Use `spawnSync` to call Python validator, check exit codes

### 2. Filesystem Operations
- **Challenge:** Tests creating real files can conflict
- **Solution:** Use `mkdtempSync` for isolated test vaults, cleanup in `afterEach`

### 3. ULID Generation
- **Challenge:** ULIDs are random, hard to test exact values
- **Solution:** Test format/pattern instead of exact values

### 4. Existing Vault Data
- **Challenge:** Don't want tests to modify real vault
- **Solution:** Create separate test vault, or mock filesystem

---

## Next Steps

1. ✅ Create this testing plan
2. Install Vitest and dependencies
3. Create test directory structure
4. Write unit tests (CLI utilities)
5. Write integration tests (entity creation)
6. Write validator tests
7. Write vault integrity tests
8. Add test scripts to package.json
9. Run and debug all tests
10. Set up CI/CD with GitHub Actions

---

## Success Criteria

- [ ] All 9 entity types have creation tests
- [ ] All 73 vault records pass validation tests
- [ ] Link validation tests pass
- [ ] Schema validation tests pass
- [ ] 80%+ code coverage
- [ ] CI/CD pipeline runs on every commit
- [ ] No false positives or flaky tests

---

**Last Updated:** 2025-10-13
**Status:** Planning complete, ready for implementation
