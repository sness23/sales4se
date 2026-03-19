# RESEARCH: Canada PIPEDA-Compliant Visitor Tracking

## Overview

This document outlines comprehensive visitor tracking for Canadian-based customers under **PIPEDA** (Personal Information Protection and Electronic Documents Act) and Canada's Anti-Spam Legislation (CASL). While less restrictive than GDPR, PIPEDA still requires consent for most personal data collection and use.

## Legal Framework: PIPEDA vs GDPR

### Key Differences

| Aspect | GDPR (EU) | PIPEDA (Canada) |
|--------|-----------|-----------------|
| **Consent** | Explicit opt-in required | Implied consent allowed in some cases |
| **Cookie Walls** | Prohibited | Generally allowed |
| **Consent Granularity** | Must be granular | Can be bundled |
| **Right to be Forgotten** | Absolute right | Limited to reasonable requests |
| **Data Breach Notification** | 72 hours | As soon as feasible |
| **Fines** | Up to €20M or 4% revenue | Up to $100,000 per violation |

### PIPEDA's 10 Fair Information Principles

1. **Accountability** - Organization responsible for data
2. **Identifying Purposes** - State why collecting data
3. **Consent** - Obtain consent (express or implied)
4. **Limiting Collection** - Collect only what's needed
5. **Limiting Use, Disclosure, and Retention** - Use only for stated purposes
6. **Accuracy** - Keep data accurate
7. **Safeguards** - Protect data appropriately
8. **Openness** - Be transparent about practices
9. **Individual Access** - Provide access to their data
10. **Challenging Compliance** - Allow complaints

### Types of Consent in Canada

**Express Consent** (Opt-in):
- Required for sensitive information
- Required for most commercial electronic messages (CASL)
- Must be clear, affirmative action

**Implied Consent**:
- Allowed when relationship exists
- Allowed when data is publicly available
- Allowed when purpose is obvious
- **Can be used for most website analytics**

**Deemed Consent**:
- Notification provided
- User doesn't opt-out within reasonable time

## Canada-Specific Tracking Strategy

### Simplified Consent Approach

Unlike GDPR, you can use **implied consent** for analytics if:
1. You provide clear notice
2. The purpose is obvious (improving website)
3. You provide opt-out mechanism

```typescript
interface SimplifiedConsent {
  necessary: boolean;           // Always true
  analytics: boolean;           // Implied consent (opt-out)
  marketing: boolean;           // Express consent (opt-in)
}
```

### Cookie Notice (Not Banner)

```html
<!-- Simple notification bar, not blocking modal -->
<div class="cookie-notice">
  <p>
    We use cookies to improve your experience and analyze site usage.
    By continuing to use this site, you consent to our use of cookies.
    <a href="/privacy-policy">Learn more</a> |
    <a href="#" id="opt-out-link">Opt out of analytics</a>
  </p>
  <button id="dismiss-notice">Got it</button>
</div>
```

**Key Differences from GDPR:**
- ✅ Can start tracking immediately (implied consent)
- ✅ Simple dismissible notice instead of blocking banner
- ✅ Opt-out instead of opt-in for analytics
- ✅ Can bundle consent categories
- ✅ Don't need granular per-category controls

## Comprehensive Tracking Implementation

### Cookie Strategy

```typescript
interface CanadianTrackingCookies {
  // Essential (no consent needed)
  _sid: string;                 // Session ID
  _auth: string;                // Authentication token

  // Analytics (implied consent via notice)
  _vid: string;                 // Visitor ID (2 years)
  _fid: string;                 // First visit ID (permanent)
  _last_visit: string;          // Last visit timestamp
  _visit_count: number;         // Total visits
  _page_views: number;          // Total page views
  _session_start: string;       // Session start time

  // Attribution
  _utm_source: string;          // Traffic source (90 days)
  _utm_medium: string;
  _utm_campaign: string;
  _utm_term: string;
  _utm_content: string;
  _referrer: string;

  // Behavioral
  _scroll_depth: number;
  _time_on_site: number;
  _interactions: number;

  // Device fingerprint
  _device_id: string;           // Device fingerprint hash
  _browser_id: string;

  // Marketing (express consent required)
  _marketing_consent: boolean;  // True if opted-in
  _retarget: string;           // Retargeting ID

  // Preferences (implied consent)
  _preferences: string;         // User preferences JSON
  _language: string;
  _timezone: string;
}
```

### Tracking Implementation

```typescript
class CanadianTracker {
  private visitorId: string;
  private sessionId: string;
  private analyticsEnabled: boolean = true;  // Enabled by default (implied consent)
  private marketingEnabled: boolean = false; // Requires opt-in

  constructor() {
    this.checkOptOut();
    this.visitorId = this.getOrCreateVisitorId();
    this.sessionId = this.getOrCreateSessionId();
    this.showNotice();
    this.initialize();
  }

  private checkOptOut(): void {
    // Check if user has opted out
    const optOut = localStorage.getItem('analytics_opt_out');
    if (optOut === 'true') {
      this.analyticsEnabled = false;
      console.log('[Tracker] Analytics disabled by user opt-out');
    }
  }

  private showNotice(): void {
    // Only show if not previously dismissed
    const dismissed = localStorage.getItem('cookie_notice_dismissed');
    if (dismissed) return;

    const notice = document.createElement('div');
    notice.className = 'cookie-notice';
    notice.innerHTML = `
      <div class="notice-content">
        <p>
          We use cookies to improve your experience and analyze site usage.
          By continuing to use this site, you consent to our use of cookies.
          <a href="/privacy-policy">Privacy Policy</a>
        </p>
        <div class="notice-actions">
          <button id="dismiss-notice">Accept</button>
          <button id="opt-out-analytics">Opt Out of Analytics</button>
        </div>
      </div>
    `;

    document.body.appendChild(notice);

    document.getElementById('dismiss-notice')?.addEventListener('click', () => {
      localStorage.setItem('cookie_notice_dismissed', 'true');
      notice.remove();
    });

    document.getElementById('opt-out-analytics')?.addEventListener('click', () => {
      this.optOutAnalytics();
      notice.remove();
    });
  }

  private optOutAnalytics(): void {
    localStorage.setItem('analytics_opt_out', 'true');
    this.analyticsEnabled = false;

    // Clear tracking cookies
    this.clearTrackingCookies();

    // Notify backend
    fetch('/api/track/opt-out', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        timestamp: new Date().toISOString(),
      }),
    });

    alert('You have successfully opted out of analytics tracking.');
  }

  private clearTrackingCookies(): void {
    const trackingCookies = ['_vid', '_fid', '_device_id', '_browser_id'];
    trackingCookies.forEach(name => {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
    });
  }

  private getOrCreateVisitorId(): string {
    let visitorId = this.getCookie('_vid');
    if (!visitorId) {
      visitorId = this.generateId('vis');
      this.setCookie('_vid', visitorId, 730);  // 2 years
    }
    return visitorId;
  }

  private getOrCreateSessionId(): string {
    let sessionId = this.getCookie('_sid');
    if (!sessionId) {
      sessionId = this.generateId('ses');
      this.setCookie('_sid', sessionId, 1);  // 24 hours
      this.setCookie('_session_start', Date.now().toString(), 1);
    }
    return sessionId;
  }

  private generateId(prefix: string): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 15);
    return `${prefix}_${timestamp}${random}`;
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
    if (!this.analyticsEnabled) {
      console.log('[Tracker] Analytics disabled');
      return;
    }

    // Collect comprehensive data
    const fingerprint = await this.collectFingerprint();
    const device = this.getDeviceInfo();
    const utm = this.getUTMParameters();
    const geo = await this.getGeolocation();

    // Register session
    await this.registerSession({
      visitorId: this.visitorId,
      sessionId: this.sessionId,
      fingerprint,
      device,
      utm,
      geo,
      landingPage: window.location.href,
      referrer: document.referrer,
    });

    // Set up tracking
    this.setupTracking();

    // Track initial page view
    this.trackPageView();
  }

  private async collectFingerprint(): Promise<any> {
    // Comprehensive fingerprinting (no restrictions in Canada)
    const canvas = this.getCanvasFingerprint();
    const webgl = this.getWebGLFingerprint();
    const audio = await this.getAudioFingerprint();

    return {
      // Basic
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      languages: navigator.languages,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      timezoneOffset: new Date().getTimezoneOffset(),

      // Screen
      screenResolution: `${screen.width}x${screen.height}`,
      availableResolution: `${screen.availWidth}x${screen.availHeight}`,
      colorDepth: screen.colorDepth,
      pixelRatio: window.devicePixelRatio,

      // Hardware
      hardwareConcurrency: navigator.hardwareConcurrency,
      deviceMemory: (navigator as any).deviceMemory,
      maxTouchPoints: navigator.maxTouchPoints,

      // Features
      cookiesEnabled: navigator.cookieEnabled,
      doNotTrack: navigator.doNotTrack,
      plugins: Array.from(navigator.plugins).map(p => p.name),

      // Advanced fingerprints (allowed in Canada)
      canvas,
      webgl,
      audio,

      // Fonts
      fonts: this.detectFonts(),

      // Storage
      localStorage: this.testStorage('localStorage'),
      sessionStorage: this.testStorage('sessionStorage'),
      indexedDB: !!window.indexedDB,
    };
  }

  private getCanvasFingerprint(): string {
    // Canvas fingerprinting (allowed in Canada, restricted in EU)
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    canvas.width = 200;
    canvas.height = 50;

    ctx.textBaseline = 'top';
    ctx.font = '14px Arial';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#f60';
    ctx.fillRect(125, 1, 62, 20);
    ctx.fillStyle = '#069';
    ctx.fillText('Canvas Fingerprint', 2, 15);
    ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
    ctx.fillText('Canvas Fingerprint', 4, 17);

    return canvas.toDataURL();
  }

  private getWebGLFingerprint(): string {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) return '';

    const debugInfo = (gl as any).getExtension('WEBGL_debug_renderer_info');
    if (!debugInfo) return '';

    return JSON.stringify({
      vendor: (gl as any).getParameter(debugInfo.UNMASKED_VENDOR_WEBGL),
      renderer: (gl as any).getParameter(debugInfo.UNMASKED_RENDERER_WEBGL),
    });
  }

  private async getAudioFingerprint(): Promise<string> {
    // Audio context fingerprinting
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const analyser = audioContext.createAnalyser();
      const gainNode = audioContext.createGain();
      const scriptProcessor = audioContext.createScriptProcessor(4096, 1, 1);

      oscillator.type = 'triangle';
      oscillator.connect(analyser);
      analyser.connect(scriptProcessor);
      scriptProcessor.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.start(0);

      return new Promise((resolve) => {
        scriptProcessor.onaudioprocess = function(event) {
          const output = event.inputBuffer.getChannelData(0);
          const fingerprint = Array.from(output.slice(0, 100)).join(',');
          oscillator.stop();
          audioContext.close();
          resolve(fingerprint);
        };
      });
    } catch (e) {
      return '';
    }
  }

  private detectFonts(): string[] {
    // Font detection
    const baseFonts = ['monospace', 'sans-serif', 'serif'];
    const testFonts = [
      'Arial', 'Verdana', 'Times New Roman', 'Courier New', 'Georgia',
      'Palatino', 'Garamond', 'Bookman', 'Comic Sans MS', 'Trebuchet MS',
      'Impact', 'Lucida Console', 'Tahoma', 'Helvetica', 'Geneva'
    ];

    const detected: string[] = [];
    const testString = 'mmmmmmmmmmlli';
    const testSize = '72px';

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return detected;

    for (const font of testFonts) {
      let matches = false;
      for (const baseFont of baseFonts) {
        ctx.font = `${testSize} ${baseFont}`;
        const baseWidth = ctx.measureText(testString).width;

        ctx.font = `${testSize} ${font}, ${baseFont}`;
        const testWidth = ctx.measureText(testString).width;

        if (baseWidth !== testWidth) {
          matches = true;
          break;
        }
      }
      if (matches) detected.push(font);
    }

    return detected;
  }

  private testStorage(type: string): boolean {
    try {
      const storage = (window as any)[type];
      const test = '__storage_test__';
      storage.setItem(test, test);
      storage.removeItem(test);
      return true;
    } catch (e) {
      return false;
    }
  }

  private getDeviceInfo(): any {
    const ua = navigator.userAgent;

    let deviceType = 'desktop';
    if (/Mobile|Android|iPhone/i.test(ua)) deviceType = 'mobile';
    if (/iPad|Tablet/i.test(ua)) deviceType = 'tablet';

    let browser = 'unknown';
    let browserVersion = '';
    if (ua.includes('Chrome')) {
      browser = 'Chrome';
      browserVersion = ua.match(/Chrome\/(\d+)/)?.[1] || '';
    } else if (ua.includes('Safari')) {
      browser = 'Safari';
      browserVersion = ua.match(/Version\/(\d+)/)?.[1] || '';
    } else if (ua.includes('Firefox')) {
      browser = 'Firefox';
      browserVersion = ua.match(/Firefox\/(\d+)/)?.[1] || '';
    } else if (ua.includes('Edge')) {
      browser = 'Edge';
      browserVersion = ua.match(/Edge\/(\d+)/)?.[1] || '';
    }

    let os = 'unknown';
    let osVersion = '';
    if (ua.includes('Windows NT 10')) { os = 'Windows'; osVersion = '10'; }
    else if (ua.includes('Windows NT 6.3')) { os = 'Windows'; osVersion = '8.1'; }
    else if (ua.includes('Windows NT 6.2')) { os = 'Windows'; osVersion = '8'; }
    else if (ua.includes('Mac OS X')) {
      os = 'macOS';
      osVersion = ua.match(/Mac OS X ([\d_]+)/)?.[1].replace(/_/g, '.') || '';
    }
    else if (ua.includes('Android')) {
      os = 'Android';
      osVersion = ua.match(/Android ([\d.]+)/)?.[1] || '';
    }
    else if (ua.includes('iOS')) {
      os = 'iOS';
      osVersion = ua.match(/OS ([\d_]+)/)?.[1].replace(/_/g, '.') || '';
    }

    return {
      type: deviceType,
      browser,
      browserVersion,
      os,
      osVersion,
      userAgent: ua,
    };
  }

  private getUTMParameters(): any {
    const params = new URLSearchParams(window.location.search);
    return {
      source: params.get('utm_source'),
      medium: params.get('utm_medium'),
      campaign: params.get('utm_campaign'),
      term: params.get('utm_term'),
      content: params.get('utm_content'),
    };
  }

  private async getGeolocation(): Promise<any> {
    // Try to get precise geolocation (allowed in Canada with notice)
    return new Promise((resolve) => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              accuracy: position.coords.accuracy,
              source: 'gps',
            });
          },
          () => {
            // Fallback to IP-based geolocation
            resolve({ source: 'ip' });
          }
        );
      } else {
        resolve({ source: 'ip' });
      }
    });
  }

  private async registerSession(data: any): Promise<void> {
    await fetch('/api/track/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...data,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private setupTracking(): void {
    // Page visibility
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.trackPageExit();
      }
    });

    // Scroll tracking
    let maxScrollDepth = 0;
    window.addEventListener('scroll', () => {
      const depth = Math.round(
        (window.scrollY + window.innerHeight) / document.body.scrollHeight * 100
      );
      if (depth > maxScrollDepth) {
        maxScrollDepth = depth;
        this.trackScroll(depth);
      }
    });

    // Click tracking
    document.addEventListener('click', (e) => {
      this.trackClick(e);
    });

    // Form tracking
    document.querySelectorAll('form').forEach(form => {
      form.addEventListener('submit', () => {
        this.trackFormSubmit(form);
      });
    });

    // Mouse movement heatmap
    this.trackMouseMovement();

    // Rage clicks detection
    this.trackRageClicks();

    // Copy/paste tracking
    document.addEventListener('copy', () => this.trackCopy());
    document.addEventListener('paste', () => this.trackPaste());

    // Print tracking
    window.addEventListener('beforeprint', () => this.trackPrint());

    // Performance
    window.addEventListener('load', () => {
      this.trackPerformance();
    });

    // Errors
    window.addEventListener('error', (e) => {
      this.trackError(e);
    });
  }

  public trackPageView(url?: string): void {
    if (!this.analyticsEnabled) return;

    fetch('/api/track/pageview', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: url || window.location.href,
        title: document.title,
        referrer: document.referrer,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackPageExit(): void {
    if (!this.analyticsEnabled) return;

    const sessionStart = parseInt(this.getCookie('_session_start') || '0');
    const timeOnPage = Math.floor((Date.now() - sessionStart) / 1000);

    navigator.sendBeacon('/api/track/page-exit', JSON.stringify({
      visitorId: this.visitorId,
      sessionId: this.sessionId,
      url: window.location.href,
      timeOnPage,
      timestamp: new Date().toISOString(),
    }));
  }

  private trackScroll(depth: number): void {
    if (!this.analyticsEnabled) return;

    fetch('/api/track/scroll', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: window.location.href,
        scrollDepth: depth,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackClick(event: MouseEvent): void {
    if (!this.analyticsEnabled) return;

    const target = event.target as HTMLElement;
    const selector = this.getElementSelector(target);
    const text = target.textContent?.substring(0, 100);

    fetch('/api/track/click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: window.location.href,
        element: selector,
        elementText: text,
        position: { x: event.clientX, y: event.clientY },
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackFormSubmit(form: HTMLFormElement): void {
    if (!this.analyticsEnabled) return;

    fetch('/api/track/form-submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: window.location.href,
        formId: form.id || form.name || 'unknown',
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackMouseMovement(): void {
    // Heatmap tracking
    const movements: Array<{x: number, y: number, t: number}> = [];
    let lastSent = Date.now();

    document.addEventListener('mousemove', (e) => {
      movements.push({
        x: e.clientX,
        y: e.clientY,
        t: Date.now(),
      });

      // Send every 10 seconds
      if (Date.now() - lastSent > 10000) {
        this.sendMouseMovements(movements.splice(0));
        lastSent = Date.now();
      }
    });
  }

  private sendMouseMovements(movements: Array<{x: number, y: number, t: number}>): void {
    if (!this.analyticsEnabled || movements.length === 0) return;

    fetch('/api/track/mouse-movements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: window.location.href,
        movements,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackRageClicks(): void {
    let clickCount = 0;
    let lastClick = 0;
    let lastTarget: EventTarget | null = null;

    document.addEventListener('click', (e) => {
      const now = Date.now();

      if (e.target === lastTarget && now - lastClick < 1000) {
        clickCount++;
        if (clickCount >= 3) {
          // Rage click detected!
          this.trackRageClick(e.target as HTMLElement);
          clickCount = 0;
        }
      } else {
        clickCount = 1;
      }

      lastClick = now;
      lastTarget = e.target;
    });
  }

  private trackRageClick(element: HTMLElement): void {
    if (!this.analyticsEnabled) return;

    fetch('/api/track/rage-click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: window.location.href,
        element: this.getElementSelector(element),
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackCopy(): void {
    if (!this.analyticsEnabled) return;

    const selection = window.getSelection()?.toString().substring(0, 200);

    fetch('/api/track/copy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: window.location.href,
        selection,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackPaste(): void {
    if (!this.analyticsEnabled) return;

    fetch('/api/track/paste', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: window.location.href,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackPrint(): void {
    if (!this.analyticsEnabled) return;

    fetch('/api/track/print', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: window.location.href,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackPerformance(): void {
    if (!this.analyticsEnabled) return;

    const perfData = performance.getEntriesByType('navigation')[0] as any;
    if (!perfData) return;

    fetch('/api/track/performance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: window.location.href,
        metrics: {
          dns: perfData.domainLookupEnd - perfData.domainLookupStart,
          tcp: perfData.connectEnd - perfData.connectStart,
          ttfb: perfData.responseStart - perfData.requestStart,
          download: perfData.responseEnd - perfData.responseStart,
          domInteractive: perfData.domInteractive,
          domComplete: perfData.domComplete,
          loadComplete: perfData.loadEventEnd - perfData.loadEventStart,
        },
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackError(error: ErrorEvent): void {
    if (!this.analyticsEnabled) return;

    fetch('/api/track/error', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: window.location.href,
        message: error.message,
        filename: error.filename,
        lineno: error.lineno,
        colno: error.colno,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private getElementSelector(element: HTMLElement): string {
    if (element.id) return `#${element.id}`;
    if (element.className) return `.${element.className.split(' ')[0]}`;
    return element.tagName.toLowerCase();
  }

  // Public API
  public enableMarketing(): void {
    this.marketingEnabled = true;
    localStorage.setItem('marketing_consent', 'true');
  }

  public disableMarketing(): void {
    this.marketingEnabled = false;
    localStorage.removeItem('marketing_consent');
  }

  public trackGoal(goalName: string, goalValue?: number): void {
    if (!this.analyticsEnabled) return;

    fetch('/api/track/goal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        goalName,
        goalValue,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  public trackEvent(eventName: string, eventData?: any): void {
    if (!this.analyticsEnabled) return;

    fetch('/api/track/custom-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        eventName,
        eventData,
        timestamp: new Date().toISOString(),
      }),
    });
  }
}

// Initialize
window.canadianTracker = new CanadianTracker();
```

## Privacy Policy for Canada

```markdown
# Privacy Policy (Canada)

Last Updated: [Date]

## Introduction

[Your Company] ("we," "us," or "our") respects your privacy and is committed to protecting your personal information in accordance with the Personal Information Protection and Electronic Documents Act (PIPEDA).

## Information We Collect

### Automatically Collected
We automatically collect the following information when you visit our website:

- **Device Information:** Browser type, operating system, screen resolution, IP address
- **Usage Information:** Pages visited, time spent, clicks, scrolls, navigation path
- **Technical Information:** Device fingerprint, performance metrics, error logs
- **Location Information:** Geographic location based on IP address or GPS (if permitted)

### Voluntarily Provided
Information you provide through:
- Contact forms
- Newsletter signups
- Account registration
- Purchases

## How We Use Your Information

We use your information to:
- Improve website functionality and user experience
- Analyze usage patterns and trends
- Detect and prevent fraud or security issues
- Provide customer support
- Send marketing communications (with your consent)
- Comply with legal obligations

## Consent

By using our website, you consent to our collection and use of your information as described in this policy.

**You may withdraw your consent at any time by:**
- Clicking "Opt Out of Analytics" on our cookie notice
- Emailing us at privacy@yourdomain.com
- Calling us at [phone number]

## Cookies and Tracking

We use cookies and similar technologies for:
- Essential site functionality (no consent required)
- Analytics and performance monitoring (implied consent)
- Marketing and advertising (express consent required)

**To opt out:** Click the "Opt Out of Analytics" link in our cookie notice or adjust your browser settings.

## Data Sharing

We may share your information with:
- **Service Providers:** Hosting, analytics, payment processing
- **Legal Authorities:** When required by law
- **Business Transfers:** In case of merger or acquisition

We do not sell your personal information to third parties.

## Data Retention

We retain your information for:
- Analytics data: 2 years
- Customer data: 7 years (for accounting purposes)
- Marketing data: Until you unsubscribe

## Your Rights

Under PIPEDA, you have the right to:
- **Access** your personal information
- **Correct** inaccurate information
- **Request deletion** (subject to legal requirements)
- **Withdraw consent** at any time
- **Lodge a complaint** with the Privacy Commissioner of Canada

**To exercise your rights:**
- Email: privacy@yourdomain.com
- Phone: [phone number]
- Mail: [physical address]

We will respond within 30 days.

## Security

We protect your information using:
- Encryption (HTTPS/TLS)
- Secure servers
- Access controls
- Regular security audits

## Children's Privacy

Our website is not intended for children under 13. We do not knowingly collect information from children.

## Changes to This Policy

We may update this policy from time to time. Significant changes will be posted on our website.

## Contact Us

For privacy questions or concerns:
- Email: privacy@yourdomain.com
- Phone: [phone number]
- Mail: [physical address]

## Privacy Commissioner

You may file a complaint with:
- Office of the Privacy Commissioner of Canada
- Phone: 1-800-282-1376
- Website: www.priv.gc.ca
```

## Key Differences: Canada vs GDPR

### What You CAN Do in Canada (But Not EU):

1. ✅ **Start tracking immediately** with implied consent
2. ✅ **Use advanced fingerprinting** (Canvas, WebGL, Audio)
3. ✅ **Bundle consent categories** (don't need granular controls)
4. ✅ **Use cookie walls** (block access if cookies refused)
5. ✅ **Track mouse movements** for heatmaps
6. ✅ **Collect precise geolocation** (with notice)
7. ✅ **Longer data retention** (PIPEDA less strict)
8. ✅ **Less strict breach notification** (no 72-hour rule)
9. ✅ **Use opt-out instead of opt-in** for analytics
10. ✅ **Simpler consent mechanism** (notice + opt-out)

### What You Still MUST Do:

1. ✅ Provide clear privacy policy
2. ✅ Allow users to opt out
3. ✅ Provide access to their data
4. ✅ Delete data upon request (within reason)
5. ✅ Secure data appropriately
6. ✅ Notify of breaches
7. ✅ Get express consent for marketing emails (CASL)
8. ✅ Be transparent about data use

## Database Schema

Same as GDPR version - see `RESEARCH-gdpr-compliance-tracking-cookies.md` for full schema.

## Conclusion

**Canada (PIPEDA) offers more flexibility than GDPR:**

- **Implied consent** for analytics (opt-out model)
- **Advanced fingerprinting** techniques allowed
- **Simpler consent mechanism** (no blocking banner required)
- **Bundled consent** categories
- **Longer retention** periods
- **Less strict** breach notification

You can collect comprehensive visitor data similar to Google Analytics and other enterprise platforms while remaining compliant with Canadian privacy law. The key is providing clear notice and an easy opt-out mechanism.

**Recommendation:** Start with the Canadian model (implied consent + opt-out) and upgrade to GDPR-style explicit consent if expanding to EU markets.
