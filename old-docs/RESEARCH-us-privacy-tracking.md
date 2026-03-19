# RESEARCH: US Privacy-Compliant Visitor Tracking

## Overview

This document outlines comprehensive visitor tracking for US-based customers. The US does not have a single federal privacy law like GDPR, but several state laws and sectoral regulations apply. This guide covers compliance with California's CCPA/CPRA, Virginia's CDPA, Colorado's CPA, and other state privacy laws.

## US Privacy Law Landscape

### Federal Level
- **No comprehensive federal privacy law** (as of 2025)
- Sectoral laws: HIPAA (health), COPPA (children), GLBA (financial)
- FTC Act Section 5 (unfair/deceptive practices)

### State Privacy Laws

| State | Law | Effective Date | Key Requirements |
|-------|-----|----------------|------------------|
| California | CCPA/CPRA | 2020/2023 | Opt-out, disclosure, deletion rights |
| Virginia | CDPA | 2023 | Opt-out, data minimization |
| Colorado | CPA | 2023 | Opt-out, purpose specification |
| Connecticut | CTDPA | 2023 | Opt-out, data protection assessments |
| Utah | UCPA | 2023 | Opt-out (limited scope) |
| Montana | MCDPA | 2024 | Similar to CDPA |
| Oregon | OCPA | 2024 | Similar to CCPA |
| Texas | TDPSA | 2024 | Similar to CDPA |

### California CCPA/CPRA (Most Comprehensive)

**Consumer Rights:**
1. **Right to Know** - What data is collected and how it's used
2. **Right to Delete** - Request deletion of personal information
3. **Right to Opt-Out** - Opt out of sale/sharing of personal information
4. **Right to Correct** - Correct inaccurate information
5. **Right to Limit Use** - Limit use of sensitive personal information
6. **Right to Non-Discrimination** - Equal service if you exercise rights

**Business Obligations:**
- Privacy policy with specific disclosures
- "Do Not Sell My Personal Information" link
- Honor opt-out requests within 15 days
- Data breach notification
- Reasonable security measures

**Key Definitions:**
- **Personal Information:** Info that identifies, relates to, or could reasonably be linked to a consumer
- **Sale:** Sharing PI for monetary or other valuable consideration
- **Sharing:** Disclosing PI for cross-context behavioral advertising

## US-Optimized Tracking Strategy

### No Consent Required (But Disclosure Recommended)

Unlike GDPR, US laws generally allow tracking without prior consent. However:
- Must provide **notice** in privacy policy
- Must honor **opt-out requests**
- Must provide **data access/deletion** upon request

```typescript
interface USTrackingApproach {
  // No consent banner needed!
  // Just provide privacy policy link and opt-out mechanism

  // Track everything by default
  trackingEnabled: true;

  // Provide opt-out for California residents
  doNotSellLink: boolean;  // Required for CCPA

  // Honor opt-out requests
  optOutHonored: boolean;
}
```

### Privacy Notice (Not Consent Banner)

```html
<!-- Simple privacy notice in footer - NOT a blocking banner -->
<footer>
  <div class="privacy-links">
    <a href="/privacy-policy">Privacy Policy</a>
    <a href="/do-not-sell" id="do-not-sell-link">
      Do Not Sell or Share My Personal Information
    </a>
    <a href="/opt-out-preference-signals" id="gpc-status">
      Your Privacy Choices
      <img src="/privacy-options-icon.svg" alt="Privacy Options">
    </a>
  </div>
</footer>

<!-- Optional notification bar (dismissible, not blocking) -->
<div class="privacy-notice" style="display: none;">
  <p>
    We use cookies to analyze site usage and improve your experience.
    See our <a href="/privacy-policy">Privacy Policy</a> for details.
    California residents: <a href="/do-not-sell">Your Privacy Choices</a>
  </p>
  <button onclick="dismissNotice()">Got it</button>
</div>
```

**Key Differences from GDPR/Canada:**
- ❌ **No consent required** before tracking
- ❌ **No blocking modal** needed
- ✅ **Track by default**, provide opt-out
- ✅ **"Do Not Sell" link** required (CCPA)
- ✅ **Honor Global Privacy Control** (GPC) signal
- ✅ **Simple footer links** sufficient

## Comprehensive Tracking Implementation

### Maximum Data Collection (US-Optimized)

```typescript
class USTracker {
  private visitorId: string;
  private sessionId: string;
  private trackingEnabled: boolean = true;
  private doNotSell: boolean = false;

  constructor() {
    this.checkGlobalPrivacyControl();
    this.checkDoNotSell();

    if (this.trackingEnabled) {
      this.visitorId = this.getOrCreateVisitorId();
      this.sessionId = this.getOrCreateSessionId();
      this.initialize();
    }
  }

  private checkGlobalPrivacyControl(): void {
    // Honor Global Privacy Control (GPC) signal
    // https://globalprivacycontrol.org/
    if ((navigator as any).globalPrivacyControl === true) {
      this.doNotSell = true;
      this.trackingEnabled = false;
      console.log('[Tracker] Global Privacy Control detected - tracking disabled');

      // Log GPC signal
      fetch('/api/track/gpc-signal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gpcEnabled: true,
          timestamp: new Date().toISOString(),
        }),
      });
    }
  }

  private checkDoNotSell(): void {
    // Check if user has opted out via "Do Not Sell" link
    const optOut = localStorage.getItem('do_not_sell');
    if (optOut === 'true') {
      this.doNotSell = true;
      this.trackingEnabled = false;
      console.log('[Tracker] User opted out via Do Not Sell');
    }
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
    // Collect MAXIMUM data (no restrictions in US)
    const fingerprint = await this.collectComprehensiveFingerprint();
    const device = this.getDetailedDeviceInfo();
    const network = this.getNetworkInfo();
    const battery = await this.getBatteryInfo();
    const media = this.getMediaDevices();
    const sensors = await this.getSensorData();
    const geo = await this.getPreciseGeolocation();

    // Register session with all data
    await this.registerSession({
      visitorId: this.visitorId,
      sessionId: this.sessionId,
      fingerprint,
      device,
      network,
      battery,
      media,
      sensors,
      geo,
      landingPage: window.location.href,
      referrer: document.referrer,
    });

    // Set up comprehensive tracking
    this.setupComprehensiveTracking();

    // Track initial page view
    this.trackPageView();

    // Start continuous monitoring
    this.startContinuousMonitoring();
  }

  private async collectComprehensiveFingerprint(): Promise<any> {
    return {
      // Basic browser info
      userAgent: navigator.userAgent,
      appVersion: navigator.appVersion,
      platform: navigator.platform,
      vendor: navigator.vendor,
      language: navigator.language,
      languages: navigator.languages,

      // Screen & display
      screenResolution: `${screen.width}x${screen.height}`,
      availableResolution: `${screen.availWidth}x${screen.availHeight}`,
      colorDepth: screen.colorDepth,
      pixelRatio: window.devicePixelRatio,
      orientation: screen.orientation?.type,

      // Time & location
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      timezoneOffset: new Date().getTimezoneOffset(),

      // Hardware
      hardwareConcurrency: navigator.hardwareConcurrency,
      deviceMemory: (navigator as any).deviceMemory,
      maxTouchPoints: navigator.maxTouchPoints,

      // Browser features
      cookiesEnabled: navigator.cookieEnabled,
      doNotTrack: navigator.doNotTrack,
      javaEnabled: false, // navigator.javaEnabled() deprecated
      onLine: navigator.onLine,

      // Plugins & extensions
      plugins: Array.from(navigator.plugins || []).map(p => ({
        name: p.name,
        description: p.description,
        filename: p.filename,
      })),
      mimeTypes: Array.from(navigator.mimeTypes || []).map(m => m.type),

      // Advanced fingerprints (all allowed in US)
      canvas: this.getCanvasFingerprint(),
      canvasHash: this.getCanvasHash(),
      webgl: this.getWebGLFingerprint(),
      webglHash: this.getWebGLHash(),
      audio: await this.getAudioFingerprint(),
      fonts: this.detectFonts(),

      // Storage
      localStorage: this.testStorage('localStorage'),
      sessionStorage: this.testStorage('sessionStorage'),
      indexedDB: !!window.indexedDB,

      // WebRTC (can reveal real IP even behind VPN)
      webrtcIPs: await this.getWebRTCIPs(),

      // Performance
      devicePerformance: this.getDevicePerformance(),
    };
  }

  private getCanvasFingerprint(): string {
    const canvas = document.createElement('canvas');
    canvas.width = 280;
    canvas.height = 60;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    // Draw complex shapes and text
    ctx.textBaseline = 'top';
    ctx.font = '14px "Arial"';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#f60';
    ctx.fillRect(125, 1, 62, 20);

    ctx.fillStyle = '#069';
    ctx.fillText('🌐🔒🎨 Canvas Fingerprint Test! 😀', 2, 15);

    ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
    ctx.fillText('🌐🔒🎨 Canvas Fingerprint Test! 😀', 4, 17);

    // Draw shapes
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = 'rgb(255,0,255)';
    ctx.beginPath();
    ctx.arc(50, 50, 50, 0, Math.PI * 2, true);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgb(0,255,255)';
    ctx.beginPath();
    ctx.arc(100, 50, 50, 0, Math.PI * 2, true);
    ctx.closePath();
    ctx.fill();

    return canvas.toDataURL();
  }

  private getCanvasHash(): string {
    const dataURL = this.getCanvasFingerprint();
    // Simple hash (use crypto.subtle.digest for production)
    return btoa(dataURL.substring(0, 100));
  }

  private getWebGLFingerprint(): any {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl') as WebGLRenderingContext;
    if (!gl) return null;

    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');

    return {
      vendor: debugInfo ? gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) : null,
      renderer: debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) : null,
      version: gl.getParameter(gl.VERSION),
      shadingLanguageVersion: gl.getParameter(gl.SHADING_LANGUAGE_VERSION),
      extensions: gl.getSupportedExtensions(),
      maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE),
      maxVertexAttribs: gl.getParameter(gl.MAX_VERTEX_ATTRIBS),
      maxViewportDims: gl.getParameter(gl.MAX_VIEWPORT_DIMS),
    };
  }

  private getWebGLHash(): string {
    const fingerprint = this.getWebGLFingerprint();
    return btoa(JSON.stringify(fingerprint));
  }

  private async getAudioFingerprint(): Promise<string> {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const analyser = audioContext.createAnalyser();
      const gainNode = audioContext.createGain();
      const scriptProcessor = audioContext.createScriptProcessor(4096, 1, 1);

      gainNode.gain.value = 0; // Mute
      oscillator.type = 'triangle';
      oscillator.frequency.value = 10000;

      oscillator.connect(analyser);
      analyser.connect(scriptProcessor);
      scriptProcessor.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.start(0);

      return new Promise((resolve) => {
        scriptProcessor.onaudioprocess = function(event) {
          const output = event.inputBuffer.getChannelData(0);
          const hash = Array.from(output.slice(0, 30)).reduce((acc, val) => acc + Math.abs(val), 0);
          oscillator.stop();
          audioContext.close();
          resolve(hash.toString());
        };
      });
    } catch (e) {
      return 'audio-not-available';
    }
  }

  private detectFonts(): string[] {
    const baseFonts = ['monospace', 'sans-serif', 'serif'];
    const testFonts = [
      // Common fonts
      'Arial', 'Verdana', 'Times New Roman', 'Courier New', 'Georgia',
      'Palatino', 'Garamond', 'Bookman', 'Comic Sans MS', 'Trebuchet MS',
      'Impact', 'Lucida Console', 'Tahoma', 'Helvetica', 'Geneva',
      // Extended list
      'Cambria', 'Calibri', 'Candara', 'Consolas', 'Constantia', 'Corbel',
      'Franklin Gothic Medium', 'Segoe UI', 'Lucida Sans Unicode',
      'MS Sans Serif', 'MS Serif', 'Palatino Linotype', 'Sylfaen',
      'Andale Mono', 'Arial Black', 'Bell MT', 'Century', 'Copperplate',
    ];

    const detected: string[] = [];
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return detected;

    const testString = 'mmmmmmmmmmlli';
    const testSize = '72px';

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
      const test = '__test__';
      storage.setItem(test, test);
      storage.removeItem(test);
      return true;
    } catch (e) {
      return false;
    }
  }

  private async getWebRTCIPs(): Promise<string[]> {
    // WebRTC can reveal real IP address even behind VPN
    return new Promise((resolve) => {
      const ips: string[] = [];
      const RTCPeerConnection = (window as any).RTCPeerConnection ||
                               (window as any).mozRTCPeerConnection ||
                               (window as any).webkitRTCPeerConnection;

      if (!RTCPeerConnection) {
        resolve(ips);
        return;
      }

      const pc = new RTCPeerConnection({ iceServers: [] });
      pc.createDataChannel('');

      pc.createOffer().then((offer: any) => pc.setLocalDescription(offer));

      pc.onicecandidate = (ice: any) => {
        if (!ice || !ice.candidate || !ice.candidate.candidate) {
          resolve(ips);
          return;
        }

        const parts = ice.candidate.candidate.split(' ');
        const ip = parts[4];
        if (ip && !ips.includes(ip)) {
          ips.push(ip);
        }
      };

      setTimeout(() => {
        pc.close();
        resolve(ips);
      }, 2000);
    });
  }

  private getDevicePerformance(): any {
    return {
      jsHeapSizeLimit: (performance as any).memory?.jsHeapSizeLimit,
      totalJSHeapSize: (performance as any).memory?.totalJSHeapSize,
      usedJSHeapSize: (performance as any).memory?.usedJSHeapSize,
    };
  }

  private getDetailedDeviceInfo(): any {
    const ua = navigator.userAgent;

    // Device type detection
    let deviceType = 'desktop';
    let deviceBrand = '';
    let deviceModel = '';

    if (/iPhone/i.test(ua)) {
      deviceType = 'mobile';
      deviceBrand = 'Apple';
      deviceModel = 'iPhone';
    } else if (/iPad/i.test(ua)) {
      deviceType = 'tablet';
      deviceBrand = 'Apple';
      deviceModel = 'iPad';
    } else if (/Android/i.test(ua)) {
      deviceType = /Mobile/i.test(ua) ? 'mobile' : 'tablet';
      deviceBrand = this.extractAndroidBrand(ua);
      deviceModel = this.extractAndroidModel(ua);
    }

    // Browser detection
    let browser = 'unknown';
    let browserVersion = '';
    if (ua.includes('Edg/')) {
      browser = 'Edge';
      browserVersion = ua.match(/Edg\/([\d.]+)/)?.[1] || '';
    } else if (ua.includes('Chrome/')) {
      browser = 'Chrome';
      browserVersion = ua.match(/Chrome\/([\d.]+)/)?.[1] || '';
    } else if (ua.includes('Safari/') && !ua.includes('Chrome')) {
      browser = 'Safari';
      browserVersion = ua.match(/Version\/([\d.]+)/)?.[1] || '';
    } else if (ua.includes('Firefox/')) {
      browser = 'Firefox';
      browserVersion = ua.match(/Firefox\/([\d.]+)/)?.[1] || '';
    }

    // OS detection
    let os = 'unknown';
    let osVersion = '';
    if (ua.includes('Windows NT 10')) { os = 'Windows'; osVersion = '10/11'; }
    else if (ua.includes('Windows NT 6.3')) { os = 'Windows'; osVersion = '8.1'; }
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
      brand: deviceBrand,
      model: deviceModel,
      browser,
      browserVersion,
      os,
      osVersion,
      userAgent: ua,
    };
  }

  private extractAndroidBrand(ua: string): string {
    const brands = ['Samsung', 'Google', 'OnePlus', 'Xiaomi', 'Huawei', 'LG', 'Motorola', 'Nokia'];
    for (const brand of brands) {
      if (ua.includes(brand)) return brand;
    }
    return 'Android';
  }

  private extractAndroidModel(ua: string): string {
    const match = ua.match(/Android.*; ([^)]+)\)/);
    return match ? match[1] : 'Unknown';
  }

  private getNetworkInfo(): any {
    const connection = (navigator as any).connection ||
                      (navigator as any).mozConnection ||
                      (navigator as any).webkitConnection;

    if (!connection) return null;

    return {
      effectiveType: connection.effectiveType,  // 4g, 3g, 2g, slow-2g
      downlink: connection.downlink,            // Mbps
      downlinkMax: connection.downlinkMax,
      rtt: connection.rtt,                      // Round trip time (ms)
      saveData: connection.saveData,            // Data saver mode
      type: connection.type,                    // wifi, cellular, etc.
    };
  }

  private async getBatteryInfo(): Promise<any> {
    if (!('getBattery' in navigator)) return null;

    try {
      const battery = await (navigator as any).getBattery();
      return {
        charging: battery.charging,
        chargingTime: battery.chargingTime,
        dischargingTime: battery.dischargingTime,
        level: battery.level,  // 0.0 to 1.0
      };
    } catch (e) {
      return null;
    }
  }

  private getMediaDevices(): any {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
      return null;
    }

    return navigator.mediaDevices.enumerateDevices().then(devices => {
      return {
        audioInput: devices.filter(d => d.kind === 'audioinput').length,
        audioOutput: devices.filter(d => d.kind === 'audiooutput').length,
        videoInput: devices.filter(d => d.kind === 'videoinput').length,
      };
    }).catch(() => null);
  }

  private async getSensorData(): Promise<any> {
    // Motion & orientation sensors
    const sensors: any = {};

    try {
      // Request permission for iOS 13+
      if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
        await (DeviceMotionEvent as any).requestPermission();
      }

      return new Promise((resolve) => {
        const handler = (e: DeviceMotionEvent) => {
          sensors.accelerometer = {
            x: e.acceleration?.x,
            y: e.acceleration?.y,
            z: e.acceleration?.z,
          };
          sensors.gyroscope = {
            alpha: e.rotationRate?.alpha,
            beta: e.rotationRate?.beta,
            gamma: e.rotationRate?.gamma,
          };
          window.removeEventListener('devicemotion', handler);
          resolve(sensors);
        };

        window.addEventListener('devicemotion', handler);
        setTimeout(() => {
          window.removeEventListener('devicemotion', handler);
          resolve(sensors);
        }, 1000);
      });
    } catch (e) {
      return null;
    }
  }

  private async getPreciseGeolocation(): Promise<any> {
    // Try to get precise GPS location (no consent required in US)
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve({ source: 'unavailable' });
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            altitude: position.coords.altitude,
            altitudeAccuracy: position.coords.altitudeAccuracy,
            heading: position.coords.heading,
            speed: position.coords.speed,
            timestamp: position.timestamp,
            source: 'gps',
          });
        },
        (error) => {
          resolve({
            source: 'denied',
            error: error.message,
          });
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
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

  private setupComprehensiveTracking(): void {
    // Everything from Canadian version PLUS:

    // Visibility tracking
    document.addEventListener('visibilitychange', () => {
      this.trackVisibilityChange();
    });

    // Tab focus tracking
    window.addEventListener('focus', () => this.trackFocus('focus'));
    window.addEventListener('blur', () => this.trackFocus('blur'));

    // Scroll tracking (detailed)
    this.trackDetailedScroll();

    // Mouse tracking (heatmap)
    this.trackMouseMovement();

    // Keyboard tracking
    this.trackKeyboardActivity();

    // Copy/paste tracking
    document.addEventListener('copy', (e) => this.trackCopy(e));
    document.addEventListener('cut', (e) => this.trackCut(e));
    document.addEventListener('paste', () => this.trackPaste());

    // Selection tracking
    document.addEventListener('selectionchange', () => this.trackSelection());

    // Context menu tracking
    document.addEventListener('contextmenu', (e) => this.trackContextMenu(e));

    // Form tracking (detailed)
    this.trackFormInteractions();

    // Video/audio tracking
    this.trackMediaPlayback();

    // Download tracking
    this.trackDownloads();

    // Outbound link tracking
    this.trackOutboundLinks();

    // Print tracking
    window.addEventListener('beforeprint', () => this.trackPrint());

    // Screenshot detection (partial)
    this.detectScreenshots();

    // Performance monitoring
    this.monitorPerformance();

    // Error tracking
    window.addEventListener('error', (e) => this.trackError(e));
    window.addEventListener('unhandledrejection', (e) => this.trackPromiseRejection(e));

    // Rage click detection
    this.trackRageClicks();

    // Dead click detection
    this.trackDeadClicks();

    // Network change tracking
    this.trackNetworkChanges();

    // Page view
    this.trackPageView();
  }

  private startContinuousMonitoring(): void {
    // Send heartbeat every 30 seconds
    setInterval(() => {
      this.sendHeartbeat();
    }, 30000);

    // Monitor idle time
    this.monitorIdleTime();

    // Monitor memory usage
    setInterval(() => {
      this.trackMemoryUsage();
    }, 60000);
  }

  // Tracking methods (same as Canadian version plus additional US-specific)

  public trackPageView(url?: string): void {
    if (!this.trackingEnabled) return;
    // Implementation similar to Canadian version
  }

  private trackVisibilityChange(): void {
    if (!this.trackingEnabled) return;

    fetch('/api/track/visibility', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        visible: !document.hidden,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackFocus(type: 'focus' | 'blur'): void {
    if (!this.trackingEnabled) return;

    fetch('/api/track/focus', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        type,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackDetailedScroll(): void {
    // Track scroll depth, speed, direction
    let lastScrollY = window.scrollY;
    let lastScrollTime = Date.now();

    window.addEventListener('scroll', () => {
      const currentScrollY = window.scrollY;
      const currentTime = Date.now();
      const scrollSpeed = Math.abs(currentScrollY - lastScrollY) / (currentTime - lastScrollTime);
      const direction = currentScrollY > lastScrollY ? 'down' : 'up';

      this.sendScrollData({
        scrollY: currentScrollY,
        scrollSpeed,
        direction,
        depth: Math.round((currentScrollY + window.innerHeight) / document.body.scrollHeight * 100),
      });

      lastScrollY = currentScrollY;
      lastScrollTime = currentTime;
    });
  }

  private sendScrollData(data: any): void {
    if (!this.trackingEnabled) return;

    fetch('/api/track/scroll-detailed', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: window.location.href,
        ...data,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackMouseMovement(): void {
    // Comprehensive mouse tracking for heatmaps
    const movements: Array<{x: number, y: number, t: number}> = [];
    let lastSent = Date.now();

    document.addEventListener('mousemove', (e) => {
      movements.push({
        x: e.clientX,
        y: e.clientY,
        t: Date.now(),
      });

      // Send batch every 5 seconds
      if (Date.now() - lastSent > 5000 && movements.length > 0) {
        this.sendMouseData(movements.splice(0));
        lastSent = Date.now();
      }
    });
  }

  private sendMouseData(movements: any[]): void {
    if (!this.trackingEnabled) return;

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

  private trackKeyboardActivity(): void {
    let keyCount = 0;
    let lastSent = Date.now();

    document.addEventListener('keydown', (e) => {
      keyCount++;

      // Don't log actual keys (privacy), just count
      if (Date.now() - lastSent > 10000) {
        this.sendKeyboardData(keyCount);
        keyCount = 0;
        lastSent = Date.now();
      }
    });
  }

  private sendKeyboardData(keyCount: number): void {
    if (!this.trackingEnabled) return;

    fetch('/api/track/keyboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: window.location.href,
        keyCount,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackCopy(event: ClipboardEvent): void {
    if (!this.trackingEnabled) return;

    const selection = window.getSelection()?.toString().substring(0, 500);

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

  private trackCut(event: ClipboardEvent): void {
    // Similar to trackCopy
  }

  private trackPaste(): void {
    if (!this.trackingEnabled) return;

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

  private trackSelection(): void {
    // Debounced selection tracking
    clearTimeout((this as any).selectionTimeout);
    (this as any).selectionTimeout = setTimeout(() => {
      const selection = window.getSelection()?.toString();
      if (selection && selection.length > 5) {
        this.sendSelectionData(selection.substring(0, 500));
      }
    }, 1000);
  }

  private sendSelectionData(selection: string): void {
    if (!this.trackingEnabled) return;

    fetch('/api/track/selection', {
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

  private trackContextMenu(event: MouseEvent): void {
    if (!this.trackingEnabled) return;

    const target = event.target as HTMLElement;

    fetch('/api/track/context-menu', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: window.location.href,
        element: this.getElementSelector(target),
        position: { x: event.clientX, y: event.clientY },
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackFormInteractions(): void {
    // Detailed form analytics
    document.querySelectorAll('form').forEach(form => {
      const formId = form.id || form.name || 'unknown';
      const formData: any = {
        fields: {},
        startTime: null,
      };

      form.addEventListener('focusin', (e) => {
        if (!formData.startTime) {
          formData.startTime = Date.now();
          this.trackFormEvent(formId, 'start');
        }

        const target = e.target as HTMLInputElement;
        if (target.name || target.id) {
          const fieldId = target.name || target.id;
          if (!formData.fields[fieldId]) {
            formData.fields[fieldId] = { focusCount: 0, changeCount: 0 };
          }
          formData.fields[fieldId].focusCount++;
          formData.fields[fieldId].lastFocus = Date.now();
        }
      });

      form.addEventListener('change', (e) => {
        const target = e.target as HTMLInputElement;
        if (target.name || target.id) {
          const fieldId = target.name || target.id;
          if (!formData.fields[fieldId]) {
            formData.fields[fieldId] = { focusCount: 0, changeCount: 0 };
          }
          formData.fields[fieldId].changeCount++;
        }
      });

      form.addEventListener('submit', (e) => {
        const completionTime = formData.startTime ? Date.now() - formData.startTime : 0;
        this.trackFormEvent(formId, 'submit', { completionTime, fields: formData.fields });
      });
    });
  }

  private trackFormEvent(formId: string, event: string, data?: any): void {
    if (!this.trackingEnabled) return;

    fetch('/api/track/form-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: window.location.href,
        formId,
        event,
        data,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackMediaPlayback(): void {
    // Track video/audio playback
    document.querySelectorAll('video, audio').forEach(media => {
      const mediaId = media.id || media.getAttribute('src') || 'unknown';

      media.addEventListener('play', () => {
        this.trackMediaEvent(mediaId, 'play', (media as HTMLMediaElement).currentTime);
      });

      media.addEventListener('pause', () => {
        this.trackMediaEvent(mediaId, 'pause', (media as HTMLMediaElement).currentTime);
      });

      media.addEventListener('ended', () => {
        this.trackMediaEvent(mediaId, 'complete', (media as HTMLMediaElement).duration);
      });

      media.addEventListener('seeked', () => {
        this.trackMediaEvent(mediaId, 'seek', (media as HTMLMediaElement).currentTime);
      });
    });
  }

  private trackMediaEvent(mediaId: string, event: string, position: number): void {
    if (!this.trackingEnabled) return;

    fetch('/api/track/media-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: window.location.href,
        mediaId,
        event,
        position,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackDownloads(): void {
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLAnchorElement;
      if (target.tagName === 'A' && target.hasAttribute('download')) {
        this.trackDownload(target.href, target.download);
      }
    });
  }

  private trackDownload(url: string, filename: string): void {
    if (!this.trackingEnabled) return;

    fetch('/api/track/download', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: window.location.href,
        downloadUrl: url,
        filename,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackOutboundLinks(): void {
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLAnchorElement;
      if (target.tagName === 'A' && target.hostname !== window.location.hostname) {
        this.trackOutboundLink(target.href, target.textContent || '');
      }
    });
  }

  private trackOutboundLink(url: string, text: string): void {
    if (!this.trackingEnabled) return;

    navigator.sendBeacon('/api/track/outbound-link', JSON.stringify({
      visitorId: this.visitorId,
      sessionId: this.sessionId,
      fromUrl: window.location.href,
      toUrl: url,
      linkText: text,
      timestamp: new Date().toISOString(),
    }));
  }

  private trackPrint(): void {
    if (!this.trackingEnabled) return;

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

  private detectScreenshots(): void {
    // Partial screenshot detection (not foolproof)
    document.addEventListener('keyup', (e) => {
      // Windows: PrintScreen, Alt+PrintScreen
      // Mac: Cmd+Shift+3, Cmd+Shift+4
      if (e.key === 'PrintScreen' ||
          (e.metaKey && e.shiftKey && (e.key === '3' || e.key === '4'))) {
        this.trackScreenshot();
      }
    });
  }

  private trackScreenshot(): void {
    if (!this.trackingEnabled) return;

    fetch('/api/track/screenshot', {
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

  private monitorPerformance(): void {
    // Continuous performance monitoring
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        this.trackPerformanceEntry(entry);
      }
    });

    observer.observe({ entryTypes: ['navigation', 'resource', 'paint', 'largest-contentful-paint'] });
  }

  private trackPerformanceEntry(entry: PerformanceEntry): void {
    if (!this.trackingEnabled) return;

    fetch('/api/track/performance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: window.location.href,
        entry: {
          name: entry.name,
          entryType: entry.entryType,
          startTime: entry.startTime,
          duration: entry.duration,
        },
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackError(error: ErrorEvent): void {
    if (!this.trackingEnabled) return;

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
        stack: error.error?.stack,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackPromiseRejection(event: PromiseRejectionEvent): void {
    if (!this.trackingEnabled) return;

    fetch('/api/track/promise-rejection', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: window.location.href,
        reason: event.reason?.toString(),
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackRageClicks(): void {
    // Detect rage clicks (rapid repeated clicks)
    let clickCount = 0;
    let lastClick = 0;
    let lastTarget: EventTarget | null = null;

    document.addEventListener('click', (e) => {
      const now = Date.now();

      if (e.target === lastTarget && now - lastClick < 1000) {
        clickCount++;
        if (clickCount >= 3) {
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
    if (!this.trackingEnabled) return;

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

  private trackDeadClicks(): void {
    // Detect clicks that don't do anything
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;

      // Check if element is clickable
      const isClickable = target.tagName === 'A' ||
                         target.tagName === 'BUTTON' ||
                         target.onclick !== null ||
                         target.hasAttribute('onclick') ||
                         getComputedStyle(target).cursor === 'pointer';

      if (!isClickable && target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') {
        this.trackDeadClick(target, e.clientX, e.clientY);
      }
    });
  }

  private trackDeadClick(element: HTMLElement, x: number, y: number): void {
    if (!this.trackingEnabled) return;

    fetch('/api/track/dead-click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: window.location.href,
        element: this.getElementSelector(element),
        position: { x, y },
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackNetworkChanges(): void {
    const connection = (navigator as any).connection;
    if (!connection) return;

    connection.addEventListener('change', () => {
      this.trackNetworkChange(connection.effectiveType, connection.downlink);
    });
  }

  private trackNetworkChange(effectiveType: string, downlink: number): void {
    if (!this.trackingEnabled) return;

    fetch('/api/track/network-change', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        effectiveType,
        downlink,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private sendHeartbeat(): void {
    if (!this.trackingEnabled) return;

    fetch('/api/track/heartbeat', {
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

  private monitorIdleTime(): void {
    let idleTime = 0;
    let idleInterval: any;

    const resetIdleTime = () => {
      idleTime = 0;
    };

    document.addEventListener('mousemove', resetIdleTime);
    document.addEventListener('keypress', resetIdleTime);
    document.addEventListener('scroll', resetIdleTime);
    document.addEventListener('click', resetIdleTime);

    idleInterval = setInterval(() => {
      idleTime++;
      if (idleTime >= 5) { // 5 minutes idle
        this.trackIdle(idleTime);
      }
    }, 60000); // Check every minute
  }

  private trackIdle(minutes: number): void {
    if (!this.trackingEnabled) return;

    fetch('/api/track/idle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: window.location.href,
        idleMinutes: minutes,
        timestamp: new Date().toISOString(),
      }),
    });
  }

  private trackMemoryUsage(): void {
    if (!this.trackingEnabled) return;

    const memory = (performance as any).memory;
    if (!memory) return;

    fetch('/api/track/memory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        sessionId: this.sessionId,
        url: window.location.href,
        jsHeapSizeLimit: memory.jsHeapSizeLimit,
        totalJSHeapSize: memory.totalJSHeapSize,
        usedJSHeapSize: memory.usedJSHeapSize,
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
  public trackGoal(goalName: string, goalValue?: number): void {
    if (!this.trackingEnabled) return;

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
    if (!this.trackingEnabled) return;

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

  // CCPA: Do Not Sell
  public doNotSell(): void {
    localStorage.setItem('do_not_sell', 'true');
    this.doNotSell = true;
    this.trackingEnabled = false;

    // Clear cookies
    const trackingCookies = ['_vid', '_sid', '_fid', '_device_id'];
    trackingCookies.forEach(name => {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
    });

    // Notify backend
    fetch('/api/track/do-not-sell', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        visitorId: this.visitorId,
        timestamp: new Date().toISOString(),
      }),
    });

    alert('Your opt-out preference has been saved. We will not sell or share your personal information.');
  }

  public requestDataDeletion(): void {
    if (confirm('Are you sure you want to delete all your data? This cannot be undone.')) {
      fetch('/api/privacy/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitorId: this.visitorId,
        }),
      }).then(() => {
        alert('Your data deletion request has been submitted. It will be processed within 30 days.');
      });
    }
  }
}

// Initialize
window.usTracker = new USTracker();
```

## Privacy Policy for US

```markdown
# Privacy Policy (United States)

Last Updated: [Date]

## Introduction

[Your Company] ("we," "us," or "our") values your privacy. This Privacy Policy explains how we collect, use, and share information about you when you use our website.

## Information We Collect

### Automatically Collected
- **Device Information:** IP address, browser type, operating system, device type, screen resolution
- **Usage Information:** Pages visited, time on site, clicks, scrolls, mouse movements, navigation patterns
- **Technical Information:** Device fingerprint, performance metrics, error logs, network information
- **Location Information:** Geographic location based on IP address or GPS coordinates
- **Identifiers:** Visitor ID, session ID, unique device identifiers

### Information You Provide
- Contact forms, newsletter signups, account registration, purchases

## How We Use Your Information

We use your information to:
- Operate and improve our website
- Analyze usage patterns and behavior
- Personalize your experience
- Provide customer support
- Send marketing communications
- Detect fraud and security threats
- Comply with legal obligations

## Information Sharing

We may share your information with:
- **Service Providers:** Analytics, hosting, payment processing
- **Business Partners:** For joint marketing efforts
- **Legal Requirements:** Law enforcement, court orders
- **Business Transfers:** Mergers, acquisitions, asset sales

**We do not sell your personal information to third parties.**

## Your California Privacy Rights (CCPA/CPRA)

If you are a California resident, you have the following rights:

### Right to Know
Request information about:
- Categories of personal information collected
- Sources of personal information
- Business purposes for collection
- Categories of third parties we share with

### Right to Delete
Request deletion of your personal information (subject to exceptions).

### Right to Opt-Out
Opt out of the sale or sharing of your personal information.

### Right to Correct
Request correction of inaccurate personal information.

### Right to Limit
Limit use of sensitive personal information.

### Right to Non-Discrimination
We will not discriminate against you for exercising your rights.

### How to Exercise Your Rights
- **Do Not Sell:** Click the "Do Not Sell or Share My Personal Information" link in our footer
- **Data Request:** Email privacy@yourdomain.com or call [phone number]
- **We will respond within 45 days**

## Your Virginia/Colorado/Connecticut/Utah Privacy Rights

If you reside in these states, you have similar rights to California residents. Contact us to exercise your rights.

## Global Privacy Control (GPC)

We honor Global Privacy Control signals. If your browser sends a GPC signal, we will treat it as an opt-out request.

## Cookies and Tracking

We use cookies, pixels, and similar technologies for:
- Site functionality
- Analytics and performance
- Advertising and marketing
- Personalization

**To opt out:** Adjust your browser settings or use the opt-out links in our footer.

## Data Retention

We retain your information for:
- Analytics data: 2-3 years
- Customer data: 7 years (for business records)
- Marketing data: Until you unsubscribe

## Data Security

We protect your information using:
- Encryption (HTTPS/TLS)
- Secure servers and databases
- Access controls
- Regular security audits

However, no system is 100% secure.

## Children's Privacy

Our website is not intended for children under 13. We do not knowingly collect information from children. If you believe we have collected information from a child, contact us immediately.

## Changes to This Policy

We may update this policy from time to time. We will post updates on this page and update the "Last Updated" date.

## Contact Us

For privacy questions or to exercise your rights:
- Email: privacy@yourdomain.com
- Phone: [phone number]
- Mail: [physical address]

### California Residents
You may also contact us toll-free at: [toll-free number]

## Do Not Sell or Share My Personal Information

California residents: [Click here](/do-not-sell) to opt out of the sale or sharing of your personal information.
```

## Key Differences: US vs GDPR vs Canada

### What You CAN Do in US (Most Permissive):

1. ✅ **Track without consent** (just provide notice)
2. ✅ **No blocking banner required** (simple footer links OK)
3. ✅ **Track by default, opt-out model** (not opt-in)
4. ✅ **Maximum data collection** (fingerprinting, sensors, location)
5. ✅ **WebRTC IP detection** (reveal real IP behind VPN)
6. ✅ **Battery API** (track battery level)
7. ✅ **Sensor data** (accelerometer, gyroscope)
8. ✅ **Mouse movement heatmaps**
9. ✅ **Keystroke patterns** (not content)
10. ✅ **Clipboard tracking** (copy/cut/paste)
11. ✅ **Screenshot detection**
12. ✅ **Precise GPS location** (with browser permission)
13. ✅ **Longer retention periods** (2-3 years common)
14. ✅ **Comprehensive device fingerprinting**

### What You Still SHOULD Do:

1. ✅ Provide clear privacy policy
2. ✅ "Do Not Sell" link (CCPA - California only)
3. ✅ Honor Global Privacy Control (GPC)
4. ✅ Honor opt-out requests within 15 days
5. ✅ Provide data access upon request
6. ✅ Delete data upon request
7. ✅ Reasonable security measures
8. ✅ Breach notification
9. ✅ Don't track children under 13

## Database Schema

Same as GDPR/Canada versions - see those documents for full schema.

## Conclusion

**United States offers maximum tracking flexibility:**

- ✅ **No consent required** before tracking
- ✅ **No blocking modals** needed
- ✅ **Track by default**, provide opt-out
- ✅ **Maximum data collection** (all fingerprinting techniques)
- ✅ **Simple footer links** sufficient
- ✅ **Longer retention** periods
- ✅ **Fewer restrictions** overall

**Key Compliance Points:**
- Clear privacy policy (required)
- "Do Not Sell" link for California (required for CCPA)
- Honor GPC signal (recommended)
- Respond to access/deletion requests within 30-45 days
- Don't discriminate against users who exercise rights

**Recommendation:** Use the US model for maximum data collection. If expanding to EU/Canada, add consent mechanisms.

The US approach: **Track everything, disclose everything, honor opt-outs.**
