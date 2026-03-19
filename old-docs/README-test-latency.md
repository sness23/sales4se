# Latency Testing

This document describes the latency testing framework for measuring end-to-end performance of the FS-CRM system, specifically focusing on the slack-app message flow from user input to disk persistence.

## Overview

Latency tests measure the time it takes for data to flow through the entire system:
- **User Action** → **API Server** → **Database Write** → **Markdown File Write** → **WebSocket Broadcast**

These tests are separate from integration tests because they:
1. Focus on performance measurement, not just correctness
2. Require instrumentation code to capture timestamps
3. Run multiple iterations to get statistical data
4. Need special analysis and reporting

## Goals

1. **Measure end-to-end latency** from button click to disk write completion
2. **Identify bottlenecks** in the message processing pipeline
3. **Track performance over time** to catch regressions
4. **Establish baseline metrics** for system performance
5. **Verify SLA targets** (e.g., "95% of messages should be on disk within 100ms")

## Architecture

### Key Timing Points

We need to capture timestamps at these critical points:

```
T0: User clicks "Send" button (frontend)
    ↓
T1: API receives POST request (api.ts)
    ↓
T2: Database write starts (api.ts)
    ↓
T3: Database write completes (api.ts)
    ↓
T4: Markdown write starts (api.ts)
    ↓
T5: Markdown write completes (api.ts)
    ↓
T6: WebSocket broadcast sent (api.ts)
    ↓
T7: Frontend receives WebSocket message (slack-app)
```

### Metrics to Calculate

From these timestamps, we can derive:

- **Frontend → API**: `T1 - T0` (network latency + request queue time)
- **Database Write**: `T3 - T2` (SQLite write time)
- **Markdown Write**: `T5 - T4` (filesystem I/O time)
- **WebSocket Broadcast**: `T7 - T6` (broadcast + network latency)
- **Total End-to-End**: `T5 - T0` (total time to disk)
- **Full Round Trip**: `T7 - T0` (total time including UI update)

### Statistical Analysis

For each metric, we'll calculate:
- **Mean (average)**: Average latency across all samples
- **Median (p50)**: Middle value, less affected by outliers
- **p95**: 95th percentile - 95% of requests are faster than this
- **p99**: 99th percentile - only 1% of requests are slower
- **Min/Max**: Best and worst case latencies
- **Standard Deviation**: How much variance there is

## Instrumentation Plan

### 1. Frontend Instrumentation (slack-app)

Add timing to the message sending flow in `slack-app/src/App.tsx`:

```typescript
const sendChannelMessage = async () => {
  if (!messageText.trim() || sending || selectedChannelType !== 'channel') return

  // T0: Record send start time
  const t0 = performance.now()
  const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

  setSending(true)

  try {
    const response = await fetch(`http://localhost:9600/api/channels/${selectedChannel}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Timing-Start': t0.toString(),
        'X-Message-Id': messageId
      },
      body: JSON.stringify({
        text: messageText.trim(),
        author: 'user',
        author_name: 'User',
        timing: {
          t0: t0,
          messageId: messageId
        }
      })
    })

    // T7: Record response received time
    const t7 = performance.now()

    if (!response.ok) {
      throw new Error('Failed to send message')
    }

    // Extract timing info from response
    const data = await response.json()
    if (data.timing) {
      const latency = {
        messageId: messageId,
        t0: t0,
        t1: data.timing.t1,
        t2: data.timing.t2,
        t3: data.timing.t3,
        t4: data.timing.t4,
        t5: data.timing.t5,
        t6: data.timing.t6,
        t7: t7,
        metrics: {
          networkToApi: data.timing.t1 - t0,
          dbWrite: data.timing.t3 - data.timing.t2,
          markdownWrite: data.timing.t5 - data.timing.t4,
          totalToDisk: data.timing.t5 - t0,
          fullRoundTrip: t7 - t0
        }
      }

      // Log to console for manual inspection
      console.log('[LATENCY]', latency)

      // Send to latency tracking endpoint
      fetch('http://localhost:9600/api/latency/record', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(latency)
      }).catch(err => console.warn('Failed to record latency:', err))
    }

    setMessageText('')
    setTimeout(() => messageInputRef.current?.focus(), 0)
  } catch (error) {
    console.error('Error sending message:', error)
    alert('Failed to send message. Please try again.')
  } finally {
    setSending(false)
  }
}
```

### 2. Backend Instrumentation (src/api.ts)

Add timing to the message handler:

```typescript
// Add new endpoint for latency recording
interface LatencyRecord {
  messageId: string
  t0: number
  t1: number
  t2: number
  t3: number
  t4: number
  t5: number
  t6: number
  t7: number
  metrics: {
    networkToApi: number
    dbWrite: number
    markdownWrite: number
    totalToDisk: number
    fullRoundTrip: number
  }
}

const latencyRecords: LatencyRecord[] = []
const MAX_LATENCY_RECORDS = 1000

app.post('/api/latency/record', (req: Request, res: Response) => {
  const record = req.body as LatencyRecord

  // Keep last N records
  latencyRecords.push(record)
  if (latencyRecords.length > MAX_LATENCY_RECORDS) {
    latencyRecords.shift()
  }

  res.json({ success: true })
})

app.get('/api/latency/stats', (req: Request, res: Response) => {
  if (latencyRecords.length === 0) {
    return res.json({ message: 'No latency data available' })
  }

  // Calculate statistics for each metric
  const metrics = ['networkToApi', 'dbWrite', 'markdownWrite', 'totalToDisk', 'fullRoundTrip']
  const stats: any = {}

  for (const metric of metrics) {
    const values = latencyRecords
      .map(r => r.metrics[metric as keyof typeof r.metrics])
      .sort((a, b) => a - b)

    stats[metric] = {
      count: values.length,
      min: Math.min(...values),
      max: Math.max(...values),
      mean: values.reduce((a, b) => a + b, 0) / values.length,
      median: values[Math.floor(values.length / 2)],
      p95: values[Math.floor(values.length * 0.95)],
      p99: values[Math.floor(values.length * 0.99)],
      stddev: Math.sqrt(
        values.reduce((sq, n) => sq + Math.pow(n - stats[metric]?.mean || 0, 2), 0) / values.length
      )
    }
  }

  res.json({
    recordCount: latencyRecords.length,
    stats: stats,
    recentSamples: latencyRecords.slice(-10)
  })
})

app.post('/api/latency/reset', (req: Request, res: Response) => {
  const count = latencyRecords.length
  latencyRecords.length = 0
  res.json({ success: true, deletedCount: count })
})

// Modify channel message handler
app.post('/api/channels/:channelId/messages', async (req: Request, res: Response) => {
  const { channelId } = req.params
  const { text, author = 'user', author_name = 'User', timing } = req.body

  // T1: API received request
  const t1 = performance.now()

  try {
    const messageId = timing?.messageId || `msg_${Date.now()}`

    // T2: Start database write
    const t2 = performance.now()

    const result = db.prepare(`
      INSERT INTO messages (id, channel_id, author, author_name, text, timestamp)
      VALUES (?, ?, ?, ?, ?, datetime('now'))
    `).run(messageId, channelId, author, author_name, text)

    // T3: Database write complete
    const t3 = performance.now()

    // Get the inserted message
    const message = db.prepare(`
      SELECT * FROM messages WHERE id = ?
    `).get(messageId) as ChannelMessage

    // T4: Start markdown write
    const t4 = performance.now()

    // Write to markdown file
    const channel = db.prepare('SELECT * FROM channels WHERE id = ?').get(channelId) as Channel
    if (channel) {
      const today = new Date().toISOString().slice(0, 10)
      const logDir = path.join(process.cwd(), 'vault', '_logs', 'channels', channel.name)
      const logFile = path.join(logDir, `${today}.md`)

      await fs.promises.mkdir(logDir, { recursive: true })

      const timestamp = new Date(message.timestamp).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      })

      const logEntry = `**[${timestamp}] ${message.author_name}:** ${message.text}\n\n`

      await fs.promises.appendFile(logFile, logEntry, 'utf8')
    }

    // T5: Markdown write complete
    const t5 = performance.now()

    // T6: Send WebSocket broadcast
    const t6 = performance.now()
    broadcast({
      type: 'channel_message',
      channel_id: channelId,
      message: message
    })

    // Return timing data with response
    res.json({
      success: true,
      message: message,
      timing: {
        messageId: messageId,
        t1: t1,
        t2: t2,
        t3: t3,
        t4: t4,
        t5: t5,
        t6: t6,
        serverMetrics: {
          dbWrite: t3 - t2,
          markdownWrite: t5 - t4,
          totalServerTime: t5 - t1
        }
      }
    })
  } catch (error: any) {
    console.error('Error creating message:', error)
    res.status(500).json({
      success: false,
      error: error.message
    })
  }
})
```

### 3. Latency Log File (Optional)

Create a dedicated latency log at `vault/_logs/latency.jsonl`:

```typescript
// In api.ts
const logLatency = (record: LatencyRecord) => {
  const logPath = path.join(process.cwd(), 'vault', '_logs', 'latency.jsonl')
  const logLine = JSON.stringify(record) + '\n'
  fs.appendFileSync(logPath, logLine, 'utf8')
}
```

## Test Structure

### Directory Layout

```
tests/
  latency/
    ├── slack-app-latency.spec.ts      # Slack app latency tests
    ├── quip-app-latency.spec.ts       # Quip app latency tests (future)
    ├── sf-app-latency.spec.ts         # SF app latency tests (future)
    └── analyze-latency.ts             # Analysis and reporting utilities

playwright.config.latency.ts            # Playwright config for latency tests
```

### Test File: `tests/latency/slack-app-latency.spec.ts`

```typescript
import { test, expect } from '@playwright/test';
import { chromium, type Browser, type BrowserContext, type Page } from 'playwright';

test.describe('Slack App Latency Tests', () => {
  let browser: Browser;
  let context: BrowserContext;
  let page: Page;

  test.beforeAll(async () => {
    // Reset latency stats before test run
    await fetch('http://localhost:9600/api/latency/reset', { method: 'POST' });
    console.log('✓ Reset latency statistics');

    // Connect to existing Chrome browser
    browser = await chromium.connectOverCDP('http://localhost:9222');
    console.log('✓ Connected to existing Chrome browser');
  });

  test.beforeEach(async () => {
    const contexts = browser.contexts();
    context = contexts.length > 0 ? contexts[0] : await browser.newContext();
    page = await context.newPage();
    console.log('✓ Created new page');
  });

  test.afterEach(async () => {
    if (page) {
      await page.waitForTimeout(500);
    }
  });

  test.afterAll(async () => {
    // Don't close browser
  });

  test('should measure message latency - single message', async () => {
    console.log('\n=== Single Message Latency Test ===\n');

    // Navigate to slack-app
    await page.goto('http://localhost:9000');
    await page.waitForSelector('.sidebar', { timeout: 10000 });

    // Select #general channel
    const generalChannel = page.locator('.channel:has-text("general")');
    await generalChannel.click();
    await page.waitForSelector('.message-input', { timeout: 5000 });

    // Send a single message
    const testText = `latency-test-single-${Date.now()}`;
    const messageInput = page.locator('.message-input');
    await messageInput.click();
    await messageInput.fill(testText);

    const sendButton = page.locator('.send-button');
    await sendButton.click();

    // Wait for message to be processed
    await page.waitForTimeout(1000);

    // Fetch latency stats
    const response = await fetch('http://localhost:9600/api/latency/stats');
    const stats = await response.json();

    console.log('Latency Statistics:');
    console.log(JSON.stringify(stats, null, 2));

    // Verify we got at least one record
    expect(stats.recordCount).toBeGreaterThanOrEqual(1);

    // Verify end-to-end latency is reasonable (< 500ms for local system)
    expect(stats.stats.totalToDisk.p95).toBeLessThan(500);

    console.log('\n✅ Single message latency test complete');
  });

  test('should measure message latency - burst of messages', async () => {
    console.log('\n=== Burst Latency Test ===\n');

    // Reset stats for clean test
    await fetch('http://localhost:9600/api/latency/reset', { method: 'POST' });

    await page.goto('http://localhost:9000');
    await page.waitForSelector('.sidebar', { timeout: 10000 });

    const generalChannel = page.locator('.channel:has-text("general")');
    await generalChannel.click();
    await page.waitForSelector('.message-input', { timeout: 5000 });

    // Send 20 messages rapidly
    const messageCount = 20;
    console.log(`Sending ${messageCount} messages...`);

    for (let i = 0; i < messageCount; i++) {
      const testText = `latency-test-burst-${Date.now()}-${i}`;
      const messageInput = page.locator('.message-input');
      await messageInput.fill(testText);
      await messageInput.press('Enter');

      // Small delay to avoid overwhelming the system
      await page.waitForTimeout(50);
    }

    // Wait for all messages to be processed
    await page.waitForTimeout(2000);

    // Fetch latency stats
    const response = await fetch('http://localhost:9600/api/latency/stats');
    const stats = await response.json();

    console.log('\nBurst Latency Statistics:');
    console.log(`Sample Size: ${stats.recordCount}`);
    console.log('\nEnd-to-End Latency (totalToDisk):');
    console.log(`  Min:    ${stats.stats.totalToDisk.min.toFixed(2)}ms`);
    console.log(`  Mean:   ${stats.stats.totalToDisk.mean.toFixed(2)}ms`);
    console.log(`  Median: ${stats.stats.totalToDisk.median.toFixed(2)}ms`);
    console.log(`  p95:    ${stats.stats.totalToDisk.p95.toFixed(2)}ms`);
    console.log(`  p99:    ${stats.stats.totalToDisk.p99.toFixed(2)}ms`);
    console.log(`  Max:    ${stats.stats.totalToDisk.max.toFixed(2)}ms`);

    console.log('\nBreakdown by Component:');
    console.log(`  Network → API:    ${stats.stats.networkToApi.mean.toFixed(2)}ms`);
    console.log(`  Database Write:   ${stats.stats.dbWrite.mean.toFixed(2)}ms`);
    console.log(`  Markdown Write:   ${stats.stats.markdownWrite.mean.toFixed(2)}ms`);

    // Verify we captured all messages
    expect(stats.recordCount).toBeGreaterThanOrEqual(messageCount);

    // Verify p95 latency under load is still reasonable (< 1000ms)
    expect(stats.stats.totalToDisk.p95).toBeLessThan(1000);

    console.log('\n✅ Burst latency test complete');
  });

  test('should measure sustained load latency', async () => {
    console.log('\n=== Sustained Load Latency Test ===\n');

    // Reset stats
    await fetch('http://localhost:9600/api/latency/reset', { method: 'POST' });

    await page.goto('http://localhost:9000');
    await page.waitForSelector('.sidebar', { timeout: 10000 });

    const generalChannel = page.locator('.channel:has-text("general")');
    await generalChannel.click();
    await page.waitForSelector('.message-input', { timeout: 5000 });

    // Send messages at steady rate for 30 seconds
    const durationSeconds = 30;
    const messagesPerSecond = 2;
    const totalMessages = durationSeconds * messagesPerSecond;
    const intervalMs = 1000 / messagesPerSecond;

    console.log(`Sending ${totalMessages} messages over ${durationSeconds} seconds (${messagesPerSecond} msg/sec)...`);

    const startTime = Date.now();

    for (let i = 0; i < totalMessages; i++) {
      const testText = `latency-test-sustained-${Date.now()}-${i}`;
      const messageInput = page.locator('.message-input');
      await messageInput.fill(testText);
      await messageInput.press('Enter');

      // Wait for next interval
      await page.waitForTimeout(intervalMs);

      // Progress indicator
      if ((i + 1) % 10 === 0) {
        const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
        console.log(`  Sent ${i + 1}/${totalMessages} messages (${elapsed}s elapsed)`);
      }
    }

    // Wait for processing
    await page.waitForTimeout(2000);

    // Fetch stats
    const response = await fetch('http://localhost:9600/api/latency/stats');
    const stats = await response.json();

    console.log('\nSustained Load Latency Statistics:');
    console.log(`Sample Size: ${stats.recordCount}`);
    console.log(`Duration: ${durationSeconds}s`);
    console.log(`Rate: ${messagesPerSecond} msg/sec`);
    console.log('\nEnd-to-End Latency (totalToDisk):');
    console.log(`  Mean:   ${stats.stats.totalToDisk.mean.toFixed(2)}ms`);
    console.log(`  Median: ${stats.stats.totalToDisk.median.toFixed(2)}ms`);
    console.log(`  p95:    ${stats.stats.totalToDisk.p95.toFixed(2)}ms`);
    console.log(`  p99:    ${stats.stats.totalToDisk.p99.toFixed(2)}ms`);

    // Verify sustained throughput doesn't degrade latency too much
    expect(stats.stats.totalToDisk.p95).toBeLessThan(1500);

    console.log('\n✅ Sustained load latency test complete');
  });
});
```

### Playwright Config: `playwright.config.latency.ts`

```typescript
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/latency',
  testMatch: '**/*-latency.spec.ts',

  timeout: 120000, // 2 minutes per test (for sustained load tests)

  expect: {
    timeout: 10000,
  },

  forbidOnly: !!process.env.CI,
  retries: 0, // No retries for latency tests - we want accurate measurements

  workers: 1, // Run tests serially
  fullyParallel: false,

  reporter: [
    ['list'],
    ['html', { outputFolder: 'test-results/latency-report' }],
    ['json', { outputFile: 'test-results/latency-results.json' }],
  ],

  outputDir: 'test-results/latency-artifacts',

  use: {
    baseURL: 'http://localhost:9000',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
});
```

## Running Latency Tests

### Prerequisites

Same as integration tests:
1. Chrome with remote debugging on port 9222
2. All services running (API, slack-app, etc.)

### Commands

Add to `package.json`:

```json
{
  "scripts": {
    "test:latency:slack": "playwright test --config=playwright.config.latency.ts slack-app-latency",
    "test:latency:slack:headed": "playwright test --config=playwright.config.latency.ts slack-app-latency --headed",
    "test:latency:slack:ui": "playwright test --config=playwright.config.latency.ts slack-app-latency --ui"
  }
}
```

### Run Tests

```bash
# Run latency tests
npm run test:latency:slack

# Run with visible browser
npm run test:latency:slack:headed

# View results
npx playwright show-report test-results/latency-report
```

## Analysis and Reporting

### Real-time Stats API

Query latency stats during or after test runs:

```bash
# Get current stats
curl http://localhost:9600/api/latency/stats | jq

# Reset stats
curl -X POST http://localhost:9600/api/latency/reset
```

### Analysis Script: `scripts/analyze-latency.ts`

```typescript
import fs from 'fs';
import path from 'path';

interface LatencyRecord {
  messageId: string;
  metrics: {
    networkToApi: number;
    dbWrite: number;
    markdownWrite: number;
    totalToDisk: number;
    fullRoundTrip: number;
  };
}

const analyzeLatencyLog = () => {
  const logPath = path.join(process.cwd(), 'vault', '_logs', 'latency.jsonl');

  if (!fs.existsSync(logPath)) {
    console.log('No latency log found');
    return;
  }

  const lines = fs.readFileSync(logPath, 'utf8').trim().split('\n');
  const records: LatencyRecord[] = lines.map(line => JSON.parse(line));

  console.log(`\n=== Latency Analysis ===`);
  console.log(`Total Records: ${records.length}`);

  // Calculate percentiles for each metric
  const metrics = ['networkToApi', 'dbWrite', 'markdownWrite', 'totalToDisk', 'fullRoundTrip'];

  for (const metric of metrics) {
    const values = records
      .map(r => r.metrics[metric as keyof typeof r.metrics])
      .sort((a, b) => a - b);

    console.log(`\n${metric}:`);
    console.log(`  Min: ${Math.min(...values).toFixed(2)}ms`);
    console.log(`  p50: ${values[Math.floor(values.length * 0.5)].toFixed(2)}ms`);
    console.log(`  p95: ${values[Math.floor(values.length * 0.95)].toFixed(2)}ms`);
    console.log(`  p99: ${values[Math.floor(values.length * 0.99)].toFixed(2)}ms`);
    console.log(`  Max: ${Math.max(...values).toFixed(2)}ms`);
  }
};

analyzeLatencyLog();
```

Run with:
```bash
npx tsx scripts/analyze-latency.ts
```

## Performance Targets

### Initial Targets (Local Development)

Based on local system performance:

| Metric | p95 Target | p99 Target | Notes |
|--------|-----------|-----------|-------|
| Network → API | < 50ms | < 100ms | Should be very fast locally |
| Database Write | < 10ms | < 50ms | SQLite is fast for single writes |
| Markdown Write | < 20ms | < 50ms | Filesystem I/O |
| Total to Disk | < 100ms | < 200ms | End-to-end to persistence |
| Full Round Trip | < 150ms | < 300ms | Including WebSocket broadcast |

### Degradation Thresholds

Alert if:
- p95 totalToDisk > 200ms (2x target)
- p99 totalToDisk > 500ms (2.5x target)
- Any single message > 1000ms (outlier investigation needed)

## Bottleneck Identification

### Common Bottlenecks

1. **Database Writes**
   - Symptom: High `dbWrite` time
   - Solutions: Batch writes, use WAL mode, optimize schema

2. **Markdown Writes**
   - Symptom: High `markdownWrite` time
   - Solutions: Batch writes, use async I/O, buffer in memory

3. **Network Latency**
   - Symptom: High `networkToApi` time
   - Solutions: Use compression, HTTP/2, reduce payload size

4. **Queue Backup**
   - Symptom: Latency increases with load
   - Solutions: Add worker processes, use message queue

### Profiling

If latency is high, profile with:

```bash
# Profile Node.js
node --prof dist/api.js
node --prof-process isolate-*.log > profile.txt

# Profile with Chrome DevTools
node --inspect dist/api.js
# Open chrome://inspect
```

## Continuous Monitoring

### CI/CD Integration

Run latency tests in CI and fail if targets are missed:

```yaml
# .github/workflows/latency-tests.yml
name: Latency Tests

on: [push, pull_request]

jobs:
  latency:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm install
      - run: npm run build
      - run: npm run test:latency:slack
      - name: Check Latency Targets
        run: |
          STATS=$(curl http://localhost:9600/api/latency/stats)
          P95=$(echo $STATS | jq '.stats.totalToDisk.p95')
          if [ $(echo "$P95 > 100" | bc) -eq 1 ]; then
            echo "FAILED: p95 latency $P95ms exceeds target of 100ms"
            exit 1
          fi
```

### Grafana Dashboard (Future)

Export metrics to Prometheus/Grafana for real-time monitoring:

```typescript
// In api.ts - expose Prometheus metrics
app.get('/metrics', (req, res) => {
  // Export latency metrics in Prometheus format
  const stats = calculateLatencyStats(latencyRecords);
  res.set('Content-Type', 'text/plain');
  res.send(`
# HELP message_latency_seconds Message processing latency
# TYPE message_latency_seconds histogram
message_latency_seconds{quantile="0.5"} ${stats.totalToDisk.median / 1000}
message_latency_seconds{quantile="0.95"} ${stats.totalToDisk.p95 / 1000}
message_latency_seconds{quantile="0.99"} ${stats.totalToDisk.p99 / 1000}
  `);
});
```

## Cleanup

After running latency tests, clean up test data:

```bash
# Remove test messages from database
sqlite3 vault/_logs/channels.db "DELETE FROM messages WHERE text LIKE 'latency-test-%'"

# Remove test messages from markdown
# (Tests should clean up in afterEach/afterAll hooks)

# Reset latency stats
curl -X POST http://localhost:9600/api/latency/reset
```

## Next Steps

1. **Implement instrumentation** in slack-app and api.ts
2. **Write latency tests** following the template above
3. **Run baseline tests** to establish current performance
4. **Set performance targets** based on baseline + requirements
5. **Add to CI/CD** to catch regressions
6. **Optimize bottlenecks** identified by tests
7. **Extend to other apps** (quip-app, sf-app)

## Questions?

- Review the [Integration Tests README](./README-integration-tests.md) for general test setup
- Check the [Playwright documentation](https://playwright.dev/) for test API
- See `tests/latency/slack-app-latency.spec.ts` for examples
- Review API endpoint at `src/api.ts` for timing instrumentation
