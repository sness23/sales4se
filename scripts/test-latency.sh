#!/bin/bash
#
# Automated latency testing script
# Starts server and two browser instances for testing
#

set -e  # Exit on error

echo "╔═══════════════════════════════════════════════╗"
echo "║  sales4ce - Automated Latency Test Setup     ║"
echo "╚═══════════════════════════════════════════════╝"
echo ""

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

# Change to project directory
cd "$PROJECT_DIR"

# Cleanup function
cleanup() {
    echo ""
    echo "Cleaning up..."

    # Kill server if running
    if [ ! -z "$SERVER_PID" ]; then
        echo "Stopping WebSocket server (PID: $SERVER_PID)..."
        kill $SERVER_PID 2>/dev/null || true
    fi

    # Kill Vite if running
    if [ ! -z "$VITE_PID" ]; then
        echo "Stopping Vite dev server (PID: $VITE_PID)..."
        kill $VITE_PID 2>/dev/null || true
    fi

    echo "Cleanup complete"
    exit 0
}

# Set up trap for cleanup
trap cleanup SIGINT SIGTERM

# Step 1: Build and start WebSocket server
echo "[1/4] Building and starting WebSocket server..."
cd "$PROJECT_DIR/server"
npm run build > /dev/null 2>&1
node bin/run.js start &
SERVER_PID=$!
echo "✓ Server started (PID: $SERVER_PID)"

# Wait for server to initialize
sleep 2

# Step 2: Start Vite dev server
echo "[2/4] Starting Vite dev server..."
cd "$PROJECT_DIR/chat-app"
npm run dev > /dev/null 2>&1 &
VITE_PID=$!
echo "✓ Vite started (PID: $VITE_PID)"

# Wait for Vite to initialize
sleep 3

# Step 3: Launch browser instances
echo "[3/4] Launching browser instances..."

# Launch Browser 1
echo "  → Browser 1 (port 9222)..."
google-chrome \
    --remote-debugging-port=9222 \
    --user-data-dir=/home/sness/chrome/9222 \
    --new-window \
    http://localhost:5173 \
    > /dev/null 2>&1 &

sleep 1

# Launch Browser 2
echo "  → Browser 2 (port 9223)..."
google-chrome \
    --remote-debugging-port=9223 \
    --user-data-dir=/home/sness/chrome/9223 \
    --new-window \
    http://localhost:5173 \
    > /dev/null 2>&1 &

sleep 2

echo "✓ Browsers launched"

# Step 4: Show info
echo "[4/4] Test environment ready!"
echo ""
echo "╔═══════════════════════════════════════════════╗"
echo "║              System Information               ║"
echo "╚═══════════════════════════════════════════════╝"
echo ""
echo "WebSocket Server:"
echo "  • URL: ws://localhost:3000"
echo "  • PID: $SERVER_PID"
echo "  • Logs: $PROJECT_DIR/server/logs/"
echo ""
echo "Vite Dev Server:"
echo "  • URL: http://localhost:5173"
echo "  • PID: $VITE_PID"
echo ""
echo "Browsers:"
echo "  • Browser 1: Remote debugging port 9222"
echo "  • Browser 2: Remote debugging port 9223"
echo ""
echo "CSV Log File:"
echo "  • Check: $PROJECT_DIR/server/logs/"
echo ""
echo "╔═══════════════════════════════════════════════╗"
echo "║            Testing Instructions               ║"
echo "╚═══════════════════════════════════════════════╝"
echo ""
echo "1. Send messages from Browser 1"
echo "2. See them appear in Browser 2 with E2E latency"
echo "3. Send messages from Browser 2"
echo "4. See them appear in Browser 1 with E2E latency"
echo "5. Watch latency statistics update in real-time"
echo "6. Check server console for latency logs"
echo ""
echo "Press Ctrl+C to stop all servers and exit"
echo ""

# Keep script running
wait $SERVER_PID
