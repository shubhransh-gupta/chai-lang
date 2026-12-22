#!/usr/bin/env bash
set -euo pipefail

# Benchmarks Chai native binary (swiftc -O) vs Node CLI VM
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
BIN="/tmp/chai_bench_fib"
NODE_OUT="/tmp/chai_bench_fib.mjs"

CHAI_BIN="$REPO_ROOT/chai-rs/target/release/chai"
if [[ ! -x "$CHAI_BIN" ]]; then
  echo "Building chai-rs release binary first..."
  (cd "$REPO_ROOT/chai-rs" && cargo build --release)
fi

echo "=== Compile Benchmark (Cold vs Cached) ==="
rm -rf "$REPO_ROOT/.chai-cache"
/usr/bin/time -p "$CHAI_BIN" compile "$SCRIPT_DIR/fib.chai" -o "$BIN" 2>&1 | grep -E "Compiled|real"
/usr/bin/time -p "$CHAI_BIN" compile "$SCRIPT_DIR/fib.chai" -o "$BIN" 2>&1 | grep -E "Cache|real"

echo ""
echo "=== Runtime Benchmark: fib(35) ==="
echo "--- Native Chai Binary (-O, ARC, zero VM) ---"
/usr/bin/time -p "$BIN" 2>&1 | grep -E "fib|real"

echo "--- Node CLI VM (JS transpile) ---"
/usr/bin/time -p node "$REPO_ROOT/src/cli.js" run "$SCRIPT_DIR/fib.chai" 2>&1 | grep -E "fib|real"

rm -f "$BIN" "$NODE_OUT"
