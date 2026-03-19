# RESEARCH: Cross-Platform Retargeting & Ad Tracking

## Overview

This document explains how to track visitors on your website and follow them across the internet with targeted ads on major platforms (Google, Meta/Facebook, LinkedIn, Twitter/X, TikTok, Reddit, YouTube, etc.).

**Goal:** When someone like Roshan Rao visits your website, you want to show them personalized ads for your AI tools wherever they browse online.

## How Cross-Platform Retargeting Works

### The Retargeting Funnel

```
1. Visitor lands on your website
   ↓
2. Tracking pixel fires, drops cookie
   ↓
3. Visitor ID sent to ad platform
   ↓
4. Visitor added to custom audience
   ↓
5. Visitor browses other sites/apps
   ↓
6. Ad platform recognizes visitor
   ↓
7. Your targeted ad shown to visitor
   ↓
8. Visitor clicks ad, returns to site
   ↓
9. Conversion tracked & attributed
```

### Identity Graph Technology

Modern ad platforms use **identity graphs** to connect multiple identifiers:

```typescript
interface IdentityGraph {
  // Core identifiers
  cookieId: string;              // Browser cookie
  deviceId: string;              // Mobile device ID (IDFA/AAID)
  userId?: string;               // Logged-in user ID
  email?: string;                // Hashed email

  // Linked identifiers across platforms
  facebookId?: string;
  googleId?: string;
  linkedInId?: string;
  twitterId?: string;

  // Device fingerprint
  fingerprintHash: string;

  // Known attributes
  demographics?: {
    age?: number;
    gender?: string;
    income?: string;
    education?: string;
  };

  interests?: string[];
  behaviors?: string[];
  purchaseHistory?: string[];
}
```

**How it works:**
1. User visits your site (cookie ID: `abc123`)
2. User logs into Facebook on same device (Facebook links `abc123` to their profile)
3. User browses on mobile app (IDFA: `xyz789`)
4. User logs into Facebook on mobile (Facebook links `xyz789` to profile)
5. Now Facebook knows `abc123` = `xyz789` = same person
6. Your retargeting ad shows on both web and mobile

## Platform-Specific Implementation

### 1. Meta/Facebook Pixel

**The most powerful retargeting platform** - tracks 3 billion users across Facebook, Instagram, Messenger, WhatsApp.

#### Installation

```html
<!-- Facebook Pixel Base Code -->
<script>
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
</script>
<noscript>
  <img height="1" width="1" style="display:none"
       src="https://www.facebook.com/tr?id=YOUR_PIXEL_ID&ev=PageView&noscript=1"/>
</noscript>
```

#### Advanced Event Tracking

```typescript
// Track specific pages/actions
fbq('track', 'ViewContent', {
  content_name: 'AI Research Tools',
  content_category: 'Machine Learning',
  content_ids: ['esm3-tool', 'protein-folding-sdk'],
  content_type: 'product',
  value: 0.00,
  currency: 'USD'
});

// Track sign-ups
fbq('track', 'Lead', {
  content_name: 'Newsletter Signup',
  value: 10.00,
  currency: 'USD'
});

// Track conversions
fbq('track', 'Purchase', {
  value: 299.00,
  currency: 'USD',
  content_name: 'Enterprise AI Toolkit',
  content_type: 'product'
});

// Custom events for specific audiences
fbq('trackCustom', 'ViewedAIToolsPage', {
  tool_category: 'protein_research',
  user_type: 'researcher',
  interest_level: 'high'
});
```

#### Creating Custom Audiences

**1. Website Visitors (All)**
```javascript
// Automatically tracked via PageView event
// Audience: Anyone who visited your site in last 180 days
```

**2. Page-Specific Audiences**
```javascript
// Track specific page views
fbq('track', 'ViewContent', {
  content_name: 'ESM3 Protein Model',
  content_category: 'AI Research Tools'
});

// In Facebook Ads Manager:
// Audiences → Create Custom Audience → Website
// Include: URL contains "esm3" AND Event = ViewContent
// Time window: Last 30 days
```

**3. Engagement-Based Audiences**
```javascript
// Track engagement signals
fbq('trackCustom', 'HighIntentUser', {
  pages_viewed: 5,
  time_on_site: 300, // 5+ minutes
  downloads: ['whitepaper', 'sdk_docs']
});

// Create audience of highly engaged users
```

**4. Lookalike Audiences**
```
1. Create custom audience of converters
2. Facebook analyzes their characteristics
3. Finds similar users on Facebook
4. Target them with acquisition ads
```

#### Advanced Matching (Cross-Device)

```javascript
// Pass user data for better matching
fbq('init', 'YOUR_PIXEL_ID', {
  em: 'roshan.rao@example.com',  // Hashed email
  fn: 'roshan',                    // First name
  ln: 'rao',                       // Last name
  ph: '1234567890',                // Phone
  ct: 'menlopark',                 // City
  st: 'ca',                        // State
  zp: '94025',                     // Zip
  country: 'us',
  external_id: 'user_12345'        // Your user ID
});

// Facebook hashes this data and matches to profiles
// Enables cross-device tracking even without cookies
```

#### Conversion API (Server-Side Tracking)

For cookieless tracking and iOS 14.5+ users:

```typescript
// Backend: Send events from server
import crypto from 'crypto';

async function sendFacebookConversionEvent(userData: any, eventData: any) {
  const hashedEmail = crypto.createHash('sha256')
    .update(userData.email.toLowerCase())
    .digest('hex');

  const payload = {
    data: [{
      event_name: 'ViewContent',
      event_time: Math.floor(Date.now() / 1000),
      action_source: 'website',
      user_data: {
        em: [hashedEmail],
        ph: [hashPhone(userData.phone)],
        client_ip_address: userData.ip,
        client_user_agent: userData.userAgent,
        fbc: userData.fbc,  // Facebook click ID from cookie
        fbp: userData.fbp   // Facebook browser ID from cookie
      },
      custom_data: {
        content_name: eventData.contentName,
        content_category: eventData.category,
        value: eventData.value,
        currency: 'USD'
      },
      event_source_url: eventData.url
    }],
    access_token: 'YOUR_ACCESS_TOKEN'
  };

  await fetch(`https://graph.facebook.com/v18.0/YOUR_PIXEL_ID/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}
```

### 2. Google Ads & Display Network

**Reach:** 2 billion+ websites and apps via Google Display Network.

#### Google Ads Remarketing Tag

```html
<!-- Global Site Tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=AW-CONVERSION_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'AW-CONVERSION_ID');
</script>
```

#### Create Remarketing Lists

```javascript
// Tag specific page types
gtag('event', 'page_view', {
  'page_path': '/ai-tools/esm3',
  'page_title': 'ESM3 Protein Folding Model'
});

// Tag conversions
gtag('event', 'conversion', {
  'send_to': 'AW-CONVERSION_ID/CONVERSION_LABEL',
  'value': 299.0,
  'currency': 'USD',
  'transaction_id': 'txn_12345'
});

// Custom parameters for audience segmentation
gtag('event', 'view_product', {
  'product_category': 'ai_research_tools',
  'user_role': 'researcher',
  'engagement_level': 'high'
});
```

#### Audience Segmentation in Google Ads

**1. All Website Visitors**
- Automatically created from gtag
- Duration: Up to 540 days

**2. Custom Parameters Audiences**
```
Audience 1: AI Researchers
- URL contains "research" OR "tools"
- Duration: 90 days

Audience 2: High Intent Users
- Page views ≥ 3
- Time on site ≥ 2 minutes
- Duration: 30 days

Audience 3: Product-Specific
- URL = "/ai-tools/esm3"
- Duration: 30 days
```

**3. Customer Match (Email List)**
```javascript
// Upload hashed email list to Google Ads
const customerList = [
  {
    hashedEmail: hash('roshan.rao@example.com'),
    hashedPhone: hash('1234567890'),
    firstName: 'Roshan',
    lastName: 'Rao',
    country: 'US',
    zipCode: '94025'
  }
];

// Google matches to logged-in users
// Target on YouTube, Gmail, Search, Display
```

**4. Similar Audiences (Lookalike)**
- Google analyzes your converter audience
- Finds similar users across Google properties
- Automatic audience expansion

#### YouTube-Specific Retargeting

```javascript
// Track video engagement
gtag('event', 'video_engagement', {
  'video_title': 'ESM3 Demo Tutorial',
  'engagement_level': 'watched_75_percent',
  'video_platform': 'youtube'
});

// Create audience:
// "Users who watched 75% of ESM3 demo"
// → Show in-stream ads on YouTube
```

### 3. LinkedIn Ads (B2B Focus)

**Perfect for targeting researchers, scientists, engineers by job title.**

#### LinkedIn Insight Tag

```html
<!-- LinkedIn Insight Tag -->
<script type="text/javascript">
_linkedin_partner_id = "YOUR_PARTNER_ID";
window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
window._linkedin_data_partner_ids.push(_linkedin_partner_id);
</script>
<script type="text/javascript">
(function(l) {
if (!l){window.lintrk = function(a,b){window.lintrk.q.push([a,b])};
window.lintrk.q=[]}
var s = document.getElementsByTagName("script")[0];
var b = document.createElement("script");
b.type = "text/javascript";b.async = true;
b.src = "https://snap.licdn.com/li.lms-analytics/insight.min.js";
s.parentNode.insertBefore(b, s);})(window.lintrk);
</script>
<noscript>
<img height="1" width="1" style="display:none;" alt=""
src="https://px.ads.linkedin.com/collect/?pid=YOUR_PARTNER_ID&fmt=gif" />
</noscript>
```

#### LinkedIn Conversion Tracking

```javascript
// Track specific events
lintrk('track', { conversion_id: CONVERSION_ID });

// Track with custom data
window.lintrk('track', {
  conversion_id: 12345,
  value: 299.00,
  currency: 'USD'
});
```

#### LinkedIn Matched Audiences

**1. Website Retargeting**
```
Automatically track visitors
Segment by URL patterns
Duration: Up to 180 days
```

**2. Contact Targeting (Upload CSV)**
```csv
email,firstName,lastName,companyName,title
roshan.rao@example.com,Roshan,Rao,EvolutionaryScale,Research Scientist
```

LinkedIn matches to member profiles with high accuracy.

**3. Account-Based Marketing (ABM)**
```
Upload company list:
- EvolutionaryScale
- OpenAI
- DeepMind
- Anthropic

Target all employees at these companies
```

**4. Lookalike Audiences**
```
Upload converters → LinkedIn finds similar:
- Same job titles
- Same industries
- Same seniority
- Same skills
```

#### Advanced Targeting Combinations

```
Retargeting Audience:
  Visited "/ai-tools" page (last 30 days)

AND

Demographic Targeting:
  Job Title: Research Scientist, ML Engineer, Computational Biologist
  Job Function: Research, Engineering
  Seniority: Senior, Director, VP
  Industry: Biotechnology, AI/ML, Pharmaceuticals
  Company Size: 51-200, 201-500
  Skills: Machine Learning, Protein Engineering, Deep Learning

Result: Hyper-targeted ads to AI researchers who visited your site
```

### 4. Twitter/X Ads

#### Twitter Pixel

```html
<!-- Twitter Pixel Code -->
<script>
!function(e,t,n,s,u,a){e.twq||(s=e.twq=function(){s.exe?s.exe.apply(s,arguments):s.queue.push(arguments);
},s.version='1.1',s.queue=[],u=t.createElement(n),u.async=!0,u.src='https://static.ads-twitter.com/uwt.js',
a=t.getElementsByTagName(n)[0],a.parentNode.insertBefore(u,a))}(window,document,'script');

twq('config','YOUR_PIXEL_ID');
</script>
```

#### Event Tracking

```javascript
// Page view
twq('event', 'tw-xxxxx-yyyyy', {
  content_name: 'AI Tools Page',
  content_type: 'product'
});

// Custom events
twq('track', 'ViewContent', {
  content_ids: ['esm3-tool'],
  content_name: 'ESM3 Protein Model',
  content_category: 'AI Research',
  value: 0,
  currency: 'USD'
});

twq('track', 'CompleteRegistration', {
  value: 10.00,
  currency: 'USD'
});
```

#### Twitter Tailored Audiences

**1. Website Activity**
- All visitors (180 days)
- Specific page visitors
- Event-based segments

**2. Email/Mobile Lists**
- Upload hashed emails/phone numbers
- Twitter matches to accounts

**3. Follower Lookalikes**
- Find users similar to your followers
- Or similar to specific accounts (e.g., @OpenAI followers)

### 5. TikTok Pixel

**Growing platform for reaching younger researchers/developers.**

```html
<!-- TikTok Pixel Code -->
<script>
!function (w, d, t) {
  w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript",o.async=!0,o.src=i+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};

  ttq.load('YOUR_PIXEL_ID');
  ttq.page();
}(window, document, 'ttq');
</script>
```

### 6. Reddit Pixel

**Reach technical communities.**

```html
<!-- Reddit Pixel -->
<script>
!function(w,d){if(!w.rdt){var p=w.rdt=function(){p.sendEvent?p.sendEvent.apply(p,arguments):p.callQueue.push(arguments)};p.callQueue=[];var t=d.createElement("script");t.src="https://www.redditstatic.com/ads/pixel.js",t.async=!0;var s=d.getElementsByTagName("script")[0];s.parentNode.insertBefore(t,s)}}(window,document);

rdt('init','t2_PIXEL_ID');
rdt('track', 'PageVisit');
</script>
```

### 7. Google Analytics 4 Audiences

Export GA4 audiences to Google Ads:

```javascript
gtag('config', 'G-MEASUREMENT_ID', {
  'user_id': 'user_12345',  // If logged in
  'user_properties': {
    'user_type': 'researcher',
    'engagement_level': 'high',
    'interested_in': 'ai_tools'
  }
});

// Create predictive audiences in GA4:
// - Likely 7-day purchasers
// - Likely to churn
// - High lifetime value users
```

## Multi-Touch Attribution

Track the customer journey across platforms:

```typescript
interface TouchPoint {
  platform: string;      // google, facebook, linkedin, twitter
  campaign: string;
  adGroup: string;
  keyword?: string;
  timestamp: Date;
  cost: number;
}

interface CustomerJourney {
  visitorId: string;
  touchPoints: TouchPoint[];
  conversion?: {
    value: number;
    timestamp: Date;
  };
}

// Example journey:
const journey: CustomerJourney = {
  visitorId: 'vis_abc123',
  touchPoints: [
    {
      platform: 'google',
      campaign: 'AI Research Tools - Search',
      adGroup: 'Protein Folding',
      keyword: 'esm3 protein model',
      timestamp: new Date('2025-01-01T10:00:00Z'),
      cost: 2.50
    },
    {
      platform: 'facebook',
      campaign: 'Retargeting - Website Visitors',
      adGroup: 'AI Researchers',
      timestamp: new Date('2025-01-03T14:30:00Z'),
      cost: 0.80
    },
    {
      platform: 'linkedin',
      campaign: 'ABM - Research Scientists',
      adGroup: 'ML Engineers',
      timestamp: new Date('2025-01-05T09:15:00Z'),
      cost: 5.00
    }
  ],
  conversion: {
    value: 299.00,
    timestamp: new Date('2025-01-05T10:00:00Z')
  }
};

// Attribution models:
// - First Touch: Credit to Google ($2.50)
// - Last Touch: Credit to LinkedIn ($5.00)
// - Linear: Equal credit ($2.77 each)
// - Time Decay: More credit to recent touches
// - Position-Based: 40% first, 40% last, 20% middle
```

## Cross-Device Tracking Strategy

### Device Graph Stitching

```typescript
interface DeviceGraph {
  // Desktop browser
  desktopCookieId: 'desktop_abc123',
  desktopFingerprint: 'fp_desktop_xyz',

  // Mobile web
  mobileCookieId: 'mobile_def456',
  mobileFingerprint: 'fp_mobile_uvw',

  // Mobile app
  appleIDFA: 'idfa_123456',  // iOS
  googleAAID: 'aaid_789012',  // Android

  // Logged-in identifier (stitches all together)
  hashedEmail: 'hash_user@example.com',
  userId: 'user_12345',

  // Cross-platform IDs
  facebookId: 'fb_98765',
  googleId: 'google_43210',
  linkedInId: 'li_11111'
}

// When user logs in, stitch all device IDs together
async function stitchIdentities(email: string, currentDeviceId: string) {
  const hashedEmail = hashEmail(email);

  // Send to all platforms
  await Promise.all([
    // Facebook
    sendToFacebook({ em: hashedEmail, fbp: currentDeviceId }),

    // Google
    sendToGoogle({ email: hashedEmail, gclid: currentDeviceId }),

    // LinkedIn
    sendToLinkedIn({ email: hashedEmail, li_fat_id: currentDeviceId })
  ]);

  // Now all platforms can recognize this user across devices
}
```

## Advanced Retargeting Strategies

### 1. Sequential Messaging

Show different ads based on previous interactions:

```typescript
const adSequence = [
  {
    stage: 'awareness',
    audience: 'visited_homepage',
    message: 'Discover AI tools for protein research',
    duration: 7  // days
  },
  {
    stage: 'consideration',
    audience: 'visited_product_page',
    message: 'See how ESM3 accelerates protein folding',
    duration: 14
  },
  {
    stage: 'decision',
    audience: 'visited_pricing_page',
    message: 'Start your free trial today - 50% off',
    duration: 7
  }
];
```

### 2. Exclusion Targeting

Don't waste money on people who already converted:

```javascript
// Facebook
fbq('track', 'Purchase', { value: 299.00 });

// In Ads Manager: Exclude audience "Purchased Last 90 Days"
```

### 3. Frequency Capping

Don't annoy users with too many ads:

```
Platform Settings:
- Max 3 impressions per day
- Max 10 impressions per week
- Rotate ad creatives
```

### 4. Dynamic Product Ads

Show specific products they viewed:

```javascript
// Track product views
fbq('track', 'ViewContent', {
  content_ids: ['esm3-tool', 'protein-sdk'],
  content_type: 'product',
  content_name: 'ESM3 Protein Folding Model'
});

// Facebook auto-generates ads showing ESM3 to that user
```

### 5. Lookalike Expansion

Find more people like your best customers:

```
1. Create audience: "High LTV Customers" (top 10%)
2. Create 1% lookalike (most similar)
3. Create 5% lookalike (broader but still similar)
4. Create 10% lookalike (very broad)
5. Test different percentages for best ROI
```

## Campaign Example: Targeting Roshan Rao

**Scenario:** Roshan Rao visits your AI tools landing page. Here's how to follow him everywhere:

### Phase 1: Initial Visit (Day 0)

```javascript
// 1. Meta Pixel fires
fbq('track', 'ViewContent', {
  content_name: 'AI Research Tools',
  content_category: 'Protein Folding',
  user_type: 'researcher'
});

// 2. Google Ads tag fires
gtag('event', 'page_view', {
  page_path: '/ai-tools',
  user_role: 'researcher'
});

// 3. LinkedIn Insight tag fires
lintrk('track', { conversion_id: 12345 });

// 4. Twitter pixel fires
twq('track', 'ViewContent');

// Roshan is now in retargeting audiences on ALL platforms
```

### Phase 2: Retargeting (Days 1-7)

**Facebook/Instagram:**
```
Audience: Visited AI tools page (last 7 days)
Ad: "AI tools for protein research - ESM3 model"
Placement: Feed, Stories, Reels
Budget: $50/day
```

**Google Display Network:**
```
Audience: AI Tools page visitors
Ad: Animated banner "Accelerate protein folding with ESM3"
Placement: 2M+ websites
Budget: $30/day
```

**YouTube:**
```
Audience: Similar to AI tools visitors
Ad: 30-second video demo of ESM3
Placement: In-stream skippable
Budget: $40/day
```

**LinkedIn:**
```
Audience: Visited website + Job Title = "Research Scientist"
Ad: Sponsored content "How ESM3 is transforming protein research"
Placement: Feed
Budget: $60/day (higher CPC for B2B)
```

**Twitter:**
```
Audience: Website visitors + Followers of @OpenAI, @AnthropicAI
Ad: Promoted tweet "New AI tools for computational biology"
Budget: $20/day
```

### Phase 3: Intensification (Days 8-14)

If Roshan hasn't converted, increase pressure:

```typescript
const intensifiedCampaign = {
  frequency: '5x per day (up from 3x)',
  newCreatives: [
    'Customer testimonial from similar researcher',
    'Limited time offer: 50% off first month',
    'Free trial - no credit card required'
  ],
  newPlacements: [
    'Gmail ads (Google)',
    'Messenger ads (Facebook)',
    'LinkedIn Message ads'
  ],
  budget: '$200/day (increased from $120/day)'
};
```

### Phase 4: Re-engagement (Days 15-30)

If still no conversion, try different angles:

```
New Messaging:
- "See what other researchers are building with ESM3"
- "Free webinar: Protein folding breakthroughs"
- "Download our research paper on ESM3"

New Audiences:
- Lookalike of page visitors (find similar researchers)
- Retarget his LinkedIn connections who also visited
- Target his employer (EvolutionaryScale) - ABM approach
```

## Tracking Implementation Checklist

- [ ] Install Meta/Facebook Pixel
- [ ] Install Google Ads Remarketing Tag
- [ ] Install LinkedIn Insight Tag
- [ ] Install Twitter Pixel
- [ ] Install TikTok Pixel (optional)
- [ ] Install Reddit Pixel (optional)
- [ ] Set up Conversion APIs for server-side tracking
- [ ] Create custom audiences on each platform
- [ ] Set up conversion events
- [ ] Implement cross-device matching (email hash)
- [ ] Set up multi-touch attribution tracking
- [ ] Create sequential ad campaigns
- [ ] Set up exclusion audiences (converters)
- [ ] Implement frequency capping
- [ ] Create lookalike audiences
- [ ] Set up dynamic product ads
- [ ] Configure A/B testing for ad creatives
- [ ] Set up automated rules for budget optimization

## Cost Estimates

**Monthly Budget for Aggressive Retargeting:**

| Platform | Daily Budget | Monthly Cost | Reach |
|----------|--------------|--------------|-------|
| Meta/Facebook | $100 | $3,000 | 50K impressions |
| Google Display | $80 | $2,400 | 100K impressions |
| LinkedIn | $120 | $3,600 | 10K impressions (higher quality B2B) |
| YouTube | $60 | $1,800 | 30K views |
| Twitter | $40 | $1,200 | 20K impressions |
| **Total** | **$400** | **$12,000** | **210K+ impressions** |

**ROI Calculation:**
- If 1% of impressions → clicks = 2,100 clicks
- If 5% of clicks → conversions = 105 conversions
- If average LTV = $500
- Total revenue = $52,500
- ROI = 337% ($52,500 / $12,000)

## Privacy & Compliance

**Under US law, all of this is legal with proper disclosure:**

✅ Privacy policy disclosure
✅ "Do Not Sell" opt-out for California
✅ Honor Global Privacy Control (GPC)
✅ Clear about data collection and use

**No consent banner required** - just make sure your privacy policy clearly states:
- You use tracking pixels
- You share data with ad platforms
- You use retargeting/remarketing
- Users can opt out

## Conclusion

Cross-platform retargeting is the most effective way to stay in front of potential customers. By installing pixels on all major platforms and creating sophisticated audience segments, you can follow visitors like Roshan Rao across the entire internet and show them personalized ads for your AI tools.

**The key is persistence:** Most conversions require 7-13 touchpoints. By being present on Facebook, Google, LinkedIn, YouTube, Twitter, and other platforms, you maximize the chances of conversion.

**Next Steps:**
1. Install all tracking pixels (30 minutes)
2. Create custom audiences (1 hour)
3. Design ad creatives (2-3 days)
4. Launch campaigns with $100/day budget
5. Monitor and optimize based on performance
6. Scale up winners, pause losers
