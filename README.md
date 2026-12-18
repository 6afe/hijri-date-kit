# 🌙 shahr

> **shahr** (شهر — "month", and the moon that marks it; the Hijri
> calendar is a lunar calendar) is the new name of
> **hijri-date-kit**. Same library, sharper name: install `@6afe/shahr`
> instead of `hijri-date-kit`, and import from `"@6afe/shahr"`. The old
> `hijri-date-kit` CLI command still works as an alias.

Dependency-free Hijri (Islamic) calendar utilities for JavaScript and
TypeScript: Gregorian ↔ Hijri conversion, Arabic formatting, Ramadan
helpers, month lengths, leap years, and a CLI. Zero dependencies,
ESM, Node ≥ 18, works in browsers too.

> **Calendar note:** conversions use the arithmetic (civil / tabular)
> Islamic calendar — the calendar Intl exposes as `islamic-civil`. It
> follows a fixed 30-year leap cycle, so it can differ by a day from
> sighting-based calendars (such as Umm al-Qura as announced for
> religious observance). For official religious dates, confirm with
> the relevant authority.

## Install

```bash
npm install @6afe/shahr
```

## Usage

```js
import {
  gregorianToHijri,
  hijriToGregorian,
  formatHijri,
  isRamadan,
  daysUntilRamadan,
} from "@6afe/shahr";

gregorianToHijri(new Date("2026-12-16"));
// { year: 1448, month: 7, day: 6, monthName: "رجب",
//   monthNameEn: "Rajab", weekday: "Wednesday" }

hijriToGregorian(1448, 7, 6); // 2026-12-16 (UTC)

formatHijri(new Date("2026-12-16")); // "٦ رجب ١٤٤٨ هـ"

isRamadan(new Date());        // true during Ramadan
daysUntilRamadan(new Date()); // days until 1 Ramadan (0 during Ramadan)
```

## API

| Function | Description |
| --- | --- |
| `gregorianToHijri(date)` | Gregorian → `{ year, month, day, monthName, monthNameEn, weekday }` |
| `todayHijri()` | Today's Hijri date |
| `hijriToGregorian(year, month, day, options?)` | Hijri → Gregorian `Date` (UTC), validated; `{ calendar: "umalqura" }` for Umm al-Qura |
| `formatHijri(date, locale?, options?)` | Localized Hijri string, Arabic by default |
| `toHijriISO(date)` | `"1448-07-06"` |
| `parseHijri(text)` | Parse `"1448-07-06"` or `"6 رجب 1448"` / `"6 Rajab 1448 AH"` (Arabic digits OK), `null` if invalid |
| `hijriMonthName(month, locale?)` | محرم … ذو الحجة / Muharram … Dhu al-Hijjah |
| `hijriMonthLength(year, month)` | 29 or 30 |
| `hijriYearLength(year)` | 354 or 355 |
| `isHijriLeapYear(year)` | Leap year in the 30-year cycle |
| `isRamadan(date)` | Whether the date is in Ramadan |
| `daysUntilRamadan(date?)` | Days until next 1 Ramadan (approximate) |
| `addHijriMonths(input, months)` | Add Hijri months to a `Date` or `{year, month, day}` |
| `ramadanCountdown(date?)` | Detailed countdown: `{ inRamadan, daysUntil, hijriYear, startDate, endDate, monthLength, dayOfRamadan, daysRemaining }` |
| `compareHijri(a, b)` | `-1` / `0` / `1` ordering of two Hijri dates |
| `diffHijri(a, b)` | `{ days, years, months, remainderDays, totalMonths }` calendar difference |
| `formatHijriParts(parts, options?)` | Format `{year, month, day}` directly: `"٦ رجب ١٤٤٨ هـ"` / `"6 Rajab 1448 AH"` |
| `hijriMonthCalendar(year, month, options?)` | Every day of a Hijri month with Gregorian ISO date + weekday, for calendar UIs (civil or `umalqura`) |
| `hijriMonthLengthIn(year, month, options?)` | Month length (29/30) in the civil or Umm al-Qura calendar |
| `hijriEvents(year, options?)` | Islamic New Year, Ashura, Mawlid, Isra and Mi'raj, Ramadan start, Laylat al-Qadr, both Eids, Arafah — with Gregorian dates |
| `hijriEventsOn(date)` / `nextHijriEvent(date?)` | Occasions on a date / the next occasion and `daysUntil` |
| `HIJRI_MONTHS_AR` / `HIJRI_MONTHS_EN` | Month name arrays |

TypeScript types are included.

## CLI

```bash
npx @6afe/shahr today
npx @6afe/shahr convert 2026-12-16
npx @6afe/shahr to-gregorian 1448-07-06
npx @6afe/shahr ramadan
npx @6afe/shahr diff 1448-07-06 1449-09-01
```

The former `hijri-date-kit` command name is kept as an alias.

## Demo

Open [`examples/demo.html`](examples/demo.html) via any static server
(e.g. `npx serve .`) to try conversions in the browser.

## Development

```bash
npm test   # node --test, no dependencies to install
```

## License

[MIT](LICENSE)

## What's new in 1.3.0

`hijriEvents()` / `hijriEventsOn()` / `nextHijriEvent()` for Eid, Ramadan,
Arafah and other occasions; Umm al-Qura support for `hijriToGregorian`,
`hijriMonthCalendar` and `hijriMonthLengthIn`; `parseHijri` reads
written dates in Arabic or English; CLI `events` command.

> Dates come from the arithmetic calendar unless you pass
> `{ calendar: "umalqura" }`, and either can differ by a day from the
> officially announced date. Always confirm Eid and Ramadan with the
> relevant authority.

## What's new in 1.2.0

**Renamed:** `hijri-date-kit` is now **shahr** (شهر, "month /
moon"). Update your install/import to `@6afe/shahr`; the `shahr` CLI is
new, with `hijri-date-kit` kept as a command alias.

New: `ramadanCountdown()` (start/end dates, day of Ramadan, days
remaining), `diffHijri()` / `compareHijri()` calendar arithmetic,
`formatHijriParts()` for formatting stored Hijri parts, and
`hijriMonthCalendar()` for building calendar UIs. CLI: detailed
`ramadan` output and a new `diff` command.
