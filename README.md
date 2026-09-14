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
| `/settings` | 10 أقسام إعدادات (ملف، 2FA، إشعارات، باقة وفوترة، مفاتيح، جلسات، مجال، تصدير/حذف) |
| `/files` | إدارة الملفات + رفع حقيقي إلى `.data/uploads` |
| `/vcard` | مولّد vCard مع تحميل `.vcf` |
| `/referral` | لوحة برنامج الإحالة برابط خاص |
| `/pricing` | التسعير مع محرك أسعار العملات (ER عبر Proxy + YER) |
| `/checkout` | إتمام الاشتراك (Stripe حقيقي أو وضع تجريبي) |
| `/tools` | 119 أداة تعمل جميعها في المتصفح |
| `/forgot-password` · `/reset-password` | استعادة كلمة المرور (Resend/SMTP أو وضع dev) |
| `/docs` | الأسئلة الشائعة — مركز المساعدة |
| `/terms` · `/privacy` | الشروط وسياسة الخصوصية |
| `/[username]` | صفحة Bio العامة لأي مستخدم |
| `/404` | صفحة خطأ مخصصة |

---

## 🧱 البنية التقنية

- **إطار العمل:** Next.js 15 (App Router, TypeScript, Tailwind CSS)
- **المصادقة:** JWT (jose) + كلمات مرور مشفّرة (bcryptjs) + مصادقة ثنائية TOTP
- **الأمان:** CSRF guard + Rate limit على كل مسارات الكتابة + CSP محكّم
- **الفوترة:** `/api/billing/checkout` (Stripe Sessions) + Webhook `/api/billing/webhook` — حقيقي عند توفر المفاتيح، ومحاكاة صريحة (وضع demo) بدونه.
- **البريد:** `/api/auth/forgot` يرسل عبر **Resend أو SMTP** عند توفر أي إعدادات، ووضع dev (رابط مباشر) بدونه.
- **التحليلات:** `GET /api/analytics/range` يعطي سلسلة يومية، دول، مدن، مصادر، أجهزة، متصفحات + خريطة عالمية **حقيقية** (react-simple-maps + TopoJSON).
- **الجغرافيا:** يقرأ `cf-ipcountry`/`x-vercel-ip-country` + إثراء من IP عبر `ipapi.co` عند غياب الترويسات.
- **طبقة البيانات:** `src/lib/prisma.ts` — **قاعدة SQLite حقيقية** عبر `node:sqlite` (جداول، فهارس، WAL، transactions، ترحيل تلقائي من `db.json` القديم). لا يعتمد على ملف JSON كامل ولا على حزم أصليّة.
  - في الإنتاج متعدد الخوادم: بدّل إلى `PrismaClient` مع `prisma/schema.prisma` دون تعديل بقية الكود (الواجهة Prisma-like).
- **الذكاء الاصطناعي:** `POST /api/ai/generate-bio` يتصل بـ Anthropic/OpenAI عند توفر المفتاح، مع مولّد قواعد كخط احتياطي.
- **الأدوات:** 119 أداة متاحة فعلياً — لا توجد بطاقة «قريباً»؛ أدوات الخادم (اختصار رابط، فاحص متابعة، سرعة صفحة، معاينة روابط) لها API حقيقي.
- **التصميم:** نظام Design Tokens موحّد في `src/app/globals.css` مع خطوط `Tajawal` + `DM Mono` فقط.
- **PWA:** `manifest.webmanifest` + `public/sw.js` مُسجَّل في بيئة الإنتاج.
- **SEO/الأمان:** `next.config.mjs` يضيف HTTP Security Headers حقيقية (CSP, HSTS، إلخ).

### الواجهات البرمجية الأساسية

- `POST /api/auth/register` · `POST /api/auth/login` (يدعم 2FA) · `POST /api/auth/logout`
- `PATCH /api/auth/password` · `POST /api/auth/forgot` · `POST /api/auth/reset`
- `GET/POST /api/settings` · `GET/PATCH/DELETE /api/account` (تصدير JSON / حذف الحساب)
- `GET/POST /api/billing` · `POST /api/billing/upgrade`
- `POST /api/2fa/enable` · `POST /api/2fa/verify` · `POST /api/2fa/disable`
- `GET/POST /api/links` · `PATCH/DELETE /api/links/[code]` · `GET /s/[id]` · `GET /t/[username]/[blockId]` (تتبع)
- `GET/POST /api/bio-pages`
- `GET/POST /api/qr` · `DELETE /api/qr/[id]`
- `GET/POST /api/api-keys` · `PATCH/DELETE /api/api-keys/[id]`
- `GET /api/sessions` · `DELETE /api/sessions/[id]`
- `GET/POST /api/files` · `GET /api/files/[id]/raw` (تنزيل حقيقي من `.data/uploads`)
- `GET /api/referral`
- `POST /api/ai/generate-bio` · `GET /api/exchange-rates` (proxy من الخادم) · `GET /api/analytics/summary`
- `POST /api/tools/shorten` · `GET /api/tools/link-preview` · `GET /api/tools/link-check` · `GET /api/tools/page-speed`

---

## 🌍 العملات

صفحة التسعير تتصل بـ `open.er-api.com` للحصول على سعر USD/YER الفعلي، مع حجز احتياطي ثابت عند تعذّر الاتصال.

---

## 🔒 متغيرات البيئة

انسخ من `.env.example`:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/wasla?schema=public"
AUTH_SECRET="..."
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# اختياري
UPLOAD_DIR=".data/uploads"
MAX_UPLOAD_MB="25"
OPENAI_API_KEY=""      # يستخدم مولّد Bio الذكي محلياً عند غيابه
STRIPE_SECRET_KEY=""   # عند غيابه تعمل الترقية في «وضع تجريبي»
RESEND_API_KEY=""      # عند غيابه يعمل استعادة كلمة المرور في «وضع dev»
```

---

## 🗺️ حالة المشروع

المرحلة الحالية: **إنتاجي الاستعداد (Production-Ready MVP)** — تسجيل حقيقي، Bio، روابط مع تتبع، QR، تحليلات جغرافيا + خريطة حقيقية، ملفات مرفوعة، 2FA، استعادة كلمة مرور، دفع Stripe + Webhook، تصدير/حذف حساب، **119 أداة متاحة فعلياً**، لوحة مؤسس `/owner`، فحص بيئة إنتاج، ترويسات أمان + error boundaries.

خطة الإطلاق والتوسّع الكاملة (النشر، الدخل، النمو، الأمان، المراقبة، التكلفة): راجع **[`LAUNCH_PLAN.md`](./LAUNCH_PLAN.md)**.

التوزيع: `Dockerfile` + `docker-compose.yml` (اختياري Postgres للإنتاج المتعدد) + `vercel.json`.
قاعدة البيانات المحلية: **SQLite عبر `node:sqlite`** (لا حزم أصليّة، WAL + transactions، ترحيل تلقائي من أي `db.json` قديم).
أدوات التشغيل: `npm run check` / `npm run backup` / `npm run smoke`.
الميزات المؤجّلة عمداً حسب الوثيقة (§10.1): سوق القوالب، واجهة برمجية عامة، لوحة إحالات كاملة، مدونة/CMS، فريق/مؤسسة متقدّم.
