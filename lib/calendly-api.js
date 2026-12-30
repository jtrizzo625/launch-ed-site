import { CALENDLY_EVENT_TYPE_URI, CALENDLY_URL } from "@/lib/calendly";

const API_BASE = "https://api.calendly.com";
const REQUEST_TIMEOUT_MS = 10000;
const DAY_MS = 24 * 60 * 60 * 1000;
// Calendly's availability endpoint accepts at most 31 days per query; two windows cover ~2 months.
const WINDOW_MS = 31 * DAY_MS;
const WINDOW_COUNT = 2;
const MAX_SLOTS = 80;
const AVAILABILITY_TTL_MS = 60 * 1000;
const EVENT_TYPE_TTL_MS = 60 * 60 * 1000;

export class CalendlyConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = "CalendlyConfigError";
  }
}

export class CalendlyApiError extends Error {
  constructor(message, status = 0, details = []) {
    super(message);
    this.name = "CalendlyApiError";
    this.status = status;
    this.details = details;
  }
}

// Location kinds Calendly can create for an invitee without extra per-invitee details.
const PASSIVE_LOCATION_KINDS = new Set(["zoom_conference"]);

let eventTypeCache = null;
let availabilityCache = null;

function toIsoSeconds(ms) {
  return new Date(ms).toISOString().replace(/\.\d{3}Z$/, "Z");
}

async function calendlyRequest(path, { method = "GET", body } = {}) {
  const token = process.env.CALENDLY_API_TOKEN;
  if (!token) throw new CalendlyConfigError("CALENDLY_API_TOKEN is not configured");

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    throw new CalendlyApiError(`network error: ${error?.message || "unknown"}`);
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const title = data?.title || response.statusText || "request failed";
    const details = `${data?.message || ""} ${(data?.details || [])
      .map((detail) => `${detail?.parameter || ""} ${detail?.code || ""}`)
      .join(" ")}`.toLowerCase();
    throw new CalendlyApiError(`${response.status} ${title}: ${data?.message || ""}`.trim(), response.status, details);
  }
  return data;
}

function uuidFromUri(uri) {
  return String(uri || "").split("/").filter(Boolean).pop() || "";
}

function pickEventTypeUri(collection, slug) {
  const match = (collection || []).find((eventType) => eventType?.slug === slug && eventType?.uri);
  return match ? match.uri : null;
}

async function findEventTypeUri() {
  if (process.env.CALENDLY_EVENT_TYPE_URI) return process.env.CALENDLY_EVENT_TYPE_URI;

  const slug = new URL(CALENDLY_URL).pathname.split("/").filter(Boolean).pop();
  try {
    const me = await calendlyRequest("/users/me");
    const list = await calendlyRequest(
      `/event_types?user=${encodeURIComponent(me.resource.uri)}&active=true&count=100`
    );
    const uri = pickEventTypeUri(list.collection, slug);
    if (uri) return uri;
  } catch (error) {
    // Tokens without users:read can't list event types; fall back to the webinar's known event type URI.
    if (error instanceof CalendlyConfigError) throw error;
  }
  return CALENDLY_EVENT_TYPE_URI;
}

async function getEventType() {
  if (eventTypeCache && Date.now() < eventTypeCache.expiresAt) return eventTypeCache.value;

  const uri = await findEventTypeUri();
  let durationMinutes = 60;
  let name = "Webinar";
  let locationKind = null;
  try {
    const data = await calendlyRequest(`/event_types/${uuidFromUri(uri)}`);
    const duration = Number(data?.resource?.duration);
    if (duration > 0) durationMinutes = duration;
    if (typeof data?.resource?.name === "string" && data.resource.name) name = data.resource.name;
    // Calendly requires the invitee's location to match the event type's configured location.
    const kinds = (Array.isArray(data?.resource?.locations) ? data.resource.locations : [])
      .map((location) => location?.kind)
      .filter((kind) => PASSIVE_LOCATION_KINDS.has(kind));
    locationKind = kinds[0] || null;
  } catch (error) {
    if (error instanceof CalendlyConfigError) throw error;
    console.warn("[calendly] event type details unavailable:", error.message);
  }

  const value = { uri, durationMinutes, name, locationKind };
  eventTypeCache = { value, expiresAt: Date.now() + EVENT_TYPE_TTL_MS };
  return value;
}

async function fetchAvailableTimes(eventTypeUri, startMs, endMs) {
  const params = new URLSearchParams({
    event_type: eventTypeUri,
    start_time: toIsoSeconds(startMs),
    end_time: toIsoSeconds(endMs),
  });
  const data = await calendlyRequest(`/event_type_available_times?${params.toString()}`);
  return Array.isArray(data?.collection) ? data.collection : [];
}

export async function getAvailability() {
  if (availabilityCache && Date.now() < availabilityCache.expiresAt) return availabilityCache.value;

  const eventType = await getEventType();
  const now = Date.now();
  const firstStart = now + 2 * 60 * 1000; // Calendly rejects a start_time that is already in the past.
  const slotsByStart = new Map();

  for (let index = 0; index < WINDOW_COUNT; index += 1) {
    const windowStart = firstStart + index * WINDOW_MS;
    const collection = await fetchAvailableTimes(eventType.uri, windowStart, windowStart + WINDOW_MS);
    for (const slot of collection) {
      if (slot?.status !== "available") continue;
      const startMs = Date.parse(slot.start_time);
      if (!Number.isFinite(startMs) || startMs <= now + 60 * 1000) continue;
      slotsByStart.set(startMs, { startTime: toIsoSeconds(startMs) });
    }
  }

  const slots = [...slotsByStart.entries()]
    .sort((a, b) => a[0] - b[0])
    .slice(0, MAX_SLOTS)
    .map(([, slot]) => slot);

  const value = {
    eventType: { name: eventType.name, durationMinutes: eventType.durationMinutes },
    slots,
  };
  availabilityCache = { value, expiresAt: now + AVAILABILITY_TTL_MS };
  return value;
}

async function isSlotAvailable(eventTypeUri, startMs) {
  const now = Date.now();
  const rangeStart = Math.max(startMs - DAY_MS, now + 60 * 1000);
  const rangeEnd = Math.max(startMs + DAY_MS, rangeStart + 60 * 60 * 1000);
  const collection = await fetchAvailableTimes(eventTypeUri, rangeStart, rangeEnd);
  return collection.some((slot) => slot?.status === "available" && Date.parse(slot.start_time) === startMs);
}

function safeHttpsUrl(value) {
  if (typeof value !== "string" || value.length > 600) return null;
  try {
    return new URL(value).protocol === "https:" ? value : null;
  } catch {
    return null;
  }
}

export async function createInvitee({ name, email, phone, timeZone, startTimeMs }) {
  const eventType = await getEventType();
  if (!(await isSlotAvailable(eventType.uri, startTimeMs))) return { booked: false };

  const data = await calendlyRequest("/invitees", {
    method: "POST",
    body: {
      event_type: eventType.uri,
      start_time: toIsoSeconds(startTimeMs),
      invitee: {
        name,
        email,
        timezone: timeZone,
        ...(phone ? { text_reminder_number: phone } : {}),
      },
      ...(eventType.locationKind ? { location: { kind: eventType.locationKind } } : {}),
    },
  });

  availabilityCache = null;
  const resource = data?.resource || {};
  return {
    booked: true,
    invitee: {
      rescheduleUrl: safeHttpsUrl(resource.reschedule_url),
      cancelUrl: safeHttpsUrl(resource.cancel_url),
    },
  };
}
