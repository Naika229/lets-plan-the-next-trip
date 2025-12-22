/**
 * Partner Engagement Tracker
 * 
 * Embed this script in partner pages to track user engagement:
 * - Category views
 * - Content block clicks
 * - Scroll depth
 * - Time on page
 * 
 * Usage:
 * <script src="/partner-tracker.js" data-partner-id="YOUR_PARTNER_ID"></script>
 * 
 * FUTURE ENHANCEMENTS:
 * - WebSocket for real-time tracking
 * - Batch event sending for reduced network overhead
 * - Intersection Observer for precise viewport tracking
 * - Heatmap data collection (click coordinates)
 */

(function() {
  'use strict';

  // Configuration
  const API_ENDPOINT = '/api/analytics/track-engagement';
  const SCROLL_THROTTLE_MS = 1000;
  const TIME_UPDATE_INTERVAL_MS = 30000; // 30 seconds
  const DEBUG = false;

  // Get partner ID from script tag
  const scriptTag = document.currentScript || document.querySelector('script[data-partner-id]');
  const partnerId = scriptTag?.getAttribute('data-partner-id');

  if (!partnerId) {
    console.warn('[PartnerTracker] No partner ID found. Add data-partner-id attribute to the script tag.');
    return;
  }

  // Generate session ID
  const sessionId = 'sess_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);

  // State
  let maxScrollDepth = 0;
  let pageStartTime = Date.now();
  let lastScrollUpdate = 0;
  let timeUpdateInterval = null;

  // Detect device type
  function getDeviceType() {
    const ua = navigator.userAgent;
    if (/tablet|ipad|playbook|silk/i.test(ua)) return 'tablet';
    if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) return 'mobile';
    return 'desktop';
  }

  // Get approximate geo (if available from browser)
  function getGeoLocation() {
    // For privacy, we use timezone as a rough geo indicator
    // Real implementation would use IP geolocation on the server
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      return timezone.split('/')[0] || 'Unknown';
    } catch {
      return 'Unknown';
    }
  }

  // Log debug messages
  function log(...args) {
    if (DEBUG) console.log('[PartnerTracker]', ...args);
  }

  // Send tracking data to API
  async function trackEvent(data) {
    try {
      const payload = {
        partnerId,
        sessionId,
        device: getDeviceType(),
        geo: getGeoLocation(),
        ...data,
      };

      log('Sending event:', payload);

      const response = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      log('Event tracked successfully');
    } catch (error) {
      console.error('[PartnerTracker] Failed to track event:', error);
    }
  }

  // Track page view on load
  function trackPageView() {
    trackEvent({
      eventType: 'pageview',
    });
  }

  // Track category view
  function trackCategoryView(categoryId, categoryName) {
    trackEvent({
      eventType: 'category_view',
      categoryId,
      categoryName,
    });
  }

  // Track content block click
  function trackBlockClick(blockId, blockTitle, blockType) {
    trackEvent({
      eventType: 'block_click',
      blockId,
      blockTitle,
      blockType,
    });
  }

  // Calculate current scroll depth
  function calculateScrollDepth() {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    
    if (scrollHeight <= 0) return 100;
    
    return Math.min(100, Math.round((scrollTop / scrollHeight) * 100));
  }

  // Track scroll depth (throttled)
  function handleScroll() {
    const now = Date.now();
    if (now - lastScrollUpdate < SCROLL_THROTTLE_MS) return;
    lastScrollUpdate = now;

    const currentDepth = calculateScrollDepth();
    if (currentDepth > maxScrollDepth) {
      maxScrollDepth = currentDepth;
      log('Scroll depth updated:', maxScrollDepth);
    }
  }

  // Track periodic time updates
  function trackTimeUpdate() {
    const timeOnPage = Math.round((Date.now() - pageStartTime) / 1000);
    trackEvent({
      eventType: 'time_update',
      timeOnPage,
      scrollDepth: maxScrollDepth,
    });
  }

  // Track session end (on page unload)
  function trackSessionEnd() {
    const timeOnPage = Math.round((Date.now() - pageStartTime) / 1000);
    
    // Use sendBeacon for reliable delivery
    const payload = JSON.stringify({
      partnerId,
      sessionId,
      eventType: 'session_end',
      timeOnPage,
      scrollDepth: maxScrollDepth,
      device: getDeviceType(),
      geo: getGeoLocation(),
    });

    if (navigator.sendBeacon) {
      navigator.sendBeacon(API_ENDPOINT, new Blob([payload], { type: 'application/json' }));
      log('Session end sent via beacon');
    } else {
      // Fallback for older browsers
      const xhr = new XMLHttpRequest();
      xhr.open('POST', API_ENDPOINT, false); // Synchronous
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.send(payload);
    }
  }

  // Initialize auto-tracking
  function initAutoTracking() {
    // Track page view immediately
    trackPageView();

    // Set up scroll tracking
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Set up periodic time updates
    timeUpdateInterval = setInterval(trackTimeUpdate, TIME_UPDATE_INTERVAL_MS);

    // Track session end on unload
    window.addEventListener('beforeunload', () => {
      clearInterval(timeUpdateInterval);
      trackSessionEnd();
    });

    // Track visibility changes (tab switching)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        trackSessionEnd();
      }
    });

    log('Auto-tracking initialized');
  }

  // Set up click tracking for categories and blocks
  function initClickTracking() {
    document.addEventListener('click', (e) => {
      const target = e.target.closest('[data-category-id], [data-block-id]');
      
      if (!target) return;

      // Track category click
      const categoryId = target.getAttribute('data-category-id');
      if (categoryId) {
        const categoryName = target.getAttribute('data-category-name') || target.textContent?.trim();
        trackCategoryView(categoryId, categoryName);
      }

      // Track block click
      const blockId = target.getAttribute('data-block-id');
      if (blockId) {
        const blockTitle = target.getAttribute('data-block-title') || target.textContent?.trim();
        const blockType = target.getAttribute('data-block-type') || 'unknown';
        trackBlockClick(blockId, blockTitle, blockType);
      }
    });

    log('Click tracking initialized');
  }

  // Expose API for manual tracking
  window.PartnerTracker = {
    trackCategoryView,
    trackBlockClick,
    trackEvent,
    getSessionId: () => sessionId,
    getPartnerId: () => partnerId,
    getScrollDepth: () => maxScrollDepth,
    getTimeOnPage: () => Math.round((Date.now() - pageStartTime) / 1000),
  };

  // Initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initAutoTracking();
      initClickTracking();
    });
  } else {
    initAutoTracking();
    initClickTracking();
  }

  log('Partner Tracker loaded for:', partnerId);
})();
