// Feature 6: Voice-to-Verified-.md Compiler (Hinglish API: vaaniSeMd)
// Converts natural spoken Hinglish/English sentences into a clean, typed Markdown (.md) spec.

export function vaaniSeMd(transcript) {
  const raw = String(transcript ?? '').trim();
  if (!raw) {
    throw new Error('Empty transcript — kuch bolo ya likho!');
  }

  const lower = raw.toLowerCase();
  const classification =
    lower.includes('screen') || lower.includes('parda') || lower.includes('ui')
      ? 'ui'
      : lower.includes('server') || lower.includes('api') || lower.includes('backend')
      ? 'backend'
      : 'model';

  // Extract simple title after "banao" / "create" / "screen"
  let title = 'Naya Feature';
  const titleMatch = raw.match(/(?:banao|create|named|naam se)\s+([a-zA-Z0-9 ]{2,28})/i);
  if (titleMatch) {
    title = titleMatch[1]
      .split(/\s+(?:with|jisme|fields|aur|and|action)\b/i)[0]
      .trim()
      .replace(/\s+/g, ' ');
    title = title.charAt(0).toUpperCase() + title.slice(1);
  }

  // Extract field pairs like "naam text", "cups int", "balance double", "active bool"
  const fields = [];
  const fieldRe = /\b([a-zA-Z_][a-zA-Z0-9_]*)\s+(int|ginti|double|float|text|shabd|bool|hana)\b/gi;
  let m;
  while ((m = fieldRe.exec(raw)) !== null) {
    const fName = m[1];
    const tRaw = m[2].toLowerCase();
    const fType =
      tRaw === 'int' || tRaw === 'ginti' ? 'Int'
      : tRaw === 'double' || tRaw === 'float' ? 'Double'
      : tRaw === 'bool' || tRaw === 'hana' ? 'Bool'
      : 'Text';
    fields.push(`- ${fName}: ${fType}`);
  }

  // Extract optional action names after "action" / "button"
  const actions = [];
  const actMatch = raw.match(/(?:action|button)\s+([a-zA-Z0-9 ]+)/i);
  if (actMatch) {
    actions.push(`- ${actMatch[1].trim()}`);
  }

  const lines = [
    '---',
    `title: ${title}`,
    `classification: ${classification}`,
    'targets: [swift, kotlin, html]',
    '---',
    '',
    `# ${title}`,
    '',
    '## Fields',
    ...(fields.length ? fields : ['- naam: Text']),
    '',
    '## Actions',
    ...(actions.length ? actions : ['- Submit']),
    '',
    '## Original Vaani',
    `- ${raw}`,
    '',
  ];
  return lines.join('\n');
}
