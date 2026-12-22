// Feature 1: Intent-First Invariant Checker (Hinglish API: niyamCheck)
// Extracts `## Invariants` rules from Markdown (.md) specs and verifies values/defaults at compile time.

export function extractInvariants(markdown) {
  const rules = [];
  let inSection = false;

  for (const rawLine of String(markdown).split(/\r?\n/)) {
    const line = rawLine.trim();
    if (/^##\s+/.test(line)) {
      const heading = line.replace(/^##\s+/, '').toLowerCase();
      inSection = heading.includes('invariant') || heading.includes('niyam') || heading.includes('rule');
      continue;
    }
    if (!inSection) continue;
    if (!line.startsWith('- ') && !line.startsWith('* ')) continue;

    const expr = line.slice(2).trim();
    const m = expr.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*(>=|<=|==|!=|>|<)\s*(.+)$/);
    if (!m) continue;

    const [, field, op, rawTarget] = m;
    rules.push({
      field,
      op,
      target: parseScalar(rawTarget.trim()),
      raw: expr,
    });
  }
  return rules;
}

function parseScalar(raw) {
  if ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'"))) {
    return raw.slice(1, -1);
  }
  if (raw === 'true' || raw === 'sahi') return true;
  if (raw === 'false' || raw === 'galat') return false;
  if (raw === 'null' || raw === 'khali') return null;
  if (/^-?\d+(\.\d+)?$/.test(raw)) return Number(raw);
  return raw;
}

function evalRule(actual, op, expected) {
  switch (op) {
    case '>=': return actual >= expected;
    case '<=': return actual <= expected;
    case '>': return actual > expected;
    case '<': return actual < expected;
    case '==': return actual === expected;
    case '!=': return actual !== expected;
    default: return false;
  }
}

export function niyamCheck(markdown, values = {}) {
  const rules = extractInvariants(markdown);
  const violations = [];
  const passed = [];

  for (const rule of rules) {
    if (!(rule.field in values)) {
      violations.push({
        rule: rule.raw,
        reason: `Field '${rule.field}' missing hai`,
      });
      continue;
    }
    const actual = values[rule.field];
    if (evalRule(actual, rule.op, rule.target)) {
      passed.push(rule.raw);
    } else {
      violations.push({
        rule: rule.raw,
        actual,
        expected: `${rule.op} ${JSON.stringify(rule.target)}`,
        reason: `Invariant tut gaya: ${rule.field} (${JSON.stringify(actual)}) != ${rule.op} ${JSON.stringify(rule.target)}`,
      });
    }
  }

  return {
    ok: violations.length === 0,
    passed,
    violations,
  };
}
