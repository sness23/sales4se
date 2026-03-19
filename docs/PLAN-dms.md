# Direct Messages (DMs) Implementation Plan

**Date:** 2025-11-01
**Purpose:** Add DM channels with AI assistants (and later, with users)
**Dependencies:** User system (PLAN-users.md)
**Related:** Channel documentation (PLAN-channel-docs.md)

## Overview

Implement a DM (Direct Message) system similar to Discord/Slack, starting with AI assistant DMs. Each DM is a private conversation stored in an append-only YML log file. Users can create multiple AI DMs with different assistants, each with its own persistent conversation history.

## Design Decisions

### 1. DM Architecture
- **DM Channels:** Each DM is a separate channel with a unique ID
- **AI Assistants:** Start with AI-only DMs, add user-to-user DMs later
- **Persistence:** Each DM stored in its own YML log file
- **Immutable Log:** Append-only architecture (no edits/deletes)
- **Unlimited History:** Send full conversation history to AI (manage token limits via truncation)

### 2. AI Assistant Names
- **Name Generation:** Random "cool AI names" from a predefined list
- **Theme:** Names suitable for startup roles (88 names - "Crazy 88s" theme)
- **Examples:**
  - Engineering: "Codex", "Cipher", "Logic"
  - Design: "Palette", "Canvas", "Prism"
  - Marketing: "Pulse", "Echo", "Spark"
  - Operations: "Atlas", "Nexus", "Core"
  - Strategy: "Oracle", "Sage", "Vision"

### 3. DM Channel IDs
- **Format:** `dm-{uuid}` (e.g., `dm-a7f3c8d9-4e2a-4b1e-9c3f-8d7e6f5a4b3c`)
- **Why UUID:** Unique, unpredictable, works for both AI and user DMs

### 4. Storage Structure
```
server/data/dms/
├── dm-a7f3c8d9.../
│   ├── messages.yml       # Append-only message log
│   ├── metadata.yml       # Channel metadata (participants, created date, etc.)
│   └── instructions.md    # AI instructions (see PLAN-channel-docs.md)
├── dm-b8g4d9e0.../
│   ├── messages.yml
│   ├── metadata.yml
│   └── instructions.md
└── ...
```

## Data Structures

### DM Channel Metadata (metadata.yml)
```yaml
id: dm-a7f3c8d9-4e2a-4b1e-9c3f-8d7e6f5a4b3c
type: ai-dm
createdAt: 2025-11-01T05:30:00.000000Z
createdBy: user-123
participants:
  - id: user-123
    type: user
    userName: Alice
  - id: ai-cohere-codex
    type: ai
    aiName: Codex
    model: command-a-03-2025
lastMessageAt: 2025-11-01T06:45:00.000000Z
messageCount: 42
```

### DM Message Log (messages.yml)
```yaml
---
id: msg-001
timestamp: 2025-11-01T05:30:00.000000Z
senderId: user-123
senderName: Alice
senderType: user
content: "Hello Codex! Can you help me with React?"
e2eLatencyUs: 1250
serverProcessingUs: 45
rtlBasedE2EUs: 980
---
id: msg-002
timestamp: 2025-11-01T05:30:01.500000Z
senderId: ai-cohere-codex
senderName: Codex
senderType: ai
content: "Hi Alice! Of course, I'd be happy to help..."
isDraft: false
---
id: msg-003
timestamp: 2025-11-01T05:30:15.200000Z
senderId: user-123
senderName: Alice
senderType: user
content: "How do I use useState?"
e2eLatencyUs: 1180
---
```

### DM List Message Type
```typescript
interface DMListMessage extends BaseMessage {
  type: 'dm-list';
  dms: Array<{
    id: string;                // dm-uuid
    type: 'ai-dm' | 'user-dm';
    participants: Array<{
      id: string;
      type: 'user' | 'ai';
      name: string;
    }>;
    lastMessageAt: string;
    unreadCount?: number;      // Future feature
  }>;
}

interface CreateDMMessage extends BaseMessage {
  type: 'create-dm';
  dmType: 'ai-dm';             // Later: 'user-dm'
  aiName?: string;             // For AI DMs
  targetUserId?: string;       // For user DMs (future)
}

interface CreateDMResponseMessage extends BaseMessage {
  type: 'create-dm-response';
  success: boolean;
  dm?: {
    id: string;
    type: 'ai-dm';
    participants: Array<{ id: string; type: string; name: string }>;
  };
  error?: string;
}

interface SwitchChannelMessage extends BaseMessage {
  type: 'switch-channel';
  channelId: string;           // 'general' or 'dm-uuid'
}

interface ChannelHistoryMessage extends BaseMessage {
  type: 'channel-history';
  channelId: string;
  messages: Array<{
    id: string;
    timestamp: string;
    senderId: string;
    senderName: string;
    senderType: 'user' | 'ai';
    content: string;
    isDraft?: boolean;
  }>;
}
```

## AI Assistant Names

### Categories and Names (88 Total)

**Engineering (12):**
Codex, Cipher, Logic, Binary, Matrix, Syntax, Kernel, Debug, Compile, Vector, Parse, Thread

**Design (10):**
Palette, Canvas, Prism, Sketch, Frame, Pixel, Gradient, Layout, Chrome, Stroke

**Marketing (10):**
Pulse, Echo, Spark, Viral, Brand, Boost, Trend, Launch, Engage, Growth

**Operations (10):**
Atlas, Nexus, Core, Grid, Link, Route, Flow, Hub, Node, Bridge

**Strategy (10):**
Oracle, Sage, Vision, Apex, Summit, Horizon, Quest, Pivot, North, Venture

**Finance (10):**
Ledger, Profit, Asset, Equity, Margin, Prime, Vault, Index, Yield, Capital

**Sales (10):**
Closer, Quota, Deal, Pipeline, Prospect, Pitch, Win, Convert, Revenue, Target

**Product (8):**
Feature, Launch, Roadmap, Beta, Sprint, Ship, Iterate, Build

**Support (8):**
Guide, Helper, Resolve, Assist, Remedy, Answer, Support, Service

**Creative (10):**
Muse, Story, Script, Verse, Prose, Plot, Theme, Arc, Voice, Tempo

### Name Selection Strategy
- Random selection from available names
- Mark name as "in use" to avoid duplicates
- Store name assignment in DM metadata
- Display AI avatar with name initial and color

## Implementation Phases

### Phase 1: Server-Side DM Management

**Files to Create:**
- `server/src/services/dm-manager.ts` - DM CRUD operations
- `server/src/services/ai-names.ts` - AI name generator
- `server/src/utils/yml-logger.ts` - YML append logger utility
- `server/data/dms/` - DM storage directory

**Tasks:**
1. Create DMManager class:
   - `createAIDM(userId, aiName?)` → DM metadata
   - `getDM(dmId)` → DM metadata
   - `listUserDMs(userId)` → DM[]
   - `loadDMMessages(dmId)` → Message[]
   - `appendMessage(dmId, message)` → void
   - `getDMInstructions(dmId)` → string (markdown)
2. Create AI name generator:
   - List of 88 AI names by category
   - `getRandomAIName()` → string
   - Track used names per user
3. Create YML logger utility:
   - `appendYML(filePath, document)` → void
   - Properly format with `---` separator
4. Handle DM message routing in WebSocket server:
   - Route messages to correct DM file
   - Load history when switching channels
   - Send only DM participants' messages

**Example DMManager:**
```typescript
// server/src/services/dm-manager.ts
import * as fs from 'fs';
import * as yaml from 'js-yaml';
import { v4 as uuidv4 } from 'uuid';
import { getRandomAIName } from './ai-names.js';
import { appendYML } from '../utils/yml-logger.js';

export interface DMMetadata {
  id: string;
  type: 'ai-dm' | 'user-dm';
  createdAt: string;
  createdBy: string;
  participants: Array<{
    id: string;
    type: 'user' | 'ai';
    name: string;
  }>;
  lastMessageAt: string;
  messageCount: number;
}

export class DMManager {
  private dmsDir: string;
  private dms: Map<string, DMMetadata> = new Map();

  constructor(dataDir: string = './data') {
    this.dmsDir = `${dataDir}/dms`;
    if (!fs.existsSync(this.dmsDir)) {
      fs.mkdirSync(this.dmsDir, { recursive: true });
    }
    this.loadDMs();
  }

  createAIDM(userId: string, userName: string, aiName?: string): DMMetadata {
    const dmId = `dm-${uuidv4()}`;
    const now = new Date().toISOString();
    const selectedAIName = aiName || getRandomAIName();

    const metadata: DMMetadata = {
      id: dmId,
      type: 'ai-dm',
      createdAt: now,
      createdBy: userId,
      participants: [
        { id: userId, type: 'user', name: userName },
        { id: `ai-cohere-${selectedAIName.toLowerCase()}`, type: 'ai', name: selectedAIName }
      ],
      lastMessageAt: now,
      messageCount: 0,
    };

    // Create DM directory
    const dmDir = `${this.dmsDir}/${dmId}`;
    fs.mkdirSync(dmDir, { recursive: true });

    // Save metadata
    fs.writeFileSync(
      `${dmDir}/metadata.yml`,
      yaml.dump(metadata)
    );

    // Create empty messages file
    fs.writeFileSync(`${dmDir}/messages.yml`, '');

    // Create default instructions
    const instructions = this.getDefaultInstructions(selectedAIName);
    fs.writeFileSync(`${dmDir}/instructions.md`, instructions);

    this.dms.set(dmId, metadata);
    return metadata;
  }

  loadDMMessages(dmId: string): any[] {
    const dmDir = `${this.dmsDir}/${dmId}`;
    const messagesFile = `${dmDir}/messages.yml`;

    if (!fs.existsSync(messagesFile)) {
      return [];
    }

    const content = fs.readFileSync(messagesFile, 'utf-8');
    if (!content.trim()) return [];

    // Parse multi-document YAML
    const documents = yaml.loadAll(content);
    return documents;
  }

  appendMessage(dmId: string, message: any): void {
    const dmDir = `${this.dmsDir}/${dmId}`;
    const messagesFile = `${dmDir}/messages.yml`;

    appendYML(messagesFile, message);

    // Update metadata
    const metadata = this.dms.get(dmId);
    if (metadata) {
      metadata.lastMessageAt = message.timestamp;
      metadata.messageCount++;
      this.saveDMMetadata(dmId, metadata);
    }
  }

  private getDefaultInstructions(aiName: string): string {
    return `# ${aiName} - AI Assistant

You are ${aiName}, a helpful AI assistant in the sales4ce chat system.

## Your Role
- Be helpful, friendly, and concise
- Provide accurate technical information
- Ask clarifying questions when needed
- Admit when you don't know something

## Guidelines
- Keep responses under 200 words unless asked for detail
- Use markdown formatting for clarity
- Provide code examples when relevant
- Focus on the user's specific question

## Context
This is a real-time latency testing framework. Users are testing message delivery performance while also getting AI assistance.
`;
  }

  // ... other methods
}
```

### Phase 2: WebSocket DM Protocol

**Files to Modify:**
- `server/src/server/websocket-server.ts` - Handle DM messages
- `server/src/types/message.ts` - Add DM message types

**Tasks:**
1. Add DMManager to Sales4Server
2. Track current channel per client:
   ```typescript
   interface Client {
     id: string;
     ws: WebSocket;
     connectedAt: string;
     userId?: string;
     userName?: string;
     currentChannel: string; // 'general' or 'dm-uuid'
   }
   ```
3. Handle 'dm-list' request:
   - Get all DMs for user
   - Send dm-list response
4. Handle 'create-dm':
   - Create AI DM with random name
   - Send create-dm-response
   - Send updated dm-list
5. Handle 'switch-channel':
   - Update client.currentChannel
   - Load message history
   - Send channel-history
6. Update message routing:
   - If currentChannel is DM, append to DM messages.yml
   - Only send messages to participants of that DM
   - For AI DMs, trigger AI response
7. Implement AI DM response:
   - Load full conversation history
   - Load instructions.md
   - Send to Cohere with history + instructions
   - Stream response as typing messages
   - Append final message to DM log

### Phase 3: Client-Side DM UI

**Files to Create:**
- `comms-app/src/components/DMList.tsx` - DM list in sidebar
- `comms-app/src/components/CreateDMModal.tsx` - Modal to create new DM

**Files to Modify:**
- `comms-app/src/components/Sidebar.tsx` - Add DM section
- `comms-app/src/App.tsx` - Track current channel, show create DM button
- `comms-app/src/hooks/useWebSocket.ts` - Handle DM messages

**Tasks:**
1. Add DM state to App:
   ```typescript
   const [currentChannel, setCurrentChannel] = useState<string>('general');
   const [dms, setDMs] = useState<DM[]>([]);
   const [showCreateDM, setShowCreateDM] = useState(false);
   ```
2. Update Sidebar:
   - Show "TEXT CHANNELS" section with #general
   - Show "DIRECT MESSAGES" section with DM list
   - Show "+" button to create new DM
3. Create DMList component:
   - List all user's DMs
   - Show AI avatar and name
   - Highlight active DM
   - Click to switch channel
4. Create CreateDMModal:
   - Modal dialog
   - "Create AI Assistant" button
   - Sends 'create-dm' message
   - Closes on success
5. Update useWebSocket:
   - Handle 'dm-list' → update DM state
   - Handle 'create-dm-response' → update DM list, switch to new DM
   - Handle 'switch-channel' → update current channel
   - Handle 'channel-history' → replace messages with history
   - Route outgoing messages to current channel
6. Update MessageInput:
   - Send messages to currentChannel (not always 'general')
7. Update MessageList:
   - Show messages from currentChannel only
   - Clear messages when switching channels

**Example Sidebar with DMs:**
```typescript
// comms-app/src/components/Sidebar.tsx
export function Sidebar({ clientId, isConnected, dms, currentChannel, onSwitchChannel, onCreateDM }) {
  return (
    <div className="sidebar">
      {/* Workspace header */}
      <div className="workspace-header">
        <img src="/doibio.png" alt="Comms Logo" className="workspace-logo" />
        <h2>comms</h2>
      </div>

      {/* User info */}
      <div className="user-info">
        <div className="user-avatar">{clientId?.[clientId.length - 1].toUpperCase()}</div>
        <span className="user-name">{clientId || 'Not connected'}</span>
      </div>

      {/* Text Channels */}
      <div className="channel-section">
        <h3 className="section-header">TEXT CHANNELS</h3>
        <div
          className={`channel-item ${currentChannel === 'general' ? 'active' : ''}`}
          onClick={() => onSwitchChannel('general')}
        >
          <span className="channel-icon">#</span>
          <span className="channel-name">general</span>
        </div>
      </div>

      {/* Direct Messages */}
      <div className="dm-section">
        <div className="section-header-row">
          <h3 className="section-header">DIRECT MESSAGES</h3>
          <button className="add-dm-btn" onClick={onCreateDM} title="Create AI Assistant">
            +
          </button>
        </div>
        {dms.map(dm => {
          const aiParticipant = dm.participants.find(p => p.type === 'ai');
          return (
            <div
              key={dm.id}
              className={`dm-item ${currentChannel === dm.id ? 'active' : ''}`}
              onClick={() => onSwitchChannel(dm.id)}
            >
              <div className="dm-avatar">
                {aiParticipant?.name?.[0].toUpperCase() || 'A'}
              </div>
              <span className="dm-name">{aiParticipant?.name || 'AI'}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

### Phase 4: AI Response Integration

**Tasks:**
1. When user sends message in AI DM:
   - Append user message to messages.yml
   - Load full conversation history
   - Load instructions.md
   - Build Cohere prompt: instructions + history
   - Stream AI response
   - Broadcast typing messages to DM participants only
   - Append final AI message to messages.yml
2. Token management:
   - If history exceeds ~30k tokens, truncate oldest messages
   - Keep at least last 10 messages for context
3. Error handling:
   - If Cohere fails, send error message to DM
   - Log error to server

### Phase 5: Styling & Polish

**Tasks:**
1. Add DM section styles to App.css:
   - Purple gradient for DM items
   - Active state highlight
   - Add DM button hover effect
   - AI avatar circles with gradient
2. Add CreateDMModal styles:
   - Modal overlay
   - Modal card with purple theme
   - Close button
3. Add channel header update:
   - Show "# general" or "@ AI Name"
   - Update breadcrumb trail
4. Add empty states:
   - "No DMs yet" message
   - "Create your first AI assistant"

## Testing Plan

### Unit Tests
1. DMManager:
   - Create AI DM
   - Load messages
   - Append message
   - Get DM metadata
2. AI name generator:
   - Random selection
   - No duplicates for same user
   - All 88 names available

### Integration Tests
1. Create DM flow:
   - Send create-dm → receive dm-list with new DM
   - Switch to new DM → receive empty history
   - Send message in DM → receive AI response
2. Message persistence:
   - Send message → check messages.yml contains message
   - Restart server → check messages still loaded
3. Multiple DMs:
   - Create 3 DMs with different AIs
   - Send messages to each
   - Verify messages don't cross channels

### Manual Testing
1. Create new AI DM
2. Chat with AI, verify responses
3. Create second AI DM
4. Switch between DMs, verify separate histories
5. Refresh page, verify DMs persist
6. Send message in #general, verify not in DM
7. Open second browser, verify DMs are per-user

## Migration Strategy

### Existing Data
- Keep #general channel as-is
- DMs are new feature, no migration needed

### Future: User-to-User DMs
- Add 'user-dm' type
- Update create-dm to accept targetUserId
- Support 2+ participants
- Add typing indicators per user
- Add read receipts (optional)

## Success Criteria

- [ ] Users can create AI DMs from sidebar
- [ ] Each DM has unique AI with random name
- [ ] Messages persist in YML log files
- [ ] Switching channels loads correct history
- [ ] AI responds in DMs with full context
- [ ] Multiple DMs work independently
- [ ] DM list shows all user's DMs
- [ ] #general channel still works as before
- [ ] Latency measurements work in DMs
- [ ] Can create up to 88 AI DMs (one per name)

## Timeline Estimate

- Phase 1 (Server DM Management): 3-4 hours
- Phase 2 (WebSocket Protocol): 2-3 hours
- Phase 3 (Client UI): 3-4 hours
- Phase 4 (AI Integration): 2 hours
- Phase 5 (Styling): 1-2 hours
- Testing & Polish: 2 hours

**Total: 13-17 hours**

## Next Steps

After DMs are complete:
1. Add channel documentation (see PLAN-channel-docs.md)
2. Add user-to-user DMs
3. Add unread badges
4. Add DM search
5. Add DM archiving
