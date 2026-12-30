"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CALENDLY_URL, buildCalendlyUrl } from "@/lib/calendly";
import WebinarAvailability from "@/components/WebinarAvailability";

// Keep in sync with the `.webinar-availability` breakpoint in globals.css.
const COMPACT_QUERY = "(max-width: 700px)";

function subscribeToCompact(callback) {
  const query = window.matchMedia(COMPACT_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

const getCompactSnapshot = () => window.matchMedia(COMPACT_QUERY).matches;
const getCompactServerSnapshot = () => false;

export default function WebinarBooking() {
  const [bookingUrl, setBookingUrl] = useState(null);
  const widgetRef = useRef(null);
  const initializedRef = useRef(false);
  const isCompact = useSyncExternalStore(subscribeToCompact, getCompactSnapshot, getCompactServerSnapshot);

  useEffect(() => {
    setBookingUrl(buildCalendlyUrl());
  }, []);

  const initInlineWidget = useCallback(() => {
    if (!bookingUrl || isCompact || initializedRef.current) return;
    if (window.matchMedia(COMPACT_QUERY).matches) return;
    const node = widgetRef.current;
    if (!node || !window.Calendly?.initInlineWidget) return;
    if (node.querySelector("iframe")) {
      initializedRef.current = true;
      return;
    }
    initializedRef.current = true;
    window.Calendly.initInlineWidget({
      url: bookingUrl,
      parentElement: node,
      resize: true,
    });
  }, [bookingUrl, isCompact]);

  useEffect(() => {
    initInlineWidget();
  }, [initInlineWidget]);

  return (
    <>
      <div className="webinar-bookings-desktop">
        <div className="webinar-calendly-shell">
          <div
            ref={widgetRef}
            className="calendly-inline-widget webinar-calendly"
            data-url={!isCompact && bookingUrl ? bookingUrl : undefined}
            data-resize="true"
            role="region"
            aria-label="Pick a webinar time"
          />
        </div>
      </div>

      <WebinarAvailability enabled={isCompact} bookingUrl={bookingUrl} />

      {!isCompact && bookingUrl && (
        <Script
          src="https://assets.calendly.com/assets/external/widget.js"
          strategy="afterInteractive"
          onReady={initInlineWidget}
        />
      )}

      <p className="webinar-calendly-help">
        {isCompact ? "Prefer the full calendar?" : "Trouble seeing the calendar?"}{" "}
        <a href={bookingUrl || CALENDLY_URL} target="_blank" rel="noopener">
          Open it in a new tab
        </a>
        .
      </p>
    </>
  );
}
