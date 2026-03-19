#!/bin/bash
#
# Run automated latency test with Playwright
# This script assumes Chrome instances are already running on ports 9222 and 9223
#

set -e  # Exit on error

echo "╔═══════════════════════════════════════════════╗"
echo "║  sales4ce - Automated Latency Test           ║"
echo "╚═══════════════════════════════════════════════╝"
echo ""

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

# Change to project directory
cd "$PROJECT_DIR"

# Check if Chrome instances are running
echo "[1/5] Checking Chrome instances..."
if ! curl -s http://localhost:9222/json/version > /dev/null 2>&1; then
    echo "❌ Chrome not running on port 9222"
    echo ""
    echo "Please start Chrome with:"
    echo "  google-chrome --remote-debugging-port=9222 --user-data-dir=/home/sness/chrome/9222"
    echo ""
    exit 1
fi

if ! curl -s http://localhost:9223/json/version > /dev/null 2>&1; then
    echo "❌ Chrome not running on port 9223"
    echo ""
    echo "Please start Chrome with:"
    echo "  google-chrome --remote-debugging-port=9223 --user-data-dir=/home/sness/chrome/9223"
    echo ""
    exit 1
fi

echo "✓ Chrome instances detected on ports 9222 and 9223"
echo ""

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

# Step 2: Build and start WebSocket server
echo "[2/5] Building and starting WebSocket server..."
cd "$PROJECT_DIR/server"
npm run build > /dev/null 2>&1
node bin/run.js start > /dev/null 2>&1 &
SERVER_PID=$!
echo "✓ Server started (PID: $SERVER_PID)"
echo ""

# Wait for server to initialize
sleep 2

# Step 3: Start Vite dev server
echo "[3/5] Starting Vite dev server..."
cd "$PROJECT_DIR/chat-app"
npm run dev > /dev/null 2>&1 &
VITE_PID=$!
echo "✓ Vite started (PID: $VITE_PID)"
echo ""

# Wait for Vite to initialize
sleep 3

# Step 4: Check if servers are ready
echo "[4/5] Verifying servers are ready..."
if ! curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "⚠ WebSocket server may not be ready (this is normal for WebSocket)"
fi

if ! curl -s http://localhost:5173 > /dev/null 2>&1; then
    echo "❌ Vite server not responding"
    cleanup
    exit 1
fi

echo "✓ Servers ready"
echo ""

# Step 5: Run Playwright tests
echo "[5/5] Running Playwright latency tests..."
echo ""

cd "$PROJECT_DIR/chat-app"
npm run test:latency:headed

# Show results
echo ""
echo "╔═══════════════════════════════════════════════╗"
echo "║              Test Complete!                   ║"
echo "╚═══════════════════════════════════════════════╝"
echo ""
echo "Check the following for detailed data:"
echo "  • Server logs: $PROJECT_DIR/server/logs/"
echo "  • Browser tabs: Left open for inspection"
echo ""

# Keep servers running
echo "Servers are still running. Press Ctrl+C to stop."
echo ""

# Wait for user interrupt
wait $SERVER_PID
