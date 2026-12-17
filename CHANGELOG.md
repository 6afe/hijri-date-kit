# Changelog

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
