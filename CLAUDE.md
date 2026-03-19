# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**sales4ce** is a real-time communication framework designed for latency testing. This is a science experiment to build the fastest real-time messaging system by testing various backends with microsecond-precision measurements.

### Current Status: Fully Functional ✅

The system includes:
- **Server**: WebSocket server with microsecond-precision latency tracking
- **comms-app**: Discord/Slack-style React chat client with real-time latency visualization
- **comms-cli**: CLI client for automated testing and load generation
- **Two-phase latency measurement**: Server-side timestamps + RTL-based E2E calculations

## Monorepo Structure

```
sales4/
├── server/          # WebSocket server (Node.js + TypeScript + oclif)
├── comms-app/       # React chat client (Discord/Slack UI)
├── comms-cli/       # CLI client for testing
├── scripts/         # Automation scripts
└── docs/           # Technical documentation
```

## Development Commands

### Server (`server/`)
```bash
cd server
npm run build              # Compile TypeScript
node bin/run.js start      # Start WebSocket server on port 3000
npm run test               # Run Mocha tests
npm run lint               # Run ESLint
```

Server commands:
- `node bin/run.js start` - Start WebSocket server with latency logging
- `node bin/run.js client` - Run CLI client (interactive or automated mode)

### comms-app (`comms-app/`)
```bash
cd comms-app
npm run dev       # Start Vite dev server on port 5174
npm run build     # Build for production
npm run lint      # Run ESLint
npm run preview   # Preview production build
```

### comms-cli (`comms-cli/`)
```bash
cd comms-cli
npm run build                                    # Compile TypeScript
node bin/run.js send -c 10 -i 100 -m "Test"    # Send 10 messages, 100ms apart
```

Flags:
- `-c, --count` - Number of messages to send
- `-i, --interval` - Interval between messages in ms
- `-m, --message` - Message content
- `-u, --url` - WebSocket server URL (default: ws://localhost:3000)

### Automated Testing
```bash
./scripts/test-latency.sh        # Launch server + frontend + 2 browsers
```

## Architecture

### Message Protocol

All messages follow a typed protocol defined in `server/src/types/message.ts`:

**Message Types:**
- `assigned` - Server assigns client ID on connection
- `chat` - Chat message with latency metadata
- `echo` - RTL (Round-Trip Latency) measurement ping
- `ack` - Message acknowledgment (legacy, not currently used)

**ChatMessage Structure:**
```typescript
interface ChatMessage {
  id: string;
  type: 'chat';
  clientId: string;
  content: string;
  timestamp: string;              // Client send timestamp (microsecond precision)
  senderRtlUs?: number;           // Sender's RTL measurement (from client)
  serverRecvTime?: string;        // When server received (added by server)
  serverBroadcastTime?: string;   // When server broadcast (added by server)
}
```

### Latency Measurement System

**Two-Phase Approach (Implemented):**

1. **Phase 1: Server-Side Timestamps**
   - Server adds `serverRecvTime` and `serverBroadcastTime` to all messages
   - Enables accurate server processing time measurement (~100-200 microseconds)
   - Eliminates clock skew for server metrics

2. **Phase 2: RTL-Based E2E Calculation**
   - Clients measure RTL (Round-Trip Latency) via echo messages every 5 seconds
   - E2E = `(senderRTL/2) + serverProcessing + (receiverRTL/2)`
   - Eliminates clock skew across all clients (no negative latencies!)

**Why This Matters:**
- Different machines have different system clocks (clock skew)
- Direct timestamp comparison can show 100ms+ errors or negative latency
- Server timestamps + RTL provide accurate measurements regardless of clock differences

See `docs/RESEARCH-latency.md` for detailed explanation.

### Key Components

**Server (`server/src/server/websocket-server.ts`):**
- `Sales4Server` class manages WebSocket connections
- Adds server timestamps to all chat messages
- Handles echo messages for RTL measurement
- Logs all events to CSV in `server/logs/`

**comms-app (`comms-app/src/`):**
- `useWebSocket` hook manages connection, RTL tracking, and latency calculations
- `LatencySparkline` component displays real-time stats in header
- `MessageList` shows messages with latency badges:
  - 📊 RTL-based E2E (green, accurate)
  - ⚡ Server processing (blue, accurate)
  - ~X.XXms (orange with ~) indicates clock skew fallback

**comms-cli (`comms-cli/src/commands/send.ts`):**
- Measures RTL automatically
- Includes RTL in all sent messages
- Useful for automated load testing

### Timestamp Utilities

Located in `*/src/utils/timestamp.ts` (server, comms-app, comms-cli):

```typescript
getTimestamp()                 // ISO 8601 with microsecond precision
calculateLatencyUs(t1, t2)     // Calculate latency in microseconds
```

Format: `2025-10-31T03:49:51.494698Z` (6-digit microsecond precision)

### Data Logging

Server logs all events to CSV: `server/logs/latency-data-YYYY-MM-DDTHH-mm-ss.csv`

Columns:
- `timestamp` - Event timestamp (microsecond precision)
- `eventType` - send | receive | rtl | e2e
- `clientId` - Client identifier
- `messageId` - Message UUID
- `latencyUs` - Latency in microseconds
- `messageContent` - Message text
- `metadata` - JSON metadata (sender, serverProcessingUs, etc.)

## Important Implementation Notes

### React StrictMode Disabled in comms-app
- **Location:** `comms-app/src/main.tsx`
- **Reason:** StrictMode causes useEffect to run twice in development, creating duplicate intervals
- **Impact:** Auto-send feature and RTL measurement require single interval execution

### WebSocket Message Flow

1. Client sends chat message with `timestamp` and `senderRtlUs`
2. Server receives, adds `serverRecvTime`
3. Server broadcasts to other clients, adds `serverBroadcastTime`
4. Receiving client calculates:
   - Server processing: `serverBroadcastTime - serverRecvTime`
   - RTL-based E2E: `(senderRtlUs/2) + serverProcessing + (receiverRtlUs/2)`

### Browser Testing Setup

Two Chrome instances on separate remote debugging ports:
```bash
google-chrome --remote-debugging-port=9222 \
  --user-data-dir=/home/sness/chrome/9222 \
  http://localhost:5174

google-chrome --remote-debugging-port=9223 \
  --user-data-dir=/home/sness/chrome/9223 \
  http://localhost:5174
```

This enables testing with two independent browser sessions to observe E2E latency.

## Performance Optimization

**Current Metrics:**
- **Server processing**: ~100-200 microseconds (0.1-0.2ms)
- **E2E latency (localhost)**: ~1-3ms for web clients
- **RTL (localhost)**: ~2-3ms

**Focus Area:**
The ⚡ server processing time (blue badge) is the primary optimization target. This is measured entirely on the server, so it's 100% accurate with no clock skew.

Network latency depends on physical infrastructure and is harder to optimize in this context.

## Common Tasks

### Adding a New Message Type

1. Update `server/src/types/message.ts` - add interface
2. Update `MessageType` union type
3. Add handler in `server/src/server/websocket-server.ts`
4. Update client types in `comms-app/src/types/message.ts`
5. Add client handler in `comms-app/src/hooks/useWebSocket.ts`

### Changing Latency Display

- **Per-message badges:** `comms-app/src/components/MessageList.tsx`
- **Header statistics:** `comms-app/src/components/LatencySparkline.tsx`
- **CSS styling:** `comms-app/src/App.css` (search for `.message-latency`)

### Modifying RTL Measurement Interval

Default: 5000ms (5 seconds)

- **comms-app:** `comms-app/src/hooks/useWebSocket.ts` - `RTL_INTERVAL_MS`
- **comms-cli:** `comms-cli/src/commands/send.ts` - `setInterval(sendEcho, 5000)`

## Testing

- **Unit tests:** `server/test/` using Mocha + Chai
- **Manual testing:** Use two browser windows + comms-cli for load generation
- **Automated:** `./scripts/test-latency.sh` launches full stack

## Future Enhancements

See `docs/FUTURE.md` for roadmap. Key items:
1. Swap in microsecond broker from other project
2. Test different backends (Redis, Kafka, QUIC)
3. Add network latency simulation
4. Build CSV analysis tools

## Technology Stack

- **Backend:** Node.js 18+, TypeScript, oclif, ws (WebSocket)
- **Frontend:** React 19, TypeScript, Vite
- **CLI:** oclif (same as server)
- **Testing:** Mocha, Chai
- **Build:** TypeScript compiler, Vite

## License

GPLv3
