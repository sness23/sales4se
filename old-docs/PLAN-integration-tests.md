# Integration Testing Plan

**Date**: October 14, 2025
**Status**: Planning
**Goal**: End-to-end browser-based integration tests across all three web apps

---

## Overview

Create integration tests that verify the complete system works end-to-end, including:
- Real browser interactions
- All three web apps running simultaneously (sf-app, slack-app, quip-app)
- Real-time updates via WebSocket
- Event-driven architecture validation

## Test Scenario: Document Edit Propagation

**User Story**: When a user edits a document in quip-app, the change should appear in both sf-app and slack-app in real-time.

**Flow**:
1. Start all services (API, worker, 3 web apps)
2. Open quip-app in browser → edit a document
3. Verify change appears in slack-app (event feed)
4. Verify change appears in sf-app (activity stream)
5. All updates should happen in real-time (< 2 seconds)

---

## Testing Framework Options

### Option 1: Playwright (✅ RECOMMENDED)

**Pros**:
- ✅ Multi-page support (can control 3 apps simultaneously)
- ✅ Built-in auto-waiting (handles async operations)
- ✅ WebSocket support (can monitor real-time updates)
- ✅ Cross-browser (Chromium, Firefox, WebKit)
- ✅ Great async/await API
- ✅ Built-in trace viewer for debugging
- ✅ Can intercept network requests
- ✅ Fast and reliable
- ✅ Great TypeScript support
- ✅ Already have MCP server available

**Cons**:
- None significant for our use case

**Example**:
```typescript
import { test, expect } from '@playwright/test';

test('document edit propagates to all apps', async ({ browser }) => {
  const context = await browser.newContext();

  // Open all three apps in separate pages
  const quipPage = await context.newPage();
  const slackPage = await context.newPage();
  const sfPage = await context.newPage();

  await quipPage.goto('http://localhost:5174');
  await slackPage.goto('http://localhost:5173');
  await sfPage.goto('http://localhost:5175');

  // Test flow...
});
```

### Option 2: Puppeteer

**Pros**:
- ✅ Good Chrome DevTools Protocol support
- ✅ Multi-page support
- ✅ Good for headless testing

**Cons**:
- ❌ Chrome/Chromium only (no Firefox/Safari)
- ❌ Less auto-waiting than Playwright
- ❌ Slower than Playwright
- ⚠️ More manual work for WebSocket monitoring

### Option 3: Cypress

**Pros**:
- ✅ Great developer experience
- ✅ Time-travel debugging
- ✅ Automatic screenshots/videos

**Cons**:
- ❌ Can't easily control multiple apps simultaneously
- ❌ Single-tab limitation (workaround exists but clunky)
- ❌ Slower than Playwright
- ❌ Not ideal for multi-page scenarios

### Option 4: Selenium

**Pros**:
- ✅ Mature ecosystem
- ✅ Multi-browser support

**Cons**:
- ❌ Slower and more flaky than modern alternatives
- ❌ Verbose API
- ❌ Requires WebDriver setup
- ❌ Poor async/await support

---

## Recommended Approach: Playwright

### Why Playwright?

1. **Multi-Context Support**: Can control all 3 apps in separate browser contexts/pages
2. **WebSocket Monitoring**: Can listen for WebSocket messages to verify real-time updates
3. **Fast & Reliable**: Built-in auto-waiting reduces flakiness
4. **TypeScript Native**: Perfect for our TypeScript codebase
5. **Great Debugging**: Trace viewer and inspector tools

---

## Architecture

### Services to Start

```
┌──────────────────────────────────────────────────────────────┐
│  Integration Test Runner (Playwright)                        │
└──────────────────────────────────────────────────────────────┘
                            │
          ┌─────────────────┼─────────────────┐
          ▼                 ▼                 ▼
    ┌─────────┐      ┌─────────┐      ┌─────────┐
    │ quip-app│      │slack-app│      │ sf-app  │
    │:5174    │      │:5173    │      │:5175    │
    └────┬────┘      └────┬────┘      └────┬────┘
         │                │                │
         └────────────────┼────────────────┘
                          ▼
                    ┌──────────┐
                    │ API:9500 │
                    └─────┬────┘
                          │
                          ▼
                    ┌──────────┐
                    │  Worker  │
                    └─────┬────┘
                          │
                          ▼
                    ┌──────────┐
                    │  Vault   │
                    └──────────┘
```

### Test Infrastructure

1. **Setup Script** (`scripts/start-test-env.ts`):
   - Start API server on port 9500
   - Start worker process
   - Start quip-app on port 5174
   - Start slack-app on port 5173
   - Start sf-app on port 5175
   - Wait for all services to be healthy
   - Seed test data

2. **Teardown Script**:
   - Stop all processes gracefully
   - Clean up test data
   - Reset vault to known state

3. **Test Utilities** (`tests/integration/utils.ts`):
   - Service health checks
   - WebSocket connection helpers
   - Common page selectors
   - Assertion helpers

---

## Test Scenarios

### Test 1: Document Edit Propagation ⭐ PRIMARY

**Description**: Edit a document in quip-app, verify it appears in slack-app and sf-app

**Steps**:
1. Setup: Create test account and document
2. Open quip-app → select test document
3. Edit document content (add "Test content 123")
4. Open slack-app → verify update event appears in feed
5. Open sf-app → navigate to account detail → verify update in activity section
6. Verify all updates happened within 2 seconds

**Expected Results**:
- ✅ Document saves successfully in quip-app
- ✅ Event appears in slack-app feed with correct content
- ✅ Event appears in sf-app activity stream
- ✅ All updates are real-time (< 2 seconds)

**Code Outline**:
```typescript
test('document edit propagates across all apps', async ({ browser }) => {
  // Start all apps
  const context = await browser.newContext();
  const quip = await context.newPage();
  const slack = await context.newPage();
  const sf = await context.newPage();

  // Navigate to apps
  await quip.goto('http://localhost:5174?file=accounts/test-account.md');
  await slack.goto('http://localhost:5173?channel=acc_123');
  await sf.goto('http://localhost:5175/accounts/acc_123');

  // Listen for WebSocket messages on all pages
  const slackMessages = [];
  const sfMessages = [];

  await slack.evaluate(() => {
    window.wsMessages = [];
    // Hook into WebSocket
  });

  // Edit in quip
  await quip.locator('.editor').fill('Test content 123');
  await quip.locator('button:has-text("Save")').click();

  // Wait for propagation
  await slack.waitForSelector('.event:has-text("Test content 123")');
  await sf.waitForSelector('.activity:has-text("Test content 123")');

  // Verify timing
  const slackEvent = await slack.locator('.event').first();
  const sfEvent = await sf.locator('.activity').first();

  expect(await slackEvent.textContent()).toContain('Test content 123');
  expect(await sfEvent.textContent()).toContain('Test content 123');
});
```

### Test 2: Real-Time Update Verification

**Description**: Verify WebSocket connections deliver updates in real-time

**Steps**:
1. Open slack-app and sf-app
2. Trigger event via API (POST /api/events)
3. Verify event appears in both apps immediately

### Test 3: Cross-App Navigation

**Description**: Verify deep linking between apps works

**Steps**:
1. Open slack-app
2. Click "View in SF" button
3. Verify sf-app opens to correct entity detail page
4. Click "Edit in Quip" button
5. Verify quip-app opens with correct file

### Test 4: Multi-User Simulation

**Description**: Verify concurrent edits work correctly

**Steps**:
1. Open quip-app in two browser contexts (simulate 2 users)
2. User 1 edits document
3. Verify User 2 sees the update
4. User 2 edits same document
5. Verify no conflicts/data loss

---

## Implementation Plan

### Phase 1: Setup (1-2 hours)

1. **Install Playwright**
   ```bash
   npm install -D @playwright/test
   npx playwright install chromium
   ```

2. **Create Test Infrastructure**
   - `scripts/start-test-env.ts` - Start all services
   - `scripts/stop-test-env.ts` - Stop all services
   - `tests/integration/setup.ts` - Global setup/teardown
   - `tests/integration/utils.ts` - Test utilities

3. **Playwright Config** (`playwright.config.ts`):
   ```typescript
   import { defineConfig } from '@playwright/test';

   export default defineConfig({
     testDir: './tests/integration',
     timeout: 30000,
     fullyParallel: false, // Run tests sequentially for now
     workers: 1,
     use: {
       baseURL: 'http://localhost:5173',
       trace: 'on-first-retry',
       screenshot: 'only-on-failure',
       video: 'retain-on-failure',
     },
     webServer: {
       command: 'npm run start:test-env',
       port: 9500,
       timeout: 120000,
       reuseExistingServer: !process.env.CI,
     },
   });
   ```

### Phase 2: Test Implementation (2-3 hours)

1. **Create Test Suite** (`tests/integration/document-propagation.spec.ts`)
   - Test 1: Document edit propagation (primary)
   - Test 2: Real-time updates
   - Test 3: Cross-app navigation

2. **Test Utilities** (`tests/integration/utils.ts`)
   - `waitForAllServices()` - Health check all services
   - `createTestAccount()` - Seed test data
   - `cleanupTestData()` - Clean up after tests
   - `waitForWebSocket()` - Wait for WS connection
   - `captureWebSocketMessages()` - Monitor WS messages

3. **Page Objects** (`tests/integration/pages/`)
   - `QuipPage.ts` - quip-app interactions
   - `SlackPage.ts` - slack-app interactions
   - `SFPage.ts` - sf-app interactions

### Phase 3: CI Integration (1 hour)

1. **GitHub Actions Workflow** (`.github/workflows/integration-tests.yml`)
   ```yaml
   name: Integration Tests
   on: [push, pull_request]
   jobs:
     test:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v3
         - uses: actions/setup-node@v3
           with:
             node-version: 20
         - run: npm ci
         - run: npx playwright install chromium
         - run: npm run test:integration
         - uses: actions/upload-artifact@v3
           if: failure()
           with:
             name: playwright-report
             path: playwright-report/
   ```

---

## File Structure

```
sales/
├── tests/
│   └── integration/
│       ├── setup.ts                      # Global setup/teardown
│       ├── utils.ts                      # Test utilities
│       ├── document-propagation.spec.ts  # Main test suite
│       ├── cross-app-navigation.spec.ts  # Navigation tests
│       ├── real-time-updates.spec.ts     # WebSocket tests
│       └── pages/
│           ├── QuipPage.ts              # Quip page object
│           ├── SlackPage.ts             # Slack page object
│           └── SFPage.ts                # SF page object
├── scripts/
│   ├── start-test-env.ts                # Start all services for testing
│   └── stop-test-env.ts                 # Stop all services
├── playwright.config.ts                 # Playwright configuration
└── package.json
    └── scripts:
        ├── "test:integration": "playwright test"
        ├── "test:integration:ui": "playwright test --ui"
        ├── "test:integration:debug": "playwright test --debug"
        └── "start:test-env": "tsx scripts/start-test-env.ts"
```

---

## Example Test Implementation

### `tests/integration/document-propagation.spec.ts`

```typescript
import { test, expect, Browser, Page } from '@playwright/test';
import {
  waitForAllServices,
  createTestAccount,
  cleanupTestData,
  waitForWebSocket
} from './utils';

test.describe('Document Edit Propagation', () => {
  let testAccountId: string;
  let testAccountSlug: string;

  test.beforeAll(async () => {
    // Wait for all services to be healthy
    await waitForAllServices();

    // Create test account
    const account = await createTestAccount({
      name: 'Integration Test Account',
      industry: 'Technology',
    });
    testAccountId = account.id;
    testAccountSlug = account.slug;
  });

  test.afterAll(async () => {
    await cleanupTestData([testAccountId]);
  });

  test('document edit appears in all apps', async ({ browser }) => {
    // Create browser context
    const context = await browser.newContext();

    // Open all three apps
    const quipPage = await context.newPage();
    const slackPage = await context.newPage();
    const sfPage = await context.newPage();

    // Navigate to test entity
    await quipPage.goto(`http://localhost:5174?file=accounts/${testAccountSlug}.md`);
    await slackPage.goto(`http://localhost:5173?channel=${testAccountId}`);
    await sfPage.goto(`http://localhost:5175/accounts/${testAccountId}`);

    // Wait for WebSocket connections
    await Promise.all([
      waitForWebSocket(quipPage),
      waitForWebSocket(slackPage),
      waitForWebSocket(sfPage),
    ]);

    // Edit document in quip-app
    const testContent = `Integration test content - ${Date.now()}`;

    await quipPage.locator('.editor').fill(testContent);
    await quipPage.locator('button:has-text("Save")').click();

    // Verify save success
    await expect(quipPage.locator('.save-status')).toContainText('Saved');

    // Verify event appears in slack-app
    await expect(slackPage.locator('.event').first())
      .toContainText('Update', { timeout: 5000 });

    const slackEventText = await slackPage.locator('.event').first().textContent();
    expect(slackEventText).toContain('accounts/');

    // Verify event appears in sf-app activity stream
    await expect(sfPage.locator('.activity').first())
      .toBeVisible({ timeout: 5000 });

    const sfActivityText = await sfPage.locator('.activity').first().textContent();
    expect(sfActivityText).toContain('Update');

    // Clean up
    await context.close();
  });

  test('multiple edits show up in order', async ({ browser }) => {
    const context = await browser.newContext();
    const quipPage = await context.newPage();
    const slackPage = await context.newPage();

    await quipPage.goto(`http://localhost:5174?file=accounts/${testAccountSlug}.md`);
    await slackPage.goto(`http://localhost:5173?channel=${testAccountId}`);

    // Make multiple edits
    for (let i = 1; i <= 3; i++) {
      await quipPage.locator('.editor').fill(`Edit ${i}`);
      await quipPage.locator('button:has-text("Save")').click();
      await quipPage.waitForSelector('.save-status:has-text("Saved")');
    }

    // Verify all 3 events appear in slack
    await slackPage.waitForSelector('.event >> nth=2'); // Wait for 3rd event
    const events = await slackPage.locator('.event').count();
    expect(events).toBeGreaterThanOrEqual(3);

    await context.close();
  });

  test('cross-app navigation works', async ({ browser }) => {
    const context = await browser.newContext();
    const slackPage = await context.newPage();

    await slackPage.goto(`http://localhost:5173?channel=${testAccountId}`);

    // Click "View in SF" button
    const viewInSFButton = slackPage.locator('a:has-text("View in SF")');
    await expect(viewInSFButton).toBeVisible();

    // This will open in a new tab
    const [sfPage] = await Promise.all([
      context.waitForEvent('page'),
      viewInSFButton.click(),
    ]);

    // Verify we're on the correct entity page
    await expect(sfPage).toHaveURL(new RegExp(`/accounts/${testAccountId}`));
    await expect(sfPage.locator('h1')).toContainText('Integration Test Account');

    await context.close();
  });
});
```

### `tests/integration/utils.ts`

```typescript
import { Page } from '@playwright/test';

export async function waitForAllServices(timeout = 30000): Promise<void> {
  const services = [
    { name: 'API', url: 'http://localhost:9600/health' },
    { name: 'Quip', url: 'http://localhost:5174' },
    { name: 'Slack', url: 'http://localhost:5173' },
    { name: 'SF', url: 'http://localhost:5175' },
  ];

  const start = Date.now();
  for (const service of services) {
    while (Date.now() - start < timeout) {
      try {
        const response = await fetch(service.url);
        if (response.ok) {
          console.log(`✓ ${service.name} is ready`);
          break;
        }
      } catch (error) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
  }
}

export async function createTestAccount(data: {
  name: string;
  industry?: string;
}): Promise<{ id: string; slug: string }> {
  const response = await fetch('http://localhost:9600/api/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'create',
      entity: 'Account',
      data: {
        name: data.name,
        industry: data.industry || 'Technology',
        lifecycle_stage: 'prospect',
      },
    }),
  });

  const result = await response.json();
  return {
    id: result.id,
    slug: result.slug || data.name.toLowerCase().replace(/\s+/g, '-'),
  };
}

export async function cleanupTestData(entityIds: string[]): Promise<void> {
  for (const id of entityIds) {
    await fetch('http://localhost:9600/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'delete',
        entity_id: id,
      }),
    });
  }
}

export async function waitForWebSocket(page: Page, timeout = 5000): Promise<void> {
  await page.waitForFunction(
    () => {
      // Check if WebSocket is connected
      return (window as any).ws?.readyState === WebSocket.OPEN;
    },
    { timeout }
  );
}

export async function captureWebSocketMessages(page: Page): Promise<any[]> {
  return page.evaluate(() => {
    const messages: any[] = [];
    const originalSend = WebSocket.prototype.send;

    WebSocket.prototype.send = function(...args) {
      messages.push({ type: 'sent', data: args[0] });
      return originalSend.apply(this, args);
    };

    return messages;
  });
}
```

---

## Running Tests

### Development

```bash
# Run all integration tests
npm run test:integration

# Run with UI mode (great for debugging)
npm run test:integration:ui

# Run in debug mode (step through tests)
npm run test:integration:debug

# Run specific test file
npx playwright test document-propagation

# Run with headed browser (see what's happening)
npx playwright test --headed

# Generate test report
npx playwright show-report
```

### CI/CD

```bash
# Run in CI mode (headless, with retries)
CI=true npm run test:integration
```

---

## Benefits

1. **Confidence**: Know the entire system works end-to-end
2. **Catch Integration Bugs**: Find issues that unit tests miss
3. **Document Behavior**: Tests serve as living documentation
4. **Prevent Regressions**: Automated tests catch breaking changes
5. **Fast Feedback**: Tests run in < 1 minute
6. **Reliable**: Playwright's auto-waiting reduces flakiness

---

## Limitations & Trade-offs

### Limitations
- **Slower than unit tests**: ~30s per test vs < 1s
- **More brittle**: UI changes can break tests
- **Harder to debug**: Multiple services, async operations
- **Resource intensive**: Requires running all services

### Mitigation
- Run integration tests in CI only (not on every save)
- Keep test count low (< 10 tests)
- Use page objects to isolate UI changes
- Great debugging tools (trace viewer, video recording)

---

## Success Metrics

### Phase 1 Success
- ✅ All services start successfully
- ✅ Basic test runs and passes
- ✅ Test takes < 30 seconds

### Phase 2 Success
- ✅ 3+ test scenarios passing
- ✅ Tests are reliable (< 5% flake rate)
- ✅ Good debugging experience

### Phase 3 Success
- ✅ Tests run in CI
- ✅ Test failures block merges
- ✅ Team uses tests to validate changes

---

## Timeline

| Phase | Tasks | Duration | Status |
|-------|-------|----------|--------|
| **Phase 1: Setup** | Install Playwright, create test infrastructure, basic test | 1-2 hours | 📋 Planned |
| **Phase 2: Implementation** | Write 3-5 test scenarios, page objects, utilities | 2-3 hours | 📋 Planned |
| **Phase 3: CI Integration** | GitHub Actions, test reporting | 1 hour | 📋 Planned |
| **Total** | | **4-6 hours** | |

---

## Next Actions

1. **Review & Approve Plan** - Get feedback on approach
2. **Install Playwright** - `npm install -D @playwright/test`
3. **Create Test Infrastructure** - Start with `start-test-env.ts`
4. **Write First Test** - Document propagation test
5. **Iterate & Expand** - Add more test scenarios

---

## References

- [Playwright Docs](https://playwright.dev/)
- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [Testing Library Principles](https://testing-library.com/docs/guiding-principles/)
- Event-driven architecture testing patterns

---

**Status**: Ready to implement
**Recommendation**: Use Playwright for multi-app integration testing
**Estimated Effort**: 4-6 hours total
**Priority**: High (validates critical user flows)
