import { generateJS } from './js.js';

// Standalone HTML page generator for Chai (.chai) programs
// Emits Chai's marketing design system (warm dark-roast palette + Instrument Serif / Inter / JetBrains Mono)

export function generateHTML(ast, title = 'Chai App') {
  const jsCode = generateJS(ast, { includeRuntime: true, mode: 'browser' });
  const pardas = ast.body.filter((s) => s.type === 'PardaDecl').map((s) => s.name);
  const mountScript = pardas.length > 0
    ? `${pardas[0]}(document.getElementById('app'));`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://fonts.gstatic.com; object-src 'none'; base-uri 'self';" />
  <meta name="referrer" content="strict-origin-when-cross-origin" />
  <title>${escapeHtml(title)}</title>
  <link rel="icon" type="image/svg+xml" href="favicon.svg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #140e0a;
      --surface: #1e1510;
      --code-bg: #0d0906;
      --border: rgba(244, 189, 130, 0.14);
      --border-strong: rgba(244, 189, 130, 0.32);
      --text: #f7efe6;
      --muted: #b8a390;
      --chai: #e07b39;
      --chai-hover: #eb8c4c;
      --cardamom: #d4a359;
      --cream: #fff4e6;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      min-height: 100vh;
      -webkit-font-smoothing: antialiased;
    }
    .chai-container { max-width: 1080px; margin: 0 auto; padding: 0 24px; }
    .chai-nav {
      display: flex; align-items: center; justify-content: space-between;
      padding: 24px 0; border-bottom: 1px solid var(--border); flex-wrap: wrap; gap: 16px;
    }
    .chai-logo {
      font-family: 'Instrument Serif', Georgia, serif;
      font-size: 28px; color: var(--cream); text-decoration: none;
      letter-spacing: -0.01em; display: inline-flex; align-items: baseline; gap: 8px;
    }
    .chai-logo span { font-family: 'JetBrains Mono', ui-monospace, monospace; font-size: 13px; color: var(--chai); }
    .chai-nav-links { display: flex; gap: 24px; align-items: center; flex-wrap: wrap; }
    .chai-link {
      color: var(--muted); text-decoration: none; font-size: 14px; font-weight: 500;
      transition: color 0.15s ease;
    }
    .chai-link:hover { color: var(--cream); }
    .chai-hero { padding: 72px 0 48px; text-align: center; }
    .chai-eyebrow {
      display: inline-block; font-size: 12px; font-weight: 600;
      letter-spacing: 0.1em; text-transform: uppercase;
      color: var(--cardamom); padding: 6px 14px; border-radius: 999px;
      border: 1px solid var(--border); background: rgba(212, 163, 89, 0.08);
      margin-bottom: 22px;
    }
    .chai-title {
      font-family: 'Instrument Serif', Georgia, serif;
      font-size: clamp(42px, 6.5vw, 72px);
      line-height: 1.06; font-weight: 400; color: var(--cream);
      max-width: 820px; margin: 0 auto 20px;
    }
    .chai-heading {
      font-family: 'Instrument Serif', Georgia, serif;
      font-size: clamp(28px, 4vw, 38px);
      line-height: 1.15; font-weight: 400; color: var(--cream);
      margin-bottom: 12px;
    }
    .chai-subtitle {
      color: var(--muted); font-size: 18px; max-width: 660px;
      margin: 0 auto 28px;
    }
    .chai-text { color: var(--muted); font-size: 14.5px; line-height: 1.65; }
    .chai-vstack { display: flex; flex-direction: column; gap: 12px; }
    .chai-hstack { display: flex; flex-direction: row; gap: 12px; align-items: center; justify-content: center; flex-wrap: wrap; }
    .chai-code-window {
      margin: 36px auto 0; max-width: 880px; text-align: left;
      background: var(--code-bg); border: 1px solid var(--border);
      border-radius: 16px; overflow: hidden;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
    }
    .chai-tabs {
      display: flex; gap: 6px; padding: 12px 14px; flex-wrap: wrap;
      background: var(--surface); border-bottom: 1px solid var(--border);
    }
    .chai-tab {
      background: transparent; border: 1px solid transparent; color: var(--muted);
      font-family: 'JetBrains Mono', ui-monospace, monospace; font-size: 12.5px;
      padding: 7px 14px; border-radius: 7px; cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }
    .chai-tab:hover { color: var(--cream); background: rgba(255, 255, 255, 0.04); }
    .chai-tab.active {
      background: rgba(224, 123, 57, 0.18); color: var(--cream);
      border-color: rgba(224, 123, 57, 0.4);
    }
    .chai-pre {
      padding: 24px; overflow-x: auto; white-space: pre-wrap; word-break: break-word;
      font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 13.5px; line-height: 1.7; color: #f3e6d8;
    }
    .chai-section { padding: 64px 0; border-top: 1px solid var(--border); }
    .chai-section > .chai-heading { text-align: center; margin-bottom: 36px; }
    .chai-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px; text-align: left;
    }
    .chai-card {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 14px; padding: 24px;
      display: flex; flex-direction: column; gap: 8px;
      transition: border-color 0.15s ease;
    }
    .chai-card:hover { border-color: var(--border-strong); }
    .chai-card .chai-heading { font-size: 24px; margin-bottom: 4px; }
    .chai-btn {
      padding: 12px 24px; border-radius: 10px; font-size: 15px; font-weight: 600;
      cursor: pointer; border: 1px solid transparent;
      transition: transform 0.15s ease, background 0.15s ease, border-color 0.15s ease;
    }
    .chai-btn-primary { background: var(--chai); color: #140e0a; }
    .chai-btn-primary:hover { transform: translateY(-1px); background: var(--chai-hover); }
    .chai-btn-secondary { background: var(--surface); color: var(--cream); border-color: var(--border); }
    .chai-btn-secondary:hover { border-color: var(--border-strong); }
    .chai-footer {
      padding: 36px 0; border-top: 1px solid var(--border);
      text-align: center; color: var(--muted); font-size: 14px;
      display: flex; flex-direction: column; gap: 10px; align-items: center;
    }
    .chai-footer .chai-hstack { gap: 18px; }
    #console {
      max-width: 880px; margin: 24px auto 40px; padding: 16px 20px;
      border-radius: 12px; background: var(--code-bg);
      border: 1px solid var(--border);
      font-family: 'JetBrains Mono', ui-monospace, monospace;
      font-size: 13px; color: #9bc19a; white-space: pre-wrap;
    }
  </style>
</head>
<body>
  <div id="app"></div>
  <pre id="console"></pre>
  <script>
    const __consoleEl = document.getElementById('console');
    const __logs = [];
    globalThis.__boliPrint = (line) => {
      __logs.push(line);
      __consoleEl.textContent = __logs.join('\\n');
      console.log(line);
    };
    ${jsCode}
    ${mountScript}
    if (__logs.length === 0) __consoleEl.style.display = 'none';
    ${pardas.length === 0 ? "document.getElementById('app').style.display = 'none';" : ''}
  </script>
</body>
</html>
`;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
