// Shared logic (client + server): normalisation, validation, Derja date formatting.
// The same file will be reused by the API route in the backend step.

export const TIMEZONE = "Africa/Tunis";

export const MESSAGES = {
  fullNameRequired: "اكتب اسمك ولقبك",
  fullNameShort: "الاسم واللقب لازم يكونو كاملين",
  fullNameLong: "الاسم طويل برشا",
  phoneRequired: "اكتب نومرو تليفونك",
  phoneInvalid: "النومرو لازم يكون 8 أرقام (مثال: 22 123 456)",
  guessDateRequired: "اختار نهار الافتتاح اللي تخمّمو",
  guessDateInvalid: "التاريخ هذا موش صحيح",
  guessDateTooEarly: "اختار نهار بعد اليوم",
  guessDateTooLate: "اختار نهار في العام الجاي على الأكثر",
  guessDateTooLate: "اختار نهار في العام الجاي على الأكثر",
  phoneTaken: "النومرو هذا شارك قبل! كل نومرو يشارك مرّة برك.",
  serverError: "صار مشكل، عاود جرّب بعد شوية.",
};

const WEEKDAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const MONTHS = [
  "جانفي", "فيفري", "مارس", "أفريل", "ماي", "جوان",
  "جويلية", "أوت", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

/** "  Ahmed   Ben  Ali " -> "Ahmed Ben Ali" */
export function normalizeName(value) {
  return String(value ?? "").replace(/\s+/g, " ").trim();
}

/** "+216 22 123 456" / "0021622123456" / "22-123-456" -> "22123456" */
export function normalizePhone(value) {
  let digits = String(value ?? "").replace(/\D/g, "");
  if (digits.startsWith("00216")) digits = digits.slice(5);
  else if (digits.startsWith("216") && digits.length === 11) digits = digits.slice(3);
  return digits;
}

/** "22123456" -> "22 123 456" (display only) */
export function formatPhone(digits) {
  const d = String(digits ?? "").slice(0, 8);
  return [d.slice(0, 2), d.slice(2, 5), d.slice(5, 8)].filter(Boolean).join(" ");
}

/** Today's date in Tunisia as "YYYY-MM-DD" */
export function todayInTunis(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function addDays(isoDate, days) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Allowed guesses: from tomorrow to one year from now */
export function getGuessDateRange(now = new Date()) {
  const today = todayInTunis(now);
  return { min: addDays(today, 1), max: addDays(today, 365) };
}

export function isValidIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** "2027-01-15" -> "الجمعة 15 جانفي 2027" */
export function formatGuessDate(isoDate) {
  if (!isValidIsoDate(isoDate)) return "";
  const d = new Date(`${isoDate}T00:00:00Z`);
  return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/**
 * Validates the form payload.
 * Returns { ok: true, data } or { ok: false, errors: { field: message } }.
 */
export function validateRegistration(input, now = new Date()) {
  const fullName = normalizeName(input?.fullName);
  const phone = normalizePhone(input?.phone);
  const guessDate = String(input?.guessDate ?? "").trim();
  const errors = {};

  if (!fullName) errors.fullName = MESSAGES.fullNameRequired;
  else if (fullName.length < 3) errors.fullName = MESSAGES.fullNameShort;
  else if (fullName.length > 60) errors.fullName = MESSAGES.fullNameLong;

  if (!phone) errors.phone = MESSAGES.phoneRequired;
  else if (!/^[2-9]\d{7}$/.test(phone)) errors.phone = MESSAGES.phoneInvalid;

  const { min, max } = getGuessDateRange(now);
  if (!guessDate) errors.guessDate = MESSAGES.guessDateRequired;
  else if (!isValidIsoDate(guessDate)) errors.guessDate = MESSAGES.guessDateInvalid;
  else if (guessDate < min) errors.guessDate = MESSAGES.guessDateTooEarly;
  else if (guessDate > max) errors.guessDate = MESSAGES.guessDateTooLate;

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, data: { fullName, phone, guessDate } };
}