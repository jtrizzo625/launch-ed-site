import { NextResponse } from "next/server";
import { CalendlyApiError, CalendlyConfigError, createInvitee } from "@/lib/calendly-api";
import { toE164 } from "@/lib/phone";

export const dynamic = "force-dynamic";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;
const MAX_BOOKING_HORIZON_MS = 90 * 24 * 60 * 60 * 1000;
const RATE_LIMIT_MAX = 8;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAP_MAX = 5000;

const attemptsByClient = new Map();

function isRateLimited(clientKey) {
  const now = Date.now();
  const recent = (attemptsByClient.get(clientKey) || []).filter((stamp) => now - stamp < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    attemptsByClient.set(clientKey, recent);
    return true;
  }
  recent.push(now);
  attemptsByClient.set(clientKey, recent);

  if (attemptsByClient.size > RATE_LIMIT_MAP_MAX) {
    for (const [key, stamps] of attemptsByClient) {
      if (!stamps.some((stamp) => now - stamp < RATE_LIMIT_WINDOW_MS)) attemptsByClient.delete(key);
    }
  }
  return false;
}

function isValidTimeZone(value) {
  if (typeof value !== "string" || value.length === 0 || value.length > 64) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

function normalizeStartTime(ms) {
  return new Date(ms).toISOString().replace(/\.\d{3}Z$/, "Z");
}

function validateBooking(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { fields: { form: "Invalid request." } };
  }

  const fields = {};

  const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ") : "";
  if (!name) fields.name = "Please enter your name.";
  else if (name.length > 100) fields.name = "Please use 100 characters or fewer.";
  else if (CONTROL_CHARS.test(name)) fields.name = "Please use plain text.";

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!email) fields.email = "Please enter your email.";
  else if (email.length > 254 || !EMAIL_PATTERN.test(email)) fields.email = "Please enter a valid email address.";

  const rawPhone = typeof body.phone === "string" ? body.phone.trim() : "";
  let phone = null;
  if (rawPhone) {
    phone = toE164(rawPhone);
    if (!phone) {
      fields.phone = "Please enter a valid phone number. Include your country code if it's not a US or Canadian number.";
    }
  }

  const timeZone = typeof body.timeZone === "string" ? body.timeZone.trim() : "";
  if (!isValidTimeZone(timeZone)) {
    fields.form = "We couldn't detect your time zone. Please reload the page and try again.";
  }

  const startMs = typeof body.startTime === "string" ? Date.parse(body.startTime) : NaN;
  const now = Date.now();
  if (
    !Number.isFinite(startMs) ||
    startMs <= now ||
    startMs > now + MAX_BOOKING_HORIZON_MS ||
    startMs % 60000 !== 0
  ) {
    fields.form = "Please pick a time from the list of available times.";
  }

  if (Object.keys(fields).length > 0) return { fields };
  return { values: { name, email, phone, timeZone, startTimeMs: startMs } };
}

function clientKeyFor(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function POST(request) {
  if (isRateLimited(clientKeyFor(request))) {
    return NextResponse.json({ status: "rate_limited" }, { status: 429 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ status: "invalid", fields: { form: "Invalid request." } }, { status: 400 });
  }

  const result = validateBooking(body);
  if (!result.values) {
    return NextResponse.json({ status: "invalid", fields: result.fields }, { status: 422 });
  }

  try {
    const booking = await createInvitee(result.values);
    if (!booking.booked) {
      return NextResponse.json({ status: "unavailable" }, { status: 409 });
    }
    return NextResponse.json(
      { status: "booked", startTime: normalizeStartTime(result.values.startTimeMs), invitee: booking.invitee },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof CalendlyConfigError) {
      return NextResponse.json({ status: "unconfigured" }, { status: 503 });
    }
    if (error instanceof CalendlyApiError) {
      console.error("[webinar/book] Calendly error:", error.status, error.message);
      if ((error.status === 400 || error.status === 422) && /text_reminder_number|phone number/.test(error.details || "")) {
        return NextResponse.json(
          { status: "invalid", fields: { phone: "We couldn't use that phone number. Please check it and try again." } },
          { status: 422 }
        );
      }
      const slotConflict = /start_time|not available|unavailable|already|capacity|invitees_remaining|taken|full/.test(
        error.details || ""
      );
      if (error.status === 409 || ((error.status === 400 || error.status === 422) && slotConflict)) {
        return NextResponse.json({ status: "unavailable" }, { status: 409 });
      }
      if (error.status === 429) {
        return NextResponse.json({ status: "busy" }, { status: 503 });
      }
      return NextResponse.json({ status: "unavailable" }, { status: 502 });
    }
    console.error("[webinar/book] unexpected error:", error?.message || error);
    return NextResponse.json({ status: "unavailable" }, { status: 500 });
  }
}
