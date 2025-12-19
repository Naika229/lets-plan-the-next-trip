import { useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { detectPartner } from "@/lib/partners";

// Generate or retrieve session ID
function getSessionId(): string {
  const key = "pntt_session_id";
  let sessionId = sessionStorage.getItem(key);
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem(key, sessionId);
  }
  return sessionId;
}

export function usePageTracking() {
  const [location] = useLocation();
  const lastTrackedRef = useRef<string>("");

  useEffect(() => {
    // Avoid tracking the same page twice in a row
    const trackingKey = `${location}`;
    if (lastTrackedRef.current === trackingKey) return;
    lastTrackedRef.current = trackingKey;

    const partner = detectPartner();
    const sessionId = getSessionId();

    // Track the page view
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        page: location,
        referrer: document.referrer || null,
        partner: partner?.subdomain || null,
        sessionId,
      }),
    }).catch((err) => {
      // Silently fail - analytics shouldn't break the app
      console.debug("Analytics tracking failed:", err);
    });
  }, [location]);
}
