import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  ramadanCountdown, compareHijri, diffHijri, formatHijriParts,
  hijriMonthCalendar, addHijriMonths, addHijriDays, daysUntilRamadan,
  hijriMonthLength, gregorianToHijri, hijriToGregorian,
} from "../src/index.js";

test("ramadanCountdown before Ramadan", () => {
  const c = ramadanCountdown(new Date("2026-12-16T00:00:00Z"));
  assert.equal(c.inRamadan, false);
  assert.equal(c.daysUntil, daysUntilRamadan(new Date("2026-12-16T00:00:00Z")));
  assert.equal(c.hijriYear, 1448);
  assert.equal(c.startDate.toISOString().slice(0, 10), "2027-02-08");
  assert.equal(c.monthLength, 30); // Ramadan is an odd month
  assert.equal(c.endDate.toISOString().slice(0, 10), "2027-03-09");
  assert.equal(c.dayOfRamadan, null);
  assert.equal(c.daysRemaining, null);
  assert.deepEqual(
    (({ year, month, day }) => ({ year, month, day }))(gregorianToHijri(c.startDate)),
    { year: 1448, month: 9, day: 1 },
  );
});

test("ramadanCountdown during Ramadan", () => {
  const start = hijriToGregorian(1448, 9, 1);
  const day10 = new Date(start.getTime() + 9 * 86_400_000);
  const c = ramadanCountdown(day10);
  assert.equal(c.inRamadan, true);
  assert.equal(c.daysUntil, 0);
  assert.equal(c.dayOfRamadan, 10);
  assert.equal(c.daysRemaining, c.monthLength - 10);
  const last = ramadanCountdown(c.endDate);
  assert.equal(last.dayOfRamadan, c.monthLength);
  assert.equal(last.daysRemaining, 0);
});

test("ramadanCountdown after Ramadan points at next year", () => {
  const after = hijriToGregorian(1448, 10, 1); // 1 Shawwal
  const c = ramadanCountdown(after);
  assert.equal(c.inRamadan, false);
  assert.equal(c.hijriYear, 1449);
  assert.ok(c.daysUntil > 300);
});

test("compareHijri orders dates", () => {
  const a = { year: 1448, month: 7, day: 6 };
  assert.equal(compareHijri(a, { year: 1448, month: 7, day: 7 }), -1);
  assert.equal(compareHijri(a, a), 0);
  assert.equal(compareHijri({ year: 1449, month: 1, day: 1 }, a), 1);
  assert.throws(() => compareHijri(a, null), TypeError);
  assert.throws(() => compareHijri(a, { year: 1448, month: 2, day: 30 }), RangeError);
});

test("diffHijri breaks down years/months/days and round-trips", () => {
  const a = { year: 1448, month: 7, day: 6 };
  const b = { year: 1449, month: 9, day: 1 };
  const d = diffHijri(a, b);
  assert.deepEqual(d, { days: 408, years: 1, months: 1, remainderDays: 24, totalMonths: 13 });
  assert.deepEqual(addHijriDays(addHijriMonths(a, d.totalMonths), d.remainderDays), b);
  assert.deepEqual(diffHijri(a, a),
    { days: 0, years: 0, months: 0, remainderDays: 0, totalMonths: 0 });
  const back = diffHijri(b, a);
  assert.equal(back.days, -408);
  assert.ok(back.totalMonths < 0 && back.remainderDays <= 0);
  assert.deepEqual(
    addHijriDays(addHijriMonths(b, back.totalMonths), back.remainderDays), a);
});

test("diffHijri handles month-end clamping", () => {
  // 30 Muharram + 1 month clamps to 29 Safar
  const d = diffHijri({ year: 1448, month: 1, day: 30 }, { year: 1448, month: 2, day: 29 });
  assert.equal(d.totalMonths, 1);
  assert.equal(d.remainderDays, 0);
});

test("formatHijriParts in Arabic and English", () => {
  const parts = { year: 1448, month: 7, day: 6 };
  assert.equal(formatHijriParts(parts), "٦ رجب ١٤٤٨ هـ");
  assert.equal(formatHijriParts(parts, { locale: "en" }), "6 Rajab 1448 AH");
  assert.equal(formatHijriParts(parts, { digits: "western" }), "6 رجب 1448 هـ");
  assert.equal(formatHijriParts(parts, { locale: "en", suffix: false }), "6 Rajab 1448");
  assert.equal(formatHijriParts({ year: 1448, month: 9, day: 1 }), "١ رمضان ١٤٤٨ هـ");
  assert.throws(() => formatHijriParts({ year: 1448, month: 13, day: 1 }), RangeError);
  assert.throws(() => formatHijriParts(parts, { digits: "roman" }), TypeError);
});

test("hijriMonthCalendar lists every day of the month", () => {
  const rajab = hijriMonthCalendar(1448, 7);
  assert.equal(rajab.length, hijriMonthLength(1448, 7));
  assert.deepEqual(rajab[5],
    { year: 1448, month: 7, day: 6, gregorian: "2026-12-16", weekday: "Wednesday" });
  assert.equal(hijriMonthCalendar(1448, 2).length, 29); // Safar
  assert.throws(() => hijriMonthCalendar(1448, 13), RangeError);
});

test("CLI diff and detailed ramadan", () => {
  const bin = fileURLToPath(new URL("../bin/hijri-date-kit.js", import.meta.url));
  const diff = execFileSync(process.execPath,
    [bin, "diff", "1448-07-06", "1449-09-01"], { encoding: "utf8" });
  assert.match(diff, /408 day\(s\) = 1 year\(s\), 1 month\(s\), 24 day\(s\)/);
  const ramadan = execFileSync(process.execPath,
    [bin, "ramadan", "2026-12-16"], { encoding: "utf8" });
  assert.match(ramadan, /54 day\(s\) until Ramadan 1448 AH/);
  assert.match(ramadan, /2027-02-08/);
});
