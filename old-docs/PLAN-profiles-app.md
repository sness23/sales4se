# PLAN: Customer Profile Viewer App (profiles-app)

**Date:** October 29, 2025
**Status:** Planning / Design
**Priority:** High
**Estimated Timeline:** 6-8 weeks (2-3 developers)

---

## Executive Summary

The **profiles-app** provides a comprehensive 360-degree view of customers, bringing together unified profiles from the identity-app with all related data, activities, and calculated insights. This is the primary interface for sales reps, support agents, and marketers to understand customer context.

Based on **Salesforce Data Cloud Profile Explorer** and **Lightning Experience Activity Timeline**, this app delivers:
- **Unified Profile View** — 360° customer view with all contact points
- **Activity Timeline** — Chronological history of all interactions
- **Related Records** — Accounts, opportunities, cases, quotes, etc.
- **Calculated Insights** — CLV, engagement score, propensity models
- **Cross-Device Identity Graph** — Visualize customer journey across devices
- **Real-Time Updates** — WebSocket-powered live data

---

## Table of Contents

1. [Salesforce Profile Explorer Architecture](#salesforce-profile-explorer-architecture)
2. [FS-CRM Profiles App Design](#fscrm-profiles-app-design)
3. [Core Components](#core-components)
4. [Activity Timeline](#activity-timeline)
5. [Related Records](#related-records)
6. [Calculated Insights](#calculated-insights)
7. [Data Graphs & Relationships](#data-graphs--relationships)
8. [Implementation Phases](#implementation-phases)
9. [Database Schema](#database-schema)
10. [API Endpoints](#api-endpoints)
11. [UI Components](#ui-components)
12. [Testing Strategy](#testing-strategy)

---

## Salesforce Profile Explorer Architecture

### How Salesforce Does Profile Viewing

Based on Salesforce Data Cloud and Lightning Experience documentation:

#### 1. Profile Explorer (Data Cloud)

**Purpose:** View unified customer profiles with engagement data

**Key Features:**
- **Unified Profile Display** — Shows reconciled data from all sources
- **Data Graphs** — Graph-based visualization of customer relationships
- **Engagement History** — All customer interactions across touchpoints
- **Real-Time Updates** — Profiles continuously updated with new data
- **Source Attribution** — See which system contributed each data point

**Data Structure:**
```
Unified Individual Profile
├── Profile Attributes (reconciled)
│   ├── Name, Email, Phone (from identity resolution)
│   ├── Demographics (age, gender, location)
│   └── Preferences (language, communication opt-ins)
├── Contact Points
│   ├── Emails (all known emails)
│   ├── Phones (all known phone numbers)
│   └── Addresses (all known addresses)
├── Engagement Data
│   ├── Web Engagements (page views, clicks)
│   ├── Email Engagements (opens, clicks)
│   ├── Mobile App Engagements
│   └── Offline Engagements (store visits, calls)
├── Calculated Insights
│   ├── Customer Lifetime Value (CLV)
│   ├── Engagement Score
│   ├── Churn Probability
│   └── Product Affinity
└── Source Records (keyring)
    ├── CRM Record
    ├── Web Form Submission
    ├── Email Platform Contact
    └── Mobile App User
```

#### 2. Activity Timeline (Lightning Experience)

**Purpose:** Chronological view of all customer activities

**Components:**
- **Next Step Section** — Upcoming tasks and events
- **Past Activities Section** — Historical tasks, emails, calls, meetings
- **Quick Actions** — Create task, log call, send email
- **Filters** — Filter by activity type, date range, owner

**Activity Types:**
- **Tasks** — To-dos with due dates
- **Events** — Calendar meetings/calls
- **Emails** — Sent/received (via Einstein Activity Capture)
- **Calls** — Phone call logs
- **Notes** — Text notes attached to records
- **Chatter Posts** — Social collaboration

**Timeline Structure:**
```
Activity Timeline
├── Next Steps (Future)
│   ├── Task: Follow up call (Due: Tomorrow)
│   ├── Event: Demo meeting (Scheduled: Friday 2pm)
│   └── Task: Send proposal (Due: Next Monday)
└── Past Activities (Historical, reverse chronological)
    ├── Today
    │   ├── Email: Sent pricing quote (2 hours ago)
    │   └── Call: Discovery call - 30 min (4 hours ago)
    ├── Yesterday
    │   ├── Task: Completed research (Completed)
    │   └── Email: Received inquiry (Opened)
    ├── This Week
    │   ├── Event: Met with stakeholders (Monday)
    │   └── Email: Introduction email (Monday)
    └── Earlier
        ├── Last Month
        └── Last Quarter
```

#### 3. Related Lists (Lightning Experience)

**Purpose:** Show related records in organized sections

**Standard Related Lists:**
- **Opportunities** — Sales deals for this account/contact
- **Cases** — Support tickets
- **Quotes** — Price quotes sent
- **Contracts** — Active contracts
- **Orders** — Purchase orders
- **Assets** — Purchased products
- **Campaigns** — Marketing campaigns
- **Files** — Attachments (PDFs, images, etc.)

**Configuration:**
- Customizable per object (show/hide lists)
- Sortable columns
- Inline editing
- Actions (New, Edit, Delete)

#### 4. Einstein Activity Capture

**Purpose:** Auto-capture emails and calendar events from Gmail/Outlook

**How It Works:**
1. Sales rep connects Gmail/Outlook to Salesforce
2. Einstein scans emails and calendar
3. Auto-matches emails/events to Salesforce records
4. Displays in Activity Timeline
5. No manual logging required

**Limitations:**
- Not stored in Salesforce (external system)
- 6-month retention (24 months for paid)
- Can't report in standard reports (need Activity Metrics)

#### 5. Calculated Insights (Data Cloud)

**Purpose:** Business metrics derived from profile data

**Common Insights:**
- **Customer Lifetime Value (CLV)** — Total revenue from customer
- **Engagement Score** — 0-100 based on interactions
- **Web Engagement Score** — Activity on website
- **Email Engagement Score** — Email open/click rates
- **Mobile Engagement Score** — App usage
- **Recency, Frequency, Monetary (RFM)** — Purchase behavior
- **Product Affinity** — Likelihood to buy category
- **Churn Probability** — Risk of leaving
- **Next Best Action** — Recommended action

**Calculation:**
```sql
-- Example: Customer Lifetime Value
SELECT
  IndividualId,
  SUM(TotalAmount) AS LifetimeValue,
  COUNT(DISTINCT OrderId) AS TotalOrders,
  AVG(TotalAmount) AS AverageOrderValue
FROM OrderData
WHERE IndividualId = :profileId
GROUP BY IndividualId
```

#### 6. Data Graphs (Data Cloud)

**Purpose:** Graph-based representation of customer relationships

**Nodes:**
- **Customer Profile** (central node)
- **Devices** (laptop, phone, tablet)
- **Sessions** (web visits)
- **Transactions** (purchases)
- **Content** (pages viewed, products clicked)

**Edges (Relationships):**
- Customer → Device (owns)
- Device → Session (created)
- Session → Transaction (completed)
- Transaction → Product (purchased)
- Customer → Content (viewed)

**Visualization:**
```
         [Customer Profile]
         /       |        \
    [Laptop] [Phone]  [Tablet]
       |        |         |
   [Session] [Session] [Session]
       |        |         |
  [Purchase] [Browse] [Add to Cart]
       |
   [Product A]
```

---

## FS-CRM Profiles App Design

### Design Goals

1. **Salesforce-compatible UX** — Match Lightning/Data Cloud so users feel at home
2. **Event-sourced timeline** — Leverage our event log for complete history
3. **Real-time updates** — WebSocket for live data
4. **Metadata-driven** — Related lists configured via entity metadata
5. **Extensible** — Easy to add new insight calculations
6. **Performant** — Sub-second load times for 10K+ activities

### Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│            Profiles App (Frontend - React)              │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │  Profile     │  │  Activity    │  │  Related     │ │
│  │  Header      │  │  Timeline    │  │  Lists       │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │  Calculated  │  │  Data Graph  │  │  Quick       │ │
│  │  Insights    │  │  Viewer      │  │  Actions     │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
└────────────────────────┬────────────────────────────────┘
                         │ REST API + WebSocket
┌────────────────────────┴────────────────────────────────┐
│              Profile Service (Backend)                   │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │          Profile Aggregator                       │  │
│  │  (Combines unified profile + activities + related)│  │
│  └──────────────────────────────────────────────────┘  │
│                         ↓                                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │  Activity    │  │  Related     │  │  Insights    │ │
│  │  Loader      │  │  Records     │  │  Calculator  │ │
│  └──────────────┘  │  Loader      │  └──────────────┘ │
│                    └──────────────┘                     │
└────────────────────────┬────────────────────────────────┘
                         ↓
┌────────────────────────┴────────────────────────────────┐
│               Data Sources                               │
│                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │  Identity    │  │  Event Log   │  │  SQLite      │ │
│  │  App         │  │  (SSOT)      │  │  Database    │ │
│  │ (unified     │  │              │  │              │ │
│  │  profiles)   │  │ All activities│  │ Related recs │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
└─────────────────────────────────────────────────────────┘
```

---

## Core Components

### 1. Profile Aggregator

**File:** `src/lib/profiles/profile-aggregator.ts`

```typescript
export interface CustomerProfile360 {
  // Unified profile (from identity-app)
  unified_profile: UnifiedProfile

  // Activity timeline
  activities: ActivityTimelineItem[]

  // Related records
  related_records: {
    opportunities: Opportunity[]
    cases: Case[]
    quotes: Quote[]
    orders: Order[]
    contracts: Contract[]
    campaigns: Campaign[]
    // ... dynamic based on entity metadata
  }

  // Calculated insights
  insights: {
    customer_lifetime_value: number
    engagement_score: number
    web_engagement_score: number
    email_engagement_score: number
    mobile_engagement_score: number
    churn_probability: number
    rfm_score: RFMScore
    product_affinities: ProductAffinity[]
    next_best_action: NextBestAction
  }

  // Data graph
  identity_graph: {
    devices: Device[]
    sessions: Session[]
    cross_device_links: CrossDeviceLink[]
  }

  // Metadata
  loaded_at: string
  data_freshness: {
    unified_profile: string
    activities: string
    insights: string
  }
}

export interface ActivityTimelineItem {
  id: string
  type: 'task' | 'event' | 'email' | 'call' | 'note' | 'web_visit' | 'purchase'
  timestamp: string
  title: string
  description?: string
  status: 'completed' | 'in_progress' | 'cancelled' | 'scheduled'

  // Type-specific data
  data: Record<string, any>

  // References
  related_to?: {
    entity_type: string
    entity_id: string
    entity_name: string
  }

  // Owner/creator
  created_by?: string
  assigned_to?: string

  // Display
  icon: string
  color: string
}

export class ProfileAggregator {
  constructor(
    private identityService: IdentityService,
    private eventLog: EventLog,
    private db: Database,
    private insightsCalculator: InsightsCalculator
  ) {}

  /**
   * Load complete 360° profile
   */
  async getProfile360(unifiedProfileId: string): Promise<CustomerProfile360> {
    // 1. Get unified profile
    const unifiedProfile = await this.identityService.getUnifiedProfile(unifiedProfileId)

    // 2. Get all source record IDs
    const sourceRecordIds = unifiedProfile.source_records.map(sr => sr.id)

    // 3. Load activities (from event log + database)
    const activities = await this.loadActivities(sourceRecordIds)

    // 4. Load related records
    const relatedRecords = await this.loadRelatedRecords(sourceRecordIds)

    // 5. Calculate insights
    const insights = await this.insightsCalculator.calculate(unifiedProfile, activities, relatedRecords)

    // 6. Build identity graph
    const identityGraph = await this.buildIdentityGraph(unifiedProfile)

    return {
      unified_profile: unifiedProfile,
      activities,
      related_records: relatedRecords,
      insights,
      identity_graph: identityGraph,
      loaded_at: new Date().toISOString(),
      data_freshness: {
        unified_profile: unifiedProfile.updated_at,
        activities: activities[0]?.timestamp || new Date().toISOString(),
        insights: new Date().toISOString()
      }
    }
  }

  /**
   * Load all activities for source records
   */
  private async loadActivities(sourceRecordIds: string[]): Promise<ActivityTimelineItem[]> {
    const activities: ActivityTimelineItem[] = []

    // Get activities from database (tasks, events, calls)
    const dbActivities = await this.db.query(`
      SELECT * FROM activities
      WHERE related_to_id IN (${sourceRecordIds.map(() => '?').join(',')})
      ORDER BY "when" DESC
      LIMIT 500
    `, sourceRecordIds)

    activities.push(...dbActivities.map(this.mapDbActivityToTimelineItem))

    // Get events from event log (all operations on source records)
    const eventLogActivities = await this.getEventLogActivities(sourceRecordIds)
    activities.push(...eventLogActivities)

    // Sort by timestamp (descending)
    return activities.sort((a, b) =>
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
  }

  /**
   * Get activities from event log
   */
  private async getEventLogActivities(sourceRecordIds: string[]): Promise<ActivityTimelineItem[]> {
    const events = await this.eventLog.getEventsByEntityIds(sourceRecordIds)

    return events.map(event => ({
      id: event.id,
      type: this.mapEventTypeToActivityType(event.type),
      timestamp: event.timestamp,
      title: this.getEventTitle(event),
      description: this.getEventDescription(event),
      status: 'completed',
      data: event.data,
      created_by: event.user_id,
      icon: this.getEventIcon(event.type),
      color: this.getEventColor(event.type)
    }))
  }

  /**
   * Load related records from database
   */
  private async loadRelatedRecords(sourceRecordIds: string[]): Promise<any> {
    const related: Record<string, any[]> = {}

    // Opportunities
    related.opportunities = await this.db.query(`
      SELECT * FROM opportunities
      WHERE account_id IN (${sourceRecordIds.map(() => '?').join(',')})
      ORDER BY created_at DESC
      LIMIT 50
    `, sourceRecordIds)

    // Cases
    related.cases = await this.db.query(`
      SELECT * FROM cases
      WHERE contact_id IN (${sourceRecordIds.map(() => '?').join(',')})
      ORDER BY created_at DESC
      LIMIT 50
    `, sourceRecordIds)

    // Quotes
    related.quotes = await this.db.query(`
      SELECT * FROM quotes
      WHERE account_id IN (${sourceRecordIds.map(() => '?').join(',')})
      ORDER BY created_at DESC
      LIMIT 50
    `, sourceRecordIds)

    // TODO: Add more based on entity metadata

    return related
  }

  /**
   * Build identity graph (cross-device tracking)
   */
  private async buildIdentityGraph(profile: UnifiedProfile): Promise<any> {
    // For future: track devices, sessions, cross-device links
    return {
      devices: [],
      sessions: [],
      cross_device_links: []
    }
  }

  private mapDbActivityToTimelineItem(dbActivity: any): ActivityTimelineItem {
    return {
      id: dbActivity.id,
      type: dbActivity.kind || 'task',
      timestamp: dbActivity.when || dbActivity.created_at,
      title: dbActivity.name,
      description: dbActivity.summary,
      status: dbActivity.status || 'completed',
      data: dbActivity,
      assigned_to: dbActivity.assigned_to,
      icon: this.getActivityIcon(dbActivity.kind),
      color: this.getActivityColor(dbActivity.kind)
    }
  }

  private getActivityIcon(kind: string): string {
    const icons = {
      call: 'phone',
      meeting: 'calendar',
      email: 'mail',
      task: 'check-square',
      note: 'file-text',
      web_visit: 'globe',
      purchase: 'shopping-cart'
    }
    return icons[kind] || 'activity'
  }

  private getActivityColor(kind: string): string {
    const colors = {
      call: 'blue',
      meeting: 'purple',
      email: 'green',
      task: 'orange',
      note: 'gray',
      web_visit: 'teal',
      purchase: 'gold'
    }
    return colors[kind] || 'blue'
  }
}
```

---

## Activity Timeline

### Timeline Loader Service

**File:** `src/lib/profiles/activity-loader.ts`

```typescript
export interface TimelineSection {
  label: string  // "Next Steps", "Today", "Yesterday", "This Week", etc.
  items: ActivityTimelineItem[]
}

export class ActivityLoader {
  /**
   * Group activities into timeline sections
   */
  groupIntoSections(activities: ActivityTimelineItem[]): TimelineSection[] {
    const now = new Date()
    const sections: TimelineSection[] = []

    // 1. Next Steps (future activities)
    const nextSteps = activities.filter(a =>
      new Date(a.timestamp) > now &&
      ['scheduled', 'in_progress'].includes(a.status)
    )
    if (nextSteps.length > 0) {
      sections.push({ label: 'Next Steps', items: nextSteps })
    }

    // 2. Today
    const today = activities.filter(a => this.isToday(a.timestamp))
    if (today.length > 0) {
      sections.push({ label: 'Today', items: today })
    }

    // 3. Yesterday
    const yesterday = activities.filter(a => this.isYesterday(a.timestamp))
    if (yesterday.length > 0) {
      sections.push({ label: 'Yesterday', items: yesterday })
    }

    // 4. This Week
    const thisWeek = activities.filter(a =>
      this.isThisWeek(a.timestamp) &&
      !this.isToday(a.timestamp) &&
      !this.isYesterday(a.timestamp)
    )
    if (thisWeek.length > 0) {
      sections.push({ label: 'This Week', items: thisWeek })
    }

    // 5. Last Week
    const lastWeek = activities.filter(a => this.isLastWeek(a.timestamp))
    if (lastWeek.length > 0) {
      sections.push({ label: 'Last Week', items: lastWeek })
    }

    // 6. This Month
    const thisMonth = activities.filter(a =>
      this.isThisMonth(a.timestamp) &&
      !this.isThisWeek(a.timestamp) &&
      !this.isLastWeek(a.timestamp)
    )
    if (thisMonth.length > 0) {
      sections.push({ label: 'This Month', items: thisMonth })
    }

    // 7. Earlier
    const earlier = activities.filter(a => !this.isThisMonth(a.timestamp))
    if (earlier.length > 0) {
      sections.push({ label: 'Earlier', items: earlier })
    }

    return sections
  }

  /**
   * Filter activities by type, date range, owner
   */
  filterActivities(
    activities: ActivityTimelineItem[],
    filters: {
      types?: string[]
      dateFrom?: string
      dateTo?: string
      owner?: string
    }
  ): ActivityTimelineItem[] {
    let filtered = activities

    if (filters.types && filters.types.length > 0) {
      filtered = filtered.filter(a => filters.types!.includes(a.type))
    }

    if (filters.dateFrom) {
      filtered = filtered.filter(a => a.timestamp >= filters.dateFrom!)
    }

    if (filters.dateTo) {
      filtered = filtered.filter(a => a.timestamp <= filters.dateTo!)
    }

    if (filters.owner) {
      filtered = filtered.filter(a =>
        a.assigned_to === filters.owner || a.created_by === filters.owner
      )
    }

    return filtered
  }

  // Helper date functions
  private isToday(timestamp: string): boolean {
    const date = new Date(timestamp)
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  private isYesterday(timestamp: string): boolean {
    const date = new Date(timestamp)
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    return date.toDateString() === yesterday.toDateString()
  }

  private isThisWeek(timestamp: string): boolean {
    const date = new Date(timestamp)
    const today = new Date()
    const firstDayOfWeek = new Date(today)
    firstDayOfWeek.setDate(today.getDate() - today.getDay())
    return date >= firstDayOfWeek && date <= today
  }

  private isLastWeek(timestamp: string): boolean {
    const date = new Date(timestamp)
    const today = new Date()
    const lastWeekStart = new Date(today)
    lastWeekStart.setDate(today.getDate() - today.getDay() - 7)
    const lastWeekEnd = new Date(today)
    lastWeekEnd.setDate(today.getDate() - today.getDay())
    return date >= lastWeekStart && date < lastWeekEnd
  }

  private isThisMonth(timestamp: string): boolean {
    const date = new Date(timestamp)
    const today = new Date()
    return date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear()
  }
}
```

---

## Related Records

### Related Records Loader

**File:** `src/lib/profiles/related-records-loader.ts`

```typescript
export interface RelatedList {
  entityType: string
  label: string
  labelPlural: string
  records: any[]
  totalCount: number
  fields: RelatedListField[]
  actions: RelatedListAction[]
}

export interface RelatedListField {
  name: string
  label: string
  type: 'text' | 'number' | 'date' | 'currency' | 'percent' | 'link'
  sortable: boolean
}

export interface RelatedListAction {
  label: string
  icon: string
  action: 'new' | 'edit' | 'delete' | 'custom'
}

export class RelatedRecordsLoader {
  constructor(
    private db: Database,
    private metadataRegistry: MetadataRegistry
  ) {}

  /**
   * Get all related lists for a unified profile
   */
  async getRelatedLists(
    unifiedProfileId: string,
    sourceRecordIds: string[]
  ): Promise<RelatedList[]> {
    const lists: RelatedList[] = []

    // Dynamically determine related lists from metadata
    const entityTypes = ['Opportunity', 'Case', 'Quote', 'Order', 'Contract', 'Campaign']

    for (const entityType of entityTypes) {
      const metadata = this.metadataRegistry.getEntity('@salesforce/v60', 'v60', entityType)
      if (!metadata) continue

      const relatedList = await this.loadRelatedList(
        entityType,
        metadata,
        sourceRecordIds
      )

      if (relatedList.records.length > 0 || metadata.api?.showEmptyLists) {
        lists.push(relatedList)
      }
    }

    return lists
  }

  /**
   * Load a single related list
   */
  private async loadRelatedList(
    entityType: string,
    metadata: EntityMetadata,
    sourceRecordIds: string[]
  ): Promise<RelatedList> {
    const table = metadata.database.table

    // Find foreign key field that links to source records
    const fkField = this.findForeignKeyField(metadata, sourceRecordIds)

    // Query records
    const records = await this.db.query(`
      SELECT * FROM ${table}
      WHERE ${fkField} IN (${sourceRecordIds.map(() => '?').join(',')})
      ORDER BY created_at DESC
      LIMIT 50
    `, sourceRecordIds)

    // Get total count
    const totalCount = await this.db.queryValue<number>(`
      SELECT COUNT(*) FROM ${table}
      WHERE ${fkField} IN (${sourceRecordIds.map(() => '?').join(',')})
    `, sourceRecordIds)

    // Get fields to display
    const fields = this.getDisplayFields(metadata)

    // Get actions
    const actions = this.getActions(entityType)

    return {
      entityType,
      label: metadata.entity.label,
      labelPlural: metadata.entity.labelPlural,
      records,
      totalCount,
      fields,
      actions
    }
  }

  /**
   * Find foreign key field that links to source records
   */
  private findForeignKeyField(
    metadata: EntityMetadata,
    sourceRecordIds: string[]
  ): string {
    // Look for fields with foreign keys
    for (const [colName, colDef] of Object.entries(metadata.database.columns)) {
      if (colDef.foreignKey) {
        // Check if any source record is of the right type
        const sampleId = sourceRecordIds[0]
        if (sampleId.startsWith('con_')) {
          // Contact ID
          if (colName.includes('contact')) return colName
        } else if (sampleId.startsWith('acc_')) {
          // Account ID
          if (colName.includes('account')) return colName
        } else if (sampleId.startsWith('led_')) {
          // Lead ID
          if (colName.includes('lead')) return colName
        }
      }
    }

    // Default fallback
    return 'account_id'
  }

  /**
   * Get fields to display in related list
   */
  private getDisplayFields(metadata: EntityMetadata): RelatedListField[] {
    // Default fields: name, status, date
    const fields: RelatedListField[] = [
      {
        name: 'name',
        label: 'Name',
        type: 'link',
        sortable: true
      }
    ]

    // Add entity-specific fields
    if (metadata.entity.name === 'Opportunity') {
      fields.push(
        { name: 'stage', label: 'Stage', type: 'text', sortable: true },
        { name: 'amount_acv', label: 'Amount', type: 'currency', sortable: true },
        { name: 'close_date', label: 'Close Date', type: 'date', sortable: true }
      )
    } else if (metadata.entity.name === 'Case') {
      fields.push(
        { name: 'status', label: 'Status', type: 'text', sortable: true },
        { name: 'priority', label: 'Priority', type: 'text', sortable: true },
        { name: 'created_at', label: 'Created', type: 'date', sortable: true }
      )
    } else {
      // Generic
      fields.push(
        { name: 'created_at', label: 'Created', type: 'date', sortable: true }
      )
    }

    return fields
  }

  /**
   * Get actions for related list
   */
  private getActions(entityType: string): RelatedListAction[] {
    return [
      { label: 'New', icon: 'plus', action: 'new' },
      { label: 'View All', icon: 'list', action: 'custom' }
    ]
  }
}
```

---

## Calculated Insights

### Insights Calculator

**File:** `src/lib/profiles/insights-calculator.ts`

```typescript
export interface CustomerInsights {
  customer_lifetime_value: number
  engagement_score: number
  web_engagement_score: number
  email_engagement_score: number
  mobile_engagement_score: number
  churn_probability: number
  rfm_score: RFMScore
  product_affinities: ProductAffinity[]
  next_best_action: NextBestAction
}

export interface RFMScore {
  recency: number      // 1-5 (5 = most recent)
  frequency: number    // 1-5 (5 = most frequent)
  monetary: number     // 1-5 (5 = highest spend)
  total_score: number  // Sum of R+F+M
  segment: string      // "Champions", "Loyal", "At Risk", etc.
}

export interface ProductAffinity {
  category: string
  score: number  // 0-100
  products: string[]
}

export interface NextBestAction {
  action: string  // "Schedule demo", "Send case study", etc.
  reason: string
  confidence: number  // 0-100
}

export class InsightsCalculator {
  constructor(private db: Database) {}

  /**
   * Calculate all insights for a customer
   */
  async calculate(
    profile: UnifiedProfile,
    activities: ActivityTimelineItem[],
    relatedRecords: any
  ): Promise<CustomerInsights> {
    const [
      clv,
      engagementScore,
      webEngagement,
      emailEngagement,
      mobileEngagement,
      churnProb,
      rfm,
      affinities,
      nba
    ] = await Promise.all([
      this.calculateCLV(profile, relatedRecords),
      this.calculateEngagementScore(activities),
      this.calculateWebEngagement(activities),
      this.calculateEmailEngagement(activities),
      this.calculateMobileEngagement(activities),
      this.calculateChurnProbability(profile, activities),
      this.calculateRFM(profile, relatedRecords),
      this.calculateProductAffinities(relatedRecords),
      this.calculateNextBestAction(profile, activities, relatedRecords)
    ])

    return {
      customer_lifetime_value: clv,
      engagement_score: engagementScore,
      web_engagement_score: webEngagement,
      email_engagement_score: emailEngagement,
      mobile_engagement_score: mobileEngagement,
      churn_probability: churnProb,
      rfm_score: rfm,
      product_affinities: affinities,
      next_best_action: nba
    }
  }

  /**
   * Customer Lifetime Value (CLV)
   * Sum of all revenue from orders
   */
  private async calculateCLV(
    profile: UnifiedProfile,
    relatedRecords: any
  ): Promise<number> {
    const sourceRecordIds = profile.source_records.map(sr => sr.id)

    const result = await this.db.queryValue<number>(`
      SELECT COALESCE(SUM(total_amount), 0) as clv
      FROM orders
      WHERE account_id IN (${sourceRecordIds.map(() => '?').join(',')})
        AND status = 'completed'
    `, sourceRecordIds)

    return result || 0
  }

  /**
   * Overall Engagement Score (0-100)
   * Based on recency and frequency of activities
   */
  private async calculateEngagementScore(
    activities: ActivityTimelineItem[]
  ): Promise<number> {
    if (activities.length === 0) return 0

    // Recency score (0-50): How recent was last activity?
    const lastActivity = new Date(activities[0].timestamp)
    const now = new Date()
    const daysSinceLastActivity = Math.floor(
      (now.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24)
    )

    let recencyScore = 50
    if (daysSinceLastActivity <= 7) recencyScore = 50
    else if (daysSinceLastActivity <= 30) recencyScore = 40
    else if (daysSinceLastActivity <= 90) recencyScore = 30
    else if (daysSinceLastActivity <= 180) recencyScore = 20
    else recencyScore = 10

    // Frequency score (0-50): How many activities in last 90 days?
    const last90Days = new Date()
    last90Days.setDate(last90Days.getDate() - 90)

    const recentActivities = activities.filter(a =>
      new Date(a.timestamp) >= last90Days
    )

    let frequencyScore = 0
    if (recentActivities.length >= 50) frequencyScore = 50
    else if (recentActivities.length >= 20) frequencyScore = 40
    else if (recentActivities.length >= 10) frequencyScore = 30
    else if (recentActivities.length >= 5) frequencyScore = 20
    else frequencyScore = 10

    return recencyScore + frequencyScore
  }

  /**
   * Web Engagement Score (0-100)
   */
  private async calculateWebEngagement(
    activities: ActivityTimelineItem[]
  ): Promise<number> {
    const webActivities = activities.filter(a => a.type === 'web_visit')

    if (webActivities.length === 0) return 0

    // Simple: count of web visits in last 30 days
    const last30Days = new Date()
    last30Days.setDate(last30Days.getDate() - 30)

    const recentVisits = webActivities.filter(a =>
      new Date(a.timestamp) >= last30Days
    )

    return Math.min(recentVisits.length * 5, 100)
  }

  /**
   * Email Engagement Score (0-100)
   */
  private async calculateEmailEngagement(
    activities: ActivityTimelineItem[]
  ): Promise<number> {
    const emailActivities = activities.filter(a => a.type === 'email')

    if (emailActivities.length === 0) return 0

    // Count opens and clicks
    const opens = emailActivities.filter(a =>
      a.data.action === 'opened'
    ).length

    const clicks = emailActivities.filter(a =>
      a.data.action === 'clicked'
    ).length

    // Score: 2 points per open, 5 points per click
    return Math.min(opens * 2 + clicks * 5, 100)
  }

  /**
   * Mobile Engagement Score (0-100)
   */
  private async calculateMobileEngagement(
    activities: ActivityTimelineItem[]
  ): Promise<number> {
    // Placeholder: track mobile app usage
    return 0
  }

  /**
   * Churn Probability (0-100)
   * Higher = more likely to churn
   */
  private async calculateChurnProbability(
    profile: UnifiedProfile,
    activities: ActivityTimelineItem[]
  ): Promise<number> {
    // Simple heuristic: no activity in 90 days = high churn risk
    const lastActivity = activities[0]
    if (!lastActivity) return 100  // No activity ever = churned

    const daysSinceLastActivity = Math.floor(
      (Date.now() - new Date(lastActivity.timestamp).getTime()) / (1000 * 60 * 60 * 24)
    )

    if (daysSinceLastActivity > 180) return 90
    if (daysSinceLastActivity > 90) return 70
    if (daysSinceLastActivity > 60) return 50
    if (daysSinceLastActivity > 30) return 30
    return 10
  }

  /**
   * RFM Score (Recency, Frequency, Monetary)
   */
  private async calculateRFM(
    profile: UnifiedProfile,
    relatedRecords: any
  ): Promise<RFMScore> {
    const sourceRecordIds = profile.source_records.map(sr => sr.id)

    // Get order history
    const orders = await this.db.query<any>(`
      SELECT *
      FROM orders
      WHERE account_id IN (${sourceRecordIds.map(() => '?').join(',')})
        AND status = 'completed'
      ORDER BY effective_date DESC
    `, sourceRecordIds)

    if (orders.length === 0) {
      return {
        recency: 1,
        frequency: 1,
        monetary: 1,
        total_score: 3,
        segment: 'New'
      }
    }

    // Recency: Days since last order
    const lastOrder = new Date(orders[0].effective_date)
    const daysSinceLastOrder = Math.floor(
      (Date.now() - lastOrder.getTime()) / (1000 * 60 * 60 * 24)
    )

    let recency = 5
    if (daysSinceLastOrder > 365) recency = 1
    else if (daysSinceLastOrder > 180) recency = 2
    else if (daysSinceLastOrder > 90) recency = 3
    else if (daysSinceLastOrder > 30) recency = 4

    // Frequency: Number of orders
    let frequency = 1
    if (orders.length >= 20) frequency = 5
    else if (orders.length >= 10) frequency = 4
    else if (orders.length >= 5) frequency = 3
    else if (orders.length >= 2) frequency = 2

    // Monetary: Total spend
    const totalSpend = orders.reduce((sum, o) => sum + (o.total_amount || 0), 0)

    let monetary = 1
    if (totalSpend >= 100000) monetary = 5
    else if (totalSpend >= 50000) monetary = 4
    else if (totalSpend >= 10000) monetary = 3
    else if (totalSpend >= 1000) monetary = 2

    const totalScore = recency + frequency + monetary

    // Segment
    let segment = 'New'
    if (totalScore >= 13) segment = 'Champions'
    else if (totalScore >= 10) segment = 'Loyal'
    else if (totalScore >= 7) segment = 'Potential'
    else if (recency <= 2 && frequency >= 3) segment = 'At Risk'
    else if (recency === 1) segment = 'Churned'

    return { recency, frequency, monetary, total_score: totalScore, segment }
  }

  /**
   * Product Affinities
   * Which product categories is customer interested in?
   */
  private async calculateProductAffinities(
    relatedRecords: any
  ): Promise<ProductAffinity[]> {
    // Placeholder: analyze purchase history and browsing behavior
    return []
  }

  /**
   * Next Best Action
   * AI-recommended action for this customer
   */
  private async calculateNextBestAction(
    profile: UnifiedProfile,
    activities: ActivityTimelineItem[],
    relatedRecords: any
  ): Promise<NextBestAction> {
    // Simple rule-based system (replace with ML model later)

    // Check for open opportunities
    const openOpps = relatedRecords.opportunities?.filter(
      (o: any) => !['closed_won', 'closed_lost'].includes(o.stage)
    ) || []

    if (openOpps.length > 0) {
      return {
        action: 'Follow up on open opportunity',
        reason: `${openOpps.length} open opportunity(ies) need attention`,
        confidence: 80
      }
    }

    // Check for recent activity
    const lastActivity = activities[0]
    if (!lastActivity) {
      return {
        action: 'Re-engage customer',
        reason: 'No recent activity detected',
        confidence: 70
      }
    }

    const daysSinceLastActivity = Math.floor(
      (Date.now() - new Date(lastActivity.timestamp).getTime()) / (1000 * 60 * 60 * 24)
    )

    if (daysSinceLastActivity > 30) {
      return {
        action: 'Check-in call',
        reason: 'Customer inactive for 30+ days',
        confidence: 75
      }
    }

    // Default
    return {
      action: 'Continue nurturing',
      reason: 'Customer is engaged',
      confidence: 60
    }
  }
}
```

---

## Database Schema

### Additional Tables for Profiles

```sql
-- Activity Timeline Cache (for performance)
CREATE TABLE IF NOT EXISTS activity_timeline_cache (
  id TEXT PRIMARY KEY,
  unified_profile_id TEXT NOT NULL,
  activities TEXT NOT NULL,  -- JSON array
  cached_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,

  FOREIGN KEY (unified_profile_id) REFERENCES unified_profiles(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_activity_cache_profile
  ON activity_timeline_cache(unified_profile_id);
CREATE INDEX IF NOT EXISTS idx_activity_cache_expires
  ON activity_timeline_cache(expires_at);


-- Calculated Insights Cache
CREATE TABLE IF NOT EXISTS insights_cache (
  id TEXT PRIMARY KEY,
  unified_profile_id TEXT NOT NULL,
  insights TEXT NOT NULL,  -- JSON object
  calculated_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,

  FOREIGN KEY (unified_profile_id) REFERENCES unified_profiles(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_insights_cache_profile
  ON insights_cache(unified_profile_id);


-- Profile View History (analytics)
CREATE TABLE IF NOT EXISTS profile_views (
  id TEXT PRIMARY KEY,
  unified_profile_id TEXT NOT NULL,
  viewed_by TEXT NOT NULL,  -- user_id
  viewed_at TEXT NOT NULL,
  session_id TEXT,

  FOREIGN KEY (unified_profile_id) REFERENCES unified_profiles(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_profile_views_profile
  ON profile_views(unified_profile_id);
CREATE INDEX IF NOT EXISTS idx_profile_views_user
  ON profile_views(viewed_by);
CREATE INDEX IF NOT EXISTS idx_profile_views_timestamp
  ON profile_views(viewed_at);
```

---

## API Endpoints

### Profile Viewer API

```typescript
// GET /api/profiles/:id
// Get complete 360° profile
interface GetProfile360Response {
  profile: CustomerProfile360
}

// GET /api/profiles/:id/activities
// Get activity timeline
interface GetActivitiesRequest {
  types?: string[]  // Filter by activity type
  dateFrom?: string
  dateTo?: string
  limit?: number
  offset?: number
}

interface GetActivitiesResponse {
  activities: ActivityTimelineItem[]
  sections: TimelineSection[]
  total: number
}

// GET /api/profiles/:id/related/:entityType
// Get related records for specific entity type
interface GetRelatedRecordsRequest {
  entityType: string  // "Opportunity", "Case", etc.
  limit?: number
  offset?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

interface GetRelatedRecordsResponse {
  records: any[]
  total: number
  fields: RelatedListField[]
}

// GET /api/profiles/:id/insights
// Get calculated insights
interface GetInsightsResponse {
  insights: CustomerInsights
  calculated_at: string
  cached: boolean
}

// POST /api/profiles/:id/insights/recalculate
// Trigger insight recalculation
interface RecalculateInsightsResponse {
  insights: CustomerInsights
  calculated_at: string
}

// GET /api/profiles/search
// Search profiles
interface SearchProfilesRequest {
  query: string
  filters?: {
    entity_type?: string
    min_engagement_score?: number
    rfm_segment?: string
  }
  limit?: number
  offset?: number
}

interface SearchProfilesResponse {
  profiles: UnifiedProfile[]
  total: number
}

// WebSocket: /ws/profiles/:id
// Real-time updates for profile changes
interface ProfileUpdateMessage {
  type: 'profile_updated' | 'activity_added' | 'related_record_added' | 'insight_updated'
  profile_id: string
  data: any
  timestamp: string
}
```

---

## UI Components

### Component Structure

```
profiles-app/
├── src/
│   ├── components/
│   │   ├── ProfileHeader.tsx          # Top section with name, photo, key metrics
│   │   ├── ProfileTabs.tsx            # Overview, Activities, Related, Insights
│   │   ├── ActivityTimeline/
│   │   │   ├── Timeline.tsx           # Main timeline component
│   │   │   ├── TimelineSection.tsx    # Section (Next Steps, Today, etc.)
│   │   │   ├── TimelineItem.tsx       # Single activity
│   │   │   ├── TimelineFilters.tsx    # Filter by type, date, owner
│   │   │   └── QuickActions.tsx       # New task, log call, send email
│   │   ├── RelatedLists/
│   │   │   ├── RelatedList.tsx        # Generic related list
│   │   │   ├── RelatedListTable.tsx   # Table view
│   │   │   ├── RelatedListCard.tsx    # Card view
│   │   │   └── RelatedListActions.tsx # New, Edit, Delete buttons
│   │   ├── Insights/
│   │   │   ├── InsightsPanel.tsx      # Main insights panel
│   │   │   ├── CLVCard.tsx            # Customer Lifetime Value
│   │   │   ├── EngagementCard.tsx     # Engagement scores
│   │   │   ├── RFMCard.tsx            # RFM segmentation
│   │   │   ├── ChurnRiskCard.tsx      # Churn probability
│   │   │   └── NextBestActionCard.tsx # AI recommendation
│   │   ├── DataGraph/
│   │   │   ├── IdentityGraph.tsx      # Cross-device identity graph
│   │   │   ├── DeviceNode.tsx         # Device nodes
│   │   │   └── SessionNode.tsx        # Session nodes
│   │   └── shared/
│   │       ├── Avatar.tsx
│   │       ├── Badge.tsx
│   │       ├── Card.tsx
│   │       └── Tabs.tsx
│   ├── hooks/
│   │   ├── useProfile360.ts           # Fetch complete profile
│   │   ├── useActivities.ts           # Fetch activities
│   │   ├── useRelatedRecords.ts       # Fetch related records
│   │   ├── useInsights.ts             # Fetch insights
│   │   └── useProfileUpdates.ts       # WebSocket for real-time updates
│   ├── pages/
│   │   ├── ProfilePage.tsx            # Main profile page
│   │   ├── ProfileSearchPage.tsx      # Search profiles
│   │   └── ProfileListPage.tsx        # List all profiles
│   └── services/
│       ├── profileService.ts          # API client
│       └── websocketService.ts        # WebSocket client
```

### Key Components (React)

#### ProfileHeader Component

```tsx
interface ProfileHeaderProps {
  profile: UnifiedProfile
  insights: CustomerInsights
}

export function ProfileHeader({ profile, insights }: ProfileHeaderProps) {
  return (
    <div className="profile-header">
      <div className="profile-avatar">
        <Avatar name={profile.data.name} size="xl" />
      </div>

      <div className="profile-info">
        <h1>{profile.data.name}</h1>

        <div className="contact-points">
          {profile.contact_points.emails[0] && (
            <span className="email">
              <Icon name="mail" />
              {profile.contact_points.emails[0].value}
            </span>
          )}

          {profile.contact_points.phones[0] && (
            <span className="phone">
              <Icon name="phone" />
              {profile.contact_points.phones[0].value}
            </span>
          )}
        </div>

        <div className="badges">
          <Badge color="blue">
            Confidence: {profile.confidence_score}%
          </Badge>
          <Badge color="green">
            {profile.source_records.length} Sources
          </Badge>
          <Badge color={getRFMColor(insights.rfm_score.segment)}>
            {insights.rfm_score.segment}
          </Badge>
        </div>
      </div>

      <div className="profile-metrics">
        <MetricCard
          label="Lifetime Value"
          value={formatCurrency(insights.customer_lifetime_value)}
          icon="dollar-sign"
        />
        <MetricCard
          label="Engagement"
          value={insights.engagement_score}
          suffix="/100"
          icon="activity"
        />
        <MetricCard
          label="Churn Risk"
          value={insights.churn_probability}
          suffix="%"
          icon="alert-triangle"
          color={insights.churn_probability > 70 ? 'red' : 'green'}
        />
      </div>
    </div>
  )
}
```

#### ActivityTimeline Component

```tsx
export function ActivityTimeline({ profileId }: { profileId: string }) {
  const { activities, loading } = useActivities(profileId)
  const [filters, setFilters] = useState<ActivityFilters>({})

  const activityLoader = new ActivityLoader()
  const sections = activityLoader.groupIntoSections(
    activityLoader.filterActivities(activities, filters)
  )

  return (
    <div className="activity-timeline">
      <div className="timeline-header">
        <h2>Activity Timeline</h2>
        <QuickActions profileId={profileId} />
      </div>

      <TimelineFilters filters={filters} onChange={setFilters} />

      {loading ? (
        <Spinner />
      ) : (
        <div className="timeline-sections">
          {sections.map(section => (
            <TimelineSection key={section.label} section={section} />
          ))}
        </div>
      )}
    </div>
  )
}
```

#### RelatedList Component

```tsx
interface RelatedListProps {
  profileId: string
  entityType: string
  label: string
}

export function RelatedList({ profileId, entityType, label }: RelatedListProps) {
  const { records, fields, actions, loading } = useRelatedRecords(profileId, entityType)

  return (
    <Card title={label} className="related-list">
      <div className="related-list-actions">
        {actions.map(action => (
          <Button
            key={action.action}
            size="sm"
            variant="secondary"
            icon={action.icon}
            onClick={() => handleAction(action)}
          >
            {action.label}
          </Button>
        ))}
      </div>

      {loading ? (
        <Spinner />
      ) : records.length === 0 ? (
        <EmptyState message={`No ${label} found`} />
      ) : (
        <RelatedListTable
          records={records}
          fields={fields}
          onRowClick={(record) => navigate(`/${entityType.toLowerCase()}/${record.id}`)}
        />
      )}
    </Card>
  )
}
```

#### InsightsPanel Component

```tsx
export function InsightsPanel({ insights }: { insights: CustomerInsights }) {
  return (
    <div className="insights-panel">
      <div className="insights-grid">
        <CLVCard value={insights.customer_lifetime_value} />

        <EngagementCard
          overall={insights.engagement_score}
          web={insights.web_engagement_score}
          email={insights.email_engagement_score}
          mobile={insights.mobile_engagement_score}
        />

        <RFMCard rfm={insights.rfm_score} />

        <ChurnRiskCard probability={insights.churn_probability} />

        <NextBestActionCard action={insights.next_best_action} />
      </div>
    </div>
  )
}
```

---

## Implementation Phases

### Phase 1: Foundation (Weeks 1-2)

**Goal:** Core profile aggregator and database schema

**Tasks:**
- [ ] Design and implement database schema
- [ ] Build ProfileAggregator class
- [ ] Build ActivityLoader class
- [ ] Build RelatedRecordsLoader class
- [ ] Create API endpoints (profile, activities, related)
- [ ] Write unit tests (85%+ coverage)

**Deliverables:**
- ✅ Backend services functional
- ✅ API returning 360° profiles
- ✅ 50+ unit tests passing

---

### Phase 2: Activity Timeline (Weeks 3-4)

**Goal:** Complete activity timeline with filtering

**Tasks:**
- [ ] Build ActivityTimeline React component
- [ ] Implement timeline sectioning (Next Steps, Today, etc.)
- [ ] Add activity filters (type, date, owner)
- [ ] Implement quick actions (new task, log call)
- [ ] Add real-time updates via WebSocket
- [ ] Style timeline (match Salesforce Lightning)

**Deliverables:**
- ✅ Activity timeline functional
- ✅ Real-time updates working
- ✅ Quick actions operational
- ✅ UI matches Salesforce

---

### Phase 3: Related Lists (Weeks 4-5)

**Goal:** Dynamic related lists with metadata-driven fields

**Tasks:**
- [ ] Build RelatedList React component
- [ ] Implement table view with sorting
- [ ] Add card view (optional)
- [ ] Implement inline editing
- [ ] Add actions (New, Edit, Delete)
- [ ] Integrate with entity metadata

**Deliverables:**
- ✅ Related lists functional
- ✅ All entity types supported
- ✅ Inline editing working
- ✅ Metadata-driven configuration

---

### Phase 4: Calculated Insights (Weeks 5-6)

**Goal:** Insights calculator with key metrics

**Tasks:**
- [ ] Build InsightsCalculator class
- [ ] Implement CLV calculation
- [ ] Implement engagement scores
- [ ] Implement RFM scoring
- [ ] Implement churn probability
- [ ] Build InsightsPanel React component
- [ ] Add insight cards (CLV, Engagement, RFM, etc.)
- [ ] Implement caching (15-minute TTL)

**Deliverables:**
- ✅ All insights calculated
- ✅ Insights panel UI complete
- ✅ Caching working
- ✅ Performance < 2 seconds

---

### Phase 5: Profile Header & Layout (Weeks 6-7)

**Goal:** Complete profile page layout

**Tasks:**
- [ ] Build ProfileHeader component
- [ ] Build ProfileTabs component (Overview, Activities, Related, Insights)
- [ ] Implement profile search
- [ ] Implement profile list view
- [ ] Add breadcrumbs and navigation
- [ ] Responsive design (mobile, tablet, desktop)
- [ ] Accessibility (WCAG 2.1 AA)

**Deliverables:**
- ✅ Complete profile page
- ✅ Search and list views
- ✅ Responsive design
- ✅ Accessible

---

### Phase 6: Advanced Features (Weeks 7-8)

**Goal:** Real-time updates, data graphs, polish

**Tasks:**
- [ ] Build IdentityGraph component (cross-device visualization)
- [ ] Implement WebSocket for real-time updates
- [ ] Add profile view analytics
- [ ] Implement Next Best Action AI
- [ ] Performance optimization (caching, lazy loading)
- [ ] E2E tests (Playwright)

**Deliverables:**
- ✅ Real-time updates functional
- ✅ Identity graph visualization
- ✅ Performance optimized
- ✅ E2E tests passing

---

## Testing Strategy

### Unit Tests

**Coverage Target:** 85%+

**Test Files:**
- `tests/unit/profiles/profile-aggregator.test.ts`
- `tests/unit/profiles/activity-loader.test.ts`
- `tests/unit/profiles/related-records-loader.test.ts`
- `tests/unit/profiles/insights-calculator.test.ts`

**Key Test Cases:**
- Profile aggregation with 10 sources
- Activity timeline sectioning
- Related records loading
- Insight calculations (CLV, RFM, engagement)
- Caching behavior

---

### Integration Tests

**Test Files:**
- `tests/integration/profiles/load-profile-360.test.ts`
- `tests/integration/profiles/activity-timeline.test.ts`
- `tests/integration/profiles/insights.test.ts`

**Key Scenarios:**
1. Load complete 360° profile
2. Filter activities by type
3. Load related opportunities
4. Calculate insights
5. Real-time activity updates

---

### E2E Tests (Playwright)

**Test Files:**
- `tests/e2e/profiles/profile-viewer.spec.ts`
- `tests/e2e/profiles/activity-timeline.spec.ts`
- `tests/e2e/profiles/related-lists.spec.ts`

**Key Flows:**
1. **Profile Viewer Flow**
   - Navigate to profile
   - View profile header
   - Switch tabs (Activities, Related, Insights)
   - Verify data loads

2. **Activity Timeline Flow**
   - View timeline
   - Filter by activity type
   - Create new task via quick action
   - Verify task appears in timeline

3. **Related Lists Flow**
   - View related opportunities
   - Sort by close date
   - Click "New Opportunity"
   - Verify opportunity created

---

### Performance Tests

**Benchmarks:**
- Load 360° profile: < 2 seconds
- Activity timeline (500 items): < 500ms
- Related lists (10 entity types): < 1 second
- Calculate insights: < 500ms
- WebSocket latency: < 100ms

---

## Success Metrics

**After Phase 6 completion:**

- ✅ **Load Time:** 360° profile loads in < 2 seconds
- ✅ **Real-Time:** WebSocket updates in < 100ms
- ✅ **Completeness:** All Salesforce features replicated
- ✅ **Usability:** < 3 clicks to key actions
- ✅ **Accuracy:** Insights match manual calculations
- ✅ **User Satisfaction:** 4.5/5 stars from beta testers

---

## Next Steps

1. **Review this plan** with team
2. **Set up project tracking** (GitHub Projects)
3. **Create feature branch** (`feature/profiles-app`)
4. **Start Phase 1** (Foundation)
5. **Weekly demos** to stakeholders

---

**Document Status:** v1.0 Planning
**Author:** Claude + Human (vibing)
**Last Updated:** October 29, 2025
**Next Review:** After Phase 1 completion

**Related Docs:**
- `PLAN-identity-app.md` — Identity resolution implementation
- `VISION-ssot.md` — Event log as single source of truth
- `RESEARCH-missing-features-oct2925.md` — Feature gap analysis
- `VISION-entities-metadata.md` — Metadata-driven entities
