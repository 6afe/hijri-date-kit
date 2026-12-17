/**
 * hijri-date-kit
 * Dependency-free Hijri (Islamic) calendar utilities for JavaScript
 * and TypeScript: Gregorian <-> Hijri conversion, formatting, month
 * names, Ramadan helpers, and Hijri date arithmetic.
 *
 * Calendar note: conversions use the arithmetic (civil / tabular)
 * Islamic calendar — the same calendar Intl exposes as
 * "islamic-civil". It follows a fixed 30-year leap cycle, so it can
 * differ by a day from sighting-based calendars (such as Umm al-Qura
 * as announced for religious observance). For official religious
 * dates, always confirm with the relevant authority.
 */

const ISLAMIC_EPOCH_JD = 1948439.5; // 1 Muharram 1 AH
const MS_PER_DAY = 86_400_000;
const JD_UNIX_EPOCH = 2440587.5;

export const HIJRI_MONTHS_AR = [
  "محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة",
  "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة",
];

export const HIJRI_MONTHS_EN = [
  "Muharram", "Safar", "Rabi' al-awwal", "Rabi' al-thani",
  "Jumada al-awwal", "Jumada al-thani", "Rajab", "Sha'ban",
  "Ramadan", "Shawwal", "Dhu al-Qa'dah", "Dhu al-Hijjah",
];

function toDate(value, name = "date") {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new TypeError(`${name} must be a valid Date or date string`);
  }
  return date;
}

function assertHijriParts(year, month, day) {
  if (!Number.isInteger(year) || year < 1) {
    throw new RangeError("year must be a positive integer (AH)");
  }
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError("month must be an integer between 1 and 12");
  }
  const maxDay = hijriMonthLength(year, month);
  if (!Number.isInteger(day) || day < 1 || day > maxDay) {
    throw new RangeError(
      `day must be an integer between 1 and ${maxDay} for ${year}-${month}`,
    );
  }
}

/**
 * True when the Hijri year is a leap year in the 30-year arithmetic
 * cycle (11 leap years per cycle: years 2, 5, 7, 10, 13, 16, 18, 21,
 * 24, 26, 29 of each cycle). Leap years have 355 days.
 */
export function isHijriLeapYear(year) {
  if (!Number.isInteger(year) || year < 1) {
    throw new RangeError("year must be a positive integer (AH)");
  }
  return ((11 * year + 14) % 30) < 11;
}

/** Length of a Hijri year in days: 354, or 355 in leap years. */
export function hijriYearLength(year) {
  return isHijriLeapYear(year) ? 355 : 354;
}

/**
 * Length of a Hijri month in days. Odd months have 30 days, even
 * months 29, and Dhu al-Hijjah (12) has 30 in leap years.
 */
export function hijriMonthLength(year, month) {
  if (!Number.isInteger(year) || year < 1) {
    throw new RangeError("year must be a positive integer (AH)");
  }
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError("month must be an integer between 1 and 12");
  }
  if (month === 12) return isHijriLeapYear(year) ? 30 : 29;
  return month % 2 === 1 ? 30 : 29;
}

/** Name of a Hijri month (1-12), Arabic by default. */
export function hijriMonthName(month, locale = "ar") {
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError("month must be an integer between 1 and 12");
  }
  return String(locale).toLowerCase().startsWith("ar")
    ? HIJRI_MONTHS_AR[month - 1]
    : HIJRI_MONTHS_EN[month - 1];
}

const partsFormatters = {
  civil: new Intl.DateTimeFormat("en-u-ca-islamic-civil-nu-latn", {
    day: "numeric", month: "numeric", year: "numeric",
    weekday: "long", timeZone: "UTC",
  }),
  umalqura: new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
    day: "numeric", month: "numeric", year: "numeric",
    weekday: "long", timeZone: "UTC",
  }),
};

function calendarOf(options) {
  const calendar = options?.calendar ?? "civil";
  if (calendar !== "civil" && calendar !== "umalqura") {
    throw new TypeError('calendar must be "civil" or "umalqura"');
  }
  return calendar;
}

/**
 * Convert a Gregorian date to its Hijri (arithmetic/civil) date.
 * The conversion is based on the date's UTC calendar day.
 *
 * options.calendar: "civil" (default, arithmetic) or "umalqura"
 * (the Umm al-Qura calendar used officially in Saudi Arabia, via
 * Intl — availability/range depends on the runtime's ICU data).
 * Note hijriToGregorian/addHijriMonths arithmetic stays civil, so
 * mixing calendars can differ by a day around month boundaries.
 *
 * @returns {{year:number, month:number, day:number,
 *            monthName:string, monthNameEn:string, weekday:string}}
 */
export function gregorianToHijri(date, options = {}) {
  const value = toDate(date);
  const parts = Object.fromEntries(
    partsFormatters[calendarOf(options)]
      .formatToParts(value)
      .map((p) => [p.type, p.value]),
  );
  const year = Number(parts.year);
  const month = Number(parts.month);
  const day = Number(parts.day);
  return {
    year,
    month,
    day,
    monthName: HIJRI_MONTHS_AR[month - 1],
    monthNameEn: HIJRI_MONTHS_EN[month - 1],
    weekday: parts.weekday,
  };
}

/** Today's Hijri date, based on the local calendar day. */
export function todayHijri(now = new Date()) {
  const value = toDate(now, "now");
  return gregorianToHijri(
    new Date(Date.UTC(value.getFullYear(), value.getMonth(), value.getDate())),
  );
}

/**
 * Convert a Hijri date to the Gregorian Date (UTC midnight) using the
 * arithmetic (civil) Islamic calendar algorithm. May differ by a day
 * from sighting-based calendars.
 */
export function hijriToGregorian(year, month, day) {
  assertHijriParts(year, month, day);
  const jd =
    day +
    Math.ceil(29.5 * (month - 1)) +
    (year - 1) * 354 +
    Math.floor((3 + 11 * year) / 30) +
    ISLAMIC_EPOCH_JD -
    1;
  return new Date((jd - JD_UNIX_EPOCH) * MS_PER_DAY);
}

/**
 * Format a Gregorian date as a Hijri date string.
 * Example: formatHijri(new Date("2026-12-16")) -> "٦ رجب ١٤٤٨ هـ"
 * Pass Intl.DateTimeFormat options to customize, e.g.
 * formatHijri(date, "en", { weekday: "long" }).
 */
export function formatHijri(date, locale = "ar-SA", options = {}) {
  const value = toDate(date);
  const base = String(locale).includes("-u-")
    ? locale
    : `${locale}-u-ca-islamic-civil`;
  return new Intl.DateTimeFormat(base, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
    ...options,
  }).format(value);
}

/** ISO-style Hijri date string, e.g. "1448-07-06". */
export function toHijriISO(date, options = {}) {
  const { year, month, day } = gregorianToHijri(date, options);
  const pad = (n) => String(n).padStart(2, "0");
  return `${year}-${pad(month)}-${pad(day)}`;
}

/**
 * Parse a Hijri date string "1448-07-06" (Arabic-Indic digits are
 * accepted too). Returns { year, month, day }, or null when invalid.
 */
export function parseHijri(text) {
  if (typeof text !== "string") return null;
  const western = text
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .trim();
  const match = /^(\d{1,4})-(\d{1,2})-(\d{1,2})$/.exec(western);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  try {
    assertHijriParts(year, month, day);
  } catch {
    return null;
  }
  return { year, month, day };
}

/** True when the Gregorian date falls in Ramadan. */
export function isRamadan(date, options = {}) {
  return gregorianToHijri(date, options).month === 9;
}

/** True when {year, month, day} is a real date in the civil calendar. */
export function isValidHijriDate(year, month, day) {
  try {
    assertHijriParts(year, month, day);
    return true;
  } catch {
    return false;
  }
}

/**
 * Add (or subtract) whole days. Date/string input returns a Gregorian
 * Date; {year, month, day} input returns Hijri parts. Month/year
 * boundaries (including 29/30-day months) are handled exactly.
 */
export function addHijriDays(input, days) {
  if (!Number.isInteger(days)) throw new TypeError("days must be an integer");
  const isObjectInput =
    input !== null && typeof input === "object" && !(input instanceof Date);
  const start = isObjectInput ? input : gregorianToHijri(input);
  assertHijriParts(start.year, start.month, start.day);
  const gregorian = new Date(
    hijriToGregorian(start.year, start.month, start.day).getTime() +
      days * MS_PER_DAY,
  );
  if (isObjectInput) {
    const { year, month, day } = gregorianToHijri(gregorian);
    if (year < 1) throw new RangeError("resulting Hijri year must be >= 1");
    return { year, month, day };
  }
  return gregorian;
}

/** Day number within the Hijri year (1 = 1 Muharram). */
export function hijriDayOfYear(year, month, day) {
  assertHijriParts(year, month, day);
  let total = day;
  for (let m = 1; m < month; m++) total += hijriMonthLength(year, m);
  return total;
}

/**
 * Signed whole days from Hijri date `a` to Hijri date `b`
 * (positive when b is after a). Accepts {year, month, day} parts.
 */
export function daysBetweenHijri(a, b) {
  for (const [name, p] of [["a", a], ["b", b]]) {
    if (!p || typeof p !== "object") {
      throw new TypeError(`${name} must be { year, month, day }`);
    }
    assertHijriParts(p.year, p.month, p.day);
  }
  return Math.round(
    (hijriToGregorian(b.year, b.month, b.day) -
      hijriToGregorian(a.year, a.month, a.day)) / MS_PER_DAY,
  );
}

/**
 * Days until the next 1 Ramadan (0 during Ramadan itself), based on
 * the arithmetic calendar — an approximation of the announced date.
 */
export function daysUntilRamadan(date = new Date()) {
  const value = toDate(date);
  const hijri = gregorianToHijri(value);
  if (hijri.month === 9) return 0;
  const targetYear = hijri.month < 9 ? hijri.year : hijri.year + 1;
  const ramadanStart = hijriToGregorian(targetYear, 9, 1);
  const startOfDay = Date.UTC(
    value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate(),
  );
  return Math.round((ramadanStart.getTime() - startOfDay) / MS_PER_DAY);
}

/**
 * Add (or subtract) Hijri months.
 * - Given a Date / date string, returns a Gregorian Date.
 * - Given { year, month, day }, returns { year, month, day }.
 * The day is clamped to the target month's length.
 */
export function addHijriMonths(input, months) {
  if (!Number.isInteger(months)) {
    throw new TypeError("months must be an integer");
  }
  const isObjectInput =
    input !== null && typeof input === "object" && !(input instanceof Date);
  const start = isObjectInput ? input : gregorianToHijri(input);
  assertHijriParts(start.year, start.month, start.day);

  const total = start.year * 12 + (start.month - 1) + months;
  const year = Math.floor(total / 12);
  const month = total - year * 12 + 1;
  if (year < 1) throw new RangeError("resulting Hijri year must be >= 1");
  const day = Math.min(start.day, hijriMonthLength(year, month));

  return isObjectInput
    ? { year, month, day }
    : hijriToGregorian(year, month, day);
}

export default {
  HIJRI_MONTHS_AR,
  HIJRI_MONTHS_EN,
  gregorianToHijri,
  todayHijri,
  hijriToGregorian,
  formatHijri,
  toHijriISO,
  parseHijri,
  hijriMonthName,
  hijriMonthLength,
  hijriYearLength,
  isHijriLeapYear,
  isRamadan,
  daysUntilRamadan,
  addHijriMonths,
  addHijriDays,
  isValidHijriDate,
  hijriDayOfYear,
  daysBetweenHijri,
};
