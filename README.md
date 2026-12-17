# hijri-date-kit 🌙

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
npm install hijri-date-kit
```

## Usage

```js
import {
  gregorianToHijri,
  hijriToGregorian,
  formatHijri,
  isRamadan,
  daysUntilRamadan,
} from "hijri-date-kit";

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
| `hijriToGregorian(year, month, day)` | Hijri → Gregorian `Date` (UTC), validated |
| `formatHijri(date, locale?, options?)` | Localized Hijri string, Arabic by default |
| `toHijriISO(date)` | `"1448-07-06"` |
| `parseHijri("1448-07-06")` | Parse Hijri date string (Arabic digits OK), `null` if invalid |
| `hijriMonthName(month, locale?)` | محرم … ذو الحجة / Muharram … Dhu al-Hijjah |
| `hijriMonthLength(year, month)` | 29 or 30 |
| `hijriYearLength(year)` | 354 or 355 |
| `isHijriLeapYear(year)` | Leap year in the 30-year cycle |
| `isRamadan(date)` | Whether the date is in Ramadan |
| `daysUntilRamadan(date?)` | Days until next 1 Ramadan (approximate) |
| `addHijriMonths(input, months)` | Add Hijri months to a `Date` or `{year, month, day}` |
| `HIJRI_MONTHS_AR` / `HIJRI_MONTHS_EN` | Month name arrays |

TypeScript types are included.

## CLI

```bash
npx hijri-date-kit today
npx hijri-date-kit convert 2026-12-16
npx hijri-date-kit to-gregorian 1448-07-06
npx hijri-date-kit ramadan
```

## Demo

Open [`examples/demo.html`](examples/demo.html) via any static server
(e.g. `npx serve .`) to try conversions in the browser.

## Development

```bash
npm test   # node --test, no dependencies to install
```

## License

[MIT](LICENSE)

## What's new in 1.1.0

`gregorianToHijri(date, { calendar: "umalqura" })` uses the Umm al-Qura
calendar (the official Saudi calendar, via `Intl`); the default stays
the arithmetic civil calendar, and date arithmetic
(`addHijriMonths`/`addHijriDays`) is civil — the two can differ by a
day around month boundaries. Also new: `addHijriDays`,
`isValidHijriDate`, `hijriDayOfYear`, `daysBetweenHijri`.
