# Integration Testing Plan v0 - Simplified Quip-App Test

**Date**: October 14, 2025
**Status**: Planning
**Goal**: Simple browser-based integration test for quip-app using existing browser approach

---

## What Went Wrong with PLAN-integration-tests.md

The previous plan was **too ambitious**:
- ❌ Tried to test all 3 apps simultaneously (quip, slack, sf)
- ❌ Required complex service orchestration
- ❌ WebSocket monitoring complexity
- ❌ Multi-app propagation testing
- ❌ Too many moving parts to debug
- ❌ 4-6 hour implementation estimate

## New Approach: Start Simple

**Philosophy**: Test ONE thing well, then expand

Focus on **quip-app only**:
- ✅ Simple browser interaction
- ✅ Use existing browser (like playwrightscape)
- ✅ Basic flow: open → select file → type → save → verify logs
- ✅ ~30 minutes to implement
- ✅ Easy to debug

---

## Test Scenario

**User Story**: Open quip-app, edit a document, verify the save happens

**Flow**:
1. Connect to existing Chrome browser (using CDP like playwrightscape)
2. Navigate to quip-app at http://localhost:5174
3. Wait for file tree to load
4. Click on a specific document (e.g., an account file)
5. Type something in the editor
6. Click Save button
7. Verify console logs show API call succeeded
8. Verify "Saved" status appears in UI

---

## Why Use Existing Browser (CDP)?

**Benefits**:
- ✅ Uses your existing browser with all cookies/sessions
- ✅ No need to launch/manage browser lifecycle
- ✅ Can use existing dev tools for debugging
- ✅ Feels more like real user interaction
- ✅ Proven approach (we already use it in playwrightscape)

**Setup**:
```bash
# Start Chrome with remote debugging once
google-chrome --remote-debugging-port=9222

# Then run tests anytime
npm run test:integration:quip
```

---

## Implementation

### File: `tests/integration/quip-app.spec.ts`

```typescript
import { chromium } from 'playwright';

describe('Quip App Integration', () => {
  it('should open a document, edit it, and save', async () => {
    // Connect to existing Chrome browser
    const browser = await chromium.connectOverCDP('http://localhost:9222');
    console.log('✓ Connected to existing Chrome browser');

    // Get existing context or create new one
    const contexts = browser.contexts();
    const context = contexts.length > 0 ? contexts[0] : await browser.newContext();

    // Create new page
    const page = await context.newPage();

    // Listen for console messages to verify API calls
    const consoleLogs: string[] = [];
    page.on('console', msg => {
      consoleLogs.push(msg.text());
    });

    // Navigate to quip-app
    await page.goto('http://localhost:5174');
    console.log('✓ Navigated to quip-app');

    // Wait for file tree to load
    await page.waitForSelector('.file-tree-item', { timeout: 10000 });
    console.log('✓ File tree loaded');

    // Select first account file
    const firstAccountFile = page.locator('.file-tree-item:has-text("accounts/")').first();
    await firstAccountFile.click();
    console.log('✓ Selected document');

    // Wait for editor to load
    await page.waitForSelector('.markdown-editor', { timeout: 5000 });
    console.log('✓ Editor loaded');

    // Type something in the editor
    const testContent = `# Test Edit ${Date.now()}\n\nIntegration test content.`;
    const editor = page.locator('.markdown-editor textarea, .markdown-editor [contenteditable]').first();
    await editor.fill(testContent);
    console.log('✓ Typed content');

    // Click Save button
    const saveButton = page.locator('button:has-text("Save")');
    await saveButton.click();
    console.log('✓ Clicked Save');

    // Wait for save to complete - look for "Saved" status
    await page.waitForSelector('.save-status:has-text("Saved")', { timeout: 5000 });
    console.log('✓ Save completed');

    // Verify API call happened (check console logs)
    const hasApiCall = consoleLogs.some(log =>
      log.includes('PUT /api/files') || log.includes('saved')
    );

    if (hasApiCall) {
      console.log('✓ API call logged');
    } else {
      console.log('⚠ No API call found in console logs (may be normal)');
    }

    // Take screenshot for manual verification
    await page.screenshot({ path: 'test-results/quip-integration-test.png' });
    console.log('✓ Screenshot saved');

    console.log('\n✅ Test completed successfully!');
    console.log('The browser tab will remain open. Close manually or press Ctrl+C.');

    // Keep page open for manual inspection
    await page.waitForTimeout(2000);
  });
});
```

### Alternative: Simple Node Script (No Test Framework)

If you want something even simpler without the test framework overhead:

**File**: `scripts/test-quip-manual.js`

```javascript
const { chromium } = require('playwright');

(async () => {
  try {
    console.log('Connecting to Chrome...');
    const browser = await chromium.connectOverCDP('http://localhost:9222');

    const contexts = browser.contexts();
    const context = contexts.length > 0 ? contexts[0] : await browser.newContext();
    const page = await context.newPage();

    // Set up console logging
    page.on('console', msg => {
      console.log(`[BROWSER] ${msg.text()}`);
    });

    console.log('Navigating to quip-app...');
    await page.goto('http://localhost:5174');

    console.log('Waiting for file tree...');
    await page.waitForSelector('.file-tree-item', { timeout: 10000 });

    console.log('Selecting first document...');
    const firstFile = await page.locator('.file-tree-item').first();
    await firstFile.click();

    console.log('Waiting for editor...');
    await page.waitForSelector('.markdown-editor', { timeout: 5000 });

    console.log('Typing content...');
    const editor = page.locator('.markdown-editor textarea').first();
    await editor.fill(`# Test ${Date.now()}\n\nTesting!`);

    console.log('Saving...');
    const saveBtn = page.locator('button:has-text("Save")');
    await saveBtn.click();

    console.log('Waiting for save confirmation...');
    await page.waitForSelector('.save-status:has-text("Saved")', { timeout: 5000 });

    console.log('\n✅ SUCCESS! Document saved.');
    console.log('Check the browser tab to verify.');
    console.log('\nPress Ctrl+C to exit.');

    // Keep running
    await new Promise(() => {});
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.log('\nMake sure:');
    console.log('1. Chrome is running with: google-chrome --remote-debugging-port=9222');
    console.log('2. Quip-app is running on: http://localhost:5174');
    console.log('3. API server is running on: http://localhost:9600');
    process.exit(1);
  }
})();
```

---

## Setup Steps

### 1. Playwright Configuration

Create `playwright.config.quip.ts` (separate from the main config):

```typescript
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/integration',
  testMatch: '**/quip-app.spec.ts',
  timeout: 30000,
  use: {
    // Don't launch browser - we'll connect to existing one
    launchOptions: undefined,
  },
});
```

### 2. Package.json Scripts

Add to `package.json`:

```json
{
  "scripts": {
    "test:integration:quip": "playwright test --config=playwright.config.quip.ts",
    "test:quip:manual": "node scripts/test-quip-manual.js"
  }
}
```

### 3. Prerequisites Checklist

Before running tests:

```bash
# 1. Start Chrome with remote debugging
google-chrome --remote-debugging-port=9222

# 2. Start API server
npm run api:dev

# 3. Start quip-app
npm --prefix quip-app run dev

# 4. Wait for services to be ready
# - Chrome: Check browser is open
# - API: http://localhost:9600/health
# - Quip: http://localhost:5174
```

---

## Running the Test

### Option 1: Playwright Test (Recommended)

```bash
# Run test
npm run test:integration:quip

# Run with headed mode (see browser)
npx playwright test --config=playwright.config.quip.ts --headed

# Run with debug mode (step through)
npx playwright test --config=playwright.config.quip.ts --debug
```

### Option 2: Simple Script

```bash
# Run simple test script
npm run test:quip:manual
```

---

## What to Check

After test runs:

1. **Browser Tab**: Should show quip-app with edited document
2. **Console**: Should show:
   - ✓ Connected to Chrome
   - ✓ File tree loaded
   - ✓ Editor loaded
   - ✓ Save completed
3. **Screenshot**: `test-results/quip-integration-test.png`
4. **Vault**: Check if file actually changed on disk
   ```bash
   git status
   # Should show modified file in vault/accounts/
   ```

---

## Troubleshooting

### Error: Cannot connect to Chrome

**Solution**: Start Chrome with remote debugging:
```bash
google-chrome --remote-debugging-port=9222
```

### Error: Selector not found

**Solution**: Check selector names match your actual quip-app components:
```bash
# Open quip-app and inspect elements to get correct selectors
```

Common selectors to verify:
- `.file-tree-item` → actual file tree class name
- `.markdown-editor` → actual editor class name
- `button:has-text("Save")` → actual save button text

### Error: Connection refused to localhost:5174

**Solution**: Start quip-app:
```bash
npm --prefix quip-app run dev
```

### Test passes but file doesn't change

**Solution**: Check API logs to see if save request actually happened:
```bash
# API console should show:
# PUT /api/files/accounts/some-file.md
```

---

## Future Enhancements

Once this basic test works, we can:

1. **Add More Assertions**:
   - Verify file content on disk
   - Check API response status
   - Verify frontmatter preserved

2. **Add More Scenarios**:
   - Create new document
   - Delete document
   - Edit frontmatter
   - Navigate between files

3. **Check Console Logs**:
   - Parse console.log messages
   - Verify no errors logged
   - Check for specific API responses

4. **Expand to Other Apps**:
   - Similar test for slack-app
   - Similar test for sf-app
   - Then combine into multi-app tests

---

## Success Criteria

### Phase 1: Basic Test (THIS PLAN)
- ✅ Can connect to existing Chrome
- ✅ Can open quip-app
- ✅ Can select a document
- ✅ Can type in editor
- ✅ Can save
- ✅ Save confirmation appears
- ✅ Test runs in < 30 seconds

### Phase 2: Verification
- ✅ Verify file changed on disk
- ✅ Verify API logs show correct request
- ✅ Verify no errors in console

### Phase 3: Automation
- ✅ Add to CI (maybe skip for now)
- ✅ Add more test scenarios
- ✅ Test error handling

---

## Timeline

| Task | Duration | Notes |
|------|----------|-------|
| Create test script | 15 min | Simple version first |
| Test and debug selectors | 15 min | Adjust for actual UI |
| Add assertions | 15 min | Verify save worked |
| Documentation | 15 min | This doc + README |
| **Total** | **~1 hour** | Much better than 4-6 hours! |

---

## Comparison: v0 vs Original Plan

| Aspect | Original Plan | This Plan (v0) |
|--------|---------------|----------------|
| **Apps Tested** | 3 (quip, slack, sf) | 1 (quip only) |
| **Complexity** | High | Low |
| **Browser** | Launch new | Use existing (CDP) |
| **WebSockets** | Monitor & verify | Not needed |
| **Service Start** | Complex orchestration | Manual (already running) |
| **Implementation** | 4-6 hours | ~1 hour |
| **Debugging** | Hard (many services) | Easy (one app) |
| **Flakiness** | Higher risk | Lower risk |
| **Value** | High (but risky) | Medium (but achievable) |

---

## Next Steps

1. **Create test script** - Start with simple Node script
2. **Run manually** - Test with existing Chrome
3. **Debug selectors** - Adjust to match actual UI
4. **Add assertions** - Verify file changed
5. **Document learnings** - What worked, what didn't
6. **Iterate** - Add more scenarios if this works

---

## Key Learnings from Original Plan

1. **Start simple** - Don't try to test everything at once
2. **Use existing tools** - CDP approach from playwrightscape works great
3. **Manual setup OK** - Don't need full automation on day 1
4. **One thing at a time** - Test quip-app first, then expand
5. **Quick wins** - Better to have 1 working test than 0 ambitious tests

---

## Resources

- [Playwright CDP Docs](https://playwright.dev/docs/api/class-browsertype#browser-type-connect-over-cdp)
- [Chrome DevTools Protocol](https://chromedevtools.github.io/devtools-protocol/)
- playwrightscape project (reference implementation)

---

**Status**: Ready to implement
**Recommendation**: Start with simple script, iterate based on learnings
**Estimated Effort**: 1 hour (vs 4-6 hours for original plan)
**Priority**: High (practical and achievable)
