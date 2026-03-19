# URL Link Detection and Processing in Comms-App

## Current State

Currently, when users paste URLs in chat messages, they appear as plain text without any special formatting or functionality.

## Goal

1. **Detect HTTP/HTTPS URLs** in chat messages
2. **Convert to clickable links** - Render as `<a href>` tags
3. **Track links** - Add to a list of shared links
4. **Download content** - Use curl to download the page
5. **Archive with Pocketz** - Save the full website for offline viewing

## Implementation Plan

### Phase 1: URL Detection and Rendering

**Location:** `comms-app/src/App.tsx` - Message rendering section

**Current message rendering:**
```tsx
<div className="message-text">
  {msg.text}
</div>
```

**Proposed change:**
```tsx
<div className="message-text">
  {renderMessageWithLinks(msg.text)}
</div>
```

**URL Detection Function:**
```typescript
function renderMessageWithLinks(text: string): React.ReactNode {
  // Regex to detect URLs
  const urlRegex = /(https?:\/\/[^\s]+)/g;

  const parts = text.split(urlRegex);

  return parts.map((part, index) => {
    if (part.match(urlRegex)) {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="message-link"
          onClick={(e) => {
            e.stopPropagation();
            handleLinkClick(part);
          }}
        >
          {part}
        </a>
      );
    }
    return part;
  });
}
```

**CSS for links:**
```css
.message-link {
  color: #a855f7;
  text-decoration: underline;
  cursor: pointer;
  word-break: break-all;
}

.message-link:hover {
  color: #c084fc;
}
```

### Phase 2: Link Tracking

**State Management:**
```typescript
interface SharedLink {
  url: string;
  messageId: string;
  channelId: string;
  sharedBy: string;
  sharedAt: string;
  title?: string; // Fetched from page
  status?: 'pending' | 'downloaded' | 'archived' | 'failed';
}

const [sharedLinks, setSharedLinks] = useState<SharedLink[]>([]);
```

**Database Schema** (add to `vault/_logs/channels.db`):
```sql
CREATE TABLE IF NOT EXISTS shared_links (
  id TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  message_id TEXT NOT NULL,
  channel_id TEXT NOT NULL,
  shared_by TEXT NOT NULL,
  shared_at TEXT NOT NULL,
  title TEXT,
  status TEXT DEFAULT 'pending',
  downloaded_at TEXT,
  archived_at TEXT,
  FOREIGN KEY (message_id) REFERENCES messages(id),
  FOREIGN KEY (channel_id) REFERENCES channels(id)
);
```

**Link Detection on Message Save:**
```typescript
async function extractLinksFromMessage(messageId: string, text: string, channelId: string, author: string) {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const urls = text.match(urlRegex) || [];

  for (const url of urls) {
    const linkId = `link_${ulid()}`;

    // Save to database
    await db.prepare(`
      INSERT INTO shared_links (id, url, message_id, channel_id, shared_by, shared_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(linkId, url, messageId, channelId, author, new Date().toISOString());

    // Queue for processing
    queueLinkProcessing(linkId, url);
  }
}
```

### Phase 3: Content Download

**Server-Side Endpoint** (add to `src/api.ts`):
```typescript
// Download webpage content
app.post('/api/links/:linkId/download', async (req, res) => {
  const { linkId } = req.params;

  try {
    // Get link from database
    const link = db.prepare('SELECT * FROM shared_links WHERE id = ?').get(linkId);

    if (!link) {
      return res.status(404).json({ error: 'Link not found' });
    }

    // Create download directory
    const downloadsDir = path.join(process.cwd(), 'vault', '_downloads');
    if (!fs.existsSync(downloadsDir)) {
      fs.mkdirSync(downloadsDir, { recursive: true });
    }

    // Generate filename from URL
    const urlObj = new URL(link.url);
    const hostname = urlObj.hostname.replace(/\./g, '_');
    const timestamp = Date.now();
    const filename = `${hostname}_${timestamp}.html`;
    const filepath = path.join(downloadsDir, filename);

    // Download with curl
    const curlCommand = `curl -L -o "${filepath}" "${link.url}"`;
    await execPromise(curlCommand);

    // Fetch page title
    const html = fs.readFileSync(filepath, 'utf8');
    const titleMatch = html.match(/<title>(.*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1] : urlObj.hostname;

    // Update database
    db.prepare(`
      UPDATE shared_links
      SET status = 'downloaded', title = ?, downloaded_at = ?
      WHERE id = ?
    `).run(title, new Date().toISOString(), linkId);

    res.json({
      success: true,
      linkId,
      title,
      filepath
    });
  } catch (error) {
    console.error('Download failed:', error);

    // Update status to failed
    db.prepare(`
      UPDATE shared_links
      SET status = 'failed'
      WHERE id = ?
    `).run(linkId);

    res.status(500).json({ error: 'Download failed' });
  }
});
```

### Phase 4: Pocketz Integration (UPDATED ARCHITECTURE)

**System Overview:**

The doi.bio system will run on an EC2 server, but Pocketz needs to run locally on the developer's machine because:
1. Pocketz extension is installed in local Chrome browser
2. Pocketz server saves files to local vault at `/Users/sness/data/vaults/pocketz`
3. Browser automation (Playwright) needs to drive the local Chrome instance

**Architecture:**

```
┌─────────────────────────────────────────────────────────────────┐
│                         EC2 Server                               │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  REST API (src/api.ts)                                     │  │
│  │  - Receives chat messages with URLs                        │  │
│  │  - Logs links to vault/_logs/links/YYYY-MM-DD.md          │  │
│  │  - Adds download jobs to download_queue table              │  │
│  └───────────────┬───────────────────────────────────────────┘  │
│                  │                                                │
│  ┌───────────────▼───────────────────────────────────────────┐  │
│  │  WebSocket Server (ws://)                                  │  │
│  │  - Authenticates local worker with secret token           │  │
│  │  - Pushes download jobs to connected worker               │  │
│  │  - Receives completion/failure reports from worker        │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                   │
│  Database: vault/_logs/channels.db                               │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  download_queue table:                                     │  │
│  │  - id, url, message_id, channel_id, shared_by             │  │
│  │  - status: pending, downloading, completed, failed         │  │
│  │  - created_at, started_at, completed_at                    │  │
│  │  - error_message, retry_count                              │  │
│  │  - pocketz_directory_name                                  │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────┬───────────────────────────────────┘
                              │
                              │ WebSocket
                              │ (authenticated with token)
                              │
┌─────────────────────────────▼───────────────────────────────────┐
│                    Local Developer Machine                       │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  pocketz-worker/ (Node.js + TypeScript)                   │  │
│  │  - WebSocket client connects to EC2 server                │  │
│  │  - Receives download jobs via WebSocket push              │  │
│  │  - Launches Playwright browser automation                 │  │
│  │  - Navigates to URL in Chrome with Pocketz extension      │  │
│  │  - Simulates Shift+Alt+O keypress to trigger capture      │  │
│  │  - Waits for Pocketz to complete download                 │  │
│  │  - Reports success/failure back to EC2 via WebSocket      │  │
│  └───────────────┬───────────────────────────────────────────┘  │
│                  │                                                │
│                  │ Playwright CDP                                │
│                  │                                                │
│  ┌───────────────▼───────────────────────────────────────────┐  │
│  │  Chrome Browser (with Pocketz Extension)                   │  │
│  │  - Receives Shift+Alt+O keyboard event                     │  │
│  │  - Extension captures page with all assets                 │  │
│  │  - Downloads to ~/down/<directory_name>/                   │  │
│  │  - Sends POST to http://localhost:6767/save-url            │  │
│  └───────────────┬───────────────────────────────────────────┘  │
│                  │                                                │
│                  │ HTTP POST                                      │
│                  │                                                │
│  ┌───────────────▼───────────────────────────────────────────┐  │
│  │  Pocketz Server (systemd service on port 6767)            │  │
│  │  - Moves files from ~/down/ to vault                       │  │
│  │  - Extracts PDFs to papers/ folder                         │  │
│  │  - Creates markdown files                                   │  │
│  │  - Updates index.md                                         │  │
│  └───────────────┬───────────────────────────────────────────┘  │
│                  │                                                │
│                  ▼                                                │
│          /Users/sness/data/vaults/pocketz/                       │
│          (Obsidian vault with archived pages)                    │
└──────────────────────────────────────────────────────────────────┘
```

**Component Details:**

### 1. Database Schema (channels.db)

```sql
CREATE TABLE IF NOT EXISTS download_queue (
  id TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  message_id TEXT NOT NULL,
  channel_id TEXT NOT NULL,
  channel_name TEXT NOT NULL,
  shared_by TEXT NOT NULL,
  shared_by_name TEXT NOT NULL,
  status TEXT DEFAULT 'pending', -- pending, downloading, completed, failed
  created_at TEXT NOT NULL,
  started_at TEXT,
  completed_at TEXT,
  error_message TEXT,
  retry_count INTEGER DEFAULT 0,
  pocketz_directory_name TEXT,
  FOREIGN KEY (message_id) REFERENCES messages(id),
  FOREIGN KEY (channel_id) REFERENCES channels(id)
);

CREATE INDEX idx_download_queue_status ON download_queue(status);
CREATE INDEX idx_download_queue_created ON download_queue(created_at);
```

### 2. EC2 API Server Changes (src/api.ts)

Add download queue table creation and endpoints:

```typescript
// When message with URL is posted
async function handleMessageWithUrl(message: Message) {
  // Extract URLs
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const urls = message.text.match(urlRegex);

  if (!urls || urls.length === 0) return;

  // Add each URL to download queue
  for (const url of urls) {
    const queueId = `dlq_${ulid()}`;

    db.prepare(`
      INSERT INTO download_queue (
        id, url, message_id, channel_id, channel_name,
        shared_by, shared_by_name, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)
    `).run(
      queueId,
      url,
      message.id,
      message.channel_id,
      channel.name,
      message.author,
      message.author_name,
      new Date().toISOString()
    );

    // Push to connected worker via WebSocket
    pushDownloadJob(queueId, url);
  }
}
```

### 3. WebSocket Authentication

```typescript
// Server-side authentication
wss.on('connection', (ws, req) => {
  const token = req.headers['x-pocketz-token'];

  if (token !== process.env.POCKETZ_WORKER_TOKEN) {
    ws.close(1008, 'Unauthorized');
    return;
  }

  console.log('[Pocketz Worker] Authenticated connection from local worker');
  pocketzWorkerWs = ws;

  ws.on('message', (data) => {
    const message = JSON.parse(data.toString());
    handleWorkerMessage(message);
  });
});
```

### 4. Local Worker (pocketz-worker/)

**Directory Structure:**
```
pocketz-worker/
├── package.json
├── tsconfig.json
├── src/
│   ├── index.ts          # Main entry point
│   ├── websocket.ts      # WebSocket client
│   ├── browser.ts        # Playwright automation
│   └── config.ts         # Configuration
├── .env.example
└── README.md
```

**Main Worker Logic (src/index.ts):**

```typescript
import { chromium, Browser, Page } from 'playwright';
import WebSocket from 'ws';
import { config } from './config';

let browser: Browser;
let page: Page;
let ws: WebSocket;

async function init() {
  // Launch browser with Pocketz extension
  browser = await chromium.launch({
    headless: false,
    args: [
      `--load-extension=${config.pocketzExtensionPath}`,
      '--disable-extensions-except=' + config.pocketzExtensionPath
    ]
  });

  page = await browser.newPage();

  // Connect to EC2 WebSocket
  connectWebSocket();
}

function connectWebSocket() {
  ws = new WebSocket(config.ec2WebSocketUrl, {
    headers: {
      'x-pocketz-token': config.pocketzToken
    }
  });

  ws.on('open', () => {
    console.log('[Worker] Connected to EC2 server');
  });

  ws.on('message', async (data) => {
    const job = JSON.parse(data.toString());

    if (job.type === 'download_job') {
      await processDownloadJob(job);
    }
  });

  ws.on('close', () => {
    console.log('[Worker] Disconnected, reconnecting in 5s...');
    setTimeout(connectWebSocket, 5000);
  });
}

async function processDownloadJob(job: DownloadJob) {
  console.log(`[Worker] Processing: ${job.url}`);

  try {
    // Report started
    ws.send(JSON.stringify({
      type: 'download_started',
      jobId: job.id,
      timestamp: new Date().toISOString()
    }));

    // Navigate to URL
    await page.goto(job.url, { waitUntil: 'networkidle' });

    // Wait a moment for page to settle
    await page.waitForTimeout(2000);

    // Trigger Pocketz capture (Shift+Alt+O)
    await page.keyboard.press('Shift+Alt+O');

    // Wait for Pocketz to complete (check for network idle + delay)
    await page.waitForTimeout(5000); // Initial delay
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(10000); // Extra time for downloads

    // Report success
    ws.send(JSON.stringify({
      type: 'download_completed',
      jobId: job.id,
      timestamp: new Date().toISOString(),
      success: true
    }));

    console.log(`[Worker] ✅ Completed: ${job.url}`);

  } catch (error) {
    console.error(`[Worker] ❌ Failed: ${job.url}`, error);

    // Report failure
    ws.send(JSON.stringify({
      type: 'download_completed',
      jobId: job.id,
      timestamp: new Date().toISOString(),
      success: false,
      error: error.message
    }));
  }
}

init();
```

**Configuration (src/config.ts):**

```typescript
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export const config = {
  ec2WebSocketUrl: process.env.EC2_WEBSOCKET_URL || 'ws://your-ec2-ip:9500',
  pocketzToken: process.env.POCKETZ_WORKER_TOKEN || 'your-secret-token-here',
  pocketzExtensionPath: path.resolve(__dirname, '../../pocketz/chrome-extension'),
  pocketzServerUrl: 'http://localhost:6767'
};
```

**package.json:**

```json
{
  "name": "pocketz-worker",
  "version": "1.0.0",
  "description": "Local worker for downloading URLs via Pocketz",
  "scripts": {
    "dev": "tsx src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js"
  },
  "dependencies": {
    "playwright": "^1.40.0",
    "ws": "^8.14.2",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "typescript": "^5.3.3",
    "tsx": "^4.7.0",
    "@types/ws": "^8.5.10"
  }
}
```

### 5. Server-Side Download Job Handler (src/api.ts)

```typescript
// Track connected worker
let pocketzWorkerWs: WebSocket | null = null;

// Push download job to worker
function pushDownloadJob(jobId: string, url: string) {
  if (!pocketzWorkerWs) {
    console.log('[Pocketz] No worker connected, job queued');
    return;
  }

  pocketzWorkerWs.send(JSON.stringify({
    type: 'download_job',
    id: jobId,
    url: url,
    timestamp: new Date().toISOString()
  }));

  console.log(`[Pocketz] Pushed job ${jobId} to worker`);
}

// Handle worker messages
function handleWorkerMessage(message: any) {
  const db = getChannelsDb();

  if (message.type === 'download_started') {
    db.prepare(`
      UPDATE download_queue
      SET status = 'downloading', started_at = ?
      WHERE id = ?
    `).run(message.timestamp, message.jobId);

    console.log(`[Pocketz] Job ${message.jobId} started`);
  }

  if (message.type === 'download_completed') {
    if (message.success) {
      db.prepare(`
        UPDATE download_queue
        SET status = 'completed', completed_at = ?
        WHERE id = ?
      `).run(message.timestamp, message.jobId);

      console.log(`[Pocketz] Job ${message.jobId} completed`);
    } else {
      db.prepare(`
        UPDATE download_queue
        SET status = 'failed', completed_at = ?, error_message = ?
        WHERE id = ?
      `).run(message.timestamp, message.error, message.jobId);

      console.error(`[Pocketz] Job ${message.jobId} failed:`, message.error);
    }
  }
}
```

**Key Implementation Notes:**

1. **Authentication**: Uses `x-pocketz-token` header for WebSocket authentication
2. **Reconnection**: Worker automatically reconnects if connection drops
3. **Job Queuing**: Jobs are queued in database even if worker is offline
4. **Status Tracking**: Full lifecycle tracking (pending → downloading → completed/failed)
5. **Error Handling**: Failures are logged with error messages for debugging
6. **Browser Persistence**: Browser stays open for multiple downloads (faster)
7. **Extension Path**: Worker needs path to Pocketz chrome-extension directory

**Environment Variables:**

```bash
# EC2 Server (.env)
POCKETZ_WORKER_TOKEN=your-secret-token-here

# Local Worker (pocketz-worker/.env)
EC2_WEBSOCKET_URL=ws://your-ec2-ip:9500
POCKETZ_WORKER_TOKEN=your-secret-token-here
```

### Phase 5: UI for Link Management

**Links Panel Component** (new file: `comms-app/src/components/LinksPanel.tsx`):

```tsx
interface LinksPanelProps {
  channelId: string;
}

export function LinksPanel({ channelId }: LinksPanelProps) {
  const [links, setLinks] = useState<SharedLink[]>([]);

  useEffect(() => {
    fetchLinks();
  }, [channelId]);

  const fetchLinks = async () => {
    const response = await fetch(`/api/channels/${channelId}/links`);
    const data = await response.json();
    setLinks(data.links);
  };

  const handleDownload = async (linkId: string) => {
    await fetch(`/api/links/${linkId}/download`, { method: 'POST' });
    fetchLinks(); // Refresh
  };

  const handleArchive = async (linkId: string) => {
    await fetch(`/api/links/${linkId}/archive`, { method: 'POST' });
    fetchLinks(); // Refresh
  };

  return (
    <div className="links-panel">
      <h3>Shared Links</h3>
      <div className="links-list">
        {links.map(link => (
          <div key={link.id} className="link-item">
            <a href={link.url} target="_blank" rel="noopener noreferrer">
              {link.title || link.url}
            </a>
            <div className="link-meta">
              Shared by {link.sharedBy} on {new Date(link.sharedAt).toLocaleDateString()}
            </div>
            <div className="link-actions">
              <span className={`status status-${link.status}`}>{link.status}</span>
              {link.status === 'pending' && (
                <>
                  <button onClick={() => handleDownload(link.id)}>📥 Download</button>
                  <button onClick={() => handleArchive(link.id)}>🗃️ Archive</button>
                </>
              )}
              {link.status === 'downloaded' && (
                <button onClick={() => handleArchive(link.id)}>🗃️ Archive</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

## Alternative: Use Existing Libraries

Instead of regex, consider using a URL parsing library:

**Option 1: linkifyjs**
```bash
npm install linkifyjs linkify-react
```

```tsx
import Linkify from 'linkify-react';

<Linkify options={{ target: '_blank', className: 'message-link' }}>
  {msg.text}
</Linkify>
```

**Option 2: react-linkify**
```bash
npm install react-linkify
```

```tsx
import ReactLinkify from 'react-linkify';

<ReactLinkify>
  {msg.text}
</ReactLinkify>
```

## Security Considerations

1. **XSS Prevention**:
   - Don't render URLs as raw HTML
   - Use React's built-in escaping
   - Validate URLs before rendering

2. **URL Validation**:
```typescript
function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return ['http:', 'https:'].includes(parsed.protocol);
  } catch {
    return false;
  }
}
```

3. **Download Safety**:
   - Limit file size
   - Scan for malicious content
   - Quarantine before processing
   - Rate limit downloads

4. **User Permissions**:
   - Only allow downloads if user initiated
   - Show confirmation before archiving
   - Respect robots.txt

## Implementation Priority

1. ✅ **Phase 1**: URL detection and clickable links - COMPLETED
   - Links are detected and rendered as clickable `<a href>` tags
   - Purple styling with hover effects
   - Links logged to `vault/_logs/links/YYYY-MM-DD.md` in Obsidian format

2. ⏳ **Phase 2**: Download queue database table - NEXT
   - Create `download_queue` table in `channels.db`
   - Add download queue logic to message posting
   - Implement WebSocket push to worker

3. ⏳ **Phase 3**: Local Pocketz worker - IN PROGRESS
   - Create `pocketz-worker/` directory
   - Implement WebSocket client with authentication
   - Implement Playwright browser automation
   - Trigger Pocketz extension via Shift+Alt+O

4. ⏳ **Phase 4**: Server-side WebSocket handler
   - Add worker authentication
   - Handle download status updates
   - Update database based on worker reports

5. ⏳ **Phase 5**: Links panel UI (future feature)
   - Browse shared links by channel
   - View download status
   - Manual retry for failed downloads

## Testing Plan

1. **Unit Tests**:
   - URL regex matching
   - URL validation
   - Link extraction from messages

2. **Integration Tests**:
   - Playwright test for clicking links
   - Verify database entries created
   - Test download functionality

3. **Manual Testing**:
   - Paste various URL formats
   - Click links and verify they open
   - Test download and archive workflows

## Next Steps

### Phase 2: Download Queue (Ready to Implement)
1. Create `download_queue` table in `channels.db`
2. Add queue insertion logic when URLs are detected in messages
3. Implement WebSocket push mechanism for new jobs

### Phase 3: Local Worker (Ready to Implement)
1. Create `pocketz-worker/` directory with TypeScript setup
2. Implement WebSocket client with token authentication
3. Implement Playwright browser launcher with Pocketz extension
4. Add job processing logic (navigate → trigger Shift+Alt+O → wait → report)
5. Add reconnection and error handling

### Phase 4: Server Integration (Ready to Implement)
1. Add Pocketz worker authentication to existing WebSocket server
2. Implement `pushDownloadJob()` function
3. Implement `handleWorkerMessage()` for status updates
4. Add environment variable for `POCKETZ_WORKER_TOKEN`

### Testing Strategy
1. Test URL detection with various link formats
2. Test WebSocket connection and authentication
3. Test job lifecycle (pending → downloading → completed)
4. Test error handling and retry logic
5. Test Pocketz capture with real websites

---

**Last Updated**: 2025-10-28
**Status**: Phase 1 complete, Phase 2-4 architecture designed and ready for implementation
