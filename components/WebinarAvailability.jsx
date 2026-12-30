"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import useSWR from "swr";
import { groupSlotsByLocalDay } from "@/lib/availability-format";
import { openCalendlyPopup } from "@/lib/calendly-popup";
import { CALENDLY_URL } from "@/lib/calendly";

const MAX_DAYS = 10;
const AVAILABILITY_URL = "/api/webinar/availability";
const BOOKING_URL = "/api/webinar/book";

async function fetchAvailability(url) {
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error("Availability request failed");
  return data;
}

function localTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

function summarizeDayTimes(day) {
  const zone = day.times[0]?.zone || "";
  if (day.times.length === 1) return `${day.times[0].clock} ${zone}`.trim();
  const clocks = day.times.slice(0, 2).map((time) => time.clock).join(" · ");
  const extra = day.times.length > 2 ? ` +${day.times.length - 2}` : "";
  return `${clocks}${extra} ${zone}`.trim();
}

function ChevronIcon() {
  return (
    <svg className="webinar-avail-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg className="webinar-avail-back-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 6l-6 6 6 6" />
    </svg>
  );
}

function AvailabilitySkeleton() {
  return (
    <div aria-busy="true">
      <p className="webinar-avail-caption" role="status">
        Checking the calendar&hellip;
      </p>
      <div className="webinar-avail-skeleton" aria-hidden="true">
        {[0, 1, 2, 3].map((row) => (
          <div className="webinar-avail-skeleton-row" key={row}>
            <span className="webinar-avail-bar webinar-avail-bar-short" />
            <span className="webinar-avail-bar" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function WebinarAvailability({ enabled, bookingUrl }) {
  const { data, error, mutate } = useSWR(enabled ? AVAILABILITY_URL : null, fetchAvailability, {
    revalidateOnFocus: false,
    dedupingInterval: 30000,
  });

  const days = useMemo(
    () => (data?.status === "ok" ? groupSlotsByLocalDay(data.slots, { maxDays: MAX_DAYS }) : []),
    [data]
  );

  const [step, setStep] = useState("day");
  const [dayKey, setDayKey] = useState(null);
  const [slotTime, setSlotTime] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [booking, setBooking] = useState(null);
  const [notice, setNotice] = useState(null);
  const stepRef = useRef(null);
  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const phoneRef = useRef(null);

  const selectedDay = dayKey ? days.find((day) => day.key === dayKey) : null;
  const selectedTime = selectedDay && slotTime ? selectedDay.times.find((time) => time.startTime === slotTime) : null;

  useEffect(() => {
    if (step === "day" || step === "done") return;
    const stillValid = selectedDay && (step !== "details" || selectedTime);
    if (stillValid) return;
    setStep("day");
    setDayKey(null);
    setSlotTime(null);
  }, [step, selectedDay, selectedTime]);

  useEffect(() => {
    if (step === "time" || step === "details" || step === "done") stepRef.current?.focus();
  }, [step]);

  function clearFieldError(field) {
    setFieldErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  function goToDay() {
    setStep("day");
    setSlotTime(null);
    setSubmitError(null);
    setFieldErrors({});
  }

  function selectDay(key) {
    const day = days.find((entry) => entry.key === key);
    if (!day) return;
    setDayKey(key);
    setNotice(null);
    setSubmitError(null);
    setFieldErrors({});
    if (day.times.length === 1) {
      setSlotTime(day.times[0].startTime);
      setStep("details");
    } else {
      setSlotTime(null);
      setStep("time");
    }
  }

  function goToDetails(time) {
    setSlotTime(time.startTime);
    setSubmitError(null);
    setFieldErrors({});
    setStep("details");
  }

  function resetPicker() {
    setStep("day");
    setDayKey(null);
    setSlotTime(null);
    setBooking(null);
    setName("");
    setEmail("");
    setPhone("");
    setNotice(null);
    setSubmitError(null);
    setFieldErrors({});
    mutate();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting || !selectedTime || !selectedDay) return;

    setSubmitting(true);
    setSubmitError(null);
    setFieldErrors({});

    try {
      const response = await fetch(BOOKING_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          startTime: selectedTime.startTime,
          name,
          email,
          phone,
          timeZone: localTimeZone(),
        }),
      });
      const result = await response.json().catch(() => null);

      if (response.ok && result?.status === "booked") {
        setBooking({
          day: selectedDay,
          time: selectedTime,
          durationMinutes: data?.eventType?.durationMinutes || 60,
          email: email.trim(),
          phone: phone.trim(),
          rescheduleUrl: result.invitee?.rescheduleUrl || null,
          cancelUrl: result.invitee?.cancelUrl || null,
        });
        setStep("done");
        mutate();
        return;
      }

      if (result?.status === "invalid") {
        setFieldErrors(result.fields || {});
        if (result.fields?.form) setSubmitError(result.fields.form);
        if (result.fields?.name) nameRef.current?.focus();
        else if (result.fields?.email) emailRef.current?.focus();
        else if (result.fields?.phone) phoneRef.current?.focus();
        return;
      }

      if (response.status === 409) {
        mutate();
        setNotice("That time was just taken. Here are the latest available times.");
        setStep("day");
        setDayKey(null);
        setSlotTime(null);
        return;
      }

      if (response.status === 429 || result?.status === "rate_limited") {
        setSubmitError("Too many attempts. Please wait a few minutes and try again.");
        return;
      }

      setSubmitError("We couldn't complete your booking. Please try again, or use the link below to open the full calendar.");
    } catch {
      setSubmitError("We couldn't reach the booking service. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleOpenCalendly() {
    const url = bookingUrl || CALENDLY_URL;
    try {
      await openCalendlyPopup(url);
    } catch {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }

  const fallbackState = error || (data && data.status !== "ok") ? "fallback" : !data ? "loading" : days.length === 0 ? "empty" : "ready";
  const durationMinutes = data?.eventType?.durationMinutes || 60;

  return (
    <div className="webinar-availability">
      {fallbackState === "loading" && <AvailabilitySkeleton />}

      {fallbackState === "fallback" && (
        <div className="webinar-avail-fallback">
          <p>The live schedule couldn&apos;t load right now.</p>
          <button type="button" className="webinar-avail-primary" onClick={handleOpenCalendly}>
            Open the booking calendar
          </button>
        </div>
      )}

      {fallbackState === "empty" && (
        <div className="webinar-avail-fallback">
          <p>No sessions are posted for the next two months. Check back soon, or open the calendar to see everything.</p>
          <button type="button" className="webinar-avail-primary" onClick={handleOpenCalendly}>
            Open the booking calendar
          </button>
        </div>
      )}

      {fallbackState === "ready" && step === "day" && (
        <div>
          {notice && (
            <p className="webinar-avail-alert" role="status">
              {notice}
            </p>
          )}
          <p className="webinar-avail-caption">
            Next {days.length === 1 ? "available day" : `${days.length} available days`} &middot; {durationMinutes} min
          </p>
          <ul className="webinar-avail-list">
            {days.map((day) => (
              <li key={day.key}>
                <button
                  type="button"
                  className="webinar-avail-row"
                  onClick={() => selectDay(day.key)}
                  aria-label={`${day.fullLabel}, ${summarizeDayTimes(day)}`}
                >
                  <span className="webinar-avail-row-copy">
                    <span className="webinar-avail-kicker">
                      {day.weekday} &middot; {day.dateLabel}
                    </span>
                    <span className="webinar-avail-main">{summarizeDayTimes(day)}</span>
                  </span>
                  <ChevronIcon />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {fallbackState === "ready" && step === "time" && selectedDay && (
        <div>
          <button type="button" className="webinar-avail-back" onClick={goToDay}>
            <BackIcon />
            All dates
          </button>
          <h3 className="webinar-avail-title" ref={stepRef} tabIndex={-1}>
            {selectedDay.fullLabel}
          </h3>
          <p className="webinar-avail-sub">
            {selectedDay.times.length === 1 ? "1 time available" : `${selectedDay.times.length} times available`} &middot;{" "}
            {durationMinutes} min
          </p>
          <ul className="webinar-avail-list">
            {selectedDay.times.map((time) => (
              <li key={time.startTime}>
                <button
                  type="button"
                  className="webinar-avail-row"
                  onClick={() => goToDetails(time)}
                  aria-label={`${time.label}, ${durationMinutes} minutes`}
                >
                  <span className="webinar-avail-row-copy">
                    <span className="webinar-avail-main webinar-avail-main-lg">{time.clock}</span>
                    <span className="webinar-avail-meta">
                      {time.zone} &middot; {durationMinutes} min
                    </span>
                  </span>
                  <ChevronIcon />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {fallbackState === "ready" && step === "details" && selectedDay && selectedTime && (
        <div>
          <button
            type="button"
            className="webinar-avail-back"
            onClick={() => {
              setSubmitError(null);
              setFieldErrors({});
              if (selectedDay.times.length > 1) {
                setStep("time");
                setSlotTime(null);
              } else {
                goToDay();
              }
            }}
          >
            <BackIcon />
            {selectedDay.times.length > 1 ? selectedDay.weekdayLong : "All dates"}
          </button>
          <div className="webinar-avail-summary">
            <p className="webinar-avail-summary-date" ref={stepRef} tabIndex={-1}>
              {selectedDay.fullLabel}
            </p>
            <p className="webinar-avail-summary-time">
              {selectedTime.label} &middot; {durationMinutes} min &middot; Free
            </p>
          </div>
          <form className="webinar-avail-form" onSubmit={handleSubmit} noValidate>
            <div className="webinar-avail-field">
              <label htmlFor="webinar-name">Name</label>
              <input
                ref={nameRef}
                id="webinar-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  clearFieldError("name");
                }}
                aria-invalid={fieldErrors.name ? "true" : undefined}
                aria-describedby={fieldErrors.name ? "webinar-name-error" : undefined}
              />
              {fieldErrors.name && (
                <p id="webinar-name-error" className="webinar-avail-error">
                  {fieldErrors.name}
                </p>
              )}
            </div>
            <div className="webinar-avail-field">
              <label htmlFor="webinar-email">Email</label>
              <input
                ref={emailRef}
                id="webinar-email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="off"
                spellCheck={false}
                required
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  clearFieldError("email");
                }}
                aria-invalid={fieldErrors.email ? "true" : undefined}
                aria-describedby={fieldErrors.email ? "webinar-email-error" : undefined}
              />
              {fieldErrors.email && (
                <p id="webinar-email-error" className="webinar-avail-error">
                  {fieldErrors.email}
                </p>
              )}
            </div>
            <div className="webinar-avail-field">
              <label htmlFor="webinar-phone">Phone number (optional)</label>
              <input
                ref={phoneRef}
                id="webinar-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="(555) 123-4567"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  clearFieldError("phone");
                }}
                aria-invalid={fieldErrors.phone ? "true" : undefined}
                aria-describedby={fieldErrors.phone ? "webinar-phone-error" : "webinar-phone-hint"}
              />
              {fieldErrors.phone ? (
                <p id="webinar-phone-error" className="webinar-avail-error">
                  {fieldErrors.phone}
                </p>
              ) : (
                <p id="webinar-phone-hint" className="webinar-avail-fine">
                  For a text reminder before the session.
                </p>
              )}
            </div>
            {submitError && (
              <p className="webinar-avail-alert" role="alert">
                {submitError}
              </p>
            )}
            <button type="submit" className="webinar-avail-primary" disabled={submitting}>
              {submitting ? "Booking\u2026" : "Confirm booking"}
            </button>
            <p className="webinar-avail-fine">Free session. You&apos;ll get a confirmation email with the join link.</p>
          </form>
        </div>
      )}

      {step === "done" && booking && (
        <div className="webinar-avail-done" role="status">
          <p className="webinar-avail-kicker">You&apos;re booked</p>
          <p className="webinar-avail-done-when" ref={stepRef} tabIndex={-1}>
            {booking.day.fullLabel}
          </p>
          <p className="webinar-avail-done-time">
            {booking.time.clock} {booking.time.zone} &middot; {booking.durationMinutes} min
          </p>
          <p className="webinar-avail-done-note">
            A confirmation with the join link is on its way to {booking.email}.
          </p>
          {booking.phone && (
            <p className="webinar-avail-done-note">
              Text reminder set for {booking.phone}.
            </p>
          )}
          <div className="webinar-avail-links">
            {booking.rescheduleUrl && (
              <a href={booking.rescheduleUrl} target="_blank" rel="noopener noreferrer">
                Reschedule
              </a>
            )}
            {booking.cancelUrl && (
              <a href={booking.cancelUrl} target="_blank" rel="noopener noreferrer">
                Cancel
              </a>
            )}
            <button type="button" onClick={resetPicker}>
              Book another time
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
