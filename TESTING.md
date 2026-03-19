# Testing Guide - sales4ce

## Overview

This document explains how to run automated latency tests using Playwright to control two Chrome browser instances and measure real-time communication performance.

## Testing Architecture

The test suite uses **Playwright's Chrome DevTools Protocol (CDP)** to connect to two running Chrome instances:

```
┌─────────────────┐
│  Playwright     │
│  Test Runner    │
└────────┬────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌────────┐  ┌────────┐
│Chrome A│  │Chrome B│
│  9222  │  │  9223  │
└───┬────┘  └────┬───┘
    │            │
    └────┬───┬───┘
         ▼   ▼
    ┌──────────────┐
    │  WebSocket   │
    │    Server    │
    │    :3000     │
    └──────────────┘
```

## Prerequisites

### 1. Start Two Chrome Instances

You need two Chrome browsers running with remote debugging enabled:

```bash
# Terminal 1: Chrome on port 9222
google-chrome --remote-debugging-port=9222 \
  --user-data-dir=/home/sness/chrome/9222

# Terminal 2: Chrome on port 9223
google-chrome --remote-debugging-port=9223 \
  --user-data-dir=/home/sness/chrome/9223
```

**Important**: Keep these terminals open! The Chrome instances must stay running.

### 2. Verify Chrome Instances

Check that both instances are running:

```bash
# Should return Chrome version info
curl http://localhost:9222/json/version
curl http://localhost:9223/json/version
```

## Running Tests

### Option 1: Automated Test Script (Recommended)

This script will:
- Check Chrome instances are running
- Start WebSocket server
- Start Vite dev server
- Run Playwright tests
- Leave everything open for inspection

```bash
cd /home/sness/github/sness23/sales4
./scripts/run-latency-test.sh
```

### Option 2: Manual Test Execution

If you want more control:

#### Step 1: Start WebSocket Server
```bash
cd server
npm run build
node bin/run.js start
```

#### Step 2: Start Vite Dev Server
```bash
cd chat-app
npm run dev
```

#### Step 3: Run Playwright Tests
```bash
cd chat-app

# Run tests (headless)
npm run test:latency

# Run tests with visible browser windows
npm run test:latency:headed
```

## Test Suite

The test suite (`tests/latency/two-browser-test.spec.ts`) includes 5 tests:

### Test 1: WebSocket Connection & Client ID Assignment
- Connects both browsers to the chat app
- Verifies WebSocket connections
- Confirms unique client IDs are assigned

### Test 2: End-to-End Latency Measurement
- Sends message from Browser A
- Receives in Browser B
- Verifies E2E latency is measured and displayed in μs

### Test 3: Real-Time Latency Statistics
- Sends multiple messages
- Verifies statistics update (avg, min, max)
- Confirms data is displayed correctly

### Test 4: Round-Trip Latency (RTL) Measurement
- Waits for automatic RTL ping (every 5 seconds)
- Verifies RTL statistics are displayed

### Test 5: WebSocket Console Logging
- Captures console logs from both browsers
- Verifies WebSocket connection messages

## Expected Output

```
╔═══════════════════════════════════════════════╗
║     Sales4ce Two Browser Latency Test        ║
╚═══════════════════════════════════════════════╝

Connecting to Chrome instances...
✓ Connected to Chrome on port 9222 (Browser A)
✓ Connected to Chrome on port 9223 (Browser B)

Setting up browser contexts...
✓ Created pages in both browsers

═══════════════════════════════════════════════
Test 1: WebSocket Connection & Client ID Assignment
═══════════════════════════════════════════════

Navigating both browsers to http://localhost:5173...
✓ Both browsers navigated to chat app

Waiting for WebSocket connections...
✓ Both browsers connected to WebSocket server

📱 Browser A: Client ID: client-1
📱 Browser B: Client ID: client-2

✅ Both browsers have unique client IDs

... (more tests)

✓ Test complete - browser tabs left open for inspection
```

## Troubleshooting

### "Failed to connect to port 9222"

**Problem**: Chrome not running on that port

**Solution**:
```bash
google-chrome --remote-debugging-port=9222 \
  --user-data-dir=/home/sness/chrome/9222
```

### "Failed to connect to port 9223"

**Problem**: Chrome not running on that port

**Solution**:
```bash
google-chrome --remote-debugging-port=9223 \
  --user-data-dir=/home/sness/chrome/9223
```

### "WebSocket server not responding"

**Problem**: Server not started or wrong port

**Solution**:
```bash
cd server
npm run build
node bin/run.js start  # Should show "ws://localhost:3000"
```

### "Vite server not responding"

**Problem**: Vite not started

**Solution**:
```bash
cd chat-app
npm run dev  # Should show "http://localhost:5173"
```

### Test timeout

**Problem**: Messages not arriving, WebSocket disconnected

**Solution**:
1. Check server console for errors
2. Check browser console for WebSocket errors
3. Verify both browsers show "Connected" status
4. Try refreshing both browser tabs

## Test Customization

### Change Test Timeout

Edit `tests/latency/two-browser-test.spec.ts`:

```typescript
await expect(receivedMessage).toBeVisible({ timeout: 10000 }); // 10 seconds
```

### Add More Tests

Add new test cases to `tests/latency/two-browser-test.spec.ts`:

```typescript
test('my custom latency test', async () => {
  // Your test code here
});
```

### Change Browser Ports

If you need different ports, update:

1. Chrome launch commands
2. Test file: `chromium.connectOverCDP('http://localhost:YOUR_PORT')`

## CI/CD Integration

For automated testing in CI/CD, you'll need to:

1. Install Chrome
2. Set up Xvfb (virtual display)
3. Run Chrome instances in background
4. Execute tests
5. Capture results and logs

Example GitHub Actions workflow:

```yaml
- name: Start Chrome instances
  run: |
    google-chrome --remote-debugging-port=9222 --user-data-dir=/tmp/chrome-9222 &
    google-chrome --remote-debugging-port=9223 --user-data-dir=/tmp/chrome-9223 &

- name: Run latency tests
  run: npm run test:latency
```

## Advanced Usage

### Debug Mode

Run tests in debug mode to step through:

```bash
cd chat-app
npx playwright test tests/latency/two-browser-test.spec.ts --debug
```

### UI Mode

Run tests with Playwright UI:

```bash
cd chat-app
npx playwright test tests/latency/two-browser-test.spec.ts --ui
```

### Screenshots

Tests automatically take screenshots on failure. Find them in:
```
chat-app/test-results/
```

### Video Recording

Enable video recording in `playwright.config.ts`:

```typescript
use: {
  video: 'on',
}
```

## Data Analysis

After running tests:

1. **Check CSV logs**: `server/logs/latency-data-*.csv`
2. **Review server console**: Real-time latency output
3. **Inspect browser tabs**: Left open for manual inspection
4. **Test results**: Playwright HTML report

Generate Playwright report:
```bash
cd chat-app
npx playwright show-report
```

## Next Steps

- Add performance regression testing
- Create latency comparison reports
- Integrate with data visualization tools
- Set up continuous monitoring

See `docs/FUTURE.md` for planned enhancements.
