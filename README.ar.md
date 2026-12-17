# 🌙 shahr

> **shahr** (شهر — الشهر والقمر الذي يحدّده، والتقويم الهجري
> قمري) هو الاسم الجديد لمكتبة **hijri-date-kit** — نفس المكتبة
> باسم أوضح: ثبّت `shahr` بدل `hijri-date-kit` واستورد من
> `"shahr"`. أمر `hijri-date-kit` القديم ما زال يعمل كاسم بديل
> في سطر الأوامر.

مكتبة جافاسكربت/تايب سكربت خفيفة بدون أي اعتماديات للتعامل مع
التقويم الهجري: تحويل بين الميلادي والهجري، تنسيق عربي، مساعدات
لرمضان، أطوال الشهور والسنوات الكبيسة، وأداة سطر أوامر.

> **ملاحظة:** التحويل يعتمد التقويم الهجري الحسابي (المدني) ذا
> الدورة الثابتة، وقد يختلف بيوم عن تقويم أم القرى المعتمد على
> الرؤية للمناسبات الدينية. للتواريخ الدينية الرسمية اعتمد الجهات
> المختصة.

## التثبيت

```bash
npm install shahr
```

## مثال

```js
import { gregorianToHijri, formatHijri, daysUntilRamadan } from "shahr";

gregorianToHijri(new Date("2026-12-16"));
// { year: 1448, month: 7, day: 6, monthName: "رجب", ... }

formatHijri(new Date("2026-12-16")); // "٦ رجب ١٤٤٨ هـ"
daysUntilRamadan(); // كم يوم باقي على رمضان

import { ramadanCountdown, diffHijri, formatHijriParts } from "shahr";
ramadanCountdown(); // { inRamadan, daysUntil, startDate, endDate, ... }
formatHijriParts({ year: 1448, month: 7, day: 6 }); // "٦ رجب ١٤٤٨ هـ"
```

## سطر الأوامر

```bash
npx shahr today
npx shahr convert 2026-12-16
npx shahr to-gregorian 1448-07-06
npx shahr ramadan
npx shahr diff 1448-07-06 1449-09-01
```

التوثيق الكامل بالإنجليزية في [README.md](README.md). الرخصة MIT.
