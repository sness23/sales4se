# Implementation Plan - sales4ce MVP

## Goal
Build a minimal viable product to measure end-to-end latency between two browser instances communicating through a WebSocket server.

## Success Criteria
- Two browsers can send/receive messages in real-time
- Latency measurements displayed in microseconds in both:
  - Browser UI (React app)
  - Server console
- All data logged to CSV file for analysis
- Fully automated operation (no manual user setup required)

## Architecture Overview

```
┌─────────────┐                    ┌─────────────┐
│  Browser 1  │◄──────WebSocket───►│             │
│  (Client A) │                    │             │
│   :9222     │                    │  WebSocket  │
└─────────────┘                    │   Server    │
                                   │   :3000     │
┌─────────────┐                    │             │
│  Browser 2  │◄──────WebSocket───►│             │
│  (Client B) │                    │             │
│   :9223     │                    └─────────────┘
└─────────────┘                           │
                                          │
                                          ▼
                                   ┌─────────────┐
                                   │   CSV Log   │
                                   │   File      │
                                   └─────────────┘
```

## Latency Measurement Strategy

We will measure TWO types of latency (Option C):

### 1. Round-Trip Latency (RTL)
- **What**: Time for message to go from Client → Server → back to same Client
- **How**: Client sends timestamp (t1), receives echo, calculates (t2 - t1)
- **Purpose**: Measure individual client-server connection performance

### 2. End-to-End Latency (E2E)
- **What**: Time for message to propagate from Client A → Server → Client B
- **How**:
  - Client A sends message with timestamp (t1)
  - Client B receives message, calculates (t2 - t1)
  - Client B sends acknowledgment back through server
  - Server logs the E2E latency
- **Purpose**: Measure real-world chat message delivery time

## Data Schema

### CSV Log Format
File: `logs/latency-data.csv`

```csv
timestamp,event_type,client_id,message_id,latency_us,message_content,metadata
2025-10-29T12:34:56.123456Z,send,client-1,msg-001,0,Hello World,{}
2025-10-29T12:34:56.124001Z,receive,client-2,msg-001,545,Hello World,{"sender":"client-1"}
2025-10-29T12:34:56.124100Z,rtl,client-1,msg-001,899,Hello World,{"echo":true}
2025-10-29T12:34:56.125000Z,send,client-2,msg-002,0,Hi there,{}
2025-10-29T12:34:56.125500Z,receive,client-1,msg-002,500,Hi there,{"sender":"client-2"}
```

**Columns:**
- `timestamp`: ISO 8601 with microsecond precision
- `event_type`: `send` | `receive` | `rtl` (round-trip-latency)
- `client_id`: Auto-assigned identifier (client-1, client-2, etc.)
- `message_id`: Unique message identifier (UUID or sequential)
- `latency_us`: Latency in microseconds (0 for send events)
- `message_content`: The actual message text
- `metadata`: JSON string with additional data (sender, flags, etc.)

**Design rationale:**
- CSV for easy parsing by analysis tools
- One row per event (send/receive) allows detailed analysis
- Microsecond timestamps for high-precision time-series analysis
- Metadata column (JSON) allows flexibility without schema changes
- Sequential append to single file for continuous logging

## Implementation Phases

### Phase 1: WebSocket Server (server/)

**File structure:**
```
server/
├── src/
│   ├── commands/
│   │   └── start.ts          # New: starts WebSocket server
│   ├── server/
│   │   ├── websocket-server.ts    # WebSocket server logic
│   │   ├── message-handler.ts     # Handle incoming messages
│   │   └── logger.ts              # CSV logging utility
│   └── types/
│       └── message.ts             # Message type definitions
├── logs/                          # Created at runtime
│   └── latency-data.csv
└── package.json
```

**Dependencies to add:**
```json
{
  "dependencies": {
    "ws": "^8.x.x",           // WebSocket server
    "uuid": "^9.x.x"          // Message IDs
  }
}
```

**Key implementation details:**

1. **WebSocket Server** (`websocket-server.ts`)
   - Listen on port 3000
   - Track connected clients with auto-assigned IDs
   - Broadcast messages to all clients
   - Use high-resolution timestamps (`process.hrtime.bigint()`)

2. **Message Protocol**
   ```typescript
   interface Message {
     id: string;              // UUID
     type: 'chat' | 'echo';   // Message type
     clientId: string;        // Sender ID
     content: string;         // Message text
     timestamp: string;       // Microsecond ISO timestamp
   }
   ```

3. **Logger** (`logger.ts`)
   - Initialize CSV file with headers on startup
   - Append-only writes for performance
   - Flush after each write (or use write stream)
   - Log every send/receive/rtl event

4. **CLI Command** (`commands/start.ts`)
   ```bash
   npm run build
   node bin/run.js start
   # Or: node bin/run.js start --port 3000
   ```

### Phase 2: React Frontend (chat-app/)

**File structure:**
```
chat-app/
├── src/
│   ├── components/
│   │   ├── ChatWindow.tsx         # Main chat interface
│   │   ├── MessageList.tsx        # Display messages
│   │   ├── MessageInput.tsx       # Input field
│   │   └── LatencyDisplay.tsx     # Show latency metrics
│   ├── hooks/
│   │   └── useWebSocket.ts        # WebSocket connection hook
│   ├── utils/
│   │   ├── timestamp.ts           # High-precision timestamps
│   │   └── latency.ts             # Latency calculations
│   ├── types/
│   │   └── message.ts             # Message types (shared with server)
│   ├── App.tsx
│   └── main.tsx
└── package.json
```

**Dependencies to add:**
```json
{
  "dependencies": {
    // No additional dependencies needed!
    // Use native WebSocket API
  }
}
```

**Key implementation details:**

1. **WebSocket Hook** (`useWebSocket.ts`)
   ```typescript
   // Connect to ws://localhost:3000
   // Auto-reconnect on disconnect
   // Send/receive messages
   // Calculate latencies
   ```

2. **High-Precision Timestamps** (`timestamp.ts`)
   ```typescript
   // Use performance.now() for microsecond precision
   // Convert to ISO 8601 for logging
   ```

3. **UI Layout**
   ```
   ┌────────────────────────────────────┐
   │  sales4ce - Latency Testing        │
   │  Client ID: client-1               │
   ├────────────────────────────────────┤
   │  Messages:                         │
   │                                    │
   │  [client-2] Hi there               │
   │  └─ E2E: 234μs | RTL: 156μs       │
   │                                    │
   │  [You] Hello World                 │
   │  └─ E2E: 245μs | RTL: 178μs       │
   │                                    │
   ├────────────────────────────────────┤
   │  [Send Message...           ] [→]  │
   ├────────────────────────────────────┤
   │  Stats:                            │
   │  Avg E2E: 239.5μs | Avg RTL: 167μs │
   │  Min E2E: 234μs   | Min RTL: 156μs │
   │  Max E2E: 245μs   | Max RTL: 178μs │
   └────────────────────────────────────┘
   ```

4. **Auto-Assignment**
   - Server assigns client ID on connection
   - First message from server: `{ type: 'assigned', clientId: 'client-1' }`
   - Client stores ID in state

### Phase 3: Testing & Automation

**Automated test script:**
```
scripts/
└── test-latency.sh
```

```bash
#!/bin/bash
# Start server
cd server && npm run build && node bin/run.js start &
SERVER_PID=$!

# Wait for server to start
sleep 2

# Start two Chrome instances
google-chrome --remote-debugging-port=9222 \
  --user-data-dir=/home/sness/chrome/9222 \
  --new-window \
  http://localhost:5173 &

google-chrome --remote-debugging-port=9223 \
  --user-data-dir=/home/sness/chrome/9223 \
  --new-window \
  http://localhost:5173 &

# Wait for browsers
sleep 5

echo "Test environment ready!"
echo "Server PID: $SERVER_PID"
echo "Browser 1: http://localhost:5173 (port 9222)"
echo "Browser 2: http://localhost:5173 (port 9223)"
echo "Logs: server/logs/latency-data.csv"

# Keep running until Ctrl+C
wait $SERVER_PID
```

## Implementation Order

### Step 1: Server Foundation
1. Add `ws` and `uuid` dependencies to `server/package.json`
2. Create message types in `server/src/types/message.ts`
3. Implement CSV logger in `server/src/server/logger.ts`
4. Implement WebSocket server in `server/src/server/websocket-server.ts`
5. Create start command in `server/src/commands/start.ts`

### Step 2: Server Testing
1. Build: `cd server && npm run build`
2. Start: `node bin/run.js start`
3. Test with WebSocket client (wscat or browser console)

### Step 3: Frontend Foundation
1. Create WebSocket hook in `chat-app/src/hooks/useWebSocket.ts`
2. Create timestamp utilities in `chat-app/src/utils/timestamp.ts`
3. Create latency calculations in `chat-app/src/utils/latency.ts`
4. Create message types in `chat-app/src/types/message.ts`

### Step 4: Frontend UI
1. Create `MessageInput.tsx` component
2. Create `MessageList.tsx` component
3. Create `LatencyDisplay.tsx` component
4. Create `ChatWindow.tsx` component (combines all)
5. Update `App.tsx` to use `ChatWindow`

### Step 5: Integration Testing
1. Start server: `cd server && node bin/run.js start`
2. Start frontend: `cd chat-app && npm run dev`
3. Open two browser windows
4. Send messages back and forth
5. Verify latencies displayed correctly
6. Check CSV log file

### Step 6: Automation
1. Create `scripts/test-latency.sh`
2. Make executable: `chmod +x scripts/test-latency.sh`
3. Run full test: `./scripts/test-latency.sh`

## Console Output Format

Server should output:
```
[2025-10-29 12:34:56.123456] Server started on ws://localhost:3000
[2025-10-29 12:34:57.234567] Client connected: client-1
[2025-10-29 12:34:58.345678] Client connected: client-2
[2025-10-29 12:35:00.123456] [client-1 → client-2] E2E: 234μs | "Hello World"
[2025-10-29 12:35:01.234567] [client-2 → client-1] E2E: 245μs | "Hi there"
[2025-10-29 12:35:02.345678] [client-1] RTL: 178μs
```

## Performance Considerations

1. **Timestamp Precision**
   - Server: Use `process.hrtime.bigint()` for nanosecond precision
   - Client: Use `performance.now()` for microsecond precision
   - Convert to microseconds for consistency

2. **Minimal Overhead**
   - Keep WebSocket messages small
   - No unnecessary JSON parsing
   - Direct CSV append (no buffering for now)

3. **Backend Swappability**
   - Abstract WebSocket server logic behind interface
   - Server implements:
     ```typescript
     interface MessageBroker {
       start(): Promise<void>;
       broadcast(message: Message): void;
       onMessage(handler: MessageHandler): void;
     }
     ```
   - Easy to swap `ws`-based implementation later

## Validation Checklist

- [ ] Server starts successfully on port 3000
- [ ] Two browsers can connect simultaneously
- [ ] Messages sent from Browser 1 appear in Browser 2
- [ ] Messages sent from Browser 2 appear in Browser 1
- [ ] E2E latency displayed in microseconds in UI
- [ ] RTL latency displayed in microseconds in UI
- [ ] Server console shows all latencies
- [ ] CSV file created with correct headers
- [ ] CSV file logs all events with microsecond timestamps
- [ ] Script `test-latency.sh` launches complete environment
- [ ] No errors in browser console
- [ ] No errors in server console

## Next Steps After MVP

See `docs/FUTURE.md` for planned enhancements.
