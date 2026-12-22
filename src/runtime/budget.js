// Lightweight Bundle Size Budget Checker (Hinglish API: bhaarJaanch / budgetCheck)
// Prevents multi-MB Flutter-Web-style bloat by enforcing strict KB limits in CI.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

export function measureFile(filePath) {
  const abs = path.resolve(filePath);
  const raw = fs.readFileSync(abs);
  const gzipped = zlib.gzipSync(raw);
  return {
    file: filePath,
    bytes: raw.length,
    gzipBytes: gzipped.length,
    kb: Number((raw.length / 1024).toFixed(2)),
    gzipKb: Number((gzipped.length / 1024).toFixed(2)),
  };
}

export function budgetCheck(filePath, { maxKb = 50, maxGzipKb = 15 } = {}) {
  const stats = measureFile(filePath);
  const violations = [];
  if (stats.kb > maxKb) {
    violations.push(`Raw size ${stats.kb} KB exceeds budget ${maxKb} KB`);
  }
  if (stats.gzipKb > maxGzipKb) {
    violations.push(`Gzip size ${stats.gzipKb} KB exceeds budget ${maxGzipKb} KB`);
  }
  return {
    ok: violations.length === 0,
    stats,
    violations,
  };
}
