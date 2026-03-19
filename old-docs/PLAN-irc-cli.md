# FS-CRM IRC-Like Terminal Interface Plan

## Overview

Build a classic IRC-style terminal interface for FS-CRM that replicates the functionality of the slack-app but with old-school IRC aesthetics and commands. This will be a standalone TUI (Text User Interface) application that reads from the same event logs and provides real-time updates in a terminal environment.

## Inspiration

Think: **irssi**, **weechat**, **BitchX** - classic IRC clients with:
- Channel list sidebar
- Message area with timestamps
- Status bar at bottom
- Input line for commands
- Color-coded messages and nicknames
- Keyboard shortcuts for navigation

## Core Features

### 1. **Classic IRC Layout**

```
┌─────────────────────┬──────────────────────────────────────────────────────┐
│ FS-CRM v1.0         │ #general                                   10:34 PM │
├─────────────────────┼──────────────────────────────────────────────────────┤
│                     │                                                      │
│ CHANNELS            │ ══════════ Today ════════════                        │
│ #general      [123] │                                                      │
│                     │ 10:32 AM <System> ✨ Created Account                 │
│ PINNED              │          Tech Solutions Inc                          │
│ acme-corp     [5]   │          Industry: Technology                        │
│                     │          Lifecycle: prospect                         │
│ ACCOUNTS            │          [applied] [acc_01jax...]                   │
│ acme-corp     [5]   │                                                      │
│ tech-solutions [3]  │ 10:33 AM <System> ✨ Created Contact                 │
│                     │          John Doe (john.doe@acme.com)                │
│ CONTACTS            │          Account: acme-corp                          │
│ john-doe      [2]   │          Title: VP of Sales                          │
│ jane-smith    [1]   │          [applied] [con_01jay...]                   │
│                     │                                                      │
│ OPPORTUNITIES       │ 10:34 AM <System> ✏️ Updated Opportunity             │
│ acme-deal     [8]   │          Stage: proposal → negotiation               │
│                     │          [applied] [opp_01jaz...]                   │
│ [Page 1/5]          │                                                      │
│                     │                                                      │
│                     │                                                      │
├─────────────────────┴──────────────────────────────────────────────────────┤
│ [#general] 123 events | Connected to vault/_logs/ | Last update: 10:34 PM │
├───────────────────────────────────────────────────────────────────────────┤
│ /join #acme-corp | /list | /info | /search query | /help | Alt+1-9: switch│
└───────────────────────────────────────────────────────────────────────────┘
```

### 2. **Three-Pane Layout**

**Left Sidebar (Channel List)**:
- Width: 20-25 columns
- Sections:
  - CHANNELS (always visible: #general)
  - PINNED (user-pinned entities)
  - Entity type sections (collapsible)
    - ACCOUNTS
    - CONTACTS
    - OPPORTUNITIES
    - LEADS
    - ACTIVITIES
    - TASKS
    - QUOTES
    - PRODUCTS
    - CAMPAIGNS
    - EVENTS
    - ORDERS
    - CONTRACTS
    - ASSETS
    - CASES
    - KNOWLEDGE
- Shows unread count [n] next to channels
- Current channel highlighted with background color
- Scrollable with Page Up/Down or mouse wheel

**Main Area (Message Window)**:
- Shows events for selected channel
- Date dividers (═══ Today ═══, ═══ Yesterday ═══)
- Message format:
  ```
  HH:MM <Nick> [emoji] Event message
           Additional details (indented)
           [status] [event_id]
  ```
- Auto-scrolls to bottom for new messages
- Scrollable with Up/Down arrows or mouse wheel
- Word-wrap for long lines
- Color coding:
  - Timestamps: dim gray
  - Nicknames: bright colors (rotating)
  - Event types: color coded (green=create, yellow=update, red=delete/error)
  - Status badges: [applied]=green, [pending]=yellow, [failed]=red
  - Event IDs: dark gray

**Bottom Status Bar** (2 lines):
- Line 1: Current channel info and statistics
- Line 2: Available commands / keyboard shortcuts

### 3. **IRC-Style Commands**

All commands start with `/` (like classic IRC):

#### Navigation Commands
- `/join <channel>` - Switch to channel (e.g., `/join #general`, `/join acme-corp`)
- `/part` - Leave current channel (return to #general)
- `/list [filter]` - List all channels (optionally filter by type)
- `/next` or `/n` - Switch to next channel
- `/prev` or `/p` - Switch to previous channel
- `/pin [channel]` - Pin/unpin current or specified channel
- `/close` - Close current channel (if not #general)

#### Information Commands
- `/info [channel]` - Show detailed info about current or specified channel
- `/whois <id>` - Show entity details by ID
- `/events [n]` - Show last n events (default: 20)
- `/status` - Show system status (API, worker, database)
- `/stats` - Show statistics (event counts, entity counts)

#### Search Commands
- `/search <query>` - Full-text search across all events
- `/find <type> <name>` - Find entity by type and name
- `/filter <status>` - Filter events by status (pending/applied/failed)
- `/grep <pattern>` - Grep events in current channel

#### Display Commands
- `/clear` - Clear message buffer (client-side only)
- `/scroll <n>` - Scroll up n lines
- `/top` - Jump to top of message buffer
- `/bottom` - Jump to bottom of message buffer
- `/expand` - Toggle channel list visibility
- `/theme <name>` - Switch color theme

#### System Commands
- `/refresh` - Force refresh from log files
- `/reconnect` - Reconnect to API server
- `/watch` - Toggle file watching (live updates)
- `/debug` - Toggle debug mode
- `/config <key> [value]` - Get/set config value
- `/export <format>` - Export current channel (json/csv/txt)

#### Utility Commands
- `/help [command]` - Show help (general or for specific command)
- `/version` - Show version info
- `/quit` or `/q` or `/exit` - Exit application
- `/alias <name> <command>` - Create command alias
- `/history` - Show command history

### 4. **Keyboard Shortcuts**

#### Navigation
- `Alt+1-9` - Switch to pinned channels 1-9
- `Alt+↑/↓` - Switch to previous/next channel
- `Ctrl+N` - Next channel
- `Ctrl+P` - Previous channel
- `Page Up/Down` - Scroll channel list
- `Home/End` - Jump to first/last channel

#### Message Area
- `↑/↓` - Scroll messages
- `Page Up/Down` - Scroll message page
- `Home/End` - Jump to top/bottom of messages
- `Ctrl+L` - Clear screen (refresh)
- `Ctrl+R` - Refresh from logs

#### Actions
- `Ctrl+F` - Enter search mode
- `Ctrl+I` - Show info for current channel
- `Ctrl+T` - Toggle timestamps
- `Ctrl+E` - Toggle event IDs
- `Tab` - Autocomplete commands/channels

#### System
- `Ctrl+C` - Cancel current operation
- `Ctrl+D` or `Ctrl+Q` - Quit application
- `F1` - Help
- `F5` - Refresh
- `F11` - Toggle fullscreen

### 5. **Data Sources**

The IRC interface reads from the same sources as slack-app:

#### Event Logs (Primary Source)
- Location: `vault/_logs/events-YYYY-MM-DD.md`
- Parse markdown event blocks
- Watch for file changes (tail -f style)
- Support multiple date files (last 7 days)

#### API Server (Secondary Source)
- URL: `http://localhost:9600/api/`
- Endpoints:
  - `/api/events?days=7&limit=100` - Get recent events
  - `/api/entities/<type>?limit=50` - Get entities by type
  - `/api/entities/<type>/<id>` - Get specific entity
- Fallback to log files if API unavailable

#### Database (Direct Access - Optional)
- Path: `vault/crm.db`
- Query entities directly via SQLite
- Use as backup if API is down

### 6. **Real-Time Updates**

Implement live updates using one or more methods:

#### Method 1: File Watching (Preferred)
- Use `fs.watch()` or `chokidar` to watch log files
- Parse new events as they're appended
- Update message buffer in real-time
- Show notification in status bar

#### Method 2: Polling API
- Poll API every 2-5 seconds
- Compare event IDs to detect new events
- Merge new events into buffer
- Configurable poll interval

#### Method 3: Hybrid
- Watch log files for instant updates
- Poll API for entity metadata
- Best of both worlds

### 7. **Color Themes**

Support multiple color themes (IRC-style):

#### Default Theme (Classic IRC)
```javascript
{
  background: 'black',
  foreground: 'white',
  timestamp: 'grey',
  nick: ['cyan', 'green', 'yellow', 'blue', 'magenta'],
  channelActive: 'white on blue',
  channelInactive: 'white',
  divider: 'grey',
  statusBar: 'black on white',
  create: 'green',
  update: 'yellow',
  delete: 'red',
  error: 'red',
  success: 'green',
  pending: 'yellow'
}
```

#### Monokai Theme
```javascript
{
  background: '#272822',
  foreground: '#F8F8F2',
  timestamp: '#75715E',
  nick: ['#66D9EF', '#A6E22E', '#F92672', '#FD971F'],
  // ... etc
}
```

#### Solarized Dark
```javascript
{
  background: '#002b36',
  foreground: '#839496',
  // ... etc
}
```

### 8. **Message Formatting**

#### Event Message Format
```
HH:MM <System> [emoji] Event message
         Key: Value
         Key: Value
         [status] [event_id_short]
```

Example:
```
10:32 <System> ✨ Created Account
         Name: Tech Solutions Inc
         Industry: Technology
         Lifecycle: prospect
         [applied] [acc_01jax...]
```

#### Date Dividers
```
═══════════════════ Today ════════════════════
═══════════════════ Yesterday ═════════════════
═══════════════════ Jan 12 ═══════════════════
```

#### Status Indicators
- `[applied]` - Green - Event successfully processed
- `[pending]` - Yellow - Event waiting to be processed
- `[failed]` - Red - Event processing failed

#### Event Type Emojis (IRC-friendly)
- Create: `✨` or `[+]`
- Update: `✏️` or `[~]`
- Delete: `🗑️` or `[-]`
- Error: `❌` or `[X]`
- Info: `ℹ️` or `[i]`

### 9. **Channel Types**

#### System Channel
- **#general** - All events, cannot be closed
- Always available
- Default channel on startup
- Shows global event stream

#### Entity Channels
- One channel per entity (e.g., `acme-corp`, `john-doe`)
- Channel name = entity slug
- Shows only events for that entity
- Display entity metadata in header
- Can be closed/reopened

#### Pinned Channels
- User-pinned favorite channels
- Persist to config file
- Quick access via Alt+1-9
- Shown in separate section

#### Virtual Channels
- **#search** - Search results
- **#filtered** - Filtered events
- **#debug** - Debug/error logs
- Temporary, created on demand

### 10. **Configuration**

Config file: `~/.config/fscrm-irc/config.yaml`

```yaml
# Display settings
theme: default
show_timestamps: true
show_event_ids: true
timestamp_format: "HH:MM"
date_format: "MMM DD"

# Behavior
auto_scroll: true
notification_sound: false
poll_interval: 5000  # ms
max_buffer_size: 1000  # events per channel

# Data sources
api_url: http://localhost:9600
vault_path: ~/projects/sales/vault
watch_logs: true
use_database: false

# Pinned channels
pinned:
  - acme-corp
  - john-doe

# Aliases
aliases:
  j: join
  i: info
  s: search
  q: quit

# Window settings
sidebar_width: 25
sidebar_visible: true
```

## Technical Implementation

### Technology Stack

#### TUI Framework Options

**Option 1: blessed (Recommended)**
```bash
npm install blessed blessed-contrib
```
- Mature, stable
- Good documentation
- Widget-based
- Mouse support
- Styles and colors
- Similar to ncurses

**Option 2: ink (Modern React-based)**
```bash
npm install ink react
```
- React components for terminal
- Modern, declarative
- Good for simple UIs
- Less control than blessed

**Option 3: terminal-kit**
```bash
npm install terminal-kit
```
- Low-level control
- Very feature-rich
- Steeper learning curve

**Recommendation**: Use **blessed** for IRC-like feel and control

### Dependencies

```json
{
  "dependencies": {
    "blessed": "^0.1.81",
    "blessed-contrib": "^4.11.0",
    "chalk": "^5.3.0",
    "chokidar": "^3.5.3",
    "gray-matter": "^4.0.3",
    "js-yaml": "^4.1.0",
    "better-sqlite3": "^9.2.2",
    "date-fns": "^3.0.0",
    "commander": "^11.1.0"
  },
  "devDependencies": {
    "@types/blessed": "^0.1.25",
    "@types/node": "^20.10.6",
    "typescript": "^5.3.3",
    "tsx": "^4.7.0"
  }
}
```

### File Structure

```
irc-cli/
├── src/
│   ├── index.ts           # Entry point
│   ├── app.ts             # Main application class
│   ├── ui/
│   │   ├── screen.ts      # Screen management
│   │   ├── sidebar.ts     # Channel list widget
│   │   ├── messages.ts    # Message area widget
│   │   ├── input.ts       # Command input widget
│   │   ├── statusbar.ts   # Status bar widget
│   │   └── theme.ts       # Theme management
│   ├── data/
│   │   ├── events.ts      # Event log parser
│   │   ├── entities.ts    # Entity data manager
│   │   ├── api.ts         # API client
│   │   ├── database.ts    # Database client (optional)
│   │   └── watcher.ts     # File watcher
│   ├── commands/
│   │   ├── index.ts       # Command registry
│   │   ├── navigation.ts  # join, part, list, etc.
│   │   ├── info.ts        # info, whois, stats, etc.
│   │   ├── search.ts      # search, find, filter, etc.
│   │   ├── display.ts     # clear, theme, expand, etc.
│   │   └── system.ts      # refresh, quit, config, etc.
│   ├── utils/
│   │   ├── parser.ts      # Event log parser
│   │   ├── formatter.ts   # Message formatting
│   │   ├── config.ts      # Config management
│   │   ├── colors.ts      # Color utilities
│   │   └── keyboard.ts    # Keyboard handler
│   └── types/
│       ├── event.ts       # Event types
│       ├── entity.ts      # Entity types
│       ├── channel.ts     # Channel types
│       └── config.ts      # Config types
├── themes/
│   ├── default.json
│   ├── monokai.json
│   ├── solarized-dark.json
│   └── nord.json
├── config/
│   └── default.yaml
├── bin/
│   └── fscrm-irc.js
├── package.json
├── tsconfig.json
└── README.md
```

### Core Components

#### 1. Screen Manager (`ui/screen.ts`)

```typescript
import blessed from 'blessed';

export class ScreenManager {
  screen: blessed.Widgets.Screen;
  sidebar: SidebarWidget;
  messages: MessagesWidget;
  input: InputWidget;
  statusBar: StatusBarWidget;

  constructor() {
    this.screen = blessed.screen({
      smartCSR: true,
      title: 'FS-CRM IRC',
      fullUnicode: true
    });

    this.initializeWidgets();
    this.setupKeyBindings();
  }

  initializeWidgets() {
    // Create layout
  }

  setupKeyBindings() {
    // Alt+1-9, Ctrl+N/P, etc.
  }

  render() {
    this.screen.render();
  }
}
```

#### 2. Sidebar Widget (`ui/sidebar.ts`)

```typescript
import blessed from 'blessed';

export class SidebarWidget {
  box: blessed.Widgets.BoxElement;
  channels: Channel[];
  selected: number;

  constructor(parent: blessed.Widgets.Screen) {
    this.box = blessed.box({
      parent,
      left: 0,
      top: 0,
      width: '25%',
      height: '100%-2',
      border: { type: 'line' },
      style: {
        border: { fg: 'white' }
      },
      scrollable: true,
      mouse: true,
      keys: true
    });
  }

  render(channels: Channel[]) {
    // Render channel list
  }

  selectChannel(index: number) {
    // Handle selection
  }
}
```

#### 3. Messages Widget (`ui/messages.ts`)

```typescript
import blessed from 'blessed';

export class MessagesWidget {
  box: blessed.Widgets.BoxElement;
  log: blessed.Widgets.Log;
  events: Event[];

  constructor(parent: blessed.Widgets.Screen) {
    this.log = blessed.log({
      parent,
      left: '25%',
      top: 0,
      width: '75%',
      height: '100%-3',
      border: { type: 'line' },
      scrollable: true,
      alwaysScroll: true,
      mouse: true,
      keys: true,
      tags: true
    });
  }

  addEvent(event: Event) {
    const formatted = formatEvent(event);
    this.log.log(formatted);
  }

  clear() {
    this.log.setContent('');
  }
}
```

#### 4. Event Parser (`data/events.ts`)

```typescript
export class EventParser {
  parseLogFile(filePath: string): Event[] {
    // Parse markdown event log
  }

  watchLogFile(filePath: string, callback: (event: Event) => void) {
    // Watch for new events
  }

  formatEvent(event: Event): string {
    // Format for display
  }
}
```

#### 5. Command Handler (`commands/index.ts`)

```typescript
export class CommandHandler {
  commands: Map<string, CommandFunction>;

  constructor() {
    this.registerCommands();
  }

  execute(input: string): boolean {
    if (!input.startsWith('/')) return false;

    const [cmd, ...args] = input.slice(1).split(' ');
    const handler = this.commands.get(cmd);

    if (handler) {
      handler(args);
      return true;
    }

    return false;
  }

  registerCommands() {
    this.commands.set('join', this.handleJoin);
    this.commands.set('list', this.handleList);
    // ... etc
  }
}
```

### Startup Sequence

1. Load config from `~/.config/fscrm-irc/config.yaml`
2. Initialize blessed screen
3. Create UI widgets (sidebar, messages, input, status)
4. Connect to data sources (API, logs, database)
5. Load initial data (entities, events)
6. Start file watcher (if enabled)
7. Display #general channel
8. Enter event loop

### Event Loop

```typescript
async function main() {
  const config = loadConfig();
  const screen = new ScreenManager();
  const dataManager = new DataManager(config);
  const commandHandler = new CommandHandler(screen, dataManager);

  // Load initial data
  await dataManager.initialize();

  // Setup file watcher
  if (config.watch_logs) {
    dataManager.watchLogs((event) => {
      screen.messages.addEvent(event);
    });
  }

  // Setup API polling
  if (config.poll_interval > 0) {
    setInterval(() => {
      dataManager.pollAPI();
    }, config.poll_interval);
  }

  // Handle user input
  screen.input.on('submit', (input: string) => {
    if (!commandHandler.execute(input)) {
      screen.statusBar.setError('Unknown command');
    }
  });

  // Main render loop
  screen.render();
}
```

## Usage Examples

### Basic Usage

```bash
# Start the IRC interface
$ fscrm-irc

# Or with options
$ fscrm-irc --theme monokai --no-watch

# Or as part of CLI
$ fscrm irc
```

### Example Session

```
# Start app, shows #general
[User joins]

# List available channels
/list

# Join an entity channel
/join acme-corp

# Search for events
/search "updated opportunity"

# Show entity info
/whois acc_01jax...

# Pin current channel
/pin

# Switch to pinned channel
Alt+1

# Get help
/help

# Quit
/quit
```

## Advanced Features

### 1. **Notifications**

- Desktop notifications for new events (when not focused)
- Bell/beep on mentions (configurable)
- Highlight important events (failed, high-value opportunities)

### 2. **Filters and Highlighting**

- Highlight keywords (entity names, amounts, etc.)
- Filter by event type (create/update/delete)
- Filter by status (pending/applied/failed)
- Filter by entity type (accounts only, etc.)

### 3. **Export and Logging**

- Export channel to file (txt, json, csv)
- Save session transcript
- Log all events to file

### 4. **Multi-window Support**

- Split screen to show multiple channels
- Picture-in-picture for entity details
- Popup windows for search results

### 5. **Scripting and Automation**

- Load commands from file
- Scheduled commands
- Trigger commands on events (e.g., notify on failed events)

## Testing

- Unit tests for parsers and formatters
- Integration tests for data sources
- UI tests with mock terminal
- E2E tests with sample logs

## Documentation

- README with screenshots (ASCII art!)
- Command reference (man page style)
- Configuration guide
- Troubleshooting guide
- Keyboard shortcut cheatsheet

## Future Enhancements

- **Voice Notifications**: Text-to-speech for events
- **ASCII Art**: Entity visualizations in terminal
- **Graphs**: Terminal charts for metrics (blessed-contrib)
- **Multiplexing**: Run multiple instances side-by-side
- **Remote Access**: Connect to remote vault over SSH
- **Bot Integration**: Chatbot commands for CRM operations
- **Plugins**: Extend with custom commands and themes
- **Replay Mode**: Replay historical events with timestamps
- **Performance Mode**: Handle 10k+ events efficiently

## Success Criteria

1. ✅ Looks and feels like classic IRC client
2. ✅ Reads from same data sources as slack-app
3. ✅ Real-time updates with < 1s latency
4. ✅ All IRC-style commands work
5. ✅ Keyboard navigation is smooth
6. ✅ Works on Linux, macOS, and Windows (WSL)
7. ✅ Handles 1000+ events without lag
8. ✅ Config persists across sessions
9. ✅ Helpful error messages
10. ✅ Comprehensive help system

## Nice-to-Have Features

- Mouse support for clicking channels
- Copy/paste support
- Search history
- Tab completion for commands
- Undo/redo for navigation
- Bookmarks for interesting events
- Tags for organizing channels
- Notes/annotations on events
- Diff viewer for updates
- JSON viewer for raw event data

---

**IRC-CLI**: Because sometimes the best interface is a text interface. 🖥️💬
