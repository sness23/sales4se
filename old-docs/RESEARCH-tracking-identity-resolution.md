# RESEARCH: Identity Resolution & Cross-Device Tracking

## Overview

Identity resolution is the process of connecting multiple devices, browsers, and sessions to a single individual. This enables you to track Roshan Rao whether he visits on his work laptop, personal phone, home iPad, or any other device.

## The Identity Resolution Challenge

```
Roshan Rao's Digital Footprint:

Desktop Chrome (Work)
  └─ Cookie: desktop_abc123
  └─ Fingerprint: fp_work_xyz

iPhone Safari (Personal)
  └─ Cookie: mobile_def456
  └─ IDFA: idfa_ios_789
  └─ Fingerprint: fp_iphone_uvw

iPad Safari (Home)
  └─ Cookie: tablet_ghi789
  └─ IDFA: idfa_ipad_123
  └─ Fingerprint: fp_ipad_rst

Desktop Firefox (Home)
  └─ Cookie: desktop2_jkl012
  └─ Fingerprint: fp_home_mno

Android Phone
  └─ AAID: aaid_android_456
  └─ Fingerprint: fp_android_pqr

Question: How do we know these 5 devices = 1 person?
Answer: Identity Resolution
```

## Identity Resolution Methods

### 1. Deterministic Matching (Exact Match)

**Most accurate method** - uses known identifiers to link devices.

#### Email-Based Matching

```typescript
interface EmailIdentityMatch {
  // User logs in on multiple devices with same email
  email: 'roshan.rao@evolutionaryscale.ai',
  hashedEmail: 'sha256_hash_of_email',

  // All devices now linked via email
  devices: [
    { type: 'desktop', cookieId: 'desktop_abc123', lastSeen: '2025-01-15' },
    { type: 'mobile', idfa: 'idfa_ios_789', lastSeen: '2025-01-16' },
    { type: 'tablet', idfa: 'idfa_ipad_123', lastSeen: '2025-01-14' }
  ],

  // Confidence: 100% (deterministic)
  confidence: 1.0
}
```

**Implementation:**

```typescript
// Frontend: Capture login event
async function onUserLogin(email: string, password: string) {
  const result = await login(email, password);

  if (result.success) {
    const hashedEmail = await hashEmail(email);

    // Send to all tracking platforms
    await Promise.all([
      // Facebook
      fbq('init', 'PIXEL_ID', { em: hashedEmail }),

      // Google
      gtag('set', 'user_data', { email: hashedEmail }),

      // Your own backend
      fetch('/api/identity/link', {
        method: 'POST',
        body: JSON.stringify({
          hashedEmail,
          deviceId: getCurrentDeviceId(),
          cookieId: getCookie('_vid'),
          timestamp: new Date().toISOString()
        })
      })
    ]);
  }
}

// Backend: Build identity graph
class IdentityGraph {
  async linkDeviceToEmail(hashedEmail: string, deviceId: string) {
    // Update graph
    await db.run(`
      INSERT INTO identity_links (hashed_email, device_id, linked_at)
      VALUES (?, ?, ?)
      ON CONFLICT (hashed_email, device_id) DO UPDATE SET
        linked_at = excluded.linked_at,
        link_count = link_count + 1
    `, [hashedEmail, deviceId, new Date()]);

    // Retrieve all devices for this email
    const allDevices = await db.all(`
      SELECT device_id, linked_at, link_count
      FROM identity_links
      WHERE hashed_email = ?
      ORDER BY linked_at DESC
    `, [hashedEmail]);

    return allDevices;
  }

  async getAllDevicesForUser(hashedEmail: string): Promise<string[]> {
    const devices = await db.all(`
      SELECT DISTINCT device_id
      FROM identity_links
      WHERE hashed_email = ?
    `, [hashedEmail]);

    return devices.map(d => d.device_id);
  }
}
```

#### Phone Number Matching

```typescript
// Similar to email, but use phone numbers
const hashedPhone = hashPhone('+14155551234');

// Link all devices where user entered this phone
fbq('init', 'PIXEL_ID', { ph: hashedPhone });
gtag('set', 'user_data', { phone_number: hashedPhone });
```

#### User ID Matching

```typescript
// Your own internal user ID
const userId = 'user_12345';

// Pass to ad platforms
fbq('init', 'PIXEL_ID', { external_id: userId });
gtag('config', 'GA_ID', { user_id: userId });
lintrk('track', { user_id: userId });

// Now all platforms know this device = user_12345
```

#### Cross-Site Login Tracking

Many users log into third-party services on your site:

```typescript
// Detect when user logs into Google/Facebook/LinkedIn on your site
window.addEventListener('message', (event) => {
  if (event.data.type === 'oauth_login') {
    const provider = event.data.provider; // 'google', 'facebook', 'linkedin'
    const providerId = event.data.id;

    // Link this device to their social account
    fetch('/api/identity/link-social', {
      method: 'POST',
      body: JSON.stringify({
        provider,
        providerId: hashId(providerId),
        deviceId: getCurrentDeviceId()
      })
    });
  }
});
```

### 2. Probabilistic Matching (Statistical)

**When no login available** - uses patterns and fingerprints to guess if devices belong to same person.

#### Device Fingerprint Similarity

```typescript
interface DeviceFingerprint {
  userAgent: string;
  screenResolution: string;
  timezone: string;
  language: string;
  fonts: string[];
  plugins: string[];
  canvas: string;
  webgl: string;
  audio: string;
}

function calculateFingerprintSimilarity(fp1: DeviceFingerprint, fp2: DeviceFingerprint): number {
  let score = 0;
  let maxScore = 0;

  // Compare each attribute
  if (fp1.timezone === fp2.timezone) score += 10;
  maxScore += 10;

  if (fp1.language === fp2.language) score += 10;
  maxScore += 10;

  if (fp1.screenResolution === fp2.screenResolution) score += 5;
  maxScore += 5;

  // Font similarity (Jaccard index)
  const fontSimilarity = jaccardIndex(fp1.fonts, fp2.fonts);
  score += fontSimilarity * 20;
  maxScore += 20;

  // Canvas/WebGL similarity
  if (fp1.canvas === fp2.canvas) score += 25;
  maxScore += 25;

  if (fp1.webgl === fp2.webgl) score += 30;
  maxScore += 30;

  return score / maxScore;  // 0.0 to 1.0
}

function jaccardIndex(set1: string[], set2: string[]): number {
  const intersection = set1.filter(x => set2.includes(x)).length;
  const union = new Set([...set1, ...set2]).size;
  return intersection / union;
}

// Match devices with high fingerprint similarity
interface ProbabilisticMatch {
  device1Id: string;
  device2Id: string;
  similarityScore: number;
  confidence: number;
}

async function findProbableMatches(): Promise<ProbabilisticMatch[]> {
  const devices = await getAllDeviceFingerprints();
  const matches: ProbabilisticMatch[] = [];

  for (let i = 0; i < devices.length; i++) {
    for (let j = i + 1; j < devices.length; j++) {
      const similarity = calculateFingerprintSimilarity(
        devices[i].fingerprint,
        devices[j].fingerprint
      );

      // If similarity > 80%, probably same person
      if (similarity > 0.8) {
        matches.push({
          device1Id: devices[i].id,
          device2Id: devices[j].id,
          similarityScore: similarity,
          confidence: similarity  // 0.8 to 1.0
        });
      }
    }
  }

  return matches;
}
```

#### Behavioral Pattern Matching

```typescript
interface BehavioralPattern {
  // Temporal patterns
  activeHours: number[];           // [9, 10, 11, 14, 15, 16, 17, 20, 21]
  activeDays: string[];            // ['Monday', 'Tuesday', 'Wednesday', ...]
  sessionDuration: number;         // Average minutes per session

  // Content interests
  topCategories: string[];         // ['AI', 'machine learning', 'protein folding']
  topPages: string[];              // Most visited pages

  // Geographic patterns
  primaryLocation: {
    city: string;
    timezone: string;
  };

  // Network patterns
  commonISPs: string[];            // ['Comcast', 'AT&T']
  commonIPs: string[];             // IP ranges (hashed)
}

function calculateBehavioralSimilarity(p1: BehavioralPattern, p2: BehavioralPattern): number {
  let score = 0;

  // Time overlap
  const hourOverlap = p1.activeHours.filter(h => p2.activeHours.includes(h)).length;
  score += (hourOverlap / 24) * 20;  // Max 20 points

  // Interest overlap
  const interestOverlap = p1.topCategories.filter(c => p2.topCategories.includes(c)).length;
  score += (interestOverlap / Math.max(p1.topCategories.length, p2.topCategories.length)) * 30;

  // Location match
  if (p1.primaryLocation.city === p2.primaryLocation.city) score += 25;
  if (p1.primaryLocation.timezone === p2.primaryLocation.timezone) score += 15;

  // Network overlap
  const networkOverlap = p1.commonISPs.filter(isp => p2.commonISPs.includes(isp)).length;
  score += (networkOverlap / 3) * 10;

  return score / 100;  // 0.0 to 1.0
}
```

#### IP Address Proximity

```typescript
function areIPsFromSameHousehold(ip1: string, ip2: string): boolean {
  // Check if IPs are in same /24 subnet (home network)
  const subnet1 = ip1.split('.').slice(0, 3).join('.');
  const subnet2 = ip2.split('.').slice(0, 3).join('.');

  return subnet1 === subnet2;
}

// Weight this signal
interface IPProximityMatch {
  sameSubnet: boolean;
  weight: number;  // 0.7 if true, 0.1 if false
}
```

#### Combined Probabilistic Scoring

```typescript
interface ProbabilisticIdentityMatch {
  device1: string;
  device2: string;

  signals: {
    fingerprintSimilarity: number;    // 0.0 to 1.0
    behavioralSimilarity: number;     // 0.0 to 1.0
    ipProximity: number;              // 0.0 to 1.0
    temporalOverlap: number;          // 0.0 to 1.0
    geoProximity: number;             // 0.0 to 1.0
  };

  weights: {
    fingerprint: 0.30,
    behavioral: 0.25,
    ipProximity: 0.20,
    temporal: 0.15,
    geo: 0.10
  };

  finalScore: number;                 // Weighted average
  confidence: 'low' | 'medium' | 'high';
}

function calculateProbabilisticMatch(device1: any, device2: any): ProbabilisticIdentityMatch {
  const signals = {
    fingerprintSimilarity: calculateFingerprintSimilarity(device1.fingerprint, device2.fingerprint),
    behavioralSimilarity: calculateBehavioralSimilarity(device1.behavior, device2.behavior),
    ipProximity: areIPsFromSameHousehold(device1.ip, device2.ip) ? 0.7 : 0.1,
    temporalOverlap: calculateTemporalOverlap(device1.activeHours, device2.activeHours),
    geoProximity: calculateGeoProximity(device1.location, device2.location)
  };

  const weights = {
    fingerprint: 0.30,
    behavioral: 0.25,
    ipProximity: 0.20,
    temporal: 0.15,
    geo: 0.10
  };

  const finalScore =
    signals.fingerprintSimilarity * weights.fingerprint +
    signals.behavioralSimilarity * weights.behavioral +
    signals.ipProximity * weights.ipProximity +
    signals.temporalOverlap * weights.temporal +
    signals.geoProximity * weights.geo;

  let confidence: 'low' | 'medium' | 'high';
  if (finalScore >= 0.8) confidence = 'high';
  else if (finalScore >= 0.6) confidence = 'medium';
  else confidence = 'low';

  return {
    device1: device1.id,
    device2: device2.id,
    signals,
    weights,
    finalScore,
    confidence
  };
}
```

### 3. Graph-Based Identity Resolution

Build an identity graph connecting all signals:

```typescript
class IdentityGraph {
  // Graph structure: nodes = devices, edges = matches
  private nodes: Map<string, DeviceNode> = new Map();
  private edges: Map<string, IdentityEdge[]> = new Map();

  addDeterministicLink(deviceId1: string, deviceId2: string, via: string) {
    this.addEdge({
      from: deviceId1,
      to: deviceId2,
      type: 'deterministic',
      via,  // 'email', 'phone', 'userId'
      confidence: 1.0,
      createdAt: new Date()
    });
  }

  addProbabilisticLink(deviceId1: string, deviceId2: string, score: number) {
    if (score >= 0.6) {  // Threshold
      this.addEdge({
        from: deviceId1,
        to: deviceId2,
        type: 'probabilistic',
        via: 'fingerprint+behavior',
        confidence: score,
        createdAt: new Date()
      });
    }
  }

  // Find all devices connected to a given device
  getAllConnectedDevices(deviceId: string, minConfidence: number = 0.6): string[] {
    const visited = new Set<string>();
    const queue = [deviceId];
    const connected: string[] = [];

    while (queue.length > 0) {
      const current = queue.shift()!;
      if (visited.has(current)) continue;

      visited.add(current);
      connected.push(current);

      // Find all edges from this node
      const edges = this.edges.get(current) || [];
      for (const edge of edges) {
        if (edge.confidence >= minConfidence && !visited.has(edge.to)) {
          queue.push(edge.to);
        }
      }
    }

    return connected;
  }

  // Assign a persistent person ID to a cluster of devices
  getPersonId(deviceId: string): string {
    const cluster = this.getAllConnectedDevices(deviceId, 0.7);

    // Sort cluster IDs and hash to create stable person ID
    cluster.sort();
    const clusterStr = cluster.join(',');
    return `person_${hashString(clusterStr)}`;
  }
}
```

### 4. Third-Party Identity Resolution Services

Commercial services that do this at scale:

#### LiveRamp IdentityLink

```typescript
// LiveRamp provides a universal identifier
interface LiveRampIdentity {
  rampId: string;              // Universal ID across devices
  deviceGraph: {
    cookieId: string,
    mobileAdId: string,
    hashedEmail: string,
    hashedPhone: string
  }[];
}

// Integration
async function enrichWithLiveRamp(visitorId: string) {
  const response = await fetch('https://api.liveramp.com/identity/enrich', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer YOUR_API_KEY',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      identifiers: {
        cookie_id: visitorId,
        hashed_email: getHashedEmail(),
      }
    })
  });

  const identity = await response.json();
  return identity.rampId;  // Use this as universal ID
}
```

#### The Trade Desk UID 2.0

```typescript
// Privacy-conscious universal ID based on hashed email
interface UID2Identity {
  uid2Token: string;           // Encrypted ID
  advertisingToken: string;    // For ad platforms
}

// Integration
async function getUID2Token(email: string) {
  const response = await fetch('https://operator.uid2.com/v2/token/generate', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer YOUR_API_KEY',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      email: email.toLowerCase(),
      optout_check: 1
    })
  });

  const uid2 = await response.json();
  return uid2.advertising_token;
}

// Pass UID2 to ad platforms
fbq('init', 'PIXEL_ID', { uid2_token: uid2Token });
gtag('set', 'user_data', { uid2_token: uid2Token });
```

#### Tapad Device Graph

```typescript
// Tapad specializes in cross-device matching
interface TapadIdentity {
  tapadId: string;             // Universal device graph ID
  devices: Array<{
    type: 'mobile' | 'desktop' | 'tablet' | 'ctv',
    platform: string,
    lastSeen: Date
  }>;
  confidence: number;
}

// Use Tapad audiences in DSPs
```

## Advanced Cross-Device Strategies

### 1. WiFi Network Fingerprinting

Detect when multiple devices connect from same WiFi:

```typescript
// Collect WiFi information (limited by browser)
interface WiFiSignal {
  // Can't get SSID directly, but can infer from:
  publicIP: string;            // Same public IP = same WiFi
  ipSubnet: string;            // Same /24 = likely same household
  connectionSpeed: number;     // Similar speed patterns
  isp: string;                 // Same ISP
  geolocation: {               // Within 50 meters = same location
    latitude: number,
    longitude: number
  };
}

// Match devices on same WiFi
function detectSameWiFi(device1: WiFiSignal, device2: WiFiSignal): boolean {
  // Same public IP within 1 hour window
  if (device1.publicIP === device2.publicIP) {
    return true;
  }

  // Same GPS location within 50 meters
  const distance = haversineDistance(
    device1.geolocation,
    device2.geolocation
  );

  return distance < 0.05;  // 50 meters
}
```

### 2. Household Graph

Group devices by household, then individuals within household:

```typescript
interface Household {
  householdId: string;
  address?: string;
  ipRange: string;
  members: Person[];
}

interface Person {
  personId: string;
  devices: Device[];
  role: 'primary' | 'secondary';  // Inferred
}

// Example: Roshan Rao's household
const household: Household = {
  householdId: 'hh_abc123',
  address: '123 Main St, Menlo Park, CA',
  ipRange: '192.168.1.0/24',
  members: [
    {
      personId: 'person_roshan',
      devices: [
        { type: 'laptop', id: 'desktop_abc123', primaryUser: true },
        { type: 'phone', id: 'mobile_def456', primaryUser: true }
      ],
      role: 'primary'
    },
    {
      personId: 'person_spouse',
      devices: [
        { type: 'laptop', id: 'desktop_xyz789', primaryUser: true },
        { type: 'phone', id: 'mobile_uvw012', primaryUser: true }
      ],
      role: 'secondary'
    },
    {
      personId: 'person_shared',  // Shared devices (tablet, TV)
      devices: [
        { type: 'tablet', id: 'tablet_ghi789', primaryUser: false },
        { type: 'smart_tv', id: 'ctv_jkl012', primaryUser: false }
      ],
      role: 'secondary'
    }
  ]
};

// Target household vs individual
// Household: Show generic brand ads
// Individual: Show personalized product ads
```

### 3. Cross-Device Attribution

Track conversions across devices:

```typescript
interface CrossDeviceJourney {
  personId: string;

  touchpoints: Array<{
    deviceId: string;
    deviceType: 'mobile' | 'desktop' | 'tablet',
    platform: string;          // 'facebook', 'google', 'linkedin'
    action: string;            // 'ad_click', 'page_view', 'video_view'
    timestamp: Date;
  }>;

  conversion?: {
    deviceId: string;          // May be different from initial touch
    value: number;
    timestamp: Date;
  };
}

// Example: Roshan Rao's journey
const journey: CrossDeviceJourney = {
  personId: 'person_roshan',
  touchpoints: [
    {
      deviceId: 'mobile_def456',
      deviceType: 'mobile',
      platform: 'linkedin',
      action: 'ad_click',
      timestamp: new Date('2025-01-10T09:30:00Z')
    },
    {
      deviceId: 'desktop_abc123',
      deviceType: 'desktop',
      platform: 'google',
      action: 'page_view',
      timestamp: new Date('2025-01-10T14:00:00Z')
    },
    {
      deviceId: 'mobile_def456',
      deviceType: 'mobile',
      platform: 'facebook',
      action: 'video_view',
      timestamp: new Date('2025-01-11T20:15:00Z')
    }
  ],
  conversion: {
    deviceId: 'desktop_abc123',  // Converted on desktop, but saw ads on mobile
    value: 299.00,
    timestamp: new Date('2025-01-12T10:00:00Z')
  }
};

// Attribution: Credit to LinkedIn (first touch on mobile)
//              OR Google (last touch before conversion)
//              OR All three (multi-touch)
```

### 4. Connected TV (CTV) Matching

Link TV viewing to other devices:

```typescript
interface CTVIdentityMatch {
  ctvDeviceId: string;         // Smart TV device ID
  householdIp: string;         // TV's IP address

  // Match to other devices on same IP
  linkedDevices: Array<{
    deviceId: string,
    type: 'mobile' | 'desktop' | 'tablet',
    confidence: number
  }>;
}

// Use case: Show ad on TV, retarget on mobile
async function ctvToMobileRetargeting(ctvAdView: any) {
  // Find mobile devices in same household
  const mobileDevices = await findMobileDevicesOnSameIP(ctvAdView.ip);

  // Retarget those mobile devices
  for (const device of mobileDevices) {
    await addToRetargetingAudience(device.id, 'viewed_ctv_ad');
  }
}
```

## Privacy-Preserving Identity Resolution

### 1. Hashing & Encryption

Always hash PII before sharing:

```typescript
import crypto from 'crypto';

function hashEmail(email: string): string {
  // Normalize: lowercase, trim whitespace
  const normalized = email.toLowerCase().trim();

  // SHA-256 hash
  return crypto.createHash('sha256').update(normalized).digest('hex');
}

function hashPhone(phone: string): string {
  // Normalize: remove non-digits, add country code
  const digits = phone.replace(/\D/g, '');
  const normalized = digits.startsWith('1') ? digits : `1${digits}`;

  return crypto.createHash('sha256').update(normalized).digest('hex');
}

// Example
const hashedEmail = hashEmail('roshan.rao@evolutionaryscale.ai');
// Result: '8f4e3c9a2b1d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1'

// This can be shared with ad platforms without exposing the email
fbq('init', 'PIXEL_ID', { em: hashedEmail });
```

### 2. Differential Privacy

Add noise to prevent re-identification:

```typescript
function addDifferentialPrivacy(value: number, epsilon: number = 1.0): number {
  // Add Laplace noise
  const noise = sampleLaplace(1.0 / epsilon);
  return value + noise;
}

function sampleLaplace(scale: number): number {
  const u = Math.random() - 0.5;
  return -scale * Math.sign(u) * Math.log(1 - 2 * Math.abs(u));
}

// Example: Report aggregate stats with privacy
const actualPageViews = 1532;
const privatizedPageViews = addDifferentialPrivacy(actualPageViews);
// Result: ~1528 (close but not exact)
```

### 3. Federated Learning

Train ML models without sharing raw data:

```typescript
// Each device trains locally, only shares model updates
class FederatedIdentityModel {
  async trainLocally(localData: any[]) {
    // Train on device
    const modelUpdate = await this.train(localData);

    // Send only aggregated weights (not raw data)
    return modelUpdate;
  }

  async aggregateUpdates(updates: any[]) {
    // Server aggregates all device updates
    const globalModel = this.average(updates);
    return globalModel;
  }
}
```

## Database Schema for Identity Resolution

```sql
-- Devices table
CREATE TABLE devices (
  id TEXT PRIMARY KEY,              -- device_ULID
  device_type TEXT NOT NULL,        -- mobile, desktop, tablet, ctv
  cookie_id TEXT,
  mobile_ad_id TEXT,               -- IDFA (iOS) or AAID (Android)
  fingerprint_hash TEXT,
  first_seen DATETIME NOT NULL,
  last_seen DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Identity links (deterministic)
CREATE TABLE identity_links (
  id TEXT PRIMARY KEY,              -- link_ULID
  device_id TEXT NOT NULL,
  identifier_type TEXT NOT NULL,   -- email, phone, userId
  identifier_hash TEXT NOT NULL,   -- Hashed PII
  linked_at DATETIME NOT NULL,
  link_count INTEGER DEFAULT 1,    -- How many times this link observed
  confidence REAL DEFAULT 1.0,     -- Always 1.0 for deterministic

  FOREIGN KEY (device_id) REFERENCES devices(id)
);

-- Probabilistic matches
CREATE TABLE probabilistic_matches (
  id TEXT PRIMARY KEY,              -- match_ULID
  device1_id TEXT NOT NULL,
  device2_id TEXT NOT NULL,

  -- Individual signal scores
  fingerprint_score REAL,
  behavioral_score REAL,
  ip_proximity_score REAL,
  temporal_score REAL,
  geo_score REAL,

  -- Combined score
  final_score REAL NOT NULL,
  confidence TEXT NOT NULL,        -- low, medium, high

  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_validated DATETIME,

  FOREIGN KEY (device1_id) REFERENCES devices(id),
  FOREIGN KEY (device2_id) REFERENCES devices(id)
);

-- Person clusters (identity graph)
CREATE TABLE persons (
  id TEXT PRIMARY KEY,              -- person_ULID
  stable_id TEXT UNIQUE NOT NULL,  -- Stable hash of device cluster
  device_count INTEGER DEFAULT 1,
  first_seen DATETIME NOT NULL,
  last_seen DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Device-to-person mapping
CREATE TABLE device_person_map (
  device_id TEXT NOT NULL,
  person_id TEXT NOT NULL,
  confidence REAL NOT NULL,        -- How sure we are this device belongs to this person
  assigned_at DATETIME NOT NULL,

  PRIMARY KEY (device_id, person_id),
  FOREIGN KEY (device_id) REFERENCES devices(id),
  FOREIGN KEY (person_id) REFERENCES persons(id)
);

-- Cross-device journeys
CREATE TABLE cross_device_journeys (
  id TEXT PRIMARY KEY,              -- journey_ULID
  person_id TEXT NOT NULL,

  -- Journey metadata
  start_device_id TEXT NOT NULL,
  end_device_id TEXT,              -- May be different device
  conversion_device_id TEXT,       -- Device where conversion happened

  total_touchpoints INTEGER DEFAULT 0,
  unique_devices INTEGER DEFAULT 1,

  started_at DATETIME NOT NULL,
  converted_at DATETIME,

  FOREIGN KEY (person_id) REFERENCES persons(id),
  FOREIGN KEY (start_device_id) REFERENCES devices(id),
  FOREIGN KEY (end_device_id) REFERENCES devices(id),
  FOREIGN KEY (conversion_device_id) REFERENCES devices(id)
);

-- Journey touchpoints
CREATE TABLE journey_touchpoints (
  id TEXT PRIMARY KEY,              -- touchpoint_ULID
  journey_id TEXT NOT NULL,
  device_id TEXT NOT NULL,

  platform TEXT NOT NULL,          -- facebook, google, linkedin, etc.
  action TEXT NOT NULL,            -- ad_click, page_view, video_view
  timestamp DATETIME NOT NULL,

  FOREIGN KEY (journey_id) REFERENCES cross_device_journeys(id),
  FOREIGN KEY (device_id) REFERENCES devices(id)
);

-- Household graph
CREATE TABLE households (
  id TEXT PRIMARY KEY,              -- household_ULID
  ip_range TEXT,                   -- 192.168.1.0/24
  geo_hash TEXT,                   -- Geohash of approximate location
  person_count INTEGER DEFAULT 1,
  device_count INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE household_members (
  household_id TEXT NOT NULL,
  person_id TEXT NOT NULL,
  role TEXT,                       -- primary, secondary, child

  PRIMARY KEY (household_id, person_id),
  FOREIGN KEY (household_id) REFERENCES households(id),
  FOREIGN KEY (person_id) REFERENCES persons(id)
);

-- Indexes
CREATE INDEX idx_devices_cookie ON devices(cookie_id);
CREATE INDEX idx_devices_mobile_ad ON devices(mobile_ad_id);
CREATE INDEX idx_identity_links_hash ON identity_links(identifier_hash);
CREATE INDEX idx_device_person_person ON device_person_map(person_id);
CREATE INDEX idx_journeys_person ON cross_device_journeys(person_id);
```

## Implementation Example

```typescript
class IdentityResolutionEngine {
  private db: Database;
  private graph: IdentityGraph;

  async resolveIdentity(deviceId: string): Promise<string> {
    // 1. Check for deterministic matches
    const deterministicMatches = await this.findDeterministicMatches(deviceId);

    if (deterministicMatches.length > 0) {
      // Use deterministic matches (100% confidence)
      return this.createOrGetPersonId(deterministicMatches);
    }

    // 2. Fall back to probabilistic matching
    const probabilisticMatches = await this.findProbabilisticMatches(deviceId);

    if (probabilisticMatches.length > 0) {
      // Filter by confidence threshold
      const highConfidenceMatches = probabilisticMatches.filter(m => m.confidence >= 0.7);

      if (highConfidenceMatches.length > 0) {
        return this.createOrGetPersonId(highConfidenceMatches.map(m => m.device2_id));
      }
    }

    // 3. No matches found - create new person
    return this.createNewPerson(deviceId);
  }

  private async findDeterministicMatches(deviceId: string): Promise<string[]> {
    // Find all devices linked via email/phone/userId
    const links = await this.db.all(`
      SELECT DISTINCT d2.device_id
      FROM identity_links l1
      JOIN identity_links l2 ON l1.identifier_hash = l2.identifier_hash
      JOIN devices d2 ON l2.device_id = d2.id
      WHERE l1.device_id = ?
        AND l2.device_id != ?
    `, [deviceId, deviceId]);

    return links.map(l => l.device_id);
  }

  private async findProbabilisticMatches(deviceId: string): Promise<any[]> {
    return await this.db.all(`
      SELECT device2_id, final_score as confidence
      FROM probabilistic_matches
      WHERE device1_id = ?
        AND final_score >= 0.6
      ORDER BY final_score DESC
    `, [deviceId]);
  }

  private async createOrGetPersonId(deviceIds: string[]): Promise<string> {
    // Check if any device already has person ID
    const existingPerson = await this.db.get(`
      SELECT person_id
      FROM device_person_map
      WHERE device_id IN (${deviceIds.map(() => '?').join(',')})
      ORDER BY confidence DESC
      LIMIT 1
    `, deviceIds);

    if (existingPerson) {
      // Link all devices to this person
      for (const deviceId of deviceIds) {
        await this.linkDeviceToPerson(deviceId, existingPerson.person_id);
      }
      return existingPerson.person_id;
    }

    // Create new person
    return await this.createNewPerson(deviceIds[0]);
  }

  private async createNewPerson(deviceId: string): Promise<string> {
    const personId = `person_${ulid()}`;
    const stableId = hashString(deviceId);  // Will update as cluster grows

    await this.db.run(`
      INSERT INTO persons (id, stable_id, device_count, first_seen, last_seen)
      VALUES (?, ?, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `, [personId, stableId]);

    await this.linkDeviceToPerson(deviceId, personId);

    return personId;
  }

  private async linkDeviceToPerson(deviceId: string, personId: string): Promise<void> {
    await this.db.run(`
      INSERT INTO device_person_map (device_id, person_id, confidence, assigned_at)
      VALUES (?, ?, 1.0, CURRENT_TIMESTAMP)
      ON CONFLICT (device_id, person_id) DO UPDATE SET
        confidence = 1.0,
        assigned_at = CURRENT_TIMESTAMP
    `, [deviceId, personId]);
  }

  // Public API for ad platforms
  async getUniversalId(deviceId: string): Promise<string> {
    const personId = await this.resolveIdentity(deviceId);
    return personId;
  }

  async getAllDevicesForPerson(personId: string): Promise<string[]> {
    const devices = await this.db.all(`
      SELECT device_id
      FROM device_person_map
      WHERE person_id = ?
        AND confidence >= 0.7
    `, [personId]);

    return devices.map(d => d.device_id);
  }
}
```

## Targeting Roshan Rao Across Devices

```typescript
// 1. Roshan visits on desktop
const desktopVisit = {
  deviceId: 'desktop_abc123',
  cookieId: 'cookie_xyz789',
  ip: '192.168.1.42'
};

// 2. Resolution engine creates person ID
const personId = await identityEngine.resolveIdentity(desktopVisit.deviceId);
// Result: person_roshan_xyz

// 3. Later, Roshan browses on phone
const mobileVisit = {
  deviceId: 'mobile_def456',
  idfa: 'idfa_ios_789',
  ip: '192.168.1.42',  // Same IP
  fingerprint: { /* similar to desktop */ }
};

// 4. Probabilistic match links mobile to desktop
await identityEngine.computeProbabilisticMatches();
// Result: Mobile device linked to person_roshan_xyz (85% confidence)

// 5. Roshan logs in on mobile
const loginEvent = {
  email: 'roshan.rao@evolutionaryscale.ai',
  deviceId: 'mobile_def456'
};

// 6. Deterministic match upgrades confidence to 100%
await identityEngine.linkDeviceToEmail(
  hashEmail(loginEvent.email),
  loginEvent.deviceId
);

// 7. Now we KNOW both devices = same person
const allDevices = await identityEngine.getAllDevicesForPerson(personId);
// Result: ['desktop_abc123', 'mobile_def456']

// 8. Send person ID to ad platforms
await Promise.all([
  fbq('init', 'PIXEL_ID', { external_id: personId }),
  gtag('set', 'user_data', { user_id: personId }),
  lintrk('track', { user_id: personId })
]);

// 9. Now ads will follow Roshan across ALL devices
// - Desktop Chrome: Google Display ads
// - Mobile Safari: Facebook/Instagram ads
// - iPad: YouTube ads
// - Work laptop: LinkedIn ads
```

## Conclusion

Identity resolution is the foundation of cross-device retargeting. By combining deterministic matching (email/phone/login) with probabilistic matching (fingerprints/behavior/IP), you can accurately track individual users across multiple devices and platforms.

**Key Takeaways:**
1. **Deterministic matching** (login events) = 100% confidence
2. **Probabilistic matching** (fingerprints + behavior) = 60-85% confidence
3. **Graph-based approach** connects all devices to a person ID
4. **Third-party services** (LiveRamp, UID 2.0) provide universal IDs
5. **Cross-device tracking** enables seamless retargeting everywhere
6. **Privacy-preserving** techniques (hashing, encryption) maintain compliance

With identity resolution, you can follow Roshan Rao from his work laptop to personal phone to home tablet, showing him relevant AI tool ads on every platform he uses.
