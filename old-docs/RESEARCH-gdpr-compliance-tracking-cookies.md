# RESEARCH: GDPR-Compliant Comprehensive Visitor Tracking with Cookies

## Overview

This document outlines a comprehensive visitor tracking strategy similar to Google Analytics, Meta Pixel, and other enterprise analytics platforms. This approach collects extensive behavioral, technical, and contextual data while maintaining **full GDPR compliance** through explicit consent and robust privacy controls.

## Executive Summary

**Goal:** Track everything possible about visitors (behavior, device, location, interests, engagement) while remaining GDPR-compliant.

**Strategy:**
- Request explicit consent via granular cookie banner
- Use persistent first-party cookies for visitor identification
- Collect comprehensive behavioral and technical data
- Implement full data subject rights (access, deletion, portability)
- Provide transparent privacy controls
- Auto-expire data after defined retention periods

**Key Difference from Basic Tracking:** This approach treats tracking like a service that users consent to, similar to how Google Analytics operates under GDPR.

## Legal Framework

### GDPR Compliance for Comprehensive Tracking

**Legal Basis:** Consent (Article 6(1)(a) + Article 9(2)(a) for special categories)

**Requirements:**
1. ✅ **Freely given** - Users can refuse without consequences
2. ✅ **Specific** - Separate consent for different purposes
3. ✅ **Informed** - Clear explanation of what's collected
4. ✅ **Unambiguous** - Explicit opt-in action required
5. ✅ **Withdrawable** - Easy to revoke consent anytime

**Granular Consent Categories:**

```typescript
interface ConsentCategories {
  necessary: boolean;           // Always true (session management, security)
  functional: boolean;          // Enhanced features (preferences, personalization)
  analytics: boolean;           // Usage tracking, heatmaps, funnels
  advertising: boolean;         // Ad targeting, conversion tracking
  personalization: boolean;     // Content recommendations, A/B testing
  social: boolean;             // Social media integration, sharing
}
```

### ePrivacy Directive Compliance

The ePrivacy Directive (Cookie Law) requires:
- Cookie consent before placement (except strictly necessary)
- Clear information about cookie purposes
- Easy way to refuse or withdraw consent
- No cookie walls (blocking access if cookies refused)

## Comprehensive Tracking Architecture

### Cookie Strategy

#### First-Party Cookies (Recommended)

```typescript
interface TrackingCookies {
  // Visitor Identification (365 days)
  _vid: string;                 // Visitor ID (persistent)
  _sid: string;                 // Session ID (24 hours)
  _fid: string;                 // First visit ID (permanent)

  // Consent Management (365 days)
  _consent: string;             // Consent preferences (JSON)
  _consent_version: string;     // Privacy policy version
  _consent_timestamp: string;   // When consent was given

  // Attribution Tracking (90 days)
  _utm_source: string;          // Traffic source
  _utm_medium: string;          // Marketing medium
  _utm_campaign: string;        // Campaign name
  _utm_term: string;            // Keyword
  _utm_content: string;         // Ad variant
  _referrer: string;            // Original referrer

  // Behavioral Tracking (90 days)
  _last_visit: string;          // Last visit timestamp
  _visit_count: number;         // Total visits
  _page_views: number;          // Total page views
  _session_start: string;       // Current session start

  // Engagement Tracking (90 days)
  _scroll_depth: number;        // Max scroll percentage
  _time_on_site: number;        // Total seconds
  _interactions: number;        // Click/interaction count

  // Conversion Tracking (90 days)
  _goals: string;               // Completed goals (JSON array)
  _conversions: string;         // Conversion events (JSON array)

  // Personalization (365 days)
  _preferences: string;         // User preferences (JSON)
  _segments: string;            // Audience segments (JSON array)
  _experiments: string;         // A/B test variants (JSON)

  // Technical (Session)
  _device_id: string;           // Device fingerprint hash
  _browser_id: string;          // Browser fingerprint hash
}
```

**Cookie Configuration:**
```typescript
const cookieOptions = {
  domain: '.yourdomain.com',    // Subdomain-wide
  path: '/',
  secure: true,                 // HTTPS only
  sameSite: 'Lax',             // Balance security/functionality
  httpOnly: false,              // Allow JavaScript access for tracking
};
```

#### Third-Party Integration Cookies

For Meta Pixel, Google Ads, LinkedIn Insight, etc.:

```typescript
interface ThirdPartyPixels {
  // Facebook/Meta Pixel
  _fbp: string;                 // Facebook browser ID
  _fbc: string;                 // Facebook click ID

  // Google Analytics 4
  _ga: string;                  // Google Analytics client ID
  _ga_CONTAINER_ID: string;     // GA4 container-specific

  // Google Ads
  _gcl_aw: string;             // Google Ads click ID
  _gcl_dc: string;             // DoubleClick click ID

  // LinkedIn Insight
  li_fat_id: string;           // LinkedIn first-party ID
  UserMatchHistory: string;     // LinkedIn user match

  // Twitter/X
  muc_ads: string;             // Twitter Ads conversion tracking
}
```

### Data Collection Framework

#### 1. Visitor Identity Data

```typescript
interface VisitorIdentity {
  // Core Identity
  visitorId: string;            // Persistent visitor ID (cookie-based)
  sessionId: string;            // Current session ID
  userId?: string;              // If authenticated

  // Device Fingerprint
  deviceFingerprint: {
    hash: string;               // Hashed fingerprint
    userAgent: string;
    platform: string;           // Windows, macOS, Linux, iOS, Android
    vendor: string;             // Browser vendor
    language: string;
    languages: string[];        // Preferred languages
    screenResolution: string;   // e.g., "1920x1080"
    screenOrientation: string;  // portrait/landscape
    colorDepth: number;
    pixelRatio: number;
    timezone: string;
    timezoneOffset: number;
    hardwareConcurrency: number; // CPU cores
    deviceMemory?: number;       // RAM in GB (if available)
    doNotTrack: boolean;
    cookiesEnabled: boolean;
    storageEnabled: boolean;
    touchSupport: boolean;
    maxTouchPoints: number;
  };

  // Network Information
  connection?: {
    effectiveType: string;      // 4g, 3g, 2g, slow-2g
    downlink?: number;          // Mbps
    rtt?: number;               // Round trip time (ms)
    saveData: boolean;          // Data saver mode
  };

  // Location (with consent)
  geolocation?: {
    country: string;
    region: string;
    city: string;
    postalCode?: string;
    latitude?: number;          // If precise location granted
    longitude?: number;
    accuracy?: number;
    ipAddress: string;          // Hashed/anonymized
  };
}
```

#### 2. Behavioral Data

```typescript
interface BehavioralData {
  // Page Views
  pageViews: Array<{
    url: string;
    title: string;
    referrer: string;
    timestamp: Date;
    timeOnPage: number;         // Seconds
    scrollDepth: number;        // Max % scrolled
    exitPage: boolean;
  }>;

  // Interactions
  interactions: Array<{
    type: 'click' | 'hover' | 'scroll' | 'form' | 'video' | 'download';
    element: string;            // CSS selector or element ID
    elementText?: string;       // Button text, link text
    position?: { x: number; y: number };
    timestamp: Date;
  }>;

  // Form Interactions
  formAnalytics: Array<{
    formId: string;
    action: 'start' | 'field_interact' | 'submit' | 'abandon';
    fieldName?: string;
    timestamp: Date;
    completionTime?: number;    // Seconds to complete
  }>;

  // Search Behavior
  searches: Array<{
    query: string;
    resultsCount: number;
    clickedResult?: string;
    timestamp: Date;
  }>;

  // Video Engagement
  videoEvents: Array<{
    videoId: string;
    action: 'play' | 'pause' | 'complete' | 'seek';
    position: number;           // Seconds
    timestamp: Date;
  }>;

  // Downloads
  downloads: Array<{
    fileName: string;
    fileType: string;
    fileSize: number;
    url: string;
    timestamp: Date;
  }>;

  // Outbound Links
  outboundClicks: Array<{
    url: string;
    linkText: string;
    timestamp: Date;
  }>;
}
```

#### 3. Session Data

```typescript
interface SessionData {
  sessionId: string;
  visitorId: string;

  // Session Metadata
  sessionStart: Date;
  sessionEnd?: Date;
  sessionDuration: number;      // Seconds
  isNewVisitor: boolean;
  isReturningVisitor: boolean;
  daysSinceLastVisit?: number;
  totalVisitCount: number;

  // Entry/Exit
  landingPage: string;
  exitPage?: string;
  referrer: string;

  // Attribution
  utm: {
    source?: string;            // google, facebook, email
    medium?: string;            // cpc, organic, social, email
    campaign?: string;          // summer-sale-2025
    term?: string;              // keyword
    content?: string;           // ad-variant-a
  };

  // Engagement Metrics
  pageViewCount: number;
  interactionCount: number;
  maxScrollDepth: number;
  avgTimePerPage: number;
  bounceRate: boolean;          // Single page, <30s

  // Device Context
  device: {
    type: 'desktop' | 'mobile' | 'tablet';
    brand?: string;             // Apple, Samsung, etc.
    model?: string;
    os: string;
    osVersion: string;
    browser: string;
    browserVersion: string;
  };

  // Geographic
  location: {
    country: string;
    region: string;
    city: string;
    timezone: string;
  };
}
```

#### 4. Conversion & Goal Tracking

```typescript
interface ConversionData {
  // Goals
  goals: Array<{
    goalId: string;
    goalName: string;           // newsletter_signup, video_watched, etc.
    goalValue?: number;         // Monetary value
    timestamp: Date;
    pageUrl: string;
  }>;

  // E-commerce Events
  ecommerce?: {
    transactions: Array<{
      transactionId: string;
      revenue: number;
      tax: number;
      shipping: number;
      currency: string;
      products: Array<{
        productId: string;
        name: string;
        category: string;
        price: number;
        quantity: number;
        variant?: string;
      }>;
      timestamp: Date;
    }>;

    // Shopping Behavior
    productViews: Array<{
      productId: string;
      name: string;
      category: string;
      price: number;
      timestamp: Date;
    }>;

    addToCart: Array<{
      productId: string;
      quantity: number;
      timestamp: Date;
    }>;

    removeFromCart: Array<{
      productId: string;
      timestamp: Date;
    }>;

    checkoutSteps: Array<{
      step: number;
      stepName: string;
      timestamp: Date;
    }>;
  };

  // Lead Generation
  leads: Array<{
    leadId: string;
    leadSource: string;
    formId: string;
    leadScore?: number;
    timestamp: Date;
  }>;
}
```

#### 5. User Segments & Personalization

```typescript
interface UserSegmentation {
  // Behavioral Segments
  segments: Array<{
    segmentId: string;
    segmentName: string;        // 'high-value', 'engaged', 'at-risk'
    criteria: string;
    enteredAt: Date;
    exitedAt?: Date;
  }>;

  // Audience Characteristics
  characteristics: {
    lifetimeValue?: number;
    engagementScore: number;    // 0-100
    recencyScore: number;       // Days since last visit
    frequencyScore: number;     // Visits per month
    interests: string[];        // Inferred from content viewed
    contentPreferences: string[]; // Video, articles, podcasts
    devicePreference: 'mobile' | 'desktop' | 'mixed';
  };

  // A/B Testing
  experiments: Array<{
    experimentId: string;
    experimentName: string;
    variant: string;            // 'control', 'variant-a', 'variant-b'
    assignedAt: Date;
  }>;

  // Predicted Behaviors (ML-based)
  predictions?: {
    conversionProbability: number; // 0-1
    churnRisk: number;          // 0-1
    nextBestAction?: string;
    recommendedContent: string[];
  };
}
```

#### 6. Technical Performance Data

```typescript
interface PerformanceData {
  // Page Performance
  pagePerformance: {
    url: string;
    metrics: {
      // Core Web Vitals
      LCP: number;              // Largest Contentful Paint (ms)
      FID: number;              // First Input Delay (ms)
      CLS: number;              // Cumulative Layout Shift (score)

      // Other metrics
      TTFB: number;             // Time to First Byte (ms)
      FCP: number;              // First Contentful Paint (ms)
      domContentLoaded: number; // (ms)
      loadComplete: number;     // (ms)

      // Resource loading
      resourceCount: number;
      resourceSize: number;     // Bytes
      resourceDuration: number; // (ms)
    };
    timestamp: Date;
  };

  // JavaScript Errors
  errors: Array<{
    message: string;
    stack?: string;
    url: string;
    lineNumber?: number;
    columnNumber?: number;
    timestamp: Date;
  }>;

  // API Performance
  apiCalls: Array<{
    endpoint: string;
    method: string;
    duration: number;           // (ms)
    statusCode: number;
    timestamp: Date;
  }>;
}
```

### Database Schema

```sql
-- Visitors Table
CREATE TABLE visitors (
  id TEXT PRIMARY KEY,              -- vis_ULID
  visitor_id TEXT UNIQUE NOT NULL,  -- Cookie-based persistent ID
  first_visit DATETIME NOT NULL,
  last_visit DATETIME NOT NULL,
  total_visits INTEGER DEFAULT 1,
  total_page_views INTEGER DEFAULT 0,
  total_time_on_site INTEGER DEFAULT 0,

  -- Consent
  consent_given BOOLEAN NOT NULL,
  consent_categories TEXT NOT NULL, -- JSON: {analytics: true, advertising: true, ...}
  consent_timestamp DATETIME,
  consent_version TEXT,

  -- Device fingerprint (hashed)
  device_fingerprint_hash TEXT,

  -- Demographics (from geolocation)
  country TEXT,
  region TEXT,
  city TEXT,
  timezone TEXT,

  -- Segmentation
  segments TEXT,                    -- JSON array
  engagement_score INTEGER,
  lifetime_value REAL,

  -- Privacy
  anonymized BOOLEAN DEFAULT FALSE,
  deletion_requested BOOLEAN DEFAULT FALSE,
  data_export_count INTEGER DEFAULT 0,

  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME                -- Auto-delete after 24 months
);

-- Sessions Table
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,              -- ses_ULID
  visitor_id TEXT NOT NULL,
  session_id TEXT UNIQUE NOT NULL,  -- Cookie-based

  -- Timing
  session_start DATETIME NOT NULL,
  session_end DATETIME,
  session_duration INTEGER,         -- Seconds

  -- Entry/Exit
  landing_page TEXT,
  exit_page TEXT,
  referrer TEXT,

  -- Attribution
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_term TEXT,
  utm_content TEXT,

  -- Engagement
  page_view_count INTEGER DEFAULT 0,
  interaction_count INTEGER DEFAULT 0,
  max_scroll_depth INTEGER DEFAULT 0,
  bounce BOOLEAN DEFAULT FALSE,

  -- Device
  device_type TEXT,                 -- desktop/mobile/tablet
  os TEXT,
  os_version TEXT,
  browser TEXT,
  browser_version TEXT,
  screen_resolution TEXT,

  -- Location
  ip_hash TEXT,                     -- Anonymized
  country TEXT,
  region TEXT,
  city TEXT,

  -- Flags
  is_new_visitor BOOLEAN DEFAULT FALSE,
  is_returning_visitor BOOLEAN DEFAULT FALSE,

  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (visitor_id) REFERENCES visitors(visitor_id)
);

-- Page Views Table
CREATE TABLE page_views (
  id TEXT PRIMARY KEY,              -- pv_ULID
  session_id TEXT NOT NULL,
  visitor_id TEXT NOT NULL,

  url TEXT NOT NULL,
  title TEXT,
  referrer TEXT,

  timestamp DATETIME NOT NULL,
  time_on_page INTEGER,             -- Seconds
  scroll_depth INTEGER,             -- Percentage
  exit_page BOOLEAN DEFAULT FALSE,

  -- Performance
  lcp INTEGER,                      -- Largest Contentful Paint (ms)
  fid INTEGER,                      -- First Input Delay (ms)
  cls REAL,                         -- Cumulative Layout Shift

  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (session_id) REFERENCES sessions(session_id),
  FOREIGN KEY (visitor_id) REFERENCES visitors(visitor_id)
);

-- Interactions Table
CREATE TABLE interactions (
  id TEXT PRIMARY KEY,              -- int_ULID
  session_id TEXT NOT NULL,
  visitor_id TEXT NOT NULL,
  page_url TEXT NOT NULL,

  interaction_type TEXT NOT NULL,   -- click, hover, scroll, form, video, download
  element_selector TEXT,
  element_text TEXT,
  position_x INTEGER,
  position_y INTEGER,

  metadata TEXT,                    -- JSON for type-specific data
  timestamp DATETIME NOT NULL,

  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (session_id) REFERENCES sessions(session_id),
  FOREIGN KEY (visitor_id) REFERENCES visitors(visitor_id)
);

-- Goals Table
CREATE TABLE goals (
  id TEXT PRIMARY KEY,              -- goa_ULID
  goal_name TEXT UNIQUE NOT NULL,
  goal_type TEXT NOT NULL,          -- conversion, engagement, revenue
  goal_value REAL,
  active BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Goal Conversions Table
CREATE TABLE goal_conversions (
  id TEXT PRIMARY KEY,              -- gcv_ULID
  goal_id TEXT NOT NULL,
  visitor_id TEXT NOT NULL,
  session_id TEXT NOT NULL,

  page_url TEXT,
  timestamp DATETIME NOT NULL,

  -- Attribution
  days_to_conversion INTEGER,
  touchpoints_count INTEGER,

  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (goal_id) REFERENCES goals(id),
  FOREIGN KEY (visitor_id) REFERENCES visitors(visitor_id),
  FOREIGN KEY (session_id) REFERENCES sessions(session_id)
);

-- Ecommerce Transactions Table
CREATE TABLE ecommerce_transactions (
  id TEXT PRIMARY KEY,              -- txn_ULID
  transaction_id TEXT UNIQUE NOT NULL,
  visitor_id TEXT NOT NULL,
  session_id TEXT NOT NULL,

  revenue REAL NOT NULL,
  tax REAL DEFAULT 0,
  shipping REAL DEFAULT 0,
  currency TEXT DEFAULT 'USD',

  timestamp DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (visitor_id) REFERENCES visitors(visitor_id),
  FOREIGN KEY (session_id) REFERENCES sessions(session_id)
);

-- Ecommerce Products Table
CREATE TABLE ecommerce_products (
  id TEXT PRIMARY KEY,              -- prd_ULID
  transaction_id TEXT NOT NULL,

  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  product_category TEXT,
  product_price REAL NOT NULL,
  product_quantity INTEGER NOT NULL,
  product_variant TEXT,

  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (transaction_id) REFERENCES ecommerce_transactions(transaction_id)
);

-- User Segments Table
CREATE TABLE user_segments (
  id TEXT PRIMARY KEY,              -- seg_ULID
  segment_name TEXT UNIQUE NOT NULL,
  segment_criteria TEXT NOT NULL,   -- JSON with rules
  active BOOLEAN DEFAULT TRUE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Visitor Segments (Many-to-Many)
CREATE TABLE visitor_segments (
  visitor_id TEXT NOT NULL,
  segment_id TEXT NOT NULL,
  entered_at DATETIME NOT NULL,
  exited_at DATETIME,

  PRIMARY KEY (visitor_id, segment_id),
  FOREIGN KEY (visitor_id) REFERENCES visitors(visitor_id),
  FOREIGN KEY (segment_id) REFERENCES user_segments(id)
);

-- A/B Tests Table
CREATE TABLE experiments (
  id TEXT PRIMARY KEY,              -- exp_ULID
  experiment_name TEXT UNIQUE NOT NULL,
  variants TEXT NOT NULL,           -- JSON array of variant names
  active BOOLEAN DEFAULT TRUE,
  start_date DATETIME,
  end_date DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Experiment Assignments Table
CREATE TABLE experiment_assignments (
  visitor_id TEXT NOT NULL,
  experiment_id TEXT NOT NULL,
  variant TEXT NOT NULL,
  assigned_at DATETIME NOT NULL,

  PRIMARY KEY (visitor_id, experiment_id),
  FOREIGN KEY (visitor_id) REFERENCES visitors(visitor_id),
  FOREIGN KEY (experiment_id) REFERENCES experiments(id)
);

-- Consent Log (Audit Trail)
CREATE TABLE consent_log (
  id TEXT PRIMARY KEY,              -- csl_ULID
  visitor_id TEXT NOT NULL,

  action TEXT NOT NULL,             -- granted, updated, withdrawn
  consent_categories TEXT NOT NULL, -- JSON
  consent_version TEXT,
  ip_hash TEXT,
  user_agent TEXT,

  timestamp DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (visitor_id) REFERENCES visitors(visitor_id)
);

-- Data Access Log (GDPR Compliance)
CREATE TABLE data_access_log (
  id TEXT PRIMARY KEY,              -- dal_ULID
  visitor_id TEXT,

  access_type TEXT NOT NULL,        -- export, deletion, update
  requested_by TEXT,                -- email or user ID
  status TEXT NOT NULL,             -- pending, completed, failed

  request_timestamp DATETIME NOT NULL,
  completion_timestamp DATETIME,

  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_visitors_visitor_id ON visitors(visitor_id);
CREATE INDEX idx_sessions_visitor_id ON sessions(visitor_id);
CREATE INDEX idx_sessions_session_id ON sessions(session_id);
CREATE INDEX idx_page_views_session_id ON page_views(session_id);
CREATE INDEX idx_page_views_visitor_id ON page_views(visitor_id);
CREATE INDEX idx_interactions_session_id ON interactions(session_id);
CREATE INDEX idx_goal_conversions_visitor_id ON goal_conversions(visitor_id);
CREATE INDEX idx_visitor_segments_visitor_id ON visitor_segments(visitor_id);
```

## Implementation

### 1. Cookie Consent Banner (Granular)

```typescript
// Cookie consent modal component
class CookieConsentManager {
  private consentGiven: ConsentCategories | null = null;

  constructor() {
    this.loadConsent();
  }

  private loadConsent(): void {
    const stored = localStorage.getItem('tracking_consent');
    if (stored) {
      const data = JSON.parse(stored);
      this.consentGiven = data.categories;

      // Check if consent is still valid (< 12 months old)
      const consentDate = new Date(data.timestamp);
      const now = new Date();
      const monthsDiff = (now.getTime() - consentDate.getTime()) / (1000 * 60 * 60 * 24 * 30);

      if (monthsDiff > 12) {
        // Consent expired, ask again
        this.consentGiven = null;
        this.showBanner();
      }
    } else {
      this.showBanner();
    }
  }

  private showBanner(): void {
    // Show modal with granular options
    const banner = document.createElement('div');
    banner.className = 'cookie-consent-banner';
    banner.innerHTML = `
      <div class="consent-modal">
        <h2>Cookie Preferences</h2>
        <p>We use cookies to improve your experience and analyze site usage.</p>

        <div class="consent-options">
          <label>
            <input type="checkbox" checked disabled />
            <strong>Necessary</strong> - Required for site functionality
          </label>

          <label>
            <input type="checkbox" id="consent-functional" />
            <strong>Functional</strong> - Enhanced features and preferences
          </label>

          <label>
            <input type="checkbox" id="consent-analytics" />
            <strong>Analytics</strong> - Usage tracking and performance monitoring
          </label>

          <label>
            <input type="checkbox" id="consent-advertising" />
            <strong>Advertising</strong> - Personalized ads and conversion tracking
          </label>

          <label>
            <input type="checkbox" id="consent-personalization" />
            <strong>Personalization</strong> - Content recommendations and A/B testing
          </label>

          <label>
            <input type="checkbox" id="consent-social" />
            <strong>Social Media</strong> - Social sharing and embedded content
          </label>
        </div>

        <div class="consent-actions">
          <button id="accept-all">Accept All</button>
          <button id="accept-selected">Save Preferences</button>
          <button id="reject-all">Reject Non-Essential</button>
        </div>

        <p class="consent-links">
          <a href="/privacy-policy">Privacy Policy</a> |
          <a href="/cookie-policy">Cookie Policy</a>
        </p>
      </div>
    `;

    document.body.appendChild(banner);

    // Event listeners
    document.getElementById('accept-all')?.addEventListener('click', () => {
      this.saveConsent({
        necessary: true,
        functional: true,
        analytics: true,
        advertising: true,
        personalization: true,
        social: true,
      });
      banner.remove();
    });

    document.getElementById('accept-selected')?.addEventListener('click', () => {
      this.saveConsent({
        necessary: true,
        functional: (document.getElementById('consent-functional') as HTMLInputElement).checked,
        analytics: (document.getElementById('consent-analytics') as HTMLInputElement).checked,
        advertising: (document.getElementById('consent-advertising') as HTMLInputElement).checked,
        personalization: (document.getElementById('consent-personalization') as HTMLInputElement).checked,
        social: (document.getElementById('consent-social') as HTMLInputElement).checked,
      });
      banner.remove();
    });

    document.getElementById('reject-all')?.addEventListener('click', () => {
      this.saveConsent({
        necessary: true,
        functional: false,
        analytics: false,
        advertising: false,
        personalization: false,
        social: false,
      });
      banner.remove();
    });
  }

  private saveConsent(categories: ConsentCategories): void {
    const consentData = {
      categories,
      timestamp: new Date().toISOString(),
      version: '1.0',  // Privacy policy version
    };

    localStorage.setItem('tracking_consent', JSON.stringify(consentData));
    this.consentGiven = categories;

    // Initialize tracking based on consent
    this.initializeTracking();

    // Log consent to backend
    this.logConsent(categories);
  }

  private async logConsent(categories: ConsentCategories): Promise<void> {
    await fetch('/api/track/consent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'granted',
        categories,
        version: '1.0',
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private initializeTracking(): void {
    if (this.consentGiven) {
      // Initialize tracking scripts based on consent
      if (this.consentGiven.analytics) {
        this.initializeAnalytics();
      }
      if (this.consentGiven.advertising) {
        this.initializeAdvertising();
      }
      if (this.consentGiven.personalization) {
        this.initializePersonalization();
      }
      if (this.consentGiven.social) {
        this.initializeSocial();
      }
    }
  }

  private initializeAnalytics(): void {
    // Initialize comprehensive tracking
    window.tracker = new ComprehensiveTracker();
  }

  private initializeAdvertising(): void {
    // Load Meta Pixel, Google Ads, etc.
    this.loadScript('https://connect.facebook.net/en_US/fbevents.js', () => {
      (window as any).fbq('init', 'YOUR_PIXEL_ID');
    });

    this.loadScript('https://www.googletagmanager.com/gtag/js?id=YOUR_GA_ID', () => {
      (window as any).gtag('config', 'YOUR_GA_ID');
    });
  }

  private initializePersonalization(): void {
    // Initialize A/B testing, recommendations
  }

  private initializeSocial(): void {
    // Load social sharing scripts
  }

  private loadScript(src: string, callback: () => void): void {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = callback;
    document.head.appendChild(script);
  }

  public getConsent(): ConsentCategories | null {
    return this.consentGiven;
  }

  public hasConsent(category: keyof ConsentCategories): boolean {
    return this.consentGiven?.[category] || false;
  }

  public updateConsent(categories: ConsentCategories): void {
    this.saveConsent(categories);
  }

  public withdrawConsent(): void {
    this.saveConsent({
      necessary: true,
      functional: false,
      analytics: false,
      advertising: false,
      personalization: false,
      social: false,
    });

    // Clear all tracking cookies
    this.clearTrackingCookies();

    // Log withdrawal
    fetch('/api/track/consent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'withdrawn',
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private clearTrackingCookies(): void {
    // Remove all tracking cookies
    const cookies = document.cookie.split(';');
    for (const cookie of cookies) {
      const name = cookie.split('=')[0].trim();
      if (name.startsWith('_')) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
      }
    }
  }
}
```

### 2. Comprehensive Tracking SDK

```typescript
class ComprehensiveTracker {
  private visitorId: string;
  private sessionId: string;
  private consent: ConsentCategories;
  private queue: Array<any> = [];
  private isInitialized: boolean = false;

  constructor() {
    this.consent = this.getConsent();
    this.visitorId = this.getOrCreateVisitorId();
    this.sessionId = this.getOrCreateSessionId();

    this.initialize();
  }

  private getConsent(): ConsentCategories {
    const stored = localStorage.getItem('tracking_consent');
    if (stored) {
      return JSON.parse(stored).categories;
    }
    return {
      necessary: true,
      functional: false,
      analytics: false,
      advertising: false,
      personalization: false,
      social: false,
    };
  }

  private getOrCreateVisitorId(): string {
    let visitorId = this.getCookie('_vid');
    if (!visitorId) {
      visitorId = this.generateId('vis');
      this.setCookie('_vid', visitorId, 365);  // 1 year
    }
    return visitorId;
  }

  private getOrCreateSessionId(): string {
    let sessionId = this.getCookie('_sid');
    if (!sessionId) {
      sessionId = this.generateId('ses');
      this.setCookie('_sid', sessionId, 1);  // 24 hours

      // Mark session start
      this.setCookie('_session_start', Date.now().toString(), 1);
    }
    return sessionId;
  }

  private generateId(prefix: string): string {
    // Use ULID or UUID
    return `${prefix}_${this.ulid()}`;
  }

  private ulid(): string {
    // Simplified ULID generation
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 15);
    return timestamp + random;
  }

  private getCookie(name: string): string | null {
    const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
    return match ? match[2] : null;
  }

  private setCookie(name: string, value: string, days: number): void {
    const expires = new Date();
    expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${value}; expires=${expires.toUTCString()}; path=/; secure; samesite=lax`;
  }

  private async initialize(): Promise<void> {
    if (!this.consent.analytics && !this.consent.advertising) {
      console.log('[Tracker] Analytics consent not given');
      return;
    }

    // Collect device fingerprint
    const fingerprint = await this.collectFingerprint();

    // Register session
    await this.registerSession(fingerprint);

    // Set up tracking listeners
    this.setupEventListeners();

    // Track initial page view
    this.trackPageView();

    // Process queued events
    this.isInitialized = true;
    this.processQueue();
  }

  private async collectFingerprint(): Promise<any> {
    const connection = (navigator as any).connection || {};

    return {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      vendor: navigator.vendor,
      language: navigator.language,
      languages: navigator.languages,
      screenResolution: `${screen.width}x${screen.height}`,
      screenOrientation: screen.orientation?.type || 'unknown',
      colorDepth: screen.colorDepth,
      pixelRatio: window.devicePixelRatio,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      timezoneOffset: new Date().getTimezoneOffset(),
      hardwareConcurrency: navigator.hardwareConcurrency,
      deviceMemory: (navigator as any).deviceMemory,
      doNotTrack: navigator.doNotTrack === '1',
      cookiesEnabled: navigator.cookieEnabled,
      touchSupport: 'ontouchstart' in window,
      maxTouchPoints: navigator.maxTouchPoints,
      connection: {
        effectiveType: connection.effectiveType,
        downlink: connection.downlink,
        rtt: connection.rtt,
        saveData: connection.saveData,
      },
    };
  }

  private async registerSession(fingerprint: any): Promise<void> {
    // Detect if new or returning visitor
    const firstVisit = this.getCookie('_fid');
    const isNewVisitor = !firstVisit;

    if (isNewVisitor) {
      this.setCookie('_fid', this.visitorId, 365 * 10);  // 10 years
    }

    // Get attribution data
    const utm = this.getUTMParameters();

    // Get device info
    const device = this.getDeviceInfo();

    await fetch('/api/track/session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Tracking-Consent': 'true',
      },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        isNewVisitor,
        fingerprint,
        utm,
        device,
        landingPage: window.location.href,
        referrer: document.referrer,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private getUTMParameters(): any {
    const params = new URLSearchParams(window.location.search);
    const utm = {
      source: params.get('utm_source'),
      medium: params.get('utm_medium'),
      campaign: params.get('utm_campaign'),
      term: params.get('utm_term'),
      content: params.get('utm_content'),
    };

    // Store in cookies for attribution
    if (utm.source) {
      this.setCookie('_utm_source', utm.source, 90);
      this.setCookie('_utm_medium', utm.medium || '', 90);
      this.setCookie('_utm_campaign', utm.campaign || '', 90);
      this.setCookie('_utm_term', utm.term || '', 90);
      this.setCookie('_utm_content', utm.content || '', 90);
    }

    return utm;
  }

  private getDeviceInfo(): any {
    const ua = navigator.userAgent;

    // Simple device detection
    let deviceType = 'desktop';
    if (/Mobile|Android|iPhone/i.test(ua)) deviceType = 'mobile';
    if (/iPad|Tablet/i.test(ua)) deviceType = 'tablet';

    // Browser detection
    let browser = 'unknown';
    if (ua.includes('Chrome')) browser = 'Chrome';
    else if (ua.includes('Safari')) browser = 'Safari';
    else if (ua.includes('Firefox')) browser = 'Firefox';
    else if (ua.includes('Edge')) browser = 'Edge';

    // OS detection
    let os = 'unknown';
    if (ua.includes('Windows')) os = 'Windows';
    else if (ua.includes('Mac')) os = 'macOS';
    else if (ua.includes('Linux')) os = 'Linux';
    else if (ua.includes('Android')) os = 'Android';
    else if (ua.includes('iOS')) os = 'iOS';

    return {
      type: deviceType,
      browser,
      os,
      userAgent: ua,
    };
  }

  private setupEventListeners(): void {
    // Page visibility (for time on page)
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.trackPageExit();
      }
    });

    // Scroll tracking
    let maxScrollDepth = 0;
    window.addEventListener('scroll', () => {
      const scrollDepth = Math.round(
        (window.scrollY + window.innerHeight) / document.body.scrollHeight * 100
      );
      if (scrollDepth > maxScrollDepth) {
        maxScrollDepth = scrollDepth;
        this.trackScroll(scrollDepth);
      }
    });

    // Click tracking
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      this.trackInteraction('click', target, e);
    });

    // Form tracking
    document.querySelectorAll('form').forEach(form => {
      form.addEventListener('submit', (e) => {
        this.trackFormSubmit(form);
      });

      form.querySelectorAll('input, textarea, select').forEach(field => {
        field.addEventListener('focus', () => {
          this.trackFormInteraction(form, 'field_interact', field);
        });
      });
    });

    // Performance monitoring
    window.addEventListener('load', () => {
      this.trackPerformance();
    });

    // Error tracking
    window.addEventListener('error', (e) => {
      this.trackError(e);
    });
  }

  public trackPageView(url?: string): void {
    if (!this.consent.analytics) return;

    const event = {
      type: 'pageview',
      visitorId: this.visitorId,
      sessionId: this.sessionId,
      url: url || window.location.href,
      title: document.title,
      referrer: document.referrer,
      timestamp: new Date().toISOString(),
    };

    this.sendEvent(event);
  }

  private trackPageExit(): void {
    if (!this.consent.analytics) return;

    // Calculate time on page
    const sessionStart = parseInt(this.getCookie('_session_start') || '0');
    const timeOnPage = Math.floor((Date.now() - sessionStart) / 1000);

    this.sendEvent({
      type: 'page_exit',
      visitorId: this.visitorId,
      sessionId: this.sessionId,
      url: window.location.href,
      timeOnPage,
      timestamp: new Date().toISOString(),
    });
  }

  private trackScroll(depth: number): void {
    if (!this.consent.analytics) return;

    this.sendEvent({
      type: 'scroll',
      visitorId: this.visitorId,
      sessionId: this.sessionId,
      url: window.location.href,
      scrollDepth: depth,
      timestamp: new Date().toISOString(),
    });
  }

  private trackInteraction(type: string, element: HTMLElement, event: any): void {
    if (!this.consent.analytics) return;

    const selector = this.getElementSelector(element);
    const text = element.textContent?.substring(0, 100);

    this.sendEvent({
      type: 'interaction',
      visitorId: this.visitorId,
      sessionId: this.sessionId,
      url: window.location.href,
      interactionType: type,
      element: selector,
      elementText: text,
      position: { x: event.clientX, y: event.clientY },
      timestamp: new Date().toISOString(),
    });
  }

  private trackFormSubmit(form: HTMLFormElement): void {
    if (!this.consent.analytics) return;

    this.sendEvent({
      type: 'form_submit',
      visitorId: this.visitorId,
      sessionId: this.sessionId,
      url: window.location.href,
      formId: form.id || form.name || 'unknown',
      timestamp: new Date().toISOString(),
    });
  }

  private trackFormInteraction(form: HTMLFormElement, action: string, field: any): void {
    if (!this.consent.analytics) return;

    this.sendEvent({
      type: 'form_interaction',
      visitorId: this.visitorId,
      sessionId: this.sessionId,
      url: window.location.href,
      formId: form.id || form.name || 'unknown',
      action,
      fieldName: field.name || field.id,
      timestamp: new Date().toISOString(),
    });
  }

  private trackPerformance(): void {
    if (!this.consent.analytics) return;

    const perfData = performance.getEntriesByType('navigation')[0] as any;
    if (!perfData) return;

    // Core Web Vitals
    const lcp = performance.getEntriesByType('largest-contentful-paint')[0] as any;

    this.sendEvent({
      type: 'performance',
      visitorId: this.visitorId,
      sessionId: this.sessionId,
      url: window.location.href,
      metrics: {
        lcp: lcp?.renderTime || 0,
        fcp: perfData.responseStart,
        ttfb: perfData.responseStart - perfData.requestStart,
        domContentLoaded: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
        loadComplete: perfData.loadEventEnd - perfData.loadEventStart,
      },
      timestamp: new Date().toISOString(),
    });
  }

  private trackError(error: ErrorEvent): void {
    if (!this.consent.analytics) return;

    this.sendEvent({
      type: 'error',
      visitorId: this.visitorId,
      sessionId: this.sessionId,
      url: window.location.href,
      message: error.message,
      filename: error.filename,
      lineno: error.lineno,
      colno: error.colno,
      timestamp: new Date().toISOString(),
    });
  }

  public trackGoal(goalName: string, goalValue?: number): void {
    if (!this.consent.analytics) return;

    this.sendEvent({
      type: 'goal',
      visitorId: this.visitorId,
      sessionId: this.sessionId,
      url: window.location.href,
      goalName,
      goalValue,
      timestamp: new Date().toISOString(),
    });
  }

  public trackEcommerce(transaction: any): void {
    if (!this.consent.analytics) return;

    this.sendEvent({
      type: 'ecommerce',
      visitorId: this.visitorId,
      sessionId: this.sessionId,
      transaction,
      timestamp: new Date().toISOString(),
    });
  }

  private getElementSelector(element: HTMLElement): string {
    if (element.id) return `#${element.id}`;
    if (element.className) return `.${element.className.split(' ')[0]}`;
    return element.tagName.toLowerCase();
  }

  private sendEvent(event: any): void {
    if (!this.isInitialized) {
      this.queue.push(event);
      return;
    }

    // Send to backend
    fetch('/api/track/event', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Tracking-Consent': 'true',
      },
      body: JSON.stringify(event),
      keepalive: true,  // Ensure events are sent even when page is closing
    }).catch(err => {
      console.error('[Tracker] Failed to send event:', err);
    });
  }

  private processQueue(): void {
    while (this.queue.length > 0) {
      const event = this.queue.shift();
      this.sendEvent(event);
    }
  }
}

// Initialize tracker
window.tracker = new ComprehensiveTracker();
```

### 3. Backend API Endpoints

```typescript
import express from 'express';
import Database from 'better-sqlite3';
import { ulid } from 'ulidx';

const app = express();
const db = new Database('vault/analytics.db');

// POST /api/track/consent
app.post('/api/track/consent', async (req, res) => {
  const { action, categories, version, timestamp } = req.body;
  const visitorId = req.cookies._vid;

  if (!visitorId) {
    return res.status(400).json({ error: 'Visitor ID required' });
  }

  // Log consent
  db.prepare(`
    INSERT INTO consent_log (id, visitor_id, action, consent_categories, consent_version, timestamp)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(
    ulid(),
    visitorId,
    action,
    JSON.stringify(categories),
    version,
    timestamp
  );

  // Update visitor record
  if (action === 'granted' || action === 'updated') {
    db.prepare(`
      INSERT INTO visitors (id, visitor_id, consent_given, consent_categories, consent_timestamp, consent_version, first_visit, last_visit)
      VALUES (?, ?, 1, ?, ?, ?, ?, ?)
      ON CONFLICT(visitor_id) DO UPDATE SET
        consent_categories = excluded.consent_categories,
        consent_timestamp = excluded.consent_timestamp,
        consent_version = excluded.consent_version,
        last_visit = excluded.last_visit
    `).run(
      ulid(),
      visitorId,
      JSON.stringify(categories),
      timestamp,
      version,
      timestamp,
      timestamp
    );
  }

  res.json({ success: true });
});

// POST /api/track/session
app.post('/api/track/session', async (req, res) => {
  if (!req.headers['x-tracking-consent']) {
    return res.status(403).json({ error: 'Consent required' });
  }

  const {
    visitorId,
    sessionId,
    isNewVisitor,
    fingerprint,
    utm,
    device,
    landingPage,
    referrer,
    timestamp
  } = req.body;

  // Hash fingerprint
  const fingerprintHash = hashData(fingerprint);

  // Anonymize IP
  const ipHash = anonymizeIP(req.ip);

  // Get geolocation from IP (using external service or database)
  const geo = await getGeolocation(req.ip);

  // Insert session
  db.prepare(`
    INSERT INTO sessions (
      id, visitor_id, session_id, session_start,
      landing_page, referrer,
      utm_source, utm_medium, utm_campaign, utm_term, utm_content,
      device_type, os, browser, screen_resolution,
      ip_hash, country, region, city,
      is_new_visitor, is_returning_visitor
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    ulid(),
    visitorId,
    sessionId,
    timestamp,
    landingPage,
    referrer,
    utm.source,
    utm.medium,
    utm.campaign,
    utm.term,
    utm.content,
    device.type,
    device.os,
    device.browser,
    fingerprint.screenResolution,
    ipHash,
    geo.country,
    geo.region,
    geo.city,
    isNewVisitor ? 1 : 0,
    isNewVisitor ? 0 : 1
  );

  // Update visitor
  db.prepare(`
    UPDATE visitors
    SET last_visit = ?,
        total_visits = total_visits + 1,
        device_fingerprint_hash = ?,
        country = ?,
        region = ?,
        city = ?,
        timezone = ?
    WHERE visitor_id = ?
  `).run(
    timestamp,
    fingerprintHash,
    geo.country,
    geo.region,
    geo.city,
    fingerprint.timezone,
    visitorId
  );

  res.json({ success: true });
});

// POST /api/track/event
app.post('/api/track/event', async (req, res) => {
  if (!req.headers['x-tracking-consent']) {
    return res.status(403).json({ error: 'Consent required' });
  }

  const event = req.body;

  switch (event.type) {
    case 'pageview':
      db.prepare(`
        INSERT INTO page_views (id, session_id, visitor_id, url, title, referrer, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        ulid(),
        event.sessionId,
        event.visitorId,
        event.url,
        event.title,
        event.referrer,
        event.timestamp
      );

      // Update session page view count
      db.prepare(`
        UPDATE sessions
        SET page_view_count = page_view_count + 1
        WHERE session_id = ?
      `).run(event.sessionId);

      // Update visitor page view count
      db.prepare(`
        UPDATE visitors
        SET total_page_views = total_page_views + 1
        WHERE visitor_id = ?
      `).run(event.visitorId);
      break;

    case 'interaction':
      db.prepare(`
        INSERT INTO interactions (
          id, session_id, visitor_id, page_url,
          interaction_type, element_selector, element_text, position_x, position_y, timestamp
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        ulid(),
        event.sessionId,
        event.visitorId,
        event.url,
        event.interactionType,
        event.element,
        event.elementText,
        event.position?.x,
        event.position?.y,
        event.timestamp
      );

      // Update session interaction count
      db.prepare(`
        UPDATE sessions
        SET interaction_count = interaction_count + 1
        WHERE session_id = ?
      `).run(event.sessionId);
      break;

    case 'goal':
      // Find or create goal
      let goal = db.prepare(`SELECT id FROM goals WHERE goal_name = ?`).get(event.goalName);
      if (!goal) {
        const goalId = ulid();
        db.prepare(`
          INSERT INTO goals (id, goal_name, goal_type)
          VALUES (?, ?, 'conversion')
        `).run(goalId, event.goalName);
        goal = { id: goalId };
      }

      // Record conversion
      db.prepare(`
        INSERT INTO goal_conversions (id, goal_id, visitor_id, session_id, page_url, timestamp)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(
        ulid(),
        goal.id,
        event.visitorId,
        event.sessionId,
        event.url,
        event.timestamp
      );
      break;

    case 'ecommerce':
      // Insert transaction
      const txnId = ulid();
      db.prepare(`
        INSERT INTO ecommerce_transactions (
          id, transaction_id, visitor_id, session_id,
          revenue, tax, shipping, currency, timestamp
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        txnId,
        event.transaction.transactionId,
        event.visitorId,
        event.sessionId,
        event.transaction.revenue,
        event.transaction.tax || 0,
        event.transaction.shipping || 0,
        event.transaction.currency || 'USD',
        event.timestamp
      );

      // Insert products
      for (const product of event.transaction.products) {
        db.prepare(`
          INSERT INTO ecommerce_products (
            id, transaction_id, product_id, product_name, product_category,
            product_price, product_quantity, product_variant
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          ulid(),
          event.transaction.transactionId,
          product.productId,
          product.name,
          product.category,
          product.price,
          product.quantity,
          product.variant
        );
      }

      // Update visitor lifetime value
      db.prepare(`
        UPDATE visitors
        SET lifetime_value = COALESCE(lifetime_value, 0) + ?
        WHERE visitor_id = ?
      `).run(event.transaction.revenue, event.visitorId);
      break;

    // Handle other event types...
  }

  res.json({ success: true });
});

// GDPR Data Subject Rights

// GET /api/privacy/export
app.get('/api/privacy/export', async (req, res) => {
  const visitorId = req.query.visitorId as string;

  if (!visitorId) {
    return res.status(400).json({ error: 'Visitor ID required' });
  }

  // Collect all visitor data
  const visitor = db.prepare(`SELECT * FROM visitors WHERE visitor_id = ?`).get(visitorId);
  const sessions = db.prepare(`SELECT * FROM sessions WHERE visitor_id = ?`).all(visitorId);
  const pageViews = db.prepare(`SELECT * FROM page_views WHERE visitor_id = ?`).all(visitorId);
  const interactions = db.prepare(`SELECT * FROM interactions WHERE visitor_id = ?`).all(visitorId);
  const goals = db.prepare(`SELECT * FROM goal_conversions WHERE visitor_id = ?`).all(visitorId);

  const exportData = {
    visitor,
    sessions,
    pageViews,
    interactions,
    goals,
    exportedAt: new Date().toISOString(),
  };

  // Log export request
  db.prepare(`
    INSERT INTO data_access_log (id, visitor_id, access_type, status, request_timestamp, completion_timestamp)
    VALUES (?, ?, 'export', 'completed', ?, ?)
  `).run(ulid(), visitorId, new Date().toISOString(), new Date().toISOString());

  res.json(exportData);
});

// DELETE /api/privacy/delete
app.delete('/api/privacy/delete', async (req, res) => {
  const visitorId = req.body.visitorId;

  if (!visitorId) {
    return res.status(400).json({ error: 'Visitor ID required' });
  }

  // Log deletion request
  db.prepare(`
    INSERT INTO data_access_log (id, visitor_id, access_type, status, request_timestamp)
    VALUES (?, ?, 'deletion', 'pending', ?)
  `).run(ulid(), visitorId, new Date().toISOString());

  // Delete all visitor data
  db.prepare(`DELETE FROM page_views WHERE visitor_id = ?`).run(visitorId);
  db.prepare(`DELETE FROM interactions WHERE visitor_id = ?`).run(visitorId);
  db.prepare(`DELETE FROM goal_conversions WHERE visitor_id = ?`).run(visitorId);
  db.prepare(`DELETE FROM sessions WHERE visitor_id = ?`).run(visitorId);
  db.prepare(`DELETE FROM visitors WHERE visitor_id = ?`).run(visitorId);

  // Update log
  db.prepare(`
    UPDATE data_access_log
    SET status = 'completed', completion_timestamp = ?
    WHERE visitor_id = ? AND access_type = 'deletion' AND status = 'pending'
  `).run(new Date().toISOString(), visitorId);

  res.json({ success: true, message: 'All data deleted' });
});

// Helper functions
function hashData(data: any): string {
  const crypto = require('crypto');
  return crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex');
}

function anonymizeIP(ip: string): string {
  if (ip.includes(':')) {
    // IPv6 - keep first 48 bits
    return ip.split(':').slice(0, 3).join(':') + ':0000:0000:0000:0000';
  } else {
    // IPv4 - remove last octet
    return ip.split('.').slice(0, 3).join('.') + '.0';
  }
}

async function getGeolocation(ip: string): Promise<any> {
  // Use MaxMind GeoIP2, ip-api.com, or similar service
  // For demo purposes, return placeholder
  return {
    country: 'US',
    region: 'California',
    city: 'San Francisco',
  };
}

app.listen(9500, () => {
  console.log('Analytics API listening on port 9500');
});
```

### 4. Data Retention & Auto-Deletion

```typescript
// Cron job: Run daily at 2 AM
import cron from 'node-cron';

cron.schedule('0 2 * * *', () => {
  cleanupExpiredData();
});

function cleanupExpiredData() {
  console.log('[Cleanup] Starting data cleanup...');

  // Delete visitors older than 24 months
  const result1 = db.prepare(`
    DELETE FROM visitors
    WHERE last_visit < datetime('now', '-24 months')
  `).run();
  console.log(`[Cleanup] Deleted ${result1.changes} expired visitors`);

  // Delete sessions older than 24 months
  const result2 = db.prepare(`
    DELETE FROM sessions
    WHERE session_start < datetime('now', '-24 months')
  `).run();
  console.log(`[Cleanup] Deleted ${result2.changes} expired sessions`);

  // Delete orphaned page views
  const result3 = db.prepare(`
    DELETE FROM page_views
    WHERE session_id NOT IN (SELECT session_id FROM sessions)
  `).run();
  console.log(`[Cleanup] Deleted ${result3.changes} orphaned page views`);

  // Delete orphaned interactions
  const result4 = db.prepare(`
    DELETE FROM interactions
    WHERE session_id NOT IN (SELECT session_id FROM sessions)
  `).run();
  console.log(`[Cleanup] Deleted ${result4.changes} orphaned interactions`);

  console.log('[Cleanup] Data cleanup completed');
}
```

## Third-Party Integration Examples

### Meta Pixel

```typescript
// Load Meta Pixel with consent
if (consent.advertising) {
  !function(f,b,e,v,n,t,s)
  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
  n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];
  s.parentNode.insertBefore(t,s)}(window, document,'script',
  'https://connect.facebook.net/en_US/fbevents.js');

  fbq('init', 'YOUR_PIXEL_ID');
  fbq('track', 'PageView');

  // Track custom events
  fbq('track', 'Lead');
  fbq('track', 'Purchase', {
    value: 99.00,
    currency: 'USD',
  });
}
```

### Google Analytics 4

```typescript
// Load GA4 with consent
if (consent.analytics) {
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  // Configure consent mode
  gtag('consent', 'default', {
    'analytics_storage': consent.analytics ? 'granted' : 'denied',
    'ad_storage': consent.advertising ? 'granted' : 'denied',
    'personalization_storage': consent.personalization ? 'granted' : 'denied',
  });

  gtag('config', 'YOUR_GA4_ID', {
    'anonymize_ip': true,
    'allow_google_signals': consent.advertising,
    'allow_ad_personalization_signals': consent.advertising,
  });
}
```

### LinkedIn Insight Tag

```typescript
// Load LinkedIn Insight with consent
if (consent.advertising) {
  _linkedin_partner_id = "YOUR_PARTNER_ID";
  window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
  window._linkedin_data_partner_ids.push(_linkedin_partner_id);

  (function(l) {
    if (!l){window.lintrk = function(a,b){window.lintrk.q.push([a,b])};
    window.lintrk.q=[]}
    var s = document.getElementsByTagName("script")[0];
    var b = document.createElement("script");
    b.type = "text/javascript";b.async = true;
    b.src = "https://snap.licdn.com/li.lms-analytics/insight.min.js";
    s.parentNode.insertBefore(b, s);})(window.lintrk);
}
```

## Privacy Policy Template

```markdown
# Privacy Policy

Last Updated: [Date]

## Cookie Usage

We use cookies and similar tracking technologies to:
- Ensure essential site functionality (necessary cookies - always active)
- Analyze site usage and improve performance (analytics cookies)
- Personalize your experience and content (personalization cookies)
- Show relevant advertisements (advertising cookies)
- Enable social media features (social cookies)

### Cookie Categories

#### 1. Necessary Cookies (Always Active)
- Session management
- Security and authentication
- Load balancing

#### 2. Functional Cookies
- User preferences
- Language settings
- UI customization

Duration: 12 months

#### 3. Analytics Cookies
- Page views and navigation patterns
- Time spent on pages
- Click tracking and interactions
- Form analytics
- Performance monitoring
- Error tracking

Partners: [Your Company] (first-party analytics)
Duration: 24 months

#### 4. Advertising Cookies
- Conversion tracking
- Retargeting campaigns
- Ad performance measurement

Partners: Google Ads, Meta/Facebook, LinkedIn
Duration: 90 days

#### 5. Personalization Cookies
- Content recommendations
- A/B testing
- Audience segmentation

Duration: 12 months

#### 6. Social Media Cookies
- Social sharing
- Embedded content (videos, posts)

Partners: Facebook, Twitter, LinkedIn, YouTube
Duration: 90 days

## Data We Collect

### With Your Consent:
- **Identity Data:** Persistent visitor ID, session ID, device fingerprint
- **Technical Data:** IP address (anonymized), browser type, operating system, screen resolution, language
- **Usage Data:** Pages viewed, time on site, clicks, scrolls, form interactions
- **Location Data:** Country, region, city (from IP address)
- **Marketing Data:** UTM parameters, referrer, campaign attribution

### Automatically (Essential Functions):
- Session cookies for site functionality
- Security tokens for authentication

## How We Use Your Data

- **Website analytics:** Understand how visitors use our site
- **Performance monitoring:** Identify and fix technical issues
- **Personalization:** Show relevant content and recommendations
- **Marketing:** Measure campaign effectiveness and optimize ads
- **A/B testing:** Test and improve site features

## Data Retention

- **Visitor data:** 24 months from last visit
- **Session data:** 24 months from session date
- **Transaction data:** 7 years (legal requirement)
- **Consent records:** Permanent (compliance requirement)

Data is automatically deleted after retention period expires.

## Your Rights (GDPR)

You have the right to:

1. **Access** - Request a copy of your data
2. **Rectification** - Correct inaccurate data
3. **Erasure** ("Right to be forgotten") - Delete your data
4. **Restrict Processing** - Limit how we use your data
5. **Data Portability** - Receive your data in machine-readable format
6. **Object** - Opt out of processing
7. **Withdraw Consent** - Change your cookie preferences anytime

### Exercise Your Rights:
- Export your data: [Link to /api/privacy/export]
- Delete your data: [Link to /api/privacy/delete]
- Update consent: [Link to cookie settings]
- Email us: privacy@yourdomain.com

## Third-Party Sharing

We share data with the following partners:

- **Google Analytics:** Usage analytics (privacy policy: [link])
- **Meta/Facebook:** Advertising and remarketing (privacy policy: [link])
- **LinkedIn:** B2B advertising (privacy policy: [link])

We do not sell your personal data to third parties.

## Security

We protect your data using:
- HTTPS encryption for all data transmission
- Hashed/anonymized identifiers
- Access controls and authentication
- Regular security audits
- Automatic data deletion

## International Transfers

Our servers are located in [Country]. Data may be transferred to:
- EU/EEA (GDPR-compliant)
- United States (Privacy Shield certified partners)

We ensure adequate protection through:
- Standard Contractual Clauses (SCCs)
- Privacy Shield certification
- GDPR compliance

## Children's Privacy

Our site is not intended for children under 16. We do not knowingly collect data from children.

## Changes to This Policy

We may update this policy periodically. Significant changes will require renewed consent.

## Contact Us

For privacy questions or to exercise your rights:
- Email: privacy@yourdomain.com
- Phone: [Phone number]
- Address: [Physical address]

Data Protection Officer: [Name/Contact]

## Supervisory Authority

You have the right to lodge a complaint with your local data protection authority:
- EU: [Link to list of DPAs]
- UK: Information Commissioner's Office (ICO)
```

## GDPR Compliance Checklist

### ✅ Implementation

- [ ] Granular cookie consent banner (6 categories)
- [ ] Consent stored with timestamp and version
- [ ] Consent re-requested after 12 months
- [ ] Easy consent withdrawal mechanism
- [ ] Tracking disabled until consent granted
- [ ] DNT header respected
- [ ] IP addresses anonymized immediately
- [ ] Device fingerprints hashed
- [ ] First-party cookies only (for core tracking)
- [ ] Third-party scripts loaded only with consent

### ✅ Data Management

- [ ] Data retention periods defined (24 months max)
- [ ] Auto-deletion after retention period
- [ ] Data export API endpoint
- [ ] Data deletion API endpoint
- [ ] Consent audit log
- [ ] Data access audit log
- [ ] Secure data storage (encrypted at rest)
- [ ] HTTPS for all data transmission

### ✅ Documentation

- [ ] Detailed privacy policy
- [ ] Cookie policy with full list
- [ ] Data Processing Records (ROPA)
- [ ] Third-party processor agreements (DPAs)
- [ ] Security incident response plan
- [ ] Data breach notification procedures

### ✅ User Rights

- [ ] Data access (export) functionality
- [ ] Data deletion functionality
- [ ] Consent management interface
- [ ] Privacy settings dashboard
- [ ] Contact form for privacy requests
- [ ] Response within 30 days

### ✅ Technical

- [ ] Cookie consent before tracking
- [ ] Consent mode for Google Analytics
- [ ] Privacy-preserving analytics
- [ ] Anonymous identifiers only
- [ ] No cross-site tracking
- [ ] Secure cookie flags (httpOnly, secure, sameSite)

## Best Practices Summary

**Do's:**
1. ✅ Request explicit consent before non-essential tracking
2. ✅ Provide granular consent options
3. ✅ Anonymize IP addresses immediately
4. ✅ Hash device fingerprints
5. ✅ Use first-party cookies primarily
6. ✅ Implement auto-deletion
7. ✅ Provide easy data export/deletion
8. ✅ Maintain consent audit logs
9. ✅ Honor DNT headers
10. ✅ Be transparent about data collection

**Don'ts:**
1. ❌ Don't track before getting consent
2. ❌ Don't use pre-ticked consent boxes
3. ❌ Don't create cookie walls (blocking access)
4. ❌ Don't assume consent
5. ❌ Don't ignore data deletion requests
6. ❌ Don't keep data longer than necessary
7. ❌ Don't share data without disclosure
8. ❌ Don't use dark patterns
9. ❌ Don't track children under 16
10. ❌ Don't forget to update privacy policy

## Conclusion

This comprehensive tracking system allows you to collect extensive visitor data (similar to Google Analytics, Meta Pixel, etc.) while maintaining full GDPR compliance through:

1. **Explicit granular consent** before any non-essential tracking
2. **Complete transparency** about what data is collected and why
3. **Full data subject rights** implementation (access, deletion, portability)
4. **Privacy-by-design** architecture (anonymization, hashing, auto-deletion)
5. **Audit trails** for consent and data access
6. **Flexible third-party integration** with consent controls

By following this implementation, you can track "everything" about your visitors (behavior, device, location, engagement, conversions) just like major platforms, while remaining fully compliant with GDPR and ePrivacy regulations.

The key is: **Get consent first, be transparent always, respect user rights fully.**
