# Latency Measurement Research

## The Problem: Clock Skew in Distributed Systems

When measuring end-to-end latency across multiple machines, we face a fundamental challenge: **different system clocks are not synchronized**. This leads to:

- Negative latency measurements (receiver clock behind sender clock)
- Inaccurate latency values (can be off by 100ms+ easily)
- Inability to accurately measure perceived user experience

## What We Want to Measure

**Primary Goal**: Measure the **perceived end-to-end latency** - the actual time between:
1. User presses "Send" in Browser A
2. Message appears in Browser B

This is composed of several segments:
```
[Browser A] → [Network] → [Server] → [Network] → [Browser B]
    ^                         ^                       ^
  t_send               t_server_recv            t_receive
                       t_server_broadcast
```

**Key Latency Metrics:**
- **E2E Latency (Perceived)**: `t_receive - t_send` (what users actually experience)
- **Client → Server**: `t_server_recv - t_send` (upload latency + network)
- **Server Processing**: `t_server_broadcast - t_server_recv` (server overhead)
- **Server → Client**: `t_receive - t_server_broadcast` (download latency + network)

## Current Implementation (Client-Side Timestamps)

**How it works:**
- Sender creates timestamp when sending: `t_send`
- Receiver creates timestamp when receiving: `t_receive`
- Latency = `t_receive - t_send`

**Problems:**
- ❌ Clock skew causes negative/inaccurate values
- ❌ Can't trust measurements when clients have different system clocks
- ❌ No way to isolate server vs network latency

## Solution 1: Server as Time Authority (Recommended)

**Approach**: Server is the authoritative time source. All timestamps come from server.

**How it works:**

1. **Server timestamps everything:**
   ```typescript
   interface ServerMessage {
     id: string;
     clientId: string;
     content: string;
     t_server_recv: string;      // When server received from sender
     t_server_broadcast: string;  // When server broadcast to receivers
   }
   ```

2. **Clients measure relative latency to server:**
   - Use RTL (Round-Trip Latency) echo messages every 5s
   - RTL = time for message to go client → server → client
   - Estimate one-way latency: `client_to_server ≈ RTL / 2`

3. **Calculate perceived E2E latency:**
   ```
   E2E = (sender_to_server) + (server_processing) + (server_to_receiver)

   Where:
   - sender_to_server = sender's RTL / 2
   - server_processing = t_server_broadcast - t_server_recv
   - server_to_receiver = (t_client_receive - t_server_broadcast) + (receiver's RTL / 2)
   ```

**Benefits:**
- ✅ No clock skew issues - server is single source of truth
- ✅ Can isolate server processing time (critical for optimization)
- ✅ Can measure network latency separately for upload vs download
- ✅ Works even when clients have wildly different system times

**Drawbacks:**
- Requires server-side changes
- RTL/2 is an approximation (assumes symmetric network)

## Solution 2: Clock Synchronization (Google Spanner Approach)

**How Spanner does it:**
- Uses GPS and atomic clocks in each datacenter
- TrueTime API provides uncertainty bounds: `[earliest, latest]`
- Guarantees actual time is within the uncertainty window

**For our use case:**
- Implement lightweight NTP-like clock sync
- Server periodically broadcasts its timestamp
- Clients calculate offset: `offset = server_time - local_time`
- Adjust all measurements by offset

**Implementation:**
```typescript
// Server broadcasts time sync every 10 seconds
interface TimeSyncMessage {
  type: 'time_sync';
  server_time: string;
  server_send_time: string;
}

// Client calculates offset
const rtt = client_receive_time - client_send_time;
const offset = (server_time + rtt/2) - local_time;

// Adjust all future timestamps
const adjusted_time = local_time + offset;
```

**Benefits:**
- ✅ Clients can measure latency locally
- ✅ More intuitive - uses wall-clock time

**Drawbacks:**
- Network jitter affects sync accuracy
- Requires periodic re-sync
- Still not as accurate as server-side approach

## Solution 3: Hybrid Approach (Best of Both Worlds)

**Track multiple metrics:**

1. **Server-authoritative measurements** (most accurate):
   - Server processing time
   - Server → Client latency (using server broadcast timestamp)

2. **Client RTL measurements** (for network baseline):
   - Echo messages every 5s
   - Tracks client ↔ server round-trip time

3. **Estimated E2E** (combining server + client data):
   - Use server timestamps as ground truth
   - Use client RTL to estimate the client → server segment

**Display in UI:**
```
Message: "Hello World"
├─ Server Processing: 0.15ms (accurate - server measured)
├─ Network (est): 1.20ms (based on RTL/2)
└─ Total E2E (est): 1.35ms
```

## Recommended Implementation Plan

### Phase 1: Server-Side Timestamps (High Priority)
**Goal**: Eliminate clock skew, measure server performance accurately

1. Modify server to add timestamps:
   - `t_server_recv` - when message received from client
   - `t_server_broadcast` - when message sent to other clients

2. Modify message protocol:
   ```typescript
   interface ChatMessage {
     id: string;
     type: 'chat';
     clientId: string;
     content: string;
     timestamp: string;              // Original client timestamp (for display)
     serverRecvTime: string;         // Server received at
     serverBroadcastTime: string;    // Server broadcast at
   }
   ```

3. Update client to track:
   - Server processing time: `serverBroadcastTime - serverRecvTime`
   - Server → Client: `localReceiveTime - serverBroadcastTime + (RTL/2 offset)`

### Phase 2: RTL-Based Network Estimation (Medium Priority)
**Goal**: Estimate client → server latency

1. Keep existing RTL echo messages (every 5s)
2. Track RTL over time, calculate moving average
3. Estimate one-way client → server: `RTL / 2`
4. Combine with server timestamps for total E2E

### Phase 3: Clock Synchronization (Optional)
**Goal**: Allow clients to use adjusted wall-clock time

1. Server broadcasts time sync messages every 10s
2. Clients calculate and maintain clock offset
3. Use for display purposes (not critical measurements)

## Metrics to Track and Display

### In the UI (Sparkline/Stats):
- **Server Processing Time** (microseconds) - accurate, server-measured
- **Network Latency** (milliseconds) - estimated via RTL/2
- **Total E2E** (milliseconds) - perceived user latency

### For Logging/Analysis:
- Percentiles: p50, p95, p99 for all metrics
- Separate upstream vs downstream network latency
- Server processing time distribution
- Clock skew detection (for debugging)

## Optimization Strategy

**Focus areas based on latency breakdown:**

1. **If server processing dominates** (> 50% of total):
   - Optimize message routing
   - Reduce serialization overhead
   - Use more efficient data structures

2. **If network latency dominates** (> 80% of total):
   - Consider WebRTC for peer-to-peer
   - Optimize message size
   - Geographic distribution (CDN-like)

3. **If client-side processing dominates**:
   - Optimize React rendering
   - Reduce JavaScript execution time
   - Use Web Workers for heavy processing

## Next Steps

1. ✅ Document current approach and limitations
2. ⬜ Implement server-side timestamps (Phase 1)
3. ⬜ Add RTL-based network estimation (Phase 2)
4. ⬜ Build detailed latency breakdown UI
5. ⬜ Create latency logging system for offline analysis
6. ⬜ Run comparative tests: WebSocket vs alternatives

## References

- [Google Spanner: TrueTime](https://cloud.google.com/spanner/docs/true-time-external-consistency)
- [Network Time Protocol (NTP)](https://www.ntp.org/)
- [Distributed Systems Time Synchronization](https://aws.amazon.com/blogs/compute/its-about-time-microsecond-accurate-clocks-on-amazon-ec2-instances/)
- [Lamport Timestamps](https://en.wikipedia.org/wiki/Lamport_timestamp) - logical clocks for ordering events
