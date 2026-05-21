#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT_NAME="chapi-mvp-demo.zip"
OUT_PATH="${ROOT_DIR}/${OUT_NAME}"

cd "$ROOT_DIR"
rm -f "$OUT_PATH"
zip -r "$OUT_PATH" \
  index.html styles.css app.js assets src \
  -x "*.pyc" "*/__pycache__/*"

echo "Archive created: $OUT_PATH"
