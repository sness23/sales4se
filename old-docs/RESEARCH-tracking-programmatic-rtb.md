# RESEARCH: Programmatic Advertising & Real-Time Bidding (RTB)

## Overview

Programmatic advertising automates the buying and selling of ad inventory using real-time bidding. This document explains how to use programmatic platforms to follow Roshan Rao across millions of websites and apps, bidding on impressions in milliseconds.

## What is Programmatic Advertising?

Traditional advertising: Negotiate with each publisher manually
Programmatic advertising: **Automated auction for every ad impression**

```
User visits webpage
     ↓
Publisher's ad server detects empty ad slot
     ↓
Ad request sent to Ad Exchange (SSP)
     ↓
Ad Exchange runs real-time auction (100ms)
     ↓
DSPs bid on impression based on user data
     ↓
Highest bidder wins
     ↓
Winning ad displayed to user
     ↓
All happens in < 100 milliseconds
```

## The Programmatic Ecosystem

### Key Players

```typescript
interface ProgrammaticEcosystem {
  // Supply Side (Publishers)
  SSP: 'Supply-Side Platform',           // Google Ad Manager, OpenX, PubMatic
  AdExchange: 'Marketplace',             // Google Ad Exchange, AppNexus, Rubicon

  // Demand Side (Advertisers)
  DSP: 'Demand-Side Platform',           // Google Display & Video 360, The Trade Desk, MediaMath
  DMP: 'Data Management Platform',       // Adobe Audience Manager, Oracle BlueKai

  // Identity & Data
  IdentityProvider: 'LiveRamp, UID 2.0',
  DataProvider: 'Third-party data',

  // Verification
  Verification: 'IAS, DoubleVerify'      // Brand safety, viewability
}
```

### How It Works

```typescript
interface RTBAuctionFlow {
  // 1. User visits publisher site
  userVisit: {
    url: 'https://techcrunch.com/ai-news',
    visitor: {
      cookieId: 'desktop_abc123',
      ip: '192.168.1.42',
      userAgent: 'Mozilla/5.0...',
      deviceType: 'desktop'
    }
  };

  // 2. Ad request sent to exchange
  bidRequest: {
    impressionId: 'imp_xyz789',
    publisher: 'TechCrunch',
    adSize: '300x250',
    position: 'above-fold',
    url: 'https://techcrunch.com/ai-news',
    user: {
      cookieId: 'desktop_abc123',
      // Additional user data from DMP
      segments: ['tech-enthusiast', 'ai-researcher', 'high-income'],
      demographics: {
        age: '35-44',
        gender: 'male',
        interests: ['technology', 'science', 'business']
      }
    },
    floorPrice: 0.50  // Minimum bid
  };

  // 3. DSPs receive bid request and evaluate
  dspEvaluation: {
    isTargetUser: true,                    // Matches our retargeting audience
    userValue: 12.50,                      // Estimated LTV
    conversionProbability: 0.64,           // From ML model
    competitiveness: 'high',               // Many other bidders
    bidPrice: 2.75                         // Calculated bid
  };

  // 4. Bids submitted (multiple DSPs compete)
  bids: [
    { dsp: 'Google DV360', price: 2.75, advertiser: 'YourCompany' },
    { dsp: 'The Trade Desk', price: 2.20, advertiser: 'Competitor1' },
    { dsp: 'MediaMath', price: 1.80, advertiser: 'Competitor2' }
  ];

  // 5. Auction result
  winner: {
    dsp: 'Google DV360',
    price: 2.21,                           // Second-price auction (pay $0.01 more than 2nd place)
    advertiser: 'YourCompany',
    creative: 'esm3-retargeting-v2.jpg'
  };

  // 6. Ad served
  adServed: {
    impressionId: 'imp_xyz789',
    loadTime: 85,                          // milliseconds
    viewability: 'above-fold',
    userAction: 'clicked'                  // Or 'viewed', 'ignored'
  };
}
```

## Setting Up Programmatic Campaigns

### 1. Choose a DSP

**Popular DSPs:**

| DSP | Best For | Min Budget | Features |
|-----|----------|------------|----------|
| **Google Display & Video 360 (DV360)** | Large budgets, Google inventory | $50K+ | Best reach, YouTube access, full Google integration |
| **The Trade Desk** | Independent, data-driven | $10K+ | Best UI, strong data capabilities, CTV focus |
| **Amazon DSP** | E-commerce | $35K+ | Amazon shopping data, Prime Video inventory |
| **MediaMath** | Complex campaigns | $10K+ | Strong attribution, cross-channel |
| **Adobe Advertising Cloud** | Enterprise | $50K+ | Adobe ecosystem integration |
| **Verizon DSP** | Mobile-first | $5K+ | Strong mobile inventory |

**For most companies starting out:**
- Budget < $10K/month: Use Google Ads + Facebook Ads (managed)
- Budget $10K-50K/month: The Trade Desk (self-service or managed)
- Budget > $50K/month: Google DV360 or full-service DSP

### 2. Connect Your Data

```typescript
// Integrate first-party data with DSP
class DSPIntegration {
  async syncAudiences() {
    // 1. Export audience segments from your database
    const audiences = await this.exportAudiences([
      'high-intent-ai-researchers',
      'visited-pricing-page',
      'downloaded-sdk',
      'cart-abandoners'
    ]);

    // 2. Hash PIIs
    const hashedAudiences = audiences.map(audience => ({
      ...audience,
      members: audience.members.map(member => ({
        email: hashEmail(member.email),
        deviceId: member.deviceId,
        cookieId: member.cookieId
      }))
    }));

    // 3. Upload to DSP
    await this.uploadToTTD(hashedAudiences);      // The Trade Desk
    await this.uploadToDV360(hashedAudiences);    // Google DV360
  }

  private async uploadToTTD(audiences: any[]) {
    for (const audience of audiences) {
      // The Trade Desk API
      await fetch('https://api.thetradedesk.com/v3/firstpartydata/upload', {
        method: 'POST',
        headers: {
          'TTD-Auth': YOUR_API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          DataProviderId: YOUR_PROVIDER_ID,
          SegmentName: audience.name,
          MembershipDuration: 90,  // Days
          Members: audience.members.map(m => ({
            Type: 'EMAIL_SHA256',
            Value: m.email
          }))
        })
      });
    }
  }

  private async uploadToDV360(audiences: any[]) {
    // Google DV360 API
    // Similar implementation using Google Ads API
  }
}
```

### 3. Set Up Bidding Strategy

```typescript
interface BiddingStrategy {
  type: 'fixed' | 'dynamic' | 'automated';
  goal: 'impressions' | 'clicks' | 'conversions' | 'viewability';
  constraints: {
    maxCPM?: number;           // Max cost per 1000 impressions
    maxCPC?: number;           // Max cost per click
    maxCPA?: number;           // Max cost per acquisition
    dailyBudget: number;
    totalBudget: number;
  };
}

// Fixed CPM bidding
const fixedBidding: BiddingStrategy = {
  type: 'fixed',
  goal: 'impressions',
  constraints: {
    maxCPM: 5.00,              // Bid $5 CPM for all impressions
    dailyBudget: 500,
    totalBudget: 15000
  }
};

// Dynamic bidding based on user value
const dynamicBidding: BiddingStrategy = {
  type: 'dynamic',
  goal: 'conversions',
  constraints: {
    maxCPA: 50.00,             // Willing to pay up to $50 per conversion
    dailyBudget: 1000,
    totalBudget: 30000
  }
};

// Calculate bid price dynamically
function calculateBidPrice(user: any, baseline: number = 1.00): number {
  let multiplier = 1.0;

  // Increase bid for high-value segments
  if (user.segments.includes('high-intent-ai-researchers')) {
    multiplier *= 3.0;         // 3x bid
  }

  if (user.segments.includes('visited-pricing-page')) {
    multiplier *= 2.5;         // 2.5x bid
  }

  if (user.segments.includes('downloaded-sdk')) {
    multiplier *= 2.0;         // 2x bid
  }

  // Increase bid based on engagement
  if (user.engagementScore > 80) {
    multiplier *= 1.5;
  } else if (user.engagementScore > 60) {
    multiplier *= 1.3;
  }

  // Increase bid based on conversion probability
  if (user.conversionProbability > 0.7) {
    multiplier *= 2.0;
  } else if (user.conversionProbability > 0.5) {
    multiplier *= 1.5;
  }

  // Increase bid based on recency
  const hoursSinceLastVisit = (Date.now() - user.lastVisit.getTime()) / (1000 * 60 * 60);
  if (hoursSinceLastVisit < 24) {
    multiplier *= 1.5;         // Very recent visitor
  } else if (hoursSinceLastVisit < 72) {
    multiplier *= 1.2;
  }

  // Calculate final bid
  const bidPrice = baseline * multiplier;

  // Cap at reasonable max
  return Math.min(bidPrice, 10.00);
}

// Example: Roshan Rao's bid price
const roshanBidPrice = calculateBidPrice({
  segments: ['high-intent-ai-researchers', 'visited-pricing-page', 'downloaded-sdk'],
  engagementScore: 87,
  conversionProbability: 0.64,
  lastVisit: new Date('2025-01-15T10:00:00Z')
}, 1.00);
// Result: $1.00 * 3.0 * 2.5 * 2.0 * 1.5 * 1.5 * 1.5 = $37.69 → capped at $10.00
// Roshan is worth a high bid!
```

### 4. Configure Targeting

```typescript
interface ProgrammaticTargeting {
  // Audience targeting
  audiences: {
    include: string[];         // Your retargeting lists
    exclude: string[];         // Converters, competitors
    lookalikes: {
      seedAudience: string,
      similarity: number       // 1-10 (1 = most similar)
    }[];
  };

  // Contextual targeting
  contextual: {
    categories: string[];      // IAB categories
    keywords: string[];
    urls: {
      include: string[],       // Whitelist
      exclude: string[]        // Blacklist
    };
  };

  // Geographic targeting
  geo: {
    countries: string[];
    regions?: string[];
    cities?: string[];
    dma?: string[];            // Designated Market Areas (US)
    postalCodes?: string[];
  };

  // Device targeting
  device: {
    types: ('desktop' | 'mobile' | 'tablet' | 'ctv')[];
    os: string[];
    browsers: string[];
  };

  // Dayparting
  schedule: {
    days: string[];            // ['monday', 'tuesday', ...]
    hours: number[];           // [9, 10, 11, ..., 17] (business hours)
    timezone: string;
  };

  // Inventory quality
  inventory: {
    minViewability: number;    // % (e.g., 70)
    brandSafety: 'strict' | 'moderate' | 'permissive';
    fraudPrevention: boolean;
    adPositions: ('above-fold' | 'below-fold')[];
  };
}

// Example: Targeting for AI researchers
const aiResearcherTargeting: ProgrammaticTargeting = {
  audiences: {
    include: [
      'high-intent-ai-researchers',
      'visited-product-pages',
      'downloaded-content'
    ],
    exclude: [
      'converted-last-30-days',
      'competitors-employees'
    ],
    lookalikes: [
      { seedAudience: 'high-ltv-customers', similarity: 3 }
    ]
  },

  contextual: {
    categories: [
      'IAB19',        // Technology & Computing
      'IAB19-6',      // Computer Science
      'IAB19-11',     // Data Science
      'IAB12',        // News
      'IAB15'         // Science
    ],
    keywords: [
      'artificial intelligence',
      'machine learning',
      'protein folding',
      'computational biology',
      'deep learning',
      'research',
      'biotechnology'
    ],
    urls: {
      include: [
        'nature.com',
        'science.org',
        'arxiv.org',
        'biorxiv.org',
        'techcrunch.com/ai',
        'venturebeat.com/ai',
        'mit.edu',
        'stanford.edu'
      ],
      exclude: [
        'competitor1.com',
        'competitor2.com',
        'piracy-sites.com'
      ]
    }
  },

  geo: {
    countries: ['US', 'CA', 'GB', 'DE', 'FR'],
    regions: ['CA-BC', 'US-MA', 'US-CA'],  // Tech hubs
    cities: ['San Francisco', 'Boston', 'Cambridge', 'Seattle', 'New York']
  },

  device: {
    types: ['desktop', 'mobile', 'tablet'],
    os: ['iOS', 'Android', 'macOS', 'Windows'],
    browsers: ['Chrome', 'Safari', 'Firefox']
  },

  schedule: {
    days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
    hours: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21],  // 8am-9pm
    timezone: 'America/Los_Angeles'
  },

  inventory: {
    minViewability: 70,
    brandSafety: 'strict',
    fraudPrevention: true,
    adPositions: ['above-fold']
  }
};
```

## Advanced Programmatic Tactics

### 1. Private Marketplace (PMP) Deals

Negotiate direct deals with premium publishers:

```typescript
interface PMPDeal {
  dealId: string;
  publisher: string;
  inventory: {
    sites: string[];
    adUnits: string[];
    positions: string[];
  };
  pricing: {
    model: 'fixed-cpm' | 'dynamic-floor';
    floorPrice: number;
    currency: string;
  };
  terms: {
    startDate: Date;
    endDate: Date;
    impressionsGuaranteed?: number;
    exclusivity: boolean;
  };
}

// Example: PMP deal with Nature.com
const naturePMPDeal: PMPDeal = {
  dealId: 'pmp_nature_12345',
  publisher: 'Nature Publishing Group',
  inventory: {
    sites: ['nature.com', 'scientificamerican.com'],
    adUnits: ['homepage-leaderboard', 'article-sidebar'],
    positions: ['above-fold']
  },
  pricing: {
    model: 'fixed-cpm',
    floorPrice: 15.00,         // Premium CPM for quality audience
    currency: 'USD'
  },
  terms: {
    startDate: new Date('2025-02-01'),
    endDate: new Date('2025-03-31'),
    impressionsGuaranteed: 500000,
    exclusivity: false
  }
};

// Bid on PMP deal in DSP
async function bidOnPMPDeal(dealId: string, bidPrice: number) {
  // Configure in DSP to bid on deal ID
  await dsp.createLineItem({
    name: 'Nature PMP - AI Researchers',
    budget: 10000,
    dealIds: [dealId],
    bidPrice: bidPrice,
    targeting: aiResearcherTargeting
  });
}
```

### 2. Header Bidding

Enable real-time competition across multiple ad exchanges:

```typescript
// Publisher's header bidding setup (if you're also a publisher)
interface HeaderBiddingConfig {
  timeout: 1000,               // Max wait time for bids (ms)
  priceGranularity: 'medium',
  bidders: Array<{
    name: string,
    params: any
  }>
}

const headerBidConfig: HeaderBiddingConfig = {
  timeout: 1000,
  priceGranularity: 'medium',
  bidders: [
    {
      name: 'appnexus',
      params: { placementId: '12345' }
    },
    {
      name: 'rubicon',
      params: { accountId: '67890', siteId: '11111', zoneId: '22222' }
    },
    {
      name: 'openx',
      params: { unit: '33333', delDomain: 'yourdomain-d.openx.net' }
    },
    {
      name: 'pubmatic',
      params: { publisherId: '44444', adSlot: '55555' }
    }
  ]
};

// All bidders compete simultaneously
// Highest bid wins (better revenue for publisher, better inventory access for advertisers)
```

### 3. Connected TV (CTV) Targeting

Reach users on smart TVs and streaming devices:

```typescript
interface CTVTargeting {
  devices: {
    types: ('smart-tv' | 'roku' | 'amazon-fire-tv' | 'apple-tv' | 'chromecast')[];
    screenSizes: string[];     // e.g., ['50-59', '60+']
  };

  content: {
    apps: string[];            // Hulu, Peacock, Pluto TV, etc.
    genres: string[];
    ratings: string[];         // TV-14, TV-MA, etc.
  };

  household: {
    // Match CTV to other household devices
    linkedDevices: string[];   // Cookie IDs from same IP
    householdIncome?: string;
    householdSize?: number;
  };
}

// Example: Target researchers at home on CTV
const ctvTargeting: CTVTargeting = {
  devices: {
    types: ['roku', 'amazon-fire-tv', 'smart-tv'],
    screenSizes: ['50-59', '60+']  // Larger screens = higher engagement
  },

  content: {
    apps: ['Hulu', 'Peacock', 'Discovery+'],  // Educational/science content
    genres: ['Documentary', 'Science', 'News'],
    ratings: ['TV-PG', 'TV-14', 'TV-MA']
  },

  household: {
    // Target households where someone visited your site
    linkedDevices: ['desktop_abc123', 'mobile_def456'],  // Roshan's devices
    householdIncome: '$100k+',
    householdSize: 2
  }
};

// Use case: Roshan browses your site on laptop during work
// Later, he watches Hulu on TV at home
// You show him a video ad for your AI tools
// Next day, he returns to your site from work laptop and converts
```

### 4. Audio/Podcast Advertising

Target during podcast listening:

```typescript
interface AudioTargeting {
  platforms: ('spotify' | 'pandora' | 'iheartradio' | 'soundcloud')[];

  content: {
    genres: string[];
    podcasts: string[];
    stations: string[];
  };

  contextual: {
    topics: string[];
    moods: string[];
  };

  audience: {
    demographics: any;
    interests: string[];
    behaviors: string[];
  };
}

// Target AI/tech podcasts
const audioCampaign: AudioTargeting = {
  platforms: ['spotify', 'soundcloud'],

  content: {
    genres: ['Technology', 'Science', 'Education'],
    podcasts: [
      'Lex Fridman Podcast',
      'The AI Podcast',
      'This Week in Machine Learning',
      'Data Skeptic',
      'Linear Digressions'
    ],
    stations: []
  },

  contextual: {
    topics: ['artificial intelligence', 'machine learning', 'technology'],
    moods: ['informative', 'educational', 'professional']
  },

  audience: {
    demographics: {
      age: '25-54',
      gender: 'all',
      education: 'college+',
      income: '$75k+'
    },
    interests: ['technology', 'science', 'education', 'business'],
    behaviors: ['tech-early-adopter', 'podcast-listener', 'high-engagement']
  }
};
```

### 5. Dynamic Creative Optimization (DCO)

Automatically test and optimize ad creatives:

```typescript
interface DCOSetup {
  elements: {
    headlines: string[];
    descriptions: string[];
    images: string[];
    ctas: string[];
    logos: string[];
  };

  rules: Array<{
    condition: any,
    elements: any
  }>;

  optimization: {
    goal: 'clicks' | 'conversions' | 'engagement';
    algorithm: 'bandit' | 'bayesian' | 'ml-powered';
    trafficAllocation: number;  // % of traffic for testing
  };
}

const dcoConfig: DCOSetup = {
  elements: {
    headlines: [
      'Transform Your Protein Research with AI',
      'ESM3: The Future of Protein Folding',
      'Join 10,000+ Researchers Using Our Platform',
      'Accelerate Discovery with AI-Powered Tools'
    ],
    descriptions: [
      'State-of-the-art models backed by peer-reviewed research',
      'Used by leading institutions worldwide',
      '10x faster protein prediction',
      'Start your free trial today'
    ],
    images: [
      '/ads/protein-structure.jpg',
      '/ads/researcher-lab.jpg',
      '/ads/data-visualization.jpg',
      '/ads/logo-grid.jpg'
    ],
    ctas: [
      'Start Free Trial',
      'Learn More',
      'Request Demo',
      'Read Research Paper'
    ],
    logos: [
      '/ads/your-logo.png'
    ]
  },

  rules: [
    {
      // Technical researchers see technical messaging
      condition: { persona: 'Technical Researcher' },
      elements: {
        headlines: ['ESM3: The Future of Protein Folding'],
        descriptions: ['State-of-the-art models backed by peer-reviewed research'],
        ctas: ['Read Research Paper']
      }
    },
    {
      // Business decision makers see ROI messaging
      condition: { persona: 'Business Decision Maker' },
      elements: {
        headlines: ['Join 10,000+ Researchers Using Our Platform'],
        descriptions: ['10x faster protein prediction'],
        ctas: ['Request Demo']
      }
    },
    {
      // High intent users see conversion messaging
      condition: { intentScore: { $gt: 70 } },
      elements: {
        headlines: ['Transform Your Protein Research with AI'],
        descriptions: ['Start your free trial today'],
        ctas: ['Start Free Trial']
      }
    }
  ],

  optimization: {
    goal: 'conversions',
    algorithm: 'ml-powered',
    trafficAllocation: 0.20      // 20% for testing, 80% for best performer
  }
};

// DSP automatically:
// 1. Generates all combinations
// 2. Tests them with small traffic
// 3. Learns which combinations work best for each user
// 4. Shows best-performing combination to most users
```

## Real-Time Bidding API Integration

### 1. OpenRTB Protocol

Standard protocol for programmatic advertising:

```typescript
// Bid Request (from SSP to DSP)
interface OpenRTBBidRequest {
  id: string;                  // Unique auction ID
  imp: Array<{                 // Impressions
    id: string,
    banner?: {
      w: number,               // Width
      h: number,               // Height
      pos: number              // Ad position
    },
    video?: {
      mimes: string[],
      minduration: number,
      maxduration: number
    },
    bidfloor: number,          // Minimum bid (CPM)
    bidfloorcur: string        // Currency
  }>;

  site?: {                     // Website context
    id: string,
    name: string,
    domain: string,
    page: string,              // Current page URL
    cat: string[],             // IAB categories
    publisher: {
      id: string,
      name: string
    }
  };

  app?: {                      // Mobile app context
    id: string,
    name: string,
    bundle: string,            // App bundle ID
    cat: string[]
  };

  device: {
    ua: string,                // User agent
    geo: {
      lat: number,
      lon: number,
      country: string,
      city: string
    },
    ip: string,
    devicetype: number,        // 1=mobile, 2=PC, 3=TV
    make: string,              // Device manufacturer
    model: string,
    os: string,
    osv: string,
    carrier: string,
    language: string,
    ifa: string                // IDFA/AAID
  };

  user: {
    id: string,                // Cookie ID
    buyeruid: string,          // Your DSP's user ID
    yob: number,               // Year of birth
    gender: string,
    data: Array<{              // User segments
      name: string,
      segment: Array<{
        id: string,
        name: string
      }>
    }>
  };

  test: number;                // 0 = real, 1 = test
  at: number;                  // Auction type: 1=first price, 2=second price
  tmax: number;                // Max response time (ms)
  cur: string[];               // Currencies accepted
  bcat: string[];              // Blocked categories
  badv: string[];              // Blocked advertisers
}

// Example bid request
const bidRequest: OpenRTBBidRequest = {
  id: 'auction_xyz789',
  imp: [{
    id: 'imp_1',
    banner: { w: 300, h: 250, pos: 1 },
    bidfloor: 0.50,
    bidfloorcur: 'USD'
  }],
  site: {
    id: 'site_12345',
    name: 'TechCrunch',
    domain: 'techcrunch.com',
    page: 'https://techcrunch.com/ai-protein-folding-breakthrough',
    cat: ['IAB19'],
    publisher: { id: 'pub_67890', name: 'TechCrunch' }
  },
  device: {
    ua: 'Mozilla/5.0...',
    geo: { lat: 37.7749, lon: -122.4194, country: 'USA', city: 'San Francisco' },
    ip: '192.168.1.42',
    devicetype: 2,
    make: 'Apple',
    model: 'Macbook Pro',
    os: 'macOS',
    osv: '14.2',
    carrier: '',
    language: 'en',
    ifa: ''
  },
  user: {
    id: 'desktop_abc123',
    buyeruid: 'your_user_id_for_roshan',
    yob: 1985,
    gender: 'M',
    data: [{
      name: 'YourDMP',
      segment: [
        { id: 'seg_1', name: 'high-intent-ai-researchers' },
        { id: 'seg_2', name: 'visited-pricing-page' },
        { id: 'seg_3', name: 'downloaded-sdk' }
      ]
    }]
  },
  test: 0,
  at: 2,  // Second-price auction
  tmax: 100,
  cur: ['USD'],
  bcat: [],
  badv: ['competitor1.com', 'competitor2.com']
};
```

### 2. Bid Response (DSP to SSP)

```typescript
// Your DSP responds with bid
interface OpenRTBBidResponse {
  id: string;                  // Must match request ID
  seatbid: Array<{
    bid: Array<{
      id: string,
      impid: string,           // Impression ID from request
      price: number,           // Bid price (CPM)
      adid: string,
      nurl: string,            // Win notice URL
      burl: string,            // Billing notice URL
      adm: string,             // Ad markup (HTML/VAST)
      adomain: string[],       // Advertiser domains
      cid: string,             // Campaign ID
      crid: string,            // Creative ID
      cat: string[],           // Creative categories
      w: number,
      h: number
    }>,
    seat: string               // DSP seat ID
  }>,
  bidid: string,
  cur: string                  // Currency
}

// Your DSP evaluates and responds
async function handleBidRequest(request: OpenRTBBidRequest): Promise<OpenRTBBidResponse> {
  // 1. Check if user matches targeting
  const userSegments = request.user.data[0]?.segment.map(s => s.name) || [];
  const isTargetUser = userSegments.includes('high-intent-ai-researchers');

  if (!isTargetUser) {
    // No bid
    return { id: request.id, seatbid: [], bidid: '', cur: 'USD' };
  }

  // 2. Calculate bid price
  const baselineCPM = 1.00;
  const userValue = calculateBidPrice({
    segments: userSegments,
    engagementScore: 87,
    conversionProbability: 0.64,
    lastVisit: new Date()
  }, baselineCPM);

  // 3. Check bid floor
  if (userValue < request.imp[0].bidfloor) {
    // Below floor, no bid
    return { id: request.id, seatbid: [], bidid: '', cur: 'USD' };
  }

  // 4. Select creative
  const creative = selectAdCreative({
    persona: 'Technical Researcher',
    funnelStage: 'intent',
    contentAffinities: [{ category: 'protein-folding', affinityScore: 87 }]
  });

  // 5. Generate ad markup
  const adMarkup = `
    <a href="https://yourdomain.com/ai-tools?utm_source=programmatic&utm_campaign=retargeting" target="_blank">
      <img src="https://cdn.yourdomain.com/ads/${creative.image}" width="300" height="250" />
    </a>
    <img src="https://yourdomain.com/track/impression?id=${request.id}" width="1" height="1" style="display:none" />
  `;

  // 6. Return bid
  return {
    id: request.id,
    seatbid: [{
      bid: [{
        id: 'bid_' + Math.random().toString(36),
        impid: request.imp[0].id,
        price: userValue,        // Your bid: $10.00 CPM
        adid: 'ad_12345',
        nurl: 'https://yourdomain.com/win?price=${AUCTION_PRICE}',
        burl: 'https://yourdomain.com/billing?price=${AUCTION_PRICE}',
        adm: adMarkup,
        adomain: ['yourdomain.com'],
        cid: 'campaign_retargeting_001',
        crid: 'creative_esm3_v2',
        cat: ['IAB19'],
        w: 300,
        h: 250
      }],
      seat: 'your_seat_id'
    }],
    bidid: 'bidid_' + Math.random().toString(36),
    cur: 'USD'
  };
}
```

### 3. Win Notification & Tracking

```typescript
// When you win the auction, SSP calls your nurl
app.get('/win', async (req, res) => {
  const auctionPrice = parseFloat(req.query.price as string);
  const impressionId = req.query.id as string;

  // Log win
  await db.run(`
    INSERT INTO rtb_wins (impression_id, bid_price, win_price, timestamp)
    VALUES (?, ?, ?, ?)
  `, [impressionId, userValue, auctionPrice, new Date()]);

  // Pixel response
  res.set('Content-Type', 'image/gif');
  res.send(Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64'));
});

// Track impressions
app.get('/track/impression', async (req, res) => {
  const impressionId = req.query.id as string;

  await db.run(`
    UPDATE rtb_wins
    SET impression_served = 1
    WHERE impression_id = ?
  `, [impressionId]);

  res.set('Content-Type', 'image/gif');
  res.send(Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64'));
});

// Track clicks
app.get('/track/click', async (req, res) => {
  const impressionId = req.query.id as string;

  await db.run(`
    UPDATE rtb_wins
    SET clicked = 1, click_timestamp = ?
    WHERE impression_id = ?
  `, [new Date(), impressionId]);

  // Redirect to landing page
  res.redirect('https://yourdomain.com/landing-page');
});
```

## Performance Optimization

### 1. Bid Optimization Algorithms

```typescript
// Multi-Armed Bandit for bid optimization
class BidOptimizer {
  private arms: Map<number, { wins: number, impressions: number, conversions: number }>;

  constructor(bidPoints: number[]) {
    this.arms = new Map();
    bidPoints.forEach(bid => {
      this.arms.set(bid, { wins: 0, impressions: 0, conversions: 0 });
    });
  }

  selectBid(): number {
    // Upper Confidence Bound (UCB1) algorithm
    let bestBid = 0;
    let bestScore = -Infinity;

    for (const [bid, stats] of this.arms) {
      if (stats.impressions === 0) {
        // Explore untried arms first
        return bid;
      }

      // Calculate UCB score
      const exploitScore = stats.conversions / stats.impressions;
      const exploreBonus = Math.sqrt((2 * Math.log(this.getTotalImpressions())) / stats.impressions);
      const ucbScore = exploitScore + exploreBonus;

      if (ucbScore > bestScore) {
        bestScore = ucbScore;
        bestBid = bid;
      }
    }

    return bestBid;
  }

  recordResult(bid: number, won: boolean, converted: boolean) {
    const arm = this.arms.get(bid)!;
    arm.impressions++;
    if (won) arm.wins++;
    if (converted) arm.conversions++;
  }

  private getTotalImpressions(): number {
    return Array.from(this.arms.values()).reduce((sum, arm) => sum + arm.impressions, 0);
  }
}

// Usage
const optimizer = new BidOptimizer([1.00, 2.50, 5.00, 7.50, 10.00]);

// For each bid opportunity
const recommendedBid = optimizer.selectBid();

// After result
optimizer.recordResult(recommendedBid, won, converted);
```

### 2. Conversion Attribution

```typescript
interface AttributionModel {
  model: 'first-touch' | 'last-touch' | 'linear' | 'time-decay' | 'position-based' | 'data-driven';
}

function attributeConversion(touchpoints: any[], model: AttributionModel['model']): any[] {
  const totalValue = 100;  // Total credit to distribute

  switch (model) {
    case 'first-touch':
      // 100% credit to first touchpoint
      return touchpoints.map((tp, i) => ({
        ...tp,
        credit: i === 0 ? totalValue : 0
      }));

    case 'last-touch':
      // 100% credit to last touchpoint
      return touchpoints.map((tp, i) => ({
        ...tp,
        credit: i === touchpoints.length - 1 ? totalValue : 0
      }));

    case 'linear':
      // Equal credit to all touchpoints
      const linearCredit = totalValue / touchpoints.length;
      return touchpoints.map(tp => ({
        ...tp,
        credit: linearCredit
      }));

    case 'time-decay':
      // More credit to recent touchpoints (exponential decay)
      const halfLife = 7;  // days
      const now = Date.now();
      const weights = touchpoints.map(tp => {
        const daysSince = (now - tp.timestamp.getTime()) / (1000 * 60 * 60 * 24);
        return Math.exp(-daysSince * Math.log(2) / halfLife);
      });
      const totalWeight = weights.reduce((sum, w) => sum + w, 0);
      return touchpoints.map((tp, i) => ({
        ...tp,
        credit: (weights[i] / totalWeight) * totalValue
      }));

    case 'position-based':
      // 40% first, 40% last, 20% split among middle
      if (touchpoints.length === 1) {
        return [{ ...touchpoints[0], credit: totalValue }];
      } else if (touchpoints.length === 2) {
        return touchpoints.map(tp => ({ ...tp, credit: totalValue / 2 }));
      } else {
        const middleCredit = (totalValue * 0.2) / (touchpoints.length - 2);
        return touchpoints.map((tp, i) => ({
          ...tp,
          credit: i === 0 ? totalValue * 0.4 :
                  i === touchpoints.length - 1 ? totalValue * 0.4 :
                  middleCredit
        }));
      }

    default:
      return touchpoints;
  }
}
```

## Cost Analysis

### Example Campaign Budget Breakdown

```typescript
interface CampaignBudget {
  platform: string;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
}

// Monthly programmatic campaign for AI tools
const programmaticCampaign: CampaignBudget[] = [
  {
    platform: 'Google DV360',
    spend: 15000,
    impressions: 5000000,        // $3.00 CPM
    clicks: 25000,               // 0.5% CTR
    conversions: 375,            // 1.5% conversion rate
    revenue: 112500              // $300 avg order value
  },
  {
    platform: 'The Trade Desk',
    spend: 10000,
    impressions: 4000000,        // $2.50 CPM
    clicks: 20000,               // 0.5% CTR
    conversions: 280,            // 1.4% conversion rate
    revenue: 84000
  },
  {
    platform: 'Amazon DSP',
    spend: 8000,
    impressions: 2000000,        // $4.00 CPM (higher quality)
    clicks: 12000,               // 0.6% CTR
    conversions: 216,            // 1.8% conversion rate
    revenue: 64800
  }
];

// Calculate metrics
function calculateMetrics(campaign: CampaignBudget) {
  return {
    cpm: (campaign.spend / campaign.impressions) * 1000,
    cpc: campaign.spend / campaign.clicks,
    cpa: campaign.spend / campaign.conversions,
    ctr: (campaign.clicks / campaign.impressions) * 100,
    conversionRate: (campaign.conversions / campaign.clicks) * 100,
    roi: ((campaign.revenue - campaign.spend) / campaign.spend) * 100,
    roas: campaign.revenue / campaign.spend
  };
}

// Total campaign performance
const totalSpend = 33000;
const totalRevenue = 261300;
const totalROI = ((totalRevenue - totalSpend) / totalSpend) * 100;
// Result: 692% ROI ($261,300 revenue from $33,000 spend)
```

## Conclusion

Programmatic advertising via RTB enables:
- **Scale:** Reach Roshan Rao across millions of websites
- **Precision:** Target based on behavior, context, and intent
- **Efficiency:** Automated bidding optimizes spend
- **Speed:** Decisions made in < 100ms
- **Flexibility:** Adjust targeting and bids in real-time

**Key Success Factors:**
1. Rich first-party data (your website tracking)
2. Sophisticated audience segmentation
3. Dynamic bidding based on user value
4. Cross-device identity resolution
5. Multi-touch attribution
6. Continuous optimization

By combining programmatic RTB with your retargeting audiences, you can follow Roshan Rao everywhere he goes online - from TechCrunch to Nature.com to his Smart TV at home - showing him personalized ads for your AI tools at exactly the right moment.

**Next Steps:**
1. Choose a DSP (The Trade Desk recommended for starting)
2. Upload your audience segments
3. Configure targeting and bidding
4. Launch campaigns on Google Display Network, AppNexus, and premium publishers
5. Monitor performance and optimize
6. Scale winning campaigns, pause losers
