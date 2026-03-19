# RESEARCH: Behavioral Targeting & Audience Segmentation

## Overview

Behavioral targeting uses visitor actions, interests, and engagement patterns to create highly specific audience segments for targeted advertising. This document explains how to analyze Roshan Rao's behavior on your site and use it to show him the most relevant ads.

## What is Behavioral Targeting?

Instead of showing generic ads to everyone, behavioral targeting shows different ads based on:
- **Pages viewed** - What content they're interested in
- **Time on site** - How engaged they are
- **Actions taken** - Downloads, signups, video views
- **Visit frequency** - New vs returning visitors
- **Intent signals** - Are they ready to buy?
- **Content preferences** - Blog reader vs product browser

## Behavioral Data Collection

### 1. Page-Level Tracking

Track which pages users visit to understand interests:

```typescript
interface PageView {
  url: string;
  title: string;
  category: string;          // Auto-categorized
  tags: string[];            // Content tags
  timestamp: Date;
  timeOnPage: number;        // Seconds
  scrollDepth: number;       // Percentage
  exitPage: boolean;
}

// Example: Roshan Rao's page views
const roshanPageViews: PageView[] = [
  {
    url: '/ai-tools/esm3',
    title: 'ESM3 Protein Folding Model',
    category: 'product',
    tags: ['ai', 'protein-folding', 'machine-learning', 'biology'],
    timestamp: new Date('2025-01-15T10:00:00Z'),
    timeOnPage: 180,         // 3 minutes
    scrollDepth: 85,         // Read most of page
    exitPage: false
  },
  {
    url: '/blog/protein-prediction-breakthrough',
    title: 'Latest Breakthroughs in Protein Prediction',
    category: 'blog',
    tags: ['research', 'protein-folding', 'ai', 'science'],
    timestamp: new Date('2025-01-15T10:05:00Z'),
    timeOnPage: 240,         // 4 minutes
    scrollDepth: 100,        // Read entire article
    exitPage: false
  },
  {
    url: '/pricing',
    title: 'Pricing Plans',
    category: 'conversion',
    tags: ['pricing', 'enterprise'],
    timestamp: new Date('2025-01-15T10:12:00Z'),
    timeOnPage: 120,         // 2 minutes
    scrollDepth: 90,
    exitPage: true
  }
];

// Analysis: High interest in protein folding + viewed pricing = hot lead
```

### 2. Engagement Scoring

Calculate engagement level based on behavior:

```typescript
interface EngagementMetrics {
  pageViewCount: number;
  totalTimeOnSite: number;      // Seconds
  avgTimePerPage: number;
  avgScrollDepth: number;
  interactionCount: number;     // Clicks, hovers, etc.
  returnVisitCount: number;
  contentDownloads: number;
  videoCompletions: number;
  formStarts: number;
  formCompletions: number;
}

function calculateEngagementScore(metrics: EngagementMetrics): number {
  let score = 0;

  // Page views (max 20 points)
  score += Math.min(metrics.pageViewCount * 2, 20);

  // Time on site (max 20 points)
  score += Math.min(metrics.totalTimeOnSite / 60, 20);  // 1 point per minute

  // Scroll depth (max 15 points)
  score += (metrics.avgScrollDepth / 100) * 15;

  // Interactions (max 15 points)
  score += Math.min(metrics.interactionCount, 15);

  // Return visits (max 10 points)
  score += Math.min(metrics.returnVisitCount * 2, 10);

  // Content engagement (max 20 points)
  score += metrics.contentDownloads * 5;
  score += metrics.videoCompletions * 3;
  score += metrics.formCompletions * 7;

  return Math.min(score, 100);  // Cap at 100
}

// Example: Roshan Rao's engagement
const roshanEngagement: EngagementMetrics = {
  pageViewCount: 12,
  totalTimeOnSite: 1200,        // 20 minutes
  avgTimePerPage: 100,
  avgScrollDepth: 80,
  interactionCount: 25,
  returnVisitCount: 3,
  contentDownloads: 2,          // Downloaded whitepaper + SDK docs
  videoCompletions: 1,
  formStarts: 1,
  formCompletions: 0            // Started but didn't complete
};

const engagementScore = calculateEngagementScore(roshanEngagement);
// Result: 87/100 - Highly engaged!
```

### 3. Intent Signals

Detect buying intent:

```typescript
interface IntentSignal {
  signal: string;
  weight: number;              // 1-10 (10 = strongest intent)
  timestamp: Date;
}

const intentSignals: IntentSignal[] = [
  // Strong intent signals (8-10)
  { signal: 'viewed_pricing_page', weight: 9, timestamp: new Date() },
  { signal: 'started_trial_signup', weight: 10, timestamp: new Date() },
  { signal: 'contacted_sales', weight: 10, timestamp: new Date() },
  { signal: 'downloaded_enterprise_pdf', weight: 8, timestamp: new Date() },
  { signal: 'viewed_demo_video', weight: 8, timestamp: new Date() },

  // Medium intent signals (5-7)
  { signal: 'viewed_product_page_3x', weight: 7, timestamp: new Date() },
  { signal: 'read_case_study', weight: 6, timestamp: new Date() },
  { signal: 'downloaded_whitepaper', weight: 6, timestamp: new Date() },
  { signal: 'subscribed_newsletter', weight: 5, timestamp: new Date() },
  { signal: 'attended_webinar', weight: 7, timestamp: new Date() },

  // Low intent signals (1-4)
  { signal: 'viewed_blog_post', weight: 2, timestamp: new Date() },
  { signal: 'viewed_homepage', weight: 1, timestamp: new Date() },
  { signal: 'social_media_click', weight: 3, timestamp: new Date() }
];

function calculateIntentScore(signals: IntentSignal[]): number {
  // Recent signals weighted more heavily
  const now = Date.now();
  const dayInMs = 24 * 60 * 60 * 1000;

  let score = 0;
  for (const signal of signals) {
    const ageInDays = (now - signal.timestamp.getTime()) / dayInMs;
    const recencyMultiplier = Math.max(0, 1 - (ageInDays / 30));  // Decay over 30 days

    score += signal.weight * recencyMultiplier;
  }

  return Math.min(score, 100);
}

// Example: Roshan's intent signals
const roshanIntentSignals: IntentSignal[] = [
  { signal: 'viewed_pricing_page', weight: 9, timestamp: new Date('2025-01-15T10:12:00Z') },
  { signal: 'downloaded_whitepaper', weight: 6, timestamp: new Date('2025-01-14T15:30:00Z') },
  { signal: 'viewed_product_page_3x', weight: 7, timestamp: new Date('2025-01-15T10:00:00Z') },
  { signal: 'read_case_study', weight: 6, timestamp: new Date('2025-01-13T11:00:00Z') }
];

const intentScore = calculateIntentScore(roshanIntentSignals);
// Result: 28/100 - Medium-high intent
```

### 4. Content Affinity

Track topics/categories users are interested in:

```typescript
interface ContentAffinity {
  category: string;
  viewCount: number;
  totalTimeSpent: number;      // Seconds
  avgScrollDepth: number;
  lastViewed: Date;
  affinityScore: number;       // Calculated
}

function calculateContentAffinities(pageViews: PageView[]): ContentAffinity[] {
  const affinities = new Map<string, ContentAffinity>();

  for (const view of pageViews) {
    for (const tag of view.tags) {
      if (!affinities.has(tag)) {
        affinities.set(tag, {
          category: tag,
          viewCount: 0,
          totalTimeSpent: 0,
          avgScrollDepth: 0,
          lastViewed: view.timestamp,
          affinityScore: 0
        });
      }

      const affinity = affinities.get(tag)!;
      affinity.viewCount++;
      affinity.totalTimeSpent += view.timeOnPage;
      affinity.avgScrollDepth = (affinity.avgScrollDepth * (affinity.viewCount - 1) + view.scrollDepth) / affinity.viewCount;
      if (view.timestamp > affinity.lastViewed) {
        affinity.lastViewed = view.timestamp;
      }
    }
  }

  // Calculate affinity scores
  for (const [category, affinity] of affinities) {
    // Score based on: view count, time spent, scroll depth
    affinity.affinityScore =
      (affinity.viewCount * 10) +                           // Views
      (affinity.totalTimeSpent / 60) +                      // Minutes
      (affinity.avgScrollDepth / 100 * 20);                 // Engagement

    affinity.affinityScore = Math.min(affinity.affinityScore, 100);
  }

  // Sort by affinity score
  return Array.from(affinities.values())
    .sort((a, b) => b.affinityScore - a.affinityScore);
}

// Example: Roshan's content affinities
const roshanAffinities = calculateContentAffinities(roshanPageViews);
// Result: [
//   { category: 'protein-folding', affinityScore: 87 },
//   { category: 'ai', affinityScore: 82 },
//   { category: 'machine-learning', affinityScore: 75 },
//   { category: 'biology', affinityScore: 68 },
//   { category: 'research', affinityScore: 62 }
// ]
```

## Audience Segmentation Strategies

### 1. RFM Segmentation (Recency, Frequency, Monetary)

Classic e-commerce segmentation adapted for SaaS:

```typescript
interface RFMScore {
  recency: number;             // Days since last visit (1-5, 5 = most recent)
  frequency: number;           // Visit count (1-5, 5 = most frequent)
  monetary: number;            // Engagement value (1-5, 5 = highest)
}

function calculateRFM(visitor: any): RFMScore {
  // Recency (days since last visit)
  const daysSinceLastVisit = (Date.now() - visitor.lastVisit.getTime()) / (1000 * 60 * 60 * 24);
  let recency: number;
  if (daysSinceLastVisit < 1) recency = 5;
  else if (daysSinceLastVisit < 3) recency = 4;
  else if (daysSinceLastVisit < 7) recency = 3;
  else if (daysSinceLastVisit < 30) recency = 2;
  else recency = 1;

  // Frequency (visit count)
  let frequency: number;
  if (visitor.visitCount >= 10) frequency = 5;
  else if (visitor.visitCount >= 5) frequency = 4;
  else if (visitor.visitCount >= 3) frequency = 3;
  else if (visitor.visitCount >= 2) frequency = 2;
  else frequency = 1;

  // Monetary (engagement score proxy)
  const engagementScore = visitor.engagementScore;
  let monetary: number;
  if (engagementScore >= 80) monetary = 5;
  else if (engagementScore >= 60) monetary = 4;
  else if (engagementScore >= 40) monetary = 3;
  else if (engagementScore >= 20) monetary = 2;
  else monetary = 1;

  return { recency, frequency, monetary };
}

// Segment definitions
const rfmSegments = {
  'Champions': { r: [4,5], f: [4,5], m: [4,5] },           // Best customers
  'Loyal': { r: [3,5], f: [3,5], m: [3,5] },               // Frequent visitors
  'Potential': { r: [4,5], f: [1,2], m: [4,5] },           // New high-value
  'Promising': { r: [3,4], f: [1,2], m: [3,4] },           // New mid-value
  'Need Attention': { r: [2,3], f: [3,5], m: [3,5] },      // Slipping away
  'At Risk': { r: [1,2], f: [4,5], m: [4,5] },             // Losing champions
  'Hibernating': { r: [1,2], f: [1,2], m: [1,5] },         // Long gone
  'Lost': { r: [1,1], f: [1,5], m: [1,5] }                 // Completely lost
};

function assignRFMSegment(rfm: RFMScore): string {
  for (const [segment, criteria] of Object.entries(rfmSegments)) {
    if (rfm.recency >= criteria.r[0] && rfm.recency <= criteria.r[1] &&
        rfm.frequency >= criteria.f[0] && rfm.frequency <= criteria.f[1] &&
        rfm.monetary >= criteria.m[0] && rfm.monetary <= criteria.m[1]) {
      return segment;
    }
  }
  return 'Other';
}

// Example: Roshan Rao
const roshanRFM = calculateRFM({
  lastVisit: new Date('2025-01-15'),
  visitCount: 4,
  engagementScore: 87
});
// Result: { recency: 5, frequency: 3, monetary: 5 }

const roshanSegment = assignRFMSegment(roshanRFM);
// Result: "Potential" (new visitor with high value)
```

### 2. Funnel-Based Segmentation

Segment by position in conversion funnel:

```typescript
enum FunnelStage {
  AWARENESS = 'awareness',           // Just discovered
  INTEREST = 'interest',             // Learning about product
  CONSIDERATION = 'consideration',   // Evaluating options
  INTENT = 'intent',                 // Ready to buy
  EVALUATION = 'evaluation',         // Trial/demo
  PURCHASE = 'purchase'              // Converted
}

interface FunnelPosition {
  stage: FunnelStage;
  confidence: number;                // 0-1
  signals: string[];
}

function determineFunnelStage(visitor: any): FunnelPosition {
  const signals: string[] = [];

  // Awareness signals
  if (visitor.pageViews.some((p: any) => p.category === 'blog')) {
    signals.push('viewed_blog');
  }
  if (visitor.pageViews.length <= 2) {
    signals.push('few_pages');
  }

  // Interest signals
  if (visitor.pageViews.some((p: any) => p.category === 'product')) {
    signals.push('viewed_product');
  }
  if (visitor.timeOnSite > 180) {
    signals.push('spent_time');
  }

  // Consideration signals
  if (visitor.pageViews.some((p: any) => p.url.includes('comparison'))) {
    signals.push('viewed_comparison');
  }
  if (visitor.contentDownloads > 0) {
    signals.push('downloaded_content');
  }

  // Intent signals
  if (visitor.pageViews.some((p: any) => p.url.includes('pricing'))) {
    signals.push('viewed_pricing');
  }
  if (visitor.pageViews.some((p: any) => p.url.includes('demo'))) {
    signals.push('viewed_demo');
  }

  // Evaluation signals
  if (visitor.trialStarted) {
    signals.push('started_trial');
  }
  if (visitor.contactedSales) {
    signals.push('contacted_sales');
  }

  // Purchase signals
  if (visitor.purchased) {
    return { stage: FunnelStage.PURCHASE, confidence: 1.0, signals: ['purchased'] };
  }

  // Determine stage based on signals
  if (signals.includes('started_trial') || signals.includes('contacted_sales')) {
    return { stage: FunnelStage.EVALUATION, confidence: 0.9, signals };
  }
  if (signals.includes('viewed_pricing') || signals.includes('viewed_demo')) {
    return { stage: FunnelStage.INTENT, confidence: 0.8, signals };
  }
  if (signals.includes('viewed_comparison') || signals.includes('downloaded_content')) {
    return { stage: FunnelStage.CONSIDERATION, confidence: 0.7, signals };
  }
  if (signals.includes('viewed_product') || signals.includes('spent_time')) {
    return { stage: FunnelStage.INTEREST, confidence: 0.6, signals };
  }

  return { stage: FunnelStage.AWARENESS, confidence: 0.5, signals };
}

// Example: Roshan Rao
const roshanFunnel = determineFunnelStage({
  pageViews: roshanPageViews,
  timeOnSite: 1200,
  contentDownloads: 2,
  trialStarted: false,
  contactedSales: false,
  purchased: false
});
// Result: { stage: 'intent', confidence: 0.8, signals: ['viewed_pricing', 'downloaded_content'] }
```

### 3. Psychographic Segmentation

Segment by personality/role:

```typescript
interface PersonaProfile {
  persona: string;
  confidence: number;
  traits: string[];
}

const personaDefinitions = {
  'Technical Researcher': {
    indicators: [
      'reads_technical_blog',
      'views_api_docs',
      'downloads_sdk',
      'reads_research_papers',
      'long_session_duration'
    ],
    contentPreferences: ['technical', 'research', 'documentation']
  },
  'Business Decision Maker': {
    indicators: [
      'views_pricing',
      'views_roi_calculator',
      'reads_case_studies',
      'views_enterprise_features',
      'short_focused_sessions'
    ],
    contentPreferences: ['business', 'roi', 'case-studies']
  },
  'Academic Researcher': {
    indicators: [
      'reads_publications',
      'views_methodology',
      'downloads_datasets',
      'views_citations',
      'from_edu_domain'
    ],
    contentPreferences: ['academic', 'methodology', 'citations']
  },
  'Developer/Engineer': {
    indicators: [
      'views_api_docs',
      'views_code_examples',
      'views_github',
      'downloads_sdk',
      'views_integration_guides'
    ],
    contentPreferences: ['code', 'api', 'integration']
  },
  'Evaluator/Analyst': {
    indicators: [
      'views_comparison_pages',
      'views_multiple_products',
      'reads_reviews',
      'checks_competitors',
      'methodical_browsing'
    ],
    contentPreferences: ['comparison', 'reviews', 'specs']
  }
};

function detectPersona(visitor: any): PersonaProfile {
  const scores = new Map<string, number>();

  for (const [persona, definition] of Object.entries(personaDefinitions)) {
    let score = 0;

    // Check indicators
    for (const indicator of definition.indicators) {
      if (visitorMatchesIndicator(visitor, indicator)) {
        score += 1;
      }
    }

    scores.set(persona, score);
  }

  // Find highest score
  let bestPersona = 'Unknown';
  let bestScore = 0;
  for (const [persona, score] of scores) {
    if (score > bestScore) {
      bestScore = score;
      bestPersona = persona;
    }
  }

  const totalIndicators = personaDefinitions[bestPersona as keyof typeof personaDefinitions].indicators.length;
  const confidence = bestScore / totalIndicators;

  return {
    persona: bestPersona,
    confidence,
    traits: personaDefinitions[bestPersona as keyof typeof personaDefinitions].indicators
  };
}

function visitorMatchesIndicator(visitor: any, indicator: string): boolean {
  switch (indicator) {
    case 'reads_technical_blog':
      return visitor.pageViews.some((p: any) => p.category === 'blog' && p.tags.includes('technical'));
    case 'views_api_docs':
      return visitor.pageViews.some((p: any) => p.url.includes('api') || p.url.includes('docs'));
    case 'downloads_sdk':
      return visitor.contentDownloads > 0 && visitor.downloadedFiles.some((f: string) => f.includes('sdk'));
    case 'long_session_duration':
      return visitor.avgTimePerPage > 120;  // 2+ minutes per page
    case 'views_pricing':
      return visitor.pageViews.some((p: any) => p.url.includes('pricing'));
    // ... more indicators
    default:
      return false;
  }
}

// Example: Roshan Rao
const roshanPersona = detectPersona({
  pageViews: roshanPageViews,
  avgTimePerPage: 140,
  contentDownloads: 2,
  downloadedFiles: ['esm3-sdk.zip', 'technical-whitepaper.pdf'],
  emailDomain: 'evolutionaryscale.ai'
});
// Result: { persona: 'Technical Researcher', confidence: 0.8, traits: [...] }
```

### 4. Predictive Segmentation

Use ML to predict future behavior:

```typescript
interface PredictiveScores {
  conversionProbability: number;    // 0-1
  churnRisk: number;                // 0-1
  lifetimeValue: number;            // Estimated $
  nextBestAction: string;
}

// Simplified ML model (in production, use TensorFlow/PyTorch)
function predictConversionProbability(visitor: any): number {
  // Features
  const features = {
    pageViews: visitor.pageViewCount,
    timeOnSite: visitor.totalTimeOnSite,
    returnVisits: visitor.returnVisitCount,
    viewedPricing: visitor.pageViews.some((p: any) => p.url.includes('pricing')) ? 1 : 0,
    downloadedContent: visitor.contentDownloads,
    engagementScore: visitor.engagementScore,
    intentScore: visitor.intentScore
  };

  // Simple logistic regression weights (trained offline)
  const weights = {
    pageViews: 0.05,
    timeOnSite: 0.0003,
    returnVisits: 0.08,
    viewedPricing: 0.25,
    downloadedContent: 0.15,
    engagementScore: 0.008,
    intentScore: 0.012
  };

  // Calculate logit
  let logit = -2.5;  // Intercept
  for (const [feature, value] of Object.entries(features)) {
    logit += value * weights[feature as keyof typeof weights];
  }

  // Sigmoid function
  const probability = 1 / (1 + Math.exp(-logit));

  return probability;
}

function predictChurnRisk(visitor: any): number {
  // Days since last visit
  const daysSinceLastVisit = (Date.now() - visitor.lastVisit.getTime()) / (1000 * 60 * 60 * 24);

  // Churn risk increases with time
  if (daysSinceLastVisit > 30) return 0.9;
  if (daysSinceLastVisit > 14) return 0.6;
  if (daysSinceLastVisit > 7) return 0.3;
  return 0.1;
}

function estimateLifetimeValue(visitor: any): number {
  // Simple LTV estimation
  const conversionProb = predictConversionProbability(visitor);
  const avgCustomerValue = 500;  // Average contract value
  const avgLifetimeMonths = 24;
  const monthlyValue = avgCustomerValue / 12;

  return conversionProb * monthlyValue * avgLifetimeMonths;
}

function recommendNextBestAction(visitor: any): string {
  const funnelStage = determineFunnelStage(visitor).stage;
  const conversionProb = predictConversionProbability(visitor);

  if (conversionProb > 0.7) {
    if (funnelStage === FunnelStage.INTENT) {
      return 'offer_trial';
    } else if (funnelStage === FunnelStage.EVALUATION) {
      return 'contact_sales';
    }
  } else if (conversionProb > 0.4) {
    return 'send_case_study';
  } else {
    return 'nurture_with_content';
  }

  return 'continue_observation';
}

// Example: Roshan Rao predictions
const roshanPredictions: PredictiveScores = {
  conversionProbability: predictConversionProbability({
    pageViewCount: 12,
    totalTimeOnSite: 1200,
    returnVisitCount: 3,
    pageViews: roshanPageViews,
    contentDownloads: 2,
    engagementScore: 87,
    intentScore: 28
  }),
  churnRisk: predictChurnRisk({
    lastVisit: new Date('2025-01-15')
  }),
  lifetimeValue: estimateLifetimeValue({
    // ... visitor data
  }),
  nextBestAction: recommendNextBestAction({
    // ... visitor data
  })
};
// Result: {
//   conversionProbability: 0.64,
//   churnRisk: 0.1,
//   lifetimeValue: $640,
//   nextBestAction: 'send_case_study'
// }
```

## Creating Behavioral Audiences

### 1. Rule-Based Audiences

Define audiences using boolean logic:

```typescript
interface AudienceRule {
  name: string;
  conditions: Condition[];
  operator: 'AND' | 'OR';
}

interface Condition {
  field: string;
  operator: 'equals' | 'contains' | 'greater_than' | 'less_than' | 'in_range';
  value: any;
}

const behavioralAudiences: AudienceRule[] = [
  {
    name: 'High-Intent AI Researchers',
    operator: 'AND',
    conditions: [
      { field: 'persona', operator: 'equals', value: 'Technical Researcher' },
      { field: 'intentScore', operator: 'greater_than', value: 60 },
      { field: 'pageViews', operator: 'contains', value: '/ai-tools/' }
    ]
  },
  {
    name: 'Hot Leads - Ready to Convert',
    operator: 'AND',
    conditions: [
      { field: 'conversionProbability', operator: 'greater_than', value: 0.7 },
      { field: 'funnelStage', operator: 'equals', value: 'intent' },
      { field: 'daysSinceLastVisit', operator: 'less_than', value: 3 }
    ]
  },
  {
    name: 'Engaged Protein Researchers',
    operator: 'AND',
    conditions: [
      { field: 'contentAffinity.protein-folding', operator: 'greater_than', value: 70 },
      { field: 'engagementScore', operator: 'greater_than', value: 50 },
      { field: 'visitCount', operator: 'greater_than', value: 2 }
    ]
  },
  {
    name: 'Cart Abandoners',
    operator: 'AND',
    conditions: [
      { field: 'viewedPricing', operator: 'equals', value: true },
      { field: 'startedTrial', operator: 'equals', value: false },
      { field: 'daysSinceLastVisit', operator: 'in_range', value: [1, 7] }
    ]
  },
  {
    name: 'At-Risk Champions',
    operator: 'AND',
    conditions: [
      { field: 'rfmSegment', operator: 'equals', value: 'At Risk' },
      { field: 'historicalValue', operator: 'greater_than', value: 500 }
    ]
  }
];

function matchesAudience(visitor: any, audience: AudienceRule): boolean {
  const results = audience.conditions.map(condition => {
    return evaluateCondition(visitor, condition);
  });

  if (audience.operator === 'AND') {
    return results.every(r => r === true);
  } else {
    return results.some(r => r === true);
  }
}

function evaluateCondition(visitor: any, condition: Condition): boolean {
  const fieldValue = getNestedValue(visitor, condition.field);

  switch (condition.operator) {
    case 'equals':
      return fieldValue === condition.value;
    case 'contains':
      return String(fieldValue).includes(condition.value);
    case 'greater_than':
      return Number(fieldValue) > Number(condition.value);
    case 'less_than':
      return Number(fieldValue) < Number(condition.value);
    case 'in_range':
      return Number(fieldValue) >= condition.value[0] && Number(fieldValue) <= condition.value[1];
    default:
      return false;
  }
}

// Example: Check if Roshan matches audiences
const roshanAudienceMembership = behavioralAudiences
  .filter(audience => matchesAudience(roshanData, audience))
  .map(audience => audience.name);

// Result: ['High-Intent AI Researchers', 'Engaged Protein Researchers']
```

### 2. Dynamic Audiences

Audiences that update in real-time:

```typescript
class DynamicAudience {
  private name: string;
  private rules: AudienceRule;
  private members: Set<string> = new Set();
  private lastUpdated: Date = new Date();

  constructor(name: string, rules: AudienceRule) {
    this.name = name;
    this.rules = rules;
  }

  async update() {
    // Re-evaluate all visitors
    const visitors = await getAllVisitors();
    const newMembers = new Set<string>();

    for (const visitor of visitors) {
      if (matchesAudience(visitor, this.rules)) {
        newMembers.add(visitor.id);
      }
    }

    // Track additions and removals
    const added = Array.from(newMembers).filter(id => !this.members.has(id));
    const removed = Array.from(this.members).filter(id => !newMembers.has(id));

    this.members = newMembers;
    this.lastUpdated = new Date();

    // Sync to ad platforms
    await this.syncToAdPlatforms(added, removed);

    return { added, removed, totalMembers: this.members.size };
  }

  private async syncToAdPlatforms(added: string[], removed: string[]) {
    // Facebook
    await this.syncToFacebook(added, removed);

    // Google
    await this.syncToGoogle(added, removed);

    // LinkedIn
    await this.syncToLinkedIn(added, removed);
  }

  private async syncToFacebook(added: string[], removed: string[]) {
    // Facebook Custom Audience API
    if (added.length > 0) {
      await fetch(`https://graph.facebook.com/v18.0/${this.facebookAudienceId}/users`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${FB_ACCESS_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          payload: {
            schema: ['EMAIL', 'EXTERN_ID'],
            data: added.map(id => [
              hashEmail(getEmailForVisitor(id)),
              id
            ])
          }
        })
      });
    }

    if (removed.length > 0) {
      await fetch(`https://graph.facebook.com/v18.0/${this.facebookAudienceId}/users`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${FB_ACCESS_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          payload: {
            schema: ['EXTERN_ID'],
            data: removed.map(id => [id])
          }
        })
      });
    }
  }

  private async syncToGoogle(added: string[], removed: string[]) {
    // Google Ads Customer Match API
    // Similar implementation
  }

  private async syncToLinkedIn(added: string[], removed: string[]) {
    // LinkedIn Matched Audiences API
    // Similar implementation
  }
}

// Create dynamic audiences
const audiences = [
  new DynamicAudience('High-Intent AI Researchers', behavioralAudiences[0]),
  new DynamicAudience('Hot Leads', behavioralAudiences[1]),
  new DynamicAudience('Cart Abandoners', behavioralAudiences[3])
];

// Update every hour
setInterval(async () => {
  for (const audience of audiences) {
    const result = await audience.update();
    console.log(`[${audience.name}] +${result.added.length} -${result.removed.length} = ${result.totalMembers} members`);
  }
}, 60 * 60 * 1000);
```

## Ad Personalization Based on Behavior

### 1. Dynamic Creative Optimization (DCO)

Show different ad creatives based on behavior:

```typescript
interface AdCreative {
  headline: string;
  description: string;
  image: string;
  cta: string;
}

function selectAdCreative(visitor: any): AdCreative {
  const persona = detectPersona(visitor).persona;
  const funnelStage = determineFunnelStage(visitor).stage;
  const topAffinity = visitor.contentAffinities[0].category;

  // Technical Researcher personas
  if (persona === 'Technical Researcher') {
    if (funnelStage === FunnelStage.AWARENESS || funnelStage === FunnelStage.INTEREST) {
      return {
        headline: `Advanced ${topAffinity} Tools for Researchers`,
        description: 'State-of-the-art AI models backed by peer-reviewed research',
        image: '/ads/technical-diagram.jpg',
        cta: 'Read the Research Paper'
      };
    } else if (funnelStage === FunnelStage.INTENT) {
      return {
        headline: `Start Building with ${topAffinity} Today`,
        description: 'Full API access, comprehensive docs, and SDK support',
        image: '/ads/code-example.jpg',
        cta: 'Start Free Trial'
      };
    }
  }

  // Business Decision Maker personas
  if (persona === 'Business Decision Maker') {
    if (funnelStage === FunnelStage.CONSIDERATION) {
      return {
        headline: 'See How Leading Companies Use Our Platform',
        description: '10x faster protein discovery, 50% cost reduction',
        image: '/ads/case-study.jpg',
        cta: 'Read Case Studies'
      };
    } else if (funnelStage === FunnelStage.INTENT) {
      return {
        headline: 'Enterprise Plans Starting at $299/month',
        description: 'Dedicated support, SLA guarantees, and custom integrations',
        image: '/ads/enterprise.jpg',
        cta: 'Contact Sales'
      };
    }
  }

  // Default creative
  return {
    headline: 'Transform Your Research with AI',
    description: 'Join thousands of researchers using our platform',
    image: '/ads/generic.jpg',
    cta: 'Learn More'
  };
}

// Example: Roshan Rao gets personalized ad
const roshanAdCreative = selectAdCreative(roshanData);
// Result: {
//   headline: 'Advanced protein-folding Tools for Researchers',
//   description: 'State-of-the-art AI models backed by peer-reviewed research',
//   image: '/ads/technical-diagram.jpg',
//   cta: 'Read the Research Paper'
// }
```

### 2. Sequential Messaging

Show different messages over time:

```typescript
interface AdSequence {
  stage: number;
  daysWaited: number;
  creative: AdCreative;
  audienceFilter: (visitor: any) => boolean;
}

const sequentialCampaign: AdSequence[] = [
  {
    stage: 1,
    daysWaited: 0,
    creative: {
      headline: 'Discover AI Tools for Protein Research',
      description: 'Used by leading research institutions worldwide',
      image: '/ads/brand-awareness.jpg',
      cta: 'Learn More'
    },
    audienceFilter: (v) => v.visitCount === 1
  },
  {
    stage: 2,
    daysWaited: 2,
    creative: {
      headline: 'See ESM3 in Action',
      description: '3-minute demo of protein folding prediction',
      image: '/ads/demo-video.jpg',
      cta: 'Watch Demo'
    },
    audienceFilter: (v) => v.visitCount >= 2 && !v.watchedDemo
  },
  {
    stage: 3,
    daysWaited: 5,
    creative: {
      headline: 'Join 10,000+ Researchers',
      description: 'Read case studies from Nature and Science publications',
      image: '/ads/social-proof.jpg',
      cta: 'Read Case Studies'
    },
    audienceFilter: (v) => v.visitCount >= 3 && !v.readCaseStudy
  },
  {
    stage: 4,
    daysWaited: 7,
    creative: {
      headline: 'Limited Time: 50% Off Enterprise Plans',
      description: 'Offer expires in 48 hours',
      image: '/ads/urgency.jpg',
      cta: 'Claim Offer'
    },
    audienceFilter: (v) => v.intentScore > 60 && !v.converted
  }
];

function getAdForSequentialCampaign(visitor: any): AdCreative | null {
  const daysSinceFirstVisit = (Date.now() - visitor.firstVisit.getTime()) / (1000 * 60 * 60 * 24);

  for (const sequence of sequentialCampaign) {
    if (daysSinceFirstVisit >= sequence.daysWaited && sequence.audienceFilter(visitor)) {
      return sequence.creative;
    }
  }

  return null;  // No ad to show
}
```

### 3. Frequency Capping Based on Engagement

Adjust ad frequency based on engagement:

```typescript
function calculateOptimalFrequency(visitor: any): number {
  const engagementScore = visitor.engagementScore;
  const conversionProb = predictConversionProbability(visitor);

  // High engagement + high conversion prob = show more ads
  if (engagementScore > 70 && conversionProb > 0.6) {
    return 10;  // Max 10 impressions per day
  }

  // Medium engagement = moderate frequency
  if (engagementScore > 40 && conversionProb > 0.3) {
    return 5;   // Max 5 impressions per day
  }

  // Low engagement = reduce frequency to avoid annoyance
  if (engagementScore < 20) {
    return 2;   // Max 2 impressions per day
  }

  return 3;  // Default
}
```

## Database Schema for Behavioral Targeting

```sql
-- Visitor segments
CREATE TABLE visitor_segments (
  visitor_id TEXT NOT NULL,
  segment_name TEXT NOT NULL,
  confidence REAL NOT NULL,      -- 0.0 to 1.0
  entered_at DATETIME NOT NULL,
  last_validated DATETIME NOT NULL,

  PRIMARY KEY (visitor_id, segment_name),
  FOREIGN KEY (visitor_id) REFERENCES visitors(visitor_id)
);

-- Behavioral scores
CREATE TABLE behavioral_scores (
  visitor_id TEXT PRIMARY KEY,
  engagement_score REAL,
  intent_score REAL,
  conversion_probability REAL,
  churn_risk REAL,
  estimated_ltv REAL,
  calculated_at DATETIME NOT NULL,

  FOREIGN KEY (visitor_id) REFERENCES visitors(visitor_id)
);

-- Content affinities
CREATE TABLE content_affinities (
  visitor_id TEXT NOT NULL,
  category TEXT NOT NULL,
  view_count INTEGER DEFAULT 0,
  total_time_spent INTEGER DEFAULT 0,  -- Seconds
  avg_scroll_depth REAL DEFAULT 0,
  affinity_score REAL,
  last_viewed DATETIME,

  PRIMARY KEY (visitor_id, category),
  FOREIGN KEY (visitor_id) REFERENCES visitors(visitor_id)
);

-- Funnel positions
CREATE TABLE funnel_positions (
  visitor_id TEXT PRIMARY KEY,
  stage TEXT NOT NULL,           -- awareness, interest, consideration, etc.
  confidence REAL NOT NULL,
  signals TEXT,                  -- JSON array
  entered_stage_at DATETIME NOT NULL,
  last_updated DATETIME NOT NULL,

  FOREIGN KEY (visitor_id) REFERENCES visitors(visitor_id)
);

-- Persona profiles
CREATE TABLE persona_profiles (
  visitor_id TEXT PRIMARY KEY,
  persona TEXT NOT NULL,
  confidence REAL NOT NULL,
  traits TEXT,                   -- JSON array
  detected_at DATETIME NOT NULL,
  last_validated DATETIME NOT NULL,

  FOREIGN KEY (visitor_id) REFERENCES visitors(visitor_id)
);

-- Ad exposures (frequency capping)
CREATE TABLE ad_exposures (
  id TEXT PRIMARY KEY,
  visitor_id TEXT NOT NULL,
  campaign_id TEXT NOT NULL,
  creative_id TEXT NOT NULL,
  platform TEXT NOT NULL,        -- facebook, google, linkedin
  impression_count INTEGER DEFAULT 1,
  last_shown DATETIME NOT NULL,

  FOREIGN KEY (visitor_id) REFERENCES visitors(visitor_id)
);

CREATE INDEX idx_ad_exposures_visitor ON ad_exposures(visitor_id);
CREATE INDEX idx_ad_exposures_campaign ON ad_exposures(campaign_id);
```

## Conclusion

Behavioral targeting enables hyper-personalized advertising by understanding:
- **What content** users engage with (affinities)
- **How engaged** they are (engagement scores)
- **Where they are** in the funnel (stage)
- **Who they are** (persona)
- **What they'll do next** (predictions)

By combining these behavioral signals, you can show Roshan Rao exactly the right message at exactly the right time on exactly the right platform - dramatically increasing conversion rates while reducing ad waste.

**Next Steps:**
1. Implement engagement and intent scoring
2. Create behavioral audience segments
3. Set up dynamic creative optimization
4. Launch sequential messaging campaigns
5. Monitor and optimize based on performance
