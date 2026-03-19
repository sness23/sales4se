#!/bin/bash
# CLI-Only E2E Latency Test - Minimal LLM-Friendly Output
# Usage: ./scripts/test-cli-latency.sh

set -e

cd "$(dirname "$0")/../server"

# Start server
echo "START"
node bin/run.js start > /tmp/sales4-server.log 2>&1 &
SERVER_PID=$!
sleep 2

# Start receiver client in background
node bin/run.js client -I -n Receiver -u ws://localhost:10000 > /tmp/sales4-receiver.log 2>&1 &
RECEIVER_PID=$!
sleep 1

# Run sender client test
node bin/run.js client -a -m "E2E test" -c 100 -i 100 -n Sender -u ws://localhost:10000 > /tmp/sales4-sender.log 2>&1
sleep 2

# Kill receiver
kill $RECEIVER_PID 2>/dev/null || true

# Extract RTL-based E2E latencies from individual messages
LATENCIES=$(grep "RTL-E2E:" /tmp/sales4-receiver.log | sed 's/.*RTL-E2E: //' | sed 's/\].*//' | sed 's/[μms ]//g')

if [ -z "$LATENCIES" ]; then
  echo "avg_e2e=0"
  echo "min_e2e=0"
  echo "max_e2e=0"
  echo "samples=0"
else
  # Calculate stats from latencies
  SAMPLES=$(echo "$LATENCIES" | wc -l)
  MIN_E2E=$(echo "$LATENCIES" | sort -n | head -1)
  MAX_E2E=$(echo "$LATENCIES" | sort -n | tail -1)
  SUM=$(echo "$LATENCIES" | awk '{s+=$1} END {print s}')
  AVG_E2E=$(echo "$SUM / $SAMPLES" | bc)

  echo "avg_e2e=${AVG_E2E}μs"
  echo "min_e2e=${MIN_E2E}μs"
  echo "max_e2e=${MAX_E2E}μs"
  echo "samples=$SAMPLES"
fi

# Cleanup
kill $SERVER_PID 2>/dev/null || true
echo "DONE"
