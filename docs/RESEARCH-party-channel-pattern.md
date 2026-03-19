# Object-Channel Pattern Research

**Date:** 2025-11-01
**Source:** Salesforce Chatter architecture + doibio implementation
**Purpose:** Understand how channels belong to objects (Party-first architecture)

## Executive Summary

The **Object-Channel Pattern** is a fundamental architectural decision where **every entity (object) in the system has its own discussion channel**. This is inspired by Salesforce Chatter where every Account, Opportunity, Contact, or custom object has a feed for collaboration.

In sales4, this means:
- Every **Party** has a channel (e.g., `#roshan-rao`)
- Every **Opportunity** has a channel (future)
- Every **Project** has a channel (future)
- Channels are **contextual** to the object they represent

## Core Concept: Channels as Object Properties

### Traditional Channel Architecture

**Discord/Slack Model**: Channels are standalone:

```
Channels:
  #general
  #random
  #engineering
  #design
```

**Problem**: No inherent connection to what you're discussing!

- Talking about Roshan Rao in `#general` → lost in chat history
- Talking about deal with EvolutionaryScale in `#sales` → no object context
- AI doesn't know WHAT you're discussing
- Hard to find all discussions about a specific topic/person/company

### Object-Channel Model

**Salesforce/sales4 Model**: Channels belong to objects:

```
Objects → Channels:

Party: Roshan Rao
  └─ Channel: #roshan-rao
      Purpose: Discuss THIS person
      Context: AI knows we're talking about Roshan

Party: EvolutionaryScale
  └─ Channel: #evolutionaryscale
      Purpose: Discuss THIS company
      Context: AI knows company details

Opportunity: ESM3 Integration
  └─ Channel: #esm3-integration-opp
      Purpose: Discuss THIS deal
      Context: AI knows deal status, amount, contacts
```

**Benefits**:
- **Contextual**: Every message has object context
- **Organized**: Discussions naturally grouped by object
- **AI-aware**: AI loads object data automatically
- **Discoverable**: Browse objects → see all discussions
- **Persistent**: Object history includes all chat

## Salesforce Chatter Architecture

### Chatter Feed Model

In Salesforce, every object has a Chatter feed:

```sql
-- Salesforce Objects
Account (Company)
  └─ Chatter Feed
      - Posts about this account
      - File attachments
      - @mentions of users
      - Activity history

Opportunity (Deal)
  └─ Chatter Feed
      - Deal updates
      - Stage changes
      - Collaboration

Contact (Person)
  └─ Chatter Feed
      - Meeting notes
      - Email threads
      - Call summaries
```

### FeedItem Object

```
FeedItem (Chatter Post)
  ├─ ParentId → Account/Opportunity/Contact/etc.
  ├─ CreatedBy → User who posted
  ├─ Body → Post content
  ├─ Type → TextPost/LinkPost/ContentPost
  └─ Comments → Thread of replies
```

**Key Pattern**: `ParentId` links post to object!

### Chatter Components

1. **Feed**: All posts for an object
2. **Post**: Individual message/update
3. **Comment**: Reply to a post
4. **Mention**: @user notification
5. **Follow**: Subscribe to object updates
6. **Group**: Topic-based discussion (standalone)

## sales4 Implementation

### Architecture Decision

**Rule**: Every significant entity has ONE channel

```
Entity Types with Channels:
  ✅ Party (person or organization)
  ✅ Opportunity (future)
  ✅ Project (future)
  ❌ User (no channel - users are in channels)
  ❌ Message (no channel - messages are in channels)
```

### Channel Types

```typescript
type ChannelType =
  | 'text-channel'     // General channels (#general)
  | 'party-channel'    // Party-owned (#roshan-rao)
  | 'dm-channel'       // Direct messages
  | 'ai-dm-channel'    // AI assistant DMs
  | 'opp-channel'      // Opportunity (future)
  | 'project-channel'; // Project (future)
```

### Channel Entity Schema

```yaml
# vault/channels/party-roshan-rao.md
---
id: ch_01k8z0sgzd4a8p0x98h5hzydbe
type: channel
channel_type: party-channel

# Display
name: roshan-rao
display_name: '#roshan-rao'
description: Discussion channel for Roshan Rao

# Object Relationship (CRITICAL!)
belongs_to_type: party
belongs_to: '[[parties/roshan-rao]]'

# Permissions
is_public: false  # Only members can see
members:
  - '[[users/alice]]'
  - '[[users/bob]]'
  - '[[ai-assistants/research-assistant]]'

# Metadata
created_at: 2025-11-01T00:00:00.000000Z
created_by: '[[users/alice]]'
message_count: 127
last_message_at: 2025-11-01T06:00:00.000000Z
---
# #roshan-rao

Channel for discussing Party: Roshan Rao

## AI Instructions

When users discuss Roshan Rao in this channel, provide:

1. **Context from Party entity**
   - Current position: Research Scientist at EvolutionaryScale
   - Background: Former Meta AI, Stanford PhD
   - Research areas: Protein language models

2. **Related Information**
   - Recent publications
   - Connections to other parties
   - Potential opportunities

3. **Assistance**
   - Draft outreach emails
   - Suggest meeting topics
   - Summarize research papers
   - Provide competitive intelligence

## Guidelines
- Stay focused on Roshan Rao
- Reference Party data from vault
- Track action items
- Summarize key decisions
```

### Message Schema with Object Context

```yaml
# vault/messages/msg-{uuid}.md
---
id: msg_01k8z0sgzb2g7v0u87g4giycag
type: message

# Channel relationship
channel: '[[channels/party-roshan-rao]]'
channel_type: party-channel

# Object context (denormalized for performance)
belongs_to_type: party
belongs_to: '[[parties/roshan-rao]]'

# Author
author: '[[users/alice]]'
author_name: Alice Smith

# Content
content: "Should we invite Roshan to speak at our webinar?"
timestamp: 2025-11-01T06:00:00.000000Z

# Latency
e2e_latency_us: 1250
server_processing_us: 45
rtl_based_e2e_us: 980
---
# Message from Alice in #roshan-rao

Should we invite Roshan to speak at our webinar?
```

**Key Feature**: `belongs_to` links message to Party!

- AI sees message is about Roshan Rao
- AI loads Party data from `vault/parties/roshan-rao.md`
- AI can reference:
  - Roshan's current position
  - Research areas
  - Publications
  - Contact info
  - Previous interactions

## Sidebar Organization

### Hierarchical Structure

```
sales4ce Sidebar

TEXT CHANNELS (General, not object-specific)
  # general
  # random
  # engineering

DIRECT MESSAGES (1:1 or AI conversations)
  Alice ↔ Codex (AI)
  Alice ↔ Bob
  Alice ↔ Research Assistant (AI)

PARTIES (Object channels)
  👤 Roshan Rao → #roshan-rao
  👤 Alex Rives → #alex-rives
  👤 Demis Hassabis → #demis-hassabis
  🏢 EvolutionaryScale → #evolutionaryscale
  🏢 DeepMind → #deepmind
  🏢 Meta AI → #meta-ai

[Future Sections]
OPPORTUNITIES
  💰 ESM3 Integration → #esm3-integration-opp
  💰 Protein Platform → #protein-platform-opp

PROJECTS
  🚀 Q4 Product Launch → #q4-launch
  🚀 API v2 Migration → #api-v2
```

### Visual Design

**Party List Item**:
```
┌─────────────────────────────────┐
│ 👤 Roshan Rao              [12] │ ← Unread count
│    Research Scientist            │ ← Subtitle (position)
│    EvolutionaryScale             │ ← Company
└─────────────────────────────────┘
     └─ Click → Opens #roshan-rao channel
```

**Active Party Channel**:
```
┌───────────────────────────────────────┐
│ # roshan-rao                    [🔔] │
│ ────────────────────────────────────  │
│ 👤 Roshan Rao                         │
│ Research Scientist @ EvolutionaryScale│
│ [View Party Details]                  │
└───────────────────────────────────────┘
│ Messages:                             │
│                                       │
│ Alice: Should we invite Roshan to...  │
│ Bob: Great idea! I'll draft invite... │
│ Codex (AI): Based on Roshan's...     │
└───────────────────────────────────────┘
```

## Creating Parties & Channels

### Automatic Channel Creation

**Flow**: Party created → Channel auto-created

```typescript
function createParty(name: string, type: 'Individual' | 'Organization') {
  // 1. Create Party entity
  const party = {
    id: `pty_${ulid()}`,
    type: 'party',
    name,
    party_type: type,
    canonical_name: name.toLowerCase(),
  };

  writeMarkdown('vault/parties', `${slugify(name)}.md`, party);

  // 2. Create Individual or Organization subtype
  if (type === 'Individual') {
    const individual = {
      id: `ind_${ulid()}`,
      type: 'individual',
      party_id: `[[parties/${slugify(name)}]]`,
      person_name: name,
    };
    writeMarkdown('vault/individuals', `${slugify(name)}.md`, individual);
  }

  // 3. AUTO-CREATE CHANNEL for this Party
  const channel = {
    id: `ch_${ulid()}`,
    type: 'channel',
    channel_type: 'party-channel',
    name: slugify(name),
    display_name: `#${slugify(name)}`,
    belongs_to_type: 'party',
    belongs_to: `[[parties/${slugify(name)}]]`,
    members: [],
  };

  writeMarkdown('vault/channels', `party-${slugify(name)}.md`, channel);

  return {
    party,
    individual,
    channel,
  };
}
```

**Result**: Creating "Roshan Rao" party creates 3 files:
1. `vault/parties/roshan-rao.md`
2. `vault/individuals/roshan-rao.md`
3. `vault/channels/party-roshan-rao.md` ← Auto-created!

### Channel-Party Bidirectional Links

```yaml
# parties/roshan-rao.md
---
id: pty_abc
channel_id: '[[channels/party-roshan-rao]]'  # Link to channel
---

# channels/party-roshan-rao.md
---
id: ch_xyz
belongs_to: '[[parties/roshan-rao]]'  # Link to party
---
```

**Obsidian backlinks show both directions automatically!**

## AI Context Loading

### Auto-Load Party Context

When user opens `#roshan-rao` channel:

```typescript
async function loadChannelContext(channelId: string) {
  // 1. Load channel entity
  const channel = await loadEntity('channels', channelId);

  // 2. If party-channel, load Party
  if (channel.channel_type === 'party-channel') {
    const party = await loadEntity('parties', channel.belongs_to);
    const individual = await loadEntity('individuals', party.individual_id);

    // 3. Load related entities
    const identifications = await loadPartyIdentifications(party.id);
    const contactPoints = await loadContactPoints(party.id);

    // 4. Build AI context
    const context = {
      party,
      individual,
      identifications,
      contactPoints,
      research: party.party_type === 'Individual' ? await loadResearcherProfile(party.id) : null,
    };

    // 5. Send to AI as system context
    return context;
  }
}
```

**AI System Prompt** (auto-generated):

```
You are an AI assistant in the #roshan-rao channel.

CONTEXT:
Party: Roshan Rao (Individual)
- Current Position: Research Scientist
- Institution: EvolutionaryScale.ai
- Research Areas: Protein language models, structural biology
- H-index: 42
- ORCID: 0000-0001-2345-6789

You are helping users discuss and collaborate about Roshan Rao.
Provide relevant context, draft communications, and suggest action items.
```

**Result**: AI "knows" who the conversation is about!

## Benefits of Object-Channel Pattern

### 1. Contextual AI

**Without Object Context**:
```
User: What does Roshan work on?
AI: I don't know who you're referring to. Can you provide more context?
```

**With Object Context** (in #roshan-rao):
```
User: What does Roshan work on?
AI: Roshan Rao is a Research Scientist at EvolutionaryScale working on protein language models. His key projects include ESM-2 and ESMFold. He focuses on using deep learning for protein structure prediction and design.
```

### 2. Automatic Organization

All discussions about Roshan:
- Meeting notes
- Email drafts
- Research summaries
- Outreach strategies
- Follow-up tasks

**All in one place**: `#roshan-rao`

No need to:
- Tag messages
- Search through chat history
- Remember which channel you discussed this in

### 3. Team Collaboration

Multiple team members can collaborate in context:

```
# #roshan-rao

Alice: Let's invite Roshan to our webinar
Bob: Great idea! What topic?
Alice: Protein design with ESM models
Codex (AI): Based on Roshan's publications, he's presented on this topic at AAAS 2024. Here's a suggested email draft...
```

Everyone sees the same context!

### 4. Audit Trail

Complete history of all Party interactions:
- Who contacted Roshan?
- What was discussed?
- What decisions were made?
- What are next steps?

All in the channel history!

### 5. Search & Discovery

**Find all discussions about protein design**:
- Search messages in `#roshan-rao`
- Search messages in `#alex-rives`
- Search messages in `#evolutionaryscale`

**Find all ESM-related Parties**:
- Filter Parties by research area
- See which Parties mention "ESM" in their profiles

## Extensibility: Other Object Types

### Future: Opportunity Channels

```yaml
# opportunities/esm3-integration.md
---
id: opp_01k8z...
name: ESM3 Integration
amount: 50000
stage: Proposal
close_date: 2025-12-31

# Relationships
account: '[[parties/evolutionaryscale-ai]]'
primary_contact: '[[parties/roshan-rao]]'

# Channel
channel_id: '[[channels/opp-esm3-integration]]'
---

# channels/opp-esm3-integration.md
---
id: ch_01k8z...
channel_type: opp-channel
belongs_to_type: opportunity
belongs_to: '[[opportunities/esm3-integration]]'
---
```

**Sidebar**:
```
OPPORTUNITIES
  💰 ESM3 Integration ($50k) → #esm3-integration-opp
      Stage: Proposal | Close: Dec 31
      Contact: Roshan Rao
```

**AI Context**: AI knows deal amount, stage, contacts, company!

### Future: Project Channels

```yaml
# projects/q4-product-launch.md
---
id: prj_01k8z...
name: Q4 Product Launch
status: In Progress
due_date: 2025-12-15

# Team
owner: '[[users/alice]]'
members:
  - '[[users/bob]]'
  - '[[users/charlie]]'

# Channel
channel_id: '[[channels/project-q4-launch]]'
---
```

**Sidebar**:
```
PROJECTS
  🚀 Q4 Product Launch → #q4-launch
      Status: In Progress | Due: Dec 15
      Team: Alice, Bob, Charlie
```

## Implementation Strategy

### Phase 1: Party-Channel (Now)

1. ✅ Create Party entity
2. ✅ Auto-create channel for Party
3. ✅ Link Party ↔ Channel
4. ✅ Show Parties in sidebar
5. ✅ Load Party context for AI

### Phase 2: Rich Party UI

1. Party detail panel
2. Party profile view
3. Quick actions (email, call, note)
4. Related parties (coworkers, collaborators)

### Phase 3: Other Objects

1. Opportunity channels
2. Project channels
3. Custom object channels

## Conclusion

The **Object-Channel Pattern** transforms chat from unstructured conversation to **contextual collaboration**:

- Every Party has a channel
- AI knows what object you're discussing
- Team collaborates in context
- Complete audit trail
- Natural organization

This is sales4's "perfected Salesforce" architecture:
- Party is first-class (not `Party__c`)
- Channels auto-created (not manual)
- AI-native (not bolt-on)
- Vault-based (not database tables)
- Obsidian-compatible (graph view, wikilinks)

**Result**: Intelligence platform where every entity becomes a collaborative workspace!
