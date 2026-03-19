# sales4 Architecture - Current State (Nov 1, 2025)

**Date:** 2025-11-01
**Status:** 📸 Architecture Snapshot
**Purpose:** Document the current architecture as it exists today (before implementing planned features)

## Executive Summary

sales4 is currently a **functional real-time chat application** with:
- ✅ WebSocket-based real-time messaging
- ✅ AI streaming integration (Cohere)
- ✅ Microsecond-precision latency tracking
- ✅ React 19 frontend with Vite
- ✅ Node.js + TypeScript backend with oclif
- ✅ `.co` command for AI chat

**What's NOT implemented yet** (but planned):
- ❌ Event log architecture (Magic Bus)
- ❌ Vault entity storage (Markdown + YAML)
- ❌ Party model (universal identity)
- ❌ User authentication/sessions
- ❌ Direct Messages (DMs)
- ❌ Channel documentation

## System Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────────┐
│ CLIENT (React 19 + TypeScript + Vite)                       │
│ - Chat interface                                            │
│ - Real-time message display                                 │
│ - Latency measurement UI                                    │
│ - WebSocket connection                                      │
└────────────────┬────────────────────────────────────────────┘
                 │
                 │ WebSocket (ws://localhost:10000)
                 │
┌────────────────▼────────────────────────────────────────────┐
│ SERVER (Node.js + TypeScript + oclif)                       │
│ - WebSocket server                                          │
│ - Message routing and broadcasting                          │
│ - AI integration (Cohere)                                   │
│ - Latency logging                                           │
└────────────────┬────────────────────────────────────────────┘
                 │
                 │ API calls
                 │
┌────────────────▼────────────────────────────────────────────┐
│ EXTERNAL SERVICES                                           │
│ - Cohere API (command-a-03-2025)                           │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│ STORAGE (Current - Simple)                                  │
│ - Latency logs (CSV files)                                  │
│ - In-memory message history                                 │
└─────────────────────────────────────────────────────────────┘
```

## Frontend Architecture (chat-app/)

### Technology Stack

```
React 19.0.0
├── TypeScript 5.6.2
├── Vite 6.0.1 (dev server + HMR)
└── Dependencies:
    ├── react-markdown (Markdown rendering)
    └── Custom CSS (purple gradient theme)
```

### Directory Structure

```
chat-app/
├── src/
│   ├── App.tsx                    # Main React component
│   ├── main.tsx                   # Entry point
│   ├── App.css                    # Styles
│   ├── components/
│   │   ├── Chat.tsx               # Chat interface component
│   │   └── MessageList.tsx        # Message display
│   ├── hooks/
│   │   └── useWebSocket.ts        # WebSocket connection hook
│   └── types/
│       └── message.ts             # TypeScript message types
├── index.html                     # HTML entry
├── vite.config.ts                 # Vite config (port 10001)
├── tsconfig.json                  # TypeScript config
└── package.json
```

### Key Components

#### App.tsx
Main application component:
- Manages WebSocket connection via `useWebSocket` hook
- Renders chat interface
- Handles user input
- Displays messages with latency metrics

#### useWebSocket.ts Hook
Core WebSocket functionality:
- Establishes WebSocket connection to `ws://localhost:10000`
- Handles connection lifecycle (connect, disconnect, reconnect)
- Sends messages to server
- Receives messages from server
- **RTL (Round-Trip Latency) measurement**:
  - Sends echo messages every 5 seconds
  - Measures time from send to receive (no clock skew!)
  - Stores latest RTL for E2E latency calculation
- **E2E latency calculation**: `(senderRTL/2) + serverProcessing + (receiverRTL/2)`

#### Message Types

```typescript
// Base message interface
interface BaseMessage {
  id: string;
  timestamp: string;
  content: string;
  userName: string;
}

// Chat message
interface ChatMessage extends BaseMessage {
  type: 'message';
  e2eLatencyUs?: number;
  serverProcessingUs?: number;
}

// AI message (streaming)
interface AIMessage extends BaseMessage {
  type: 'ai-message';
  isComplete: boolean;
  model?: string;
}

// Echo message (RTL measurement)
interface EchoMessage {
  type: 'echo';
  id: string;
  timestamp: string;
}
```

### UI Features

**Current**:
- ✅ Single chat channel (#general)
- ✅ Message input with send button
- ✅ Message list with timestamps
- ✅ `.co` command for AI chat
- ✅ Latency display below each message
- ✅ AI message streaming (character-by-character)
- ✅ Markdown rendering for AI responses
- ✅ Purple gradient theme

**Not implemented**:
- ❌ Multiple channels
- ❌ Channel sidebar
- ❌ User authentication UI
- ❌ Direct messages UI
- ❌ User presence indicators

### Dev Server

```bash
cd chat-app
npm run dev
# → http://localhost:10001
```

**Vite features**:
- Hot Module Replacement (HMR)
- Fast refresh
- TypeScript compilation
- ES modules

## Backend Architecture (server/)

### Technology Stack

```
Node.js + TypeScript
├── oclif 4.16.7 (CLI framework)
├── ws 8.18.0 (WebSocket server)
└── Dependencies:
    ├── @cohere-ai/cohere-ai (AI integration)
    └── csv-writer (latency logging)
```

### Directory Structure

```
server/
├── src/
│   ├── index.ts                   # oclif CLI entry
│   ├── commands/
│   │   ├── start.ts               # Start WebSocket server command
│   │   └── client.ts              # Test client command
│   ├── server/
│   │   ├── websocket-server.ts    # WebSocket server implementation
│   │   ├── logger.ts              # Latency logger
│   │   └── ai-handler.ts          # Cohere AI integration
│   ├── types/
│   │   └── message.ts             # Message type definitions
│   └── utils/
│       └── latency.ts             # Latency calculation utilities
├── logs/                          # Latency CSV logs
├── bin/
│   └── run.js                     # oclif entry point
├── tsconfig.json
└── package.json
```

### WebSocket Server (websocket-server.ts)

**Core functionality**:

```typescript
class WebSocketServer {
  private wss: WebSocket.Server;
  private clients: Map<string, Client> = new Map();
  private messageHistory: ChatMessage[] = [];
  private logger: LatencyLogger;
  private aiHandler: AIHandler;

  constructor(port: number) {
    // Create WebSocket server on specified port (default 10000)
    this.wss = new WebSocket.Server({ port });
    this.logger = new LatencyLogger();
    this.aiHandler = new AIHandler(process.env.COHERE_API_KEY);

    this.setupWebSocketHandlers();
  }

  private setupWebSocketHandlers() {
    this.wss.on('connection', (ws) => {
      // Assign unique client ID
      const clientId = generateClientId();
      this.clients.set(clientId, { ws, id: clientId });

      // Send recent message history
      this.sendMessageHistory(ws);

      // Handle incoming messages
      ws.on('message', (data) => {
        this.handleMessage(clientId, data);
      });

      // Handle disconnect
      ws.on('close', () => {
        this.clients.delete(clientId);
      });
    });
  }

  private handleMessage(clientId: string, data: WebSocket.Data) {
    const message = JSON.parse(data.toString());

    switch (message.type) {
      case 'message':
        this.handleChatMessage(clientId, message);
        break;
      case 'echo':
        this.handleEchoMessage(clientId, message);
        break;
    }
  }

  private handleChatMessage(clientId: string, message: ChatMessage) {
    const serverTimestamp = getTimestamp();

    // Check for .co command (AI chat)
    if (message.content.startsWith('.co ')) {
      this.handleAIChat(clientId, message);
      return;
    }

    // Broadcast to all clients
    this.broadcast({
      ...message,
      serverProcessingUs: calculateLatency(message.timestamp, serverTimestamp),
    });

    // Log latency
    this.logger.log({
      timestamp: serverTimestamp,
      eventType: 'receive',
      clientId,
      messageId: message.id,
      latencyUs: calculateLatency(message.timestamp, serverTimestamp),
      messageContent: message.content,
    });
  }

  private handleEchoMessage(clientId: string, message: EchoMessage) {
    const echoTimestamp = getTimestamp();

    // Send echo back to sender
    const client = this.clients.get(clientId);
    client.ws.send(JSON.stringify({
      ...message,
      timestamp: echoTimestamp,
    }));

    // Log echo event
    this.logger.log({
      timestamp: echoTimestamp,
      eventType: 'echo',
      clientId,
      messageId: message.id,
      latencyUs: 0,  // Client calculates RTL
      messageContent: '',
      metadata: { echo: true },
    });
  }

  private async handleAIChat(clientId: string, message: ChatMessage) {
    const prompt = message.content.replace('.co ', '');

    // Stream AI response character-by-character
    const stream = await this.aiHandler.streamResponse(prompt);

    let fullResponse = '';
    const aiMessageId = generateId();

    for await (const chunk of stream) {
      const char = chunk.text;
      fullResponse += char;

      // Broadcast each character to all clients
      this.broadcast({
        type: 'ai-message',
        id: aiMessageId,
        content: fullResponse,
        userName: 'AI Assistant',
        timestamp: getTimestamp(),
        isComplete: false,
        model: 'command-a-03-2025',
      });
    }

    // Send final complete message
    this.broadcast({
      type: 'ai-message',
      id: aiMessageId,
      content: fullResponse,
      userName: 'AI Assistant',
      timestamp: getTimestamp(),
      isComplete: true,
      model: 'command-a-03-2025',
    });
  }

  private broadcast(message: any) {
    const data = JSON.stringify(message);
    this.clients.forEach(client => {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(data);
      }
    });
  }
}
```

**Port configuration**:
- Default port: `10000`
- Configurable via `--port` flag

### AI Handler (ai-handler.ts)

**Cohere integration**:

```typescript
class AIHandler {
  private cohere: CohereClient;

  constructor(apiKey: string) {
    this.cohere = new CohereClient({
      token: apiKey,
    });
  }

  async streamResponse(prompt: string) {
    const stream = await this.cohere.chatStream({
      model: 'command-a-03-2025',
      message: prompt,
      temperature: 0.7,
      maxTokens: 1000,
    });

    return stream;
  }
}
```

**Features**:
- ✅ Streaming responses (character-by-character)
- ✅ Cohere `command-a-03-2025` model
- ✅ Configurable temperature and max tokens
- ✅ API key from environment variable `COHERE_API_KEY`

### Latency Logger (logger.ts)

**CSV logging**:

```typescript
class LatencyLogger {
  private csvWriter: CsvWriter;
  private logFilePath: string;

  constructor() {
    const timestamp = new Date().toISOString().replace(/:/g, '-').split('.')[0];
    this.logFilePath = `logs/latency-data-${timestamp}.csv`;

    this.csvWriter = createCsvWriter({
      path: this.logFilePath,
      header: [
        { id: 'timestamp', title: 'Timestamp' },
        { id: 'eventType', title: 'Event Type' },
        { id: 'clientId', title: 'Client ID' },
        { id: 'messageId', title: 'Message ID' },
        { id: 'latencyUs', title: 'Latency (μs)' },
        { id: 'messageContent', title: 'Message Content' },
      ],
    });
  }

  log(entry: LogEntry) {
    this.csvWriter.writeRecords([entry]);
  }
}
```

**Log format**:
- File: `logs/latency-data-YYYY-MM-DDTHH-MM-SS.csv`
- Columns: Timestamp, Event Type, Client ID, Message ID, Latency (μs), Message Content

**Event types**:
- `send`: Message sent from client
- `receive`: Message received by server
- `echo`: Echo response (RTL measurement)
- `e2e`: End-to-end latency (calculated)

### Commands (oclif)

#### start command

```bash
node bin/run.js start [--port 10000]
```

Starts the WebSocket server:
- Default port: 10000
- Logs server startup
- Creates latency logger
- Initializes AI handler
- Accepts WebSocket connections

#### client command (test utility)

```bash
node bin/run.js client \
  --auto \
  --message "Test message" \
  --count 10 \
  --interval 1000 \
  --name "TestBot"
```

Test client for automated messaging:
- `--auto` / `-a`: Auto-send messages
- `--message` / `-m`: Message content
- `--count` / `-c`: Number of messages
- `--interval` / `-i`: Interval in ms
- `--name` / `-n`: Sender name

## Data Flow

### Message Send Flow

```
1. User types message in React UI
   ↓
2. Client sends WebSocket message:
   {
     type: 'message',
     id: 'msg_abc',
     content: 'Hello world!',
     userName: 'User',
     timestamp: '2025-11-01T06:15:23.456789Z'
   }
   ↓
3. Server receives message
   - Records server timestamp
   - Calculates server processing latency
   ↓
4. Server broadcasts to all clients:
   {
     ...message,
     serverProcessingUs: 45
   }
   ↓
5. Clients receive message
   - Calculate E2E latency using RTL
   - Display message with latency
   ↓
6. Server logs to CSV:
   timestamp,eventType,clientId,messageId,latencyUs,messageContent
   2025-11-01T06:15:23.456789Z,receive,client_123,msg_abc,45,"Hello world!"
```

### AI Chat Flow (.co command)

```
1. User types: ".co What is a protein language model?"
   ↓
2. Client sends message to server
   ↓
3. Server detects .co command
   - Extracts prompt: "What is a protein language model?"
   ↓
4. Server calls Cohere API (streaming)
   ↓
5. For each chunk received:
   - Append character to response
   - Broadcast partial AI message to all clients:
     {
       type: 'ai-message',
       id: 'ai_xyz',
       content: 'A protein language...',  // Growing
       isComplete: false
     }
   ↓
6. When stream completes:
   - Broadcast final message:
     {
       type: 'ai-message',
       id: 'ai_xyz',
       content: 'A protein language model is...',  // Complete
       isComplete: true
     }
   ↓
7. Clients render Markdown (react-markdown)
   - Streaming effect (characters appear one by one)
```

### RTL Measurement Flow

```
1. Client sends echo message every 5 seconds:
   {
     type: 'echo',
     id: 'echo_123',
     timestamp: '2025-11-01T06:15:23.456789Z'  // Client timestamp
   }
   ↓
2. Server receives echo
   - Immediately sends back to sender (no processing)
   ↓
3. Client receives echo response
   - Calculates RTL: receivedTime - originalTime
   - Logs: "[WebSocket] True RTL: 980μs (0.98ms)"
   - Stores latestRTL for E2E calculation
   ↓
4. Server logs echo event:
   timestamp,eventType,clientId,messageId,latencyUs,messageContent
   2025-11-01T06:15:23.456789Z,echo,client_123,echo_123,0,""
```

## Latency Measurement

### Metrics Tracked

**RTL (Round-Trip Latency)**:
- Client → Server → Client
- No clock skew (same clock for both measurements)
- Measured every 5 seconds via echo messages
- Formula: `receivedTimestamp - sentTimestamp`

**Server Processing Latency**:
- Time server spends processing message
- Formula: `serverTimestamp - clientTimestamp`
- Note: Includes clock skew!

**E2E (End-to-End) Latency**:
- Sender → Server → Receiver
- Accounts for RTL to remove clock skew
- Formula: `(senderRTL/2) + serverProcessing + (receiverRTL/2)`

### Precision

- **Microsecond precision**: All timestamps use `performance.now()` and `process.hrtime.bigint()`
- **ISO 8601 format**: `YYYY-MM-DDTHH:MM:SS.ffffffZ` (6 decimal places)
- **Display**: Latency shown in microseconds (μs) or milliseconds (ms)

## Storage

### Current Storage (Simple)

**Latency logs**:
- Location: `server/logs/`
- Format: CSV
- Files: `latency-data-YYYY-MM-DDTHH-MM-SS.csv`
- Append-only

**Message history**:
- Location: In-memory (server restart loses history)
- Size: Unbounded (grows until server restart)

### Planned Storage (Not Implemented)

**Event logs** (Magic Bus):
- JSONL + Markdown logs
- Immutable append-only
- One log per object

**Vault** (Entity storage):
- Markdown + YAML frontmatter
- One file per entity
- Wikilink relationships
- Obsidian-compatible

**SQLite cache**:
- Derived from Markdown files
- Fast filtering and aggregation
- Rebuilds from Markdown

## Environment Configuration

### Server

**Environment variables**:
```bash
COHERE_API_KEY=your-api-key-here
```

**Default ports**:
- WebSocket server: 10000
- Configurable via `--port` flag

### Client

**Vite dev server**:
- Port: 10001
- Configured in `vite.config.ts`

**WebSocket connection**:
- URL: `ws://localhost:10000`
- Auto-reconnect on disconnect

## Development Workflow

### Start Development

```bash
# Terminal 1: Start server
cd server
npm run build
node bin/run.js start

# Terminal 2: Start client
cd chat-app
npm run dev

# Browser: http://localhost:10001
```

### Build Production

```bash
# Build server
cd server
npm run build

# Build client
cd chat-app
npm run build
# → Output: chat-app/dist/
```

### Testing

**Server tests**:
```bash
cd server
npm run test
# → Mocha tests in test/**/*.test.ts
```

**Client**:
- No tests currently (React app)

## Deployment

### Current Deployment (Local)

- Server runs on `localhost:10000`
- Client dev server on `localhost:10001`
- Not configured for production deployment

### Future Deployment Considerations

- Need to configure WebSocket URL for production
- Need to serve static frontend (from `chat-app/dist/`)
- Need to set up environment variables on server
- Need to configure HTTPS for WSS (secure WebSocket)

## Performance Characteristics

### Latency Measurements (Observed)

**RTL (Round-Trip Latency)**:
- Localhost: ~1-2ms
- Includes network stack, OS, WebSocket overhead

**Server Processing**:
- Typical: 20-50μs (microseconds!)
- Includes JSON parsing, timestamp generation, broadcasting

**E2E (End-to-End)**:
- Localhost: ~1-3ms total
- Depends on RTL of sender and receiver

**AI Streaming**:
- First token: ~500-1000ms
- Subsequent tokens: ~50-100ms each
- Total response: Varies by length (2-10 seconds typical)

### Throughput

**Message rate** (not stressed yet):
- Tested up to ~10 messages/second
- Expected capacity: 100+ messages/second
- Bottleneck: AI streaming (1 at a time currently)

### Scalability Limits (Current)

**WebSocket connections**:
- No hard limit set
- Node.js default: ~10,000 concurrent connections
- Not tested at scale

**Message history**:
- Stored in memory
- Grows unbounded
- Will cause issues with long-running server

**Log files**:
- Append-only CSV
- Will grow large over time
- No rotation implemented

## Security

### Current Security (Minimal)

**No authentication**:
- ❌ Anyone can connect
- ❌ No user verification
- ❌ No session management

**No authorization**:
- ❌ No channel permissions
- ❌ All clients see all messages

**No encryption** (localhost only):
- ✅ OK for local development
- ❌ Need WSS for production

**API keys**:
- ✅ Cohere API key in environment variable (not committed)
- ❌ Exposed to all connected clients indirectly

### Planned Security (Not Implemented)

- User authentication (username/password)
- Session tokens
- Channel permissions
- Rate limiting
- WSS (WebSocket Secure)

## Known Limitations

### Current Issues

1. **No persistence**: Messages lost on server restart
2. **No authentication**: Anyone can connect and send messages
3. **Single channel**: No way to create multiple channels
4. **No user identity**: All messages from anonymous users
5. **Memory leak**: Message history grows unbounded
6. **No error handling**: Crashes on malformed messages
7. **Clock skew in server processing**: Server latency includes clock skew

### Technical Debt

1. **In-memory message storage**: Should use event logs
2. **Hardcoded WebSocket URL**: Should be configurable
3. **No reconnection backoff**: Reconnects immediately on disconnect
4. **No message queuing**: Messages sent before connection ready are lost
5. **No TypeScript strict mode**: Some type safety gaps
6. **CSV logging inefficient**: Should use JSONL

## Migration Path to Planned Architecture

### Phase 1: Event Logs (Next)

Replace in-memory storage with event logs:
- Create `EventLogger` service
- Log all messages to JSONL
- Create `EventReader` to read logs
- Implement `EventWatcher` to tail logs
- Create `EventProcessor` to broadcast events

**Result**: Persistent message history

### Phase 2: Vault Entities (After Event Logs)

Create vault entity storage:
- Create `VaultWriter` service
- Create `VaultReader` service
- Define entity schemas (TextChannel, User, etc.)
- Event processor updates vault from logs

**Result**: Queryable entity storage

### Phase 3: Party Model (After Vault)

Implement Party model:
- Create Party entities
- Auto-create channels for Parties
- Implement sidebar with PARTIES section
- Add contextual AI with Party context

**Result**: Object-channel pattern working

### Phase 4: Features (After Party Model)

Implement user features:
- User authentication
- Direct Messages
- Channel documentation
- Multi-channel support

**Result**: Full feature set

## Conclusion

**Current State**: sales4 is a **working real-time chat app** with AI integration and precise latency tracking.

**Strengths**:
- ✅ Real-time WebSocket communication
- ✅ AI streaming works well
- ✅ Latency tracking is precise
- ✅ Clean TypeScript codebase
- ✅ Simple architecture, easy to understand

**Weaknesses**:
- ❌ No persistence (in-memory only)
- ❌ No authentication or users
- ❌ Single channel only
- ❌ Limited scalability

**Next Steps**: Implement event log architecture, then vault, then Party model, then features.

**The Vision**: Transform from simple chat app → intelligence platform with event sourcing, Markdown entities, and object-channel pattern.
