# PLAN: Identity Resolution App (identity-app)

**Date:** October 29, 2025
**Status:** Planning / Design
**Priority:** High
**Estimated Timeline:** 8-10 weeks (2-3 developers)

---

## Executive Summary

The **identity-app** is FS-CRM's Customer Data Platform (CDP) core feature, responsible for:
- **Identity Resolution** — Finding duplicate records across data sources
- **Profile Unification** — Linking related records into unified profiles
- **Conflict Resolution** — Deciding which data to display when sources conflict
- **Manual Operations** — UI for manual merge/unmerge/review
- **Audit Trail** — Complete history of identity operations

This document provides a detailed implementation plan based on **Salesforce Data Cloud's identity resolution architecture** to ensure FS-CRM users get a familiar, best-in-class experience.

---

## Table of Contents

1. [Salesforce Data Cloud Architecture](#salesforce-data-cloud-architecture)
2. [FS-CRM Identity App Design](#fscrm-identity-app-design)
3. [Core Components](#core-components)
4. [Match Rules Engine](#match-rules-engine)
5. [Reconciliation Rules Engine](#reconciliation-rules-engine)
6. [Unified Profile Structure](#unified-profile-structure)
7. [Manual Merge UI](#manual-merge-ui)
8. [Audit Trail & History](#audit-trail--history)
9. [Implementation Phases](#implementation-phases)
10. [Database Schema](#database-schema)
11. [API Endpoints](#api-endpoints)
12. [Testing Strategy](#testing-strategy)
13. [Performance Considerations](#performance-considerations)

---

## Salesforce Data Cloud Architecture

### How Salesforce Does Identity Resolution

Based on Salesforce Data Cloud documentation and Trailhead modules, here's how Salesforce approaches identity resolution:

#### 1. Key Concepts

**Individual DMO (Data Model Object)**
- Core object representing a person
- Contains contact points (email, phone, address)
- Can have multiple source records

**Unified Profile**
- Virtual view that links multiple Individual records
- Uses "keyring" model (not golden record merge)
- Preserves all source data, no data loss
- Dynamically selects which values to display

**Identity Resolution Ruleset**
- Up to 2 rulesets per org
- Contains match rules + reconciliation rules
- Published daily (24-hour initial creation)

#### 2. Match Rules

Salesforce provides three match types:

| Match Type | Description | Use Case | Example |
|------------|-------------|----------|---------|
| **Exact** | Byte-for-byte identical | IDs, clean data | Email: "jane@example.com" = "jane@example.com" |
| **Normalized** | Format-agnostic | Email, phone, address | Phone: "+1 (555) 123-4567" = "5551234567" |
| **Fuzzy** | Similarity-based (AI/LLM) | First names, typos | Name: "William" ≈ "Bill", "Jon" ≈ "John" |

**Common Match Rule Combinations:**
1. **Fuzzy Name + Normalized Email**
   - First name (fuzzy), Last name (fuzzy), Email (normalized)
   - High precision for most use cases

2. **Fuzzy Name + Normalized Phone**
   - First name (fuzzy), Last name (fuzzy), Phone (normalized)
   - Good for mobile-first customers

3. **Fuzzy Name + Normalized Address**
   - First name (fuzzy), Last name (fuzzy), Address (normalized), State, Country
   - Physical mail matching

4. **Email Only**
   - Email (normalized)
   - Fast, deterministic

**Fuzzy Matching Precision Levels:**
- **High**: Stringent, near-exact (William = Bill, but not William = Liam)
- **Medium**: Moderate flexibility (Jon = John, Chris = Christopher)
- **Low**: Loose matching (Kate = Katherine, Alex = Alexander)

**Salesforce's Fuzzy Algorithm:**
- Uses **fine-tuned LLM** (not Jaro-Winkler)
- Multilayer perceptron (MLP) trained on labeled name pairs
- Domain-specific rules (nicknames, abbreviations)
- Lucene-based indexing for scale

#### 3. Reconciliation Rules

When multiple sources have conflicting data, reconciliation rules decide which value to use.

**Three Reconciliation Strategies:**

| Strategy | Description | Use Case |
|----------|-------------|----------|
| **Most Recent** | Use most recently updated value | Preference for fresh data |
| **Source Priority** | Prioritize specific sources | Trust certain systems more (e.g., CRM > web form) |
| **Most Frequent** | Use most common value | Wisdom of the crowd |

**Reconciliation Scope:**
- **Object-level**: Default rule for all fields on an object
- **Field-level**: Override for specific fields (e.g., loyalty_balance uses Source Priority)

**Restrictions:**
- Only applies to text, number, alphanumeric fields
- Cannot be used on phone or email (always uses source priority)

#### 4. Unified Profile (Keyring Model)

Salesforce uses a **keyring model** instead of a golden record:

**Golden Record (Traditional):**
```
Source 1: Jane Doe, jane@old.com, 555-1234
Source 2: Jane D., jane@new.com, 555-5678
     ↓ MERGE ↓
Golden: Jane Doe, jane@new.com, 555-5678  ❌ Lost jane@old.com
```

**Keyring Model (Salesforce Data Cloud):**
```
Source 1: Jane Doe, jane@old.com, 555-1234  (preserved)
Source 2: Jane D., jane@new.com, 555-5678   (preserved)
     ↓ LINK ↓
Unified Profile:
  - Primary display: Jane Doe, jane@new.com, 555-5678
  - All contact points: [jane@old.com, jane@new.com]
  - All phones: [555-1234, 555-5678]
  - All source records: [Source 1, Source 2]
```

**Benefits:**
- ✅ No data loss (all sources preserved)
- ✅ Reversible (can unlink anytime)
- ✅ Transparent (see which source contributed what)
- ✅ Flexible (change reconciliation rules without reprocessing)

#### 5. Identity Resolution Process Flow

```
1. Data Ingestion
   ↓
2. Map to Individual DMO
   ↓
3. Apply Match Rules (daily batch)
   ├─ Exact match on email?
   ├─ Fuzzy match on name + normalized phone?
   └─ Any rule TRUE → Link profiles
   ↓
4. Create/Update Unified Profile
   ↓
5. Apply Reconciliation Rules
   ├─ Select first_name (Most Recent)
   ├─ Select email (Source Priority: CRM > web)
   └─ Select loyalty_balance (Source Priority: loyalty system)
   ↓
6. Unified Profile available for queries
```

**Timing:**
- Initial resolution: 24 hours after first publish
- Ongoing updates: Daily batch (or real-time with streaming)

#### 6. Audit & History

**IndividualIdentityLink__dlm Object:**
- Tracks source record → unified profile relationships
- Fields:
  - `SourceRecordId` (Individual ID from source)
  - `UnifiedIndividualId` (Parent unified profile ID)
  - `CreatedDate`, `LastModifiedDate`
  - `LinkReason` (which match rule triggered)

**Limitations:**
- No native merge/unmerge history in UI
- No "who merged" tracking
- Must parse audit logs or build custom tracking

**FS-CRM Opportunity:**
- Event log gives us complete audit trail for free!
- Track every link/unlink with user, timestamp, reason

---

## FS-CRM Identity App Design

### Design Goals

1. **Salesforce-compatible** — Match Salesforce Data Cloud UX so users feel at home
2. **Event-sourced** — Leverage our event log for audit trail
3. **Keyring model** — No data loss, preserve all sources
4. **Metadata-driven** — Match rules defined in YAML (like entities)
5. **Real-time** — Match on ingestion (optional batch mode)
6. **Transparent** — Show users exactly how profiles were linked

### Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                  Identity App (Frontend)                │
│                                                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │ Match Rules │  │ Unified     │  │ Manual      │    │
│  │ Config UI   │  │ Profile     │  │ Merge UI    │    │
│  └─────────────┘  │ Viewer      │  └─────────────┘    │
│                   └─────────────┘                       │
└────────────────────────┬────────────────────────────────┘
                         │ REST API
┌────────────────────────┴────────────────────────────────┐
│              Identity Resolution Engine                  │
│                                                          │
│  ┌─────────────────┐  ┌─────────────────┐              │
│  │ Match Rules     │  │ Reconciliation  │              │
│  │ Engine          │  │ Rules Engine    │              │
│  │                 │  │                 │              │
│  │ • Exact         │  │ • Most Recent   │              │
│  │ • Normalized    │  │ • Source        │              │
│  │ • Fuzzy         │  │   Priority      │              │
│  │                 │  │ • Most Frequent │              │
│  └─────────────────┘  └─────────────────┘              │
│           ↓                     ↓                        │
│  ┌──────────────────────────────────────────┐          │
│  │       Unified Profile Builder            │          │
│  │  (Keyring model, no data loss)           │          │
│  └──────────────────────────────────────────┘          │
└────────────────────────┬────────────────────────────────┘
                         │
┌────────────────────────┴────────────────────────────────┐
│                  Event Log (SSOT)                        │
│                                                          │
│  • identity_link_created                                │
│  • identity_link_removed                                │
│  • unified_profile_created                              │
│  • unified_profile_updated                              │
│  • manual_merge_performed                               │
└────────────────────────┬────────────────────────────────┘
                         ↓
┌────────────────────────┴────────────────────────────────┐
│               Database (Projections)                     │
│                                                          │
│  unified_profiles        individual_links               │
│  match_rules             reconciliation_rules           │
│  identity_audit_log                                     │
└─────────────────────────────────────────────────────────┘
```

---

## Core Components

### 1. Match Rules Engine

**File:** `src/lib/identity/match-rules-engine.ts`

```typescript
export interface MatchRule {
  id: string
  name: string
  description: string
  enabled: boolean
  priority: number  // Higher = evaluated first
  conditions: MatchCondition[]
}

export interface MatchCondition {
  field: string  // 'first_name', 'email', 'phone', etc.
  matchType: 'exact' | 'normalized' | 'fuzzy'
  fuzzyPrecision?: 'high' | 'medium' | 'low'  // Only for fuzzy
  required: boolean  // All required conditions must match
}

export class MatchRulesEngine {
  private rules: MatchRule[] = []

  /**
   * Load match rules from metadata
   */
  loadRules(rulesConfig: MatchRule[]): void {
    this.rules = rulesConfig.sort((a, b) => b.priority - a.priority)
  }

  /**
   * Find all individuals that match the given individual
   */
  async findMatches(individual: Individual): Promise<MatchResult[]> {
    const matches: MatchResult[] = []

    for (const rule of this.rules) {
      if (!rule.enabled) continue

      const ruleMatches = await this.evaluateRule(individual, rule)
      matches.push(...ruleMatches)
    }

    // Deduplicate (same individual matched by multiple rules)
    return this.deduplicateMatches(matches)
  }

  /**
   * Evaluate a single match rule against an individual
   */
  private async evaluateRule(
    individual: Individual,
    rule: MatchRule
  ): Promise<MatchResult[]> {
    const query = this.buildMatchQuery(individual, rule)
    const candidates = await this.executeMatcher(query)

    return candidates
      .filter(c => c.id !== individual.id)  // Don't match self
      .map(candidate => ({
        candidateId: candidate.id,
        matchRuleId: rule.id,
        matchRuleName: rule.name,
        score: this.calculateMatchScore(individual, candidate, rule),
        matchedFields: this.getMatchedFields(individual, candidate, rule)
      }))
  }

  /**
   * Build match query based on rule conditions
   */
  private buildMatchQuery(individual: Individual, rule: MatchRule): MatchQuery {
    const query: MatchQuery = {
      conditions: []
    }

    for (const condition of rule.conditions) {
      const value = individual[condition.field]
      if (!value && condition.required) {
        return { conditions: [] }  // Missing required field, no match
      }

      query.conditions.push({
        field: condition.field,
        value: this.normalizeValue(value, condition.matchType),
        matchType: condition.matchType,
        fuzzyPrecision: condition.fuzzyPrecision
      })
    }

    return query
  }

  /**
   * Normalize value based on match type
   */
  private normalizeValue(value: any, matchType: MatchCondition['matchType']): any {
    if (!value) return null

    switch (matchType) {
      case 'exact':
        return value

      case 'normalized':
        // Remove formatting, lowercase
        return this.normalize(value)

      case 'fuzzy':
        // Prepare for fuzzy matching (lowercase, trim)
        return value.toString().toLowerCase().trim()

      default:
        return value
    }
  }

  /**
   * Normalize email, phone, address
   */
  private normalize(value: string): string {
    // Email: lowercase, trim
    if (value.includes('@')) {
      return value.toLowerCase().trim()
    }

    // Phone: strip all non-digits
    if (/\d/.test(value)) {
      return value.replace(/\D/g, '')
    }

    // Address: lowercase, remove punctuation
    return value.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim()
  }

  /**
   * Execute matcher query using appropriate algorithm
   */
  private async executeMatcher(query: MatchQuery): Promise<Individual[]> {
    // Build SQL query with appropriate matching logic
    const whereConditions: string[] = []
    const params: any[] = []

    for (const condition of query.conditions) {
      switch (condition.matchType) {
        case 'exact':
          whereConditions.push(`${condition.field} = ?`)
          params.push(condition.value)
          break

        case 'normalized':
          // Use computed normalized column or normalize in query
          whereConditions.push(`LOWER(${condition.field}) = ?`)
          params.push(condition.value)
          break

        case 'fuzzy':
          // Use fuzzy matching function (Levenshtein, Jaro-Winkler)
          whereConditions.push(`fuzzy_match(${condition.field}, ?, ?) = 1`)
          params.push(condition.value, condition.fuzzyPrecision)
          break
      }
    }

    const sql = `
      SELECT * FROM contacts
      WHERE ${whereConditions.join(' AND ')}
      LIMIT 100
    `

    return db.query(sql, params)
  }

  /**
   * Calculate match score (0-100)
   */
  private calculateMatchScore(
    individual: Individual,
    candidate: Individual,
    rule: MatchRule
  ): number {
    let totalScore = 0
    let totalWeight = 0

    for (const condition of rule.conditions) {
      const weight = condition.required ? 2 : 1
      const fieldScore = this.calculateFieldScore(
        individual[condition.field],
        candidate[condition.field],
        condition.matchType,
        condition.fuzzyPrecision
      )

      totalScore += fieldScore * weight
      totalWeight += weight
    }

    return Math.round((totalScore / totalWeight) * 100)
  }

  /**
   * Calculate field-level match score
   */
  private calculateFieldScore(
    value1: any,
    value2: any,
    matchType: MatchCondition['matchType'],
    fuzzyPrecision?: 'high' | 'medium' | 'low'
  ): number {
    if (!value1 || !value2) return 0

    switch (matchType) {
      case 'exact':
        return value1 === value2 ? 1 : 0

      case 'normalized':
        return this.normalize(value1) === this.normalize(value2) ? 1 : 0

      case 'fuzzy':
        return this.fuzzyScore(value1, value2, fuzzyPrecision)

      default:
        return 0
    }
  }

  /**
   * Fuzzy string similarity score (0-1)
   */
  private fuzzyScore(
    str1: string,
    str2: string,
    precision: 'high' | 'medium' | 'low' = 'high'
  ): number {
    // Use Jaro-Winkler similarity
    const similarity = jaroWinkler(str1, str2)

    // Adjust threshold based on precision
    const thresholds = {
      high: 0.9,    // 90%+ similarity required
      medium: 0.8,  // 80%+ similarity required
      low: 0.7      // 70%+ similarity required
    }

    return similarity >= thresholds[precision] ? similarity : 0
  }

  /**
   * Get which fields matched
   */
  private getMatchedFields(
    individual: Individual,
    candidate: Individual,
    rule: MatchRule
  ): string[] {
    return rule.conditions
      .filter(c => {
        const score = this.calculateFieldScore(
          individual[c.field],
          candidate[c.field],
          c.matchType,
          c.fuzzyPrecision
        )
        return score > 0
      })
      .map(c => c.field)
  }
}
```

**Fuzzy Matching Library:**
```typescript
// Use natural.js Jaro-Winkler implementation
import { JaroWinklerDistance } from 'natural'

export function jaroWinkler(str1: string, str2: string): number {
  if (!str1 || !str2) return 0
  return JaroWinklerDistance(str1, str2)
}
```

---

### 2. Reconciliation Rules Engine

**File:** `src/lib/identity/reconciliation-engine.ts`

```typescript
export interface ReconciliationRule {
  id: string
  field: string
  strategy: 'most_recent' | 'source_priority' | 'most_frequent'
  sourcePriority?: string[]  // For source_priority strategy
}

export class ReconciliationEngine {
  private rules: Map<string, ReconciliationRule> = new Map()

  /**
   * Load reconciliation rules
   */
  loadRules(rules: ReconciliationRule[]): void {
    for (const rule of rules) {
      this.rules.set(rule.field, rule)
    }
  }

  /**
   * Reconcile a field across multiple source records
   */
  reconcileField(
    field: string,
    sourceRecords: SourceRecord[]
  ): any {
    const rule = this.rules.get(field)
    if (!rule) {
      // Default: Most Recent
      return this.mostRecent(field, sourceRecords)
    }

    switch (rule.strategy) {
      case 'most_recent':
        return this.mostRecent(field, sourceRecords)

      case 'source_priority':
        return this.sourcePriority(field, sourceRecords, rule.sourcePriority!)

      case 'most_frequent':
        return this.mostFrequent(field, sourceRecords)

      default:
        return this.mostRecent(field, sourceRecords)
    }
  }

  /**
   * Strategy: Most Recent
   * Select value from most recently updated record
   */
  private mostRecent(field: string, sourceRecords: SourceRecord[]): any {
    const sorted = sourceRecords
      .filter(r => r.data[field] !== null && r.data[field] !== undefined)
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())

    return sorted[0]?.data[field] || null
  }

  /**
   * Strategy: Source Priority
   * Prioritize specific sources (e.g., CRM > web form)
   */
  private sourcePriority(
    field: string,
    sourceRecords: SourceRecord[],
    priority: string[]
  ): any {
    for (const source of priority) {
      const record = sourceRecords.find(r => r.source === source)
      const value = record?.data[field]
      if (value !== null && value !== undefined) {
        return value
      }
    }

    // Fallback: Most Recent
    return this.mostRecent(field, sourceRecords)
  }

  /**
   * Strategy: Most Frequent
   * Select most common value across sources
   */
  private mostFrequent(field: string, sourceRecords: SourceRecord[]): any {
    const valueCounts = new Map<any, number>()

    for (const record of sourceRecords) {
      const value = record.data[field]
      if (value !== null && value !== undefined) {
        valueCounts.set(value, (valueCounts.get(value) || 0) + 1)
      }
    }

    if (valueCounts.size === 0) return null

    // Find most frequent value
    let maxCount = 0
    let mostFrequentValue = null

    for (const [value, count] of valueCounts.entries()) {
      if (count > maxCount) {
        maxCount = count
        mostFrequentValue = value
      }
    }

    return mostFrequentValue
  }

  /**
   * Reconcile entire unified profile
   */
  reconcileProfile(sourceRecords: SourceRecord[]): UnifiedProfile {
    const fields = this.getAllFields(sourceRecords)
    const reconciledData: Record<string, any> = {}

    for (const field of fields) {
      reconciledData[field] = this.reconcileField(field, sourceRecords)
    }

    return {
      id: this.generateUnifiedId(),
      data: reconciledData,
      sourceRecords: sourceRecords.map(r => ({
        id: r.id,
        source: r.source,
        created_at: r.created_at,
        updated_at: r.updated_at
      })),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  }

  /**
   * Get all unique fields across source records
   */
  private getAllFields(sourceRecords: SourceRecord[]): string[] {
    const fields = new Set<string>()
    for (const record of sourceRecords) {
      Object.keys(record.data).forEach(field => fields.add(field))
    }
    return Array.from(fields)
  }

  private generateUnifiedId(): string {
    return 'unf_' + ulid().toLowerCase()
  }
}
```

---

### 3. Unified Profile Builder

**File:** `src/lib/identity/unified-profile-builder.ts`

```typescript
export interface UnifiedProfile {
  id: string  // unf_01abc123
  entity_type: 'Contact' | 'Lead' | 'Account'

  // Reconciled data (displayed to user)
  data: Record<string, any>

  // All contact points (aggregate)
  contact_points: {
    emails: ContactPoint[]
    phones: ContactPoint[]
    addresses: ContactPoint[]
  }

  // Source records (keyring)
  source_records: SourceRecordReference[]

  // Match confidence
  confidence_score: number  // 0-100

  // Metadata
  created_at: string
  updated_at: string
  last_matched_at: string
}

export interface ContactPoint {
  value: string
  type: 'email' | 'phone' | 'address'
  source_record_id: string
  source: string
  is_primary: boolean
  verified: boolean
  created_at: string
}

export interface SourceRecordReference {
  id: string  // con_01abc123
  source: string  // 'crm', 'web_form', 'import'
  entity_type: string
  created_at: string
  updated_at: string
}

export class UnifiedProfileBuilder {
  constructor(
    private matchEngine: MatchRulesEngine,
    private reconEngine: ReconciliationEngine
  ) {}

  /**
   * Create or update unified profile for an individual
   */
  async resolveIdentity(individual: Individual): Promise<UnifiedProfile> {
    // 1. Find matches
    const matches = await this.matchEngine.findMatches(individual)

    if (matches.length === 0) {
      // No matches, create new unified profile
      return this.createNewProfile(individual)
    }

    // 2. Get existing unified profile (if any)
    const existingProfile = await this.getExistingUnifiedProfile(individual.id)

    if (existingProfile) {
      // Already has unified profile, recompute with new data
      return this.updateProfile(existingProfile, individual)
    }

    // 3. Link to best match's unified profile
    const bestMatch = matches[0]  // Highest score
    const targetProfile = await this.getUnifiedProfileBySourceId(bestMatch.candidateId)

    if (targetProfile) {
      return this.addToProfile(targetProfile, individual, bestMatch)
    }

    // 4. Create new profile with matched individuals
    return this.createProfileWithMatches(individual, matches)
  }

  /**
   * Create new unified profile (no matches)
   */
  private async createNewProfile(individual: Individual): Promise<UnifiedProfile> {
    const profile: UnifiedProfile = {
      id: 'unf_' + ulid().toLowerCase(),
      entity_type: individual.type,
      data: individual,
      contact_points: this.extractContactPoints(individual),
      source_records: [{
        id: individual.id,
        source: individual.source || 'unknown',
        entity_type: individual.type,
        created_at: individual.created_at,
        updated_at: individual.updated_at
      }],
      confidence_score: 100,  // Single source, perfect confidence
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      last_matched_at: new Date().toISOString()
    }

    // Create event
    await this.createEvent({
      type: 'unified_profile_created',
      entity_type: 'UnifiedProfile',
      entity_id: profile.id,
      data: profile
    })

    // Link individual to profile
    await this.createLink(individual.id, profile.id, 'new_profile')

    return profile
  }

  /**
   * Add individual to existing unified profile
   */
  private async addToProfile(
    profile: UnifiedProfile,
    individual: Individual,
    match: MatchResult
  ): Promise<UnifiedProfile> {
    // Add source record
    profile.source_records.push({
      id: individual.id,
      source: individual.source || 'unknown',
      entity_type: individual.type,
      created_at: individual.created_at,
      updated_at: individual.updated_at
    })

    // Aggregate contact points
    const newContactPoints = this.extractContactPoints(individual)
    profile.contact_points.emails.push(...newContactPoints.emails)
    profile.contact_points.phones.push(...newContactPoints.phones)
    profile.contact_points.addresses.push(...newContactPoints.addresses)

    // Re-reconcile data
    const allSourceRecords = await this.getSourceRecords(profile.source_records)
    profile.data = this.reconEngine.reconcileProfile(allSourceRecords).data

    // Update confidence
    profile.confidence_score = this.calculateConfidence(profile)
    profile.updated_at = new Date().toISOString()
    profile.last_matched_at = new Date().toISOString()

    // Create event
    await this.createEvent({
      type: 'unified_profile_updated',
      entity_type: 'UnifiedProfile',
      entity_id: profile.id,
      data: {
        added_source: individual.id,
        match_rule: match.matchRuleName,
        match_score: match.score
      }
    })

    // Create link
    await this.createLink(individual.id, profile.id, match.matchRuleName, match.score)

    return profile
  }

  /**
   * Extract contact points from individual
   */
  private extractContactPoints(individual: Individual): UnifiedProfile['contact_points'] {
    const contactPoints: UnifiedProfile['contact_points'] = {
      emails: [],
      phones: [],
      addresses: []
    }

    if (individual.email) {
      contactPoints.emails.push({
        value: individual.email,
        type: 'email',
        source_record_id: individual.id,
        source: individual.source || 'unknown',
        is_primary: true,
        verified: false,
        created_at: individual.created_at
      })
    }

    if (individual.phone) {
      contactPoints.phones.push({
        value: individual.phone,
        type: 'phone',
        source_record_id: individual.id,
        source: individual.source || 'unknown',
        is_primary: true,
        verified: false,
        created_at: individual.created_at
      })
    }

    // Extract address from fields
    const addressFields = ['address', 'street', 'city', 'state', 'postal_code', 'country']
    const hasAddress = addressFields.some(field => individual[field])

    if (hasAddress) {
      contactPoints.addresses.push({
        value: this.formatAddress(individual),
        type: 'address',
        source_record_id: individual.id,
        source: individual.source || 'unknown',
        is_primary: true,
        verified: false,
        created_at: individual.created_at
      })
    }

    return contactPoints
  }

  /**
   * Calculate unified profile confidence score
   */
  private calculateConfidence(profile: UnifiedProfile): number {
    const numSources = profile.source_records.length
    const numContactPoints =
      profile.contact_points.emails.length +
      profile.contact_points.phones.length +
      profile.contact_points.addresses.length

    // More sources = higher confidence (up to a point)
    const sourceScore = Math.min(numSources * 20, 60)

    // More contact points = higher confidence
    const contactScore = Math.min(numContactPoints * 10, 40)

    return Math.min(sourceScore + contactScore, 100)
  }

  /**
   * Create identity link event
   */
  private async createLink(
    sourceId: string,
    unifiedId: string,
    matchRule: string,
    score?: number
  ): Promise<void> {
    await this.createEvent({
      type: 'identity_link_created',
      entity_type: 'IdentityLink',
      entity_id: `link_${ulid().toLowerCase()}`,
      data: {
        source_record_id: sourceId,
        unified_profile_id: unifiedId,
        match_rule: matchRule,
        match_score: score,
        created_at: new Date().toISOString()
      }
    })
  }

  private async createEvent(event: any): Promise<void> {
    // Use existing EventLog class
    const eventLog = new EventLog(vaultPath)
    eventLog.createEvent(event)
  }
}
```

---

## Database Schema

### Tables for Identity Resolution

```sql
-- Unified Profiles (keyring, not golden record)
CREATE TABLE IF NOT EXISTS unified_profiles (
  id TEXT PRIMARY KEY,  -- unf_01abc123
  entity_type TEXT NOT NULL,  -- Contact, Lead, Account

  -- Reconciled data (JSON)
  data TEXT NOT NULL,  -- JSON blob with reconciled fields

  -- Aggregated contact points (JSON)
  emails TEXT,  -- JSON array of email objects
  phones TEXT,  -- JSON array of phone objects
  addresses TEXT,  -- JSON array of address objects

  -- Metadata
  confidence_score INTEGER DEFAULT 0,
  num_source_records INTEGER DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  last_matched_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_unified_profiles_entity_type
  ON unified_profiles(entity_type);
CREATE INDEX IF NOT EXISTS idx_unified_profiles_confidence
  ON unified_profiles(confidence_score);


-- Identity Links (many-to-one: source record → unified profile)
CREATE TABLE IF NOT EXISTS identity_links (
  id TEXT PRIMARY KEY,  -- link_01abc123
  source_record_id TEXT NOT NULL,  -- con_01xyz789 (Contact ID)
  unified_profile_id TEXT NOT NULL,  -- unf_01abc123

  -- Match metadata
  match_rule_id TEXT,
  match_rule_name TEXT,
  match_score INTEGER,  -- 0-100

  -- Audit
  linked_by TEXT,  -- user_01abc (if manual)
  link_reason TEXT,  -- 'auto', 'manual', 'rule:fuzzy_name_email'

  -- Timestamps
  created_at TEXT NOT NULL,
  removed_at TEXT,  -- NULL if active, timestamp if unlinked

  FOREIGN KEY (unified_profile_id) REFERENCES unified_profiles(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_identity_links_source
  ON identity_links(source_record_id);
CREATE INDEX IF NOT EXISTS idx_identity_links_unified
  ON identity_links(unified_profile_id);
CREATE INDEX IF NOT EXISTS idx_identity_links_active
  ON identity_links(removed_at) WHERE removed_at IS NULL;


-- Match Rules (metadata-driven configuration)
CREATE TABLE IF NOT EXISTS match_rules (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  entity_type TEXT NOT NULL,  -- Contact, Lead, Account

  -- Configuration (JSON)
  conditions TEXT NOT NULL,  -- JSON array of MatchCondition

  -- Settings
  enabled INTEGER DEFAULT 1,
  priority INTEGER DEFAULT 0,  -- Higher = evaluated first

  -- Audit
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  created_by TEXT
);

CREATE INDEX IF NOT EXISTS idx_match_rules_entity_type
  ON match_rules(entity_type);
CREATE INDEX IF NOT EXISTS idx_match_rules_enabled
  ON match_rules(enabled);


-- Reconciliation Rules (field-level data selection)
CREATE TABLE IF NOT EXISTS reconciliation_rules (
  id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  field TEXT NOT NULL,  -- 'first_name', 'email', etc.

  -- Strategy
  strategy TEXT NOT NULL,  -- 'most_recent', 'source_priority', 'most_frequent'
  source_priority TEXT,  -- JSON array for source_priority strategy

  -- Audit
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  created_by TEXT,

  UNIQUE(entity_type, field)
);

CREATE INDEX IF NOT EXISTS idx_reconciliation_rules_entity_type
  ON reconciliation_rules(entity_type);


-- Identity Audit Log (complete history)
CREATE TABLE IF NOT EXISTS identity_audit_log (
  id TEXT PRIMARY KEY,
  timestamp TEXT NOT NULL,

  -- Operation
  operation TEXT NOT NULL,  -- 'link', 'unlink', 'merge', 'unmerge'

  -- Entities involved
  source_record_id TEXT,
  unified_profile_id TEXT,

  -- Details
  match_rule TEXT,
  match_score INTEGER,
  user_id TEXT,
  reason TEXT,

  -- Event reference
  event_id TEXT,  -- Reference to event log

  -- Metadata (JSON)
  metadata TEXT
);

CREATE INDEX IF NOT EXISTS idx_identity_audit_log_timestamp
  ON identity_audit_log(timestamp);
CREATE INDEX IF NOT EXISTS idx_identity_audit_log_source
  ON identity_audit_log(source_record_id);
CREATE INDEX IF NOT EXISTS idx_identity_audit_log_unified
  ON identity_audit_log(unified_profile_id);
```

---

## API Endpoints

### Identity Resolution API

```typescript
// GET /api/identity/profiles
// List unified profiles
interface ListUnifiedProfilesRequest {
  entity_type?: 'Contact' | 'Lead' | 'Account'
  min_confidence?: number
  limit?: number
  offset?: number
}

// GET /api/identity/profiles/:id
// Get unified profile by ID
interface GetUnifiedProfileResponse {
  profile: UnifiedProfile
  source_records: Individual[]  // Full source records
  links: IdentityLink[]
}

// POST /api/identity/match
// Find potential matches for a record
interface FindMatchesRequest {
  entity_type: string
  entity_id: string
}

interface FindMatchesResponse {
  matches: Array<{
    unified_profile_id: string
    match_score: number
    matched_fields: string[]
    match_rule: string
  }>
}

// POST /api/identity/link
// Manually link records
interface ManualLinkRequest {
  source_record_id: string
  target_record_id: string  // Link to this record's unified profile
  reason?: string
  user_id: string
}

// POST /api/identity/unlink
// Manually unlink records
interface ManualUnlinkRequest {
  source_record_id: string
  unified_profile_id: string
  reason?: string
  user_id: string
}

// POST /api/identity/merge
// Merge two unified profiles
interface MergeProfilesRequest {
  source_profile_id: string
  target_profile_id: string
  reason?: string
  user_id: string
}

// POST /api/identity/resolve
// Trigger identity resolution for a record
interface ResolveIdentityRequest {
  entity_type: string
  entity_id: string
}

// GET /api/identity/rules
// List match rules
interface ListMatchRulesResponse {
  rules: MatchRule[]
}

// PUT /api/identity/rules/:id
// Update match rule configuration
interface UpdateMatchRuleRequest {
  enabled?: boolean
  priority?: number
  conditions?: MatchCondition[]
}

// GET /api/identity/audit
// Get audit trail
interface GetAuditTrailRequest {
  source_record_id?: string
  unified_profile_id?: string
  start_date?: string
  end_date?: string
  limit?: number
}

interface GetAuditTrailResponse {
  entries: IdentityAuditEntry[]
  total: number
}
```

---

## Manual Merge UI

### UI Components

#### 1. Unified Profile Viewer

**Component:** `identity-app/src/components/UnifiedProfileViewer.tsx`

```tsx
interface UnifiedProfileViewerProps {
  profileId: string
}

export function UnifiedProfileViewer({ profileId }: UnifiedProfileViewerProps) {
  const { profile, sourceRecords } = useUnifiedProfile(profileId)

  return (
    <div className="unified-profile-viewer">
      {/* Header */}
      <div className="profile-header">
        <h1>{profile.data.name}</h1>
        <Badge>Confidence: {profile.confidence_score}%</Badge>
        <Badge>{profile.source_records.length} Sources</Badge>
      </div>

      {/* Reconciled Data (Primary Display) */}
      <Card title="Unified Profile">
        <ProfileFields data={profile.data} />
      </Card>

      {/* All Contact Points */}
      <Card title="Contact Points">
        <ContactPointsList contactPoints={profile.contact_points} />
      </Card>

      {/* Source Records (Keyring) */}
      <Card title="Source Records">
        {sourceRecords.map(record => (
          <SourceRecordCard
            key={record.id}
            record={record}
            onUnlink={() => handleUnlink(record.id)}
          />
        ))}
      </Card>

      {/* Identity Link History */}
      <Card title="Link History">
        <AuditTrail profileId={profileId} />
      </Card>
    </div>
  )
}
```

#### 2. Duplicate Finder

**Component:** `identity-app/src/components/DuplicateFinder.tsx`

```tsx
export function DuplicateFinder() {
  const [entity, setEntity] = useState<Individual | null>(null)
  const [matches, setMatches] = useState<MatchResult[]>([])

  const findMatches = async (entityId: string) => {
    const response = await fetch(`/api/identity/match`, {
      method: 'POST',
      body: JSON.stringify({ entity_id: entityId })
    })
    const data = await response.json()
    setMatches(data.matches)
  }

  return (
    <div className="duplicate-finder">
      <EntitySearch onSelect={(e) => {
        setEntity(e)
        findMatches(e.id)
      }} />

      {entity && (
        <div className="results">
          <h2>Potential Matches for {entity.name}</h2>

          {matches.length === 0 && (
            <EmptyState message="No duplicates found" />
          )}

          {matches.map(match => (
            <MatchCard
              key={match.candidateId}
              match={match}
              source={entity}
              onMerge={() => handleMerge(entity.id, match.candidateId)}
              onIgnore={() => handleIgnore(entity.id, match.candidateId)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
```

#### 3. Manual Merge Interface

**Component:** `identity-app/src/components/MergeInterface.tsx`

```tsx
interface MergeInterfaceProps {
  sourceId: string
  targetId: string
}

export function MergeInterface({ sourceId, targetId }: MergeInterfaceProps) {
  const source = useEntity(sourceId)
  const target = useEntity(targetId)

  const [selectedValues, setSelectedValues] = useState<Record<string, any>>({})

  const handleMerge = async () => {
    await fetch('/api/identity/link', {
      method: 'POST',
      body: JSON.stringify({
        source_record_id: sourceId,
        target_record_id: targetId,
        reason: 'manual_merge_via_ui',
        user_id: currentUser.id
      })
    })

    toast.success('Records merged successfully')
    navigate('/identity/profiles')
  }

  return (
    <div className="merge-interface">
      <h1>Merge Records</h1>

      <div className="side-by-side">
        {/* Source */}
        <div className="record-column">
          <h2>Source Record</h2>
          <RecordPreview record={source} />
        </div>

        {/* Target */}
        <div className="record-column">
          <h2>Target Record</h2>
          <RecordPreview record={target} />
        </div>
      </div>

      {/* Field-by-Field Selection */}
      <Card title="Select Values for Unified Profile">
        <FieldSelector
          fields={getAllFields(source, target)}
          source={source}
          target={target}
          onSelect={(field, value) => {
            setSelectedValues(prev => ({ ...prev, [field]: value }))
          }}
        />
      </Card>

      {/* Actions */}
      <div className="actions">
        <Button variant="secondary" onClick={() => navigate(-1)}>
          Cancel
        </Button>
        <Button variant="primary" onClick={handleMerge}>
          Merge Records
        </Button>
      </div>
    </div>
  )
}
```

---

## Audit Trail & History

### Event-Sourced Audit Trail

All identity operations create events in the event log:

```markdown
# vault/_logs/2025-10-29.md

## Event: link_01abc123
- **Timestamp:** 2025-10-29T14:30:00.000Z
- **Type:** identity_link_created
- **Entity Type:** IdentityLink
- **Entity ID:** link_01abc123
- **User ID:** user_01xyz
- **Status:** applied

**Data:**
\`\`\`json
{
  "source_record_id": "con_01abc456",
  "unified_profile_id": "unf_01def789",
  "match_rule": "fuzzy_name_normalized_email",
  "match_score": 92,
  "link_reason": "auto",
  "matched_fields": ["first_name", "last_name", "email"]
}
\`\`\`

---

## Event: link_02xyz789
- **Timestamp:** 2025-10-29T15:45:00.000Z
- **Type:** identity_link_removed
- **Entity Type:** IdentityLink
- **Entity ID:** link_01abc123
- **User ID:** user_01xyz
- **Status:** applied

**Data:**
\`\`\`json
{
  "source_record_id": "con_01abc456",
  "unified_profile_id": "unf_01def789",
  "unlink_reason": "manual_unlink_via_ui",
  "unlinked_by": "user_01xyz"
}
\`\`\`
```

### Audit Trail UI

**Component:** `identity-app/src/components/AuditTrail.tsx`

```tsx
export function AuditTrail({ profileId }: { profileId: string }) {
  const { entries } = useAuditTrail(profileId)

  return (
    <div className="audit-trail">
      <Timeline>
        {entries.map(entry => (
          <TimelineItem key={entry.id} timestamp={entry.timestamp}>
            <AuditEntry entry={entry} />
          </TimelineItem>
        ))}
      </Timeline>
    </div>
  )
}

function AuditEntry({ entry }: { entry: IdentityAuditEntry }) {
  switch (entry.operation) {
    case 'link':
      return (
        <div>
          <strong>Linked</strong> {entry.source_record_id} to profile
          <br />
          <small>Match rule: {entry.match_rule} ({entry.match_score}% confidence)</small>
        </div>
      )

    case 'unlink':
      return (
        <div>
          <strong>Unlinked</strong> {entry.source_record_id} from profile
          <br />
          <small>Reason: {entry.reason}</small>
          <small>By: {entry.user_id}</small>
        </div>
      )

    case 'merge':
      return (
        <div>
          <strong>Merged</strong> two profiles
          <br />
          <small>Reason: {entry.reason}</small>
        </div>
      )

    default:
      return <div>{entry.operation}</div>
  }
}
```

---

## Implementation Phases

### Phase 1: Foundation (Weeks 1-2)

**Goal:** Core matching engine and database schema

**Tasks:**
- [ ] Design and implement database schema
- [ ] Build MatchRulesEngine class
  - [ ] Exact matching
  - [ ] Normalized matching (email, phone)
  - [ ] Fuzzy matching (Jaro-Winkler with natural.js)
- [ ] Build ReconciliationEngine class
  - [ ] Most Recent strategy
  - [ ] Source Priority strategy
  - [ ] Most Frequent strategy
- [ ] Create UnifiedProfileBuilder class
- [ ] Write unit tests (85%+ coverage)

**Deliverables:**
- ✅ Match engine functional
- ✅ Reconciliation engine functional
- ✅ Database tables created
- ✅ 50+ unit tests passing

---

### Phase 2: Identity Resolution (Weeks 3-4)

**Goal:** Automatic identity resolution on data ingestion

**Tasks:**
- [ ] Integrate with event log
  - [ ] Listen for `create` events (Contact, Lead, Account)
  - [ ] Trigger identity resolution on new records
- [ ] Implement batch resolution
  - [ ] Daily batch job to re-match all records
  - [ ] Handle rule changes (re-run matching)
- [ ] Create identity link events
- [ ] Build unified profile projections
- [ ] Test with 1000+ sample records

**Deliverables:**
- ✅ Auto-resolution working
- ✅ Unified profiles created
- ✅ Identity links tracked
- ✅ Integration tests passing

---

### Phase 3: API & Backend (Weeks 5-6)

**Goal:** REST API for identity operations

**Tasks:**
- [ ] Build API endpoints (listed above)
  - [ ] GET /api/identity/profiles
  - [ ] GET /api/identity/profiles/:id
  - [ ] POST /api/identity/match
  - [ ] POST /api/identity/link
  - [ ] POST /api/identity/unlink
  - [ ] POST /api/identity/merge
  - [ ] GET /api/identity/audit
- [ ] Add authentication/authorization
- [ ] Implement rate limiting
- [ ] Write API tests
- [ ] Document API (OpenAPI spec)

**Deliverables:**
- ✅ Full REST API
- ✅ API documentation
- ✅ Postman collection
- ✅ 100+ API tests

---

### Phase 4: Frontend UI (Weeks 7-8)

**Goal:** Manual merge UI and profile viewer

**Tasks:**
- [ ] Build UnifiedProfileViewer component
- [ ] Build DuplicateFinder component
- [ ] Build MergeInterface component
- [ ] Build AuditTrail component
- [ ] Build MatchRulesConfig component (admin UI)
- [ ] Add real-time updates (WebSocket)
- [ ] Responsive design (mobile-friendly)
- [ ] Accessibility (WCAG 2.1 AA)

**Deliverables:**
- ✅ Full UI for identity operations
- ✅ Responsive, accessible
- ✅ Real-time updates
- ✅ E2E tests (Playwright)

---

### Phase 5: Advanced Features (Weeks 9-10)

**Goal:** Advanced matching, bulk operations, reporting

**Tasks:**
- [ ] Advanced fuzzy matching
  - [ ] Nickname database (William = Bill, etc.)
  - [ ] Abbreviations (Christopher = Chris)
  - [ ] Typo tolerance
- [ ] Bulk merge operations
  - [ ] Select multiple records, merge all
  - [ ] CSV import with auto-merge
- [ ] Identity resolution dashboard
  - [ ] Match rate metrics
  - [ ] Confidence distribution
  - [ ] Top match rules
- [ ] Scheduled batch jobs
  - [ ] Nightly re-resolution
  - [ ] Weekly duplicate reports
- [ ] Confidence threshold tuning

**Deliverables:**
- ✅ Advanced matching features
- ✅ Bulk operations
- ✅ Dashboard with metrics
- ✅ Scheduled jobs running

---

## Testing Strategy

### Unit Tests

**Coverage Target:** 85%+

**Test Files:**
- `tests/unit/identity/match-rules-engine.test.ts`
- `tests/unit/identity/reconciliation-engine.test.ts`
- `tests/unit/identity/unified-profile-builder.test.ts`
- `tests/unit/identity/fuzzy-matching.test.ts`

**Key Test Cases:**
- Exact matching (100 cases)
- Normalized matching (email, phone, address)
- Fuzzy matching (first name, last name)
  - Test precision levels (high, medium, low)
  - Test nicknames (William = Bill)
  - Test typos (Jon = John)
- Reconciliation strategies
  - Most Recent with 5 sources
  - Source Priority with 3 sources
  - Most Frequent with ties
- Profile building
  - New profile (no matches)
  - Add to existing profile
  - Merge profiles
- Edge cases
  - Missing fields
  - Null values
  - Empty strings
  - Unicode characters

---

### Integration Tests

**Test Files:**
- `tests/integration/identity/auto-resolution.test.ts`
- `tests/integration/identity/manual-merge.test.ts`
- `tests/integration/identity/batch-processing.test.ts`

**Key Scenarios:**
1. **Auto-resolution on Contact creation**
   - Create Contact A
   - Create Contact B (matches A)
   - Verify unified profile created
   - Verify both contacts linked

2. **Manual merge flow**
   - Create 2 unmatched contacts
   - Find matches via API
   - Manually merge via UI
   - Verify unified profile
   - Verify audit trail

3. **Batch re-resolution**
   - Create 100 contacts
   - Update match rules
   - Run batch job
   - Verify new matches found

---

### E2E Tests (Playwright)

**Test Files:**
- `tests/e2e/identity/duplicate-finder.spec.ts`
- `tests/e2e/identity/manual-merge.spec.ts`
- `tests/e2e/identity/profile-viewer.spec.ts`

**Key Flows:**
1. **Duplicate Finder Flow**
   - Navigate to Duplicate Finder
   - Search for contact
   - Review potential matches
   - Merge two records
   - Verify unified profile created

2. **Profile Viewer Flow**
   - Open unified profile
   - View source records
   - View contact points
   - View audit trail
   - Unlink a source record

3. **Bulk Merge Flow**
   - Select 10 duplicate contacts
   - Choose "Merge All"
   - Review merge plan
   - Confirm merge
   - Verify all merged

---

### Performance Tests

**Test File:** `tests/performance/identity-resolution.test.ts`

**Benchmarks:**
- Match 1 record against 10K records: < 500ms
- Match 1 record against 100K records: < 2 seconds
- Batch resolve 1K records: < 5 minutes
- Create unified profile: < 100ms
- Reconcile 10 sources: < 50ms

**Load Tests:**
- 100 concurrent match requests: < 1 second 95th percentile
- 1000 records/minute ingestion with auto-resolution

---

## Performance Considerations

### Indexing Strategy

**SQLite Indexes:**
```sql
-- For email matching
CREATE INDEX idx_contacts_email_normalized
  ON contacts(LOWER(email));

-- For phone matching
CREATE INDEX idx_contacts_phone_normalized
  ON contacts(REPLACE(REPLACE(REPLACE(phone, '-', ''), '(', ''), ')', ''));

-- For name matching
CREATE INDEX idx_contacts_name_lower
  ON contacts(LOWER(first_name), LOWER(last_name));

-- For unified profile lookups
CREATE INDEX idx_identity_links_source_active
  ON identity_links(source_record_id)
  WHERE removed_at IS NULL;
```

### Caching Strategy

**In-Memory Cache:**
- Match rules (rarely change)
- Reconciliation rules (rarely change)
- Active unified profiles (hot data)

**Redis Cache (if needed):**
- Fuzzy matching results (expensive)
- Reconciled profiles (pre-computed)

### Optimization Techniques

1. **Candidate Filtering**
   - Don't match against entire database
   - Use blocking keys (first letter of last name + email domain)
   - Reduce search space to 100-1000 candidates

2. **Batch Processing**
   - Process matches in batches of 1000
   - Use transactions for atomic updates
   - Parallelize across CPU cores

3. **Incremental Updates**
   - Only re-match when relevant fields change
   - Track "last_matched_at" timestamp
   - Skip if no changes since last match

4. **Fuzzy Matching Optimization**
   - Pre-compute normalized values
   - Use BK-tree for fast approximate string matching
   - Cache fuzzy scores

---

## Configuration & Metadata

### Match Rules Configuration

**File:** `vault/_metadata/identity/match-rules.yml`

```yaml
# Match Rules for Contact Identity Resolution
match_rules:
  - id: fuzzy_name_normalized_email
    name: "Fuzzy Name + Normalized Email"
    description: "Match on similar first/last name and exact email"
    entity_type: Contact
    enabled: true
    priority: 100
    conditions:
      - field: first_name
        matchType: fuzzy
        fuzzyPrecision: high
        required: true
      - field: last_name
        matchType: fuzzy
        fuzzyPrecision: high
        required: true
      - field: email
        matchType: normalized
        required: true

  - id: fuzzy_name_normalized_phone
    name: "Fuzzy Name + Normalized Phone"
    description: "Match on similar first/last name and normalized phone"
    entity_type: Contact
    enabled: true
    priority: 90
    conditions:
      - field: first_name
        matchType: fuzzy
        fuzzyPrecision: high
        required: true
      - field: last_name
        matchType: fuzzy
        fuzzyPrecision: high
        required: true
      - field: phone
        matchType: normalized
        required: true

  - id: exact_email
    name: "Exact Email Match"
    description: "Deterministic match on email address"
    entity_type: Contact
    enabled: true
    priority: 95
    conditions:
      - field: email
        matchType: normalized
        required: true

  - id: fuzzy_name_address
    name: "Fuzzy Name + Normalized Address"
    description: "Match on name and physical address"
    entity_type: Contact
    enabled: false  # Disabled by default (less reliable)
    priority: 80
    conditions:
      - field: first_name
        matchType: fuzzy
        fuzzyPrecision: medium
        required: true
      - field: last_name
        matchType: fuzzy
        fuzzyPrecision: medium
        required: true
      - field: address
        matchType: normalized
        required: true
      - field: city
        matchType: normalized
        required: true
      - field: state
        matchType: exact
        required: true
```

### Reconciliation Rules Configuration

**File:** `vault/_metadata/identity/reconciliation-rules.yml`

```yaml
# Reconciliation Rules for Contact
reconciliation_rules:
  - entity_type: Contact
    field: first_name
    strategy: most_recent

  - entity_type: Contact
    field: last_name
    strategy: most_recent

  - entity_type: Contact
    field: email
    strategy: source_priority
    source_priority:
      - crm  # Trust CRM data most
      - email_platform
      - web_form
      - csv_import

  - entity_type: Contact
    field: phone
    strategy: source_priority
    source_priority:
      - crm
      - mobile_app
      - web_form

  - entity_type: Contact
    field: title
    strategy: most_recent

  - entity_type: Contact
    field: company
    strategy: most_frequent  # Wisdom of the crowd

  - entity_type: Contact
    field: address
    strategy: most_recent

  # Default for all other fields
  - entity_type: Contact
    field: "*"  # Wildcard
    strategy: most_recent
```

---

## Open Questions

1. **Fuzzy Matching Algorithm:**
   - Start with Jaro-Winkler (simple, fast)
   - Or use LLM-based approach like Salesforce (complex, accurate)?
   - **Recommendation:** Start with Jaro-Winkler, add LLM in Phase 5

2. **Real-time vs Batch:**
   - Match on every record creation (real-time)?
   - Or batch process daily like Salesforce?
   - **Recommendation:** Real-time for < 10K records, batch for 10K+

3. **Confidence Threshold:**
   - Auto-link at 80% confidence?
   - Or require manual review below 90%?
   - **Recommendation:** Auto-link at 85%, flag 70-85% for review

4. **Cross-Entity Matching:**
   - Should Lead and Contact match to same unified profile?
   - Or separate unified profiles per entity type?
   - **Recommendation:** Separate initially, merge in Phase 5

5. **Unmerge Capability:**
   - Should we support unmerge (break apart unified profile)?
   - Salesforce doesn't support this natively
   - **Recommendation:** Yes, via event log replay (easy for us!)

---

## Success Metrics

**After Phase 5 completion:**

- ✅ **Match Accuracy:** 95%+ precision (correct matches)
- ✅ **Match Recall:** 90%+ recall (find all duplicates)
- ✅ **Performance:** < 500ms per match on 10K records
- ✅ **Batch Processing:** 1K records/minute
- ✅ **UI Usability:** < 3 clicks to merge duplicates
- ✅ **Audit Trail:** 100% of operations logged
- ✅ **Data Preservation:** 0% data loss (keyring model)
- ✅ **User Satisfaction:** 4.5/5 stars from beta testers

---

## Next Steps

1. **Review this plan** with team and get feedback
2. **Set up project tracking** (GitHub Projects)
3. **Create feature branch** (`feature/identity-app`)
4. **Start Phase 1** (Foundation)
5. **Weekly demos** to stakeholders

---

**Document Status:** v1.0 Planning
**Author:** Claude + Human (vibing)
**Last Updated:** October 29, 2025
**Next Review:** After Phase 1 completion

**Related Docs:**
- `VISION-entities-metadata.md` — Metadata-driven entity system
- `VISION-ssot.md` — Event log as single source of truth
- `RESEARCH-missing-features-oct2925.md` — Feature gap analysis
- `PLAN-entities-metadata.md` — Metadata implementation plan
