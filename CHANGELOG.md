# Changelog

## 1.3.0

- New: `hijriEvents(year, options?)`, `hijriEventsOn(date)` and
  `nextHijriEvent(date?)` — Islamic New Year, Ashura, Mawlid,
  Isra and Mi'raj, mid-Sha'ban, start of Ramadan, Laylat al-Qadr
  (traditional 27th), Eid al-Fitr, Arafah and Eid al-Adha with Gregorian
  dates. Dates are arithmetic (civil) by default; actual observance can
  differ by a day, so confirm with the official announcement.
- `hijriToGregorian`, `hijriMonthCalendar` and the new
  `hijriMonthLengthIn` accept `{ calendar: "umalqura" }` (via Intl), so
  Umm al-Qura dates convert both ways. Default behaviour is unchanged.
- `parseHijri` also reads written dates: `"6 رجب 1448"`,
  `"٦ رجب ١٤٤٨ هـ"`, `"6 Rajab 1448 AH"`. Numeric input behaves as before.
- CLI: new `events [hijri-year]` command; `--version` now reads
  `package.json` (it printed 1.2.0 on 1.2.1).
- Tests: CLI tests build the script path with `fileURLToPath`, so the suite
  passes on Windows (5 tests failed there before). 59 -> 69 tests.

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
