# وصلة · WASLA

منصة عربية جميع الاستخدامات (All-in-one) لإدارة روابط Bio واختصار الروابط ورموز QR وأدوات التسويق الرقمي.

قراءة المرجع التقني الكامل: [`Wasla_project_reference.md`](./Wasla_project_reference.md)

---

## 🚀 التشغيل السريع

```bash
npm install     # تثبيت الحزم
npm run dev     # خادم التطوير على http://localhost:3000
```

أو بعد البناء:

```bash
npm run build   # ينشئ نسخة إنتاج
npm start       # يشغّل نسخة الإنتاج على http://localhost:3000
```

> المتطلبات: Node.js 20+ (الاختبار تم على Node 22).

---

## ✨ الصفحات

| المسار | الوصف |
|---|---|
| `/` | الصفحة الرئيسية (Hero + مزايا + AI demo + تسعير + إحالة + FAQ) |
| `/register` | إنشاء حساب — 4 خطوات (الهدف، الحساب، AI Bio، اللمسات الأخيرة) |
| `/login` | تسجيل الدخول |
| `/dashboard` | لوحة التحكم بروابط حقيقية |
| `/bio-editor` | محرر Bio بسحب وإفلات + حفظ فعلي |
| `/links` | إدارة الروابط المختصرة (إنشاء/إيقاف/حذف/تصدير CSV) |
| `/qr-studio` | استوديو QR بتوليد حقيقي (qrcode.react) |
| `/analytics` | تحليلات مبنية على نقرات حقيقية من قاعدة البيانات |
| `/settings` | 10 أقسام إعدادات مربوطة بالـ API (ملف، كلمة مرور، إشعارات، مفاتيح، جلسات، مجال) |
| `/files` | إدارة الملفات (روابط ملفات قابلة للمشاركة) |
| `/vcard` | مولّد vCard مع تحميل `.vcf` |
| `/referral` | لوحة برنامج الإحالة برابط خاص |
| `/pricing` | التسعير مع محرك أسعار العملات (ER عبر Proxy + YER) |
| `/tools` | 115+ أداة، 27 منها تعمل فعلياً في المتصفح |
| `/[username]` | صفحة Bio العامة لأي مستخدم |
| `/404` | صفحة خطأ مخصصة |

---

## 🧱 البنية التقنية

- **إطار العمل:** Next.js 15 (App Router, TypeScript, Tailwind CSS)
- **المصادقة:** JWT (jose) + كلمات مرور مشفّرة (bcryptjs)
- **طبقة البيانات:** `src/lib/prisma.ts` — واجهة تشبه Prisma تعمل محلياً على ملف JSON في `.data/db.json`.
  - السبب: بيئة التطوير/الساندبوكس هنا تحجب تنزيل محرك Prisma من `binaries.prisma.sh`.
  - في الإنتاج: استبدل هذا الملف بـ `PrismaClient` الحقيقي (مخطط قاعدة البيانات الكامل محفوظ في [`prisma/schema.prisma`](./prisma/schema.prisma)) دون تعديل بقية الكود.
- **التصميم:** نظام Design Tokens موحّد في `src/app/globals.css` مع خطوط `Tajawal` + `DM Mono` فقط.
- **PWA:** `manifest.webmanifest` + `public/sw.js` مُسجَّل في بيئة الإنتاج.
- **SEO/الأمان:** `next.config.mjs` يضيف HTTP Security Headers حقيقية (CSP, HSTS، إلخ).

### الواجهات البرمجية الأساسية

- `POST /api/auth/register` · `POST /api/auth/login` · `POST /api/auth/logout`
- `PATCH /api/auth/password` · `GET/POST /api/settings` · `PATCH /api/account`
- `GET/POST /api/links` · `PATCH/DELETE /api/links/[code]` · `GET /r/[code]` (إعادة توجيه + تتبع)
- `GET/POST /api/bio-pages`
- `GET/POST /api/qr` · `DELETE /api/qr/[id]`
- `GET/POST /api/api-keys` · `PATCH/DELETE /api/api-keys/[id]`
- `GET /api/sessions` · `DELETE /api/sessions/[id]`
- `GET/POST /api/files` · `GET /api/referral`
- `POST /api/ai/generate-bio` · `GET /api/exchange-rates` (proxy من الخادم) · `GET /api/analytics/summary`

---

## 🌍 العملات

صفحة التسعير تتصل بـ `open.er-api.com` للحصول على سعر USD/YER الفعلي، مع حجز احتياطي ثابت عند تعذّر الاتصال.

---

## 🔒 متغيرات البيئة

انسخ من `.env.example`:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/wasla?schema=public"   # للإنتاج مع Postgres
AUTH_SECRET="..."                                                                    # سلسلة سرية عشوائية
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

---

## 🗺️ حالة المشروع

المرحلة الحالية: **Frontend + Backend أساسي (MVP)** — تسجيل حقيقي، حفظ Bio، إنشاء/توجيه روابط، QR، تحليلات.
الميزات المؤجّلة عمداً حسب الوثيقة: الدفع المباشر، ClickHouse، Template Marketplace، فريق/مؤسسة متقدّم.
