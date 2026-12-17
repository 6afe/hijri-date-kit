#!/usr/bin/env node
/**
 * shahr CLI
 *
 *   shahr today
 *   shahr convert 2026-12-16
 *   shahr to-gregorian 1448-07-06
 *   shahr ramadan
 */
import {
  gregorianToHijri,
  hijriToGregorian,
  formatHijri,
  parseHijri,
  ramadanCountdown,
  diffHijri,
  toHijriISO,
} from "../src/index.js";

const [command, arg] = process.argv.slice(2);
if (command === "--version" || command === "-v") {
  console.log("1.2.0");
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
    if (!arg) fail("Usage: shahr convert <YYYY-MM-DD>");
    const date = new Date(`${arg}T00:00:00Z`);
    if (Number.isNaN(date.getTime())) fail(`Invalid date: ${arg}`);
    describe(date);
    break;
  }

  case "to-gregorian": {
    if (!arg) fail("Usage: shahr to-gregorian <1448-07-06>");
    const parts = parseHijri(arg);
    if (!parts) fail(`Invalid Hijri date: ${arg}`);
    const date = hijriToGregorian(parts.year, parts.month, parts.day);
    describe(date);
    break;
  }

  case "ramadan": {
    const date = arg ? new Date(`${arg}T00:00:00Z`) : localToday();
    if (Number.isNaN(date.getTime())) fail(`Invalid date: ${arg}`);
    const c = ramadanCountdown(date);
    if (c.inRamadan) {
      console.log(
        `Ramadan Mubarak! 🌙 Day ${c.dayOfRamadan} of ${c.monthLength} ` +
          `(${c.hijriYear} AH, arithmetic calendar); ` +
          `${c.daysRemaining} day(s) remaining, ends around ` +
          `${c.endDate.toISOString().slice(0, 10)}.`,
      );
    } else {
      console.log(
        `${c.daysUntil} day(s) until Ramadan ${c.hijriYear} AH — starts around ` +
          `${c.startDate.toISOString().slice(0, 10)} (${formatHijri(c.startDate)}), ` +
          `ends around ${c.endDate.toISOString().slice(0, 10)}, arithmetic calendar.`,
      );
    }
    break;
  }

  case "diff": {
    const a = parseHijri(arg ?? "");
    const b = parseHijri(process.argv[4] ?? "");
    if (!a || !b) fail("Usage: shahr diff <1448-07-06> <1449-09-01>");
    const d = diffHijri(a, b);
    console.log(
      `${d.days} day(s) = ${d.years} year(s), ${d.months} month(s), ` +
        `${d.remainderDays} day(s)`,
    );
    break;
  }

  default:
    console.log(`shahr — Hijri calendar utilities

Usage:
  shahr today                    Today's Hijri date
  shahr convert <YYYY-MM-DD>     Gregorian -> Hijri
  shahr to-gregorian <1448-07-06>  Hijri -> Gregorian
  shahr ramadan [YYYY-MM-DD]     Ramadan countdown (detailed)
  shahr diff <hijri> <hijri>     Difference between two Hijri dates

Formerly hijri-date-kit; the old command name still works as an alias.`);
    if (command && command !== "--help" && command !== "-h" && command !== "help") process.exit(1);
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
