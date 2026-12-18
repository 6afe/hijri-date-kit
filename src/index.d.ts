export interface HijriDate {
  year: number;
  month: number;
  day: number;
  monthName: string;
  monthNameEn: string;
  weekday: string;
}

export interface HijriParts {
  year: number;
  month: number;
  day: number;
}

export declare const HIJRI_MONTHS_AR: string[];
export declare const HIJRI_MONTHS_EN: string[];

export interface HijriOptions {
  /** "civil" (default, arithmetic) or "umalqura" (Umm al-Qura, via Intl). */
  calendar?: "civil" | "umalqura";
}
export declare function gregorianToHijri(
  date: Date | string,
  options?: HijriOptions,
): HijriDate;
export declare function todayHijri(now?: Date): HijriDate;
export declare function hijriToGregorian(
  year: number,
  month: number,
  day: number,
  options?: HijriOptions,
): Date;
export declare function formatHijri(
  date: Date | string,
  locale?: string,
  options?: Intl.DateTimeFormatOptions,
): string;
export declare function toHijriISO(date: Date | string, options?: HijriOptions): string;
export declare function parseHijri(text: string): HijriParts | null;
export declare function hijriMonthName(month: number, locale?: string): string;
export declare function hijriMonthLength(year: number, month: number): number;
export declare function hijriYearLength(year: number): number;
export declare function isHijriLeapYear(year: number): boolean;
export declare function isRamadan(date: Date | string, options?: HijriOptions): boolean;
export declare function isValidHijriDate(year: number, month: number, day: number): boolean;
export declare function addHijriDays(input: Date | string, days: number): Date;
export declare function addHijriDays(input: HijriParts, days: number): HijriParts;
export declare function hijriDayOfYear(year: number, month: number, day: number): number;
export declare function daysBetweenHijri(a: HijriParts, b: HijriParts): number;
export declare function daysUntilRamadan(date?: Date | string): number;
export declare function addHijriMonths(
  input: Date | string,
  months: number,
): Date;
export declare function addHijriMonths(
  input: HijriParts,
  months: number,
): HijriParts;

export interface RamadanCountdown {
  inRamadan: boolean;
  daysUntil: number;
  hijriYear: number;
  startDate: Date;
  endDate: Date;
  monthLength: number;
  dayOfRamadan: number | null;
  daysRemaining: number | null;
}
export declare function ramadanCountdown(date?: Date | string): RamadanCountdown;
export declare function compareHijri(a: HijriParts, b: HijriParts): -1 | 0 | 1;
export interface HijriDiff {
  days: number;
  years: number;
  months: number;
  remainderDays: number;
  totalMonths: number;
}
export declare function diffHijri(a: HijriParts, b: HijriParts): HijriDiff;
export interface FormatHijriPartsOptions {
  locale?: string;
  digits?: "arabic" | "western";
  suffix?: boolean | string;
}
export declare function formatHijriParts(
  parts: HijriParts,
  options?: FormatHijriPartsOptions,
): string;
export interface HijriCalendarDay extends HijriParts {
  gregorian: string;
  weekday: string;
}
export declare function hijriMonthCalendar(
  year: number,
  month: number,
  options?: HijriOptions,
): HijriCalendarDay[];
export declare function hijriMonthLengthIn(
  year: number,
  month: number,
  options?: HijriOptions,
): number;

export interface HijriEvent extends HijriParts {
  id: string;
  nameAr: string;
  nameEn: string;
  /** ISO date, e.g. "2027-02-08". */
  gregorian: string;
}
export declare function hijriEvents(year: number, options?: HijriOptions): HijriEvent[];
export declare function hijriEventsOn(
  date: Date | string,
  options?: HijriOptions,
): HijriEvent[];
export declare function nextHijriEvent(
  date?: Date | string,
  options?: HijriOptions,
): HijriEvent & { daysUntil: number };

declare const shahr: {
  HIJRI_MONTHS_AR: typeof HIJRI_MONTHS_AR;
  HIJRI_MONTHS_EN: typeof HIJRI_MONTHS_EN;
  gregorianToHijri: typeof gregorianToHijri;
  todayHijri: typeof todayHijri;
  hijriToGregorian: typeof hijriToGregorian;
  formatHijri: typeof formatHijri;
  toHijriISO: typeof toHijriISO;
  parseHijri: typeof parseHijri;
  hijriMonthName: typeof hijriMonthName;
  hijriMonthLength: typeof hijriMonthLength;
  hijriYearLength: typeof hijriYearLength;
  isHijriLeapYear: typeof isHijriLeapYear;
  isRamadan: typeof isRamadan;
  daysUntilRamadan: typeof daysUntilRamadan;
  addHijriMonths: typeof addHijriMonths;
  addHijriDays: typeof addHijriDays;
  isValidHijriDate: typeof isValidHijriDate;
  hijriDayOfYear: typeof hijriDayOfYear;
  daysBetweenHijri: typeof daysBetweenHijri;
  ramadanCountdown: typeof ramadanCountdown;
  compareHijri: typeof compareHijri;
  diffHijri: typeof diffHijri;
  formatHijriParts: typeof formatHijriParts;
  hijriMonthCalendar: typeof hijriMonthCalendar;
  hijriMonthLengthIn: typeof hijriMonthLengthIn;
  hijriEvents: typeof hijriEvents;
  hijriEventsOn: typeof hijriEventsOn;
  nextHijriEvent: typeof nextHijriEvent;
};
export default shahr;
