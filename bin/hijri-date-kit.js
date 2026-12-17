#!/usr/bin/env node
/**
 * hijri-date-kit CLI
 *
 *   hijri-date-kit today
 *   hijri-date-kit convert 2026-12-16
 *   hijri-date-kit to-gregorian 1448-07-06
 *   hijri-date-kit ramadan
 */
import {
  gregorianToHijri,
  hijriToGregorian,
  formatHijri,
  parseHijri,
  isRamadan,
  daysUntilRamadan,
  toHijriISO,
} from "../src/index.js";

const [command, arg] = process.argv.slice(2);
if (command === "--version" || command === "-v") {
  console.log("1.1.0");
  process.exit(0);
}

function describe(date) {
  const h = gregorianToHijri(date);
  console.log(`${formatHijri(date)}  (${toHijriISO(date)} AH, ${h.weekday})`);
  console.log(
    `${h.day} ${h.monthNameEn} ${h.year} AH = ${date.toISOString().slice(0, 10)}`,
  );
}

const localToday = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
};

switch (command) {
  case "today":
    describe(localToday());
    break;

  case "convert": {
    if (!arg) fail("Usage: hijri-date-kit convert <YYYY-MM-DD>");
    const date = new Date(`${arg}T00:00:00Z`);
    if (Number.isNaN(date.getTime())) fail(`Invalid date: ${arg}`);
    describe(date);
    break;
  }

  case "to-gregorian": {
    if (!arg) fail("Usage: hijri-date-kit to-gregorian <1448-07-06>");
    const parts = parseHijri(arg);
    if (!parts) fail(`Invalid Hijri date: ${arg}`);
    const date = hijriToGregorian(parts.year, parts.month, parts.day);
    describe(date);
    break;
  }

  case "ramadan": {
    const date = arg ? new Date(`${arg}T00:00:00Z`) : localToday();
    if (Number.isNaN(date.getTime())) fail(`Invalid date: ${arg}`);
    if (isRamadan(date)) {
      console.log("Ramadan Mubarak! 🌙 It is Ramadan now (arithmetic calendar).");
    } else {
      const days = daysUntilRamadan(date);
      const start = new Date(date.getTime() + days * 86_400_000);
      console.log(
        `${days} day(s) until Ramadan — starts around ` +
          `${start.toISOString().slice(0, 10)} (${formatHijri(start)}), ` +
          `arithmetic calendar.`,
      );
    }
    break;
  }

  default:
    console.log(`hijri-date-kit — Hijri calendar utilities

Usage:
  hijri-date-kit today                    Today's Hijri date
  hijri-date-kit convert <YYYY-MM-DD>     Gregorian -> Hijri
  hijri-date-kit to-gregorian <1448-07-06>  Hijri -> Gregorian
  hijri-date-kit ramadan [YYYY-MM-DD]     Days until Ramadan`);
    if (command && command !== "--help" && command !== "-h" && command !== "help") process.exit(1);
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
