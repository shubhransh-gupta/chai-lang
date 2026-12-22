#!/usr/bin/env bash
set -euo pipefail

# Translates .chai source files into a runnable Xcode / SwiftUI project inside build/
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
OUT_DIR="$SCRIPT_DIR/build"

echo "☕ Building iOS app from .chai files..."
if [[ -x "$REPO_ROOT/chai-rs/target/release/chai" ]]; then
  "$REPO_ROOT/chai-rs/target/release/chai" init ios "$OUT_DIR" "$SCRIPT_DIR/app/ChaiCounter.chai"
  "$REPO_ROOT/chai-rs/target/release/chai" build "$SCRIPT_DIR/app/Models.chai" -t swift -o "$OUT_DIR/Sources/ChaiApp/Models.swift"
else
  node "$REPO_ROOT/src/cli.js" init ios "$OUT_DIR" "$SCRIPT_DIR/app/ChaiCounter.chai"
  node "$REPO_ROOT/src/cli.js" build "$SCRIPT_DIR/app/Models.chai" -t swift -o "$OUT_DIR/Sources/ChaiApp/Models.swift"
fi

echo "✅ Done! Open $OUT_DIR/Package.swift in Xcode and press Cmd + R."
