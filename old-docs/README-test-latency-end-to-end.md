# End-to-End Latency Testing (Two Browsers)

This document describes end-to-end latency testing using **two browser instances** to measure the complete user-to-user message delivery time. This simulates a real-world scenario where User A sends a message and User B receives it.

## Overview

Unlike the single-browser latency tests (which measure backend processing time), this test measures the **complete user experience**:

- User A types message and clicks Send
- Message travels through API, database, and markdown writes
- WebSocket broadcasts message to all connected clients
- User B's browser receives WebSocket message
- User B sees the message appear in their UI

This is the **true end-to-end latency** that users experience in a multi-user collaboration scenario.

## Architecture

### Two-Browser Setup

```
┌─────────────────────┐                    ┌─────────────────────┐
│   Browser A         │                    │   Browser B         │
│   (Sender)          │                    │   (Receiver)        │
│                     │                    │                     │
│  T0: Click Send ────┼───────────┐        │                     │
│                     │           │        │                     │
│                     │           ▼        │                     │
│                     │    ┌──────────────┐│                     │
│                     │    │  API Server  ││                     │
│                     │    │              ││                     │
│  T1: Receive ◄──────┼────┤  T_db: DB    ││                     │
│      Response       │    │  T_md: Disk  ││                     │
│                     │    │              ││                     │
│                     │    └──────┬───────┘│                     │
│                     │           │        │                     │
│                     │           │        │  T2: WS Received    │
│                     │           └────────┼─►T3: DOM Updated    │
│                     │      WebSocket     │  T4: Visible to User│
│                     │                    │                     │
└─────────────────────┘                    └─────────────────────┘
```

### Timing Points

**Sender (Browser A):**
- **T0_send**: User clicks "Send" button
- **T1_send**: Receives HTTP response from API

**Backend (API Server):**
- **T_api**: Request received
- **T_db_start**: Database write starts
- **T_db_end**: Database write completes
- **T_md_start**: Markdown write starts
- **T_md_end**: Markdown write completes
- **T_ws_broadcast**: WebSocket broadcast sent

**Receiver (Browser B):**
- **T2_recv**: WebSocket message received
- **T3_recv**: DOM updated with new message
- **T4_recv**: Message visible to user (after React render)

### Key Metrics

1. **Sender → API Response**: `T1_send - T0_send`
   - HTTP round-trip time

2. **Backend Processing**: `T_md_end - T_api`
   - Time spent in backend (DB + disk writes)

3. **Broadcast Latency**: `T2_recv - T_ws_broadcast`
   - WebSocket propagation time

4. **Receiver UI Update**: `T4_recv - T2_recv`
   - Time to update UI after receiving WebSocket message

5. **🎯 Total End-to-End**: `T4_recv - T0_send`
   - **Complete user-to-user latency** (the metric that matters!)

## Instrumentation

### Backend Enhancements (src/api.ts)

Add receiver timestamp tracking:

```typescript
// Store sent messages with broadcast timestamp for correlation
const sentMessages = new Map<string, {
  messageId: string;
  channelId: string;
  text: string;
  t_ws_broadcast: number;
  t0_send: number;
}>();

app.post('/api/channels/:channelId/messages', async (req: Request, res: Response) => {
  const { channelId } = req.params;
  const { text, author = 'user', author_name = 'User', timing } = req.body;

  const t_api = performance.now();

  try {
    const messageId = timing?.messageId || `msg_${Date.now()}`;
    const t0_send = timing?.t0 || t_api;

    // ... database writes (capture t_db_start, t_db_end)
    const t_db_start = performance.now();
    const result = db.prepare(`INSERT INTO messages ...`).run(...);
    const t_db_end = performance.now();

    // ... markdown writes (capture t_md_start, t_md_end)
    const t_md_start = performance.now();
    await fs.promises.appendFile(logFile, logEntry, 'utf8');
    const t_md_end = performance.now();

    // Broadcast with timing info
    const t_ws_broadcast = performance.now();

    // Store message info for correlation with receiver
    sentMessages.set(messageId, {
      messageId,
      channelId,
      text,
      t_ws_broadcast,
      t0_send
    });

    // Broadcast to all clients including timing data
    broadcast({
      type: 'channel_message',
      channel_id: channelId,
      message: message,
      timing: {
        messageId,
        t0_send,
        t_api,
        t_db_start,
        t_db_end,
        t_md_start,
        t_md_end,
        t_ws_broadcast
      }
    });

    res.json({
      success: true,
      message: message,
      timing: {
        messageId,
        t_api,
        t_db_start,
        t_db_end,
        t_md_start,
        t_md_end,
        t_ws_broadcast
      }
    });
  } catch (error: any) {
    console.error('Error creating message:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// New endpoint to record end-to-end latency
interface E2ELatencyRecord {
  messageId: string;
  channelId: string;
  text: string;
  t0_send: number;      // Sender clicked send
  t1_send: number;      // Sender received response
  t_api: number;        // API received request
  t_db_start: number;   // DB write start
  t_db_end: number;     // DB write end
  t_md_start: number;   // Markdown write start
  t_md_end: number;     // Markdown write end
  t_ws_broadcast: number; // WebSocket broadcast sent
  t2_recv: number;      // Receiver got WebSocket message
  t3_recv: number;      // Receiver DOM updated
  t4_recv: number;      // Receiver message visible
  metrics: {
    senderToApiResponse: number;  // T1_send - T0_send
    backendProcessing: number;    // T_md_end - T_api
    broadcastLatency: number;     // T2_recv - T_ws_broadcast
    receiverUIUpdate: number;     // T4_recv - T2_recv
    totalEndToEnd: number;        // T4_recv - T0_send
  };
}

const e2eLatencyRecords: E2ELatencyRecord[] = [];
const MAX_E2E_RECORDS = 1000;

app.post('/api/latency/e2e/record', (req: Request, res: Response) => {
  const record = req.body as E2ELatencyRecord;

  // Calculate metrics
  record.metrics = {
    senderToApiResponse: record.t1_send - record.t0_send,
    backendProcessing: record.t_md_end - record.t_api,
    broadcastLatency: record.t2_recv - record.t_ws_broadcast,
    receiverUIUpdate: record.t4_recv - record.t2_recv,
    totalEndToEnd: record.t4_recv - record.t0_send
  };

  e2eLatencyRecords.push(record);
  if (e2eLatencyRecords.length > MAX_E2E_RECORDS) {
    e2eLatencyRecords.shift();
  }

  console.log('[E2E LATENCY]', {
    messageId: record.messageId,
    totalEndToEnd: record.metrics.totalEndToEnd.toFixed(2) + 'ms',
    breakdown: {
      sender: record.metrics.senderToApiResponse.toFixed(2) + 'ms',
      backend: record.metrics.backendProcessing.toFixed(2) + 'ms',
      broadcast: record.metrics.broadcastLatency.toFixed(2) + 'ms',
      receiver: record.metrics.receiverUIUpdate.toFixed(2) + 'ms'
    }
  });

  res.json({ success: true });
});

app.get('/api/latency/e2e/stats', (req: Request, res: Response) => {
  if (e2eLatencyRecords.length === 0) {
    return res.json({ message: 'No E2E latency data available' });
  }

  const calculateStats = (values: number[]) => {
    const sorted = [...values].sort((a, b) => a - b);
    return {
      count: sorted.length,
      min: Math.min(...sorted),
      max: Math.max(...sorted),
      mean: sorted.reduce((a, b) => a + b, 0) / sorted.length,
      median: sorted[Math.floor(sorted.length / 2)],
      p95: sorted[Math.floor(sorted.length * 0.95)],
      p99: sorted[Math.floor(sorted.length * 0.99)],
    };
  };

  const stats = {
    recordCount: e2eLatencyRecords.length,
    totalEndToEnd: calculateStats(e2eLatencyRecords.map(r => r.metrics.totalEndToEnd)),
    senderToApiResponse: calculateStats(e2eLatencyRecords.map(r => r.metrics.senderToApiResponse)),
    backendProcessing: calculateStats(e2eLatencyRecords.map(r => r.metrics.backendProcessing)),
    broadcastLatency: calculateStats(e2eLatencyRecords.map(r => r.metrics.broadcastLatency)),
    receiverUIUpdate: calculateStats(e2eLatencyRecords.map(r => r.metrics.receiverUIUpdate)),
  };

  res.json(stats);
});

app.post('/api/latency/e2e/reset', (req: Request, res: Response) => {
  const count = e2eLatencyRecords.length;
  e2eLatencyRecords.length = 0;
  sentMessages.clear();
  res.json({ success: true, deletedCount: count });
});
```

### Frontend Enhancements (slack-app)

#### Sender Instrumentation

```typescript
// In slack-app/src/App.tsx - sendChannelMessage function
const sendChannelMessage = async () => {
  if (!messageText.trim() || sending || selectedChannelType !== 'channel') return;

  // T0: Record send start time
  const t0_send = performance.now();
  const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  setSending(true);

  try {
    const response = await fetch(`http://localhost:9600/api/channels/${selectedChannel}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Message-Id': messageId
      },
      body: JSON.stringify({
        text: messageText.trim(),
        author: 'sender',
        author_name: 'Sender',
        timing: {
          t0: t0_send,
          messageId: messageId
        }
      })
    });

    // T1: Record response received time
    const t1_send = performance.now();

    if (!response.ok) {
      throw new Error('Failed to send message');
    }

    const data = await response.json();

    // Store sender timing in localStorage for receiver to access
    const senderTiming = {
      messageId,
      text: messageText.trim(),
      t0_send,
      t1_send,
      ...data.timing
    };

    localStorage.setItem(`e2e_timing_${messageId}`, JSON.stringify(senderTiming));

    console.log('[SENDER]', {
      messageId,
      text: messageText.trim(),
      senderLatency: (t1_send - t0_send).toFixed(2) + 'ms'
    });

    setMessageText('');
    setTimeout(() => messageInputRef.current?.focus(), 0);
  } catch (error) {
    console.error('Error sending message:', error);
    alert('Failed to send message. Please try again.');
  } finally {
    setSending(false);
  }
};
```

#### Receiver Instrumentation

```typescript
// In slack-app/src/App.tsx - WebSocket message handler
useEffect(() => {
  const ws = new WebSocket('ws://localhost:9600');

  ws.onopen = () => {
    console.log('✓ WebSocket connected');
  };

  ws.onmessage = (event) => {
    // T2: Record WebSocket message received
    const t2_recv = performance.now();

    const data = JSON.parse(event.data);

    if (data.type === 'channel_message') {
      const messageId = data.timing?.messageId;
      const message = data.message;

      // Add message to state
      if (selectedChannelType === 'channel' && data.channel_id === selectedChannel) {
        setChannelMessages(prev => {
          // T3: Record DOM update time
          const t3_recv = performance.now();

          // Schedule measurement after React renders
          requestAnimationFrame(() => {
            // T4: Record visible to user time (after paint)
            const t4_recv = performance.now();

            // Try to get sender timing data
            const senderTimingStr = localStorage.getItem(`e2e_timing_${messageId}`);

            if (senderTimingStr && data.timing) {
              const senderTiming = JSON.parse(senderTimingStr);

              // Compile complete E2E record
              const e2eRecord = {
                messageId: messageId,
                channelId: data.channel_id,
                text: message.text,
                t0_send: senderTiming.t0_send,
                t1_send: senderTiming.t1_send,
                t_api: data.timing.t_api,
                t_db_start: data.timing.t_db_start,
                t_db_end: data.timing.t_db_end,
                t_md_start: data.timing.t_md_start,
                t_md_end: data.timing.t_md_end,
                t_ws_broadcast: data.timing.t_ws_broadcast,
                t2_recv: t2_recv,
                t3_recv: t3_recv,
                t4_recv: t4_recv
              };

              console.log('[RECEIVER]', {
                messageId,
                receivedLatency: (t2_recv - data.timing.t_ws_broadcast).toFixed(2) + 'ms',
                uiUpdateLatency: (t4_recv - t2_recv).toFixed(2) + 'ms',
                totalE2E: (t4_recv - senderTiming.t0_send).toFixed(2) + 'ms'
              });

              // Send to E2E latency endpoint
              fetch('http://localhost:9600/api/latency/e2e/record', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(e2eRecord)
              }).catch(err => console.warn('Failed to record E2E latency:', err));

              // Clean up
              localStorage.removeItem(`e2e_timing_${messageId}`);
            }
          });

          return [...prev, message];
        });
      }
    }
  };

  ws.onerror = (error) => {
    console.error('WebSocket error:', error);
  };

  ws.onclose = () => {
    console.log('WebSocket disconnected');
  };

  wsRef.current = ws;

  return () => {
    ws.close();
  };
}, [selectedChannel, selectedChannelType]);
```

## Test Implementation

### Test File: `tests/latency/slack-app-e2e-latency.spec.ts`

```typescript
import { test, expect } from '@playwright/test';
import { chromium, type Browser, type BrowserContext, type Page } from 'playwright';

test.describe('Slack App E2E Latency (Two Browsers)', () => {
  let browserA: Browser;
  let browserB: Browser;
  let contextA: BrowserContext;
  let contextB: BrowserContext;
  let pageA: Page; // Sender
  let pageB: Page; // Receiver

  test.beforeAll(async () => {
    // Reset E2E latency stats
    await fetch('http://localhost:9600/api/latency/e2e/reset', { method: 'POST' });
    console.log('✓ Reset E2E latency statistics');

    // Connect to existing Chrome browser for both instances
    // Note: We use the same browser but different contexts to simulate two users
    browserA = await chromium.connectOverCDP('http://localhost:9222');
    browserB = browserA; // Same browser, different contexts
    console.log('✓ Connected to Chrome browser');
  });

  test.beforeEach(async () => {
    // Create separate contexts for sender and receiver
    contextA = await browserA.newContext();
    contextB = await browserB.newContext();

    pageA = await contextA.newPage();
    pageB = await contextB.newPage();

    console.log('✓ Created sender and receiver pages');

    // Navigate both to slack-app #general channel
    await Promise.all([
      pageA.goto('http://localhost:9000'),
      pageB.goto('http://localhost:9000')
    ]);

    // Wait for both to load
    await Promise.all([
      pageA.waitForSelector('.sidebar', { timeout: 10000 }),
      pageB.waitForSelector('.sidebar', { timeout: 10000 })
    ]);

    // Click #general channel in both
    await Promise.all([
      pageA.locator('.channel:has-text("general")').click(),
      pageB.locator('.channel:has-text("general")').click()
    ]);

    // Wait for message input
    await Promise.all([
      pageA.waitForSelector('.message-input', { timeout: 5000 }),
      pageB.waitForSelector('.message-input', { timeout: 5000 })
    ]);

    console.log('✓ Both browsers ready on #general channel');
  });

  test.afterEach(async () => {
    if (pageA) await pageA.close();
    if (pageB) await pageB.close();
    if (contextA) await contextA.close();
    if (contextB) await contextB.close();
  });

  test.afterAll(async () => {
    // Don't close browser - we're connected to it
  });

  test('should measure E2E latency - single message', async () => {
    console.log('\n=== E2E Single Message Latency Test ===\n');

    // Send message from Browser A
    const testText = `e2e-test-single-${Date.now()}`;
    console.log(`Sender: Sending message "${testText}"...`);

    const messageInput = pageA.locator('.message-input');
    await messageInput.click();
    await messageInput.fill(testText);

    const sendButton = pageA.locator('.send-button');
    await sendButton.click();

    console.log('✓ Message sent from Browser A');

    // Wait for message to appear in Browser B
    console.log('Receiver: Waiting for message to appear...');
    const receivedMessage = pageB.locator(`.message:has-text("${testText}")`);
    await expect(receivedMessage).toBeVisible({ timeout: 5000 });
    console.log('✓ Message received in Browser B');

    // Give it a moment for latency to be recorded
    await pageA.waitForTimeout(500);

    // Fetch E2E stats
    const response = await fetch('http://localhost:9600/api/latency/e2e/stats');
    const stats = await response.json();

    console.log('\nE2E Latency Statistics:');
    console.log(JSON.stringify(stats, null, 2));

    // Verify we got a record
    expect(stats.recordCount).toBeGreaterThanOrEqual(1);

    // Verify E2E latency is reasonable (< 500ms for local system)
    expect(stats.totalEndToEnd.p95).toBeLessThan(500);

    console.log('\n✅ Single message E2E latency test complete');
  });

  test('should measure E2E latency - burst of messages', async () => {
    console.log('\n=== E2E Burst Latency Test ===\n');

    // Reset stats
    await fetch('http://localhost:9600/api/latency/e2e/reset', { method: 'POST' });

    const messageCount = 20;
    console.log(`Sending ${messageCount} messages from Browser A...`);

    // Send multiple messages rapidly
    for (let i = 0; i < messageCount; i++) {
      const testText = `e2e-test-burst-${Date.now()}-${i}`;
      const messageInput = pageA.locator('.message-input');
      await messageInput.fill(testText);
      await messageInput.press('Enter');
      await pageA.waitForTimeout(50); // Small delay between messages
    }

    console.log('✓ All messages sent from Browser A');

    // Wait for all messages to be received
    await pageA.waitForTimeout(2000);

    // Verify last message appears in Browser B
    const lastMessage = pageB.locator('.message').last();
    await expect(lastMessage).toBeVisible();
    console.log('✓ All messages received in Browser B');

    // Fetch stats
    const response = await fetch('http://localhost:9600/api/latency/e2e/stats');
    const stats = await response.json();

    console.log('\nE2E Burst Latency Statistics:');
    console.log(`Sample Size: ${stats.recordCount}`);
    console.log('\nTotal End-to-End Latency:');
    console.log(`  Min:    ${stats.totalEndToEnd.min.toFixed(2)}ms`);
    console.log(`  Mean:   ${stats.totalEndToEnd.mean.toFixed(2)}ms`);
    console.log(`  Median: ${stats.totalEndToEnd.median.toFixed(2)}ms`);
    console.log(`  p95:    ${stats.totalEndToEnd.p95.toFixed(2)}ms`);
    console.log(`  p99:    ${stats.totalEndToEnd.p99.toFixed(2)}ms`);
    console.log(`  Max:    ${stats.totalEndToEnd.max.toFixed(2)}ms`);

    console.log('\nBreakdown by Stage:');
    console.log(`  Sender → API Response:  ${stats.senderToApiResponse.mean.toFixed(2)}ms`);
    console.log(`  Backend Processing:     ${stats.backendProcessing.mean.toFixed(2)}ms`);
    console.log(`  Broadcast Latency:      ${stats.broadcastLatency.mean.toFixed(2)}ms`);
    console.log(`  Receiver UI Update:     ${stats.receiverUIUpdate.mean.toFixed(2)}ms`);

    // Verify we captured all messages
    expect(stats.recordCount).toBeGreaterThanOrEqual(messageCount);

    // Verify p95 E2E latency under load
    expect(stats.totalEndToEnd.p95).toBeLessThan(1000);

    console.log('\n✅ Burst E2E latency test complete');
  });

  test('should measure E2E latency - conversation simulation', async () => {
    console.log('\n=== E2E Conversation Simulation ===\n');

    // Reset stats
    await fetch('http://localhost:9600/api/latency/e2e/reset', { method: 'POST' });

    // Simulate a conversation: A sends, B sends, A sends, etc.
    const conversationLength = 10;
    console.log(`Simulating ${conversationLength}-message conversation...`);

    for (let i = 0; i < conversationLength; i++) {
      const isASender = i % 2 === 0;
      const senderPage = isASender ? pageA : pageB;
      const senderName = isASender ? 'A' : 'B';

      const testText = `e2e-conversation-${senderName}-${Date.now()}`;
      console.log(`  ${senderName} → "${testText}"`);

      const messageInput = senderPage.locator('.message-input');
      await messageInput.fill(testText);
      await messageInput.press('Enter');

      // Wait a bit before next message (simulate realistic typing)
      await senderPage.waitForTimeout(500);
    }

    console.log('✓ Conversation complete');

    // Wait for processing
    await pageA.waitForTimeout(1000);

    // Fetch stats
    const response = await fetch('http://localhost:9600/api/latency/e2e/stats');
    const stats = await response.json();

    console.log('\nE2E Conversation Latency Statistics:');
    console.log(`Sample Size: ${stats.recordCount}`);
    console.log(`\nTotal End-to-End: ${stats.totalEndToEnd.mean.toFixed(2)}ms (mean)`);
    console.log(`                  ${stats.totalEndToEnd.p95.toFixed(2)}ms (p95)`);

    // Verify reasonable E2E latency for conversation
    expect(stats.totalEndToEnd.p95).toBeLessThan(750);

    console.log('\n✅ Conversation simulation test complete');
  });

  test('should visualize message propagation', async () => {
    console.log('\n=== Message Propagation Visualization ===\n');

    // Reset stats
    await fetch('http://localhost:9600/api/latency/e2e/reset', { method: 'POST' });

    // Set up console listeners to track timing
    const timingEvents: any[] = [];

    pageA.on('console', msg => {
      const text = msg.text();
      if (text.includes('[SENDER]')) {
        timingEvents.push({ browser: 'A', event: 'SENDER', time: Date.now(), text });
      }
    });

    pageB.on('console', msg => {
      const text = msg.text();
      if (text.includes('[RECEIVER]')) {
        timingEvents.push({ browser: 'B', event: 'RECEIVER', time: Date.now(), text });
      }
    });

    // Send message and capture timing
    const testText = `e2e-visualization-${Date.now()}`;
    console.log(`Sending message: "${testText}"`);
    console.log('Tracking propagation...\n');

    const messageInput = pageA.locator('.message-input');
    await messageInput.fill(testText);
    await messageInput.press('Enter');

    // Wait for message to propagate
    await expect(pageB.locator(`.message:has-text("${testText}")`)).toBeVisible({ timeout: 5000 });
    await pageA.waitForTimeout(500);

    // Display timing events
    timingEvents.sort((a, b) => a.time - b.time);
    const startTime = timingEvents[0]?.time || Date.now();

    console.log('Event Timeline:');
    for (const event of timingEvents) {
      const elapsed = event.time - startTime;
      console.log(`  +${elapsed}ms [Browser ${event.browser}] ${event.event}`);
    }

    console.log('\n✅ Propagation visualization complete');
  });
});
```

### Playwright Config: `playwright.config.e2e-latency.ts`

```typescript
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/latency',
  testMatch: '**/*-e2e-latency.spec.ts',

  timeout: 120000, // 2 minutes for multi-browser tests

  expect: {
    timeout: 10000,
  },

  forbidOnly: !!process.env.CI,
  retries: 0, // No retries for latency tests

  workers: 1, // Must be 1 - tests coordinate multiple browsers
  fullyParallel: false,

  reporter: [
    ['list'],
    ['html', { outputFolder: 'test-results/e2e-latency-report' }],
    ['json', { outputFile: 'test-results/e2e-latency-results.json' }],
  ],

  outputDir: 'test-results/e2e-latency-artifacts',

  use: {
    baseURL: 'http://localhost:9000',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
});
```

## Running E2E Latency Tests

### Prerequisites

1. Chrome with remote debugging (port 9222)
2. All services running
3. Instrumented code deployed

### Commands

Add to `package.json`:

```json
{
  "scripts": {
    "test:latency:e2e": "playwright test --config=playwright.config.e2e-latency.ts",
    "test:latency:e2e:headed": "playwright test --config=playwright.config.e2e-latency.ts --headed",
    "test:latency:e2e:ui": "playwright test --config=playwright.config.e2e-latency.ts --ui"
  }
}
```

### Run Tests

```bash
# Run E2E latency tests
npm run test:latency:e2e

# Run with visible browsers (see both sender and receiver)
npm run test:latency:e2e:headed

# View results
npx playwright show-report test-results/e2e-latency-report
```

## Performance Targets (E2E)

### Local Development Targets

| Metric | p95 Target | p99 Target | Notes |
|--------|-----------|-----------|-------|
| Total End-to-End | < 200ms | < 500ms | Complete user-to-user delivery |
| Sender → API Response | < 50ms | < 100ms | HTTP round-trip |
| Backend Processing | < 50ms | < 100ms | DB + disk writes |
| Broadcast Latency | < 50ms | < 100ms | WebSocket propagation |
| Receiver UI Update | < 50ms | < 100ms | React render + paint |

### Production Targets

For deployed systems with network latency:

| Metric | p95 Target | p99 Target |
|--------|-----------|-----------|
| Total End-to-End | < 500ms | < 1000ms |
| Sender → API Response | < 200ms | < 500ms |
| Backend Processing | < 100ms | < 200ms |
| Broadcast Latency | < 100ms | < 200ms |
| Receiver UI Update | < 100ms | < 200ms |

## Visualizing Results

### Console Output Example

```
[SENDER] {
  messageId: 'msg_123',
  text: 'Hello World',
  senderLatency: '23.45ms'
}

[RECEIVER] {
  messageId: 'msg_123',
  receivedLatency: '12.34ms',
  uiUpdateLatency: '8.67ms',
  totalE2E: '44.46ms'
}

[E2E LATENCY] {
  messageId: 'msg_123',
  totalEndToEnd: '44.46ms',
  breakdown: {
    sender: '23.45ms',
    backend: '15.23ms',
    broadcast: '12.34ms',
    receiver: '8.67ms'
  }
}
```

### Stats API Query

```bash
curl http://localhost:9600/api/latency/e2e/stats | jq
```

Output:
```json
{
  "recordCount": 20,
  "totalEndToEnd": {
    "min": 38.23,
    "max": 156.78,
    "mean": 67.45,
    "median": 62.34,
    "p95": 98.76,
    "p99": 134.56
  },
  "senderToApiResponse": { ... },
  "backendProcessing": { ... },
  "broadcastLatency": { ... },
  "receiverUIUpdate": { ... }
}
```

## Advanced Scenarios

### Multiple Receivers

Test broadcast to many clients:

```typescript
test('should measure latency with 5 receivers', async () => {
  const receivers: Page[] = [];

  // Create 5 receiver pages
  for (let i = 0; i < 5; i++) {
    const context = await browserB.newContext();
    const page = await context.newPage();
    await page.goto('http://localhost:9000');
    // ... setup
    receivers.push(page);
  }

  // Send from one sender
  // Measure when each receiver gets it
  // Calculate broadcast fan-out latency
});
```

### Network Simulation

Test with artificial network delays:

```typescript
test('should measure latency with network throttling', async () => {
  // Use Chrome DevTools Protocol to throttle network
  const client = await contextA.newCDPSession(pageA);
  await client.send('Network.emulateNetworkConditions', {
    offline: false,
    downloadThroughput: 1.5 * 1024 * 1024 / 8, // 1.5 Mbps
    uploadThroughput: 750 * 1024 / 8,           // 750 Kbps
    latency: 40                                  // 40ms RTT
  });

  // Run tests with throttled network
});
```

## Troubleshooting

### Issue: localStorage not shared between browsers

**Solution:** This is expected. We use localStorage in the sender to store timing data, then the receiver reads it when processing the WebSocket message. Both browsers access the same origin, so they share localStorage.

### Issue: Timing seems inconsistent

**Solution:**
- Ensure browsers aren't throttled
- Close other tabs/applications
- Run tests multiple times for statistical significance
- Check CPU/memory usage

### Issue: Receiver never gets message

**Solution:**
- Verify WebSocket connection is established
- Check both browsers are on the same channel
- Look for JavaScript errors in console
- Verify API server is broadcasting correctly

## Next Steps

1. **Implement instrumentation** in slack-app and api.ts
2. **Add E2E latency endpoints** to API
3. **Write E2E tests** following the template
4. **Run baseline tests** to establish current E2E performance
5. **Optimize critical path** based on measurements
6. **Add CI/CD monitoring** for E2E latency regressions

## Related Documentation

- [Latency Testing (Single Browser)](./README-test-latency.md)
- [Integration Tests](./README-integration-tests.md)
- [WebSocket Architecture](./ARCHITECTURE-websockets.md) (if exists)
