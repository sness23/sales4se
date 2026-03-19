# Channel Documentation System Implementation Plan

**Date:** 2025-11-01
**Purpose:** Add editable markdown instruction files for channels and DMs
**Dependencies:** User system (PLAN-users.md), DMs (PLAN-dms.md)
**Future:** Document editor for rich editing

## Overview

Each channel (including #general and DM channels) has an associated `instructions.md` markdown file that defines:
- For **#general**: Channel purpose, guidelines, topic
- For **AI DMs**: System prompt, personality, expertise, constraints

These files are:
- **Editable** by users (simple text editor for now, rich editor later)
- **Persisted** on disk in the channel's directory
- **Sent to AI** as system context (for AI channels)
- **Displayed** to users (as channel description)

## Design Decisions

### 1. File Storage Structure
```
server/data/
├── channels/
│   └── general/
│       ├── messages.yml        # Message history (future)
│       └── instructions.md     # Channel instructions
└── dms/
    ├── dm-a7f3c8d9.../
    │   ├── messages.yml
    │   ├── metadata.yml
    │   └── instructions.md     # AI system prompt
    └── dm-b8g4d9e0.../
        ├── messages.yml
        ├── metadata.yml
        └── instructions.md
```

### 2. Default Templates

**#general Channel:**
```markdown
# General Chat

Welcome to the general channel! This is the main discussion area for the sales4ce community.

## Purpose
- General discussions about sales4ce
- Testing latency measurements
- Asking questions
- Sharing findings

## Guidelines
- Be respectful and helpful
- Stay on topic
- Use code blocks for code snippets
- Ask questions freely

## Latency Testing
This channel is used for testing real-time message delivery performance. All messages are measured in microseconds for latency analysis.
```

**AI DM Template:**
```markdown
# {AI_NAME} - AI Assistant

You are {AI_NAME}, a helpful AI assistant in the sales4ce chat system.

## Your Role
- Be helpful, friendly, and concise
- Provide accurate technical information
- Ask clarifying questions when needed
- Admit when you don't know something

## Personality
- Professional yet approachable
- Patient and encouraging
- Detail-oriented
- Creative problem solver

## Expertise
- Software engineering and architecture
- Web development (React, TypeScript, Node.js)
- Latency optimization and performance
- Real-time communication systems

## Guidelines
- Keep responses under 200 words unless asked for detail
- Use markdown formatting for clarity
- Provide code examples when relevant
- Focus on the user's specific question
- Admit uncertainty rather than guessing

## Context
This is a real-time latency testing framework called sales4ce. Users are measuring message delivery performance (microsecond precision) while getting AI assistance.
```

### 3. Editing Workflow
**Phase 1 (Simple):**
1. Click "Edit Instructions" button in channel header
2. Show modal with textarea containing markdown
3. User edits markdown
4. Click "Save" → send to server
5. Server writes to instructions.md file
6. AI uses new instructions immediately

**Phase 2 (Rich Editor - Future):**
1. Click "Edit Instructions" button
2. Show rich markdown editor (e.g., react-markdown-editor)
3. Live preview of rendered markdown
4. Syntax highlighting
5. Insert code blocks, tables, etc.
6. Save to server

## Data Structures

### Message Types
```typescript
interface GetChannelInstructionsMessage extends BaseMessage {
  type: 'get-channel-instructions';
  channelId: string;
}

interface ChannelInstructionsMessage extends BaseMessage {
  type: 'channel-instructions';
  channelId: string;
  instructions: string;        // Markdown content
}

interface UpdateChannelInstructionsMessage extends BaseMessage {
  type: 'update-channel-instructions';
  channelId: string;
  instructions: string;        // New markdown content
}

interface UpdateChannelInstructionsResponseMessage extends BaseMessage {
  type: 'update-channel-instructions-response';
  success: boolean;
  channelId: string;
  error?: string;
}
```

### Channel Metadata Update
```typescript
// Add to channel metadata
interface ChannelMetadata {
  id: string;
  type: 'text' | 'ai-dm' | 'user-dm';
  name: string;
  instructionsFile: string;    // Path to instructions.md
  instructionsUpdatedAt: string;
  instructionsUpdatedBy: string;
}
```

## Implementation Phases

### Phase 1: Server-Side Instruction Management

**Files to Create:**
- `server/src/services/channel-manager.ts` - Channel CRUD operations

**Files to Modify:**
- `server/src/services/dm-manager.ts` - Add getInstructions(), updateInstructions()
- `server/src/server/websocket-server.ts` - Handle instruction messages

**Tasks:**
1. Create ChannelManager class:
   - `getChannelInstructions(channelId)` → string
   - `updateChannelInstructions(channelId, instructions)` → void
   - `createDefaultInstructions(channelId, channelType)` → void
   - `ensureChannelDirectory(channelId)` → void
2. Update DMManager:
   - Add `getInstructions(dmId)` method
   - Add `updateInstructions(dmId, instructions)` method
   - Create instructions.md on DM creation (already planned)
3. Handle WebSocket messages:
   - 'get-channel-instructions' → load file, send response
   - 'update-channel-instructions' → validate, write file, send response
4. Create #general channel structure:
   - Create `data/channels/general/` directory
   - Create default `instructions.md`
5. Update AI response generation:
   - Load instructions.md for DM
   - Prepend instructions to Cohere prompt
   - Use instructions as system context

**Example ChannelManager:**
```typescript
// server/src/services/channel-manager.ts
import * as fs from 'fs';
import * as path from 'path';

export class ChannelManager {
  private channelsDir: string;

  constructor(dataDir: string = './data') {
    this.channelsDir = `${dataDir}/channels`;
    if (!fs.existsSync(this.channelsDir)) {
      fs.mkdirSync(this.channelsDir, { recursive: true });
    }
    this.ensureGeneralChannel();
  }

  private ensureGeneralChannel(): void {
    const generalDir = `${this.channelsDir}/general`;
    if (!fs.existsSync(generalDir)) {
      fs.mkdirSync(generalDir, { recursive: true });
    }

    const instructionsPath = `${generalDir}/instructions.md`;
    if (!fs.existsSync(instructionsPath)) {
      const defaultInstructions = this.getDefaultGeneralInstructions();
      fs.writeFileSync(instructionsPath, defaultInstructions);
    }
  }

  getChannelInstructions(channelId: string): string {
    const instructionsPath = this.getInstructionsPath(channelId);

    if (!fs.existsSync(instructionsPath)) {
      // Create default instructions
      const defaultInstructions = this.getDefaultInstructions(channelId);
      this.updateChannelInstructions(channelId, defaultInstructions);
      return defaultInstructions;
    }

    return fs.readFileSync(instructionsPath, 'utf-8');
  }

  updateChannelInstructions(channelId: string, instructions: string): void {
    const instructionsPath = this.getInstructionsPath(channelId);
    const channelDir = path.dirname(instructionsPath);

    // Ensure directory exists
    if (!fs.existsSync(channelDir)) {
      fs.mkdirSync(channelDir, { recursive: true });
    }

    fs.writeFileSync(instructionsPath, instructions, 'utf-8');
  }

  private getInstructionsPath(channelId: string): string {
    if (channelId === 'general') {
      return `${this.channelsDir}/general/instructions.md`;
    } else if (channelId.startsWith('dm-')) {
      // DM instructions are in dms directory
      return `${this.channelsDir}/../dms/${channelId}/instructions.md`;
    } else {
      throw new Error(`Unknown channel type: ${channelId}`);
    }
  }

  private getDefaultGeneralInstructions(): string {
    return `# General Chat

Welcome to the general channel! This is the main discussion area for the sales4ce community.

## Purpose
- General discussions about sales4ce
- Testing latency measurements
- Asking questions
- Sharing findings

## Guidelines
- Be respectful and helpful
- Stay on topic
- Use code blocks for code snippets
- Ask questions freely

## Latency Testing
This channel is used for testing real-time message delivery performance. All messages are measured in microseconds for latency analysis.
`;
  }

  private getDefaultInstructions(channelId: string): string {
    if (channelId === 'general') {
      return this.getDefaultGeneralInstructions();
    }
    // DMs have their own default instructions (handled by DMManager)
    return '';
  }
}
```

### Phase 2: WebSocket Protocol

**Files to Modify:**
- `server/src/server/websocket-server.ts`
- `server/src/types/message.ts`

**Tasks:**
1. Add ChannelManager to Sales4Server
2. Handle 'get-channel-instructions':
   ```typescript
   const instructions = this.channelManager.getChannelInstructions(message.channelId);
   // Send channel-instructions response
   ```
3. Handle 'update-channel-instructions':
   ```typescript
   // Validate user has permission (later: check if user is admin)
   this.channelManager.updateChannelInstructions(message.channelId, message.instructions);
   // Send update-channel-instructions-response
   // Broadcast to all users in channel that instructions changed
   ```
4. Update AI response generation:
   ```typescript
   // In handleAICommand for DMs
   const instructions = this.channelManager.getChannelInstructions(dmId);
   const history = this.buildChatHistory(dmId);

   const stream = await this.cohere.chatStream({
     model: this.AI_MODEL,
     messages: [
       {
         role: 'system',
         content: instructions  // Use instructions as system prompt
       },
       {
         role: 'user',
         content: history
       }
     ]
   });
   ```

### Phase 3: Client-Side Instructions UI

**Files to Create:**
- `comms-app/src/components/InstructionsModal.tsx` - Modal for viewing/editing
- `comms-app/src/components/InstructionsViewer.tsx` - Read-only markdown viewer

**Files to Modify:**
- `comms-app/src/App.tsx` - Add instructions modal state
- `comms-app/src/components/ChannelHeader.tsx` - Add "View Instructions" button
- `comms-app/src/hooks/useWebSocket.ts` - Handle instruction messages

**Tasks:**
1. Add instructions state:
   ```typescript
   const [showInstructions, setShowInstructions] = useState(false);
   const [currentInstructions, setCurrentInstructions] = useState('');
   ```
2. Add "View Instructions" button to channel header:
   - Shows document icon (📄)
   - Tooltip: "View channel instructions"
   - Sends 'get-channel-instructions' on click
3. Create InstructionsModal:
   - Modal overlay
   - View mode: Render markdown with ReactMarkdown
   - Edit mode: Textarea with markdown
   - Toggle between view/edit with button
   - Save button sends 'update-channel-instructions'
4. Update useWebSocket:
   - Handle 'channel-instructions' → update state
   - Handle 'update-channel-instructions-response' → show success/error
5. Add keyboard shortcut:
   - Ctrl+Shift+I → Toggle instructions modal

**Example InstructionsModal:**
```typescript
// comms-app/src/components/InstructionsModal.tsx
import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

interface InstructionsModalProps {
  channelId: string;
  channelName: string;
  instructions: string;
  onClose: () => void;
  onSave: (instructions: string) => void;
}

export function InstructionsModal({
  channelId,
  channelName,
  instructions,
  onClose,
  onSave
}: InstructionsModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedInstructions, setEditedInstructions] = useState(instructions);

  useEffect(() => {
    setEditedInstructions(instructions);
  }, [instructions]);

  const handleSave = () => {
    onSave(editedInstructions);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedInstructions(instructions);
    setIsEditing(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card instructions-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            {channelId === 'general' ? '#' : '@'} {channelName} - Instructions
          </h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="modal-actions">
          {!isEditing && (
            <button className="edit-btn" onClick={() => setIsEditing(true)}>
              ✏️ Edit
            </button>
          )}
          {isEditing && (
            <>
              <button className="save-btn" onClick={handleSave}>
                💾 Save
              </button>
              <button className="cancel-btn" onClick={handleCancel}>
                Cancel
              </button>
            </>
          )}
        </div>

        <div className="modal-content">
          {isEditing ? (
            <textarea
              className="instructions-editor"
              value={editedInstructions}
              onChange={(e) => setEditedInstructions(e.target.value)}
              placeholder="Enter channel instructions in markdown..."
              autoFocus
            />
          ) : (
            <div className="instructions-viewer markdown-content">
              <ReactMarkdown>{instructions}</ReactMarkdown>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
```

### Phase 4: Styling & Polish

**Tasks:**
1. Add modal styles to App.css:
   - Modal overlay with backdrop
   - Modal card with purple theme
   - Instructions viewer with markdown styles
   - Textarea editor with monospace font
   - Edit/Save/Cancel button styles
2. Add instructions button to channel header:
   - Document icon (📄)
   - Purple gradient on hover
   - Tooltip
3. Add keyboard shortcut indicator:
   - Show "Ctrl+Shift+I" in tooltip

### Phase 5: Future - Rich Editor

**Later Enhancement:**
1. Install rich markdown editor:
   ```bash
   npm install react-markdown-editor-lite
   npm install react-markdown
   ```
2. Replace textarea with rich editor:
   - Live preview
   - Toolbar for formatting
   - Insert code blocks
   - Insert tables
   - Insert images (later)
3. Add syntax highlighting for code blocks
4. Add auto-save (save on blur/change)

## Testing Plan

### Unit Tests
1. ChannelManager:
   - Get instructions for existing channel
   - Create default instructions for new channel
   - Update instructions
   - Validate file write
2. DMManager:
   - Get DM instructions
   - Update DM instructions
   - Validate template substitution

### Integration Tests
1. Get instructions flow:
   - Send 'get-channel-instructions' → receive 'channel-instructions'
   - Verify instructions match file contents
2. Update instructions flow:
   - Send 'update-channel-instructions' → receive success response
   - Verify file updated on disk
   - Send 'get-channel-instructions' → receive updated content
3. AI with custom instructions:
   - Update DM instructions with specific personality
   - Send message to AI
   - Verify AI response matches new instructions

### Manual Testing
1. View #general instructions
2. Edit #general instructions, save
3. Verify changes persist after refresh
4. Create AI DM, view default instructions
5. Edit AI DM instructions to be more playful
6. Chat with AI, verify personality changed
7. Create second AI DM, verify has default instructions
8. Switch channels, verify each has separate instructions

## Migration Strategy

### Existing Channels
- Create `data/channels/general/` on first run
- Generate default instructions.md
- Existing DMs get default instructions on access

### Backward Compatibility
- If instructions.md missing, create from template
- No breaking changes to message protocol

## Success Criteria

- [ ] Each channel has instructions.md file
- [ ] Users can view channel instructions
- [ ] Users can edit channel instructions
- [ ] Instructions persist to disk
- [ ] AI DMs use instructions as system prompt
- [ ] Changes to instructions immediately affect AI
- [ ] #general has appropriate default instructions
- [ ] AI DMs have appropriate default templates
- [ ] Modal UI matches app theme
- [ ] Ctrl+Shift+I opens instructions modal

## Timeline Estimate

- Phase 1 (Server Management): 2 hours
- Phase 2 (WebSocket Protocol): 1 hour
- Phase 3 (Client UI): 3 hours
- Phase 4 (Styling): 1 hour
- Phase 5 (Future): 4-6 hours (later)
- Testing: 1 hour

**Total (Phases 1-4): 8 hours**
**Total (All phases): 12-14 hours**

## Future Enhancements

### Rich Markdown Editor
- Install `react-markdown-editor-lite` or similar
- Live preview panel
- Formatting toolbar
- Code block insertion with syntax picker
- Table builder
- Image upload support

### Templates Library
- Pre-made templates for different AI personalities
- "Coding Mentor", "Creative Writer", "Data Analyst", etc.
- Template selector on DM creation
- User can customize templates

### Version History
- Track changes to instructions.md
- Show diff of changes
- Revert to previous version
- Append changes to instructions-history.yml

### Permissions
- Admin-only editing for #general
- DM creator can always edit
- Share DM with editing rights

### AI Instruction Testing
- "Test Prompt" button
- Send sample message to AI with current instructions
- See response without saving to history
- Iterate on instructions before committing

## Conclusion

Channel documentation provides a flexible way to customize AI behavior and communicate channel purpose. Starting with simple markdown editing, this foundation enables future enhancements like rich editors, templates, and version control.
