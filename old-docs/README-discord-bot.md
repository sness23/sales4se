# Discord Bot Setup Guide

## Overview

This guide walks you through setting up bidirectional Discord integration for doi.bio. Once configured, messages will sync between your comms-app #general channel and your Discord #general channel.

**Features:**
- ✅ Messages from comms-app → Discord
- ✅ Messages from Discord → comms-app
- ✅ 7-layer loop prevention system
- ✅ Rate limiting and duplicate detection
- ✅ Emergency stop mechanism
- ✅ Full audit trail in database

**Warning:** This is a complex integration with multiple safety systems to prevent infinite message loops. Follow all steps carefully.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     Discord Bot Architecture                     │
└─────────────────────────────────────────────────────────────────┘

User sends message in comms-app #general
  │
  ├─→ [7-Layer Safety Checks]
  │     ├─ Layer 1: Emergency stop check
  │     ├─ Layer 2: Rate limiting (20/min)
  │     ├─ Layer 3: Database forward check
  │     ├─ Layer 4: Content hash check (10s window)
  │     ├─ Layer 5: In-memory cache (5s window)
  │     ├─ Layer 6: Content validation
  │     └─ Layer 7: Bot username filter
  │
  ├─→ [Send via Discord Webhook] (if all checks pass)
  │     └─→ Returns Discord message ID
  │
  └─→ [Record in Database]
        └─→ Tracks: source_message_id, discord_message_id, content_hash

Discord user sends message in #general
  │
  ├─→ [Bot Receives Message]
  │     └─→ Ignores messages from bots (including itself)
  │
  ├─→ [7-Layer Safety Checks]
  │     (same layers as above)
  │
  ├─→ [Create Message in comms-app] (if all checks pass)
  │     └─→ Tagged with "(via Discord)"
  │
  ├─→ [Record in Database]
  │     └─→ Tracks: discord_message_id, comms_message_id, content_hash
  │
  └─→ [Broadcast via WebSocket]
        └─→ Real-time update to all connected clients

Database: vault/_logs/discord-sync.db
  ├─ message_forwards (permanent record of all forwards)
  ├─ recent_messages (rolling window for fast deduplication)
  └─ emergency_stops (kill switch activations)
```

---

## Prerequisites

- Node.js 20+
- Discord account with admin access to your Discord server
- Access to Discord Developer Portal
- `.env` file in project root

---

## Step 1: Create Discord Application

### 1.1 Go to Discord Developer Portal

Visit: https://discord.com/developers/applications

### 1.2 Create New Application

1. Click **"New Application"**
2. Enter name: `doi.bio Bot` (or your preferred name)
3. Click **"Create"**

### 1.3 Note Your Application ID

- You'll see your **Application ID** on the "General Information" page
- Save this for later (optional, for reference)

---

## Step 2: Create Discord Bot

### 2.1 Navigate to Bot Section

1. In your application, click **"Bot"** in the left sidebar
2. Click **"Add Bot"**
3. Confirm by clicking **"Yes, do it!"**

### 2.2 Configure Bot Settings

**Bot Username:**
- Set to `doi.bio Bot` (or your preferred name)
- This name will appear when messages are forwarded to Discord

**Bot Icon (Optional):**
- Upload your logo/icon

### 2.3 Copy Bot Token

1. Under "TOKEN" section, click **"Reset Token"**
2. Confirm the reset
3. Click **"Copy"** to copy the bot token
4. **⚠️ IMPORTANT:** Save this token securely - you won't be able to see it again!

**Example token format:**
```
YOUR_BOT_TOKEN_HERE
```

### 2.4 Enable Privileged Gateway Intents

Scroll down to **"Privileged Gateway Intents"** and enable:

- ✅ **SERVER MEMBERS INTENT**
- ✅ **MESSAGE CONTENT INTENT**

Click **"Save Changes"**

**Why these intents?**
- `SERVER MEMBERS INTENT`: Required to see member information
- `MESSAGE CONTENT INTENT`: Required to read message content (critical for forwarding)

---

## Step 3: Get Discord Channel ID

### 3.1 Enable Developer Mode in Discord

1. Open Discord desktop app or web app
2. Click the **gear icon** (User Settings) in bottom left
3. Go to **"Advanced"** in the left sidebar
4. Enable **"Developer Mode"**
5. Close settings

### 3.2 Copy Channel ID

1. Go to your Discord server
2. Find the **#general** channel (or whichever channel you want to sync)
3. Right-click on the channel name
4. Click **"Copy Channel ID"**

**Example channel ID format:**
```
1234567890123456789
```

---

## Step 4: Invite Bot to Your Discord Server

### 4.1 Generate Bot Invite URL

1. Go back to Discord Developer Portal
2. Click **"OAuth2"** in the left sidebar
3. Click **"URL Generator"**

### 4.2 Select Scopes

Under **"SCOPES"**, select:
- ✅ `bot`

### 4.3 Select Bot Permissions

Under **"BOT PERMISSIONS"**, select:
- ✅ `Read Messages/View Channels`
- ✅ `Send Messages`
- ✅ `Read Message History`

**Numeric permission value:** `68608`

### 4.4 Copy and Visit Invite URL

1. Scroll down and copy the generated URL
2. Paste it in your browser
3. Select your Discord server from dropdown
4. Click **"Authorize"**
5. Complete the CAPTCHA if prompted

**Example invite URL:**
```
https://discord.com/api/oauth2/authorize?client_id=1234567890123456789&permissions=68608&scope=bot
```

### 4.5 Verify Bot is in Server

- Go to your Discord server
- Check the member list on the right
- You should see `doi.bio Bot` (or your bot name) with a "BOT" tag
- The bot will appear offline until you start the API server

---

## Step 5: Get Discord Webhook URL (for outgoing messages)

### 5.1 Create Webhook

1. Go to your Discord server
2. Right-click on **#general** channel
3. Select **"Edit Channel"**
4. Click **"Integrations"** in the left sidebar
5. Click **"Webhooks"**
6. Click **"New Webhook"**

### 5.2 Configure Webhook

- **Name:** `doi.bio` (or your preferred name)
- **Channel:** Make sure it's set to `#general`
- (Optional) Upload an avatar/icon

### 5.3 Copy Webhook URL

1. Click **"Copy Webhook URL"**

**Example webhook URL format:**
```
https://discord.com/api/webhooks/1234567890123456789/AbCdEfGhIjKlMnOpQrStUvWxYzAbCdEfGhIjKlMnOpQrStUvWxYzAbCdEf
```

2. Click **"Save Changes"**

---

## Step 6: Configure Environment Variables

### 6.1 Create or Edit `.env` File

In your project root (`/Users/sness/data/dev/doibio/`), create or edit `.env`:

```bash
# Discord Integration
# Webhook URL (for comms-app → Discord)
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/YOUR_WEBHOOK_ID/YOUR_WEBHOOK_TOKEN

# Bot Configuration (for Discord → comms-app)
DISCORD_BOT_TOKEN=YOUR_BOT_TOKEN_HERE
DISCORD_CHANNEL_ID=YOUR_CHANNEL_ID_HERE
```

### 6.2 Paste Your Values

Replace the placeholders:

```bash
# Example (DO NOT USE THESE VALUES - they're fake)
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/YOUR_WEBHOOK_ID/YOUR_WEBHOOK_TOKEN
DISCORD_BOT_TOKEN=YOUR_BOT_TOKEN_HERE
DISCORD_CHANNEL_ID=1234567890123456789
```

### 6.3 Verify `.env` is in `.gitignore`

**⚠️ CRITICAL SECURITY:** Ensure `.env` is listed in `.gitignore` so tokens aren't committed to git!

```bash
# Check .gitignore contains .env
grep ".env" .gitignore
```

If not present, add it:

```bash
echo ".env" >> .gitignore
```

---

## Step 7: Start the API Server

### 7.1 Install Dependencies (if not already done)

```bash
npm install
```

### 7.2 Start API Server

```bash
npm run api
```

or for development with auto-reload:

```bash
npm run api:dev
```

### 7.3 Verify Bot Connection

You should see logs like:

```
[Discord Sync DB] Initialized at vault/_logs/discord-sync.db
[Discord] Bot logged in as doi.bio Bot#1234
[Discord] Bot initialized successfully
```

### 7.4 Check Discord

- Go to your Discord server
- The bot should now appear **online** (green status)

---

## Step 8: Test Bidirectional Sync

### 8.1 Test comms-app → Discord

1. Open comms-app: `http://localhost:9003` (or your configured port)
2. Navigate to **#general** channel
3. Send a test message: `Hello from comms-app!`
4. Go to Discord #general channel
5. You should see the message forwarded via webhook

**Expected Discord message:**
```
[Your Username]
Hello from comms-app!
```

### 8.2 Test Discord → comms-app

1. In Discord #general channel, send a message: `Hello from Discord!`
2. Go back to comms-app #general channel
3. You should see the message appear in real-time

**Expected comms-app message:**
```
[DiscordUsername (via Discord)]
Hello from Discord!
```

### 8.3 Verify No Loops

**Critical test:** Make sure messages don't loop infinitely!

1. Send a message from comms-app
2. Verify it appears in Discord (✓)
3. Verify it does NOT echo back to comms-app (✓)
4. Send a message from Discord
5. Verify it appears in comms-app (✓)
6. Verify it does NOT echo back to Discord (✓)

If you see looping, check the console logs for safety layer blocks.

---

## Step 9: Monitor and Debug

### 9.1 Check Console Logs

The API server logs all Discord activity:

```bash
# Successful forward (comms-app → Discord)
[Discord] ✅ Forwarded to Discord: 1234567890123456789

# Successful forward (Discord → comms-app)
[Discord] Message from DiscordUser forwarded to comms-app

# Blocked by safety checks
[Discord] ⚠️ Message blocked: Message already forwarded (2 times) (Layer 3: Database Check)
```

### 9.2 Check Database

The sync database is located at: `vault/_logs/discord-sync.db`

**Query forwarded messages:**
```bash
sqlite3 vault/_logs/discord-sync.db "SELECT * FROM message_forwards ORDER BY forwarded_at DESC LIMIT 10;"
```

**Query statistics:**
```bash
sqlite3 vault/_logs/discord-sync.db "SELECT
  COUNT(*) as total_forwards,
  SUM(CASE WHEN duplicate_count >= 3 THEN 1 ELSE 0 END) as high_duplicates
FROM message_forwards;"
```

**Check emergency stops:**
```bash
sqlite3 vault/_logs/discord-sync.db "SELECT * FROM emergency_stops WHERE resolved_at IS NULL;"
```

### 9.3 View Sync Statistics

Statistics are logged every hour to the console:

```
[Discord] Sync stats: {
  totalForwards: 142,
  recentMessages: 8,
  highDuplicates: 0,
  emergencyStops: 0
}
```

---

## Safety Systems Explained

### Layer 1: Emergency Stop

**What it does:** Global kill switch that disables ALL message forwarding

**When it triggers:**
- Message forwarded 10+ times (infinite loop detected)
- Content hash seen 10+ times in 10 seconds
- High duplicate count exceeds 50 messages

**How to resolve:**
```bash
sqlite3 vault/_logs/discord-sync.db "UPDATE emergency_stops SET resolved_at = datetime('now') WHERE resolved_at IS NULL;"
```

Then restart API server.

### Layer 2: Rate Limiting

**What it does:** Limits messages to 20 per minute

**Why:** Prevents spam and Discord rate limit bans

**If triggered:**
- Automatic emergency stop
- Review logs for suspicious activity

### Layer 3: Database Forward Check

**What it does:** Checks if exact message was already forwarded

**How:** Queries `message_forwards` table by `source_platform` + `source_message_id`

**Duplicate tracking:** Increments `duplicate_count` each time duplicate detected

### Layer 4: Content Hash Check

**What it does:** Detects similar content in 10-second window

**How:** Creates hash of message content, tracks in `recent_messages` table

**Thresholds:**
- 3+ occurrences: Warning logged
- 10+ occurrences: Emergency stop triggered

### Layer 5: In-Memory Cache

**What it does:** Fast duplicate check using in-memory Map

**Window:** 5 seconds

**Why:** Catches rapid duplicates before database check

### Layer 6: Content Validation

**What it does:** Rejects empty or very short messages

**Minimum length:** 1 character (after trimming)

### Layer 7: Bot Username Filter

**What it does:** Blocks messages from users with "bot" or "webhook" in username

**Why:** Additional safety against bot-to-bot loops

**Note:** Discord.js already filters bot messages, this is a backup layer

---

## Troubleshooting

### Bot Shows Offline

**Possible causes:**
1. `DISCORD_BOT_TOKEN` is incorrect or missing
2. API server not running
3. Bot token was regenerated (need to update `.env`)

**Solution:**
- Check console logs for "Bot logged in as..." message
- Verify token in `.env` matches Developer Portal
- Restart API server after changing `.env`

### Messages Not Forwarding (comms-app → Discord)

**Possible causes:**
1. `DISCORD_WEBHOOK_URL` is incorrect or missing
2. Webhook was deleted in Discord
3. Safety checks blocking message

**Solution:**
- Check console for `[Discord] Error sending message:` errors
- Verify webhook exists in Discord channel settings
- Check if emergency stop is active

### Messages Not Forwarding (Discord → comms-app)

**Possible causes:**
1. `DISCORD_CHANNEL_ID` doesn't match
2. Bot lacks Read Messages permission
3. Message Content Intent not enabled
4. Safety checks blocking message

**Solution:**
- Verify channel ID is correct (right-click channel → Copy ID)
- Check bot permissions in Discord server settings
- Ensure Message Content Intent enabled in Developer Portal
- Check console logs for block reasons

### Infinite Loop Detected

**Symptoms:**
- Same message appearing multiple times
- Console shows `[EMERGENCY STOP]` message
- Database shows emergency stop entry

**Solution:**
1. Check which safety layer caught it (should be automatic)
2. Review `message_forwards` table for duplicate patterns
3. Check if bot is accidentally talking to itself
4. Verify bot messages are being ignored (Layer 7)

**Manual recovery:**
```bash
# Clear emergency stops
sqlite3 vault/_logs/discord-sync.db "UPDATE emergency_stops SET resolved_at = datetime('now') WHERE resolved_at IS NULL;"

# Check for problematic forwards
sqlite3 vault/_logs/discord-sync.db "SELECT * FROM message_forwards WHERE duplicate_count >= 5 ORDER BY forwarded_at DESC;"

# Restart API server
npm run api
```

### Rate Limit Exceeded

**Symptoms:**
- Console shows `[Discord] ⛔ Rate limit hit: 20 messages in last minute`
- Emergency stop triggered

**Solution:**
1. Identify source of spam (check `message_forwards` table)
2. Resolve emergency stop (see above)
3. Restart API server
4. If legitimate traffic, consider increasing rate limit in `src/services/discord.ts`

### Bot Missing Message Content

**Symptom:**
- Bot receives messages but `message.content` is empty

**Cause:**
- Message Content Intent not enabled

**Solution:**
1. Go to Discord Developer Portal
2. Click your application → Bot
3. Enable "MESSAGE CONTENT INTENT"
4. Click Save Changes
5. Restart API server

---

## Advanced Configuration

### Adjusting Rate Limits

Edit `src/services/discord.ts`:

```typescript
private readonly MAX_MESSAGES_PER_MINUTE = 20;  // Change this value
```

**Recommended values:**
- Development: 20 (default)
- Production (low traffic): 30
- Production (high traffic): 50
- Maximum safe: 100 (stay well below Discord's limits)

### Adjusting Duplicate Detection Windows

Edit `src/db/discord-sync.ts`:

```typescript
// Content hash check window (default: 10 seconds)
export function wasContentSeenRecently(
  contentHash: string,
  withinSeconds: number = 10  // Change this value
): MessageStats | null {
  // ...
}

// Cleanup old messages (default: 60 minutes)
export function cleanupRecentMessages(olderThanMinutes: number = 60) {
  // Change this value
  // ...
}
```

### Changing Channel Names

Currently hardcoded to `#general`. To sync different channels:

**Option 1: Change to another single channel**

Edit `src/api.ts`:

```typescript
// Line 66: Incoming handler
const channel = channelsDb.prepare('SELECT * FROM channels WHERE name = ?').get('your-channel-name') as any;

// Line 2204: Outgoing handler
if (channel.name === 'your-channel-name' && discordService.isEnabled()) {
```

**Option 2: Sync multiple channels**

Create a configuration mapping:

```typescript
const DISCORD_CHANNEL_MAPPING = {
  'general': process.env.DISCORD_CHANNEL_ID_GENERAL,
  'announcements': process.env.DISCORD_CHANNEL_ID_ANNOUNCEMENTS,
  // etc.
};
```

Then modify handlers to look up channel ID dynamically.

### Disabling Bidirectional Sync

**Disable Discord → comms-app only:**

Remove `DISCORD_BOT_TOKEN` and `DISCORD_CHANNEL_ID` from `.env`

**Disable comms-app → Discord only:**

Remove `DISCORD_WEBHOOK_URL` from `.env`

**Disable both:**

Remove all three environment variables

---

## Security Best Practices

### 1. Protect Your Tokens

- ✅ Never commit `.env` to git
- ✅ Use environment variables in production
- ✅ Rotate tokens if compromised
- ✅ Use different tokens for dev/staging/prod

### 2. Bot Permissions

- ✅ Grant minimum required permissions
- ✅ Don't grant Administrator permission
- ✅ Review permissions periodically

### 3. Monitor Activity

- ✅ Check sync stats regularly
- ✅ Set up alerts for emergency stops
- ✅ Review `message_forwards` table weekly
- ✅ Archive old sync database periodically

### 4. Database Maintenance

```bash
# Archive old forwards (older than 30 days)
sqlite3 vault/_logs/discord-sync.db "DELETE FROM message_forwards WHERE forwarded_at < datetime('now', '-30 days');"

# Vacuum database to reclaim space
sqlite3 vault/_logs/discord-sync.db "VACUUM;"

# Check database size
du -h vault/_logs/discord-sync.db
```

---

## Production Deployment

### Environment Variables

Set these in your production environment:

```bash
export DISCORD_WEBHOOK_URL="https://discord.com/api/webhooks/..."
export DISCORD_BOT_TOKEN="MTIzNDU2..."
export DISCORD_CHANNEL_ID="1234567890123456789"
```

### Process Management

Use PM2 or similar to keep API running:

```bash
pm2 start npm --name "doibio-api" -- run api
pm2 save
pm2 startup
```

### Monitoring

Set up monitoring for:
- API server uptime
- Discord bot connection status
- Emergency stop triggers
- Rate limit warnings
- Database size growth

### Backup

Backup the sync database regularly:

```bash
# Automated backup script
#!/bin/bash
DATE=$(date +%Y-%m-%d)
cp vault/_logs/discord-sync.db vault/_logs/discord-sync.db.$DATE
find vault/_logs/ -name "discord-sync.db.*" -mtime +30 -delete
```

---

## API Reference

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DISCORD_WEBHOOK_URL` | For outgoing | Webhook URL for sending messages to Discord |
| `DISCORD_BOT_TOKEN` | For incoming | Bot token from Developer Portal |
| `DISCORD_CHANNEL_ID` | For incoming | Discord channel ID (numeric) |

### Database Schema

**message_forwards table:**
```sql
CREATE TABLE message_forwards (
  id TEXT PRIMARY KEY,
  source_platform TEXT NOT NULL,           -- 'discord' or 'comms'
  source_message_id TEXT NOT NULL,         -- Original message ID
  source_content_hash TEXT NOT NULL,       -- Hash of content
  destination_platform TEXT NOT NULL,      -- 'discord' or 'comms'
  destination_message_id TEXT,             -- Forwarded message ID
  author TEXT NOT NULL,                    -- Username
  forwarded_at TEXT NOT NULL,              -- ISO timestamp
  duplicate_count INTEGER DEFAULT 0,       -- Times duplicate detected
  UNIQUE(source_platform, source_message_id)
);
```

**recent_messages table:**
```sql
CREATE TABLE recent_messages (
  content_hash TEXT PRIMARY KEY,
  platform TEXT NOT NULL,
  message_id TEXT NOT NULL,
  author TEXT NOT NULL,
  seen_count INTEGER DEFAULT 1,
  first_seen_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL
);
```

**emergency_stops table:**
```sql
CREATE TABLE emergency_stops (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reason TEXT NOT NULL,
  triggered_at TEXT NOT NULL,
  resolved_at TEXT                        -- NULL if active
);
```

---

## FAQ

### Q: Can I sync multiple channels?

**A:** Currently, the system is hardcoded to sync `#general`. You can modify the code to support multiple channels (see Advanced Configuration above).

### Q: What happens if Discord is down?

**A:** Webhook calls will fail and be logged. Messages won't be lost from comms-app. When Discord comes back online, new messages will resume forwarding (but past messages won't be retroactively sent).

### Q: Can I sync to multiple Discord servers?

**A:** Not currently. You'd need to create multiple webhook URLs and bot instances, and modify the code to route messages to the correct server.

### Q: How much does this cost?

**A:** Discord API is free. No costs beyond your server hosting.

### Q: Can users edit/delete messages across platforms?

**A:** No, the system only forwards new messages. Edits and deletes aren't synced.

### Q: What about attachments/images?

**A:** Not currently supported. Only text content is forwarded. This could be added as a future enhancement.

### Q: Can I sync reactions/emojis?

**A:** No, only message text is synced. Discord's reaction system is separate from message content.

### Q: What's the message latency?

**A:** Typically < 500ms for Discord → comms-app, < 1s for comms-app → Discord (depends on webhook response time).

### Q: Can I see who's typing?

**A:** No, typing indicators aren't synced.

---

## Maintenance Checklist

### Daily
- [ ] Check API server is running
- [ ] Verify bot shows online in Discord

### Weekly
- [ ] Review console logs for errors
- [ ] Check sync stats (totalForwards, highDuplicates)
- [ ] Verify no active emergency stops

### Monthly
- [ ] Archive old database records (30+ days)
- [ ] Vacuum database
- [ ] Review duplicate patterns
- [ ] Check database size growth

### Quarterly
- [ ] Review bot permissions
- [ ] Test disaster recovery (stop/start API)
- [ ] Update dependencies (`npm audit`)
- [ ] Review and update this documentation

---

## Support and Resources

**Discord Developer Documentation:**
- Developer Portal: https://discord.com/developers/docs
- Bot Guide: https://discord.com/developers/docs/topics/oauth2#bots
- Gateway Intents: https://discord.com/developers/docs/topics/gateway#gateway-intents

**Project Documentation:**
- Research Document: `docs/RESEARCH-messages-from-discord.md`
- Discord Service: `src/services/discord.ts`
- Database Module: `src/db/discord-sync.ts`
- API Integration: `src/api.ts` (lines 62-118, 2203-2213)

**Getting Help:**
- Check console logs first
- Review this documentation
- Check the research document for architectural decisions
- Open an issue on GitHub (if applicable)

---

## Changelog

### v1.0.0 (2025-01-XX)
- Initial bidirectional Discord integration
- 7-layer loop prevention system
- Database tracking and audit trail
- Emergency stop mechanism
- Rate limiting (20 messages/minute)
- Content hash deduplication
- Comprehensive documentation

---

## License

Same as the main project.

---

**Last Updated:** 2025-01-XX
**Author:** Claude (Anthropic)
**Maintained By:** doi.bio team
