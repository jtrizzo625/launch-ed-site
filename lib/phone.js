// Calendly's text_reminder_number requires E.164 (e.g. +14155551234).
const MIN_DIGITS = 8;
const MAX_DIGITS = 15;
const US_CA_DIGITS = 10;
const MAX_INPUT_LENGTH = 32;

export function toE164(raw) {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > MAX_INPUT_LENGTH) return null;
  if (!/^\+?[\d\s().-]+$/.test(trimmed)) return null;

  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < MIN_DIGITS || digits.length > MAX_DIGITS) return null;
  if (trimmed.startsWith("+")) return `+${digits}`;
  if (digits.length === US_CA_DIGITS) return `+1${digits}`;
  if (digits.length === US_CA_DIGITS + 1 && digits.startsWith("1")) return `+${digits}`;
  return null;
}
