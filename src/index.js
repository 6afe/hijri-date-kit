/**
 * shahr (formerly hijri-date-kit)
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

function civilToGregorian(year, month, day) {
  const jd =
    day +
    Math.ceil(29.5 * (month - 1)) +
    (year - 1) * 354 +
    Math.floor((3 + 11 * year) / 30) +
    ISLAMIC_EPOCH_JD -
    1;
  return new Date((jd - JD_UNIX_EPOCH) * MS_PER_DAY);
}

// Umm al-Qura has no closed formula: it is table-driven inside ICU. The
// civil date is always within a couple of days, so scan around it and
// match on Intl's own forward conversion.
function umalquraToGregorian(year, month, day) {
  if (!Number.isInteger(year) || year < 1) {
    throw new RangeError("year must be a positive integer (AH)");
  }
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new RangeError("month must be an integer between 1 and 12");
  }
  if (!Number.isInteger(day) || day < 1 || day > 30) {
    throw new RangeError("day must be an integer between 1 and 30");
  }
  const guess = civilToGregorian(year, month, Math.min(day, 29)).getTime();
  for (let offset = -3; offset <= 4; offset++) {
    const candidate = new Date(guess + offset * MS_PER_DAY);
    const h = gregorianToHijri(candidate, { calendar: "umalqura" });
    if (h.year === year && h.month === month && h.day === day) return candidate;
  }
  throw new RangeError(
    `${year}-${month}-${day} does not exist in the Umm al-Qura calendar`,
  );
}

/**
 * Convert a Hijri date to the Gregorian Date (UTC midnight). By default
 * this uses the arithmetic (civil) Islamic calendar algorithm, which may
 * differ by a day from sighting-based calendars. Pass
 * { calendar: "umalqura" } for the Umm al-Qura calendar (via Intl; the
 * runtime's ICU data decides which years are covered). A day that does
 * not exist in that calendar throws a RangeError.
 */
export function hijriToGregorian(year, month, day, options = {}) {
  if (calendarOf(options) === "umalqura") {
    return umalquraToGregorian(year, month, day);
  }
  assertHijriParts(year, month, day);
  return civilToGregorian(year, month, day);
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

// Normalise month names for lookup: drop diacritics/tatweel/spaces and
// unify alef, ya and ta marbuta variants; Latin names lose punctuation.
function nameKey(text) {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[^a-z\u0621-\u064A]/g, "");
}
const MONTH_LOOKUP = (() => {
  const map = new Map();
  const add = (name, i) => map.set(nameKey(name), i + 1);
  HIJRI_MONTHS_AR.forEach(add);
  HIJRI_MONTHS_EN.forEach(add);
  // Common spellings that differ from the canonical lists.
  const extra = {
    1: ["muharram", "moharram"],
    3: ["rabi 1", "rabi i", "rabiulawwal", "rabialawwal", "ربيع اول", "ربيع الاول"],
    4: ["rabi 2", "rabi ii", "rabiulthani", "rabiulakhir", "rabialakhir", "ربيع ثاني", "ربيع الثاني"],
    5: ["jumada 1", "jumada i", "jumadaalula", "جمادى اولى", "جمادى الاولى"],
    6: ["jumada 2", "jumada ii", "jumadaalakhira", "جمادى ثانيه", "جمادى الثانيه", "جمادى الاخره"],
    8: ["shaaban", "shaban"],
    11: ["dhulqadah", "dhulqida", "zulqadah", "ذوالقعده", "ذي القعده"],
    12: ["dhulhijjah", "dhulhijja", "zulhijjah", "ذوالحجه", "ذي الحجه"],
  };
  for (const [m, names] of Object.entries(extra)) {
    names.forEach((n) => map.set(nameKey(n), Number(m)));
  }
  return map;
})();

/**
 * Parse a Hijri date string. Accepts "1448-07-06" (Arabic-Indic digits
 * too) and, since 1.3.0, written dates such as "6 رجب 1448",
 * "٦ رجب ١٤٤٨ هـ" or "6 Rajab 1448 AH" (month names in Arabic or
 * English, common spellings). Returns { year, month, day }, or null
 * when the text is not a valid Hijri date.
 */
export function parseHijri(text) {
  if (typeof text !== "string") return null;
  const western = text
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .trim();
  const numeric = /^(\d{1,4})-(\d{1,2})-(\d{1,2})$/.exec(western);
  let year;
  let month;
  let day;
  if (numeric) {
    year = Number(numeric[1]);
    month = Number(numeric[2]);
    day = Number(numeric[3]);
  } else {
    const written = /^(\d{1,2})\s+(\D+?)\s+(\d{1,4})\s*(?:هـ|ه|ah)?$/i.exec(western);
    if (!written) return null;
    month = MONTH_LOOKUP.get(nameKey(written[2]));
    if (!month) return null;
    day = Number(written[1]);
    year = Number(written[3]);
  }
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

/**
 * Detailed Ramadan countdown for a Gregorian date, based on the
 * arithmetic (civil) calendar — an approximation of the announced
 * dates. Returns:
 * {
 *   inRamadan,          // true when the date is inside Ramadan
 *   daysUntil,          // days until 1 Ramadan (0 during Ramadan)
 *   hijriYear,          // Hijri year of that Ramadan
 *   startDate, endDate, // Gregorian Dates (UTC midnight) of 1 Ramadan
 *                       // and of its last day
 *   monthLength,        // 29 or 30
 *   dayOfRamadan,       // 1..30 during Ramadan, otherwise null
 *   daysRemaining,      // days after today until Ramadan ends
 *                       // (0 on the last day), otherwise null
 * }
 */
export function ramadanCountdown(date = new Date()) {
  const value = toDate(date);
  const hijri = gregorianToHijri(value);
  const inRamadan = hijri.month === 9;
  const hijriYear = inRamadan || hijri.month < 9 ? hijri.year : hijri.year + 1;
  const startDate = hijriToGregorian(hijriYear, 9, 1);
  const monthLength = hijriMonthLength(hijriYear, 9);
  const endDate = new Date(startDate.getTime() + (monthLength - 1) * MS_PER_DAY);
  const startOfDay = Date.UTC(
    value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate(),
  );
  return {
    inRamadan,
    daysUntil: inRamadan
      ? 0
      : Math.round((startDate.getTime() - startOfDay) / MS_PER_DAY),
    hijriYear,
    startDate,
    endDate,
    monthLength,
    dayOfRamadan: inRamadan ? hijri.day : null,
    daysRemaining: inRamadan ? monthLength - hijri.day : null,
  };
}

function assertParts(parts, name) {
  if (!parts || typeof parts !== "object") {
    throw new TypeError(`${name} must be { year, month, day }`);
  }
  assertHijriParts(parts.year, parts.month, parts.day);
  return parts;
}

/**
 * Compare two Hijri dates { year, month, day }.
 * Returns -1 when a is before b, 0 when equal, 1 when a is after b.
 */
export function compareHijri(a, b) {
  const days = daysBetweenHijri(assertParts(a, "a"), assertParts(b, "b"));
  return days === 0 ? 0 : days > 0 ? -1 : 1;
}

/**
 * Calendar difference from Hijri date `a` to Hijri date `b`:
 * { days, years, months, remainderDays, totalMonths }
 * `days` is the signed total (same as daysBetweenHijri); the rest is
 * the whole-month breakdown, so addHijriMonths(a, totalMonths) plus
 * remainderDays lands exactly on b. All fields share the sign of the
 * difference (negative when b is before a). Month-end clamping
 * follows addHijriMonths, e.g. 30 Muharram -> 29 Safar is 1 month.
 */
export function diffHijri(a, b) {
  assertParts(a, "a");
  assertParts(b, "b");
  const days = daysBetweenHijri(a, b);
  if (days === 0) {
    return { days: 0, years: 0, months: 0, remainderDays: 0, totalMonths: 0 };
  }
  const sign = days > 0 ? 1 : -1;
  let totalMonths = (b.year - a.year) * 12 + (b.month - a.month);
  // Whole months in the a -> b direction, never overshooting b, so
  // addHijriMonths(a, totalMonths) + remainderDays lands exactly
  // on b in both directions (month lengths differ, so simply
  // negating the forward breakdown would not round-trip).
  while (compareHijri(addHijriMonths(a, totalMonths), b) === sign) {
    totalMonths -= sign;
  }
  while (compareHijri(addHijriMonths(a, totalMonths + sign), b) !== sign) {
    totalMonths += sign;
  }
  const remainderDays = daysBetweenHijri(addHijriMonths(a, totalMonths), b);
  const years = Math.trunc(totalMonths / 12);
  return {
    days,
    years,
    months: totalMonths - years * 12,
    remainderDays,
    totalMonths,
  };
}

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/**
 * Format Hijri parts { year, month, day } without going through a
 * Gregorian Date — handy for values you already store as Hijri.
 *   formatHijriParts({ year: 1448, month: 7, day: 6 })
 *     -> "٦ رجب ١٤٤٨ هـ"
 *   formatHijriParts(parts, { locale: "en" }) -> "6 Rajab 1448 AH"
 * Options: locale ("ar" default, anything else = English month
 * names), digits ("arabic" | "western"; defaults to arabic for
 * Arabic, western otherwise), suffix (true default, false to omit
 * "هـ"/"AH", or a custom string).
 */
export function formatHijriParts(parts, options = {}) {
  assertParts(parts, "parts");
  const arabic = String(options.locale ?? "ar").toLowerCase().startsWith("ar");
  const digits = options.digits ?? (arabic ? "arabic" : "western");
  if (digits !== "arabic" && digits !== "western") {
    throw new TypeError('digits must be "arabic" or "western"');
  }
  const num = (n) =>
    digits === "arabic"
      ? String(n).replace(/\d/g, (d) => ARABIC_DIGITS[Number(d)])
      : String(n);
  const suffix =
    options.suffix === false ? ""
    : typeof options.suffix === "string" ? ` ${options.suffix}`
    : arabic ? " هـ" : " AH";
  return `${num(parts.day)} ${hijriMonthName(parts.month, arabic ? "ar" : "en")} ${num(parts.year)}${suffix}`;
}

/**
 * Every day of a Hijri month, for building calendar UIs:
 * [{ year, month, day, gregorian, weekday }, ...] where `gregorian`
 * is the ISO date string ("2026-12-16") and `weekday` the English
 * weekday name. Length is 29 or 30 depending on the month.
 */
export function hijriMonthCalendar(year, month, options = {}) {
  const calendar = calendarOf(options);
  const days = [];
  const limit = calendar === "umalqura" ? 30 : hijriMonthLength(year, month);
  for (let day = 1; day <= limit; day++) {
    let gregorian;
    try {
      gregorian = hijriToGregorian(year, month, day, { calendar });
    } catch (error) {
      if (calendar === "umalqura" && day === 30) break; // 29-day month
      throw error;
    }
    days.push({
      year,
      month,
      day,
      gregorian: gregorian.toISOString().slice(0, 10),
      weekday: gregorianToHijri(gregorian, { calendar }).weekday,
    });
  }
  return days;
}

/**
 * Length of a Hijri month (29 or 30) in the chosen calendar. The
 * default is the civil rule (same as hijriMonthLength); with
 * { calendar: "umalqura" } it is read from Intl.
 */
export function hijriMonthLengthIn(year, month, options = {}) {
  if (calendarOf(options) === "civil") return hijriMonthLength(year, month);
  return hijriMonthCalendar(year, month, options).length;
}

const EVENT_DEFS = [
  { id: "new-year", month: 1, day: 1, ar: "رأس السنة الهجرية", en: "Islamic New Year" },
  { id: "ashura", month: 1, day: 10, ar: "يوم عاشوراء", en: "Day of Ashura" },
  { id: "mawlid", month: 3, day: 12, ar: "المولد النبوي", en: "Mawlid al-Nabi" },
  { id: "isra-miraj", month: 7, day: 27, ar: "الإسراء والمعراج", en: "Isra and Mi'raj" },
  { id: "mid-shaban", month: 8, day: 15, ar: "ليلة النصف من شعبان", en: "Mid-Sha'ban" },
  { id: "ramadan-start", month: 9, day: 1, ar: "بداية رمضان", en: "First day of Ramadan" },
  { id: "laylat-al-qadr", month: 9, day: 27, ar: "ليلة القدر (٢٧ رمضان، المشهور)", en: "Laylat al-Qadr (traditional 27th)" },
  { id: "eid-al-fitr", month: 10, day: 1, ar: "عيد الفطر", en: "Eid al-Fitr" },
  { id: "arafah", month: 12, day: 9, ar: "يوم عرفة", en: "Day of Arafah" },
  { id: "eid-al-adha", month: 12, day: 10, ar: "عيد الأضحى", en: "Eid al-Adha" },
];

/**
 * Well-known Islamic occasions of a Hijri year, in calendar order, each
 * with its Gregorian date: [{ id, nameAr, nameEn, year, month, day,
 * gregorian }]. Dates follow the chosen calendar (civil by default), so
 * actual observance — Eid especially — can differ by a day; confirm
 * with the official announcement. Laylat al-Qadr and Isra and Mi'raj
 * are traditional dates, not certain ones.
 */
export function hijriEvents(year, options = {}) {
  if (!Number.isInteger(year) || year < 1) {
    throw new RangeError("year must be a positive integer (AH)");
  }
  return EVENT_DEFS.map((e) => ({
    id: e.id,
    nameAr: e.ar,
    nameEn: e.en,
    year,
    month: e.month,
    day: e.day,
    gregorian: hijriToGregorian(year, e.month, e.day, options)
      .toISOString()
      .slice(0, 10),
  }));
}

/** Events that fall on the given Gregorian date (usually 0 or 1). */
export function hijriEventsOn(date, options = {}) {
  const h = gregorianToHijri(date, options);
  return hijriEvents(h.year, options).filter(
    (e) => e.month === h.month && e.day === h.day,
  );
}

/**
 * The next occasion on or after `date` (default now), plus how many
 * days away it is: { ...event, daysUntil }.
 */
export function nextHijriEvent(date = new Date(), options = {}) {
  const value = toDate(date);
  const today = Date.UTC(
    value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate(),
  );
  const year = gregorianToHijri(value, options).year;
  for (const y of [year, year + 1]) {
    for (const e of hijriEvents(y, options)) {
      const diff = Math.round((Date.parse(e.gregorian) - today) / MS_PER_DAY);
      if (diff >= 0) return { ...e, daysUntil: diff };
    }
  }
  throw new Error("no upcoming event found");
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
  ramadanCountdown,
  compareHijri,
  diffHijri,
  formatHijriParts,
  hijriMonthCalendar,
  hijriMonthLengthIn,
  hijriEvents,
  hijriEventsOn,
  nextHijriEvent,
};
