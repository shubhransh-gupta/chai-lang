import { generateJS } from './js.js';

// Standalone HTML page generator for Boli programs (with reactive parda UI + console)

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
  <meta http-equiv="Content-Security-Policy" content="default-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self';" />
  <meta name="referrer" content="strict-origin-when-cross-origin" />
  <title>${escapeHtml(title)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 20px;
      padding: 24px;
      background: #0f172a;
      color: #f8fafc;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .badge {
      font-size: 12px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #ff9f6e;
      background: rgba(255, 107, 53, 0.14);
      padding: 4px 12px;
      border-radius: 999px;
      border: 1px solid rgba(255, 107, 53, 0.35);
    }
    #app {
      min-width: 280px;
      padding: 28px;
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      text-align: center;
    }
    #console {
      width: min(640px, 100%);
      padding: 16px;
      border-radius: 12px;
      background: #020617;
      border: 1px solid rgba(255, 255, 255, 0.08);
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 13px;
      color: #a7f3d0;
      white-space: pre-wrap;
      min-height: 48px;
    }
  </style>
</head>
<body>
  <div class="badge">Built with Chai (.chai) — Hinglish Language</div>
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
