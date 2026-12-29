"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const STORAGE_KEY = "webinar-banner-dismissed";

export default function AnnouncementBar() {
  const pathname = usePathname();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(STORAGE_KEY) === "1") setDismissed(true);
    } catch {
      // sessionStorage may be unavailable (private mode, blocked storage)
    }
  }, [pathname]);

  if (pathname !== "/" || dismissed) return null;

  function dismiss() {
    setDismissed(true);
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // sessionStorage may be unavailable (private mode, blocked storage)
    }
  }

  return (
    <div className="announcement">
      <Link href="/webinar" className="announcement-link">
        FREE WEBINAR: Choosing a College and Major in the Age of AI → Save your seat
      </Link>
      <button
        type="button"
        className="announcement-close"
        onClick={dismiss}
        aria-label="Dismiss webinar announcement"
      >
        ×
      </button>
    </div>
  );
}
