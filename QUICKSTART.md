# Quick Start Guide - sales4ce

## Automated Testing (Recommended)

Run the automated test script to launch everything:

```bash
./scripts/test-latency.sh
```

This will:
1. Build and start the WebSocket server
2. Start the Vite dev server
3. Launch two Chrome instances
4. Display all connection info

Press `Ctrl+C` to stop everything.

## Manual Testing

### 1. Start the WebSocket Server

```bash
cd server
npm run build
node bin/run.js start
```

The server will start on `ws://localhost:3000` and create log files in `server/logs/`.

### 2. Start the Frontend

In a new terminal:

```bash
cd chat-app
npm run dev
```

The frontend will be available at `http://localhost:5173`.

### 3. Open Two Browser Instances

#### Browser 1:
```bash
google-chrome \
  --remote-debugging-port=9222 \
  --user-data-dir=/home/sness/chrome/9222 \
  --new-window \
  http://localhost:5173
```

#### Browser 2:
```bash
google-chrome \
  --remote-debugging-port=9223 \
  --user-data-dir=/home/sness/chrome/9223 \
  --new-window \
  http://localhost:5173
```

## What to Expect

### In the Browser UI:
- **Header**: Shows connection status and client ID (client-1, client-2)
- **Messages**: All messages with latency measurements
- **E2E Latency**: Time for message to travel from one client to another
- **RTL Latency**: Round-trip latency (client → server → client)
- **Statistics**: Real-time avg/min/max latencies

### In the Server Console:
```
[12:34:56.123456] [client-1] SEND: "Hello World" (msg-001)
[12:34:56.123690] [client-2] RECV from [client-1]: "Hello World" | E2E: 234μs (msg-001)
[12:34:57.234567] [client-1] RTL: 178μs (msg-002)
```

### CSV Log File:
Located in `server/logs/latency-data-TIMESTAMP.csv`:
```csv
timestamp,event_type,client_id,message_id,latency_us,message_content,metadata
2025-10-29T12:34:56.123456Z,send,client-1,msg-001,0,Hello World,{}
2025-10-29T12:34:56.123690Z,receive,client-2,msg-001,234,Hello World,{"sender":"client-1"}
```

## Testing Tips

1. **Send messages back and forth** between the two browsers
2. **Watch latencies** update in real-time in both UI and console
3. **Check CSV logs** in `server/logs/` for detailed data
4. **Observe statistics** - avg, min, max latencies
5. **RTL pings** happen automatically every 5 seconds

## Troubleshooting

### WebSocket connection fails
- Ensure server is running on port 3000
- Check firewall settings

### Browsers don't connect
- Ensure Vite is running on port 5173
- Try accessing `http://localhost:5173` in a regular browser first

### No latency data
- Check that both browsers are connected (see client IDs)
- Send a message from one browser to trigger E2E measurement

## Next Steps

See `docs/PLAN.md` for implementation details and `docs/FUTURE.md` for planned enhancements.
