# Automated Testing Added! 🎯

## What's New

I've added **Playwright-based automated testing** to control your two Chrome instances (ports 9222 and 9223) for latency testing, exactly like your doibio project!

## Key Components Added

### 1. Playwright Test Suite
**File**: `tests/latency/two-browser-test.spec.ts`

5 comprehensive tests:
- ✅ WebSocket Connection & Client ID Assignment
- ✅ End-to-End Latency Measurement
- ✅ Real-Time Statistics Display
- ✅ Round-Trip Latency Measurement
- ✅ Console Logging Verification

### 2. Test Scripts
**Added to** `chat-app/package.json`:
```json
{
  "scripts": {
    "test:latency": "playwright test tests/latency/two-browser-test.spec.ts",
    "test:latency:headed": "playwright test tests/latency/two-browser-test.spec.ts --headed"
  }
}
```

### 3. Automation Script
**File**: `scripts/run-latency-test.sh`

One command to:
- Check Chrome instances are running
- Start WebSocket server
- Start Vite dev server
- Run Playwright tests
- Leave everything open for inspection

### 4. Configuration
**File**: `playwright.config.ts`

Playwright configuration optimized for latency testing.

### 5. Documentation
**File**: `TESTING.md`

Complete testing guide with:
- Setup instructions
- Troubleshooting
- Test descriptions
- Advanced usage

## How It Works

Just like your doibio project, it uses **Chrome DevTools Protocol (CDP)** to connect to running Chrome instances:

```typescript
// Connect to Chrome on port 9222
browserA = await chromium.connectOverCDP('http://localhost:9222');

// Connect to Chrome on port 9223
browserB = await chromium.connectOverCDP('http://localhost:9223');
```

Then it:
1. Opens tabs in both browsers
2. Navigates to http://localhost:5173
3. Sends messages from Browser A
4. Verifies receipt in Browser B
5. Measures and validates latencies
6. Leaves tabs open for inspection

## Usage

### Prerequisites
Start your two Chrome instances (if not already running):

```bash
# Terminal 1
google-chrome --remote-debugging-port=9222 --user-data-dir=/home/sness/chrome/9222

# Terminal 2
google-chrome --remote-debugging-port=9223 --user-data-dir=/home/sness/chrome/9223
```

### Run Tests

#### Option 1: Automated Script
```bash
cd /home/sness/github/sness23/sales4
./scripts/run-latency-test.sh
```

This will start servers and run tests automatically!

#### Option 2: Manual
```bash
# Start servers (if not running)
cd server && npm run build && node bin/run.js start &
cd chat-app && npm run dev &

# Run tests
cd chat-app
npm run test:latency:headed
```

## Example Output

```
╔═══════════════════════════════════════════════╗
║     Sales4ce Two Browser Latency Test        ║
╚═══════════════════════════════════════════════╝

Connecting to Chrome instances...
✓ Connected to Chrome on port 9222 (Browser A)
✓ Connected to Chrome on port 9223 (Browser B)

═══════════════════════════════════════════════
Test 1: WebSocket Connection & Client ID Assignment
═══════════════════════════════════════════════

Navigating both browsers to http://localhost:5173...
✓ Both browsers navigated to chat app

📱 Browser A: Client ID: client-1
📱 Browser B: Client ID: client-2

✅ Both browsers have unique client IDs

═══════════════════════════════════════════════
Test 2: End-to-End Latency Measurement
═══════════════════════════════════════════════

📤 Browser A: Sending message "Latency test message 1730203456789"

✓ Message sent from Browser A
✓ Message visible in Browser A (sender)

📥 Browser B: Waiting for message to arrive...
✓ Message received in Browser B

📊 E2E: 234μs

✅ E2E latency successfully measured and displayed

... (more tests)

✓ Test complete - browser tabs left open for inspection
```

## What Gets Tested

### Connection Tests
- Both browsers connect to WebSocket server
- Unique client IDs are assigned (client-1, client-2)
- Connection status displays correctly

### Latency Tests
- Messages sent from A arrive in B
- E2E latency measured in microseconds
- RTL latency measured automatically
- Statistics calculated correctly (avg, min, max)

### Data Validation
- Latency values are in correct format (μs)
- Console logs show WebSocket activity
- CSV logs contain all events

## Benefits Over Manual Testing

1. **Repeatable**: Same tests every time
2. **Fast**: Automated execution
3. **Comprehensive**: Tests all features
4. **CI/CD Ready**: Can run in pipelines
5. **Data Collection**: Automated metrics gathering
6. **Regression Detection**: Catch performance issues

## Integration with Your Workflow

This matches your doibio testing approach:
- ✅ Uses Playwright with CDP
- ✅ Connects to ports 9222 and 9223
- ✅ Controls both browsers simultaneously
- ✅ Leaves tabs open for inspection
- ✅ Headless or headed mode

## Next Steps

Now you can:

1. **Run tests regularly** to track performance over time
2. **Compare backends** by swapping server implementations
3. **Collect data** from CSV logs for analysis
4. **Build dashboards** from test results
5. **Add more tests** for specific scenarios

## Files Modified/Added

### New Files
- `tests/latency/two-browser-test.spec.ts` - Test suite
- `playwright.config.ts` - Playwright config
- `scripts/run-latency-test.sh` - Automated test runner
- `TESTING.md` - Testing documentation
- `TESTING_ADDED.md` - This file

### Modified Files
- `chat-app/package.json` - Added test scripts and Playwright dependency
- `README.md` - Added link to TESTING.md

## Ready to Test!

Your testing setup is complete and ready to use. Just make sure your Chrome instances are running on ports 9222 and 9223, then run:

```bash
./scripts/run-latency-test.sh
```

Happy testing! 🚀
