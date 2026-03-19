# CLI Client Guide

The CLI client is a Node.js WebSocket client with **feature parity** to the React web client. It's perfect for automated testing and development.

## Quick Start

### 1. Start the Server

```bash
cd server
npm run build
node bin/run.js start
```

### 2. Run CLI Clients

#### Interactive Mode (Two Clients Chatting)

**Terminal 1 - Alice:**
```bash
cd server
node bin/run.js client --name Alice --interactive
```

**Terminal 2 - Bob:**
```bash
cd server
node bin/run.js client --name Bob --interactive
```

Type messages and press Enter. You'll see latency measurements for each message!

#### Automated Mode (Load Testing)

```bash
cd server
node bin/run.js client --automated --message "Test message" --count 100 --interval 100
```

This sends 100 messages, 100ms apart, then shows statistics.

## Command Reference

### Interactive Mode

```bash
node bin/run.js client --interactive [options]
```

**Options:**
- `--name <name>` - Client display name (default: "CLI-Client")
- `--url <url>` - WebSocket URL (default: "ws://localhost:3000")

**Commands while running:**
- Type a message and press Enter to send
- `/stats` - Show current statistics
- `/quit` - Disconnect and exit

### Automated Mode

```bash
node bin/run.js client --automated [options]
```

**Options:**
- `--name <name>` - Client display name
- `--url <url>` - WebSocket URL
- `--message <msg>` or `-m <msg>` - Message to send
- `--count <n>` or `-c <n>` - Number of messages (default: 10)
- `--interval <ms>` or `-i <ms>` - Interval between messages (default: 1000ms)

**Examples:**
```bash
# Send 50 messages at 500ms intervals
node bin/run.js client -a -c 50 -i 500

# Send 1000 messages as fast as possible
node bin/run.js client -a -c 1000 -i 0

# Custom message
node bin/run.js client -a -m "Performance test" -c 100
```

## Testing Scenarios

### Scenario 1: Two-Client Conversation

Simulate two users chatting:

**Terminal 1:**
```bash
node bin/run.js start
```

**Terminal 2:**
```bash
node bin/run.js client --name Alice -I
```

**Terminal 3:**
```bash
node bin/run.js client --name Bob -I
```

Alice and Bob can now chat and see E2E latency!

### Scenario 2: Load Testing

Test how the server handles rapid messages:

**Terminal 1:**
```bash
node bin/run.js start
```

**Terminal 2:**
```bash
node bin/run.js client -a -c 1000 -i 10 --name Sender
```

**Terminal 3:**
```bash
node bin/run.js client -I --name Receiver
```

Receiver will see 1000 messages arrive with E2E latency measurements.

### Scenario 3: Multi-Client Test

Test with multiple senders:

```bash
# Terminal 1 - Server
node bin/run.js start

# Terminal 2-5 - Four automated clients
node bin/run.js client -a -c 100 -i 100 --name Client1 &
node bin/run.js client -a -c 100 -i 100 --name Client2 &
node bin/run.js client -a -c 100 -i 100 --name Client3 &
node bin/run.js client -a -c 100 -i 100 --name Client4 &
```

Watch the server handle 400 total messages!

### Scenario 4: CLI + Web Client

Mix CLI and web clients:

**Terminal 1:**
```bash
node bin/run.js start
```

**Terminal 2:**
```bash
node bin/run.js client --name CLI-User -I
```

**Browser:**
```bash
cd ../chat-app
npm run dev
# Open http://localhost:5173
```

CLI and web clients can communicate!

## Features

### ✓ Same Protocol as Web Client
- Uses identical WebSocket message format
- Same timestamp precision (microseconds)
- Same message types (chat, echo, assigned, ack)

### ✓ Latency Measurements
- **E2E (End-to-End)**: Message from sender → server → receiver
- **RTL (Round-Trip)**: Echo ping every 5 seconds (automatic)

### ✓ Statistics Display
```
┌─────────────────────────────────────────┐
│          CLI-Client STATS               │
├─────────────────────────────────────────┤
│ Messages Sent:                       10 │
│ Messages Received:                   15 │
├─────────────────────────────────────────┤
│ E2E Latency:                            │
│   Avg:                         245.23μs │
│   Min:                         123.45μs │
│   Max:                         456.78μs │
│   Samples:                           15 │
├─────────────────────────────────────────┤
│ RTL Latency:                            │
│   Avg:                         187.65μs │
│   Min:                         156.32μs │
│   Max:                         234.56μs │
│   Samples:                            3 │
└─────────────────────────────────────────┘
```

### ✓ Real-Time Output
```
[CLI-Client] Connecting to ws://localhost:3000...
[CLI-Client] ✓ Connected
[CLI-Client] Assigned ID: client-1
[CLI-Client] 📤 Sent: "Hello World"
[CLI-Client] 📨 client-2: "Hi there!" [E2E: 234.56μs]
[CLI-Client] 🔁 RTL: 187.65μs
```

## Output Explained

### Message Sent
```
[Alice] 📤 Sent: "Hello Bob"
```
- Alice sent a message
- No latency shown (it's your own message)

### Message Received
```
[Alice] 📨 client-2: "Hey Alice!" [E2E: 234μs]
```
- Alice received a message from client-2
- E2E latency was 234 microseconds
- Time from when sender created message → Alice received it

### RTL Measurement
```
[Alice] 🔁 RTL: 187μs
```
- Round-trip latency measurement
- Time for echo message: Alice → Server → Alice
- Happens automatically every 5 seconds

## Timestamps

Both CLI and web clients use **microsecond precision** timestamps:

**Format:** `2025-10-31T23:45:12.123456Z`
- Milliseconds: `.123`
- Microseconds: `456`

This allows latency measurements in microseconds for scientific accuracy.

## Comparison: CLI vs Web

| Feature | CLI Client | Web Client |
|---------|------------|------------|
| WebSocket Protocol | ✓ Same | ✓ Same |
| Timestamp Format | ✓ Same | ✓ Same |
| E2E Latency | ✓ Measured | ✓ Measured |
| RTL Latency | ✓ Measured | ✓ Measured |
| Interactive Mode | ✓ Terminal | ✓ Browser UI |
| Automated Mode | ✓ CLI Args | ✓ GUI Controls |
| Statistics | ✓ Terminal | ✓ GUI Charts |

## Tips

1. **Use meaningful names** - Easier to track in logs
   ```bash
   node bin/run.js client --name "Load-Test-1" -a
   ```

2. **Check server logs** - See all clients and latencies
   ```bash
   # Server logs show all RTL measurements
   tail -f server/logs/latency-data-*.csv
   ```

3. **Mix modes** - Interactive + Automated
   ```bash
   # Terminal 1: Watch incoming messages
   node bin/run.js client --name Observer -I

   # Terminal 2: Spam messages
   node bin/run.js client --name Spammer -a -c 1000 -i 10
   ```

4. **Test different intervals** - Find performance limits
   ```bash
   # Slow: 1 message/second
   node bin/run.js client -a -c 60 -i 1000

   # Fast: 100 messages/second
   node bin/run.js client -a -c 1000 -i 10

   # Maximum: No delay
   node bin/run.js client -a -c 1000 -i 0
   ```

## Troubleshooting

### "Cannot connect to server"
```bash
# Make sure server is running
node bin/run.js start

# Check port
node bin/run.js client --url ws://localhost:3000
```

### "No RTL measurements"
- RTL pings sent every 5 seconds
- Wait at least 5 seconds after connecting
- Check server is responding to echo messages

### "Latency seems wrong"
- Ensure server and client using same timestamp format
- Check both built with latest code: `npm run build`
- Verify microsecond precision in timestamps

## Next Steps

1. Run two interactive clients and chat
2. Try automated mode with different intervals
3. Compare CLI vs web client latencies
4. Export CSV data for analysis
5. Test with multiple simultaneous clients
