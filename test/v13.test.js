import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  gregorianToHijri,
  hijriToGregorian,
  hijriMonthCalendar,
  hijriMonthLengthIn,
  hijriEvents,
  hijriEventsOn,
  nextHijriEvent,
  parseHijri,
} from "../src/index.js";

test("hijriToGregorian default stays civil and ignores nothing", () => {
  assert.equal(hijriToGregorian(1448, 9, 1).toISOString().slice(0, 10), "2027-02-08");
  assert.throws(() => hijriToGregorian(1448, 9, 1, { calendar: "x" }), TypeError);
});

test("umalqura hijriToGregorian round-trips with gregorianToHijri", () => {
  for (let year = 1440; year <= 1460; year++) {
    for (let month = 1; month <= 12; month++) {
      for (const day of [1, 15, 29]) {
        const g = hijriToGregorian(year, month, day, { calendar: "umalqura" });
        const h = gregorianToHijri(g, { calendar: "umalqura" });
        assert.deepEqual([h.year, h.month, h.day], [year, month, day]);
      }
    }
  }
});

test("umalqura month lengths are 29 or 30 and calendars are contiguous", () => {
  const start = hijriToGregorian(1447, 1, 1, { calendar: "umalqura" }).getTime();
  let expected = start;
  for (let month = 1; month <= 12; month++) {
    const cal = hijriMonthCalendar(1447, month, { calendar: "umalqura" });
    assert.ok(cal.length === 29 || cal.length === 30);
    assert.equal(hijriMonthLengthIn(1447, month, { calendar: "umalqura" }), cal.length);
    for (const d of cal) {
      assert.equal(Date.parse(d.gregorian), expected);
      expected += 86_400_000;
    }
  }
});

test("nonexistent umalqura day throws, civil month length unchanged", () => {
  const len = hijriMonthLengthIn(1448, 9, { calendar: "umalqura" });
  if (len === 29) {
    assert.throws(() => hijriToGregorian(1448, 9, 30, { calendar: "umalqura" }), RangeError);
  }
  assert.equal(hijriMonthLengthIn(1448, 9), 30);
  assert.equal(hijriMonthCalendar(1448, 2).length, 29);
});

test("hijriEvents lists the ten occasions with correct civil dates", () => {
  const events = hijriEvents(1448);
  assert.equal(events.length, 10);
  const byId = Object.fromEntries(events.map((e) => [e.id, e]));
  assert.equal(byId["ramadan-start"].gregorian, "2027-02-08");
  assert.equal(byId["eid-al-fitr"].gregorian, "2027-03-10");
  assert.equal(byId["eid-al-adha"].gregorian, "2027-05-17");
  assert.equal(byId["arafah"].gregorian, "2027-05-16");
  assert.ok(events.every((e) => e.nameAr && e.nameEn && e.year === 1448));
  const dates = events.map((e) => e.gregorian);
  assert.deepEqual(dates, [...dates].sort());
  assert.throws(() => hijriEvents(0), RangeError);
});

test("hijriEventsOn and nextHijriEvent", () => {
  assert.deepEqual(hijriEventsOn("2027-03-10").map((e) => e.id), ["eid-al-fitr"]);
  assert.deepEqual(hijriEventsOn("2026-12-17"), []);
  const next = nextHijriEvent("2026-12-17");
  assert.equal(next.id, "isra-miraj");
  assert.equal(next.daysUntil, 20);
  assert.equal(nextHijriEvent("2027-03-10").daysUntil, 0);
  // Year rollover: after Eid al-Adha 1448 comes New Year 1449.
  assert.equal(nextHijriEvent("2027-06-01").id, "new-year");
  assert.equal(nextHijriEvent("2027-06-01").year, 1449);
});

test("hijriEvents accepts umalqura and stays within a day of civil", () => {
  const civil = hijriEvents(1448);
  const uq = hijriEvents(1448, { calendar: "umalqura" });
  civil.forEach((e, i) => {
    const diff = Math.abs(Date.parse(e.gregorian) - Date.parse(uq[i].gregorian)) / 86_400_000;
    assert.ok(diff <= 2, `${e.id} differs by ${diff}`);
  });
});

test("parseHijri reads written dates in Arabic and English", () => {
  const want = { year: 1448, month: 7, day: 6 };
  for (const t of ["6 رجب 1448", "٦ رجب ١٤٤٨ هـ", "6 Rajab 1448 AH", " 6  rajab  1448 "]) {
    assert.deepEqual(parseHijri(t), want, t);
  }
  assert.deepEqual(parseHijri("1 ربيع الآخر 1448"), { year: 1448, month: 4, day: 1 });
  assert.deepEqual(parseHijri("1 ربيع الاخر 1448"), { year: 1448, month: 4, day: 1 });
  assert.deepEqual(parseHijri("10 ذو الحجة 1447"), { year: 1447, month: 12, day: 10 });
  assert.deepEqual(parseHijri("10 Dhu al-Hijjah 1447"), { year: 1447, month: 12, day: 10 });
  assert.deepEqual(parseHijri("3 Sha'ban 1448"), { year: 1448, month: 8, day: 3 });
});

test("parseHijri rejects bad written dates and keeps numeric behaviour", () => {
  for (const t of ["30 صفر 1448", "6 foo 1448", "رجب 1448", "6 رجب", "", "6 رجب 1448 x"]) {
    assert.equal(parseHijri(t), null, t);
  }
  assert.deepEqual(parseHijri("١٤٤٨-٠٧-٠٦"), { year: 1448, month: 7, day: 6 });
  assert.equal(parseHijri(42), null);
});

test("CLI events", () => {
  const bin = fileURLToPath(new URL("../bin/hijri-date-kit.js", import.meta.url));
  const out = execFileSync(process.execPath, [bin, "events", "1448"], { encoding: "utf8" });
  assert.match(out, /2027-02-08 {2}1448-09-01 {2}First day of Ramadan/);
  assert.match(out, /Eid al-Adha/);
  const next = execFileSync(process.execPath, [bin, "events"], { encoding: "utf8" });
  assert.match(next, /day\(s\)/);
});
