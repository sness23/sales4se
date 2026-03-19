# sales4ce

A real-time communication framework and latency testing platform.

## Overview

This project is building **two things**:

1. **A Platform**: A communication system for sending and receiving messages
2. **A Framework**: A latency testing framework for scientific measurement

The goal is to design the **fastest real-time messaging system** by testing various backends and measuring end-to-end latency with microsecond precision.

## Current Status: MVP Complete ✅

The MVP is fully functional with:
- WebSocket-based real-time chat
- Two types of latency measurement (E2E and RTL)
- Microsecond-precision timing
- CSV logging for analysis
- Automated testing setup
- Two-browser testing environment

## Quick Start

### Automated (Recommended)
```bash
./scripts/test-latency.sh
```

### Manual
```bash
# Terminal 1: Start server
cd server && npm run build && node bin/run.js start

# Terminal 2: Start frontend
cd chat-app && npm run dev

# Open two browsers (see QUICKSTART.md)
```

See **[QUICKSTART.md](QUICKSTART.md)** for detailed instructions.

## Architecture

This is a **monorepo** with two components:

### Server (`server/`)
- **Technology**: Node.js + TypeScript + oclif + WebSocket
- **Purpose**: Chat server with latency tracking and CSV logging
- **Port**: 3000 (WebSocket)

### Chat App (`chat-app/`)
- **Technology**: React 19 + TypeScript + Vite
- **Purpose**: Real-time chat interface with latency visualization
- **Port**: 5173 (Vite dev server)

## Features

### Latency Measurements
1. **End-to-End (E2E)**: Client A → Server → Client B
2. **Round-Trip (RTL)**: Client → Server → Client

Both measured in **microseconds** and displayed in:
- Browser UI (real-time)
- Server console (real-time)
- CSV log files (for analysis)

### Data Logging
All events logged to CSV with:
- Microsecond-precision timestamps
- Event types (send, receive, rtl, e2e)
- Client IDs, message IDs, latency values
- Extensible metadata field

Perfect for building analysis tools, graphs, and statistical reports.

## Testing Setup

Two Chrome browsers on different remote debugging ports:
```bash
# Browser 1
google-chrome --remote-debugging-port=9222 \
  --user-data-dir=/home/sness/chrome/9222 \
  http://localhost:5173

# Browser 2
google-chrome --remote-debugging-port=9223 \
  --user-data-dir=/home/sness/chrome/9223 \
  http://localhost:5173
```

## Documentation

- **[QUICKSTART.md](QUICKSTART.md)** - Get started quickly
- **[TESTING.md](TESTING.md)** - Automated testing with Playwright
- **[CLAUDE.md](CLAUDE.md)** - Claude Code guidance
- **[docs/PLAN.md](docs/PLAN.md)** - Implementation plan (completed)
- **[docs/FUTURE.md](docs/FUTURE.md)** - Future enhancements
- **[MVP_COMPLETE.md](MVP_COMPLETE.md)** - MVP completion summary

## What's Next

This is a **science experiment** to build the fastest real-time system. Next steps:

1. **Swap in microsecond broker** (from other project)
2. **Test different backends** (Redis, Kafka, QUIC, etc.)
3. **Compare performance** with detailed metrics
4. **Build analysis tools** for CSV data
5. **Add network latency simulation**

See [docs/FUTURE.md](docs/FUTURE.md) for the full roadmap.

## Technology Stack

- **Backend**: Node.js, TypeScript, oclif, WebSocket (`ws`)
- **Frontend**: React 19, TypeScript, Vite
- **Testing**: Mocha, Chai
- **Data**: CSV logging with microsecond precision

## Project Structure

```
sales4/
├── server/          # WebSocket server
├── chat-app/        # React frontend
├── scripts/         # Automation scripts
└── docs/           # Documentation
```

## License

GPLv3
