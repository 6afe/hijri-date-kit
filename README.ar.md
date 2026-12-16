# hijri-date-kit 🌙

مكتبة جافاسكربت/تايب سكربت خفيفة بدون أي اعتماديات للتعامل مع
التقويم الهجري: تحويل بين الميلادي والهجري، تنسيق عربي، مساعدات
لرمضان، أطوال الشهور والسنوات الكبيسة، وأداة سطر أوامر.

> **ملاحظة:** التحويل يعتمد التقويم الهجري الحسابي (المدني) ذا
> الدورة الثابتة، وقد يختلف بيوم عن تقويم أم القرى المعتمد على
> الرؤية للمناسبات الدينية. للتواريخ الدينية الرسمية اعتمد الجهات
> المختصة.

## التثبيت

```bash
npm install hijri-date-kit
```

## مثال

```js
import { gregorianToHijri, formatHijri, daysUntilRamadan } from "hijri-date-kit";

gregorianToHijri(new Date("2026-12-16"));
// { year: 1448, month: 7, day: 6, monthName: "رجب", ... }

formatHijri(new Date("2026-12-16")); // "٦ رجب ١٤٤٨ هـ"
daysUntilRamadan(); // كم يوم باقي على رمضان
```

## سطر الأوامر

```bash
npx hijri-date-kit today
npx hijri-date-kit convert 2026-12-16
npx hijri-date-kit to-gregorian 1448-07-06
npx hijri-date-kit ramadan
```

التوثيق الكامل بالإنجليزية في [README.md](README.md). الرخصة MIT.
