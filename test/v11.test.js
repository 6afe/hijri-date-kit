import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import {
  gregorianToHijri, addHijriDays, isValidHijriDate,
  hijriDayOfYear, daysBetweenHijri, hijriYearLength,
} from "../src/index.js";

test("umalqura calendar option converts and validates", () => {
  const h = gregorianToHijri("2026-12-17", { calendar: "umalqura" });
  assert.ok(h.year >= 1447 && h.year <= 1449);
  assert.ok(h.month >= 1 && h.month <= 12 && h.day >= 1 && h.day <= 30);
  assert.throws(() => gregorianToHijri("2026-12-17", { calendar: "x" }), TypeError);
});

test("addHijriDays crosses month and year boundaries", () => {
  // Safar (month 2) has 29 days in the civil calendar
  assert.deepEqual(addHijriDays({ year: 1448, month: 2, day: 29 }, 1),
    { year: 1448, month: 3, day: 1 });
  assert.deepEqual(addHijriDays({ year: 1448, month: 1, day: 1 }, -1),
    { year: 1447, month: 12, day: hijriYearLength(1447) === 355 ? 30 : 29 });
  const d = addHijriDays("2026-12-17", 10);
  assert.ok(d instanceof Date);
  assert.throws(() => addHijriDays({ year: 1448, month: 1, day: 1 }, 1.5), TypeError);
});

test("isValidHijriDate / hijriDayOfYear / daysBetweenHijri", () => {
  assert.equal(isValidHijriDate(1448, 2, 29), true);
  assert.equal(isValidHijriDate(1448, 2, 30), false);
  assert.equal(isValidHijriDate(1448, 13, 1), false);
  assert.equal(hijriDayOfYear(1448, 1, 1), 1);
  assert.equal(hijriDayOfYear(1448, 2, 1), 31);
  assert.equal(daysBetweenHijri({ year: 1448, month: 9, day: 1 },
    { year: 1448, month: 10, day: 1 }), 30); // Ramadan has 30 days
  assert.equal(daysBetweenHijri({ year: 1448, month: 10, day: 1 },
    { year: 1448, month: 9, day: 1 }), -30);
});

test("CLI --version", () => {
  const out = execFileSync(process.execPath,
    [fileURLToPath(new URL("../bin/hijri-date-kit.js", import.meta.url)), "--version"],
    { encoding: "utf8" });
  assert.equal(out.trim(), JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version);
});
