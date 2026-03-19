# Pocketz Worker Quick Start Guide

Complete guide to set up and run the Pocketz Worker for automated URL archiving.

## Overview

When URLs are shared in chat, they are automatically:
1. Detected and rendered as clickable links
2. Logged to `vault/_logs/links/YYYY-MM-DD.md`
3. Added to `download_queue` database table
4. Pushed to local Pocketz worker via WebSocket
5. Downloaded and archived by Pocketz extension

## Prerequisites

✅ **Local Machine:**
- Node.js 20+
- Pocketz chrome extension installed in Chrome
- Pocketz server running (systemd service on port 6767)
- Chrome/Chromium browser

✅ **EC2 Server:**
- API server running on port 9500
- `POCKETZ_WORKER_TOKEN` environment variable set

## Step 1: Generate Authentication Token

On your local machine, generate a secure token:

```bash
openssl rand -hex 32
```

Save this token - you'll need it for both server and worker.

## Step 2: Configure EC2 Server

Add the token to your server's environment:

```bash
# On EC2 server, add to .env or set as environment variable
export POCKETZ_WORKER_TOKEN=your-generated-token-here
```

Restart the API server to pick up the new token:

```bash
npm run api
```

You should see in the logs:
```
✓ Database initialized: /path/to/vault/_logs/channels.db
  ✓ Applied migration: 001-initial.sql
  ✓ Applied migration: 002-download-queue.sql
🚀 API Server running on http://0.0.0.0:9500
```

## Step 3: Start Chrome with Remote Debugging

On your local machine, start Chrome with remote debugging enabled:

```bash
# Linux
google-chrome --remote-debugging-port=9222 --user-data-dir=/home/sness/chrome/9222

# macOS
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --remote-debugging-port=9222 --user-data-dir=/Users/sness/chrome/9222
```

**Important:**
- Use a **separate user-data-dir** to avoid conflicts with your regular Chrome profile
- Make sure **Pocketz extension is installed** in this Chrome instance
- Keep this Chrome window **open** while the worker is running

**Verify Chrome is ready:**
```bash
# Should return JSON with Chrome version info
curl http://localhost:9222/json/version
```

## Step 4: Install Pocketz Worker

On your local machine:

```bash
cd pocketz-worker

# Install dependencies
npm install

# Copy environment template
cp .env.example .env
```

## Step 5: Configure Pocketz Worker

Edit `pocketz-worker/.env`:

```bash
# Replace with your EC2 server IP
EC2_WEBSOCKET_URL=ws://your-ec2-ip:9500

# Use the same token from Step 1
POCKETZ_WORKER_TOKEN=your-generated-token-here

# Chrome CDP URL (default should work)
CHROME_CDP_URL=http://localhost:9222

# Local Pocketz server (default is fine)
POCKETZ_SERVER_URL=http://localhost:6767

# Timeout settings (defaults are fine for most cases)
RECONNECT_DELAY=5000
DOWNLOAD_TIMEOUT=15000
```

## Step 6: Verify Pocketz Server is Running

Make sure the Pocketz server is running locally:

```bash
# Check service status
sudo systemctl status pocketz

# If not running, start it
sudo systemctl start pocketz

# View logs
sudo journalctl -u pocketz -f
```

You should see:
```
[Server] Starting on port 6767
[Server] Downloads dir: /Users/sness/down
[Server] Vault dir: /Users/sness/data/vaults/pocketz
```

## Step 7: Start the Worker

In `pocketz-worker/` directory:

```bash
# Development mode (recommended for first run)
npm run dev
```

You should see:

```
╔═══════════════════════════════════════════════════════════╗
║           Pocketz Worker - Local Download Agent          ║
╚═══════════════════════════════════════════════════════════╝

Configuration loaded:
  EC2 WebSocket URL: ws://192.168.1.100:9500
  Chrome CDP URL: http://localhost:9222
  Pocketz Extension Path: /Users/sness/data/dev/doibio/pocketz/chrome-extension
  Pocketz Server URL: http://localhost:6767
  Reconnect Delay: 5000 ms
  Download Timeout: 15000 ms

[Browser] Connecting to Chrome via CDP...
[Browser] CDP URL: http://localhost:9222
[Browser] ✅ Connected to Chrome successfully
[Browser] ✅ Using existing browser context
[Browser] ✅ Using existing page
[Browser] ✅ Browser ready

[WebSocket] Connecting to: ws://192.168.1.100:9500
[WebSocket] ✅ Connected to EC2 server

✅ Worker initialized and ready
💡 Waiting for download jobs from EC2 server...
```

The worker is now connected to your Chrome browser and ready to process download jobs.

## Step 8: Test the System

1. Open comms-app in your regular browser
2. Navigate to any channel (e.g., #general)
3. Send a message with a URL: `Check out https://example.com`

### Expected Behavior:

**In Chat UI:**
- URL appears as clickable purple link

**In Worker Console:**
```
[Worker] 📥 Received job dlq_01hmexz5kz2q9w3n0y7g8r6ktb
[Worker] URL: https://example.com
[Browser] Processing job dlq_01hmexz5kz2q9w3n0y7g8r6ktb: https://example.com
[Browser] Navigating to: https://example.com
[Browser] ✅ Page loaded
[Browser] Triggering Pocketz capture (Shift+Alt+O)...
[Browser] ✅ Pocketz triggered
[Browser] Waiting 15000ms for download to complete...
[Browser] ✅ Job dlq_01hmexz5kz2q9w3n0y7g8r6ktb completed successfully
[Worker] ✅ Job dlq_01hmexz5kz2q9w3n0y7g8r6ktb completed successfully
```

**In Server Console:**
```
[Links] Logged 1 link(s) from #general
[Pocketz] Added URL to queue: dlq_01hmexz5kz2q9w3n0y7g8r6ktb - https://example.com
[Pocketz] ✅ Pushed job dlq_01hmexz5kz2q9w3n0y7g8r6ktb to worker
[Pocketz] Job dlq_01hmexz5kz2q9w3n0y7g8r6ktb started
[Pocketz] ✅ Job dlq_01hmexz5kz2q9w3n0y7g8r6ktb completed successfully
```

**Files Created:**
- `vault/_logs/links/2025-10-28.md` - Markdown log of shared link
- `vault/_logs/channels.db` - Database entry in `download_queue` table
- `/Users/sness/data/vaults/pocketz/2025-10-28_HHMMSS_example_com/` - Archived page

## Troubleshooting

### Worker can't connect to server

**Error:** `Connection closed (code: 1008, reason: Unauthorized)`

**Solution:** Check that `POCKETZ_WORKER_TOKEN` matches on both server and worker.

```bash
# On server
echo $POCKETZ_WORKER_TOKEN

# On worker
cat pocketz-worker/.env | grep POCKETZ_WORKER_TOKEN
```

### Worker can't connect to Chrome

**Error:** `Failed to connect to browser`

**Check:**
1. Is Chrome running with remote debugging?
   ```bash
   # Check if port 9222 is listening
   lsof -i :9222
   # Or on Linux
   netstat -tuln | grep 9222
   ```

2. Verify Chrome CDP is accessible:
   ```bash
   # Should return JSON with version info
   curl http://localhost:9222/json/version
   ```

3. Start Chrome if not running:
   ```bash
   google-chrome --remote-debugging-port=9222 --user-data-dir=/home/sness/chrome/9222
   ```

4. Check CHROME_CDP_URL in worker `.env`:
   ```bash
   cat pocketz-worker/.env | grep CHROME_CDP_URL
   ```

### Pocketz extension not triggering

**Check:**
1. Is extension loaded in your Chrome instance?
   - Look for Pocketz icon in the Chrome toolbar
   - Open `chrome://extensions/` and verify Pocketz is enabled
2. Does the extension have the correct keyboard shortcut?
   - Open `chrome://extensions/shortcuts`
   - Verify "Send current URL to server" is set to `Shift+Alt+O`
3. Is the extension installed in the correct Chrome profile?
   - Make sure you installed Pocketz in the Chrome instance started with `--user-data-dir=/home/sness/chrome/9222`

### Jobs stay in "pending" status

**Causes:**
1. Worker not connected - Check worker console for "Connected to EC2 server"
2. Pocketz server not running - Check `systemctl status pocketz`
3. Timeout too short - Increase `DOWNLOAD_TIMEOUT` in worker `.env`

### Database migration not applied

**Solution:** Delete the channels.db and restart server:

```bash
rm vault/_logs/channels.db
npm run api
```

The database will be recreated with all migrations applied.

## Running in Production

### Start Worker as Background Service

**Using PM2:**

```bash
cd pocketz-worker

# Build TypeScript
npm run build

# Start with PM2
pm2 start npm --name pocketz-worker -- start

# View logs
pm2 logs pocketz-worker

# Auto-start on boot
pm2 startup
pm2 save
```

### Monitor Worker

```bash
# PM2 status
pm2 status

# Live logs
pm2 logs pocketz-worker --lines 100

# Restart worker
pm2 restart pocketz-worker
```

## Database Queries

Check download queue status:

```bash
sqlite3 vault/_logs/channels.db

# View all queued downloads
SELECT id, url, status, created_at FROM download_queue ORDER BY created_at DESC LIMIT 10;

# Count by status
SELECT status, COUNT(*) FROM download_queue GROUP BY status;

# View failed downloads
SELECT id, url, error_message FROM download_queue WHERE status = 'failed';

# Clear old completed jobs (older than 7 days)
DELETE FROM download_queue WHERE status = 'completed' AND completed_at < datetime('now', '-7 days');
```

## File Locations

| Item | Location |
|------|----------|
| Worker code | `/Users/sness/data/dev/doibio/pocketz-worker/` |
| Worker config | `/Users/sness/data/dev/doibio/pocketz-worker/.env` |
| Pocketz extension | `/Users/sness/data/dev/doibio/pocketz/chrome-extension/` |
| Pocketz server config | `/etc/pocketz/pocketz.env` |
| Archived pages | `/Users/sness/data/vaults/pocketz/` |
| Link logs | `/Users/sness/data/dev/doibio/vault/_logs/links/` |
| Download queue DB | `/Users/sness/data/dev/doibio/vault/_logs/channels.db` |

## Architecture Diagram

```
User sends URL in chat
         ↓
[comms-app] → [EC2 API Server]
                  ├─→ Logs to vault/_logs/links/
                  ├─→ Inserts into download_queue table
                  └─→ Pushes job via WebSocket
                         ↓
              [Local Pocketz Worker]
                  ├─→ Receives job
                  ├─→ Opens Chrome with Playwright
                  ├─→ Navigates to URL
                  ├─→ Presses Shift+Alt+O
                  └─→ Reports completion
                         ↓
              [Pocketz Extension]
                  ├─→ Captures page + assets
                  ├─→ Downloads to ~/down/
                  └─→ Sends to Pocketz Server
                         ↓
              [Pocketz Server (localhost:6767)]
                  ├─→ Moves files to vault
                  ├─→ Extracts PDFs
                  └─→ Creates markdown index
                         ↓
              [~/data/vaults/pocketz/]
                  └─→ Archived page with all assets
```

## Next Steps

- Add retry logic for failed downloads
- Implement rate limiting
- Add UI panel to view download queue status
- Support for bulk downloads
- Integration with other chat apps

## Related Documentation

- Worker README: `pocketz-worker/README.md`
- Architecture: `docs/RESEARCH-url-links.md`
- Pocketz docs: `pocketz/CLAUDE.md`
- Main project docs: `CLAUDE.md`
