# Contact App - The Ultimate "Contact Us" Experience

## Vision

Transform the traditional "Contact Us" form into a **mind-blowing real-time engagement platform** where prospects feel instantly connected the moment they show interest. Built on the foundation of Salesforce's contact page but supercharged with WebSocket connections, WebRTC video/text chat, and **instant blue iMessage responses** that arrive so fast people can't believe it.

## Core Experience

### For Visitors (The "Wow" Moment)

1. **Instant Connection**
   - Navigate to contact page → immediately connected via WebSocket
   - Admin sees them appear in real-time dashboard
   - No page load, no waiting, just instant presence

2. **Magic Phone Number Experience** ⚡
   - Visitor types their phone number
   - **The moment they tab out of the field:**
     - System captures the number
     - Sends instant iMessage via iMCP (Messages.app on Mac)
     - Visitor receives **blue bubble** text in 1-2 seconds
     - Message: "Hey! I saw you're checking us out. I'm here if you need anything - [Your Name]"
   - **Mind = Blown** 🤯

3. **Real-Time Chat Options**
   - Text chat via WebSocket (instant, no refresh)
   - Admin can escalate to video call via WebRTC
   - Admin can "pop into" their browser with video/audio

4. **Presence Indicators**
   - "Someone is viewing this page with you" indicator
   - "Admin is online and available" status
   - Typing indicators when admin responds

### For Admin (The Control Center)

1. **Live Dashboard**
   - See all visitors currently on contact page
   - Real-time presence: who's there, how long, what field they're on
   - Visitor metadata: location, referrer, time on page
   - Phone number auto-captured when they enter it

2. **Engagement Controls**
   - **Text Chat**: Send instant messages via WebSocket
   - **Video Pop-In**: Launch WebRTC video call directly in their browser
   - **iMessage Blast**: Send blue bubble texts instantly via iMCP
   - **Screen Presence**: Literally pop up in their browser with your face

3. **Communication Channels**
   - WebSocket: Real-time chat in the browser
   - WebRTC: Video/audio calls peer-to-peer
   - iMessage (via iMCP): Blue bubble texts to their phone
   - Email: Traditional follow-up (the boring backup)

## Technical Architecture

### Frontend (Visitor Side)

**Port:** 9007
**URL:** http://local.contact.doi.bio

**Components:**
- `ContactForm.tsx` - Main contact form (inspired by Salesforce design)
- `WebSocketManager.tsx` - Real-time connection handler
- `ChatWidget.tsx` - In-browser chat interface
- `VideoCall.tsx` - WebRTC video call component
- `PresenceIndicator.tsx` - Show when admin is watching/available

**Key Features:**
- WebSocket connection on page load
- Auto-detect phone number field blur event
- WebRTC peer connection setup
- Accept incoming video call from admin
- Display admin "pop-in" modal
- Real-time typing indicators
- Message history (persisted to vault)

### Backend Integration

**WebSocket Server:** Already running on port 9500

**New Endpoints:**
```
POST   /api/contact/visitor-connect          # Track new visitor
POST   /api/contact/send-imessage             # Trigger iMessage via iMCP
POST   /api/contact/chat                      # Send chat message
POST   /api/contact/webrtc/offer              # WebRTC offer/answer exchange
GET    /api/contact/active-visitors           # Admin: get all active visitors
POST   /api/contact/admin/pop-in              # Admin: initiate pop-in to visitor
```

**WebSocket Events:**
```
visitor_connected          # New visitor arrives
visitor_phone_captured     # Phone number entered
chat_message               # Chat message sent/received
video_call_request         # Admin initiating video call
admin_typing               # Admin is typing
visitor_typing             # Visitor is typing
admin_pop_in               # Admin appearing in browser
imessage_sent              # Confirmation that iMessage was sent
```

### Admin Dashboard

**Components:**
- `AdminDashboard.tsx` - Main control center
- `VisitorList.tsx` - Live list of connected visitors
- `VisitorCard.tsx` - Individual visitor with controls
- `ChatPanel.tsx` - Multi-chat interface
- `VideoCallPanel.tsx` - Manage active video calls
- `QuickActions.tsx` - One-click engagement buttons

**Features:**
- Grid view of all active visitors
- Click to chat with any visitor
- Click to send iMessage
- Click to initiate video call
- Click to "pop into" their browser
- Visitor journey timeline
- Auto-notification when new visitor connects

### iMCP Integration (The Secret Sauce)

**iMCP Service:** Running on Mac, connected via MCP protocol

**Flow:**
1. Visitor enters phone number in form field
2. `onBlur` event fires on phone input
3. Frontend validates phone format
4. WebSocket sends `phone_captured` event to backend
5. Backend calls `/api/contact/send-imessage`
6. API sends MCP request to iMCP server
7. iMCP uses Messages.app to send blue bubble iMessage
8. **Visitor receives text in 1-2 seconds**
9. Follow-up conversation happens in iMessage thread

**Example Message Templates:**
```
"👋 Hey! I saw you just entered your number. I'm [Name] - here if you need anything!"

"Quick question - what brings you to our contact page today? 😊"

"I'm live right now if you want to jump on a quick call! 📞"
```

### WebRTC Video Architecture

**Signaling:** Via WebSocket on port 9500
**STUN/TURN:** Configure for NAT traversal
**Peer Connection:** Browser-to-browser with admin as initiator

**Admin Initiates:**
1. Admin clicks "Video Call" on visitor card
2. Backend sends `video_call_request` via WebSocket
3. Visitor sees incoming call modal
4. Visitor accepts → WebRTC handshake begins
5. SDP offer/answer exchange via WebSocket
6. ICE candidates shared
7. P2P video/audio connection established

**Admin "Pop-In" Mode:**
1. Admin clicks "Pop Into Browser"
2. Visitor doesn't need to accept - just appears!
3. Admin's face pops up in corner of screen
4. Two-way audio automatically enabled
5. "Hi! I saw you were filling out the form - wanted to say hello!"

## Data Model

### Visitor Session
```typescript
interface VisitorSession {
  id: string                    // Session ULID
  socket_id: string             // WebSocket connection ID
  phone?: string                // Captured phone number
  email?: string                // Captured email
  name?: string                 // Captured name
  company?: string              // Captured company
  message?: string              // Their inquiry
  connected_at: string          // ISO timestamp
  last_activity: string         // ISO timestamp
  page_url: string              // Contact page URL
  referrer: string              // Where they came from
  location?: {                  // GeoIP data
    city: string
    region: string
    country: string
  }
  status: 'active' | 'chatting' | 'on_call' | 'disconnected'
  imessage_sent: boolean        // Have we texted them?
  imessage_sent_at?: string     // When we texted
  admin_engaged: boolean        // Is admin chatting with them?
}
```

### Chat Message
```typescript
interface ContactChatMessage {
  id: string                    // Message ULID
  session_id: string            // Visitor session ID
  author: 'visitor' | 'admin'   // Who sent it
  author_name: string           // Display name
  text: string                  // Message content
  timestamp: string             // ISO timestamp
  channel: 'web' | 'imessage'   // Where it was sent
  read: boolean                 // Has it been read?
}
```

### iMessage Log
```typescript
interface IMessageLog {
  id: string                    // Log ULID
  session_id: string            // Visitor session
  phone: string                 // Phone number
  message: string               // Text content
  sent_at: string               // When sent
  delivery_status: 'sent' | 'delivered' | 'failed'
  imcp_response: any            // Raw response from iMCP
}
```

## User Experience Flow

### The Perfect Journey

**Minute 0:00** - Visitor lands on contact page
- WebSocket connects
- Admin dashboard shows new visitor
- Presence indicator shows "1 person viewing this page"

**Minute 0:15** - Visitor starts filling form
- Types name, email
- Admin sees fields populate in real-time

**Minute 0:30** - **THE MAGIC MOMENT**
- Visitor types phone number: `(555) 123-4567`
- Tabs to next field
- **INSTANT**: iMessage sent via iMCP
- Visitor's phone buzzes: Blue bubble from you
- Visitor: "WHAT?! HOW?!"

**Minute 0:45** - Visitor checks phone
- Reads your iMessage
- Responds: "Wow that was fast!"
- Admin sees response notification
- Can reply via iMessage or web chat

**Minute 1:00** - Admin initiates video
- Clicks "Video Call" button
- Modal appears on visitor's screen
- Visitor clicks "Accept"
- Face-to-face conversation begins

**Minute 2:00** - Deal closed
- Visitor impressed by technology
- "If your contact form is this good, your product must be amazing"
- Instant conversion

## Implementation Phases

### Phase 1: Foundation (Week 1)
- [x] Contact form UI (Salesforce-inspired design)
- [ ] WebSocket connection on page load
- [ ] Admin dashboard structure
- [ ] Basic visitor tracking
- [ ] Real-time visitor list

### Phase 2: iMessage Magic (Week 2)
- [ ] Phone number field detection
- [ ] iMCP integration endpoint
- [ ] Auto-send iMessage on blur
- [ ] Message template system
- [ ] Delivery status tracking
- [ ] Test with real phone numbers

### Phase 3: Chat System (Week 3)
- [ ] In-browser chat widget
- [ ] Admin multi-chat interface
- [ ] Typing indicators
- [ ] Message persistence to vault
- [ ] Chat history retrieval
- [ ] Read receipts

### Phase 4: WebRTC Video (Week 4)
- [ ] WebRTC signaling via WebSocket
- [ ] Admin initiate call button
- [ ] Visitor accept/decline UI
- [ ] Video call interface
- [ ] Screen sharing (optional)
- [ ] Call recording (optional)

### Phase 5: Admin "Pop-In" (Week 5)
- [ ] Pop-in without visitor accept
- [ ] Corner video overlay
- [ ] Smooth entrance animation
- [ ] Visitor can minimize/close
- [ ] Admin can share screen during pop-in

### Phase 6: Polish (Week 6)
- [ ] Analytics dashboard
- [ ] Conversion tracking
- [ ] A/B test different messages
- [ ] Auto-responses based on time of day
- [ ] Integration with CRM (create contact/lead)
- [ ] Email follow-up automation

## Success Metrics

**Speed Metrics:**
- iMessage delivery time: **< 2 seconds** from field blur
- WebSocket message latency: **< 50ms**
- Video call setup time: **< 3 seconds**

**Engagement Metrics:**
- % of visitors who enter phone number: Target 60%
- % who respond to iMessage: Target 70%
- % who accept video call: Target 30%
- Time to first response: **< 10 seconds**

**Conversion Metrics:**
- Contact-to-lead conversion: Target 80%
- Contact-to-opportunity conversion: Target 20%
- Same-day close rate: Target 10%

## Technical Considerations

### iMCP Service Requirements
- Mac with Messages.app configured
- iMCP server running and accessible
- MCP protocol connection
- Phone number validation (format, region)
- Rate limiting (don't spam people)
- Opt-out handling (respect "STOP" responses)

### WebSocket Scaling
- Handle 100+ concurrent connections
- Connection pooling
- Heartbeat/keepalive
- Automatic reconnection
- Message queueing

### WebRTC Challenges
- NAT traversal (STUN/TURN servers)
- Browser compatibility (Chrome, Firefox, Safari)
- Mobile support (iOS/Android)
- Bandwidth detection
- Fallback to audio-only if needed

### Security & Privacy
- Phone number encryption at rest
- Secure WebSocket (WSS)
- TURN server authentication
- No recording without consent
- GDPR/CCPA compliance
- Visitor can opt-out of tracking

## Competitive Advantage

**Traditional Contact Forms:**
- Fill out form → Submit → Wait hours/days for response
- Impersonal, slow, forgettable

**Our Contact Experience:**
- Type phone number → Instant blue bubble text
- Real-time chat available immediately
- Admin can pop into browser for face-to-face
- Feel like a VIP from second one

**Result:** 10x higher conversion because prospects feel valued, engaged, and impressed by the technology.

## Future Enhancements

- **AI Assistant**: Auto-respond to common questions while routing complex ones to admin
- **CRM Integration**: Auto-create leads in vault with all interaction history
- **Calendar Integration**: "Book a call" button that syncs with admin calendar
- **Multi-Admin**: Multiple team members can handle visitors
- **Mobile App**: Admin mobile app to engage visitors on-the-go
- **SMS Fallback**: If no iMessage, send SMS via Twilio
- **WhatsApp Integration**: Support international visitors
- **Co-Browsing**: Admin can see and guide visitor through website
- **Screen Recording**: Record sessions for training/compliance

## The Pitch

> "What if your contact form could text a prospect **before they even hit submit**? What if you could pop into their browser, face-to-face, the moment they show interest? That's not the future - that's contact-app. Where every visitor becomes a conversation, and every conversation starts with 'Wow, that was fast.'"

---

**Status:** 🎨 Concept Phase
**Priority:** ⭐️⭐️⭐️⭐️⭐️ (Ultra High - Competitive Differentiator)
**Complexity:** 🔴🔴🔴 High (WebRTC, iMCP integration, real-time sync)
**Impact:** 🚀🚀🚀 Game Changer

Let's build the contact form that makes people say "How is that even possible?!"
