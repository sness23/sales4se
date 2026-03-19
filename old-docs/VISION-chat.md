# VISION: Multi-Conversation Chat System

## The Problem with Traditional Chat

**Slack/Discord limitation:** One giant scrolling conversation per channel.

Imagine walking into a busy conference hall. There are 50 people in the room. In real life, they naturally form 8-10 smaller conversation clusters. People move between groups, join discussions mid-way, leave when they're done. This is natural, comfortable, and efficient.

Now imagine if everyone in that room had to stand in a single circle and take turns speaking. Only one person talks at a time. Everyone must hear everything. You can't have a side conversation. You can't explore a tangent without derailing the main thread. **This is Slack.**

**The core insight:** A channel should be a *space* for conversations, not a single linear conversation.

## The Vision: Conversations Everywhere

### Core Principles

1. **Multiple simultaneous conversations in a single space**
   - Like Discord threads, but first-class citizens
   - Like ChatGPT conversations, but multiplayer
   - Like a real room: many conversations happening at once

2. **Conversations are lightweight and ephemeral**
   - Not the huge intimidating scroll of Slack
   - Small, focused, completable
   - You can look back and find them later

3. **Conversations can happen anywhere**
   - In a channel (#general)
   - About an entity (Account: Acme Corp)
   - With an AI (@Cohere DM)
   - About a topic (extracted from channel messages)

4. **Natural entry and exit**
   - Join a conversation mid-way
   - Leave when you're done
   - Come back later if needed
   - Not forced to scroll through 10,000 messages to catch up

5. **Search over conversations, not messages**
   - Find "that conversation about the login bug"
   - Not "that message somewhere in #general 3 months ago"

### The Room Metaphor

A channel is like a physical room:
- When you enter, you see several conversation clusters
- Each cluster has a topic (auto-summarized by AI)
- You can see who's in each conversation
- You can peek at recent messages without joining
- You choose which conversation to join
- You can start a new conversation if none fit

**Example:**

```
#general

📍 Active Conversations (3)
┌─────────────────────────────────────┐
│ 🔧 Fix Login Bug (4 messages)      │
│ 👥 Alice, Bob                       │
│ 💬 "The OAuth redirect is broken…"  │
│ ⏰ 5 minutes ago                     │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ 📊 Q4 Revenue Review (12 messages)  │
│ 👥 Carol, Dave, Eve                 │
│ 💬 "We're up 23% from last…"        │
│ ⏰ 15 minutes ago                    │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ 🤖 ESM3 API Limits (7 messages)     │
│ 👥 Frank, AI                        │
│ 💬 "%co how do rate limits work?"   │
│ ⏰ 32 minutes ago                    │
└─────────────────────────────────────┘

[+ Start New Conversation]

📚 Recent Topics (archived)
- "Deploy to Production" (yesterday, 23 msgs)
- "Customer Onboarding Flow" (2 days ago, 15 msgs)
- "Database Migration Plan" (3 days ago, 31 msgs)
```

## Current Implementation (Version 1.5)

### What We Have Now

**Topics System (`vault/chats/topics/`):**
- Conversations can be "ended" and saved as topics
- AI summarizes conversation into 3 words
- Filename: `{channel}_{timestamp}_{slug}.json`
- Example: `general_oct1525_0342_fix-login-bug.json`
- Messages deleted from channel after topic creation
- Stored as JSON + Markdown

**API Endpoints:**
```typescript
POST /api/channels/:channelId/topics
  → Create topic from current messages
  → AI summarizes title
  → Delete messages from channel
  → Return TopicMetadata

GET /api/channels/:channelId/topics
  → List all topics for a channel

GET /api/topics/:topicId
  → Get specific topic with all messages

POST /api/topics/:topicId/messages
  → Add message to existing topic (reopen conversation)
```

**Data Model:**
```typescript
interface Topic {
  topicId: string        // topic_{ulid}
  channelId: string      // ch_general
  title: string          // "Fix Login Bug"
  createdAt: string
  messages: TopicMessage[]
}

interface TopicMessage {
  id: string
  channel_id: string
  author: 'user' | 'ai'
  author_name: string
  text: string
  timestamp: string
  tokens?: { input: number, output: number }
}
```

**Storage:**
```
vault/
  chats/
    topics/
      general_oct1525_0342_fix-login-bug.json
      general_oct1525_0342_fix-login-bug.md
      general_oct1526_1023_revenue-review.json
      general_oct1526_1023_revenue-review.md
```

### What Works

✅ **AI conversations are multi-topic**
- Each AI chat (DM with @Cohere) has its own conversation
- Stored in `vault/chats/*.json`
- Can search through past AI conversations
- Can pin important ones

✅ **Topics can be created**
- Manually end a conversation → becomes a topic
- AI generates 3-word summary
- Archived and searchable

✅ **Conversations are separate from channels**
- Creating a topic clears the channel
- Fresh start for new conversation

### What Doesn't Work Yet

❌ **Can't have multiple active conversations in a channel**
- When you send a message to #general, it's just a flat list
- Have to manually end one conversation before starting another
- Creates pressure to keep conversations going too long

❌ **Can't join/leave conversations naturally**
- No visual separation of active conversations
- Can't see "Alice and Bob are discussing login bug over there"
- No way to join mid-conversation without scrolling back

❌ **Topics are too heavyweight**
- Creating a topic is a deliberate action
- Feels like "archiving" rather than natural flow
- Discourages making small, focused conversations

❌ **No automatic topic detection**
- Should detect when conversation shifts topic
- Should suggest: "Start new conversation about X?"
- Currently requires manual intervention

## The Vision (Version 2.0)

### Automatic Conversation Detection

**The system should automatically detect when a new conversation starts:**

1. **Heuristics:**
   - Time gap >10 minutes → new conversation likely
   - Different participants → might be new conversation
   - Topic shift (LLM analysis) → new conversation
   - User explicitly starts with `/new` or similar

2. **Auto-Grouping:**
   - Messages automatically group into conversations
   - Each group gets a temporary ID
   - AI generates summary after 3-5 messages

3. **Visual Separation:**
   ```
   ┌─────────────────────────────────────┐
   │ Conversation #1: Fix Login Bug      │
   │ Started by Alice, 10:42 AM          │
   ├─────────────────────────────────────┤
   │ Alice: The OAuth redirect is broken │
   │ Bob: I'll check the env vars        │
   │ Alice: Thanks! It's in .env.prod    │
   │ Bob: Found it, pushing fix now      │
   ├─────────────────────────────────────┤
   │ [Reply] [Mark Resolved] [Archive]   │
   └─────────────────────────────────────┘

   ⏱️ 15 minute gap

   ┌─────────────────────────────────────┐
   │ Conversation #2: Untitled           │
   │ Started by Carol, 11:05 AM          │
   ├─────────────────────────────────────┤
   │ Carol: Quick question about...      │
   │ [Type your message]                 │
   └─────────────────────────────────────┘
   ```

### Inbox-Style Conversation List

**When you open a channel, you see a list of active conversations:**

```
#general — 3 active conversations, 8 archived today

🟢 ACTIVE
──────────────────────────────────────
┌─ 🔧 Fix Login Bug ─────────────────┐
│ 👥 Alice, Bob (2 people)           │
│ 💬 "Found it, pushing fix now"     │
│ ⏰ 5 minutes ago                    │
│ 📊 4 messages                       │
└────────────────────────────────────┘

┌─ 📊 Q4 Revenue Review ─────────────┐
│ 👥 Carol, Dave, Eve (3 people)     │
│ 💬 "We're up 23% from last…"       │
│ ⏰ 15 minutes ago                   │
│ 📊 12 messages                      │
└────────────────────────────────────┘

┌─ 🤖 ESM3 API Limits ───────────────┐
│ 👥 Frank, AI (1 person + AI)       │
│ 💬 "Rate limits are 100 req/min…"  │
│ ⏰ 32 minutes ago                   │
│ 📊 7 messages                       │
└────────────────────────────────────┘

⚪ ARCHIVED (today)
──────────────────────────────────────
• Deploy to Production (23 messages)
• Customer Onboarding Flow (15 messages)
• Database Migration Plan (31 messages)
[View All Topics]

[+ Start New Conversation]
```

### Lightweight Conversation Creation

**Starting a conversation should be effortless:**

**Option 1: Implicit (automatic detection)**
```
# You type first message in empty channel
User: "Hey, quick question about the API"

# System automatically creates conversation
System: Started conversation "API Question"
System: Type /rename to change title
```

**Option 2: Explicit (slash command)**
```
User: "/new Fix login bug"

System: Created conversation "Fix login bug"
[Ready for messages]
```

**Option 3: Reply creates branch**
```
Conversation: "Q4 Revenue Review"
Alice: "Revenue is up 23%"
Bob: "What about expenses?"
Carol: ↩️ Reply > "Expenses are down 5%"

# Carol's reply creates a nested sub-conversation
# Or optionally branches into new conversation
```

### Conversation States

**Lifecycle:**

```
[Active] → [Resolved] → [Archived]
    ↓
[Pinned] (can be any state)
```

**States:**

1. **Active** (🟢)
   - Someone sent a message in last 2 hours
   - Shown at top of channel
   - Notifications on

2. **Idle** (🟡)
   - No messages for 2-24 hours
   - Shown in "Recent" section
   - Auto-archive after 24 hours?

3. **Resolved** (✅)
   - Manually marked as resolved
   - Collapsed in UI
   - Can be reopened

4. **Archived** (⚪)
   - Auto-archived after 24 hours
   - Or manually archived
   - Searchable but not shown in main list

5. **Pinned** (📌)
   - Important conversations
   - Always shown at top
   - Doesn't auto-archive

### Search & Navigation

**Find conversations, not messages:**

```
🔍 Search #general

Results: 4 conversations matching "login"

┌─────────────────────────────────────┐
│ 🔧 Fix Login Bug (4 messages)      │
│ Oct 15, 10:42 AM                    │
│ Participants: Alice, Bob            │
│ "The OAuth redirect is broken..."   │
│ Status: ✅ Resolved                  │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ 🔐 Login Timeout Issue (8 msgs)    │
│ Oct 12, 2:15 PM                     │
│ Participants: Carol, Dave           │
│ "Users getting logged out..."       │
│ Status: 🟢 Active                    │
└─────────────────────────────────────┘

[Show 2 more results]
```

**Filters:**
- Active conversations only
- Resolved conversations
- Conversations I participated in
- Conversations with AI
- Conversations about Entity X
- Date range

### Conversation Context

**Every conversation knows its context:**

```typescript
interface Conversation {
  id: string              // conv_{ulid}
  channelId: string       // ch_general
  title: string           // "Fix Login Bug" (AI-generated or manual)
  status: 'active' | 'idle' | 'resolved' | 'archived'
  isPinned: boolean

  createdAt: string
  updatedAt: string       // Last message time
  resolvedAt?: string
  archivedAt?: string

  participants: string[]  // User IDs
  messageCount: number

  context?: {
    entity_type?: string  // 'account', 'contact', etc.
    entity_id?: string    // acc_01xxx
    related_to?: string[] // Other conversation IDs
    tags?: string[]       // User-added or AI-suggested
  }

  messages: ConversationMessage[]
}
```

### Entity Conversations

**Conversations can be attached to CRM entities:**

```
Account: Acme Corp
───────────────────────────────────────

📋 Overview
  Name: Acme Corp
  Stage: Negotiation
  Value: $125,000

💬 Conversations (3 active, 12 archived)

🟢 ACTIVE
┌─────────────────────────────────────┐
│ 🤝 Contract Review (6 messages)     │
│ 👥 Alice, Legal Team                │
│ 💬 "Reviewing Section 4.2..."       │
│ ⏰ 1 hour ago                        │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ 🤖 AI Analysis (3 messages)         │
│ 👥 Bob, AI                           │
│ 💬 "%co summarize this account"     │
│ ⏰ 2 hours ago                       │
└─────────────────────────────────────┘

[+ Start New Conversation About This Account]

⚪ HISTORY
• Initial Outreach (Oct 1, 5 msgs)
• Demo Feedback (Oct 8, 12 msgs)
• Pricing Discussion (Oct 12, 18 msgs)
```

**Benefits:**
- All context about an entity in one place
- Can discuss entity from multiple angles
- History preserved per entity
- Easy to onboard new team members ("read these 3 conversations")

### AI Integration

**AI participates in conversations naturally:**

```
Conversation: "ESM3 API Limits"

Frank: "%co how do rate limits work for ESM3?"

AI: ESM3 has the following rate limits:
    - Free tier: 100 requests/day
    - Pro tier: 1000 requests/day
    - Enterprise: Unlimited

    Current usage: 47/100 (Free tier)

Frank: "Can we upgrade to Pro?"

AI: Yes! Pro tier is $299/month. Would you like me
    to generate a pricing comparison?

Frank: "%co yes please"

AI: [Generates comparison table]

Carol: [Joins conversation] "That looks good, let's do it"

AI: Great! I've created a task to upgrade the plan.
    [Task: Upgrade ESM3 to Pro] → #todo

[Conversation marked as ✅ Resolved]
```

**AI as conversation participant:**
- Has memory of conversation context
- Can reference earlier messages
- Can take actions (create tasks, entities, etc.)
- Doesn't need to be explicitly invoked each time (after first `%co`)

### Multi-Channel Conversations

**Advanced: Conversations can span channels**

```
Conversation: "Deploy to Production"
Started in: #engineering
Also visible in: #operations, #general

Timeline:
├─ #engineering: Alice proposes deploy plan (10:00 AM)
├─ #operations: Bob reviews checklist (10:15 AM)
├─ #engineering: Alice makes changes (10:30 AM)
├─ #general: Carol asks for ETA (10:45 AM)
└─ #engineering: Deploy completed ✅ (11:00 AM)

[View full conversation across all channels]
```

**Use cases:**
- Cross-team coordination
- Handoffs (sales → engineering)
- Transparency (exec team sees engineering discussion)

## Technical Implementation

### Data Model Changes

**New Table: `conversations`**
```sql
CREATE TABLE conversations (
  id TEXT PRIMARY KEY,              -- conv_{ulid}
  channel_id TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT DEFAULT 'active',     -- active, idle, resolved, archived
  is_pinned BOOLEAN DEFAULT 0,

  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  resolved_at TEXT,
  archived_at TEXT,

  participant_ids TEXT,             -- JSON array
  message_count INTEGER DEFAULT 0,

  -- Context
  entity_type TEXT,
  entity_id TEXT,
  related_conversation_ids TEXT,    -- JSON array
  tags TEXT,                        -- JSON array

  FOREIGN KEY (channel_id) REFERENCES channels(id),
  FOREIGN KEY (entity_id) REFERENCES entities(id)  -- Generic FK
);

CREATE INDEX idx_conversations_channel ON conversations(channel_id);
CREATE INDEX idx_conversations_status ON conversations(status);
CREATE INDEX idx_conversations_updated ON conversations(updated_at DESC);
CREATE INDEX idx_conversations_entity ON conversations(entity_type, entity_id);
```

**Update Table: `messages`**
```sql
ALTER TABLE messages ADD COLUMN conversation_id TEXT;

CREATE INDEX idx_messages_conversation ON messages(conversation_id, timestamp);
```

**Migration from Topics:**
```typescript
// Existing topics → conversations
async function migrateTopicsToConversations() {
  const topics = await getAllTopics()

  for (const topic of topics) {
    await createConversation({
      id: topic.topicId.replace('topic_', 'conv_'),
      channel_id: topic.channelId,
      title: topic.title,
      status: 'archived',
      created_at: topic.createdAt,
      messages: topic.messages
    })
  }
}
```

### Automatic Conversation Detection

**Algorithm:**

```typescript
async function detectConversationBoundary(
  channelId: string,
  newMessage: Message
): Promise<{ startNewConversation: boolean, reason: string }> {

  const lastMessage = await getLastMessage(channelId)

  if (!lastMessage) {
    return { startNewConversation: true, reason: 'first_message' }
  }

  // Time gap heuristic
  const timeDiff = newMessage.timestamp - lastMessage.timestamp
  if (timeDiff > 10 * 60 * 1000) { // 10 minutes
    return { startNewConversation: true, reason: 'time_gap' }
  }

  // Explicit command
  if (newMessage.text.startsWith('/new')) {
    return { startNewConversation: true, reason: 'explicit_command' }
  }

  // Topic shift detection (LLM)
  const currentConversation = await getCurrentConversation(channelId)
  const recentMessages = currentConversation.messages.slice(-5)

  const topicShift = await detectTopicShift(recentMessages, newMessage)
  if (topicShift.confidence > 0.8) {
    return {
      startNewConversation: true,
      reason: 'topic_shift',
      suggestedTitle: topicShift.newTopic
    }
  }

  return { startNewConversation: false, reason: 'continue_current' }
}
```

**LLM Topic Shift Detection:**
```typescript
async function detectTopicShift(
  recentMessages: Message[],
  newMessage: Message
): Promise<{ confidence: number, newTopic?: string }> {

  const prompt = `
  Analyze this conversation to detect if the new message represents a topic shift.

  Recent messages:
  ${recentMessages.map(m => `${m.author}: ${m.text}`).join('\n')}

  New message:
  ${newMessage.author}: ${newMessage.text}

  Questions:
  1. Does the new message continue the same topic?
  2. If not, what is the new topic?

  Respond with JSON:
  {
    "is_topic_shift": true/false,
    "confidence": 0.0-1.0,
    "new_topic": "Brief topic description"
  }
  `

  const result = await llm.complete(prompt)
  return {
    confidence: result.confidence,
    newTopic: result.is_topic_shift ? result.new_topic : undefined
  }
}
```

### Auto-Titling Conversations

**Generate title after N messages:**

```typescript
async function autoTitleConversation(
  conversationId: string,
  threshold: number = 5
): Promise<void> {

  const conv = await getConversation(conversationId)

  if (conv.messages.length < threshold) return
  if (conv.title !== 'Untitled') return // Already titled

  const messages = conv.messages.map(m => `${m.author}: ${m.text}`).join('\n')

  const prompt = `
  Summarize this conversation in 3-5 words for a title.

  Conversation:
  ${messages}

  Examples of good titles:
  - "Fix Login Bug"
  - "Q4 Revenue Review"
  - "ESM3 API Limits"
  - "Deploy to Production"

  Your title (3-5 words):
  `

  const title = await llm.complete(prompt)

  await updateConversation(conversationId, { title: title.trim() })
}
```

### UI Components (React)

**ConversationList.tsx:**
```typescript
function ConversationList({ channelId }: { channelId: string }) {
  const [conversations, setConversations] = useState<Conversation[]>([])

  useEffect(() => {
    fetch(`/api/channels/${channelId}/conversations`)
      .then(r => r.json())
      .then(data => setConversations(data.conversations))
  }, [channelId])

  const active = conversations.filter(c => c.status === 'active')
  const archived = conversations.filter(c => c.status === 'archived')

  return (
    <div className="conversation-list">
      <section>
        <h3>🟢 ACTIVE</h3>
        {active.map(conv => (
          <ConversationCard key={conv.id} conversation={conv} />
        ))}
      </section>

      <section>
        <h3>⚪ ARCHIVED</h3>
        {archived.map(conv => (
          <ConversationCard key={conv.id} conversation={conv} collapsed />
        ))}
      </section>

      <button onClick={() => startNewConversation(channelId)}>
        + Start New Conversation
      </button>
    </div>
  )
}
```

**ConversationView.tsx:**
```typescript
function ConversationView({ conversationId }: { conversationId: string }) {
  const [conversation, setConversation] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])

  // Render conversation header + messages + input
  return (
    <div className="conversation-view">
      <header>
        <h2>{conversation?.title || 'Untitled'}</h2>
        <div className="participants">
          {conversation?.participants.map(p => <UserAvatar key={p} userId={p} />)}
        </div>
        <div className="actions">
          <button onClick={() => markResolved(conversationId)}>✅ Resolve</button>
          <button onClick={() => archiveConversation(conversationId)}>📦 Archive</button>
          <button onClick={() => pinConversation(conversationId)}>📌 Pin</button>
        </div>
      </header>

      <div className="messages">
        {messages.map(msg => <MessageBubble key={msg.id} message={msg} />)}
      </div>

      <MessageInput conversationId={conversationId} />
    </div>
  )
}
```

## Migration Path

### Phase 1: Backend Support (Week 1-2)
- [ ] Create `conversations` table
- [ ] Add `conversation_id` to messages
- [ ] API endpoints for conversations
- [ ] Migrate existing topics to conversations
- [ ] Auto-detect conversation boundaries (time-based only)

### Phase 2: Basic UI (Week 3-4)
- [ ] Conversation list view
- [ ] Conversation card component
- [ ] Active/Archived sections
- [ ] Manual conversation creation (/new command)
- [ ] Explicit conversation ending

### Phase 3: Auto-Titling (Week 5)
- [ ] LLM-based title generation
- [ ] Auto-title after 5 messages
- [ ] Manual rename option

### Phase 4: Smart Detection (Week 6-7)
- [ ] LLM-based topic shift detection
- [ ] Suggest new conversation on topic shift
- [ ] Participant-based detection

### Phase 5: Polish (Week 8)
- [ ] Search conversations
- [ ] Filter by status/participants
- [ ] Pin/unpin conversations
- [ ] Conversation context (entities)
- [ ] Cross-channel conversations (stretch goal)

## Success Metrics

**User Behavior:**
- Conversations per channel per day (target: 5-10)
- Average conversation length (target: 5-15 messages)
- Time to find information (reduce by 50%)
- User satisfaction: "Easy to follow conversations" (>80%)

**System Metrics:**
- Auto-detection accuracy (>85%)
- Auto-title quality (>90% kept by users)
- Search relevance (conversations vs. messages)

**Comparison to Version 1:**
- Before: 1 giant scroll in #general (500+ messages/day)
- After: 10-15 focused conversations in #general (30-50 messages each)

## Why This Matters

**Current pain:**
- "I remember we discussed this in #general but can't find it"
- "There are 3 different topics being discussed and I'm confused"
- "I joined the channel but have to read 200 messages to catch up"

**After Version 2:**
- "I found the conversation about login bugs from last week"
- "I see 3 active conversations, I'll join the one about deployments"
- "I can read just the 8 messages in this conversation to get caught up"

**The ultimate goal:**
Make digital conversations feel as natural as walking into a room and joining a discussion—not like being forced to read every word ever spoken in that room before you can participate.

## Real-Life Analogy (The Discomfort Problem)

You wrote: "Hey, in real life that is also super hard and uncomfortable, so no wonder it is hard here in our system."

**This is profound and true.** Joining a conversation mid-way is socially awkward:
- You don't want to interrupt
- You don't know the context
- You might ask something already discussed
- You feel like an outsider

**But digital systems can solve this better than real life:**
- Show conversation title/summary (you know what they're discussing)
- Show participants (you know who's in the conversation)
- Show message count (you know how deep you'll need to go)
- Peek at last message (see if it's still relevant)
- Join silently (read without interrupting)

**Make the uncomfortable comfortable through better UI.**

Instead of:
```
[Giant scroll of 500 messages with no structure]
"Where do I even start?"
```

Show:
```
[8 distinct conversation cards]
"Oh, I care about 2 of these, I'll join those"
```

## Conclusion

Version 2 transforms comms-app from a Slack clone into something genuinely new: a space for **many focused conversations** instead of one endless scroll.

This mirrors how we naturally communicate in real life, makes information findable, and reduces cognitive load. Most importantly, it makes it **comfortable** to join, participate, and leave conversations—something that's awkward in both Slack and real rooms.

**Next step:** Implement conversations table and basic API, then iterate on the UI until it feels natural.
