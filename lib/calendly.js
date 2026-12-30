export const CALENDLY_URL = "https://calendly.com/jamestrizzo/choosing-a-college-and-major-in-the-age-of-ai";

const PACIFIC_TIME_ZONE = "America/Los_Angeles";
const SESSION_DAYS = new Set([2, 6]); // Tuesday, Saturday

function getPacificDate(date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: PACIFIC_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const read = (type) => Number(parts.find((part) => part.type === type)?.value);
  return { year: read("year"), month: read("month"), day: read("day") };
}

export function buildCalendlyUrl(now = new Date()) {
  const { year, month, day } = getPacificDate(now);
  // Start two days from today (Pacific calendar) and look for a Tuesday or Saturday through month end.
  const start = new Date(Date.UTC(year, month - 1, day + 2));
  const monthEnd = new Date(Date.UTC(year, month, 0));
  let hasSessionThisMonth = false;

  for (const cursor = new Date(start); cursor <= monthEnd; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
    if (SESSION_DAYS.has(cursor.getUTCDay())) {
      hasSessionThisMonth = true;
      break;
    }
  }

  const params = new URLSearchParams({
    hide_gdpr_banner: "1",
    hide_event_type_details: "1",
    background_color: "f3f5f7",
    text_color: "1b2430",
    primary_color: "b4521f",
  });

  if (!hasSessionThisMonth) {
    const nextMonth = new Date(Date.UTC(year, month, 1));
    params.set("month", `${nextMonth.getUTCFullYear()}-${String(nextMonth.getUTCMonth() + 1).padStart(2, "0")}`);
  }

  return `${CALENDLY_URL}?${params.toString()}`;
}
