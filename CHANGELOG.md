# Changelog

## 1.2.1

- Published as `@6afe/shahr` (npm blocked the unscoped name for similarity).


## 1.2.0

- **Renamed:** `hijri-date-kit` is now **shahr** (شهر, "month /
  moon" — the Hijri calendar is lunar). Install/import `shahr`;
  the `shahr` CLI is new and the old `hijri-date-kit` command
  remains as an alias. The GitHub repository keeps its original
  name.
- New: `ramadanCountdown` (detailed Ramadan start/end, day of
  Ramadan, days remaining), `compareHijri`, `diffHijri`
  (years/months/days breakdown), `formatHijriParts`, and
  `hijriMonthCalendar`.
- CLI: detailed `ramadan` output; new `diff` command.

## 1.1.0

- `gregorianToHijri` / `toHijriISO` / `isRamadan` accept
  `{ calendar: "umalqura" }` for the Umm al-Qura calendar (via Intl);
  arithmetic helpers remain on the civil calendar (documented).
- New: `addHijriDays`, `isValidHijriDate`, `hijriDayOfYear`,
  `daysBetweenHijri`.
- CLI: `--version` flag.

## 1.0.0

- Initial release.
- Gregorian <-> Hijri conversion (`gregorianToHijri`, `hijriToGregorian`)
  using the arithmetic (civil) Islamic calendar, with round-trip tests.
- `formatHijri`, `toHijriISO`, `parseHijri` (Arabic digits accepted).
- Month names, month/year lengths, `isHijriLeapYear`.
- Ramadan helpers: `isRamadan`, `daysUntilRamadan`.
- `addHijriMonths` for Dates and Hijri parts.
- `hijri-date-kit` CLI: today, convert, to-gregorian, ramadan.
- TypeScript types, browser demo, zero dependencies.
