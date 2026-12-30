const LOCALE = "en-US";

function timeParts(formatter, date) {
  const parts = formatter.formatToParts(date);
  const read = (type) => parts.find((part) => part.type === type)?.value || "";
  const hour = read("hour");
  const minute = read("minute");
  const period = read("dayPeriod");
  const zone = read("timeZoneName");
  const clock = `${hour}:${minute}${period ? ` ${period}` : ""}`;
  return { clock: clock.trim(), zone: zone.trim(), label: `${clock} ${zone}`.trim() };
}

/**
 * Groups available start times into local calendar days (up to `maxDays`), keeping each
 * day's times in chronological order. Pass `timeZone` to force a zone; omit it for the runtime's.
 */
export function groupSlotsByLocalDay(slots, { timeZone, maxDays = 10 } = {}) {
  if (!Array.isArray(slots) || slots.length === 0) return [];

  const options = { timeZone };
  const dayKeyFormat = new Intl.DateTimeFormat("en-CA", { ...options, year: "numeric", month: "2-digit", day: "2-digit" });
  const weekdayFormat = new Intl.DateTimeFormat(LOCALE, { ...options, weekday: "short" });
  const weekdayLongFormat = new Intl.DateTimeFormat(LOCALE, { ...options, weekday: "long" });
  const monthDayFormat = new Intl.DateTimeFormat(LOCALE, { ...options, month: "short", day: "numeric" });
  const fullDateFormat = new Intl.DateTimeFormat(LOCALE, { ...options, weekday: "long", month: "long", day: "numeric" });
  const timeFormat = new Intl.DateTimeFormat(LOCALE, { ...options, hour: "numeric", minute: "2-digit", timeZoneName: "short" });

  const sorted = slots
    .map((slot) => ({ startTime: slot?.startTime, ms: Date.parse(slot?.startTime) }))
    .filter((slot) => Number.isFinite(slot.ms))
    .sort((a, b) => a.ms - b.ms);

  const days = [];
  const daysByKey = new Map();

  for (const slot of sorted) {
    const date = new Date(slot.ms);
    const key = dayKeyFormat.format(date);
    let day = daysByKey.get(key);
    if (!day) {
      if (days.length >= maxDays) break;
      day = {
        key,
        weekday: weekdayFormat.format(date).toUpperCase(),
        weekdayLong: weekdayLongFormat.format(date),
        dateLabel: monthDayFormat.format(date),
        fullLabel: fullDateFormat.format(date),
        times: [],
      };
      daysByKey.set(key, day);
      days.push(day);
    }
    const parts = timeParts(timeFormat, date);
    day.times.push({
      startTime: new Date(slot.ms).toISOString(),
      clock: parts.clock,
      zone: parts.zone,
      label: parts.label,
    });
  }

  return days;
}
