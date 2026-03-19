# Latency Testing Guide

## Overview

sales4ce is designed for dual-browser latency testing to measure the real-time performance of WebSocket communication. This document explains the testing setup, what each browser experiences, and how to interpret the different latency measurements.

## Two-Browser Testing Setup

### Browser Setup Commands

**Browser 1 (Sender):**
```bash
google-chrome --remote-debugging-port=9222 --user-data-dir=/home/sness/chrome/9222
```

**Browser 2 (Receiver):**
```bash
google-chrome --remote-debugging-port=9223 --user-data-dir=/home/sness/chrome/9223
```

Both browsers should navigate to: `http://localhost:5173`

### Server Setup

```bash
cd server
npm run build
node bin/run.js start
```

## Latency Measurements Explained

### End-to-End (E2E) Latency

**What it measures:** The time from when a message is sent by one client until it's received by another client.

**Flow:**
1. Browser A sends a chat message with timestamp T1
2. Message travels to server via WebSocket
3. Server broadcasts to all connected clients
4. Browser B receives message and records timestamp T2
5. E2E Latency = T2 - T1

**What you see:**
- **Sender (Browser A):** No E2E latency displayed on their own messages (they see "isSelf: true")
- **Receiver (Browser B):** E2E latency displayed below received messages in microseconds (μs)

### Round-Trip Latency (RTL)

**What it measures:** The time for a message to travel from client → server → back to same client.

**Flow:**
1. Client sends echo message with timestamp T1
2. Server immediately echoes it back
3. Client receives echo and records timestamp T2
4. RTL Latency = T2 - T1

**What you see:**
- **Both browsers:** RTL measurements sent automatically every 5 seconds
- Displayed in the latency stats panel
- Console logs show: `[WebSocket] RTL: XXXμs`

## Why Latencies Differ Between Browsers

### Factors Affecting Latency Measurements

1. **Message Flow Direction**
   - Sender measures RTL (round-trip to server and back)
   - Receiver measures E2E (one-way from sender through server)
   - RTL ≈ 2 × (one-way latency) in ideal conditions

2. **Network Position**
   - Both browsers connect to localhost, but timing precision matters
   - CPU scheduling affects when JavaScript executes
   - Browser rendering pipeline can introduce variations

3. **Timestamp Precision**
   - Uses `performance.now()` which has microsecond precision
   - Different browsers may have different timer resolutions
   - System clock interrupts can affect timing

4. **Server Processing Time**
   - Echo messages have minimal processing (immediate bounce-back)
   - Chat messages require broadcasting to all clients
   - Small but measurable difference in server-side handling

5. **JavaScript Event Loop**
   - WebSocket message callbacks compete with other tasks
   - React rendering can introduce microtask delays
   - Browser tab focus affects JavaScript scheduling priority

## Typical Latency Patterns

### What to Expect

**On the Sender's Browser:**
- RTL: ~100-500μs for localhost connections
- No E2E latency shown for own messages
- RTL ping sent every 5 seconds automatically

**On the Receiver's Browser:**
- E2E: ~50-300μs for messages from other clients
- RTL: ~100-500μs (same as sender)
- Both measurements update independently

### Why Receiver Might Show Lower Latency

If Browser B (receiver) shows lower latency than Browser A's RTL:
- E2E is one-way, RTL is round-trip
- Server processes echo vs broadcast differently
- Receiver only measures inbound leg, not full round-trip

**Example:**
```
Browser A sends message:
  RTL measurement: 400μs (to server and back)

Browser B receives message:
  E2E measurement: 180μs (from A's timestamp to B's receipt)

This is normal! RTL ≈ 2 × E2E in ideal conditions
```

## Testing Best Practices

### 1. Consistent Testing Environment
- Close unnecessary browser tabs
- Disable browser extensions on test browsers
- Keep both browsers visible (not minimized) for fair timing
- Use dedicated Chrome user profiles via `--user-data-dir`

### 2. Load Testing
- Send multiple messages in quick succession
- Observe latency distribution, not just single samples
- Look for latency trends over time

### 3. Monitoring
- Check browser console for WebSocket events
- Server logs show all broadcasts (check `./logs/` directory)
- All latency data is logged to CSV files for analysis

### 4. Understanding Outliers
- First message may have higher latency (connection setup)
- System load affects timing precision
- Network stack variations normal for localhost

## Interpreting Results

### Good Performance Indicators
- Consistent E2E latency < 500μs for localhost
- RTL latency < 1000μs for localhost
- Low variance between measurements

### Red Flags
- E2E > RTL (indicates timing issue)
- Latency increasing over time (memory leak?)
- Large variance (>1ms swings) on localhost

## Data Collection

All latency measurements are logged to:
```
server/logs/latency-data-[timestamp].csv
```

CSV format:
```csv
timestamp,clientId,messageId,e2eLatencyUs,rtlLatencyUs
```

Use this data for:
- Statistical analysis (mean, median, p95, p99)
- Graphing latency over time
- Comparing different backend implementations

## Advanced: Different Backends

The goal of sales4ce is to test different backend implementations:
- Current: Node.js + ws library
- Future: Rust, Go, Elixir, etc.

When comparing backends:
- Use same hardware
- Same browser setup
- Same message patterns
- Compare distributions, not single measurements

## Troubleshooting

### Latencies seem too high
- Check if running in production build (`npm run build`)
- Verify no other processes competing for CPU
- Ensure server and clients on same machine

### Latencies inconsistent
- Normal for localhost - scheduler variations
- Look at median and p95, not individual samples
- Collect 100+ samples for statistical significance

### One browser shows no latency
- Check if connected (green indicator)
- Verify clientId assigned
- Check browser console for errors
- Ensure WebSocket connection established

## Technical Details

### Timestamp Implementation
```typescript
// Uses high-resolution performance timer
export function getTimestamp(): string {
  return performance.now().toFixed(3);
}

// Calculates microsecond precision latency
export function calculateLatencyUs(t1: string, t2: string): number {
  return Math.round((parseFloat(t2) - parseFloat(t1)) * 1000);
}
```

### Message Flow
```
Client A (Sender)          Server              Client B (Receiver)
    |                        |                        |
    |--[chat: T1]---------->|                        |
    |                        |--[broadcast]---------->|
    |                        |                     [calc: T2-T1]
    |                        |                     Display: E2E
    |                        |                        |
    |--[echo: T3]---------->|                        |
    |<-[echo reply]----------|                        |
 [calc: T4-T3]               |                        |
 Display: RTL                |                        |
```

## Summary

- **Sender measures RTL** (round-trip): ~2× one-way latency
- **Receiver measures E2E** (end-to-end): one-way latency
- Different latencies are expected and normal
- RTL should be approximately 2× E2E in ideal conditions
- Focus on consistency and distribution, not absolute values
- Collect data over time for meaningful analysis
