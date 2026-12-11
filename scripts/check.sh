#!/usr/bin/env bash
# فحص الأنواع لكل الحزم.
set -e
cd "$(dirname "$0")/.."
npm run check
echo "فحص الأنواع سليم."
