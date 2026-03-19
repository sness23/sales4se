# RESEARCH: GDPR-Compliant Website Visitor Tracking

## Overview

This document outlines a strategy for tracking website visitors across sessions using IP addresses, browser fingerprints, and session IDs while maintaining full GDPR compliance.

## GDPR Compliance Requirements

### Core Principles

1. **Lawfulness, Fairness, and Transparency** - Users must be informed about data collection
2. **Purpose Limitation** - Data collected only for specified, legitimate purposes
3. **Data Minimization** - Only collect data that is necessary
4. **Accuracy** - Keep data accurate and up-to-date
5. **Storage Limitation** - Retain data only as long as necessary
6. **Integrity and Confidentiality** - Secure data appropriately
7. **Accountability** - Demonstrate compliance

### Legal Basis for Processing

For visitor tracking, the most common legal bases are:

- **Consent** (Article 6(1)(a)) - Most common for tracking
- **Legitimate Interest** (Article 6(1)(f)) - For essential analytics only
- **Contract** (Article 6(1)(b)) - If tracking is necessary for service delivery

**Recommendation:** Use explicit consent for non-essential tracking features.

## Tracking Architecture

### Data Points

#### 1. IP Address (Pseudonymous Data)
- **Storage:** Hash or truncate IP addresses
- **Purpose:** Geolocation, fraud detection
- **Retention:** 30-90 days maximum
- **Anonymization:** Remove last octet (IPv4) or last 80 bits (IPv6)

```typescript
// Example IP anonymization
function anonymizeIP(ip: string): string {
  if (ip.includes(':')) {
    // IPv6 - keep first 48 bits
    return ip.split(':').slice(0, 3).join(':') + ':0000:0000:0000:0000';
  } else {
    // IPv4 - remove last octet
    return ip.split('.').slice(0, 3).join('.') + '.0';
  }
}
```

#### 2. Browser Fingerprint (Pseudonymous Data)
- **Components:** User-agent, screen resolution, timezone, language, plugins
- **Storage:** Hashed fingerprint
- **Purpose:** Cross-session visitor recognition
- **Limitation:** Don't use for cross-site tracking

```typescript
interface BrowserFingerprint {
  userAgent: string;
  screenResolution: string;
  timezone: string;
  language: string;
  colorDepth: number;
  // Exclude: Canvas fingerprinting, WebGL, AudioContext (too invasive)
}

function hashFingerprint(fp: BrowserFingerprint): string {
  const data = JSON.stringify(fp);
  return crypto.createHash('sha256').update(data).digest('hex');
}
```

#### 3. Session ID (Non-Personal Data)
- **Storage:** First-party cookie or session storage
- **Purpose:** Session tracking
- **Retention:** Session duration or 24 hours
- **Implementation:** Use httpOnly, secure, SameSite=Strict flags

### Database Schema

```typescript
interface VisitorSession {
  id: string;                    // ULID
  visitorId: string;             // Hashed fingerprint
  sessionId: string;             // Session cookie value
  ipHash: string;                // Anonymized IP hash
  timestamp: Date;

  // Browser info (non-invasive)
  userAgent: string;
  language: string;
  timezone: string;

  // Page views
  pages: PageView[];

  // Consent
  consentGiven: boolean;
  consentTimestamp: Date | null;
  consentVersion: string;        // Track which privacy policy version

  // Geolocation (approximate)
  country?: string;
  region?: string;                // State/province level only

  // Metadata
  createdAt: Date;
  expiresAt: Date;               // Auto-delete after 90 days
}

interface PageView {
  url: string;
  referrer: string;
  timestamp: Date;
  durationSeconds: number;
}
```

## Implementation Strategy

### 1. Consent Management

**Cookie Banner Requirements:**
```typescript
interface ConsentOptions {
  necessary: boolean;            // Always true (can't be disabled)
  analytics: boolean;            // Optional: visitor tracking
  marketing: boolean;            // Optional: campaign tracking
}

// Show banner on first visit
// Store consent in localStorage + cookie
// Respect DNT (Do Not Track) header
// Allow easy opt-out
```

**Banner Copy Example:**
```
We use cookies to improve your experience on our site.
- Essential cookies: Required for site functionality (always on)
- Analytics cookies: Help us understand how you use our site (optional)
- Marketing cookies: Used to show relevant ads (optional)

[Accept All] [Reject Non-Essential] [Customize]
```

### 2. Tracking Script

```typescript
class GDPRCompliantTracker {
  private visitorId: string | null = null;
  private sessionId: string | null = null;
  private consentGiven: boolean = false;

  constructor() {
    this.checkConsent();
    this.initializeSession();
  }

  private checkConsent(): void {
    const consent = localStorage.getItem('tracking_consent');
    if (consent) {
      const consentData = JSON.parse(consent);
      this.consentGiven = consentData.analytics === true;
    }
  }

  private async initializeSession(): Promise<void> {
    if (!this.consentGiven) {
      // Only track essential data without consent
      this.sessionId = this.generateSessionId();
      return;
    }

    // With consent, generate visitor ID from fingerprint
    const fingerprint = await this.generateFingerprint();
    this.visitorId = this.hashData(fingerprint);
    this.sessionId = this.generateSessionId();

    // Send to backend
    await this.registerSession();
  }

  private async generateFingerprint(): Promise<BrowserFingerprint> {
    return {
      userAgent: navigator.userAgent,
      screenResolution: `${screen.width}x${screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      language: navigator.language,
      colorDepth: screen.colorDepth,
    };
  }

  private hashData(data: any): string {
    const str = JSON.stringify(data);
    // Use SubtleCrypto for client-side hashing
    return btoa(str); // Simplified - use proper SHA-256 in production
  }

  private generateSessionId(): string {
    return crypto.randomUUID();
  }

  async trackPageView(url: string): Promise<void> {
    if (!this.consentGiven) return;

    await fetch('/api/track/pageview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url,
        referrer: document.referrer,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  async registerSession(): Promise<void> {
    await fetch('/api/track/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        userAgent: navigator.userAgent,
        language: navigator.language,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      }),
    });
  }
}
```

### 3. Backend API Endpoints

```typescript
// POST /api/track/session
app.post('/api/track/session', async (req, res) => {
  // Check consent header
  if (!req.headers['x-tracking-consent']) {
    return res.status(403).json({ error: 'Consent required' });
  }

  const { visitorId, sessionId, userAgent, language, timezone } = req.body;

  // Anonymize IP
  const ipHash = anonymizeIP(req.ip);

  // Store session
  await db.run(`
    INSERT INTO visitor_sessions
    (id, visitor_id, session_id, ip_hash, user_agent, language, timezone, consent_given, expires_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, datetime('now', '+90 days'))
  `, [generateULID(), visitorId, sessionId, ipHash, userAgent, language, timezone]);

  res.json({ success: true });
});

// POST /api/track/pageview
app.post('/api/track/pageview', async (req, res) => {
  if (!req.headers['x-tracking-consent']) {
    return res.status(403).json({ error: 'Consent required' });
  }

  const { visitorId, sessionId, url, referrer } = req.body;

  await db.run(`
    INSERT INTO page_views
    (id, session_id, visitor_id, url, referrer, timestamp)
    VALUES (?, ?, ?, ?, ?, ?)
  `, [generateULID(), sessionId, visitorId, url, referrer, new Date().toISOString()]);

  res.json({ success: true });
});

// Data subject rights endpoints
// GET /api/privacy/export - Export user data
// DELETE /api/privacy/delete - Delete user data
// POST /api/privacy/opt-out - Opt out of tracking
```

### 4. Data Retention & Auto-Deletion

```typescript
// Cron job: Run daily
async function cleanupExpiredSessions() {
  // Delete sessions older than 90 days
  await db.run(`
    DELETE FROM visitor_sessions
    WHERE expires_at < datetime('now')
  `);

  // Delete orphaned page views
  await db.run(`
    DELETE FROM page_views
    WHERE session_id NOT IN (SELECT id FROM visitor_sessions)
  `);

  console.log('Cleanup completed');
}
```

## GDPR Compliance Checklist

### Required Documentation

- [ ] **Privacy Policy** - Clearly explain what data is collected and why
- [ ] **Cookie Policy** - List all cookies, purposes, and durations
- [ ] **Data Processing Agreement** - If using third-party analytics
- [ ] **Records of Processing Activities** (ROPA) - Internal documentation

### Required Features

- [ ] **Consent Banner** - Clear, granular consent options
- [ ] **Opt-Out Mechanism** - Easy way to withdraw consent
- [ ] **Data Export** - Allow users to download their data (JSON format)
- [ ] **Data Deletion** - Allow users to request full deletion
- [ ] **Data Anonymization** - Hash/truncate identifying data
- [ ] **Access Logs** - Track who accesses visitor data
- [ ] **Auto-Deletion** - Remove data after retention period
- [ ] **DNT Respect** - Honor Do Not Track browser setting

### Privacy Policy Language

```markdown
## Visitor Tracking

We collect the following information to improve our website:

**With Your Consent:**
- Browser fingerprint (hashed)
- Pages you visit
- Time spent on each page
- Approximate location (country/region only)
- Anonymized IP address (last digits removed)

**Automatically (Essential Cookies):**
- Session ID (for site functionality)
- Login status

**How We Use This Data:**
- Understand website usage patterns
- Improve user experience
- Detect fraudulent activity

**Data Retention:**
- Visitor data: 90 days
- Session data: 24 hours
- Automatically deleted after expiration

**Your Rights:**
- Export your data: [Link]
- Delete your data: [Link]
- Opt out of tracking: [Link]
- Update consent preferences: [Link]

**Third Parties:**
We do not share visitor tracking data with third parties.
```

## Best Practices

### Do's ✅

1. **Get explicit consent** before tracking non-essential data
2. **Anonymize IP addresses** immediately upon collection
3. **Use first-party cookies** only (no third-party tracking)
4. **Hash browser fingerprints** before storage
5. **Implement auto-deletion** after 90 days maximum
6. **Provide easy opt-out** mechanisms
7. **Honor DNT headers** and global privacy controls
8. **Document everything** in privacy policy
9. **Use minimal data** - only what's necessary
10. **Encrypt data at rest** and in transit

### Don'ts ❌

1. **Don't track without consent** (except essential functions)
2. **Don't use invasive fingerprinting** (Canvas, WebGL, AudioContext)
3. **Don't share data** with third parties without consent
4. **Don't track across domains** without explicit consent
5. **Don't use persistent identifiers** without justification
6. **Don't ignore data deletion requests**
7. **Don't collect more data** than stated in privacy policy
8. **Don't assume consent** - require explicit action
9. **Don't use dark patterns** to trick users into consent
10. **Don't forget about cookie banners** on first visit

## Cross-Session Visitor Recognition

### Strategy: Probabilistic Matching

Instead of persistent cookies, use a combination of factors:

```typescript
interface VisitorSignature {
  fingerprintHash: string;        // Weight: 40%
  ipHashPrefix: string;           // Weight: 20% (same subnet)
  userAgent: string;              // Weight: 20%
  timezone: string;               // Weight: 10%
  language: string;               // Weight: 10%
}

function calculateVisitorMatchScore(
  sig1: VisitorSignature,
  sig2: VisitorSignature
): number {
  let score = 0;

  if (sig1.fingerprintHash === sig2.fingerprintHash) score += 40;
  if (sig1.ipHashPrefix === sig2.ipHashPrefix) score += 20;
  if (sig1.userAgent === sig2.userAgent) score += 20;
  if (sig1.timezone === sig2.timezone) score += 10;
  if (sig1.language === sig2.language) score += 10;

  return score;
}

// Score >= 70: Likely same visitor
// Score < 70: Treat as new visitor
```

**Note:** This is less accurate than persistent cookies but respects privacy better.

## Alternative: Server-Side Analytics Only

For maximum privacy, consider server-side-only tracking:

```typescript
// Log only server-side data (no client fingerprinting)
interface ServerSideLog {
  timestamp: Date;
  url: string;
  referrer: string;
  ipHash: string;              // Anonymized
  userAgent: string;
  sessionId: string;           // From cookie
  // No browser fingerprint
  // No persistent visitor ID
}
```

**Trade-off:** Less accurate visitor tracking but higher privacy compliance.

## Integration with FS-CRM

### Entity Type: Visitor

```typescript
// vault/visitors/visitor.schema.json
{
  "type": "object",
  "properties": {
    "id": { "type": "string", "pattern": "^vis_[0-9A-HJKMNP-TV-Z]{26}$" },
    "type": { "const": "visitor" },
    "visitorHash": { "type": "string" },
    "consentGiven": { "type": "boolean" },
    "consentTimestamp": { "type": "string", "format": "date-time" },
    "sessions": { "type": "array", "items": { "type": "string" } },
    "createdAt": { "type": "string", "format": "date-time" },
    "expiresAt": { "type": "string", "format": "date-time" }
  },
  "required": ["id", "type", "visitorHash", "consentGiven"]
}
```

### Event-Sourced Tracking

```typescript
// POST /api/events with type: "visitor:session:created"
{
  "type": "visitor:session:created",
  "entityType": "visitor",
  "entityId": "vis_01hmexz5kz2q9w3n0y7g8r6ktb",
  "data": {
    "sessionId": "ses_01hmexz5kz2q9w3n0y7g8r6ktc",
    "visitorHash": "abc123...",
    "ipHash": "192.168.1.0",
    "userAgent": "Mozilla/5.0...",
    "consentGiven": true,
    "timestamp": "2025-01-15T10:30:00Z"
  }
}
```

## References

- [GDPR Official Text](https://gdpr-info.eu/)
- [ICO Guide to GDPR](https://ico.org.uk/for-organisations/guide-to-data-protection/guide-to-the-general-data-protection-regulation-gdpr/)
- [CNIL Cookies & Trackers](https://www.cnil.fr/en/cookies-and-other-trackers)
- [ePrivacy Directive](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32002L0058)

## Conclusion

GDPR-compliant visitor tracking requires:

1. **Explicit consent** for non-essential tracking
2. **Data minimization** - only collect what's necessary
3. **Anonymization** - hash/truncate identifying data
4. **Transparency** - clear privacy policy
5. **User rights** - easy export/deletion
6. **Auto-deletion** - expire data after 90 days

By following these principles, you can track visitors across sessions while respecting privacy and complying with GDPR regulations.
