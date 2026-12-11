# دليل النشر — منصة جولة

> المرحلة 1: هذا الملف خطة فقط — لا نشر قبل اكتمال المراحل والاعتماد.

## الهدف

رابط دائم للمنصة: واجهة + خادم + قاعدة بيانات PostgreSQL.

## الخطة (Render — مجاني)

- **الواجهة:** خدمة Web ثابتة (Static Site) من `apps/web` — أمر البناء:
  `npm install && npm run build --workspace=@jawla/shared && npm run build --workspace=jawla-web`،
  ومجلد النشر `apps/web/dist`.
- **الخادم:** خدمة Web من `apps/server` — أمر البناء:
  `npm install && npm run build --workspace=@jawla/shared && npm run build --workspace=jawla-server`،
  وأمر التشغيل `node apps/server/dist/index.js`.
- **قاعدة البيانات:** PostgreSQL على Render (تُضاف في مرحلة لاحقة)،
  ومتغير `DATABASE_URL` يُضبط في لوحة Render.
- **متغيرات البيئة:**
  - الخادم: `PORT` (من Render)، `CLIENT_URL` (رابط الواجهة)، `DATABASE_URL`.
  - الواجهة: `VITE_API_URL` و`VITE_SOCKET_URL` (رابط الخادم).

## ملاحظات

- الخطة المجانية تنام بعد 15 دقيقة خمول — إيقاظ تلقائي كل 10 دقائق
  (خدمة خارجية أو Cron) عند الإطلاق.
- لا تُنشر أي نسخة قبل اعتماد عبد — كل مرحلة تُختبر محلياً أولاً.
- `deploy/render.yaml` يُكتب عند الوصول لمرحلة الإطلاق (المرحلة 8).
