// Feature 5: Zero-Boilerplate Distributed State Generator (Hinglish API: saanjhaModel)
// From ONE model definition, generates: .chai model, ChaiServer RPC, offline cache & live SSE stream.

export function saanjhaModel({ name, fields = [] }) {
  const cleanName = String(name || 'SaanjhaItem').replace(/[^a-zA-Z0-9_]/g, '');
  const lower = cleanName.toLowerCase();

  const chaiLines = [
    `// Auto-generated shared (saanjha) model: ${cleanName}`,
    `model ${cleanName} {`,
    ...fields.map((f) => `    badlo ${f.name}: ${f.type}${f.default !== undefined ? ` = ${JSON.stringify(f.default)}` : ''}`),
    `}`,
  ];

  const rpcCode = [
    `// Register on ChaiServer`,
    `app.bulao('${lower}.rakho', (item) => {`,
    `  rakhoData('${lower}:' + (item.id ?? 'latest'), JSON.stringify(item));`,
    `  return { ok: true, saved: item };`,
    `});`,
    `app.bulao('${lower}.lo', ({ id = 'latest' } = {}) => {`,
    `  const raw = laoData('${lower}:' + id);`,
    `  return raw ? JSON.parse(raw) : null;`,
    `});`,
  ];

  const streamCode = [
    `// Live sync stream (SSE)`,
    `app.dhaar('/${lower}/dhaar', async (bhejoEvent) => {`,
    `  bhejoEvent('sync', { model: '${cleanName}', status: 'chalu' });`,
    `});`,
  ];

  return {
    name: cleanName,
    chai: chaiLines.join('\n'),
    rpc: rpcCode.join('\n'),
    stream: streamCode.join('\n'),
    cacheKeys: {
      set: `${lower}:<id>`,
      get: `${lower}:<id>`,
    },
  };
}
