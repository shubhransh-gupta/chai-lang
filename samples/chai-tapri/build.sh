#!/usr/bin/env bash
set -euo pipefail

CHAI_BIN="${CHAI_BIN:-../../chai-rs/target/release/chai}"

if [[ ! -x "$CHAI_BIN" ]]; then
  echo "chai binary not found at $CHAI_BIN — falling back to 'chai' in PATH"
  CHAI_BIN="chai"
fi

echo "1) Checking ChaiTapri .chai sources..."
"$CHAI_BIN" check app/Models.chai
"$CHAI_BIN" check app/TapriApp.chai
"$CHAI_BIN" check backend/api.chai

echo "2) Listing package manifest..."
"$CHAI_BIN" pkg list

echo "3) Scaffolding iOS SwiftUI project into dist/ios..."
"$CHAI_BIN" init ios dist/ios app/TapriApp.chai

echo "4) Scaffolding Android Compose project into dist/android..."
"$CHAI_BIN" init android dist/android app/TapriApp.chai

echo "Sahi hai! ChaiTapri built for iOS & Android."
