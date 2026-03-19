# Integration Tests

This document explains how to run the integration tests for the FS-CRM applications (slack-app, quip-app, and sf-app).

## Overview

The integration tests use Playwright to automate browser interactions and verify end-to-end functionality. Unlike traditional Playwright tests that launch a new browser instance, our tests connect to an **existing Chrome browser** via the Chrome DevTools Protocol (CDP). This allows tests to:

- Use your existing browser profile with saved logins and settings
- Leave browser tabs open after tests for inspection
- Run faster by reusing an already-running browser

## Prerequisites

### 1. Chrome/Chromium Browser

You need Google Chrome or Chromium installed. The tests connect to Chrome via CDP, so the browser must be running with remote debugging enabled.

### 2. Running Services

Before running integration tests, ensure all required services are running:

```bash
# Terminal 1 - API server (port 9500)
npm run api:dev

# Terminal 2 - Slack app (port 9000)
cd slack-app && npm run dev

# Terminal 3 - Quip app (port 9002)
cd quip-app && npm run dev

# Terminal 4 - SF app (port 9001)
cd sf-app && npm run dev
```

**Alternative**: Use the start-all script to launch everything at once:
```bash
npm run start:all
```

### 3. Playwright Installation

Install Playwright if you haven't already:

```bash
npm install
npx playwright install chromium
```

## Starting Chrome with Remote Debugging

**This is the most important step!** You must start Chrome with the `--remote-debugging-port=9222` flag for the tests to connect.

### macOS

```bash
# Using Google Chrome
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome \
  --remote-debugging-port=9222 \
  --user-data-dir="$HOME/.config/chrome-test-profile"

# Using Chromium
/Applications/Chromium.app/Contents/MacOS/Chromium \
  --remote-debugging-port=9222 \
  --user-data-dir="$HOME/.config/chrome-test-profile"
```

### Linux

```bash
# Using Google Chrome
google-chrome \
  --remote-debugging-port=9222 \
  --user-data-dir="$HOME/.config/chrome-test-profile"

# Using Chromium
chromium-browser \
  --remote-debugging-port=9222 \
  --user-data-dir="$HOME/.config/chrome-test-profile"
```

### Windows (PowerShell)

```powershell
# Using Google Chrome
& "C:\Program Files\Google\Chrome\Application\chrome.exe" `
  --remote-debugging-port=9222 `
  --user-data-dir="$env:USERPROFILE\.config\chrome-test-profile"
```

### Windows (Command Prompt)

```cmd
"C:\Program Files\Google\Chrome\Application\chrome.exe" ^
  --remote-debugging-port=9222 ^
  --user-data-dir="%USERPROFILE%\.config\chrome-test-profile"
```

### Important Notes

- **Port 9222**: This is the default CDP port. Don't change it unless you also update the test configs.
- **User Data Dir**: Using a separate profile (`--user-data-dir`) is optional but recommended to avoid conflicts with your main browser profile.
- **Leave Browser Running**: Keep this browser window open while running tests. Tests will create new tabs in this browser.

### Verifying Chrome CDP Connection

You can verify Chrome is running with remote debugging by visiting:

```
http://localhost:9222/json/version
```

You should see JSON output with Chrome version info. If you get a connection error, Chrome isn't running with remote debugging enabled.

## Running Integration Tests

### Slack App Tests

Tests the slack-app channel messaging functionality, including:
- Sending messages to channels
- Markdown logging to disk
- Message persistence in database

```bash
# Run tests (headless mode - fast)
npm run test:integration:slack

# Run with browser visible (headed mode)
npm run test:integration:slack:headed

# Run in UI mode (interactive test explorer)
npm run test:integration:slack:ui

# Run in debug mode (step through with debugger)
npm run test:integration:slack:debug
```

**What the test does:**
1. Connects to existing Chrome browser via CDP
2. Navigates to `http://localhost:9000` (slack-app)
3. Selects #general channel
4. Types a test message
5. Clicks Send button
6. Verifies message appears in UI
7. Verifies message is saved to markdown file at `vault/_logs/channels/general/YYYY-MM-DD.md`
8. Leaves browser tab open for inspection

**Test file:** `tests/integration/slack-app.spec.ts`
**Config:** `playwright.config.slack.ts`

### Quip App Tests

Tests the quip-app document editing functionality.

```bash
# Run tests (headless mode - fast)
npm run test:integration:quip

# Run with browser visible (headed mode)
npm run test:integration:quip:headed

# Run in UI mode (interactive test explorer)
npm run test:integration:quip:ui

# Run in debug mode (step through with debugger)
npm run test:integration:quip:debug
```

**Test file:** `tests/integration/quip-app.spec.ts`
**Config:** `playwright.config.quip.ts`

### SF App Tests

Tests the sf-app inline editing functionality, including:
- Clicking on a field to enter edit mode
- Editing the field value
- Pressing Enter to save
- Verifying persistence to markdown files

```bash
# Run tests (headless mode - fast)
npm run test:integration:sf

# Run with browser visible (headed mode)
npm run test:integration:sf:headed

# Run in UI mode (interactive test explorer)
npm run test:integration:sf:ui

# Run in debug mode (step through with debugger)
npm run test:integration:sf:debug
```

**What the test does:**
1. Connects to existing Chrome browser via CDP
2. Navigates to `http://localhost:9001` (sf-app)
3. Finds "Cyber Dynamics" in the accounts table
4. Clicks on the account to view details
5. Clicks on the "Website" field to edit
6. Types a unique test URL
7. Presses Enter to save
8. Verifies success message appears
9. Verifies markdown file is updated with new value
10. Restores original value in cleanup
11. Leaves browser tab open for inspection

**Test file:** `tests/integration/sf-app.spec.ts`
**Config:** `playwright.config.sf.ts`

### Running All Integration Tests

To run all integration tests sequentially:

```bash
# Run all tests in headless mode
npm run test:integration:slack && \
npm run test:integration:quip && \
npm run test:integration:sf

# Run all tests in headed mode (visible browser)
npm run test:integration:slack:headed && \
npm run test:integration:quip:headed && \
npm run test:integration:sf:headed
```

## Test Modes Explained

### Headless Mode
```bash
npm run test:integration:slack
```
- Browser runs in background (no visible window)
- Fastest execution
- Good for CI/CD pipelines
- Screenshots and videos captured on failure

### Headed Mode
```bash
npm run test:integration:slack:headed
```
- Browser window is visible
- You can watch the test execute in real-time
- Browser tabs remain open after test completes
- Great for debugging and inspection

### UI Mode
```bash
npm run test:integration:slack:ui
```
- Opens Playwright Test UI
- Interactive test explorer
- Step through tests one by one
- Time-travel debugging with DOM snapshots
- View screenshots and traces inline

### Debug Mode
```bash
npm run test:integration:slack:debug
```
- Opens Playwright Inspector
- Pause execution and step through test line by line
- Set breakpoints in test code
- Inspect page state at any point
- Execute Playwright commands interactively

## Troubleshooting

### Error: "connect ECONNREFUSED 127.0.0.1:9222"

**Problem:** Chrome is not running with remote debugging enabled.

**Solution:**
1. Start Chrome with `--remote-debugging-port=9222` (see instructions above)
2. Verify by visiting `http://localhost:9222/json/version`

### Error: "Timeout waiting for selector"

**Problem:** The application isn't loaded, or services aren't running.

**Solution:**
1. Verify all services are running:
   - API server on port 9500
   - Slack-app on port 9000
   - Quip-app on port 9002
   - SF-app on port 9001
2. Manually visit the app URL in browser to verify it loads
3. Check console for JavaScript errors

### Error: "Could not find account: Cyber Dynamics"

**Problem:** Test data is missing (SF-app test only).

**Solution:**
1. Seed the database: `npm run seed`
2. Verify the account exists: `ls vault/accounts/ | grep -i cyber`
3. Check the account file has correct frontmatter

### Error: "Port already in use"

**Problem:** Another process is using a required port.

**Solution:**
```bash
# Find and kill processes on specific ports
lsof -i :9000  # slack-app
lsof -i :9001  # sf-app
lsof -i :9002  # quip-app
lsof -i :9500  # API server

# Kill a process
kill -9 <PID>
```

### Multiple Chrome Windows Open

**Problem:** You already have Chrome running without remote debugging.

**Solution:**
1. Close all Chrome windows
2. Start Chrome with remote debugging flags
3. Or use a different browser profile with `--user-data-dir`

### Tests Pass but Changes Don't Persist

**Problem:** Test cleanup is reverting changes.

**Solution:**
- This is intentional! Tests clean up after themselves
- Check the markdown files immediately after the test (before cleanup runs)
- Comment out the `afterAll` cleanup if you want to inspect changes

## Test Artifacts

Tests generate artifacts in the `test-results/` directory:

```
test-results/
├── artifacts/                    # General test artifacts
├── artifacts-sf/                 # SF-app test artifacts
├── playwright-report/            # HTML test reports (slack-app)
├── playwright-report-sf/         # HTML test reports (sf-app)
├── slack-integration-test.png    # Screenshot from slack test
└── sf-app-edit-test.png         # Screenshot from SF test
```

### Viewing Test Reports

After running tests, open the HTML report:

```bash
npx playwright show-report test-results/playwright-report
npx playwright show-report test-results/playwright-report-sf
```

## Writing New Integration Tests

When writing new integration tests:

1. **Use CDP connection** instead of launching new browser:
   ```typescript
   import { chromium, type Browser, type BrowserContext, type Page } from 'playwright';

   let browser: Browser;
   let context: BrowserContext;
   let page: Page;

   test.beforeAll(async () => {
     browser = await chromium.connectOverCDP('http://localhost:9222');
   });

   test.beforeEach(async () => {
     const contexts = browser.contexts();
     context = contexts.length > 0 ? contexts[0] : await browser.newContext();
     page = await context.newPage();
   });

   test.afterAll(() => {
     // Don't close the browser - we're just connected to it
   });
   ```

2. **Clean up test data** in `afterAll` or `afterEach`:
   ```typescript
   test.afterAll(() => {
     // Restore original state
     // Delete test records
     // Reset database
   });
   ```

3. **Add comprehensive logging** for debugging:
   ```typescript
   console.log('✓ Step completed');
   console.log(`  Found ${items.length} items`);
   ```

4. **Take screenshots** for verification:
   ```typescript
   await page.screenshot({
     path: 'test-results/my-test.png',
     fullPage: true
   });
   ```

5. **Use descriptive test names** that explain what's being tested:
   ```typescript
   test('should save channel message to markdown file on disk', async () => {
     // ...
   });
   ```

## CI/CD Integration

For running tests in CI/CD pipelines:

```bash
# Install dependencies
npm install
npx playwright install chromium

# Start services in background
npm run api:dev &
cd slack-app && npm run dev &
cd quip-app && npm run dev &
cd sf-app && npm run dev &

# Wait for services to be ready
sleep 10

# Run tests in headless mode
npm run test:integration:slack
npm run test:integration:quip
npm run test:integration:sf

# Stop services
pkill -f "npm run"
```

**Note:** In CI/CD, you typically won't use CDP connection. Instead, modify the Playwright config to launch a new browser:

```typescript
// playwright.config.ts
projects: [
  {
    name: 'chromium',
    use: { ...devices['Desktop Chrome'] },
  },
],
```

## Best Practices

1. **Always start Chrome with remote debugging first** before running tests
2. **Keep services running** throughout your test session
3. **Use headed mode** when developing/debugging tests
4. **Use headless mode** for CI/CD and quick verification
5. **Inspect browser tabs** after tests to verify behavior
6. **Check test artifacts** (screenshots, videos) when tests fail
7. **Run tests one at a time** when debugging failures
8. **Clean up test data** to avoid test pollution
9. **Use unique identifiers** (timestamps, ULIDs) for test data
10. **Document test assumptions** (required seed data, services, etc.)

## Related Documentation

- [Playwright Documentation](https://playwright.dev/)
- [Chrome DevTools Protocol](https://chromedevtools.github.io/devtools-protocol/)
- [Plan: SF-App Inline Editing](./PLAN-sf-app-edit.md)

## Questions?

If you encounter issues not covered here:

1. Check the console output for error messages
2. Verify services are running on correct ports
3. Check test artifacts in `test-results/`
4. Review test source code in `tests/integration/`
5. Open an issue with full error logs and reproduction steps
