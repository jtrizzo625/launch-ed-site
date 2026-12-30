"use client";

import { useEffect, useState } from "react";

export default function WebinarStickyCTA() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const heroButton = document.querySelector("[data-webinar-hero-cta]");
    const bookCard = document.getElementById("book");
    const footer = document.querySelector(".site-footer");
    if (!heroButton || !bookCard || !footer) return;

    const onScreen = new Map([
      [heroButton, true],
      [bookCard, true],
      [footer, true],
    ]);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) onScreen.set(entry.target, entry.isIntersecting);
        setVisible(!onScreen.get(heroButton) && !onScreen.get(bookCard) && !onScreen.get(footer));
      },
      // The sticky header covers the top 80px, so elements hidden behind it count as off screen.
      { rootMargin: "-80px 0px 0px 0px", threshold: 0 },
    );

    observer.observe(heroButton);
    observer.observe(bookCard);
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.classList.toggle("webinar-sticky-on", visible);
    return () => document.body.classList.remove("webinar-sticky-on");
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="webinar-sticky-cta">
      <a href="#book" className="webinar-sticky-link">Save my free seat →</a>
    </div>
  );
}
