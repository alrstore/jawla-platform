#!/usr/bin/env bash
# بناء كل شيء: مشترك + واجهة + خادم.
set -e
cd "$(dirname "$0")/.."
npm run build
echo "البناء اكتمل."
