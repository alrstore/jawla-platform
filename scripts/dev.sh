#!/usr/bin/env bash
# تشغيل الواجهة + الخادم معاً (كل واحد في طرفية منفصلة).
# من جذر المشروع: ./scripts/dev.sh
set -e
cd "$(dirname "$0")/.."

if [ ! -d node_modules ]; then
  echo "تثبيت الاعتماديات أولاً…"
  npm install
fi

echo "بناء الحزمة المشتركة…"
npm run build --workspace=@jawla/shared

echo "— شغّل هذين الأمرين في طرفيتين منفصلتين: —"
echo "  npm run dev --workspace=jawla-web     # الواجهة: http://localhost:5173"
echo "  npm run dev --workspace=jawla-server  # الخادم: http://localhost:4000"
