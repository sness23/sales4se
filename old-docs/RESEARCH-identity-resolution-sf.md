# Salesforce Data Cloud Identity Resolution - Research & Implementation Guide

**Document Purpose:** Research Salesforce Customer 360 / Data Cloud Identity Resolution capabilities to design and implement a `resolve-app` that provides equivalent functionality for FS-CRM's Party Model identity resolution.

**Date:** 2025-10-30
**Status:** Research Phase
**Target:** Build a React app (`resolve-app`) with CLI integration for identity resolution

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Salesforce Data Cloud Overview](#salesforce-data-cloud-overview)
3. [Core Concepts](#core-concepts)
4. [UI Components & Features](#ui-components--features)
5. [Proposed resolve-app Architecture](#proposed-resolve-app-architecture)
6. [Feature Comparison Matrix](#feature-comparison-matrix)
7. [Implementation Roadmap](#implementation-roadmap)
8. [Technical Specifications](#technical-specifications)
9. [References](#references)

---

## Executive Summary

Salesforce Data Cloud (formerly Customer 360 CDP) provides enterprise-grade identity resolution through a combination of:
- **Visual ruleset configuration UI** for match and reconciliation rules
- **Unified profile viewer** showing 360° view of entities
- **Real-time and batch processing** modes
- **Profile explorer** for browsing and manual review
- **Resolution summary dashboards** with metrics

Our goal is to build `resolve-app` as a **lightweight React application** that provides equivalent functionality tailored for research scientist identity resolution, leveraging our existing Party Model and CLI commands.

---

## Salesforce Data Cloud Overview

### What is Identity Resolution in Data Cloud?

Identity Resolution is Salesforce's system for:
1. **Linking** source records from multiple systems that refer to the same entity
2. **Reconciling** conflicting attributes into a single "golden record"
3. **Creating** Unified DMOs (Data Model Objects) like Unified Individual
4. **Maintaining** real-time or batch-updated unified profiles

### Key Benefits

- **Single source of truth** - One unified profile per entity
- **Cross-system visibility** - See data from CRM, Marketing Cloud, Commerce, Support, etc.
- **Activation ready** - Use unified profiles for segmentation, personalization, campaigns
- **Data quality** - Reduces duplicates, improves completeness

---

## Core Concepts

### 1. Identity Resolution Rulesets

**Definition:** A configured set of match rules + reconciliation rules that determines how to unify profiles.

**Key Characteristics:**
- Maximum of 2 rulesets per data model per data space
- Once published, creates unified profiles within 24 hours
- Can be edited, previewed, and versioned
- Supports Individual, Account, Household, and custom DMOs

**Ruleset Components:**
```
Identity Resolution Ruleset
├── Ruleset Properties
│   ├── Name
│   ├── Description
│   ├── Primary DMO (e.g., Individual)
│   ├── Optional Ruleset ID (up to 4 chars, immutable)
│   └── Data Space
│
├── Match Rules
│   ├── Rule 1: Exact Email Match
│   ├── Rule 2: Fuzzy Name + Address
│   ├── Rule 3: ORCID ID Match
│   └── ... (multiple rules allowed)
│
└── Reconciliation Rules
    ├── Field-level survivorship logic
    ├── Source priority configuration
    └── Update strategies
```

### 2. Match Rules

**Purpose:** Determine which source profiles "belong together" and should be unified.

**Types:**

| Match Type | Precision | Use Cases | Example |
|------------|-----------|-----------|---------|
| **Exact (Deterministic)** | 100% | IDs, normalized emails, phones | `email = email` |
| **Normalized** | 95% | Emails, phones (E.164) | `normalize(email) = normalize(email)` |
| **Fuzzy** | 70-90% | Names, addresses | `fuzzy_match(name, 0.85)` |

**Common Match Rule Configurations:**

```yaml
# Rule 1: Implicit Individual ID Match (automatic)
IF source1.individual_id = source2.individual_id
THEN MATCH (confidence: 100%)

# Rule 2: Exact Email (deterministic)
IF normalize(source1.email) = normalize(source2.email)
THEN MATCH (confidence: 95%)

# Rule 3: Fuzzy Name + Address (soft matching)
IF fuzzy_name(source1.name, source2.name) >= 0.85
   AND fuzzy_address(source1.address, source2.address) >= 0.80
THEN MATCH (confidence: 75%)

# Rule 4: Phone Last 10 Digits
IF last_digits(source1.phone, 10) = last_digits(source2.phone, 10)
THEN MATCH (confidence: 85%)
```

**Match Rule Configuration UI:**
- Point-and-click interface to select objects (Individual, Contact Points, etc.)
- Dropdown selection for match precision (Exact, Normalized, Fuzzy)
- Threshold sliders for fuzzy matching (0-100%)
- Preview/simulate matches before activation

### 3. Reconciliation Rules (Survivorship)

**Purpose:** When sources conflict on the same attribute, decide which value "wins" in the unified profile.

**Strategies:**

| Strategy | Logic | Best For | Example |
|----------|-------|----------|---------|
| **Last Updated** | Most recent timestamp wins | Volatile data (phone, address) | `SELECT value WHERE updated_at = MAX(updated_at)` |
| **Most Frequent** | Most common value wins | Stable crowd data (country, gender) | `SELECT value GROUP BY value ORDER BY COUNT(*) DESC` |
| **Source Priority** | Ranked source preference | High-trust sources | `CASE source WHEN 'ERP' THEN 1 WHEN 'CRM' THEN 2 ...` |

**Reconciliation Configuration:**

```yaml
# Object-level reconciliation (applies to all fields)
unified_individual:
  default_strategy: last_updated

# Field-level reconciliation (overrides object-level)
fields:
  email:
    strategy: source_priority
    priority: [marketing_cloud, crm, web_signup]

  phone:
    strategy: last_updated

  mailing_address:
    strategy: most_frequent

  first_name:
    strategy: last_updated

  country:
    strategy: most_frequent
```

### 4. Unified Profiles

**Definition:** The "golden record" output of identity resolution, combining data from multiple sources.

**Structure:**

```
Unified Individual (DMO)
├── Unified Individual ID (system-generated)
├── Individual ID (from sources, primary key for links)
├── Reconciled Fields
│   ├── first_name: "Alex" (from CRM, last_updated)
│   ├── last_name: "Rives" (from CRM, last_updated)
│   ├── email: "alex@evolutionaryscale.ai" (from Marketing Cloud, source_priority)
│   └── phone: "+1-415-555-0100" (from Web, last_updated)
│
├── Individual Links (array)
│   ├── Link 1: CRM Contact Record (con_123)
│   ├── Link 2: Marketing Cloud Subscriber (sub_456)
│   └── Link 3: Web Signup (usr_789)
│
├── Contact Points (unified)
│   ├── Email: alex@evolutionaryscale.ai (primary)
│   ├── Email: alex.rives@meta.com (secondary)
│   └── Phone: +1-415-555-0100
│
└── Metadata
    ├── unified_score: 0.95
    ├── created_at: 2025-01-15T10:30:00Z
    ├── updated_at: 2025-10-30T14:22:00Z
    └── merge_source_ids: [pty_001, pty_002]
```

**Mutable Nature:** Unified profiles continuously update as:
- Source data changes
- New sources are added
- Match/reconciliation rules are modified

---

## UI Components & Features

### 1. Identity Resolution Ruleset Builder

**Navigation:** Data Cloud → Identity Resolutions → New → Create New Ruleset

**UI Elements:**

```
┌────────────────────────────────────────────────────────────┐
│ Create Identity Resolution Ruleset                         │
├────────────────────────────────────────────────────────────┤
│                                                             │
│ [Step 1: Configure Ruleset]                               │
│                                                             │
│ Ruleset Name: *                                            │
│ ┌─────────────────────────────────────────────┐           │
│ │ Biotech Researcher Deduplication           │           │
│ └─────────────────────────────────────────────┘           │
│                                                             │
│ Description:                                               │
│ ┌─────────────────────────────────────────────┐           │
│ │ Unify researcher profiles from ORCID,     │           │
│ │ Google Scholar, LinkedIn, and CRM         │           │
│ └─────────────────────────────────────────────┘           │
│                                                             │
│ Primary Data Model Object: *                               │
│ ┌─────────────────────────────────────────────┐           │
│ │ Individual                          ▼      │           │
│ └─────────────────────────────────────────────┘           │
│                                                             │
│ Ruleset ID (optional, 4 chars):                           │
│ ┌────────┐                                                │
│ │ RSRC   │                                                │
│ └────────┘                                                │
│                                                             │
│ Data Space:                                                │
│ ┌─────────────────────────────────────────────┐           │
│ │ default                             ▼      │           │
│ └─────────────────────────────────────────────┘           │
│                                                             │
│                          [Next]                            │
└────────────────────────────────────────────────────────────┘
```

**Features:**
- Dropdown selection for primary DMO (Individual, Account, Household)
- Optional 4-character immutable ruleset ID
- Description text area
- Data space selector

### 2. Match Rules Configuration Panel

```
┌────────────────────────────────────────────────────────────┐
│ Configure Match Rules                                      │
├────────────────────────────────────────────────────────────┤
│                                                             │
│ [+ Add Match Rule]                                         │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐│
│ │ Match Rule 1: Exact ORCID ID                            ││
│ │                                                           ││
│ │ Field 1:        Field 2:        Match Type:   Weight:   ││
│ │ ┌─────────────┐ ┌─────────────┐ ┌──────────┐ ┌────┐   ││
│ │ │ ORCID ID   ▼│ │ ORCID ID   ▼│ │ Exact   ▼│ │100%│   ││
│ │ └─────────────┘ └─────────────┘ └──────────┘ └────┘   ││
│ │                                                           ││
│ │                                      [Edit] [Delete]     ││
│ └─────────────────────────────────────────────────────────┘│
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐│
│ │ Match Rule 2: Normalized Email                          ││
│ │                                                           ││
│ │ Field 1:        Field 2:        Match Type:   Weight:   ││
│ │ ┌─────────────┐ ┌─────────────┐ ┌──────────┐ ┌────┐   ││
│ │ │ Email      ▼│ │ Email      ▼│ │Normalized▼│ │95% │   ││
│ │ └─────────────┘ └─────────────┘ └──────────┘ └────┘   ││
│ │                                                           ││
│ │                                      [Edit] [Delete]     ││
│ └─────────────────────────────────────────────────────────┘│
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐│
│ │ Match Rule 3: Fuzzy Name + Institution                  ││
│ │                                                           ││
│ │ ┌─ Condition 1 ────────────────────────────────────┐    ││
│ │ │ Field 1:        Field 2:        Match Type:      │    ││
│ │ │ ┌─────────────┐ ┌─────────────┐ ┌──────────┐    │    ││
│ │ │ │ Name       ▼│ │ Name       ▼│ │ Fuzzy   ▼│    │    ││
│ │ │ └─────────────┘ └─────────────┘ └──────────┘    │    ││
│ │ │ Threshold: [━━━━━━━━●━━] 85%                     │    ││
│ │ └───────────────────────────────────────────────────┘    ││
│ │                                                           ││
│ │ ┌─ Condition 2 ────────────────────────────────────┐    ││
│ │ │ Field 1:        Field 2:        Match Type:      │    ││
│ │ │ ┌─────────────┐ ┌─────────────┐ ┌──────────┐    │    ││
│ │ │ │Institution ▼│ │Institution ▼│ │ Fuzzy   ▼│    │    ││
│ │ │ └─────────────┘ └─────────────┘ └──────────┘    │    ││
│ │ │ Threshold: [━━━━━━━●━━━━] 75%                    │    ││
│ │ └───────────────────────────────────────────────────┘    ││
│ │                                                           ││
│ │ Overall Weight: 75%                                      ││
│ │                                      [Edit] [Delete]     ││
│ └─────────────────────────────────────────────────────────┘│
│                                                             │
│              [Preview Matches]        [Next]               │
└────────────────────────────────────────────────────────────┘
```

**Features:**
- Add multiple match rules
- Configure exact, normalized, or fuzzy matching
- Set thresholds for fuzzy matches (sliders)
- Combine multiple conditions per rule (AND logic)
- Assign weights/confidence scores
- Preview matches before activation

### 3. Reconciliation Rules Configuration Panel

```
┌────────────────────────────────────────────────────────────┐
│ Configure Reconciliation Rules                             │
├────────────────────────────────────────────────────────────┤
│                                                             │
│ Default Strategy for Unified Individual:                   │
│ ┌─────────────────────────────────────────────┐           │
│ │ Last Updated                        ▼      │           │
│ └─────────────────────────────────────────────┘           │
│                                                             │
│ Field-Level Overrides:                                     │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐│
│ │ Field: Email                                             ││
│ │ Strategy: Source Priority                                ││
│ │ Priority Order:                                          ││
│ │   1. ┌──────────────────────┐ [↑][↓]                    ││
│ │      │ Marketing Cloud      │                            ││
│ │   2. │ CRM                  │                            ││
│ │   3. │ LinkedIn Import      │                            ││
│ │   4. │ Web Signup           │                            ││
│ │      └──────────────────────┘                            ││
│ │                                      [Edit] [Remove]     ││
│ └─────────────────────────────────────────────────────────┘│
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐│
│ │ Field: Phone                                             ││
│ │ Strategy: Last Updated                                   ││
│ │                                      [Edit] [Remove]     ││
│ └─────────────────────────────────────────────────────────┘│
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐│
│ │ Field: Institution                                       ││
│ │ Strategy: Most Frequent                                  ││
│ │                                      [Edit] [Remove]     ││
│ └─────────────────────────────────────────────────────────┘│
│                                                             │
│ [+ Add Field Override]                                     │
│                                                             │
│              [Back]          [Preview]        [Activate]   │
└────────────────────────────────────────────────────────────┘
```

**Features:**
- Set default reconciliation strategy
- Override per-field with drag-and-drop priority
- Visual source priority ranking
- Preview reconciled values before activation

### 4. Profile Explorer / Unified Profile Viewer

```
┌────────────────────────────────────────────────────────────┐
│ Unified Profiles                      [Search] [Filter]    │
├────────────────────────────────────────────────────────────┤
│                                                             │
│ Showing 2,847 unified profiles                             │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐│
│ │ Alex Rives                                       95%    ││
│ │ alex@evolutionaryscale.ai  •  EvolutionaryScale         ││
│ │ 3 sources  •  ORCID: 0000-0002-1234-5678                ││
│ │                                                  [View]  ││
│ ├─────────────────────────────────────────────────────────┤│
│ │ Roshan Rao                                       92%    ││
│ │ roshan@evolutionaryscale.ai  •  EvolutionaryScale       ││
│ │ 2 sources  •  ORCID: 0000-0003-9876-5432                ││
│ │                                                  [View]  ││
│ ├─────────────────────────────────────────────────────────┤│
│ │ Zeming Lin                                       88%    ││
│ │ zeming@evolutionaryscale.ai  •  EvolutionaryScale       ││
│ │ 2 sources  •  GoogleScholar: ZEMLin123                  ││
│ │                                                  [View]  ││
│ └─────────────────────────────────────────────────────────┘│
│                                                             │
│ ◄  1  2  3  4  5  ...  286  ►                             │
└────────────────────────────────────────────────────────────┘
```

**Profile Detail View:**

```
┌────────────────────────────────────────────────────────────┐
│ ← Back to Profiles                                         │
├────────────────────────────────────────────────────────────┤
│                                                             │
│ Alex Rives                            Confidence: 95%      │
│ Unified Individual ID: uni_01k8ve8...                      │
│                                                             │
│ ┌─ Reconciled Profile ──────────────────────────────────┐  │
│ │ Name: Alex Rives                (Last Updated: CRM)   │  │
│ │ Email: alex@evolutionaryscale.ai  (Source Priority)  │  │
│ │ Phone: +1-415-555-0100          (Last Updated: Web)   │  │
│ │ Institution: EvolutionaryScale  (Most Frequent)       │  │
│ │ Position: Research Scientist                          │  │
│ │ ORCID: 0000-0002-1234-5678      (Exact Match)         │  │
│ └───────────────────────────────────────────────────────┘  │
│                                                             │
│ ┌─ Source Links (3) ────────────────────────────────────┐  │
│ │ [1] CRM Contact (con_01xxx)                           │  │
│ │     Name: Alex Rives                                  │  │
│ │     Email: alex@evolutionaryscale.ai                  │  │
│ │     Updated: 2025-10-15                               │  │
│ │                                             [View CRM] │  │
│ │                                                         │  │
│ │ [2] LinkedIn Import (pso_01yyy)                       │  │
│ │     Name: Alexander Rives                             │  │
│ │     Email: alex.rives@evolutionaryscale.ai            │  │
│ │     Company: EvolutionaryScale                        │  │
│ │     Updated: 2025-09-20                               │  │
│ │                                        [View LinkedIn] │  │
│ │                                                         │  │
│ │ [3] ORCID Profile (pid_01zzz)                         │  │
│ │     Name: Alex Rives                                  │  │
│ │     ORCID: 0000-0002-1234-5678                        │  │
│ │     Verified: ✓                                       │  │
│ │     Updated: 2025-10-01                               │  │
│ │                                          [View ORCID]  │  │
│ └───────────────────────────────────────────────────────┘  │
│                                                             │
│ ┌─ External Identifications (4) ────────────────────────┐  │
│ │ • ORCID: 0000-0002-1234-5678 (100% confidence)        │  │
│ │ • GoogleScholar: ABC123XYZ (95% confidence)           │  │
│ │ • LinkedIn: alex-rives (90% confidence)               │  │
│ │ • GitHub: alexrives (85% confidence)                  │  │
│ └───────────────────────────────────────────────────────┘  │
│                                                             │
│ ┌─ Actions ─────────────────────────────────────────────┐  │
│ │ [Manually Merge]  [Split Profile]  [Update Sources]  │  │
│ └───────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────┘
```

**Features:**
- List view of all unified profiles with search/filter
- Confidence score badges
- Source count indicators
- Detailed profile view with:
  - Reconciled "golden record" values
  - Which reconciliation strategy was used per field
  - Source links with original data
  - External identifications
  - Manual merge/split actions

### 5. Resolution Summary Dashboard

```
┌────────────────────────────────────────────────────────────┐
│ Resolution Summary                                         │
│ Ruleset: Biotech Researcher Deduplication (RSRC)          │
│ Status: Active  •  Last Run: 2025-10-30 14:22:00 UTC      │
├────────────────────────────────────────────────────────────┤
│                                                             │
│ ┌─ Key Metrics ─────────────────────────────────────────┐  │
│ │                                                         │  │
│ │ Input Records:              4,523                      │  │
│ │ Unified Profiles Created:   2,847  (-37%)             │  │
│ │ Duplicates Resolved:        1,676                      │  │
│ │ High Confidence Matches:    1,420  (85%)              │  │
│ │ Medium Confidence Matches:    201  (12%)              │  │
│ │ Low Confidence Matches:        55  (3%)               │  │
│ │                                                         │  │
│ └───────────────────────────────────────────────────────┘  │
│                                                             │
│ ┌─ Match Rule Performance ──────────────────────────────┐  │
│ │                                                         │  │
│ │ Rule 1: Exact ORCID            [████████████] 867     │  │
│ │ Rule 2: Normalized Email       [████████░░░░] 623     │  │
│ │ Rule 3: Fuzzy Name+Institution [███░░░░░░░░░] 186     │  │
│ │                                                         │  │
│ └───────────────────────────────────────────────────────┘  │
│                                                             │
│ ┌─ Data Quality ────────────────────────────────────────┐  │
│ │                                                         │  │
│ │ Profiles with ORCID:         2,145  (75%)             │  │
│ │ Profiles with Email:         2,789  (98%)             │  │
│ │ Profiles with Phone:         1,623  (57%)             │  │
│ │ Complete Profiles (80%+):    2,301  (81%)             │  │
│ │                                                         │  │
│ └───────────────────────────────────────────────────────┘  │
│                                                             │
│ ┌─ Actions ─────────────────────────────────────────────┐  │
│ │ [Review Low Confidence]  [Export Report]  [Re-run]   │  │
│ └───────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────┘
```

**Features:**
- Real-time processing stats
- Match rule effectiveness metrics
- Data quality indicators
- Export reports
- Re-run ruleset

---

## Proposed resolve-app Architecture

### High-Level Design

```
resolve-app (React + TypeScript + Vite)
├── Frontend (Port 9115)
│   ├── Ruleset Builder UI
│   ├── Profile Explorer
│   ├── Resolution Dashboard
│   └── Manual Review Interface
│
├── Backend Integration
│   ├── REST API (existing: localhost:9600)
│   ├── CLI Commands (existing: src/lib/identity-resolution.ts)
│   └── WebSocket (real-time updates)
│
└── Data Layer
    ├── Party Model (existing vault/ structure)
    ├── SQLite Database (existing crm.db)
    └── Event Log (existing _logs/)
```

### Technology Stack

| Component | Technology | Rationale |
|-----------|------------|-----------|
| **Frontend** | React 18 + TypeScript | Match existing app stack |
| **Styling** | Tailwind CSS | Consistent with other apps |
| **State Management** | React Context + Hooks | Lightweight, sufficient for scope |
| **Data Fetching** | Fetch API + SWR | Real-time updates, caching |
| **Charts** | Recharts | Match tables-app charting |
| **Icons** | Lucide React | Consistent icon library |
| **Build** | Vite | Fast dev server, HMR |

### File Structure

```
resolve-app/
├── src/
│   ├── components/
│   │   ├── RulesetBuilder/
│   │   │   ├── RulesetForm.tsx
│   │   │   ├── MatchRuleConfig.tsx
│   │   │   ├── ReconciliationConfig.tsx
│   │   │   └── RulePreview.tsx
│   │   │
│   │   ├── ProfileExplorer/
│   │   │   ├── ProfileList.tsx
│   │   │   ├── ProfileDetail.tsx
│   │   │   ├── SourceLinks.tsx
│   │   │   └── ProfileSearch.tsx
│   │   │
│   │   ├── Dashboard/
│   │   │   ├── ResolutionSummary.tsx
│   │   │   ├── MatchRuleMetrics.tsx
│   │   │   ├── DataQualityChart.tsx
│   │   │   └── ExportReport.tsx
│   │   │
│   │   └── ManualReview/
│   │       ├── DuplicateQueue.tsx
│   │       ├── MergeWizard.tsx
│   │       └── SplitProfile.tsx
│   │
│   ├── hooks/
│   │   ├── useRulesets.ts
│   │   ├── useUnifiedProfiles.ts
│   │   ├── useMatchResults.ts
│   │   └── useResolutionMetrics.ts
│   │
│   ├── types/
│   │   ├── ruleset.ts
│   │   ├── matchRule.ts
│   │   ├── reconciliation.ts
│   │   └── unifiedProfile.ts
│   │
│   ├── utils/
│   │   ├── matchAlgorithms.ts
│   │   ├── reconciliationStrategies.ts
│   │   └── confidenceCalculator.ts
│   │
│   └── App.tsx
│
├── package.json
├── vite.config.ts
└── tsconfig.json
```

### Integration Points

#### 1. Existing CLI Commands

```typescript
// Use existing identity-resolution.ts functions via API
import {
  findMatchingParties,
  shouldMergeParties,
  calculateNameSimilarity,
} from '../../../src/lib/identity-resolution'

// Wrap CLI commands in API endpoints
app.post('/api/resolve/find-matches', async (req, res) => {
  const matches = findMatchingParties(vaultPath, req.body.criteria)
  res.json(matches)
})
```

#### 2. Event-Sourced Architecture

```typescript
// All resolution actions create events
interface ResolutionEvent {
  type: 'match_found' | 'merge_executed' | 'split_profile' | 'manual_link'
  entity_type: 'party' | 'individual'
  data: {
    source_party_ids: string[]
    target_party_id: string
    confidence: number
    match_reasons: MatchReason[]
    ruleset_id?: string
  }
}

// POST /api/events for audit trail
```

#### 3. Real-Time Updates

```typescript
// WebSocket connection for live updates
const ws = new WebSocket('ws://localhost:9600')

ws.onmessage = (event) => {
  const data = JSON.parse(event.data)

  if (data.type === 'resolution_complete') {
    // Refresh dashboard metrics
    refreshMetrics()
  }

  if (data.type === 'new_duplicate_found') {
    // Add to review queue
    addToQueue(data.candidate)
  }
}
```

---

## Feature Comparison Matrix

| Feature | Salesforce Data Cloud | FS-CRM resolve-app | Status |
|---------|----------------------|-------------------|--------|
| **Identity Resolution Rulesets** |
| Create/edit rulesets | ✅ Visual UI | ✅ Visual UI + CLI | Planned |
| Multiple rulesets | ✅ Max 2 per DMO | ✅ Unlimited (filesystem) | Planned |
| Preview before activation | ✅ Simulation mode | ✅ Dry-run mode | Planned |
| Versioning | ✅ Built-in | ✅ Git-based | Existing |
| **Match Rules** |
| Exact matching | ✅ Deterministic | ✅ ORCID, Email, ID | ✅ Implemented |
| Normalized matching | ✅ Email, phone | ✅ Email normalization | ✅ Implemented |
| Fuzzy matching | ✅ Name, address | ✅ Levenshtein distance | ✅ Implemented |
| Custom thresholds | ✅ Slider UI | ✅ Config + UI | Planned |
| Multi-condition rules | ✅ AND logic | ✅ AND logic | Planned |
| **Reconciliation Rules** |
| Last Updated | ✅ | ✅ | Planned |
| Most Frequent | ✅ | ✅ | Planned |
| Source Priority | ✅ Drag-and-drop | ✅ Config + UI | Planned |
| Field-level overrides | ✅ | ✅ | Planned |
| **Unified Profiles** |
| Profile viewer | ✅ Rich UI | ✅ Profile explorer | Planned |
| Source links | ✅ Clickable | ✅ Wikilinks | ✅ Implemented |
| External IDs | ✅ Display | ✅ PartyIdentification | ✅ Implemented |
| Manual merge | ✅ Wizard | ✅ CLI + UI wizard | Partial |
| Split profile | ✅ UI | ✅ CLI + UI | Planned |
| **Dashboard & Reporting** |
| Resolution summary | ✅ Metrics dashboard | ✅ Dashboard | Planned |
| Match rule performance | ✅ Charts | ✅ Charts | Planned |
| Data quality metrics | ✅ | ✅ | Planned |
| Export reports | ✅ PDF/CSV | ✅ CSV/JSON | Planned |
| **Processing** |
| Batch processing | ✅ Scheduled | ✅ CLI commands | ✅ Implemented |
| Real-time updates | ✅ Stream processing | ✅ WebSocket | Partial |
| Scale (records) | ✅ Millions | ✅ Thousands (optimized for biotech) | - |
| **Integration** |
| API access | ✅ REST API | ✅ REST API | ✅ Existing |
| Event sourcing | ✅ CDC | ✅ Event log | ✅ Existing |
| Data model flexibility | ⚠️ Fixed DMOs | ✅ Markdown + JSON Schema | ✅ Existing |

---

## Implementation Roadmap

### Phase 1: Foundation (Week 1)

**Goal:** Set up `resolve-app` scaffold and basic routing

- [ ] Create `resolve-app/` directory with Vite + React + TypeScript
- [ ] Configure Tailwind CSS + Lucide icons
- [ ] Set up routing (React Router)
  - `/` - Dashboard (landing page)
  - `/rulesets` - Ruleset list
  - `/rulesets/new` - Create ruleset
  - `/rulesets/:id` - Edit ruleset
  - `/profiles` - Profile explorer
  - `/profiles/:id` - Profile detail
  - `/review` - Manual review queue
- [ ] Add to `package.json` scripts:
  ```json
  {
    "resolve:dev": "cd resolve-app && npm run dev"
  }
  ```
- [ ] Configure port 9115 in `vite.config.ts`

### Phase 2: Ruleset Builder UI (Week 2)

**Goal:** Visual UI for creating/editing match and reconciliation rules

**Components:**

```typescript
// src/components/RulesetBuilder/RulesetForm.tsx
interface Ruleset {
  id: string
  name: string
  description: string
  primary_dmo: 'individual' | 'organization' | 'household'
  data_space: string
  match_rules: MatchRule[]
  reconciliation_rules: ReconciliationRule[]
  status: 'draft' | 'active' | 'inactive'
  created_at: string
  updated_at: string
}

// src/components/RulesetBuilder/MatchRuleConfig.tsx
interface MatchRule {
  id: string
  name: string
  conditions: MatchCondition[]
  logic: 'AND' | 'OR'
  weight: number // 0-100
}

interface MatchCondition {
  field1: string
  field2: string
  match_type: 'exact' | 'normalized' | 'fuzzy'
  threshold?: number // For fuzzy (0-100)
}

// src/components/RulesetBuilder/ReconciliationConfig.tsx
interface ReconciliationRule {
  field: string
  strategy: 'last_updated' | 'most_frequent' | 'source_priority'
  source_priority?: string[] // For source_priority strategy
}
```

**API Endpoints:**

```typescript
// Add to src/api.ts

// GET /api/resolve/rulesets
// POST /api/resolve/rulesets
// GET /api/resolve/rulesets/:id
// PUT /api/resolve/rulesets/:id
// DELETE /api/resolve/rulesets/:id

// POST /api/resolve/rulesets/:id/preview
// POST /api/resolve/rulesets/:id/activate
```

**Tasks:**

- [ ] Create RulesetForm component with validation
- [ ] Build MatchRuleConfig with dynamic conditions
- [ ] Build ReconciliationConfig with drag-and-drop priority
- [ ] Add fuzzy match threshold sliders
- [ ] Implement ruleset preview (dry-run)
- [ ] Add ruleset activation
- [ ] Store rulesets as `vault/resolve/rulesets/*.yaml`

### Phase 3: Profile Explorer (Week 3)

**Goal:** Browse and search unified profiles

**Components:**

```typescript
// src/components/ProfileExplorer/ProfileList.tsx
- Search/filter unified profiles
- Display confidence scores
- Show source count
- Paginated list

// src/components/ProfileExplorer/ProfileDetail.tsx
- Reconciled golden record view
- Source links with original data
- External identifications
- Match reasons
- Actions: merge, split, update

// src/components/ProfileExplorer/SourceLinks.tsx
- Display all source records
- Link to original markdown files
- Show reconciliation strategy used per field
```

**API Endpoints:**

```typescript
// GET /api/resolve/profiles
// GET /api/resolve/profiles/:id
// GET /api/resolve/profiles/:id/sources
// POST /api/resolve/profiles/:id/merge
// POST /api/resolve/profiles/:id/split
```

**Tasks:**

- [ ] Build ProfileList with search/filter
- [ ] Create ProfileDetail view
- [ ] Display source links with wikilink navigation
- [ ] Show external identifications (PartyIdentification entities)
- [ ] Add manual merge wizard
- [ ] Add split profile functionality

### Phase 4: Resolution Dashboard (Week 4)

**Goal:** Metrics and monitoring

**Components:**

```typescript
// src/components/Dashboard/ResolutionSummary.tsx
interface ResolutionMetrics {
  input_records: number
  unified_profiles: number
  duplicates_resolved: number
  high_confidence_matches: number
  medium_confidence_matches: number
  low_confidence_matches: number
  last_run: string
}

// src/components/Dashboard/MatchRuleMetrics.tsx
interface MatchRulePerformance {
  rule_id: string
  rule_name: string
  matches_found: number
  avg_confidence: number
}

// src/components/Dashboard/DataQualityChart.tsx
- Profiles with ORCID
- Profiles with email
- Complete profiles (80%+ fields)
```

**Tasks:**

- [ ] Query database for metrics
- [ ] Build ResolutionSummary with charts (Recharts)
- [ ] Show match rule performance
- [ ] Display data quality indicators
- [ ] Add export to CSV/JSON

### Phase 5: Manual Review Queue (Week 5)

**Goal:** Review and act on low-confidence matches

**Components:**

```typescript
// src/components/ManualReview/DuplicateQueue.tsx
- List of potential duplicates (70-95% confidence)
- Sort by confidence, name, institution
- Filter by match reason
- Actions: merge, split, ignore

// src/components/ManualReview/MergeWizard.tsx
- Side-by-side comparison
- Select winning values per field
- Preview merged result
- Execute merge with confirmation
```

**Tasks:**

- [ ] Query for medium-confidence matches
- [ ] Build duplicate queue UI
- [ ] Create side-by-side merge wizard
- [ ] Allow manual field selection
- [ ] Execute merge via API
- [ ] Track manual decisions for ML training (future)

### Phase 6: CLI Integration & Batch Processing (Week 6)

**Goal:** Integrate existing CLI commands and batch operations

**Tasks:**

- [ ] Wrap `match-parties` CLI in API endpoint
- [ ] Wrap `merge-parties` CLI in API endpoint
- [ ] Add batch processing commands:
  ```bash
  node dist/index.js resolve run-ruleset --ruleset-id RSRC
  node dist/index.js resolve find-all-duplicates --min-confidence 0.85
  node dist/index.js resolve auto-merge --min-confidence 0.95 --dry-run
  ```
- [ ] Add cron job support for scheduled runs
- [ ] Emit WebSocket events for progress updates

### Phase 7: Real-Time Features & Polish (Week 7)

**Goal:** WebSocket integration and UX enhancements

**Tasks:**

- [ ] Connect to WebSocket (`ws://localhost:9600`)
- [ ] Subscribe to resolution events
- [ ] Real-time metric updates
- [ ] Toast notifications for new duplicates
- [ ] Loading states and skeleton screens
- [ ] Error handling and retry logic
- [ ] Mobile responsive design
- [ ] Dark mode support (avoid Dark Reader conflicts!)

---

## Technical Specifications

### Data Model for Rulesets

**Storage:** `vault/resolve/rulesets/{ruleset-id}.yaml`

```yaml
# Example: vault/resolve/rulesets/biotech-researcher.yaml
id: biotech-researcher
name: Biotech Researcher Deduplication
description: Unify researcher profiles from ORCID, Google Scholar, LinkedIn, CRM
primary_dmo: individual
data_space: default
status: active
created_at: '2025-10-30T10:00:00Z'
updated_at: '2025-10-30T14:00:00Z'

match_rules:
  - id: rule-001
    name: Exact ORCID ID Match
    conditions:
      - field1: orcid_id
        field2: orcid_id
        match_type: exact
    logic: AND
    weight: 100

  - id: rule-002
    name: Normalized Email Match
    conditions:
      - field1: email
        field2: email
        match_type: normalized
    logic: AND
    weight: 95

  - id: rule-003
    name: Fuzzy Name + Institution Match
    conditions:
      - field1: name
        field2: name
        match_type: fuzzy
        threshold: 85
      - field1: institution
        field2: institution
        match_type: fuzzy
        threshold: 75
    logic: AND
    weight: 75

reconciliation_rules:
  default_strategy: last_updated

  field_overrides:
    - field: email
      strategy: source_priority
      source_priority:
        - marketing_cloud
        - crm
        - linkedin_import
        - web_signup

    - field: phone
      strategy: last_updated

    - field: institution
      strategy: most_frequent

    - field: orcid_id
      strategy: source_priority
      source_priority:
        - orcid_api
        - researcher_profile
```

### API Endpoints Reference

```typescript
// Rulesets
GET    /api/resolve/rulesets                 // List all rulesets
POST   /api/resolve/rulesets                 // Create new ruleset
GET    /api/resolve/rulesets/:id             // Get ruleset by ID
PUT    /api/resolve/rulesets/:id             // Update ruleset
DELETE /api/resolve/rulesets/:id             // Delete ruleset
POST   /api/resolve/rulesets/:id/preview     // Preview matches (dry-run)
POST   /api/resolve/rulesets/:id/activate    // Activate ruleset
POST   /api/resolve/rulesets/:id/deactivate  // Deactivate ruleset

// Unified Profiles
GET    /api/resolve/profiles                 // List unified profiles (paginated)
GET    /api/resolve/profiles/:id             // Get unified profile by ID
GET    /api/resolve/profiles/:id/sources     // Get source links
POST   /api/resolve/profiles/:id/merge       // Manual merge
POST   /api/resolve/profiles/:id/split       // Split profile

// Match Results
POST   /api/resolve/find-matches             // Find potential duplicates
POST   /api/resolve/should-merge             // Check if two parties should merge

// Dashboard
GET    /api/resolve/metrics                  // Get resolution metrics
GET    /api/resolve/match-rule-performance   // Get match rule stats
GET    /api/resolve/data-quality             // Get data quality metrics

// Manual Review
GET    /api/resolve/review-queue             // Get duplicate candidates for review
POST   /api/resolve/review-queue/:id/action  // Take action (merge/ignore)

// Batch Operations
POST   /api/resolve/batch/find-duplicates    // Find all duplicates
POST   /api/resolve/batch/auto-merge         // Auto-merge high-confidence
```

### WebSocket Events

```typescript
// Client → Server
{
  type: 'subscribe',
  channel: 'resolution_updates'
}

// Server → Client
{
  type: 'resolution_complete',
  data: {
    ruleset_id: 'biotech-researcher',
    profiles_created: 2847,
    duplicates_resolved: 1676,
    high_confidence: 1420,
    medium_confidence: 201,
    low_confidence: 55
  }
}

{
  type: 'new_duplicate_found',
  data: {
    candidate_1_id: 'pty_01xxx',
    candidate_2_id: 'pty_02yyy',
    confidence: 0.87,
    match_reasons: ['fuzzy_name', 'institution_match']
  }
}

{
  type: 'merge_executed',
  data: {
    source_party_id: 'pty_01xxx',
    target_party_id: 'pty_02yyy',
    unified_profile_id: 'uni_03zzz'
  }
}
```

---

## References

### Salesforce Documentation

1. [Identity Resolution Rulesets - Trailhead](https://trailhead.salesforce.com/content/learn/modules/data-and-identity-in-salesforce-cdp/configure-identity-resolution-rules)
2. [Get to Know Unified Profiles - Trailhead](https://trailhead.salesforce.com/content/learn/modules/data-and-identity-in-salesforce-cdp/get-to-know-unified-profiles)
3. [Match Rules Overview - Salesforce Help](https://help.salesforce.com/s/articleView?id=sf.c360_a_identity_resolution_ruleset.htm)
4. [Reconciliation Rules - Salesforce Help](https://help.salesforce.com/s/articleView?id=sf.c360_a_resolution_summary.htm)
5. [Data Cloud Unification - Complete Guide](https://www.saasguru.co/data-cloud-unification/)

### Related FS-CRM Documentation

1. [Identity Resolution System](/Users/sness/data/dev/doibio/docs/identity-resolution-system.md) - Current CLI implementation
2. [Salesforce Party Model Summary](/Users/sness/data/dev/doibio/docs/salesforce_party_leads_opportunities_summary.md)
3. [Party Model Architecture](vault/_schemas/) - JSON schemas

### External Resources

1. [Levenshtein Distance Algorithm](https://en.wikipedia.org/wiki/Levenshtein_distance)
2. [ORCID API Documentation](https://info.orcid.org/documentation/api-tutorials/)
3. [React + TypeScript Best Practices](https://react-typescript-cheatsheet.netlify.app/)

---

## Next Steps

1. **Review this document** with the team and gather feedback
2. **Prioritize features** for MVP (Phase 1-4 recommended)
3. **Set up development environment** for resolve-app
4. **Begin Phase 1** implementation
5. **Iterate based on user feedback** from CLI usage

---

**Document Status:** Draft for Review
**Last Updated:** 2025-10-30
**Author:** Claude (Anthropic)
**Approved By:** [Pending]
