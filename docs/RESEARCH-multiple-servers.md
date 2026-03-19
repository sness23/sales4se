# RESEARCH: Multiple Servers Architecture

## Overview

This document outlines the architecture for adding Discord-style multi-server support to comms-app. The goal is to enable:
- Personal servers (one per employee, owned by that person)
- Shared company servers (e.g., "general" for everyone)
- Purpose-specific servers (aggregators, bots, results)
- One-click server creation

## Current Architecture

### What We Have
- Single WebSocket server on port 3000 (or 10000)
- Single hardcoded channel: `#general`
- All messages broadcast to all connected clients
- No concept of servers, channels, or routing
- Messages include: `clientId`, `content`, `timestamp`, latency metadata

### Components to Modify
1. **Server** (`server/src/server/websocket-server.ts`) - Currently broadcasts to all clients
2. **Client WebSocket Hook** (`comms-app/src/hooks/useWebSocket.ts`) - No server/channel awareness
3. **Sidebar** (`comms-app/src/components/Sidebar.tsx`) - Hardcoded single channel
4. **App** (`comms-app/src/App.tsx`) - No server selection UI

## Proposed Architecture

### UI Layout (Discord-style)

```
┌─────────────────────────────────────────────────────────────┐
│ ┌──┐ ┌─────────────┐ ┌───────────────────────────────────┐  │
│ │S │ │  Channels   │ │  Messages                         │  │
│ │e │ │             │ │                                   │  │
│ │r │ │  #general   │ │  [message list]                   │  │
│ │v │ │  #random    │ │                                   │  │
│ │e │ │  #dev       │ │                                   │  │
│ │r │ │             │ │                                   │  │
│ │s │ │             │ │                                   │  │
│ │  │ │             │ ├───────────────────────────────────┤  │
│ │+ │ │             │ │  [input]                          │  │
│ └──┘ └─────────────┘ └───────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

**Left Strip** (48-64px wide):
- Server icons (colored circles with initials)
- Divider line
- "+" button to create new server
- Active server highlighted

### Data Model

#### Server
```typescript
interface Server {
  id: string;                    // UUID
  name: string;                  // Display name
  icon?: string;                 // URL or emoji
  ownerId: string;               // User who owns this server
  createdAt: string;             // ISO timestamp
  settings: ServerSettings;
}

interface ServerSettings {
  isPublic: boolean;             // Can anyone join?
  defaultChannel: string;        // Channel ID to show on join
  allowGuestAccess: boolean;     // Can non-members view?
}
```

#### Channel
```typescript
interface Channel {
  id: string;                    // UUID
  serverId: string;              // Parent server
  name: string;                  // e.g., "general"
  type: 'text' | 'voice' | 'announcement';
  position: number;              // Sort order
  createdAt: string;
}
```

#### Membership
```typescript
interface ServerMember {
  id: string;
  serverId: string;
  userId: string;
  role: 'owner' | 'admin' | 'member' | 'guest';
  joinedAt: string;
  nickname?: string;             // Server-specific display name
}
```

### Message Protocol Updates

Current message:
```typescript
interface ChatMessage {
  id: string;
  type: 'chat';
  clientId: string;
  content: string;
  timestamp: string;
  // ... latency fields
}
```

Updated message:
```typescript
interface ChatMessage {
  id: string;
  type: 'chat';
  clientId: string;
  serverId: string;              // NEW: Target server
  channelId: string;             // NEW: Target channel
  content: string;
  timestamp: string;
  // ... latency fields
}
```

### Server-Side Changes

#### Option A: Single WebSocket, Multi-Server Routing

The WebSocket server routes messages based on `serverId` and `channelId`:

```typescript
class Sales4Server {
  // Map of serverId -> channelId -> Set of WebSockets
  private channels: Map<string, Map<string, Set<WebSocket>>> = new Map();

  // Client subscriptions: clientId -> Set of {serverId, channelId}
  private subscriptions: Map<string, Set<string>> = new Map();

  private handleChatMessage(sender: Client, message: ChatMessage) {
    const { serverId, channelId } = message;

    // Only send to clients subscribed to this server+channel
    const channelSubs = this.channels.get(serverId)?.get(channelId);
    if (!channelSubs) return;

    for (const ws of channelSubs) {
      if (ws !== sender.ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(message));
      }
    }
  }
}
```

New message types:
```typescript
// Client subscribes to a channel
interface SubscribeMessage {
  type: 'subscribe';
  serverId: string;
  channelId: string;
}

// Client unsubscribes from a channel
interface UnsubscribeMessage {
  type: 'unsubscribe';
  serverId: string;
  channelId: string;
}

// Server confirms subscription
interface SubscribedMessage {
  type: 'subscribed';
  serverId: string;
  channelId: string;
  recentMessages?: ChatMessage[];  // Last N messages for context
}
```

#### Option B: Multiple WebSocket Endpoints

Each server gets its own WebSocket URL:
- `ws://localhost:3000/servers/{serverId}`

Simpler routing but requires multiple connections per client.

**Recommendation: Option A** - Single connection is better for latency testing.

### Client-Side Changes

#### State Management

```typescript
// New app state
interface AppState {
  servers: Server[];
  currentServerId: string | null;
  currentChannelId: string | null;
  messagesByChannel: Map<string, DisplayMessage[]>;
}
```

#### WebSocket Hook Updates

```typescript
export function useWebSocket(user: User | null) {
  // ... existing state ...

  // New: Track subscriptions
  const [currentServer, setCurrentServer] = useState<string | null>(null);
  const [currentChannel, setCurrentChannel] = useState<string | null>(null);

  // Subscribe to a channel
  const subscribe = useCallback((serverId: string, channelId: string) => {
    if (!wsRef.current) return;

    const message: SubscribeMessage = {
      type: 'subscribe',
      serverId,
      channelId,
    };
    wsRef.current.send(JSON.stringify(message));

    setCurrentServer(serverId);
    setCurrentChannel(channelId);
  }, []);

  // Update sendMessage to include server/channel
  const sendMessage = useCallback((content: string) => {
    if (!currentServer || !currentChannel) return;

    const message: ChatMessage = {
      // ... existing fields ...
      serverId: currentServer,
      channelId: currentChannel,
    };
    // ... send logic ...
  }, [currentServer, currentChannel, ...]);
}
```

### Storage Options

#### Option 1: In-Memory Only (MVP)
- Servers/channels stored in memory on WebSocket server
- Lost on restart
- Simple to implement
- Good for testing

#### Option 2: SQLite
- Local file storage
- Persistent across restarts
- No external dependencies
- Already used in doibio project

#### Option 3: Redis
- Fast in-memory with persistence
- Good for pub/sub patterns
- Scales horizontally
- More complex setup

**Recommendation: Start with Option 1 (in-memory), migrate to SQLite later.**

### Implementation Phases

#### Phase 1: Server Strip UI (Frontend Only)
1. Add server strip component on far left
2. Hardcode 2-3 servers (General, Personal)
3. Click to switch (just UI, no real routing yet)
4. Style similar to Discord

#### Phase 2: Channel Routing
1. Update message protocol with `serverId`/`channelId`
2. Implement subscribe/unsubscribe on server
3. Route messages only to subscribed clients
4. Separate message history per channel

#### Phase 3: Dynamic Server Creation
1. Add "+" button to create server
2. Server creation modal (name, icon)
3. Default channels on creation (#general)
4. Owner permissions

#### Phase 4: Persistence
1. Add SQLite for server/channel/membership storage
2. Load servers on client connect
3. Message history per channel

#### Phase 5: Permissions & Access Control
1. Server roles (owner, admin, member, guest)
2. Channel permissions
3. Invite system

### Use Cases

#### Personal Servers ("Your Own Slack")
- Each employee has a server with their name
- You can add channels like `#tasks`, `#notes`, `#standup`
- Others can join to see your channels
- You control who can post vs. view

#### Company-Wide Server ("General")
- Everyone is auto-joined
- Channels: `#general`, `#random`, `#announcements`
- Admins can create/delete channels

#### Aggregation Servers
- Bot-only servers for collecting data
- Channels per data source
- View-only for humans
- Example: `#metrics`, `#alerts`, `#logs`

#### Project Servers
- One server per project/team
- Channels: `#dev`, `#design`, `#testing`
- Project-specific membership

### One-Click Server Creation Flow

1. Click "+" in server strip
2. Modal appears:
   ```
   ┌─────────────────────────┐
   │  Create a Server        │
   │                         │
   │  Name: [____________]   │
   │                         │
   │  Icon: [Choose...]      │
   │                         │
   │  [Cancel]  [Create]     │
   └─────────────────────────┘
   ```
3. Server created with default `#general` channel
4. User is owner and auto-subscribed
5. Server appears in strip immediately

### Latency Considerations

The multi-server architecture should maintain our microsecond-precision latency tracking:

1. **Server routing overhead**: Minimal - just a Map lookup
2. **Subscription management**: O(1) with proper data structures
3. **No additional network hops**: Still single WebSocket connection
4. **RTL measurement**: Unchanged - per-client, not per-channel

Expected impact: < 10 microseconds additional server processing.

### Questions to Resolve

1. **Server discovery**: How do users find/join servers?
   - Invite links?
   - Directory listing?
   - Auto-join company servers?

2. **Default servers**: Should some servers be pre-created?
   - Company-wide "General" server
   - Personal server on first login

3. **Message persistence**: How long to keep messages?
   - In-memory: Session only
   - SQLite: Configurable retention

4. **Cross-server features**:
   - Global search?
   - DMs (separate from servers)?
   - Notifications?

### Files to Create/Modify

**New Files:**
- `comms-app/src/components/ServerStrip.tsx` - Server selector UI
- `comms-app/src/components/ServerCreateModal.tsx` - Create server dialog
- `comms-app/src/types/server.ts` - Server/channel interfaces
- `comms-app/src/contexts/ServerContext.tsx` - Server state management

**Modified Files:**
- `server/src/types/message.ts` - Add serverId/channelId to messages
- `server/src/server/websocket-server.ts` - Routing logic
- `comms-app/src/hooks/useWebSocket.ts` - Subscribe/unsubscribe
- `comms-app/src/components/Sidebar.tsx` - Dynamic channels
- `comms-app/src/App.tsx` - Include ServerStrip
- `comms-app/src/App.css` - Server strip styles

### Estimated Effort

| Phase | Effort | Description |
|-------|--------|-------------|
| Phase 1 | 2-3 hours | Server strip UI (hardcoded) |
| Phase 2 | 4-6 hours | Channel routing on server |
| Phase 3 | 2-3 hours | Dynamic server creation |
| Phase 4 | 4-6 hours | SQLite persistence |
| Phase 5 | 6-8 hours | Permissions system |

**MVP (Phases 1-3): ~8-12 hours**

### Next Steps

1. Approve this architecture
2. Start with Phase 1: Server strip UI
3. Implement Phase 2: Channel routing
4. Iterate based on usage

---

## Appendix: Discord Reference

### Server Strip Styling
- Width: 72px
- Server icon: 48px circle
- Active: White border-radius on left side
- Hover: Slight round-rect, lift effect
- Unread: White dot indicator

### Color Scheme
- Strip background: `#1e1f22` (darker than sidebar)
- Server icon background: `#313338`
- Active indicator: White pill on left
- Hover: Slight brightness increase

### Keyboard Shortcuts (Discord)
- `Ctrl+Alt+Up/Down`: Navigate servers
- `Alt+Up/Down`: Navigate channels
- `Ctrl+K`: Quick switcher
