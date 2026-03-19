# Party App Implementation Plan

**Date:** 2025-10-30
**Status:** Planning
**Target:** Customer 360 view with feature parity to Salesforce

## Overview

This document provides a detailed, step-by-step implementation plan for building the **party-app** - a Customer 360 view application that displays unified Party records with chat, history, relationships, and related data.

**Core Features:**
- Multi-party tab system (browser-like tabs)
- Two-column collapsible layout
- Unified history (chat + event log + activities + system updates)
- Contact points management (emails, phones, addresses)
- Relationships visualization
- Related records (opportunities, cases, activities)
- Real-time updates via WebSocket
- Large font accessibility (18px+ base)

**Reference Documents:**
- `docs/RESEARCH-party-app.md` - Feature research and design decisions
- `docs/RESEARCH-salesperson-party.md` - Party model for salespeople

## Architecture Overview

### Tech Stack

**Frontend:**
- React 18+
- TypeScript (strict mode)
- Vite (dev server + build)
- TailwindCSS (18px base font)
- React Query (data fetching/caching)
- Zustand (tab state management)
- React Router (routing)
- Lucide React (icons)
- WebSocket client (real-time updates)

**Backend (Existing):**
- Express API (src/api.ts)
- SQLite database (vault/crm.db)
- Event log (vault/_logs/*.md)
- WebSocket server (already in src/api.ts)

**Integration Points:**
- comms-app (chat channel per party)
- Event log system (vault/_logs)
- SQLite database (party data, contact points, relationships)
- Supabase (authentication)

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        party-app                             │
│  (React + TypeScript + Vite)                                │
│                                                              │
│  ┌────────────────┐  ┌────────────────┐  ┌───────────────┐ │
│  │  Multi-Party   │  │  Two-Column    │  │  Real-Time    │ │
│  │  Tab System    │  │  Layout        │  │  Updates      │ │
│  └────────────────┘  └────────────────┘  └───────────────┘ │
│          │                   │                    │          │
│          └───────────────────┴────────────────────┘          │
│                              ↓                               │
└──────────────────────────────┼───────────────────────────────┘
                               ↓
┌──────────────────────────────┼───────────────────────────────┐
│                    REST API + WebSocket                      │
│                     (src/api.ts)                             │
│                                                              │
│  /api/parties/:id             WebSocket Events               │
│  /api/parties/:id/history     - party:updated               │
│  /api/parties/:id/contact-points  - party:message           │
│  /api/parties/:id/relationships   - party:activity          │
└──────────────────────────────┼───────────────────────────────┘
                               ↓
┌──────────────────────────────┼───────────────────────────────┐
│                    Data Layer                                │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  SQLite DB   │  │  Event Log   │  │  Comms App   │      │
│  │  (crm.db)    │  │  (_logs/*.md)│  │  (channels)  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└──────────────────────────────────────────────────────────────┘
```

## Directory Structure

```
party-app/
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
├── index.html
├── CLAUDE.md                      # Project instructions for Claude Code
├── public/
│   ├── default-avatar.png
│   └── party-icon.svg
├── src/
│   ├── main.tsx                   # Entry point
│   ├── App.tsx                    # Root component with routing
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── PartyLayout.tsx              # Main two-column layout
│   │   │   ├── LeftPanel.tsx                # History + chat panel
│   │   │   ├── RightPanel.tsx               # Tabbed content panel
│   │   │   ├── CollapseButton.tsx           # Panel collapse/expand
│   │   │   └── SplitViewHandle.tsx          # Resize handle between panels
│   │   │
│   │   ├── tabs/
│   │   │   ├── PartyTabs.tsx                # Tab bar at top
│   │   │   ├── PartyTab.tsx                 # Single tab component
│   │   │   ├── AddPartyTab.tsx              # [+] button to open new party
│   │   │   ├── RecentlyViewed.tsx           # Recently viewed dropdown
│   │   │   └── TabContextMenu.tsx           # Right-click context menu
│   │   │
│   │   ├── history/
│   │   │   ├── UnifiedHistory.tsx           # Main history component
│   │   │   ├── HistoryItem.tsx              # Single history entry
│   │   │   ├── ChatMessage.tsx              # Chat message item
│   │   │   ├── FieldChange.tsx              # Field change item
│   │   │   ├── ActivityItem.tsx             # Activity item
│   │   │   ├── SystemEvent.tsx              # System event item
│   │   │   ├── EmailItem.tsx                # Email item
│   │   │   ├── HistoryFilters.tsx           # Filter controls
│   │   │   ├── ChatInput.tsx                # Message input at bottom
│   │   │   └── HistorySearch.tsx            # Search within history
│   │   │
│   │   ├── highlights/
│   │   │   ├── HighlightsPanel.tsx          # Key info at a glance
│   │   │   ├── HighlightField.tsx           # Single highlight field
│   │   │   └── QuickActions.tsx             # Quick action buttons
│   │   │
│   │   ├── profile/
│   │   │   ├── ProfilePanel.tsx             # Main profile tab
│   │   │   ├── PartyHeader.tsx              # Avatar, name, type
│   │   │   ├── PartyInfo.tsx                # Basic info section
│   │   │   ├── EditPartyModal.tsx           # Edit party modal
│   │   │   └── ProfileField.tsx             # Editable field component
│   │   │
│   │   ├── contact-points/
│   │   │   ├── ContactPointsPanel.tsx       # Main contact points tab
│   │   │   ├── EmailsList.tsx               # List of emails
│   │   │   ├── PhonesList.tsx               # List of phones
│   │   │   ├── AddressesList.tsx            # List of addresses
│   │   │   ├── ContactPointEmail.tsx        # Single email display/edit
│   │   │   ├── ContactPointPhone.tsx        # Single phone display/edit
│   │   │   ├── ContactPointAddress.tsx      # Single address display/edit
│   │   │   ├── AddContactPointModal.tsx     # Add new contact point
│   │   │   └── PrimaryBadge.tsx             # "Primary" badge component
│   │   │
│   │   ├── relationships/
│   │   │   ├── RelationshipsPanel.tsx       # Main relationships tab
│   │   │   ├── RelationshipsList.tsx        # List view of relationships
│   │   │   ├── RelationshipsGraph.tsx       # Visual graph (Phase 5)
│   │   │   ├── RelationshipCard.tsx         # Single relationship card
│   │   │   ├── AddRelationshipModal.tsx     # Add new relationship
│   │   │   └── RelationshipTypeSelector.tsx # Dropdown for relationship type
│   │   │
│   │   ├── related/
│   │   │   ├── RelatedRecordsPanel.tsx      # Main related records tab
│   │   │   ├── OpportunitiesList.tsx        # Opportunities list
│   │   │   ├── CasesList.tsx                # Cases list
│   │   │   ├── ActivitiesList.tsx           # Activities list
│   │   │   ├── OpportunityCard.tsx          # Single opportunity card
│   │   │   ├── CaseCard.tsx                 # Single case card
│   │   │   ├── ActivityCard.tsx             # Single activity card
│   │   │   └── RelatedRecordsSummary.tsx    # Counts and totals
│   │   │
│   │   └── common/
│   │       ├── Avatar.tsx                   # Avatar component
│   │       ├── Badge.tsx                    # Badge component
│   │       ├── Button.tsx                   # Button component
│   │       ├── Card.tsx                     # Card wrapper
│   │       ├── EmptyState.tsx               # No data state
│   │       ├── ErrorBoundary.tsx            # Error boundary
│   │       ├── LoadingSkeleton.tsx          # Loading skeleton
│   │       ├── Modal.tsx                    # Modal wrapper
│   │       ├── SearchInput.tsx              # Search input
│   │       ├── Tabs.tsx                     # Generic tabs component
│   │       └── Tooltip.tsx                  # Tooltip component
│   │
│   ├── hooks/
│   │   ├── useParty.ts                      # Fetch party data
│   │   ├── usePartyHistory.ts               # Fetch unified history
│   │   ├── useContactPoints.ts              # Manage contact points
│   │   ├── useRelationships.ts              # Manage relationships
│   │   ├── useOpportunities.ts              # Fetch opportunities
│   │   ├── useCases.ts                      # Fetch cases
│   │   ├── useActivities.ts                 # Fetch activities
│   │   ├── useChat.ts                       # Chat integration
│   │   ├── useWebSocket.ts                  # WebSocket connection
│   │   ├── useKeyboardShortcuts.ts          # Keyboard shortcuts
│   │   └── useLocalStorage.ts               # LocalStorage helpers
│   │
│   ├── services/
│   │   ├── api.ts                           # API client
│   │   ├── websocket.ts                     # WebSocket client
│   │   ├── cache.ts                         # Cache management
│   │   └── auth.ts                          # Supabase auth
│   │
│   ├── store/
│   │   ├── tabStore.ts                      # Zustand store for tabs
│   │   ├── uiStore.ts                       # UI state (collapsed panels, etc.)
│   │   └── types.ts                         # Store types
│   │
│   ├── types/
│   │   ├── party.ts                         # Party types
│   │   ├── contactPoint.ts                  # Contact point types
│   │   ├── relationship.ts                  # Relationship types
│   │   ├── activity.ts                      # Activity types
│   │   ├── opportunity.ts                   # Opportunity types
│   │   ├── case.ts                          # Case types
│   │   └── history.ts                       # History/timeline types
│   │
│   ├── utils/
│   │   ├── formatters.ts                    # Date, phone, currency formatters
│   │   ├── validators.ts                    # Validation helpers
│   │   ├── colors.ts                        # Color utilities
│   │   ├── icons.ts                         # Icon mapping for event types
│   │   └── keyboard.ts                      # Keyboard shortcut helpers
│   │
│   └── styles/
│       ├── globals.css                      # Global styles
│       └── tailwind.css                     # Tailwind imports
│
└── tests/
    ├── unit/
    │   ├── components/
    │   ├── hooks/
    │   └── utils/
    └── integration/
        └── party-app.spec.ts
```

## Phase 1: Foundation (Week 1)

### Goals
- ✅ Set up party-app React project
- ✅ Create two-column collapsible layout
- ✅ Implement multi-party tab system
- ✅ Basic party data fetching
- ✅ Configure for accessibility (18px base font)

### Tasks

#### 1.1 Project Initialization

**Create party-app directory:**
```bash
cd /Users/sness/data/dev/doibio
mkdir party-app
cd party-app
```

**Initialize Vite project:**
```bash
npm create vite@latest . -- --template react-ts
npm install
```

**Install dependencies:**
```bash
# Core
npm install react-router-dom

# State management
npm install zustand
npm install @tanstack/react-query

# UI
npm install -D tailwindcss postcss autoprefixer
npm install lucide-react
npm install clsx tailwind-merge

# API/WebSocket
npm install axios
npm install socket.io-client

# Auth
npm install @supabase/supabase-js

# Dev dependencies
npm install -D @types/node
npm install -D vitest @testing-library/react @testing-library/jest-dom
```

**Initialize TailwindCSS:**
```bash
npx tailwindcss init -p
```

#### 1.2 Configure TailwindCSS for Accessibility

**tailwind.config.js:**
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontSize: {
        // Base font size: 18px (large for accessibility)
        base: '18px',
        sm: '16px',
        xs: '14px',
        lg: '20px',
        xl: '24px',
        '2xl': '28px',
        '3xl': '32px',
      },
      spacing: {
        // Generous spacing for large fonts
        '18': '4.5rem',
        '22': '5.5rem',
      },
      colors: {
        // High contrast colors for accessibility
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
        },
        // Event type colors
        chat: '#3b82f6',      // Blue
        system: '#6b7280',    // Gray
        activity: '#10b981',  // Green
        email: '#8b5cf6',     // Purple
        lifecycle: '#f97316', // Orange
        phone: '#14b8a6',     // Teal
        note: '#eab308',      // Yellow
        opportunity: '#ef4444', // Red
        case: '#f59e0b',      // Amber
      },
    },
  },
  plugins: [],
}
```

**src/styles/globals.css:**
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  /* Set base font size to 18px */
  html {
    font-size: 18px;
  }

  /* High contrast for accessibility */
  body {
    @apply bg-white text-gray-900 antialiased;
  }

  /* Focus styles for keyboard navigation */
  *:focus-visible {
    @apply outline-2 outline-offset-2 outline-primary-600 rounded;
  }
}

@layer components {
  /* Consistent card styling */
  .card {
    @apply bg-white border border-gray-200 rounded-lg shadow-sm;
  }

  /* Panel styling */
  .panel {
    @apply h-full overflow-hidden flex flex-col;
  }

  /* Tab styling */
  .tab {
    @apply px-4 py-2 text-base font-medium rounded-t-lg border-b-2 transition-colors;
  }

  .tab-active {
    @apply border-primary-600 text-primary-600;
  }

  .tab-inactive {
    @apply border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300;
  }
}
```

#### 1.3 Create Base Types

**src/types/party.ts:**
```typescript
export interface Party {
  id: string                    // ULID with pty_ prefix
  type: 'party'
  partyType: 'individual' | 'organization' | 'household'
  role: 'customer' | 'prospect' | 'partner' | 'vendor' | 'salesperson' | 'manager' | 'executive' | 'support'
  name: string
  displayName?: string
  email?: string
  phone?: string

  // Extended fields
  profilePicture?: string
  title?: string
  department?: string
  timezone?: string
  language?: string
  preferredContactMethod?: 'Email' | 'Phone' | 'SMS' | 'Chat'

  // Salesperson-specific
  quota?: number
  territory?: string
  isActive?: boolean
  startDate?: string

  // Timestamps
  createdAt: string
  updatedAt?: string
  lastContactedAt?: string

  // Metadata
  tags?: string[]
  owner?: string
  source?: string
}

export interface ContactPointEmail {
  id: string
  partyId: string
  email: string
  type: 'Work' | 'Personal' | 'Other'
  isPrimary: boolean
  verified: boolean
  createdAt: string
}

export interface ContactPointPhone {
  id: string
  partyId: string
  number: string
  type: 'Mobile' | 'Work' | 'Home' | 'Fax' | 'Other'
  isPrimary: boolean
  extension?: string
  createdAt: string
}

export interface ContactPointAddress {
  id: string
  partyId: string
  street: string
  city: string
  state: string
  postalCode: string
  country: string
  type: 'Billing' | 'Shipping' | 'Mailing' | 'Other'
  isPrimary: boolean
  createdAt: string
}
```

**src/types/history.ts:**
```typescript
export type HistoryEventType =
  | 'chat'
  | 'field-change'
  | 'activity'
  | 'email'
  | 'phone'
  | 'note'
  | 'system'
  | 'opportunity'
  | 'case'

export interface HistoryEvent {
  id: string
  partyId: string
  type: HistoryEventType
  timestamp: string
  actor: {
    id?: string
    name: string
    avatar?: string
  }

  // Content varies by type
  content: ChatContent | FieldChangeContent | ActivityContent | EmailContent | SystemContent

  // Optional expandable details
  details?: any

  // For grouping and filtering
  metadata?: {
    source?: string
    relatedRecordId?: string
    relatedRecordType?: string
  }
}

export interface ChatContent {
  message: string
  mentions?: string[]
  attachments?: Array<{
    name: string
    url: string
    type: string
  }>
}

export interface FieldChangeContent {
  changes: Array<{
    field: string
    oldValue: any
    newValue: any
  }>
}

export interface ActivityContent {
  activityType: 'meeting' | 'call' | 'email' | 'task'
  subject: string
  duration?: number
  attendees?: string[]
  notes?: string
}

export interface EmailContent {
  subject: string
  to: string[]
  from: string
  preview: string
  fullBody?: string
}

export interface SystemContent {
  action: 'created' | 'updated' | 'deleted' | 'assigned'
  description: string
}
```

#### 1.4 Create Tab Store (Zustand)

**src/store/tabStore.ts:**
```typescript
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface PartyTabState {
  id: string
  partyId: string
  partyName: string
  partyType: 'individual' | 'organization' | 'household'
}

interface TabStore {
  // Open tabs
  tabs: PartyTabState[]
  activeTabId: string | null

  // Recently viewed (for quick re-open)
  recentlyViewed: Array<{ partyId: string, partyName: string, timestamp: number }>

  // Actions
  openTab: (party: { id: string, name: string, type: 'individual' | 'organization' | 'household' }) => void
  closeTab: (tabId: string) => void
  setActiveTab: (tabId: string) => void
  closeAllTabs: () => void

  // Recently viewed
  addToRecentlyViewed: (partyId: string, partyName: string) => void
}

export const useTabStore = create<TabStore>()(
  persist(
    (set, get) => ({
      tabs: [],
      activeTabId: null,
      recentlyViewed: [],

      openTab: (party) => {
        const existingTab = get().tabs.find(t => t.partyId === party.id)

        if (existingTab) {
          // Tab already open, just activate it
          set({ activeTabId: existingTab.id })
        } else {
          // Create new tab
          const newTab: PartyTabState = {
            id: `tab_${Date.now()}`,
            partyId: party.id,
            partyName: party.name,
            partyType: party.type,
          }

          set(state => ({
            tabs: [...state.tabs, newTab],
            activeTabId: newTab.id,
          }))
        }

        // Add to recently viewed
        get().addToRecentlyViewed(party.id, party.name)
      },

      closeTab: (tabId) => {
        const tabs = get().tabs.filter(t => t.id !== tabId)
        const activeTabId = get().activeTabId

        let newActiveTabId = activeTabId

        // If closing active tab, switch to another
        if (activeTabId === tabId) {
          if (tabs.length > 0) {
            // Activate the tab to the left, or first tab
            const closedIndex = get().tabs.findIndex(t => t.id === tabId)
            const newIndex = closedIndex > 0 ? closedIndex - 1 : 0
            newActiveTabId = tabs[newIndex]?.id || null
          } else {
            newActiveTabId = null
          }
        }

        set({ tabs, activeTabId: newActiveTabId })
      },

      setActiveTab: (tabId) => {
        set({ activeTabId: tabId })
      },

      closeAllTabs: () => {
        set({ tabs: [], activeTabId: null })
      },

      addToRecentlyViewed: (partyId, partyName) => {
        set(state => {
          const filtered = state.recentlyViewed.filter(r => r.partyId !== partyId)
          const updated = [
            { partyId, partyName, timestamp: Date.now() },
            ...filtered,
          ].slice(0, 10) // Keep only last 10

          return { recentlyViewed: updated }
        })
      },
    }),
    {
      name: 'party-tabs-storage',
    }
  )
)
```

**src/store/uiStore.ts:**
```typescript
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UIStore {
  // Panel collapse state
  leftPanelCollapsed: boolean
  rightPanelCollapsed: boolean

  // Panel widths (percentages)
  leftPanelWidth: number
  rightPanelWidth: number

  // Active right tab (per party)
  activeRightTab: Record<string, string> // partyId -> tabName

  // Actions
  toggleLeftPanel: () => void
  toggleRightPanel: () => void
  setLeftPanelWidth: (width: number) => void
  setRightPanelWidth: (width: number) => void
  setActiveRightTab: (partyId: string, tabName: string) => void
}

export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
      leftPanelCollapsed: false,
      rightPanelCollapsed: false,
      leftPanelWidth: 40,
      rightPanelWidth: 60,
      activeRightTab: {},

      toggleLeftPanel: () => set(state => ({ leftPanelCollapsed: !state.leftPanelCollapsed })),
      toggleRightPanel: () => set(state => ({ rightPanelCollapsed: !state.rightPanelCollapsed })),
      setLeftPanelWidth: (width) => set({ leftPanelWidth: width, rightPanelWidth: 100 - width }),
      setRightPanelWidth: (width) => set({ rightPanelWidth: width, leftPanelWidth: 100 - width }),
      setActiveRightTab: (partyId, tabName) => set(state => ({
        activeRightTab: { ...state.activeRightTab, [partyId]: tabName }
      })),
    }),
    {
      name: 'party-ui-storage',
    }
  )
)
```

#### 1.5 Create API Client

**src/services/api.ts:**
```typescript
import axios from 'axios'
import type { Party, ContactPointEmail, ContactPointPhone, ContactPointAddress } from '../types/party'
import type { HistoryEvent } from '../types/history'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:9500/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Party endpoints
export const partyApi = {
  getAll: () => api.get<Party[]>('/parties'),
  getById: (id: string) => api.get<Party>(`/parties/${id}`),
  create: (party: Partial<Party>) => api.post<Party>('/parties', party),
  update: (id: string, updates: Partial<Party>) => api.put<Party>(`/parties/${id}`, updates),
  delete: (id: string) => api.delete(`/parties/${id}`),
}

// Contact points endpoints
export const contactPointsApi = {
  getEmails: (partyId: string) => api.get<ContactPointEmail[]>(`/parties/${partyId}/contact-points/emails`),
  getPhones: (partyId: string) => api.get<ContactPointPhone[]>(`/parties/${partyId}/contact-points/phones`),
  getAddresses: (partyId: string) => api.get<ContactPointAddress[]>(`/parties/${partyId}/contact-points/addresses`),

  addEmail: (partyId: string, email: Partial<ContactPointEmail>) =>
    api.post<ContactPointEmail>(`/parties/${partyId}/contact-points/emails`, email),
  addPhone: (partyId: string, phone: Partial<ContactPointPhone>) =>
    api.post<ContactPointPhone>(`/parties/${partyId}/contact-points/phones`, phone),
  addAddress: (partyId: string, address: Partial<ContactPointAddress>) =>
    api.post<ContactPointAddress>(`/parties/${partyId}/contact-points/addresses`, address),

  updateEmail: (partyId: string, emailId: string, updates: Partial<ContactPointEmail>) =>
    api.put<ContactPointEmail>(`/parties/${partyId}/contact-points/emails/${emailId}`, updates),
  updatePhone: (partyId: string, phoneId: string, updates: Partial<ContactPointPhone>) =>
    api.put<ContactPointPhone>(`/parties/${partyId}/contact-points/phones/${phoneId}`, updates),
  updateAddress: (partyId: string, addressId: string, updates: Partial<ContactPointAddress>) =>
    api.put<ContactPointAddress>(`/parties/${partyId}/contact-points/addresses/${addressId}`, updates),

  deleteEmail: (partyId: string, emailId: string) =>
    api.delete(`/parties/${partyId}/contact-points/emails/${emailId}`),
  deletePhone: (partyId: string, phoneId: string) =>
    api.delete(`/parties/${partyId}/contact-points/phones/${phoneId}`),
  deleteAddress: (partyId: string, addressId: string) =>
    api.delete(`/parties/${partyId}/contact-points/addresses/${addressId}`),
}

// History/timeline endpoint
export const historyApi = {
  getHistory: (partyId: string, options?: { type?: string, limit?: number, offset?: number }) =>
    api.get<HistoryEvent[]>(`/parties/${partyId}/history`, { params: options }),
}

export default api
```

#### 1.6 Create Basic Components

**src/components/layout/PartyLayout.tsx:**
```typescript
import { useUIStore } from '../../store/uiStore'
import LeftPanel from './LeftPanel'
import RightPanel from './RightPanel'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PartyLayoutProps {
  partyId: string
}

export default function PartyLayout({ partyId }: PartyLayoutProps) {
  const {
    leftPanelCollapsed,
    rightPanelCollapsed,
    leftPanelWidth,
    toggleLeftPanel,
    toggleRightPanel,
  } = useUIStore()

  return (
    <div className="flex h-full">
      {/* Left Panel */}
      <div
        className={`panel border-r border-gray-200 transition-all duration-300 ${
          leftPanelCollapsed ? 'w-12' : ''
        }`}
        style={{ width: leftPanelCollapsed ? '48px' : `${leftPanelWidth}%` }}
      >
        {leftPanelCollapsed ? (
          <button
            onClick={toggleLeftPanel}
            className="w-full h-full flex items-center justify-center hover:bg-gray-100"
            aria-label="Expand left panel"
          >
            <ChevronRight className="w-6 h-6 text-gray-600" />
          </button>
        ) : (
          <LeftPanel partyId={partyId} onCollapse={toggleLeftPanel} />
        )}
      </div>

      {/* Right Panel */}
      <div
        className={`panel transition-all duration-300 ${
          rightPanelCollapsed ? 'w-12' : ''
        }`}
        style={{ width: rightPanelCollapsed ? '48px' : `${100 - leftPanelWidth}%` }}
      >
        {rightPanelCollapsed ? (
          <button
            onClick={toggleRightPanel}
            className="w-full h-full flex items-center justify-center hover:bg-gray-100"
            aria-label="Expand right panel"
          >
            <ChevronLeft className="w-6 h-6 text-gray-600" />
          </button>
        ) : (
          <RightPanel partyId={partyId} onCollapse={toggleRightPanel} />
        )}
      </div>
    </div>
  )
}
```

**src/components/layout/LeftPanel.tsx:**
```typescript
import { ChevronLeft } from 'lucide-react'

interface LeftPanelProps {
  partyId: string
  onCollapse: () => void
}

export default function LeftPanel({ partyId, onCollapse }: LeftPanelProps) {
  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold">History</h2>
        <button
          onClick={onCollapse}
          className="p-1 rounded hover:bg-gray-100"
          aria-label="Collapse left panel"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Unified History Content (Phase 3) */}
      <div className="flex-1 overflow-y-auto p-4">
        <p className="text-gray-500">History content will go here (Phase 3)</p>
      </div>

      {/* Chat Input (Phase 3) */}
      <div className="p-4 border-t border-gray-200">
        <input
          type="text"
          placeholder="Type a message..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          disabled
        />
      </div>
    </div>
  )
}
```

**src/components/layout/RightPanel.tsx:**
```typescript
import { ChevronRight } from 'lucide-react'
import { useUIStore } from '../../store/uiStore'

interface RightPanelProps {
  partyId: string
  onCollapse: () => void
}

const TABS = [
  { id: 'highlights', label: 'Highlights' },
  { id: 'profile', label: 'Profile' },
  { id: 'contact-points', label: 'Contact Points' },
  { id: 'relationships', label: 'Relationships' },
  { id: 'opportunities', label: 'Opportunities' },
  { id: 'cases', label: 'Cases' },
  { id: 'activities', label: 'Activities' },
]

export default function RightPanel({ partyId, onCollapse }: RightPanelProps) {
  const { activeRightTab, setActiveRightTab } = useUIStore()
  const activeTab = activeRightTab[partyId] || 'highlights'

  return (
    <div className="h-full flex flex-col">
      {/* Header with Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex items-center justify-between px-4 py-2">
          <div className="flex space-x-2 overflow-x-auto">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveRightTab(partyId, tab.id)}
                className={`tab ${activeTab === tab.id ? 'tab-active' : 'tab-inactive'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button
            onClick={onCollapse}
            className="p-1 rounded hover:bg-gray-100 ml-2 flex-shrink-0"
            aria-label="Collapse right panel"
          >
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'highlights' && <p className="text-gray-500">Highlights content (Phase 2)</p>}
        {activeTab === 'profile' && <p className="text-gray-500">Profile content (Phase 2)</p>}
        {activeTab === 'contact-points' && <p className="text-gray-500">Contact Points (Phase 2)</p>}
        {activeTab === 'relationships' && <p className="text-gray-500">Relationships (Phase 5)</p>}
        {activeTab === 'opportunities' && <p className="text-gray-500">Opportunities (Phase 6)</p>}
        {activeTab === 'cases' && <p className="text-gray-500">Cases (Phase 6)</p>}
        {activeTab === 'activities' && <p className="text-gray-500">Activities (Phase 6)</p>}
      </div>
    </div>
  )
}
```

**src/components/tabs/PartyTabs.tsx:**
```typescript
import { useTabStore } from '../../store/tabStore'
import PartyTab from './PartyTab'
import AddPartyTab from './AddPartyTab'

export default function PartyTabs() {
  const { tabs, activeTabId, setActiveTab, closeTab } = useTabStore()

  return (
    <div className="flex items-center space-x-1 px-2 py-2 bg-gray-50 border-b border-gray-200 overflow-x-auto">
      {tabs.map(tab => (
        <PartyTab
          key={tab.id}
          tab={tab}
          isActive={tab.id === activeTabId}
          onActivate={() => setActiveTab(tab.id)}
          onClose={() => closeTab(tab.id)}
        />
      ))}
      <AddPartyTab />
    </div>
  )
}
```

**src/components/tabs/PartyTab.tsx:**
```typescript
import { X } from 'lucide-react'
import type { PartyTabState } from '../../store/tabStore'

interface PartyTabProps {
  tab: PartyTabState
  isActive: boolean
  onActivate: () => void
  onClose: () => void
}

export default function PartyTab({ tab, isActive, onActivate, onClose }: PartyTabProps) {
  return (
    <div
      className={`flex items-center space-x-2 px-4 py-2 rounded-t-lg border cursor-pointer transition-colors ${
        isActive
          ? 'bg-white border-gray-300 border-b-white'
          : 'bg-gray-100 border-gray-200 hover:bg-gray-200'
      }`}
      onClick={onActivate}
    >
      <span className="text-base font-medium truncate max-w-[200px]">
        {tab.partyName}
      </span>
      <button
        onClick={(e) => {
          e.stopPropagation()
          onClose()
        }}
        className="p-1 rounded hover:bg-gray-300 transition-colors"
        aria-label={`Close ${tab.partyName} tab`}
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}
```

**src/components/tabs/AddPartyTab.tsx:**
```typescript
import { Plus } from 'lucide-react'

export default function AddPartyTab() {
  const handleClick = () => {
    // TODO: Open party search/selector modal
    console.log('Add new party tab')
  }

  return (
    <button
      onClick={handleClick}
      className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-200 transition-colors"
      aria-label="Add new party tab"
    >
      <Plus className="w-5 h-5 text-gray-600" />
    </button>
  )
}
```

#### 1.7 Create Main App

**src/App.tsx:**
```typescript
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import PartyTabs from './components/tabs/PartyTabs'
import PartyLayout from './components/layout/PartyLayout'
import { useTabStore } from './store/tabStore'

const queryClient = new QueryClient()

function PartyView() {
  const { activeTabId, tabs } = useTabStore()
  const activeTab = tabs.find(t => t.id === activeTabId)

  if (!activeTab) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-700 mb-2">No Party Selected</h2>
          <p className="text-gray-500">Click the + button to open a party</p>
        </div>
      </div>
    )
  }

  return <PartyLayout partyId={activeTab.partyId} />
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div className="h-screen flex flex-col">
          <PartyTabs />
          <div className="flex-1 overflow-hidden">
            <Routes>
              <Route path="/" element={<PartyView />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
```

**src/main.tsx:**
```typescript
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/globals.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

#### 1.8 Create CLAUDE.md

**party-app/CLAUDE.md:**
```markdown
# CLAUDE.md

This file provides guidance to Claude Code when working with the party-app.

## Overview

The **party-app** is a Customer 360 view application for displaying unified Party records with chat, history, relationships, and related data. It provides feature parity with Salesforce Customer 360 / Service Cloud Console.

## Key Features

- Multi-party tab system (browser-like tabs at top)
- Two-column collapsible layout (history left, tabbed content right)
- Unified history (chat + event log + activities + system updates)
- Contact points management (emails, phones, addresses)
- Relationships visualization
- Related records (opportunities, cases, activities)
- Real-time updates via WebSocket
- Large font accessibility (18px base)

## Tech Stack

- React 18+ with TypeScript
- Vite (dev server + build)
- TailwindCSS (18px base font for accessibility)
- React Query (data fetching/caching)
- Zustand (tab state management)
- React Router (routing)
- Lucide React (icons)

## Commands

```bash
npm run dev          # Start dev server (port 9115)
npm run build        # Build for production
npm run preview      # Preview production build
npm test             # Run tests
```

## Architecture

### Two-Column Layout

```
Left Panel (40%):                Right Panel (60%):
- Unified History                - Tabs: Highlights, Profile, Contact Points, etc.
- Chat messages                  - Selected tab content
- Event log entries
- Activities
- System updates
- Chat input at bottom
```

### State Management

**Tab State (Zustand):**
- `tabStore.ts` - Manages open party tabs, active tab, recently viewed
- Persisted to localStorage

**UI State (Zustand):**
- `uiStore.ts` - Panel collapse state, widths, active right tab
- Persisted to localStorage

**Server State (React Query):**
- Party data
- Contact points
- History events
- Relationships
- Related records

## Important Design Decisions

1. **Accessibility First:** 18px base font, high contrast, generous spacing
2. **Two Columns Only:** No three-column layout (user needs large fonts)
3. **Unified History:** Left panel shows chat + event log + activities all in one
4. **Multi-Party Tabs:** Browser-like tabs at top for multiple open parties
5. **Collapsible Panels:** Both left and right panels can collapse for max space

## File Organization

- `components/layout/` - Layout components (PartyLayout, LeftPanel, RightPanel)
- `components/tabs/` - Tab system components
- `components/history/` - Unified history components
- `components/highlights/` - Highlights panel
- `components/profile/` - Profile tab
- `components/contact-points/` - Contact points tab
- `components/relationships/` - Relationships tab
- `components/related/` - Related records tab
- `hooks/` - Custom React hooks
- `services/` - API client, WebSocket client
- `store/` - Zustand stores
- `types/` - TypeScript types
- `utils/` - Utility functions

## API Integration

**Base URL:** `http://localhost:9500/api`

**Endpoints:**
- `GET /api/parties/:id` - Get party by ID
- `GET /api/parties/:id/history` - Get unified history
- `GET /api/parties/:id/contact-points/emails` - Get emails
- `GET /api/parties/:id/contact-points/phones` - Get phones
- `GET /api/parties/:id/contact-points/addresses` - Get addresses
- `GET /api/parties/:id/relationships` - Get relationships
- `GET /api/parties/:id/opportunities` - Get opportunities

**WebSocket:** Connected to same server for real-time updates

## Phase Progress

- ✅ Phase 1: Foundation (Week 1) - IN PROGRESS
- ⏳ Phase 2: Contact Points (Week 2)
- ⏳ Phase 3: Unified History (Week 3)
- ⏳ Phase 4: Multi-Party Tabs (Week 4)
- ⏳ Phase 5: Relationships (Week 5)
- ⏳ Phase 6: Related Records (Week 6)
- ⏳ Phase 7: Polish & Performance (Week 7)

## Development Notes

- Always use 18px+ fonts (defined in tailwind.config.js)
- Test with browser zoom at 200% for accessibility
- Use semantic HTML and ARIA labels
- Implement keyboard shortcuts (Cmd+1-9 for tab switching)
- Persist UI state to localStorage
- Use React Query for all server state
- Use Zustand for client state (tabs, UI)
```

### Phase 1 Deliverables

✅ Vite + React + TypeScript project initialized
✅ TailwindCSS configured with 18px base font
✅ Tab state management with Zustand
✅ UI state management with Zustand
✅ Basic two-column collapsible layout
✅ Multi-party tab system
✅ API client structure
✅ Type definitions
✅ Basic components (PartyLayout, LeftPanel, RightPanel, PartyTabs)
✅ CLAUDE.md documentation

**Test Phase 1:**
```bash
cd party-app
npm run dev
```

Open browser to `http://localhost:5173` and verify:
- Empty state shows "No Party Selected"
- Can collapse/expand left and right panels
- Tab bar is visible (empty initially)
- UI persists on refresh (localStorage)

---

## Phase 2: Highlights & Profile (Week 2)

### Goals
- ✅ Display party highlights (key info at a glance)
- ✅ Show full party profile
- ✅ Contact points management (emails, phones, addresses)
- ✅ Edit party information
- ✅ Add/edit/delete contact points

### Tasks

#### 2.1 Create useParty Hook

**src/hooks/useParty.ts:**
```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { partyApi } from '../services/api'
import type { Party } from '../types/party'

export function useParty(partyId: string | null) {
  return useQuery({
    queryKey: ['party', partyId],
    queryFn: () => partyApi.getById(partyId!).then(res => res.data),
    enabled: !!partyId,
  })
}

export function useUpdateParty() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, updates }: { id: string, updates: Partial<Party> }) =>
      partyApi.update(id, updates).then(res => res.data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['party', data.id] })
    },
  })
}
```

#### 2.2 Create Highlights Panel

**src/components/highlights/HighlightsPanel.tsx:**
```typescript
import { useParty } from '../../hooks/useParty'
import LoadingSkeleton from '../common/LoadingSkeleton'
import HighlightField from './HighlightField'
import QuickActions from './QuickActions'

interface HighlightsPanelProps {
  partyId: string
}

export default function HighlightsPanel({ partyId }: HighlightsPanelProps) {
  const { data: party, isLoading } = useParty(partyId)

  if (isLoading) return <LoadingSkeleton />
  if (!party) return <div>Party not found</div>

  return (
    <div className="space-y-6">
      {/* Avatar and Name */}
      <div className="flex items-center space-x-4">
        <img
          src={party.profilePicture || '/default-avatar.png'}
          alt={party.name}
          className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
        />
        <div>
          <h1 className="text-2xl font-bold">{party.name}</h1>
          <p className="text-gray-600">{party.title || party.role}</p>
        </div>
      </div>

      {/* Key Fields */}
      <div className="grid grid-cols-2 gap-4">
        <HighlightField label="Type" value={party.partyType} />
        <HighlightField label="Role" value={party.role} />
        {party.email && <HighlightField label="Email" value={party.email} />}
        {party.phone && <HighlightField label="Phone" value={party.phone} />}
        {party.territory && <HighlightField label="Territory" value={party.territory} />}
        {party.quota && <HighlightField label="Quota" value={`$${party.quota.toLocaleString()}`} />}
      </div>

      {/* Quick Actions */}
      <QuickActions party={party} />
    </div>
  )
}
```

_(Continue with Phase 2-7 tasks in similar detail...)_

## Backend Changes Required

### Database Schema Extensions

**vault/crm.db schema additions:**

```sql
-- Contact Points Tables (add to src/lib/database.ts)

CREATE TABLE IF NOT EXISTS contact_point_emails (
  id TEXT PRIMARY KEY,
  party_id TEXT NOT NULL,
  email TEXT NOT NULL,
  type TEXT CHECK(type IN ('Work', 'Personal', 'Other')) DEFAULT 'Work',
  is_primary INTEGER DEFAULT 0,
  verified INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (party_id) REFERENCES parties(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS contact_point_phones (
  id TEXT PRIMARY KEY,
  party_id TEXT NOT NULL,
  number TEXT NOT NULL,
  type TEXT CHECK(type IN ('Mobile', 'Work', 'Home', 'Fax', 'Other')) DEFAULT 'Mobile',
  is_primary INTEGER DEFAULT 0,
  extension TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (party_id) REFERENCES parties(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS contact_point_addresses (
  id TEXT PRIMARY KEY,
  party_id TEXT NOT NULL,
  street TEXT,
  city TEXT,
  state TEXT,
  postal_code TEXT,
  country TEXT DEFAULT 'USA',
  type TEXT CHECK(type IN ('Billing', 'Shipping', 'Mailing', 'Other')) DEFAULT 'Billing',
  is_primary INTEGER DEFAULT 0,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (party_id) REFERENCES parties(id) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_contact_point_emails_party ON contact_point_emails(party_id);
CREATE INDEX IF NOT EXISTS idx_contact_point_phones_party ON contact_point_phones(party_id);
CREATE INDEX IF NOT EXISTS idx_contact_point_addresses_party ON contact_point_addresses(party_id);

-- Extend parties table
ALTER TABLE parties ADD COLUMN profile_picture TEXT;
ALTER TABLE parties ADD COLUMN timezone TEXT;
ALTER TABLE parties ADD COLUMN language TEXT DEFAULT 'en';
ALTER TABLE parties ADD COLUMN preferred_contact_method TEXT;
ALTER TABLE parties ADD COLUMN last_contacted_at TEXT;
```

### API Endpoints to Add (src/api.ts)

```typescript
// Party endpoints (existing, may need updates)
router.get('/parties', getParties)
router.get('/parties/:id', getPartyById)
router.post('/parties', createParty)
router.put('/parties/:id', updateParty)
router.delete('/parties/:id', deleteParty)

// Contact points endpoints (NEW)
router.get('/parties/:id/contact-points/emails', getPartyEmails)
router.post('/parties/:id/contact-points/emails', addPartyEmail)
router.put('/parties/:id/contact-points/emails/:emailId', updatePartyEmail)
router.delete('/parties/:id/contact-points/emails/:emailId', deletePartyEmail)

router.get('/parties/:id/contact-points/phones', getPartyPhones)
router.post('/parties/:id/contact-points/phones', addPartyPhone)
router.put('/parties/:id/contact-points/phones/:phoneId', updatePartyPhone)
router.delete('/parties/:id/contact-points/phones/:phoneId', deletePartyPhone)

router.get('/parties/:id/contact-points/addresses', getPartyAddresses)
router.post('/parties/:id/contact-points/addresses', addPartyAddress)
router.put('/parties/:id/contact-points/addresses/:addressId', updatePartyAddress)
router.delete('/parties/:id/contact-points/addresses/:addressId', deletePartyAddress)

// Unified history endpoint (NEW - Phase 3)
router.get('/parties/:id/history', getPartyHistory)

// Relationships endpoints (NEW - Phase 5)
router.get('/parties/:id/relationships', getPartyRelationships)
router.post('/parties/:id/relationships', addPartyRelationship)
router.put('/parties/:id/relationships/:relId', updatePartyRelationship)
router.delete('/parties/:id/relationships/:relId', deletePartyRelationship)

// Related records endpoints (NEW - Phase 6)
router.get('/parties/:id/opportunities', getPartyOpportunities)
router.get('/parties/:id/cases', getPartyCases)
router.get('/parties/:id/activities', getPartyActivities)
```

## Testing Strategy

### Unit Tests
- Component rendering
- Hook logic
- Utility functions
- State management (Zustand stores)

### Integration Tests
- Tab management flow
- Panel collapse/expand
- Contact points CRUD
- WebSocket integration

### E2E Tests (Playwright)
- Open party tab
- Navigate between tabs
- Add contact point
- Send chat message
- View unified history

## Performance Considerations

1. **Virtualization:** Use `react-window` for long history lists
2. **Code splitting:** Lazy load tab panels
3. **Optimistic updates:** Update UI before server confirms
4. **WebSocket batching:** Batch multiple events into single update
5. **Image optimization:** Lazy load profile pictures
6. **Query caching:** Use React Query cache effectively
7. **LocalStorage throttling:** Debounce state persistence

## Accessibility Checklist

- ✅ 18px base font size
- ✅ High contrast colors (WCAG AA)
- ✅ Keyboard navigation (tab, arrow keys)
- ✅ ARIA labels on all interactive elements
- ✅ Focus indicators (outline)
- ✅ Screen reader support
- ✅ Semantic HTML (h1, h2, nav, main, etc.)
- ✅ Alt text on images
- ✅ Color is not the only indicator (use icons + text)
- ✅ Works at 200% browser zoom

## Security Considerations

- Supabase authentication required
- Row-level security on party data
- Input validation on all forms
- XSS prevention (React escapes by default)
- CSRF tokens on mutations
- Rate limiting on API endpoints
- Sanitize user-generated content in chat

## Deployment

**Development:**
```bash
npm run dev  # Port 9115
```

**Production:**
```bash
npm run build
npm run preview  # Test production build
```

**Environment Variables (.env):**
```bash
VITE_API_URL=http://localhost:9500/api
VITE_WS_URL=ws://localhost:9500
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=xxx
```

## Next Steps

1. ✅ Complete Phase 1 (Foundation) - **IN PROGRESS**
2. Build Phase 2 (Highlights & Profile)
3. Build Phase 3 (Unified History)
4. Build Phase 4 (Multi-Party Tabs - keyboard shortcuts)
5. Build Phase 5 (Relationships)
6. Build Phase 6 (Related Records)
7. Build Phase 7 (Polish & Performance)
8. Add to login-app launcher
9. User testing and feedback
10. Production deployment

## Questions / Decisions Needed

- [ ] Should we add keyboard shortcut help modal (press `?`)?
- [ ] Do we want to support exporting history as PDF/CSV?
- [ ] Should we add dark mode support?
- [ ] Do we want to integrate with calendars for scheduling activities?
- [ ] Should we support file attachments in chat?

---

**Last Updated:** 2025-10-30
**Current Phase:** Phase 1 (Foundation)
**Status:** Ready to implement
