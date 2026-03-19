# Plan: Monitor Markdown File Changes in Integration Test

**Date**: October 14, 2025
**Status**: Planning
**Goal**: Verify that quip-app actually writes changes to the markdown file on disk

---

## Current Test Behavior

The test currently:
1. ✅ Opens quip-app
2. ✅ Selects the first file (cyber-dynamics.md)
3. ✅ Types test content with timestamp
4. ✅ Waits for auto-save
5. ❌ **Does NOT verify the file was actually written to disk**

**Problem**: The test passes if nothing crashes, but doesn't verify the actual save worked!

---

## Server Behavior (from src/api.ts)

### PUT /api/files/* Endpoint (lines 490-599)

When quip-app saves a file:

1. **Receives PUT request** with `content` and `frontmatter`
2. **Reads old content** from disk (line 519-531)
3. **Writes new content** to disk using `fs.writeFileSync()` (line 551)
4. **Creates event** if content changed (line 566-577)
5. **Broadcasts WebSocket** message (line 579-587)

**Key insight**: The file is written SYNCHRONOUSLY with `fs.writeFileSync()`, so it's on disk immediately after the API call returns!

```typescript
// Line 551 in api.ts
fs.writeFileSync(fullPath, fileContent, 'utf8');
```

The flow is:
```
quip-app types → waits 2s → auto-save triggers →
  PUT /api/files/accounts/cyber-dynamics.md →
    fs.writeFileSync() → file on disk immediately!
```

---

## Simple Approach: Read File Before and After

**Strategy**: Use the Read tool to check the markdown file directly!

### Test Flow

```typescript
test('should save typed content to markdown file', async ({ browser }) => {
  // ... connect, navigate, select file (as current test) ...

  // 1. Read the file BEFORE typing
  const filePath = '/home/sness/github/sness23/sales/vault/accounts/cyber-dynamics.md';
  const beforeContent = fs.readFileSync(filePath, 'utf8');
  console.log(`✓ Original file size: ${beforeContent.length} chars`);

  // 2. Type test content with unique timestamp
  const testTimestamp = Date.now();
  const testText = `test-${testTimestamp}`;
  await editor.type(` ${testText}`);
  console.log(`✓ Typed: ${testText}`);

  // 3. Wait for auto-save (2 seconds + buffer)
  console.log('Waiting for auto-save...');
  await page.waitForTimeout(3500);

  // 4. Read the file AFTER saving
  const afterContent = fs.readFileSync(filePath, 'utf8');
  console.log(`✓ Updated file size: ${afterContent.length} chars`);

  // 5. VERIFY the test content is in the file
  expect(afterContent).toContain(testTimestamp.toString());
  console.log(`✅ Verified test content saved to disk!`);

  // 6. Optional: Clean up by removing test content
  // (leave it for manual inspection)
});
```

---

## Why This Works

### Advantages

1. ✅ **Simple** - Just read a file, no server monitoring needed
2. ✅ **Reliable** - File write is synchronous, so it's there when API returns
3. ✅ **End-to-end** - Tests the complete flow including file I/O
4. ✅ **No race conditions** - `fs.writeFileSync()` is atomic
5. ✅ **Easy to debug** - Can inspect the file manually if test fails

### Assumptions

1. **File exists** - `vault/accounts/cyber-dynamics.md` exists
2. **File is writable** - Test has permission to read it
3. **Predictable location** - We know the exact file path

All assumptions are safe because:
- The file is shown in the UI (we click it)
- Tests run locally with full file access
- Path is deterministic (`vault/accounts/{filename}`)

---

## Implementation Details

### Getting the File Path

The test already knows the filename:

```typescript
// Line 60 in test
const fileName = await firstFile.textContent();
// Returns: "cyber-dynamics.md"

// Build full path
const filePath = path.join(
  process.cwd(),
  'vault',
  'accounts',
  fileName
);
```

### Import Required Modules

```typescript
import fs from 'fs';
import path from 'path';
```

### Handle Existing Content

The file already has content, so we need to:

**Option 1: Check the content was added**
```typescript
// Verify new content is present
expect(afterContent).toContain(testTimestamp.toString());

// Verify content was actually added (length increased)
expect(afterContent.length).toBeGreaterThan(beforeContent.length);
```

**Option 2: Clean up after test**
```typescript
// Restore original content after test
test.afterEach(async () => {
  if (beforeContent) {
    fs.writeFileSync(filePath, beforeContent, 'utf8');
    console.log('✓ Restored original file content');
  }
});
```

---

## Alternative: Check Event Log

**Bonus verification**: The server logs events to `vault/_logs/events-{date}.md`

```typescript
// Check event was logged
const today = new Date().toISOString().slice(0, 10);
const eventLogPath = path.join(
  process.cwd(),
  'vault',
  '_logs',
  `events-${today}.md`
);

const eventLog = fs.readFileSync(eventLogPath, 'utf8');
expect(eventLog).toContain('cyber-dynamics.md');
expect(eventLog).toContain('update');
```

This provides additional confirmation that the save was processed correctly.

---

## Potential Issues

### Issue 1: File Modified by Others

**Problem**: Another process might modify the file during the test
**Solution**: Tests run in isolation, unlikely in practice
**Mitigation**: Use a unique test file if needed

### Issue 2: Auto-save Timing

**Problem**: Auto-save might take longer than expected
**Solution**: Wait 3.5 seconds (2s auto-save + 1.5s buffer)
**Alternative**: Poll the file until content changes

```typescript
// Poll until file changes
for (let i = 0; i < 10; i++) {
  const currentContent = fs.readFileSync(filePath, 'utf8');
  if (currentContent.includes(testTimestamp.toString())) {
    console.log(`✓ Content saved after ${i * 500}ms`);
    break;
  }
  await page.waitForTimeout(500);
}
```

### Issue 3: Git Detects Changes

**Problem**: Test creates real file changes that show up in `git status`
**Solution**:
- Option A: Restore original content in `afterEach`
- Option B: Add test files to `.gitignore`
- Option C: Leave changes for manual inspection

**Recommendation**: Option A for CI, Option C for local dev

---

## Enhanced Test Structure

```typescript
import { test, expect } from '@playwright/test';
import { chromium, type Browser, type BrowserContext, type Page } from 'playwright';
import fs from 'fs';
import path from 'path';

test.describe('Quip App Integration - File Persistence', () => {
  let browser: Browser;
  let context: BrowserContext;
  let page: Page;
  let filePath: string;
  let beforeContent: string;

  test.beforeAll(async () => {
    browser = await chromium.connectOverCDP('http://localhost:9222');
  });

  test.beforeEach(async () => {
    const contexts = browser.contexts();
    context = contexts.length > 0 ? contexts[0] : await browser.newContext();
    page = await context.newPage();
  });

  test.afterEach(async () => {
    // Restore original content if it was captured
    if (filePath && beforeContent) {
      try {
        fs.writeFileSync(filePath, beforeContent, 'utf8');
        console.log('✓ Restored original file content');
      } catch (err) {
        console.warn('⚠ Could not restore file:', err);
      }
    }
  });

  test('should save typed content to markdown file on disk', async () => {
    // Navigate and select file
    await page.goto('http://localhost:9002');
    await page.waitForSelector('.file-tree-item', { timeout: 10000 });

    const firstAccountFile = page.locator('.file-tree-item:has-text("cyber-dynamics.md")').first();
    const fileName = await firstAccountFile.textContent();
    await firstAccountFile.click();

    // Build file path
    filePath = path.join(process.cwd(), 'vault', 'accounts', fileName!.trim());
    console.log(`✓ Testing file: ${filePath}`);

    // Read file BEFORE typing
    beforeContent = fs.readFileSync(filePath, 'utf8');
    console.log(`✓ Original content: ${beforeContent.length} chars`);

    // Wait for editor and type content
    const editor = page.locator('.w-md-editor-text-input, .w-md-editor textarea').first();
    await editor.waitFor({ timeout: 5000 });
    await page.waitForTimeout(1000); // Wait for file to load

    const testTimestamp = Date.now();
    const testText = `test-${testTimestamp}`;

    await editor.click();
    await page.waitForTimeout(500);
    await editor.type(` ${testText}`);
    console.log(`✓ Typed: ${testText}`);

    // Wait for auto-save (2s + buffer)
    console.log('Waiting for auto-save...');
    await page.waitForTimeout(3500);

    // Read file AFTER saving
    const afterContent = fs.readFileSync(filePath, 'utf8');
    console.log(`✓ Updated content: ${afterContent.length} chars`);

    // VERIFY the test content is in the file
    expect(afterContent).toContain(testTimestamp.toString());
    expect(afterContent.length).toBeGreaterThan(beforeContent.length);

    console.log('✅ Test passed! Content saved to disk successfully.');

    // Take screenshot for evidence
    await page.screenshot({ path: 'test-results/quip-file-saved.png' });
  });
});
```

---

## Success Criteria

### Must Have
- ✅ Test reads file before typing
- ✅ Test reads file after auto-save
- ✅ Test verifies timestamp is in file
- ✅ Test verifies file size increased

### Nice to Have
- ✅ Test restores original content
- ✅ Test checks event log
- ✅ Test takes screenshot as evidence
- ✅ Test logs timing information

---

## Comparison to Original Plan

| Aspect | Monitor Server | Check File on Disk |
|--------|---------------|-------------------|
| **Complexity** | High | Low |
| **Dependencies** | Process monitoring | File system only |
| **Reliability** | Medium (timing) | High (synchronous) |
| **Debugging** | Hard | Easy (just read file) |
| **Implementation** | 2-3 hours | 30 minutes |
| **Flakiness** | Medium | Low |

**Recommendation**: Check file on disk (this approach)

---

## Next Steps

1. ✅ Review this plan
2. ✅ Implement file reading in test
3. ✅ Add assertions for content verification
4. ✅ Add cleanup in afterEach hook
5. ✅ Run test and verify it works
6. ✅ Update README with new test approach

---

## Related Files

- Test file: `tests/integration/quip-app.spec.ts`
- API endpoint: `src/api.ts:490-599` (PUT /api/files/*)
- Test data: `vault/accounts/cyber-dynamics.md`
- Event logs: `vault/_logs/events-{date}.md`

---

**Status**: Ready to implement
**Estimated Effort**: 30 minutes
**Risk**: Low (simple file I/O)
**Value**: High (actual end-to-end verification)
