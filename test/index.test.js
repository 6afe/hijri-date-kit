import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  gregorianToHijri,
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
} from "../src/index.js";

const utc = (y, m, d) => new Date(Date.UTC(y, m - 1, d));

// --- gregorianToHijri ---
test("converts a known date (arithmetic/civil calendar)", () => {
  const h = gregorianToHijri(utc(2026, 12, 16));
  assert.deepEqual(
    { year: h.year, month: h.month, day: h.day },
    { year: 1448, month: 7, day: 6 },
  );
  assert.equal(h.monthName, "رجب");
  assert.equal(h.monthNameEn, "Rajab");
});

test("1 Ramadan 1446 was 2025-03-01", () => {
  const h = gregorianToHijri(utc(2025, 3, 1));
  assert.deepEqual([h.year, h.month, h.day], [1446, 9, 1]);
});

test("includes the weekday", () => {
  assert.equal(gregorianToHijri(utc(2026, 12, 16)).weekday, "Wednesday");
});

test("accepts date strings", () => {
  assert.equal(gregorianToHijri("2026-12-16T00:00:00Z").day, 6);
});

test("rejects invalid dates", () => {
  assert.throws(() => gregorianToHijri("not a date"), TypeError);
});

// --- hijriToGregorian ---
test("converts Hijri to Gregorian", () => {
  assert.equal(
    hijriToGregorian(1448, 7, 6).toISOString().slice(0, 10),
    "2026-12-16",
  );
});

test("epoch: 1 Muharram 1 AH", () => {
  assert.equal(
    hijriToGregorian(1, 1, 1).toISOString().slice(0, 10),
    "0622-07-19",
  );
});

test("validates month range", () => {
  assert.throws(() => hijriToGregorian(1448, 13, 1), RangeError);
  assert.throws(() => hijriToGregorian(1448, 0, 1), RangeError);
});

test("validates day against month length", () => {
  assert.throws(() => hijriToGregorian(1448, 2, 30), RangeError); // Safar: 29
  assert.doesNotThrow(() => hijriToGregorian(1448, 1, 30)); // Muharram: 30
});

test("validates year", () => {
  assert.throws(() => hijriToGregorian(0, 1, 1), RangeError);
});

// --- round trips ---
for (const [y, m, d] of [
  [1448, 7, 6], [1446, 9, 1], [1447, 1, 1], [1400, 1, 1],
  [1500, 12, 29], [1445, 12, 30], [1, 1, 1], [999, 6, 15],
]) {
  test(`round trip Hijri ${y}-${m}-${d}`, () => {
    const h = gregorianToHijri(hijriToGregorian(y, m, d));
    assert.deepEqual([h.year, h.month, h.day], [y, m, d]);
  });
}

for (const [y, m, d] of [[2026, 12, 16], [2000, 1, 1], [2024, 2, 29], [2030, 6, 15]]) {
  test(`round trip Gregorian ${y}-${m}-${d}`, () => {
    const h = gregorianToHijri(utc(y, m, d));
    assert.equal(
      hijriToGregorian(h.year, h.month, h.day).toISOString().slice(0, 10),
      utc(y, m, d).toISOString().slice(0, 10),
    );
  });
}

// --- leap years / month lengths ---
test("leap years in the 30-year cycle", () => {
  assert.equal(isHijriLeapYear(1445), true); // 1445 % 30 = 5
  assert.equal(isHijriLeapYear(1446), false);
  assert.equal(isHijriLeapYear(2), true);
  assert.equal(isHijriLeapYear(3), false);
});

test("11 leap years per 30-year cycle", () => {
  let count = 0;
  for (let y = 1441; y <= 1470; y++) if (isHijriLeapYear(y)) count++;
  assert.equal(count, 11);
});

test("year lengths", () => {
  assert.equal(hijriYearLength(1445), 355);
  assert.equal(hijriYearLength(1446), 354);
});

test("month lengths alternate 30/29", () => {
  assert.equal(hijriMonthLength(1448, 1), 30);
  assert.equal(hijriMonthLength(1448, 2), 29);
  assert.equal(hijriMonthLength(1448, 9), 30); // Ramadan
});

test("Dhu al-Hijjah is 30 only in leap years", () => {
  assert.equal(hijriMonthLength(1445, 12), 30);
  assert.equal(hijriMonthLength(1446, 12), 29);
});

test("month lengths sum to the year length", () => {
  for (const year of [1445, 1446, 1500]) {
    let sum = 0;
    for (let m = 1; m <= 12; m++) sum += hijriMonthLength(year, m);
    assert.equal(sum, hijriYearLength(year));
  }
});

// --- names & formatting ---
test("month names in Arabic and English", () => {
  assert.equal(hijriMonthName(9), "رمضان");
  assert.equal(hijriMonthName(9, "en"), "Ramadan");
  assert.equal(hijriMonthName(1, "ar-SA"), "محرم");
  assert.throws(() => hijriMonthName(13), RangeError);
});

test("formatHijri defaults to Arabic", () => {
  assert.match(formatHijri(utc(2026, 12, 16)), /رجب/);
  assert.match(formatHijri(utc(2026, 12, 16)), /١٤٤٨/);
});

test("formatHijri in English", () => {
  assert.match(formatHijri(utc(2026, 12, 16), "en"), /Rajab/);
});

test("toHijriISO", () => {
  assert.equal(toHijriISO(utc(2026, 12, 16)), "1448-07-06");
});

// --- parseHijri ---
test("parseHijri parses ISO-style dates", () => {
  assert.deepEqual(parseHijri("1448-07-06"), { year: 1448, month: 7, day: 6 });
  assert.deepEqual(parseHijri("1448-7-6"), { year: 1448, month: 7, day: 6 });
});

test("parseHijri accepts Arabic-Indic digits", () => {
  assert.deepEqual(parseHijri("١٤٤٨-٠٧-٠٦"), { year: 1448, month: 7, day: 6 });
});

test("parseHijri returns null for invalid input", () => {
  assert.equal(parseHijri("1448-13-01"), null);
  assert.equal(parseHijri("1448-02-30"), null);
  assert.equal(parseHijri("hello"), null);
  assert.equal(parseHijri(""), null);
  assert.equal(parseHijri(null), null);
});

// --- Ramadan ---
test("isRamadan", () => {
  assert.equal(isRamadan(utc(2025, 3, 1)), true);
  assert.equal(isRamadan(utc(2026, 12, 16)), false);
});

test("daysUntilRamadan is 0 during Ramadan", () => {
  assert.equal(daysUntilRamadan(utc(2025, 3, 15)), 0);
});

test("daysUntilRamadan counts to the next 1 Ramadan", () => {
  const from = utc(2026, 12, 16); // 6 Rajab 1448
  const days = daysUntilRamadan(from);
  const start = new Date(from.getTime() + days * 86_400_000);
  const h = gregorianToHijri(start);
  assert.deepEqual([h.month, h.day], [9, 1]);
  assert.ok(days > 0 && days < 60);
});

test("daysUntilRamadan after Ramadan targets next year", () => {
  const days = daysUntilRamadan(utc(2025, 4, 15)); // Shawwal 1446
  assert.ok(days > 300 && days < 360);
});

// --- addHijriMonths ---
test("addHijriMonths on parts", () => {
  assert.deepEqual(
    addHijriMonths({ year: 1448, month: 7, day: 6 }, 2),
    { year: 1448, month: 9, day: 6 },
  );
  assert.deepEqual(
    addHijriMonths({ year: 1448, month: 11, day: 15 }, 3),
    { year: 1449, month: 2, day: 15 },
  );
});

test("addHijriMonths clamps the day", () => {
  assert.deepEqual(
    addHijriMonths({ year: 1448, month: 1, day: 30 }, 1),
    { year: 1448, month: 2, day: 29 },
  );
});

test("addHijriMonths supports negative months", () => {
  assert.deepEqual(
    addHijriMonths({ year: 1448, month: 1, day: 10 }, -1),
    { year: 1447, month: 12, day: 10 },
  );
});

test("addHijriMonths on a Date returns a Date", () => {
  const result = addHijriMonths(utc(2026, 12, 16), 2); // 6 Rajab -> 6 Ramadan
  const h = gregorianToHijri(result);
  assert.deepEqual([h.year, h.month, h.day], [1448, 9, 6]);
});

// --- CLI ---
const cli = fileURLToPath(new URL("../bin/hijri-date-kit.js", import.meta.url));
const run = (...args) => execFileSync("node", [cli, ...args], { encoding: "utf8" });

test("CLI convert", () => {
  assert.match(run("convert", "2026-12-16"), /1448-07-06/);
});

test("CLI to-gregorian", () => {
  assert.match(run("to-gregorian", "1448-07-06"), /2026-12-16/);
});

test("CLI today and ramadan run", () => {
  assert.match(run("today"), /AH/);
  assert.match(run("ramadan", "2026-12-16"), /until Ramadan/);
});
