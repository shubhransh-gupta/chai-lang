// Feature 2: Self-Healing Runtime Contracts (Hinglish API: surakshitAdapter)
// Adapts drifted API/JSON payloads to expected typed schemas and records every drift instead of crashing.

export function surakshitAdapter(payload, schema = {}) {
  const src = payload && typeof payload === 'object' ? payload : {};
  const data = {};
  const driftLog = [];

  for (const [key, spec] of Object.entries(schema)) {
    const type = typeof spec === 'string' ? spec : (spec.type ?? 'text');
    const aliases = typeof spec === 'object' && Array.isArray(spec.aliases) ? spec.aliases : [];
    const fallback = typeof spec === 'object' && 'default' in spec ? spec.default : defaultFor(type);

    let foundKey = key in src ? key : aliases.find((a) => a in src);
    if (foundKey === undefined) {
      data[key] = fallback;
      driftLog.push({ field: key, kind: 'missing', usedDefault: fallback });
      continue;
    }

    if (foundKey !== key) {
      driftLog.push({ field: key, kind: 'renamed', from: foundKey });
    }

    const raw = src[foundKey];
    const { value, coerced } = coerceValue(raw, type, fallback);
    if (coerced) {
      driftLog.push({ field: key, kind: 'coerced', from: typeof raw, to: type, value });
    }
    data[key] = value;
  }

  return {
    data,
    healed: driftLog.length > 0,
    driftLog,
  };
}

function defaultFor(type) {
  switch (type.toLowerCase()) {
    case 'int':
    case 'double':
    case 'ginti':
      return 0;
    case 'bool':
    case 'hana':
      return false;
    case 'optional':
      return null;
    default:
      return '';
  }
}

function coerceValue(raw, type, fallback) {
  const t = type.toLowerCase();
  if (raw === null || raw === undefined) {
    return { value: fallback, coerced: true };
  }
  if (t === 'int' || t === 'ginti') {
    if (typeof raw === 'number' && Number.isFinite(raw)) {
      const n = Math.trunc(raw);
      return { value: n, coerced: n !== raw };
    }
    const parsed = parseInt(String(raw), 10);
    return Number.isNaN(parsed)
      ? { value: fallback, coerced: true }
      : { value: parsed, coerced: true };
  }
  if (t === 'double' || t === 'float') {
    if (typeof raw === 'number' && Number.isFinite(raw)) {
      return { value: raw, coerced: false };
    }
    const parsed = parseFloat(String(raw));
    return Number.isNaN(parsed)
      ? { value: fallback, coerced: true }
      : { value: parsed, coerced: true };
  }
  if (t === 'bool' || t === 'hana') {
    if (typeof raw === 'boolean') return { value: raw, coerced: false };
    const s = String(raw).toLowerCase();
    if (['true', '1', 'yes', 'sahi'].includes(s)) return { value: true, coerced: true };
    if (['false', '0', 'no', 'galat'].includes(s)) return { value: false, coerced: true };
    return { value: fallback, coerced: true };
  }
  if (typeof raw === 'string') return { value: raw, coerced: false };
  return { value: String(raw), coerced: true };
}
