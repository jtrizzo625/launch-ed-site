"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { CALENDLY_URL, buildCalendlyUrl } from "@/lib/calendly";

export default function WebinarBooking() {
  const [bookingUrl, setBookingUrl] = useState(null);
  const widgetRef = useRef(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    setBookingUrl(buildCalendlyUrl());
  }, []);

  useEffect(() => {
    if (!bookingUrl || initializedRef.current) return;
    const node = widgetRef.current;
    if (!node) return;

    // On a client-side return to this page the Calendly script is already loaded and won't
    // scan for new inline widgets, so initialize the widget ourselves.
    if (node.querySelector("iframe")) {
      initializedRef.current = true;
      return;
    }
    if (window.Calendly?.initInlineWidget) {
      initializedRef.current = true;
      window.Calendly.initInlineWidget({
        url: bookingUrl,
        parentElement: node,
        inlineStyles: true,
        resize: true,
      });
    }
  }, [bookingUrl]);

  return (
    <>
      <div className="webinar-calendly-shell">
        <div
          ref={widgetRef}
          className="calendly-inline-widget webinar-calendly"
          data-url={bookingUrl || undefined}
          data-resize="true"
          role="region"
          aria-label="Pick a webinar time"
        />
      </div>
      {bookingUrl && (
        <Script src="https://assets.calendly.com/assets/external/widget.js" strategy="afterInteractive" />
      )}
      <p className="webinar-calendly-help">
        Trouble seeing the calendar?{" "}
        <a href={CALENDLY_URL} target="_blank" rel="noopener">Open it in a new tab</a>.
      </p>
    </>
  );
}
