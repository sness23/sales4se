# Automated Tests

## CLI E2E Latency Test

**Script:** `test-cli-latency.sh`

**Purpose:** Automated end-to-end latency test using CLI clients only.

**Usage:**
```bash
./scripts/test-cli-latency.sh
```

**Output:** Minimal, LLM-friendly format
```
START
avg_e2e=632μs
min_e2e=1.02μs
max_e2e=905μs
samples=99
DONE
```

**What it tests:**
- Starts WebSocket server on port 10000
- Launches receiver client (listens for messages)
- Launches sender client (sends 100 messages at 100ms intervals)
- Measures E2E latency on receiver side
- Outputs statistics in simple key=value format

**Test details:**
- 100 messages sent
- 100ms interval between messages
- ~99 messages typically received (first may miss due to timing)
- Auto-cleanup of all processes
