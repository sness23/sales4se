# Research: Party App - Customer 360 View

**Date:** 2025-10-30
**Purpose:** Build a Customer 360 view app with feature parity to Salesforce Customer 360/Service Cloud Console

## Executive Summary

The **party-app** will be a React-based Customer 360 view application that provides a unified interface for viewing and interacting with Party records. It combines the best features of Salesforce's Customer 360, Data Cloud unified profiles, and Service Cloud agent console into a single, integrated experience.

**Key Features:**
- Split-view layout: Chat on left, customer profile on right
- Integration with comms-app for record-based chat
- Activity timeline showing all record changes
- Contact points management (email, phone, address)
- Real-time updates via WebSocket
- 360-degree view of customer relationships, activities, and history

## Salesforce Customer 360 Overview

### What is Customer 360?

**Salesforce Customer 360** is a unified platform that connects all customer data across departments—Sales, Marketing, Service, Commerce, and IT—into a single, real-time view accessible to everyone in the organization.

**Core Value Proposition:**
- Breaks down data silos across departments
- Creates unified customer profiles from multiple touchpoints
- Provides real-time data integration across all systems
- Enables AI-powered insights and personalized engagement

**The Vision:**
> "Customer 360 solves the challenge of disconnected systems by creating a unified customer profile across all departments. It connects every touchpoint, from purchase history to support interactions, into a single real-time view that everyone in your organization can access."

## Customer 360 Architecture

### Three-Layer Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Presentation Layer                        │
│  (Service Console, Sales Console, Marketing Dashboard)       │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    Unified Profile Layer                     │
│         (Data Cloud, Identity Resolution, 360 ID)            │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                      Data Source Layer                       │
│    (CRM, Marketing Cloud, Commerce Cloud, External APIs)     │
└─────────────────────────────────────────────────────────────┘
```

### Data Cloud & Unified Profiles

**Salesforce Data Cloud** (formerly Customer 360 Audiences) is the CDP (Customer Data Platform) that powers Customer 360:

1. **Real-Time Data Ingestion:**
   - Ingests data from websites, mobile apps, IoT devices, CRM systems, call centers, in-store interactions, and legacy platforms
   - Uses native connectors, APIs, and MuleSoft integrations
   - Updates profiles in real-time as customer actions occur

2. **Identity Resolution:**
   - Data Manager intelligently links related records to build a single unified customer identity (a unique "360 ID")
   - Matches identifiers like email addresses, phone numbers, and device IDs using configurable rules
   - Merges all customer data—contact details, preferences, behaviors, and consent settings—into one trusted profile

3. **Unified Profiles:**
   - Links data from multiple sources into a single profile based on user-configured identity resolution rules
   - Maintains source integrity: doesn't create a single "best" value, keeps all original data intact
   - Users can "traverse data in either direction, up to the source data or down to the unified individual"

**Key Data Model Objects:**

- **Unified Individual DMO** - Displays reconciled attributes like name, contact information, and other consolidated customer attributes
- **Unified Link Individual DMO** - Serves as the bridge between source data and the unified view, retaining references to original data sources

## Customer 360 Data Model

### Core Data Model Components

The **Customer 360 Data Model** is Data Cloud's standard data model that makes data interoperable and provides seamless, scalable integration. It's a single, integrated data model that brings customer data from many sources together into one complete picture.

### Individual and Contact Points

**Required Objects:**
Data Cloud requires five foundational data model objects:
1. **Individual** - The person entity
2. **Party Identification** - Identity linking
3. **Contact Point Email** - Email addresses
4. **Contact Point Phone** - Phone numbers
5. **Contact Point Address** - Physical addresses

**Contact Point Structure:**

```yaml
Individual:
  id: ind_01HXXXXXXXXXXXXXXXXXXX
  name: "Rachel Rodriguez"

ContactPointEmail:
  id: cpe_01HXXXXXXXXXXXXXXXXXXX
  individualId: ind_01HXXXXXXXXXXXXXXXXXXX  # ManyToOne relationship
  emailAddress: "rachel@example.com"
  emailType: "Work"
  isPrimary: true

ContactPointPhone:
  id: cpp_01HXXXXXXXXXXXXXXXXXXX
  individualId: ind_01HXXXXXXXXXXXXXXXXXXX  # ManyToOne relationship
  phoneNumber: "+1-415-555-1234"
  phoneType: "Mobile"
  isPrimary: true

ContactPointAddress:
  id: cpa_01HXXXXXXXXXXXXXXXXXXX
  individualId: ind_01HXXXXXXXXXXXXXXXXXXX  # ManyToOne relationship
  street: "123 Market St"
  city: "San Francisco"
  state: "CA"
  postalCode: "94103"
  country: "USA"
  addressType: "Billing"
  isPrimary: true
```

**Cardinality:**
Contact point address, contact point email, and contact point phone are related to the Individual Id field with **ManyToOne cardinality**, meaning that multiple addresses and phone numbers can relate to a single individual.

### Data Model Objects (DMOs)

A **data model object (DMO)** is a grouping of data in the Customer 360 Data Model that describes an instance of a thing or an action. An **attribute** is a standardized piece of information about a DMO, often contained in a field.

**Common DMOs:**
- Individual
- ContactPoint (Email, Phone, Address)
- Engagement
- Order
- Case
- Opportunity
- Activity

## Service Cloud Console: Agent View

### Overview

The **Service Cloud Console** (also called Lightning Service Console) is the agent-facing interface that provides a 360-degree view of every customer. It's designed specifically for customer service agents to efficiently handle customer inquiries.

**Key Statistics:**
- 28% more productive
- 31% faster contact resolution
- 32% increase in customer satisfaction

### Console Layout: Three-Column Split View

The Service Cloud Console uses a **three-column layout** designed to minimize clicking and scrolling:

```
┌──────────────┬────────────────────────────────┬──────────────────┐
│              │                                │                  │
│   Column 1   │          Column 2              │    Column 3      │
│   (Left)     │         (Center)               │    (Right)       │
│              │                                │                  │
│ • Case List  │ • Highlights Panel             │ • Related Lists  │
│ • Quick Nav  │ • Activity Timeline/Case Feed  │ • Knowledge      │
│ • Split View │ • Case Details                 │ • Related Cases  │
│ • Collapsible│ • Contact Info                 │ • Chatter Feed   │
│              │ • Actions & Recommendations    │                  │
│              │                                │                  │
└──────────────┴────────────────────────────────┴──────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│                         Utility Bar                               │
│         (History, Notes, Macros, Omni-Channel, Softphone)         │
└──────────────────────────────────────────────────────────────────┘
```

### Column 1: Left Panel (Split View)

**Purpose:** Quick navigation and list management

**Features:**
- **Collapsible split view** - Can be hidden or shown to optimize screen real estate
- **List views** - Quick access to cases, accounts, contacts
- **Quick reference** - Switch between records without losing context
- **Example:** "The Accounts list view remains open on the left side of the console, and the account information opens on the right, in the main workspace"

**User Control:**
- Collapse or expand as needed
- Persists selection across tabs
- Enables side-by-side navigation

### Column 2: Center Panel (Main Workspace)

**Purpose:** Primary customer information and interaction area

**Components:**

1. **Highlights Panel**
   - Key customer information at a glance
   - Customizable fields (name, status, priority, owner, etc.)
   - Always visible at top of workspace

2. **Activity Timeline / Case Feed**
   - **Timeline display of all case events**
   - Includes every customer interaction:
     - Emails
     - Calls
     - Social networking posts
     - Meeting notes
     - Progress through workflows
     - Internal communications
   - Chronological view
   - "Anyone on the team can view case status and events and jump in to help at any time"

3. **Case Details Tab**
   - Specific information about cases
   - Contact and account information
   - **Accessible without switching screens**

4. **Record Tabs**
   - Multiple records open as tabs
   - Sub-tabs under parent records
   - Example: Case is primary tab, with related Contacts, Knowledge, and Emails as subtabs

5. **Actions & Recommendations**
   - To-do list for agents
   - Flows and quick actions
   - Next Best Action recommendations

### Column 3: Right Panel (Related Information)

**Purpose:** Contextual information and knowledge

**Components:**
- **Related Lists** - Related cases, contacts, opportunities
- **Knowledge Articles** - Relevant FAQs and scripts accessible without leaving workspace
- **Related Cases** - Cases from the same account
- **Chatter Feed** - Team collaboration and updates

**Configuration:**
- Order of related items can be customized
- Which related items are displayed is configurable
- Integration with Lightning Knowledge

### Bottom: Utility Bar

**Purpose:** Quick access to frequently used tools

**Features:**
- **Docked panel** at bottom of console
- **Customizable shortcuts** to tools and apps agents use most
- **Common Tools:**
  - History
  - Notes
  - Macros (automate repetitive tasks)
  - Omni-Channel
  - Open CTI Softphone

**Persistence:**
- Always accessible regardless of which record is open
- Maintains state across navigation

### Navigation and Tabs

**Object Menu:**
- Dropdown at top for selecting record types (cases, accounts, contacts, etc.)
- Access to list views

**Tab Management:**
- New tab created when clicking records
- Switch between different records without losing place
- Sub-tabs nest under parent tabs (e.g., Contact under Case)

**App Launcher:**
- Access to customized console application
- Switch between different console apps

## Activity Timeline: Key Feature

### Purpose

The **Activity Timeline** is a core component of the Customer 360 view, providing a chronological display of all customer interactions and activities.

**Supported Objects:**
- Accounts
- Contacts
- Claims
- Cases
- Leads
- Opportunities
- Custom activity-based objects

### Timeline Structure

The Activity Timeline displays information in **three rows per activity:**

1. **Row 1: Header**
   - For tasks: Subject and due date
   - For events: Subject and start date
   - For calls/emails: Subject and logged sent date

2. **Row 2: Summary**
   - Auto-generated activity details
   - Quick overview of what happened

3. **Row 3: Custom Details**
   - Customizable field display
   - Order of fields can be configured
   - Event and task compact layouts control this

### Timeline Features

**Activity Types:**
- Tasks
- Events
- Calls
- Emails
- Meetings
- Notes
- Social media posts
- Workflow progress
- Internal communications

**UI Elements:**
- **Icons** for each activity type (customizable)
- **Standard Fields:**
  - Subject
  - External Attendees
  - Note (up to 32,000 characters)
  - Activity Date
- **View All Option** - Opens new tab listing all activities
- **Add Activity** - Quick action to log new activities

**Integration:**
- **Einstein Activity Capture** - AI system that analyzes all activities
- **Data-driven insights** visually conveyed
- **Guidance** on best route for desired outcomes

**Configuration:**
- Enable via Setup → Record Page Settings → Default Activities View → Activity Timeline
- Customizable activity types with custom fields
- Sync to Salesforce Activity checkbox for task object integration

### Technical Implementation

**Lightning Design System:**
- Salesforce provides HTML tags and CSS class names for custom implementations
- Components: `ActivityTimeline` and `ActivityTimelineItem`
- Reference: https://www.lightningdesignsystem.com/components/activity-timeline/

## Customer 360 Features for Party App

### Essential Features (Feature Parity with Salesforce)

Based on the research, here are the must-have features for party-app to achieve feature parity:

#### 1. Split-View Layout

**Left Side: Chat/Activity Panel**
- Integration with comms-app for record-based chat
- Activity timeline showing all record changes
- Chronological display of:
  - Chat messages
  - Event log entries (create, update, delete)
  - Activities (meetings, calls, notes)
  - System updates
- Collapsible panel for more screen space
- Real-time updates via WebSocket

**Right Side: Customer Profile Panel**
- Highlights section at top (key info at a glance)
- Profile picture/avatar
- Contact points section
- Related records
- Relationship graph
- Scrollable content area

#### 2. Unified Profile View

**Core Profile Information:**
- Party ID and type (Individual, Organization, Household)
- Name and display name
- Role (customer, prospect, partner, salesperson, etc.)
- Status (active, inactive)
- Profile picture/avatar
- Created and updated timestamps

**Contact Points:**
- **Email Addresses** (multiple, with primary flag)
  - Email address
  - Type (Work, Personal, Other)
  - Is primary?
  - Verified status
- **Phone Numbers** (multiple, with primary flag)
  - Phone number
  - Type (Mobile, Work, Home, Fax, Other)
  - Is primary?
  - Extension
- **Addresses** (multiple, with primary flag)
  - Street address
  - City, State/Province, Postal Code
  - Country
  - Type (Billing, Shipping, Mailing, Other)
  - Is primary?

**Additional Contact Information:**
- Website
- Social media profiles (LinkedIn, Twitter, etc.)
- Preferred communication method
- Timezone
- Language preference

#### 3. Activity Timeline

**Timeline Display:**
- Chronological view of all activities (newest first or oldest first toggle)
- Three-row structure per activity:
  - Header: Type icon, subject, timestamp
  - Summary: Auto-generated or manual description
  - Details: Customizable fields, expandable for full view

**Activity Types:**
- Chat messages (from comms-app)
- Event log entries (from vault/_logs)
- Meetings and calls
- Emails
- Notes and comments
- System updates (field changes)
- Relationship changes
- Opportunity updates

**Timeline Features:**
- Filter by activity type
- Date range filter
- Search within timeline
- View all in separate page
- Quick add activity button
- Export timeline

#### 4. Relationships View

**Relationship Display:**
- Visual graph of related parties
- List view of relationships with:
  - Related party name and type
  - Relationship type (Manages, ReportsTo, WorksWith, etc.)
  - Start date
  - End date (if relationship ended)
  - Context/notes
- Add/edit/end relationships
- Quick navigate to related party's 360 view

#### 5. Related Records

**Tabs or Accordion for:**
- **Accounts** - If party is a contact, show related accounts
- **Opportunities** - Sales deals involving this party
  - Stage, amount, close date
  - Owner
  - Quick actions (update stage, add note)
- **Cases** - Support cases (if applicable)
  - Status, priority
  - Quick actions (update, resolve)
- **Activities** - All logged activities
- **Tasks** - Open and completed tasks
- **Notes** - All notes about this party
- **Files** - Attachments and documents

#### 6. Highlights Panel

**Quick View Fields:**
- Party name and type
- Account (if contact)
- Owner/assigned to
- Status
- Last contacted date
- Next scheduled activity
- Custom fields (quota, territory for salespeople)

**Customizable:**
- Admin can choose which fields appear
- Order of fields
- Conditional display based on party type

#### 7. Actions & Recommendations

**Quick Actions:**
- Send email
- Log a call
- Schedule meeting
- Create opportunity
- Create case
- Add note
- Upload file

**Smart Recommendations:**
- "Haven't contacted in 30 days"
- "Opportunity close date approaching"
- "Similar parties also interested in..."
- Next best action based on AI analysis

#### 8. Real-Time Updates

**WebSocket Integration:**
- Subscribe to party record updates
- Live updates when other users make changes
- Chat messages appear instantly
- Event log updates in real-time
- Notification badges for new activity

#### 9. Responsive Design

**Layout Adaptations:**
- Desktop: Full three-column layout (if we add center column)
- Tablet: Collapsible left panel, main content responsive
- Mobile: Single column, tabs for chat vs. profile

## Party App Technical Architecture

### Frontend Stack

**Core Technologies:**
- **React 18+** with TypeScript
- **Vite** for build and dev server
- **React Router** for navigation
- **TailwindCSS** for styling
- **Lucide React** for icons

**State Management:**
- **React Context** for global state
- **React Query** (or SWR) for server state and caching
- **WebSocket** for real-time updates

**UI Components:**
- **Headless UI** or **Radix UI** for accessible components
- **Custom components** for timeline, contact points, etc.
- **React Virtualized** or **React Window** for long lists/timelines

### Backend Integration

**API Endpoints (src/api.ts):**
```typescript
// Party CRUD
GET    /api/parties              // List all parties
GET    /api/parties/:id          // Get party by ID
POST   /api/parties              // Create party
PUT    /api/parties/:id          // Update party
DELETE /api/parties/:id          // Delete party

// Contact Points
GET    /api/parties/:id/contact-points      // Get all contact points
POST   /api/parties/:id/contact-points      // Add contact point
PUT    /api/parties/:id/contact-points/:cpId // Update contact point
DELETE /api/parties/:id/contact-points/:cpId // Delete contact point

// Relationships
GET    /api/parties/:id/relationships       // Get all relationships
POST   /api/parties/:id/relationships       // Add relationship
PUT    /api/parties/:id/relationships/:relId // Update relationship
DELETE /api/parties/:id/relationships/:relId // End relationship

// Related Records
GET    /api/parties/:id/opportunities       // Get opportunities
GET    /api/parties/:id/activities          // Get activities
GET    /api/parties/:id/cases               // Get cases

// Activity Timeline
GET    /api/parties/:id/timeline            // Get full timeline
GET    /api/parties/:id/timeline?type=chat  // Filtered timeline

// Chat Integration (via comms-app)
GET    /api/channels/:partyId               // Get party's chat channel
POST   /api/channels/:partyId/messages      // Send message
```

**WebSocket Events:**
```typescript
// Subscribe to party updates
ws.send({ type: 'subscribe', entityType: 'party', entityId: 'pty_...' })

// Receive updates
{ type: 'party:updated', partyId: 'pty_...', changes: {...} }
{ type: 'party:message', partyId: 'pty_...', message: {...} }
{ type: 'party:activity', partyId: 'pty_...', activity: {...} }
```

### Data Model Extensions

**Party Schema Extensions (vault/_schemas/Party.schema.json):**
```json
{
  "properties": {
    "contactPoints": {
      "type": "object",
      "properties": {
        "emails": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": { "type": "string" },
              "email": { "type": "string", "format": "email" },
              "type": { "enum": ["Work", "Personal", "Other"] },
              "isPrimary": { "type": "boolean" },
              "verified": { "type": "boolean" }
            }
          }
        },
        "phones": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": { "type": "string" },
              "number": { "type": "string" },
              "type": { "enum": ["Mobile", "Work", "Home", "Fax", "Other"] },
              "isPrimary": { "type": "boolean" },
              "extension": { "type": "string" }
            }
          }
        },
        "addresses": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": { "type": "string" },
              "street": { "type": "string" },
              "city": { "type": "string" },
              "state": { "type": "string" },
              "postalCode": { "type": "string" },
              "country": { "type": "string" },
              "type": { "enum": ["Billing", "Shipping", "Mailing", "Other"] },
              "isPrimary": { "type": "boolean" }
            }
          }
        }
      }
    },
    "profilePicture": {
      "type": "string",
      "description": "URL or path to profile picture"
    },
    "timezone": { "type": "string" },
    "language": { "type": "string" },
    "preferredContactMethod": {
      "enum": ["Email", "Phone", "SMS", "Chat"]
    }
  }
}
```

**SQLite Schema Extensions (src/lib/database.ts):**
```sql
-- Contact Points Tables
CREATE TABLE IF NOT EXISTS contact_point_emails (
  id TEXT PRIMARY KEY,
  party_id TEXT NOT NULL,
  email TEXT NOT NULL,
  type TEXT CHECK(type IN ('Work', 'Personal', 'Other')),
  is_primary INTEGER DEFAULT 0,
  verified INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (party_id) REFERENCES parties(id)
);

CREATE TABLE IF NOT EXISTS contact_point_phones (
  id TEXT PRIMARY KEY,
  party_id TEXT NOT NULL,
  number TEXT NOT NULL,
  type TEXT CHECK(type IN ('Mobile', 'Work', 'Home', 'Fax', 'Other')),
  is_primary INTEGER DEFAULT 0,
  extension TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (party_id) REFERENCES parties(id)
);

CREATE TABLE IF NOT EXISTS contact_point_addresses (
  id TEXT PRIMARY KEY,
  party_id TEXT NOT NULL,
  street TEXT,
  city TEXT,
  state TEXT,
  postal_code TEXT,
  country TEXT,
  type TEXT CHECK(type IN ('Billing', 'Shipping', 'Mailing', 'Other')),
  is_primary INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (party_id) REFERENCES parties(id)
);

-- Extended Parties Table
ALTER TABLE parties ADD COLUMN profile_picture TEXT;
ALTER TABLE parties ADD COLUMN timezone TEXT;
ALTER TABLE parties ADD COLUMN language TEXT;
ALTER TABLE parties ADD COLUMN preferred_contact_method TEXT;
ALTER TABLE parties ADD COLUMN last_contacted_at TEXT;
```

### Directory Structure

```
party-app/
├── package.json
├── vite.config.ts
├── tsconfig.json
├── index.html
├── public/
│   └── default-avatar.png
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── components/
│   │   ├── layout/
│   │   │   ├── PartyLayout.tsx          # Main split-view layout
│   │   │   ├── LeftPanel.tsx            # Chat/activity panel
│   │   │   ├── RightPanel.tsx           # Profile panel
│   │   │   └── UtilityBar.tsx           # Bottom utility bar (optional)
│   │   ├── profile/
│   │   │   ├── PartyHeader.tsx          # Name, avatar, highlights
│   │   │   ├── ContactPoints.tsx        # Emails, phones, addresses
│   │   │   ├── ContactPointEmail.tsx    # Single email display/edit
│   │   │   ├── ContactPointPhone.tsx    # Single phone display/edit
│   │   │   ├── ContactPointAddress.tsx  # Single address display/edit
│   │   │   ├── ProfileSection.tsx       # Generic profile section
│   │   │   └── HighlightsPanel.tsx      # Key info at a glance
│   │   ├── timeline/
│   │   │   ├── ActivityTimeline.tsx     # Main timeline component
│   │   │   ├── TimelineItem.tsx         # Single timeline entry
│   │   │   ├── TimelineFilters.tsx      # Filter by type, date
│   │   │   └── AddActivity.tsx          # Quick add activity
│   │   ├── relationships/
│   │   │   ├── RelationshipsGraph.tsx   # Visual graph
│   │   │   ├── RelationshipsList.tsx    # List view
│   │   │   ├── RelationshipCard.tsx     # Single relationship
│   │   │   └── AddRelationship.tsx      # Add new relationship
│   │   ├── related/
│   │   │   ├── RelatedRecords.tsx       # Tabs/accordion
│   │   │   ├── OpportunitiesList.tsx    # Opportunities list
│   │   │   ├── ActivitiesList.tsx       # Activities list
│   │   │   └── CasesList.tsx            # Cases list
│   │   ├── chat/
│   │   │   ├── ChatPanel.tsx            # Chat interface
│   │   │   ├── ChatMessage.tsx          # Single message
│   │   │   ├── ChatInput.tsx            # Message input
│   │   │   └── ChatHistory.tsx          # Scrollable history
│   │   └── common/
│   │       ├── Avatar.tsx               # Avatar component
│   │       ├── Badge.tsx                # Status badges
│   │       ├── Card.tsx                 # Card wrapper
│   │       └── EmptyState.tsx           # No data state
│   ├── hooks/
│   │   ├── useParty.ts                  # Fetch party data
│   │   ├── useContactPoints.ts          # Manage contact points
│   │   ├── useRelationships.ts          # Manage relationships
│   │   ├── useTimeline.ts               # Fetch timeline
│   │   ├── useChat.ts                   # Chat integration
│   │   └── useWebSocket.ts              # WebSocket connection
│   ├── services/
│   │   ├── api.ts                       # API client
│   │   ├── websocket.ts                 # WebSocket client
│   │   └── cache.ts                     # Cache management
│   ├── types/
│   │   ├── party.ts                     # Party types
│   │   ├── contactPoint.ts              # Contact point types
│   │   ├── relationship.ts              # Relationship types
│   │   └── activity.ts                  # Activity types
│   └── utils/
│       ├── formatters.ts                # Date, phone, etc.
│       ├── validators.ts                # Validation helpers
│       └── colors.ts                    # Color schemes
└── CLAUDE.md                            # Project-specific instructions
```

## Implementation Plan

### Phase 1: Foundation (Week 1)

**Goals:**
- Set up party-app React project
- Create two-column collapsible layout
- Implement multi-party tab system
- Basic party data fetching

**Tasks:**
1. Initialize party-app with Vite + React + TypeScript
2. Install dependencies:
   - React Router
   - TailwindCSS (configured for large base font: 18px)
   - React Query (for data fetching/caching)
   - Zustand (for tab state management)
   - Lucide React (for icons)
3. Create PartyLayout with two-column split-view:
   - LeftPanel component (collapsible)
   - RightPanel component (collapsible)
   - Collapse/expand buttons
4. Build PartyTabs component:
   - Tab bar at top
   - Tab management (open, close, switch)
   - Persist state to localStorage
5. Implement basic routing (`/party/:id` with multi-tab support)
6. Create API client for party endpoints
7. Build PartyHeader component with avatar and name
8. Create useParty hook for data fetching
9. Configure TailwindCSS for accessibility:
   - Base font 18px
   - High contrast colors
   - Generous spacing

**Deliverable:** Basic app with multi-tab support and collapsible two-column layout

### Phase 2: Contact Points (Week 2)

**Goals:**
- Implement full contact points CRUD
- Support multiple emails, phones, addresses
- Primary contact point management

**Tasks:**
1. Extend Party schema to include contact points
2. Create contact points API endpoints
3. Update SQLite schema for contact point tables
4. Build ContactPoints component with tabs for each type
5. Create ContactPointEmail, ContactPointPhone, ContactPointAddress components
6. Implement add/edit/delete functionality
7. Add primary flag toggle
8. Form validation for emails, phone numbers, addresses

**Deliverable:** Fully functional contact points management

### Phase 3: Unified History Panel (Week 3)

**Goals:**
- Build unified left panel that combines chat + event log + activities
- Single chronological timeline of everything
- Interactive chat input
- Real-time updates

**Tasks:**
1. Create unified history API endpoint that aggregates:
   - Event log entries (from vault/_logs)
   - Chat messages (from comms-app channel)
   - Activities (meetings, calls, emails)
   - System updates (field changes, status changes)
2. Build UnifiedHistory component with:
   - Single chronological timeline
   - Different visual styles for each event type (chat, field change, activity, etc.)
   - Toggle for newest-first vs oldest-first
   - Infinite scroll or pagination
3. Create HistoryItem component with:
   - Icon/avatar based on type
   - Timestamp
   - Content (message, change description, activity summary)
   - Expandable details for complex events
4. Build ChatInput component at bottom of left panel
5. Integrate with comms-app WebSocket for real-time chat
6. Add event log polling/WebSocket for real-time updates
7. Implement filters (show/hide chat, show/hide system events, etc.)
8. Add search within history

**Deliverable:** Fully functional unified history panel with chat + event log + activities

### Phase 4: Multi-Party Tabs (Week 4)

**Goals:**
- Browser-like tabs for multiple open parties
- Tab management (open, close, switch)
- Keyboard shortcuts
- Recently viewed list

**Tasks:**
1. Build PartyTabs component with:
   - Tab bar at top
   - Individual PartyTab components
   - Close button (×) on each tab
   - Add new tab button (+)
2. Implement tab state management:
   - Track open parties
   - Active party
   - Tab order
   - Persist to localStorage
3. Add keyboard shortcuts:
   - Cmd/Ctrl + 1-9 to switch tabs
   - Cmd/Ctrl + W to close tab
   - Cmd/Ctrl + T to open new tab
4. Build "Recently Viewed" dropdown for quick re-open
5. Handle tab limits (max 10 open tabs?)
6. Add loading states when switching tabs
7. Optimize performance (lazy load tab content)

**Deliverable:** Full multi-party tab system with keyboard shortcuts

### Phase 5: Relationships (Week 5)

**Goals:**
- Visualize party relationships
- CRUD for relationships
- Navigate between related parties

**Tasks:**
1. Create relationships API endpoints
2. Build RelationshipsGraph component (visual)
3. Build RelationshipsList component (table)
4. Create AddRelationship modal
5. Implement relationship type selector
6. Add start/end date handling
7. Enable quick navigation to related party's 360 view
8. Add relationship context/notes

**Deliverable:** Full relationship management with navigation

### Phase 6: Related Records (Week 6)

**Goals:**
- Display opportunities, cases, activities
- Quick actions on related records
- Counts and summaries

**Tasks:**
1. Create API endpoints for related records
2. Build RelatedRecords component with tabs
3. Create OpportunitiesList, CasesList, ActivitiesList
4. Add quick actions (update stage, resolve case, etc.)
5. Display summaries (open opportunities count, total value, etc.)
6. Link to full record views
7. Add create new actions

**Deliverable:** Complete related records view with actions

### Phase 7: Polish & Performance (Week 7)

**Goals:**
- Responsive design
- Performance optimization
- Error handling
- Loading states

**Tasks:**
1. Make layout responsive (mobile, tablet, desktop)
2. Add loading skeletons
3. Implement error boundaries
4. Add retry logic for failed requests
5. Optimize WebSocket reconnection
6. Add toast notifications
7. Implement keyboard shortcuts
8. Add help tooltips
9. Performance profiling and optimization
10. Accessibility audit

**Deliverable:** Production-ready party-app

## Key Differentiators from Salesforce

While we're aiming for feature parity, our party-app will have some unique advantages:

1. **Markdown-First:**
   - All data backed by markdown files in vault/
   - Can edit parties directly in Obsidian or Emacs
   - Git history for all changes

2. **Event-Sourced:**
   - Complete audit trail in event log
   - Can rebuild state from events
   - Time-travel queries possible

3. **Real-Time Collaboration:**
   - Chat integrated directly into record view
   - WebSocket for instant updates
   - No refresh needed

4. **Open Source & Customizable:**
   - Full control over code
   - No vendor lock-in
   - Easy to extend

5. **Unified Party Model:**
   - Customers, salespeople, partners all use same model
   - Flexible relationships
   - Graph-based queries

6. **Lightweight:**
   - No heavy enterprise setup
   - Runs locally or self-hosted
   - Fast and responsive

## Success Criteria

The party-app will be considered successful when it achieves:

1. **Feature Parity:**
   - All core Customer 360 features implemented
   - Split-view layout with chat and profile
   - Activity timeline with all events
   - Contact points management
   - Relationships visualization

2. **Performance:**
   - Page load < 2 seconds
   - Real-time updates < 100ms latency
   - Smooth scrolling on long timelines
   - Responsive UI with no jank

3. **User Experience:**
   - Intuitive navigation
   - Minimal clicks to complete tasks
   - Clear visual hierarchy
   - Helpful error messages
   - Accessible to all users

4. **Integration:**
   - Seamless chat with comms-app
   - Consistent with other apps in ecosystem
   - Shared authentication (Supabase)
   - Unified styling (TailwindCSS)

5. **Maintainability:**
   - Clean, documented code
   - TypeScript for type safety
   - Reusable components
   - Automated tests
   - Easy to extend

## References

### Salesforce Documentation

- **Customer 360 Overview:** https://www.salesforce.com/solutions/customer-360/
- **Data Cloud Documentation:** https://help.salesforce.com/s/articleView?id=data.c360_a_c360datamodel.htm
- **Service Cloud Console:** https://help.salesforce.com/s/articleView?id=service.console_lex_service_intro.htm
- **Activity Timeline:** https://help.salesforce.com/s/articleView?id=sales.activity_timeline_parent.htm

### Trailhead Modules

- **Get to Know Unified Profiles:** https://trailhead.salesforce.com/content/learn/modules/data-and-identity-in-salesforce-cdp/get-to-know-unified-profiles
- **Service Cloud Agent Experience:** https://trailhead.salesforce.com/content/learn/modules/service-cloud-agent-experience/explore-the-service-console
- **Optimize Lightning Service Console:** https://trailhead.salesforce.com/content/learn/projects/set-up-the-service-console/customize-your-lightning-service-console-pages

### Lightning Design System

- **Activity Timeline Component:** https://www.lightningdesignsystem.com/components/activity-timeline/

## Next Steps

1. **Review and approval** of this research document
2. **Create party-app directory structure** and initialize React project
3. **Extend Party schema** to include contact points
4. **Build Phase 1 foundation** (basic layout and data fetching)
5. **Iterate through phases** 2-7 with user feedback

---

## User Decisions (2025-10-30)

After reviewing the research with the user, here are the confirmed design decisions:

### 1. Layout: Two Columns (Collapsible)

**Decision:** Two-column layout only - no three columns
- User needs super big fonts, even 2 columns is a stretch
- **Left column:** Chat + History (combined)
- **Right column:** All tabs (Highlights, Profile, Relationships, Opportunities, etc.)
- **Both columns are collapsible** for maximum flexibility
- When collapsed, show icon/button to re-expand

**Rationale:** Accessibility and readability are paramount. Large fonts + simple layout = better UX.

### 2. Highlights Panel: Pinned Section (Default Tab)

**Decision:** Highlights panel is a **separate pinned section**, chosen by default
- Highlights is the **default selected tab** on the right
- All other tabs (Profile, Contact Points, Relationships, Opportunities, Cases, etc.) are sibling tabs
- Tabs are **all on the right side**
- Chat moves to left and becomes unified history

**Tab Structure (Right Panel):**
```
┌─────────────────────────────────────────────┐
│ [Highlights] [Profile] [Contact Points]     │
│ [Relationships] [Opportunities] [Cases] ... │
├─────────────────────────────────────────────┤
│                                             │
│         Selected Tab Content                │
│                                             │
└─────────────────────────────────────────────┘
```

### 3. Chat = History (Unified Left Panel)

**Decision:** Chat is **not just chat** - it's the complete history
- Shows **all changes to the object** (event log entries)
- Shows **chat messages** (from comms-app)
- Shows **system updates** (field changes, status changes)
- Shows **activities** (calls, emails, meetings)
- **Chronological timeline** of everything
- User can **add chat messages** directly in this view
- **Two things at once:** Interactive chat + complete audit trail

**This is genius!** The left panel becomes the single source of truth for "what happened with this customer."

### 4. Multiple Party Tabs: YES!

**Decision:** **Support multiple party views as tabs at the top**
- User quote: "oh, i really love that one. like tabs at the top and you can flip between them? that sound hot"
- **Browser-like tabs** across the top of the app
- Each tab shows a different party's 360 view
- Click to switch between open parties
- Close tab with X button
- **Keyboard shortcuts** to switch between tabs (Cmd+1, Cmd+2, etc.)
- **Recently viewed** parties for quick re-open

**Example:**
```
┌──────────────────────────────────────────────────────────────┐
│ [Alice Johnson ×] [Acme Corp ×] [Bob Smith ×] [+]            │
└──────────────────────────────────────────────────────────────┘
┌──────────────────────────────────────────────────────────────┐
│  Left: Chat/History     │  Right: Highlights (selected)       │
│  (collapsible)          │  (collapsible)                      │
└──────────────────────────────────────────────────────────────┘
```

### 5. Accessibility: Large Fonts

**Decision:** Design for **super big fonts** from the start
- Base font size: 18px minimum (user configurable up to 24px+)
- Clear visual hierarchy with size/weight/color
- High contrast colors
- Generous spacing and padding
- Icons with labels (not icon-only buttons)
- Responsive to browser zoom (200%+ support)

### Updated Layout Specification

```
┌──────────────────────────────────────────────────────────────────────┐
│  Party Tabs: [Alice Johnson ×] [Acme Corp ×] [+ New]                 │
├──────────────────────────┬───────────────────────────────────────────┤
│                          │                                           │
│   Left Panel (40%)       │   Right Panel (60%)                       │
│   [Collapse →]           │   [← Collapse]                            │
│                          │                                           │
│  ┌────────────────────┐  │  ┌─────────────────────────────────────┐ │
│  │  Chat/History      │  │  │ Tabs: [Highlights] [Profile]        │ │
│  │  ─────────────     │  │  │       [Contact Points] [Related]... │ │
│  │                    │  │  ├─────────────────────────────────────┤ │
│  │  💬 Chat messages  │  │  │                                     │ │
│  │  📝 Field changes  │  │  │      Selected Tab Content           │ │
│  │  📅 Activities     │  │  │                                     │ │
│  │  🔄 System events  │  │  │   (Highlights panel by default)     │ │
│  │                    │  │  │                                     │ │
│  │  All in chrono     │  │  │                                     │ │
│  │  order (newest     │  │  │                                     │ │
│  │  first or oldest   │  │  │                                     │ │
│  │  first toggle)     │  │  │                                     │ │
│  │                    │  │  │                                     │ │
│  │  ┌──────────────┐  │  │  │                                     │ │
│  │  │ Type message │  │  │  │                                     │ │
│  │  └──────────────┘  │  │  │                                     │ │
│  └────────────────────┘  │  └─────────────────────────────────────┘ │
│                          │                                           │
└──────────────────────────┴───────────────────────────────────────────┘
```

### Updated Component Structure

```typescript
// Top-level app with multi-tab support
<PartyApp>
  <PartyTabs>
    <PartyTab party="pty_alice" />
    <PartyTab party="pty_acme" />
    <AddPartyTab />
  </PartyTabs>

  <ActivePartyView partyId={activePartyId}>
    <SplitLayout>
      <LeftPanel collapsible>
        <UnifiedHistory>
          {/* Chat messages */}
          {/* Event log entries */}
          {/* Activities */}
          {/* System updates */}
          {/* All chronological */}
        </UnifiedHistory>
        <ChatInput />
      </LeftPanel>

      <RightPanel collapsible>
        <TabBar>
          <Tab>Highlights</Tab>
          <Tab>Profile</Tab>
          <Tab>Contact Points</Tab>
          <Tab>Relationships</Tab>
          <Tab>Opportunities</Tab>
          <Tab>Cases</Tab>
          <Tab>Activities</Tab>
        </TabBar>
        <TabContent>
          {/* Selected tab content */}
        </TabContent>
      </RightPanel>
    </SplitLayout>
  </ActivePartyView>
</PartyApp>
```

### Key Features Summary

1. ✅ **Two-column layout** (not three) with collapsible panels
2. ✅ **Unified history** in left panel (chat + event log + activities)
3. ✅ **Tab-based right panel** with Highlights as default
4. ✅ **Multi-party tabs** at top (browser-like experience)
5. ✅ **Large font support** (18px+ with accessibility in mind)
6. ✅ **Keyboard shortcuts** for tab switching
7. ✅ **Responsive collapse** for maximum screen real estate

This design is actually **better than Salesforce** because:
- Simpler (2 columns vs 3)
- More accessible (large fonts, high contrast)
- More efficient (unified history vs scattered info)
- More flexible (collapsible panels, multi-party tabs)
- More modern (tab-based UI everyone understands)

### Unified History: Event Type Examples

The left panel shows different types of events with distinct visual styles:

```
┌─────────────────────────────────────────────────┐
│  Unified History                          [v][^]│
├─────────────────────────────────────────────────┤
│                                                 │
│  💬  You  •  2 minutes ago                      │
│  ───────────────────────────────────────        │
│  Hey, just following up on the Q4 proposal.     │
│  Any updates?                                   │
│                                                 │
│  ─────────────────────────────────────────────  │
│                                                 │
│  📝  System  •  1 hour ago                      │
│  ───────────────────────────────────────        │
│  Stage changed: Prospecting → Qualification     │
│  Amount updated: $50,000 → $75,000              │
│  [View details ▼]                               │
│                                                 │
│  ─────────────────────────────────────────────  │
│                                                 │
│  💬  Alice Johnson  •  3 hours ago              │
│  ───────────────────────────────────────        │
│  Thanks for the demo! Our team loved it.        │
│  Let's schedule a follow-up call.               │
│                                                 │
│  ─────────────────────────────────────────────  │
│                                                 │
│  📅  Activity  •  Yesterday at 2:00 PM          │
│  ───────────────────────────────────────        │
│  Demo call with decision makers                 │
│  Duration: 45 minutes                           │
│  Attendees: Alice, Bob, Carol                   │
│  Notes: Very interested in Enterprise plan...   │
│  [View full notes ▼]                            │
│                                                 │
│  ─────────────────────────────────────────────  │
│                                                 │
│  📧  Email  •  2 days ago                       │
│  ───────────────────────────────────────        │
│  Sent pricing proposal to alice@acme.com        │
│  Subject: "Q4 2025 Enterprise Pricing"          │
│  [View email ▼]                                 │
│                                                 │
│  ─────────────────────────────────────────────  │
│                                                 │
│  🔄  System  •  Oct 25, 2025                    │
│  ───────────────────────────────────────        │
│  Party created by Steve Newcomb                 │
│  Initial stage: Lead                            │
│                                                 │
│  ─────────────────────────────────────────────  │
│                                                 │
│  [Load more...]                                 │
│                                                 │
├─────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────┐   │
│  │ Type a message...                       │   │
│  └─────────────────────────────────────────┘   │
└─────────────────────────────────────────────────┘
```

**Event Type Icons & Colors:**
- 💬 **Chat message** - Blue, conversational
- 📝 **Field change** - Gray, system update
- 📅 **Activity** (meeting/call) - Green, scheduled event
- 📧 **Email** - Purple, communication
- 🔄 **System event** (created, deleted) - Orange, lifecycle
- 📞 **Phone call** - Teal, communication
- 📄 **Note** - Yellow, documentation
- 🎯 **Opportunity update** - Red, sales milestone
- ⚠️ **Case update** - Amber, support event

Each event type has:
- **Icon** (large, easily distinguishable)
- **Sender/Actor** (who did it)
- **Timestamp** (relative or absolute)
- **Summary** (1-2 lines)
- **Expandable details** (optional, for complex events)

**Priority Features (if we had to cut scope):**

Must Have:
- Split-view layout
- Contact points CRUD
- Activity timeline
- Chat integration
- Basic relationships

Nice to Have:
- Visual relationship graph (could start with list view)
- Related records (could add later)
- Advanced filters and search
- Keyboard shortcuts
- Mobile optimization

Could Add Later:
- Highlights panel customization
- Next best action recommendations
- Einstein-like AI insights
- Export timeline
- Custom fields per party type
