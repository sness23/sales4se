# PLAN: Blue Channels - Live Visitor Chat System

**Status:** Planning
**Created:** 2025-10-23
**Goal:** Real-time visitor tracking and live chat between contact-app visitors and admin users

## Overview

Transform the contact-app into a live chat system where admins can monitor active visitors in real-time and initiate conversations directly from the comms-app. Visitors will see a classic support chat popup when an admin reaches out.

## User Stories

### Admin (comms-app)
1. As an admin, I want to see all active contact-app visitors in a "Contacts" section
2. As an admin, I want to see visitor metadata (name, email, company, current page, time on site)
3. As an admin, I want to click on a visitor to open their conversation
4. As an admin, I want to send messages to a visitor before they submit the form
5. As an admin, I want to see typing indicators when a visitor is typing
6. As an admin, I want notifications when visitors submit their phone number

### Visitor (contact-app)
1. As a visitor, I want to browse the contact page without interruption
2. As a visitor, I want a chat popup to appear when an admin messages me
3. As a visitor, I want to see who I'm chatting with (admin name + avatar)
4. As a visitor, I want typing indicators when admin is typing
5. As a visitor, I want my form data to sync with the chat conversation
6. As a visitor, I want the chat to persist if I refresh the page

## Architecture

### 1. Session Management (Backend)

**Already exists in `src/api.ts`:**
- `visitorSessions` Map tracks socketId → session data
- Sessions created on WebSocket connection
- Session data includes: id, socketId, ipAddress, userAgent, pageUrl, connectedAt, name, email, phone, company

**Enhancements needed:**
- Add `status` field: 'browsing', 'chatting', 'submitted', 'disconnected'
- Add `lastActivity` timestamp
- Add `messages` array for chat history
- Add `unreadCount` for admin notifications
- Broadcast session updates to all connected admins

### 2. Channel Naming Convention

Use prefix `vis_` for visitor channels (matches existing session ID format):
- Session ID: `vis_01hmexz5kz2q9w3n0y7g8r6ktb`
- Channel ID: Same as session ID
- Channel name: Visitor's name or "Visitor #1234" (last 4 chars of ID)

### 3. WebSocket Message Types

**New message types:**

```typescript
// Server → Admin (comms-app)
{
  type: 'visitor:connected',
  session: {
    id: 'vis_...',
    name: string | null,
    email: string | null,
    company: string | null,
    phone: string | null,
    pageUrl: string,
    userAgent: string,
    ipAddress: string,
    connectedAt: string,
    lastActivity: string,
    status: 'browsing' | 'chatting' | 'submitted' | 'disconnected',
    unreadCount: number
  }
}

{
  type: 'visitor:disconnected',
  sessionId: 'vis_...'
}

{
  type: 'visitor:typing',
  sessionId: 'vis_...',
  isTyping: boolean
}

{
  type: 'visitor:updated',
  sessionId: 'vis_...',
  updates: {
    name?: string,
    email?: string,
    phone?: string,
    company?: string,
    status?: string
  }
}

// Admin → Visitor (contact-app)
{
  type: 'admin:message',
  sessionId: 'vis_...',
  message: {
    id: string,
    author: 'admin',
    author_name: string,
    text: string,
    timestamp: string
  }
}

{
  type: 'admin:typing',
  sessionId: 'vis_...',
  isTyping: boolean
}

// Visitor → Admin (contact-app → server)
{
  type: 'visitor:message',
  text: string
}

{
  type: 'visitor:typing',
  isTyping: boolean
}
```

### 4. Database Schema

**Update channels.db to include visitor sessions:**

```sql
-- Visitor sessions table
CREATE TABLE IF NOT EXISTS visitor_sessions (
  id TEXT PRIMARY KEY,
  socket_id TEXT,
  name TEXT,
  email TEXT,
  phone TEXT,
  company TEXT,
  page_url TEXT,
  user_agent TEXT,
  ip_address TEXT,
  connected_at TEXT NOT NULL,
  disconnected_at TEXT,
  last_activity TEXT NOT NULL,
  status TEXT DEFAULT 'browsing',
  unread_count INTEGER DEFAULT 0
);

-- Visitor messages table
CREATE TABLE IF NOT EXISTS visitor_messages (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  author TEXT NOT NULL,  -- 'visitor' or 'admin'
  author_name TEXT NOT NULL,
  text TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  FOREIGN KEY (session_id) REFERENCES visitor_sessions(id)
);

CREATE INDEX IF NOT EXISTS idx_visitor_messages_session
  ON visitor_messages(session_id, timestamp);
```

## Implementation Plan

### Phase 1: Backend - Session Broadcasting (src/api.ts)

**Files to modify:**
- `src/api.ts`

**Changes:**

1. **Enhance visitor session creation** (lines 2590-2640)
   - Add `status: 'browsing'`
   - Add `lastActivity: now`
   - Add `messages: []`
   - Add `unreadCount: 0`

2. **Broadcast visitor connection to all admins**
   ```typescript
   broadcast({
     type: 'visitor:connected',
     session: {
       id: sessionId,
       name: null,
       email: null,
       phone: null,
       company: null,
       pageUrl,
       userAgent,
       ipAddress,
       connectedAt: now,
       lastActivity: now,
       status: 'browsing',
       unreadCount: 0
     }
   });
   ```

3. **Handle visitor:message**
   - Store message in session.messages array
   - Broadcast to all admins
   - Increment unreadCount

4. **Handle admin:message**
   - Find visitor session by sessionId
   - Send message only to that visitor's WebSocket
   - Store in session.messages array
   - Set status to 'chatting'

5. **Handle visitor:typing**
   - Broadcast to all admins with sessionId

6. **Handle visitor:update** (existing code)
   - Also broadcast session update to admins
   - If phone submitted, set status to 'submitted'

7. **Handle disconnect**
   - Set status to 'disconnected'
   - Broadcast visitor:disconnected

8. **New API endpoint: GET /api/visitor-sessions**
   ```typescript
   app.get("/api/visitor-sessions", (req, res) => {
     const sessions = Array.from(visitorSessions.values());
     res.json({ sessions });
   });
   ```

9. **New API endpoint: GET /api/visitor-sessions/:id/messages**
   ```typescript
   app.get("/api/visitor-sessions/:id/messages", (req, res) => {
     const session = visitorSessions.get(req.params.id);
     if (!session) return res.status(404).json({ error: 'Session not found' });
     res.json({ messages: session.messages || [] });
   });
   ```

10. **New API endpoint: POST /api/visitor-sessions/:id/messages**
    ```typescript
    app.post("/api/visitor-sessions/:id/messages", (req, res) => {
      const { text, author, author_name } = req.body;
      const session = visitorSessions.get(req.params.id);

      if (!session) return res.status(404).json({ error: 'Session not found' });

      const message = {
        id: `msg_${ulid()}`,
        author,
        author_name,
        text,
        timestamp: new Date().toISOString()
      };

      if (!session.messages) session.messages = [];
      session.messages.push(message);

      // Send to visitor via WebSocket
      const visitorWs = Array.from(clients).find(
        (client: any) => client.socketId === session.socketId
      );

      if (visitorWs && visitorWs.readyState === WebSocket.OPEN) {
        visitorWs.send(JSON.stringify({
          type: 'admin:message',
          message
        }));
      }

      res.json({ message });
    });
    ```

### Phase 2: Frontend - Contacts Section (comms-app)

**Files to modify:**
- `comms-app/src/App.tsx`
- `comms-app/src/App.css`

**Changes:**

1. **Add state for visitor sessions**
   ```typescript
   const [visitorSessions, setVisitorSessions] = useState<VisitorSession[]>([])
   const [selectedVisitorId, setSelectedVisitorId] = useState<string | null>(null)
   ```

2. **Add interface for VisitorSession**
   ```typescript
   interface VisitorSession {
     id: string
     name: string | null
     email: string | null
     phone: string | null
     company: string | null
     pageUrl: string
     userAgent: string
     ipAddress: string
     connectedAt: string
     lastActivity: string
     status: 'browsing' | 'chatting' | 'submitted' | 'disconnected'
     unreadCount: number
   }
   ```

3. **Fetch visitor sessions on mount**
   ```typescript
   useEffect(() => {
     fetch('http://localhost:9600/api/visitor-sessions')
       .then(res => res.json())
       .then(data => setVisitorSessions(data.sessions))
       .catch(err => console.error('Failed to fetch visitor sessions:', err))
   }, [])
   ```

4. **Handle WebSocket messages for visitors**
   ```typescript
   // In ws.onmessage handler
   if (data.type === 'visitor:connected') {
     setVisitorSessions(prev => [...prev, data.session])
   } else if (data.type === 'visitor:disconnected') {
     setVisitorSessions(prev =>
       prev.map(s => s.id === data.sessionId
         ? { ...s, status: 'disconnected' }
         : s
       )
     )
   } else if (data.type === 'visitor:updated') {
     setVisitorSessions(prev =>
       prev.map(s => s.id === data.sessionId
         ? { ...s, ...data.updates }
         : s
       )
     )
   } else if (data.type === 'visitor:message') {
     // Increment unread count if not viewing this visitor
     setVisitorSessions(prev =>
       prev.map(s => s.id === data.sessionId
         ? { ...s, unreadCount: selectedVisitorId === s.id ? 0 : s.unreadCount + 1 }
         : s
       )
     )
   }
   ```

5. **Add Contacts section to sidebar** (after AIs section)
   ```tsx
   {/* Contacts Section */}
   <div className="sidebar-section">
     <div className="sidebar-section-header">
       <span className="section-title">👤 Contacts</span>
       <span className="section-count">{visitorSessions.filter(s => s.status !== 'disconnected').length}</span>
     </div>
     <div className="sidebar-items">
       {visitorSessions
         .filter(s => s.status !== 'disconnected')
         .sort((a, b) => new Date(b.lastActivity).getTime() - new Date(a.lastActivity).getTime())
         .map(session => (
           <div
             key={session.id}
             className={`sidebar-item ${selectedVisitorId === session.id ? 'active' : ''}`}
             onClick={() => handleVisitorClick(session.id)}
           >
             <span className="channel-icon">
               {session.status === 'chatting' ? '💬' :
                session.status === 'submitted' ? '✅' :
                '👁️'}
             </span>
             <span className="channel-name">
               {session.name || `Visitor ${session.id.slice(-4)}`}
             </span>
             {session.unreadCount > 0 && (
               <span className="unread-badge">{session.unreadCount}</span>
             )}
             <span className="session-status">
               {formatTimeAgo(session.lastActivity)}
             </span>
           </div>
         ))}
     </div>
   </div>
   ```

6. **Handle visitor click**
   ```typescript
   const handleVisitorClick = (sessionId: string) => {
     setSelectedVisitorId(sessionId)
     setSelectedChannelType('visitor')
     setSelectedChannel(null)

     // Clear unread count
     setVisitorSessions(prev =>
       prev.map(s => s.id === sessionId ? { ...s, unreadCount: 0 } : s)
     )

     // Fetch visitor messages
     fetch(`http://localhost:9600/api/visitor-sessions/${sessionId}/messages`)
       .then(res => res.json())
       .then(data => setChannelMessages(data.messages))
       .catch(err => console.error('Failed to fetch visitor messages:', err))
   }
   ```

7. **Render visitor conversation view**
   ```tsx
   {selectedChannelType === 'visitor' && selectedVisitorId && (
     <div className="visitor-conversation">
       <div className="visitor-header">
         {/* Visitor metadata */}
       </div>
       <div className="messages-container">
         {/* Messages */}
       </div>
       <div className="message-input-container">
         {/* Chat input */}
       </div>
     </div>
   )}
   ```

### Phase 3: Frontend - Chat Widget (contact-app)

**New files:**
- `contact-app/src/components/ChatWidget.tsx`
- `contact-app/src/components/ChatWidget.css`

**ChatWidget.tsx:**
```typescript
import { useState, useEffect, useRef } from 'react'
import './ChatWidget.css'

interface Message {
  id: string
  author: 'visitor' | 'admin'
  author_name: string
  text: string
  timestamp: string
}

interface ChatWidgetProps {
  isOpen: boolean
  onClose: () => void
  messages: Message[]
  onSendMessage: (text: string) => void
  isConnected: boolean
}

export function ChatWidget({ isOpen, onClose, messages, onSendMessage, isConnected }: ChatWidgetProps) {
  const [inputText, setInputText] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputText.trim() || !isConnected) return

    onSendMessage(inputText.trim())
    setInputText('')
  }

  if (!isOpen) return null

  return (
    <div className="chat-widget">
      <div className="chat-header">
        <div className="chat-header-info">
          <span className="chat-title">💬 Chat with us</span>
          <span className={`chat-status ${isConnected ? 'online' : 'offline'}`}>
            {isConnected ? 'Online' : 'Connecting...'}
          </span>
        </div>
        <button className="chat-close" onClick={onClose}>×</button>
      </div>

      <div className="chat-messages">
        {messages.map((msg) => (
          <div key={msg.id} className={`chat-message ${msg.author}`}>
            <div className="chat-message-author">{msg.author_name}</div>
            <div className="chat-message-text">{msg.text}</div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form className="chat-input-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Type a message..."
          className="chat-input"
          disabled={!isConnected}
        />
        <button type="submit" className="chat-send" disabled={!isConnected || !inputText.trim()}>
          Send
        </button>
      </form>
    </div>
  )
}
```

**ChatWidget.css:**
```css
.chat-widget {
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 380px;
  height: 550px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  z-index: 1000;
  animation: slideUp 0.3s ease-out;
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.chat-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 16px;
  border-radius: 12px 12px 0 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chat-header-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.chat-title {
  font-weight: 600;
  font-size: 16px;
}

.chat-status {
  font-size: 12px;
  opacity: 0.9;
}

.chat-status.online::before {
  content: '●';
  color: #00ff00;
  margin-right: 4px;
}

.chat-status.offline::before {
  content: '●';
  color: #ff6b6b;
  margin-right: 4px;
}

.chat-close {
  background: transparent;
  border: none;
  color: white;
  font-size: 28px;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background 0.2s;
}

.chat-close:hover {
  background: rgba(255, 255, 255, 0.2);
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  background: #f5f5f5;
}

.chat-message {
  margin-bottom: 12px;
  max-width: 80%;
}

.chat-message.visitor {
  margin-left: auto;
}

.chat-message.admin {
  margin-right: auto;
}

.chat-message-author {
  font-size: 11px;
  font-weight: 600;
  margin-bottom: 4px;
  opacity: 0.7;
}

.chat-message.visitor .chat-message-author {
  text-align: right;
}

.chat-message-text {
  background: white;
  padding: 10px 14px;
  border-radius: 12px;
  line-height: 1.4;
}

.chat-message.visitor .chat-message-text {
  background: #667eea;
  color: white;
  border-radius: 12px 12px 0 12px;
}

.chat-message.admin .chat-message-text {
  background: white;
  border-radius: 12px 12px 12px 0;
}

.chat-input-form {
  display: flex;
  gap: 8px;
  padding: 16px;
  background: white;
  border-radius: 0 0 12px 12px;
  border-top: 1px solid #e0e0e0;
}

.chat-input {
  flex: 1;
  border: 1px solid #e0e0e0;
  border-radius: 20px;
  padding: 10px 16px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.chat-input:focus {
  border-color: #667eea;
}

.chat-send {
  background: #667eea;
  color: white;
  border: none;
  border-radius: 20px;
  padding: 10px 20px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.chat-send:hover:not(:disabled) {
  background: #5568d3;
}

.chat-send:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
```

**Integrate into contact-app/src/App.tsx:**

1. **Add state**
   ```typescript
   const [chatOpen, setChatOpen] = useState(false)
   const [chatMessages, setChatMessages] = useState<Message[]>([])
   ```

2. **Handle admin:message from WebSocket**
   ```typescript
   if (data.type === 'admin:message') {
     setChatMessages(prev => [...prev, data.message])
     setChatOpen(true) // Auto-open chat
   }
   ```

3. **Handle sending visitor messages**
   ```typescript
   const handleSendChatMessage = (text: string) => {
     sendMessage({
       type: 'visitor:message',
       text
     })
   }
   ```

4. **Render ChatWidget**
   ```tsx
   <ChatWidget
     isOpen={chatOpen}
     onClose={() => setChatOpen(false)}
     messages={chatMessages}
     onSendMessage={handleSendChatMessage}
     isConnected={isConnected}
   />
   ```

### Phase 4: Update #general Notification Link

**Files to modify:**
- `contact-app/src/App.tsx`

**Changes:**

Update the notification message to include session ID in the link:

```typescript
const message = `📞 **New Contact Request**
Phone: ${formData.phone}${formData.name ? `\nName: ${formData.name}` : ''}${formData.email ? `\nEmail: ${formData.email}` : ''}${formData.company ? `\nCompany: ${formData.company}` : ''}${formData.message ? `\nMessage: ${formData.message}` : ''}
Time: ${timestamp}
Session ID: ${sessionId}
🔗 [View Conversation](http://local.comms.doi.bio/?visitor=${sessionId})`
```

**comms-app changes:**

Handle URL parameter to auto-select visitor:

```typescript
useEffect(() => {
  const params = new URLSearchParams(window.location.search)
  const visitorId = params.get('visitor')

  if (visitorId) {
    handleVisitorClick(visitorId)
  }
}, [])
```

## Testing Plan

### Test Case 1: Visitor Connection
1. Start API server: `npm run api:dev`
2. Open comms-app: http://local.comms.doi.bio
3. Open contact-app: http://local.contact.doi.bio
4. **Expected:** New visitor appears in "Contacts" section immediately

### Test Case 2: Visitor Metadata Updates
1. In contact-app, enter name in form
2. **Expected:** Visitor name updates in comms-app sidebar in real-time
3. Enter email, company
4. **Expected:** All fields update live

### Test Case 3: Admin Initiates Chat
1. In comms-app, click on visitor
2. Send a message
3. **Expected:** Chat widget pops up in contact-app with message

### Test Case 4: Visitor Responds
1. In contact-app chat widget, type and send message
2. **Expected:** Message appears in comms-app conversation immediately

### Test Case 5: Phone Submission Flow
1. Visitor enters phone number and blurs field
2. **Expected:**
   - Visitor status changes to 'submitted'
   - #general notification includes link to visitor conversation
   - Clicking link opens visitor's chat in comms-app

### Test Case 6: Disconnect Handling
1. Close contact-app tab
2. **Expected:** Visitor status changes to 'disconnected' in comms-app
3. Visitor moves to bottom of list or separate section

## Success Metrics

- ✅ Real-time visitor tracking (<100ms latency)
- ✅ Message delivery (<200ms end-to-end)
- ✅ Zero lost messages (WebSocket reliability)
- ✅ Clean UX with no flashing/re-renders
- ✅ Works across multiple browser tabs
- ✅ Session persistence across page refreshes

## Future Enhancements (Post-MVP)

1. **Visitor History**
   - Store sessions in SQLite
   - View past conversations
   - Search visitor history

2. **Rich Visitor Metadata**
   - Geographic location (IP → city/country)
   - Device type (mobile/desktop/tablet)
   - Referral source
   - Page visit history

3. **Agent Assignment**
   - Multiple admin users
   - Assign visitors to specific agents
   - Transfer conversations

4. **Automated Responses**
   - Auto-greetings
   - Away messages
   - Suggested replies (AI-powered)

5. **Analytics**
   - Response time metrics
   - Conversation volume
   - Conversion tracking

6. **File Sharing**
   - Send images/PDFs in chat
   - Share documents

7. **Canned Responses**
   - Quick reply templates
   - Keyboard shortcuts

## Open Questions

1. Should we persist visitor messages to SQLite or keep in-memory only?
   - **Recommendation:** Start in-memory, add persistence in Phase 2

2. What happens when admin is offline?
   - **Recommendation:** Show "offline" status, queue messages, send email notification

3. Should we show disconnected visitors?
   - **Recommendation:** Keep in sidebar for 1 hour, then archive

4. How to handle multiple admins chatting with same visitor?
   - **Recommendation:** Show "John is typing..." to both admins and visitor

5. Should chat widget auto-open on first admin message?
   - **Recommendation:** Yes, with a subtle slide-up animation

## Security Considerations

1. **Rate Limiting**
   - Limit messages per visitor (10/minute)
   - Prevent spam attacks

2. **Input Sanitization**
   - Escape HTML in messages
   - Prevent XSS attacks

3. **Session Validation**
   - Verify session ownership
   - Prevent session hijacking

4. **CORS**
   - Strict origin checking
   - Only allow known domains

## Timeline Estimate

- **Phase 1 (Backend):** 3-4 hours
- **Phase 2 (Comms-app UI):** 3-4 hours
- **Phase 3 (Contact-app Widget):** 2-3 hours
- **Phase 4 (Link Integration):** 1 hour
- **Testing & Polish:** 2-3 hours

**Total:** 11-15 hours

## Next Steps

1. Review and approve this plan
2. Start with Phase 1 (Backend)
3. Test after each phase
4. Iterate based on feedback
5. Polish UX and add animations
6. Deploy to production

---

**Questions? Feedback?** Let's discuss before starting implementation!
