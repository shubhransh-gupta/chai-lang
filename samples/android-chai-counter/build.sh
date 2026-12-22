#!/usr/bin/env bash
set -euo pipefail

# Translates .chai source files into a runnable Android Gradle / Jetpack Compose project inside build/
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
OUT_DIR="$SCRIPT_DIR/build"

echo "☕ Building Android app from .chai files..."
if [[ -x "$REPO_ROOT/chai-rs/target/release/chai" ]]; then
  "$REPO_ROOT/chai-rs/target/release/chai" init android "$OUT_DIR" "$SCRIPT_DIR/app/ChaiCounter.chai"
  "$REPO_ROOT/chai-rs/target/release/chai" build "$SCRIPT_DIR/app/Models.chai" -t kotlin -o "$OUT_DIR/app/src/main/java/dev/chai/app/Models.kt"
else
  node "$REPO_ROOT/src/cli.js" init android "$OUT_DIR" "$SCRIPT_DIR/app/ChaiCounter.chai"
  node "$REPO_ROOT/src/cli.js" build "$SCRIPT_DIR/app/Models.chai" -t kotlin -o "$OUT_DIR/app/src/main/java/dev/chai/app/Models.kt"
fi

echo "✅ Done! Open $OUT_DIR in Android Studio, sync Gradle, and click Run."
