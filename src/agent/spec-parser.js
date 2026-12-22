// Parses an agent-friendly Markdown (.md) feature classification spec into structured metadata

export function parseMarkdownSpec(markdown, filePath = 'feature.md') {
  const result = {
    filePath,
    title: 'UntitledFeature',
    classification: 'module', // feature | ui | backend | model | module
    targets: ['native', 'swift', 'kotlin', 'html'],
    description: '',
    fields: [],
    actions: [],
    requirements: [],
  };

  let body = markdown;
  // Parse optional YAML frontmatter
  const fmMatch = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (fmMatch) {
    body = markdown.slice(fmMatch[0].length);
    for (const line of fmMatch[1].split(/\r?\n/)) {
      const m = line.match(/^([a-zA-Z0-9_-]+):\s*(.+)$/);
      if (!m) continue;
      const key = m[1].trim().toLowerCase();
      const val = m[2].trim();
      if (key === 'name' || key === 'title') result.title = val;
      if (key === 'type' || key === 'classification') result.classification = val.toLowerCase();
      if (key === 'targets') {
        result.targets = val
          .replace(/^\[|\]$/g, '')
          .split(',')
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean);
      }
    }
  }

  // Extract H1 title if frontmatter didn't set one
  const h1 = body.match(/^#\s+(.+)$/m);
  if (h1 && result.title === 'UntitledFeature') {
    result.title = h1[1].trim();
  }

  // Parse sections (## Fields, ## Actions, ## Requirements, ## Summary)
  let currentSection = 'summary';
  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.trim();
    const sec = line.match(/^##\s+(.+)$/);
    if (sec) {
      currentSection = sec[1].trim().toLowerCase();
      continue;
    }
    if (!line || line.startsWith('# ')) continue;

    if (line.startsWith('- ') || line.startsWith('* ')) {
      const item = line.slice(2).trim();
      if (currentSection.includes('field') || currentSection.includes('state')) {
        const fm = item.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*:\s*([a-zA-Z0-9_?]+)(?:\s*=\s*(.+))?$/);
        if (fm) {
          result.fields.push({ name: fm[1], type: fm[2], defaultValue: fm[3] ?? null });
        } else {
          result.fields.push({ name: toIdentifier(item), type: 'Text', defaultValue: '""' });
        }
      } else if (currentSection.includes('action') || currentSection.includes('endpoint') || currentSection.includes('route')) {
        result.actions.push(item);
      } else if (currentSection.includes('require') || currentSection.includes('task')) {
        result.requirements.push(item);
      } else {
        result.requirements.push(item);
      }
    } else if (currentSection === 'summary' || currentSection === 'description') {
      result.description += (result.description ? ' ' : '') + line;
    }
  }

  result.symbolName = toPascalCase(result.title);
  return result;
}

function toPascalCase(str) {
  return (
    str
      .replace(/[^a-zA-Z0-9]+/g, ' ')
      .trim()
      .split(/\s+/)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join('') || 'Feature'
  );
}

function toIdentifier(str) {
  return (
    str
      .replace(/[^a-zA-Z0-9]+/g, ' ')
      .trim()
      .split(/\s+/)
      .map((w, i) => (i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1)))
      .join('') || 'value'
  );
}
