import { generateJS } from './js.js';

// Standalone HTML page generator for Chai (.chai) programs
// Emits Chai's marketing design system (warm dark-roast palette + Instrument Serif / Inter / JetBrains Mono)

export function generateHTML(ast, title = 'Chai App') {
  const jsCode = generateJS(ast, { includeRuntime: true, mode: 'browser' }).replace(/<\/script/gi, '<\\/script');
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
    html { scroll-behavior: smooth; }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      min-height: 100vh;
      -webkit-font-smoothing: antialiased;
    }
    .chai-container { max-width: 1080px; margin: 0 auto; padding: 0 24px; }
    .chai-container:has(.chai-sidebar) { max-width: 1360px; padding: 0 32px; }
    .chai-nav {
      display: flex; align-items: center; justify-content: space-between;
      padding: 20px 0; border-bottom: 1px solid var(--border); flex-wrap: wrap; gap: 16px;
      position: sticky; top: 0; background: rgba(20, 14, 10, 0.92);
      backdrop-filter: blur(10px); z-index: 20;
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
      margin: 36px auto 36px; max-width: 960px; text-align: left;
      background: var(--code-bg); border: 1px solid var(--border);
      border-radius: 16px; overflow: hidden;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
    }
    .chai-code-window + .chai-grid { margin-top: 36px; }
    .chai-code-window > .chai-card {
      border: none; border-bottom: 1px solid var(--border);
      border-radius: 0; padding: 16px 24px;
      background: rgba(255, 255, 255, 0.02);
    }
    .chai-code-window > .chai-card:hover { border-color: var(--border); }
    .chai-tabs {
      display: flex; gap: 6px; padding: 12px 16px; flex-wrap: wrap;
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
      padding: 24px 28px; overflow-x: auto; white-space: pre-wrap; word-break: break-word;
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

    /* Theme Presets */
    body[data-theme="chaiCream"] { --bg: #faf3ea; --surface: #fff8f0; --code-bg: #1e1510; --border: rgba(90, 52, 30, 0.16); --text: #2a180d; --muted: #6e5240; --cream: #1e1510; }
    body[data-theme="minimalLight"] { --bg: #ffffff; --surface: #f7f7f8; --code-bg: #111827; --border: rgba(0, 0, 0, 0.1); --text: #111827; --muted: #6b7280; --cream: #111827; --chai: #ea580c; }

    /* Rhythm */
    .chai-spacer { width: 100%; flex-shrink: 0; }
    .chai-divider { border: none; border-top: 1px solid var(--border); width: 100%; margin: 12px 0; }

    /* Core UI Components */
    .chai-input, .chai-select {
      width: 100%; padding: 10px 14px; border-radius: 10px; font-size: 14.5px;
      background: var(--code-bg); color: var(--text); border: 1px solid var(--border);
      outline: none; transition: border-color 0.15s ease;
    }
    .chai-input:focus, .chai-select:focus { border-color: var(--chai); }
    .chai-toggle { display: inline-flex; align-items: center; gap: 10px; cursor: pointer; font-size: 14px; color: var(--text); }
    .chai-toggle input { display: none; }
    .chai-toggle-track {
      width: 40px; height: 22px; border-radius: 999px; background: rgba(255,255,255,0.14);
      position: relative; transition: background 0.15s ease; border: 1px solid var(--border);
    }
    .chai-toggle-track::after {
      content: ''; width: 16px; height: 16px; border-radius: 50%; background: var(--cream);
      position: absolute; top: 2px; left: 2px; transition: transform 0.15s ease;
    }
    .chai-toggle input:checked + .chai-toggle-track { background: var(--chai); }
    .chai-toggle input:checked + .chai-toggle-track::after { transform: translateX(18px); }
    .chai-slider { width: 100%; accent-color: var(--chai); cursor: pointer; }
    .chai-avatar { border-radius: 50%; object-fit: cover; border: 1px solid var(--border); }
    .chai-avatar-fallback {
      display: inline-flex; align-items: center; justify-content: center;
      background: rgba(224, 123, 57, 0.2); color: var(--cream); font-weight: 600;
    }
    .chai-chip {
      display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 12px; font-weight: 600;
      border: 1px solid var(--border); background: rgba(255,255,255,0.05); color: var(--muted);
    }
    .chai-chip-accent { background: rgba(224, 123, 57, 0.18); color: var(--chai); border-color: rgba(224, 123, 57, 0.35); }
    .chai-chip-success { background: rgba(34, 197, 94, 0.14); color: #86efac; border-color: rgba(34, 197, 94, 0.35); }
    .chai-progress { width: 100%; height: 8px; border-radius: 999px; background: rgba(255,255,255,0.08); overflow: hidden; }
    .chai-progress-bar { height: 100%; background: var(--chai); border-radius: 999px; transition: width 0.25s ease; }
    .chai-image { max-width: 100%; height: auto; border: 1px solid var(--border); }
    .chai-icon { display: inline-flex; align-items: center; justify-content: center; line-height: 1; }

    /* Feedback & Overlays */
    .chai-alert {
      padding: 14px 18px; border-radius: 12px; border: 1px solid var(--border);
      background: var(--surface); display: flex; flex-direction: column; gap: 4px; text-align: left;
    }
    .chai-alert strong { color: var(--cream); font-size: 14px; }
    .chai-alert span { color: var(--muted); font-size: 13.5px; }
    .chai-alert-success { border-color: rgba(34, 197, 94, 0.35); background: rgba(34, 197, 94, 0.08); }
    .chai-alert-warning { border-color: rgba(212, 163, 89, 0.45); background: rgba(212, 163, 89, 0.1); }
    .chai-alert-danger { border-color: rgba(239, 68, 68, 0.4); background: rgba(239, 68, 68, 0.08); }
    .chai-toast {
      display: inline-block; padding: 10px 18px; border-radius: 999px; font-size: 13.5px;
      background: var(--surface); color: var(--cream); border: 1px solid var(--border-strong);
      box-shadow: 0 12px 30px rgba(0,0,0,0.35);
    }
    .chai-modal-overlay {
      position: fixed; inset: 0; background: rgba(0,0,0,0.68); display: flex;
      align-items: center; justify-content: center; padding: 20px; z-index: 50;
    }
    .chai-modal {
      width: min(520px, 100%); background: var(--surface); border: 1px solid var(--border-strong);
      border-radius: 16px; padding: 28px; box-shadow: 0 24px 60px rgba(0,0,0,0.5);
    }
    .chai-skeleton-group { display: flex; flex-direction: column; gap: 10px; width: 100%; }
    .chai-skeleton {
      height: 14px; border-radius: 6px; width: 100%;
      background: linear-gradient(90deg, rgba(255,255,255,0.05) 25%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0.05) 75%);
      background-size: 200% 100%; animation: chaiShimmer 1.4s infinite;
    }
    @keyframes chaiShimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
    .chai-empty {
      padding: 40px 24px; border: 1px dashed var(--border-strong);
      border-radius: 14px; text-align: center;
    }

    /* Data Display & Docs */
    .chai-table-wrap { width: 100%; overflow-x: auto; border: 1px solid var(--border); border-radius: 12px; }
    .chai-table { width: 100%; border-collapse: collapse; font-size: 14px; text-align: left; }
    .chai-table th {
      padding: 12px 14px; background: var(--surface); color: var(--cardamom);
      font-size: 11.5px; text-transform: uppercase; letter-spacing: 0.06em;
      border-bottom: 1px solid var(--border);
    }
    .chai-table td { padding: 11px 14px; border-bottom: 1px solid var(--border); color: var(--text); }
    .chai-table tr:last-child td { border-bottom: none; }
    .chai-stat-label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted); }
    .chai-stat-value { font-family: 'Instrument Serif', Georgia, serif; font-size: 40px; color: var(--cream); line-height: 1.1; }
    .chai-stat-delta { font-size: 12.5px; color: #86efac; font-weight: 600; }
    .chai-accordion {
      width: 100%; border: 1px solid var(--border); border-radius: 12px;
      background: var(--surface); overflow: hidden; text-align: left;
    }
    .chai-accordion summary { padding: 14px 18px; cursor: pointer; font-weight: 600; color: var(--cream); font-size: 14.5px; }
    .chai-accordion-body { padding: 0 18px 16px; border-top: 1px solid var(--border); padding-top: 12px; }
    .chai-callout {
      padding: 14px 18px; border-left: 3px solid var(--cardamom);
      background: rgba(212, 163, 89, 0.08); border-radius: 0 10px 10px 0; text-align: left;
    }
    .chai-callout-tip { border-left-color: #22c55e; background: rgba(34, 197, 94, 0.08); }
    .chai-callout-warning { border-left-color: var(--chai); background: rgba(224, 123, 57, 0.1); }
    .chai-callout-danger { border-left-color: #ef4444; background: rgba(239, 68, 68, 0.08); }
    .chai-callout-tag { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; color: var(--cardamom); display: block; margin-bottom: 4px; }
    .chai-breadcrumbs { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--muted); }
    .chai-crumb-sep { opacity: 0.45; }
    .chai-copy-btn {
      padding: 5px 12px; border-radius: 7px; font-size: 12px; font-weight: 600;
      background: rgba(255,255,255,0.06); color: var(--cream); border: 1px solid var(--border); cursor: pointer;
    }
    .chai-copy-btn:hover { border-color: var(--chai); color: var(--chai); }

    /* Chai Hinglish Syntax Highlighting */
    .ck { color: #e07b39; font-weight: 500; }
    .ct { color: #d4a359; }
    .cs { color: #9bc19a; }
    .cc { color: #7a6857; font-style: italic; }
    .cn { color: #e5c07b; }
    .cf { color: #8ab4f8; }

    /* Composition & Documentation Sidebar Layouts */
    .chai-split { display: grid; grid-template-columns: 260px 1fr; gap: 56px; align-items: start; width: 100%; padding: 40px 0 88px; }
    @media (max-width: 960px) { .chai-split { grid-template-columns: 1fr; gap: 28px; padding: 28px 0 64px; } .chai-sidebar { position: static !important; } }
    .chai-sidebar { position: sticky; top: 92px; align-self: start; display: flex; flex-direction: column; }
    .chai-side-group {
      font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase;
      color: var(--cardamom); margin: 20px 0 8px;
    }
    .chai-side-group:first-child { margin-top: 0; }
    .chai-side-link {
      display: block; color: var(--muted); text-decoration: none; font-size: 14px;
      padding: 6px 12px; border-radius: 6px; border-left: 2px solid transparent;
      transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
    }
    .chai-side-link:hover {
      color: var(--cream); background: rgba(224, 123, 57, 0.08); border-left-color: var(--chai);
    }
    .chai-docs-main { min-width: 0; display: flex; flex-direction: column; }
    .chai-doc-section { margin-bottom: 64px; scroll-margin-top: 96px; display: flex; flex-direction: column; gap: 14px; }
    .chai-doc-section > .chai-title { text-align: left; margin: 0 0 4px; max-width: none; font-size: clamp(38px, 4.8vw, 56px); }
    .chai-doc-section > .chai-heading {
      text-align: left; font-size: 34px; margin: 0 0 4px; padding-bottom: 10px;
      border-bottom: 1px solid var(--border);
    }
    .chai-doc-section > .chai-text { font-size: 15.5px; line-height: 1.72; max-width: 820px; }
    .chai-doc-section > .chai-pre {
      border: 1px solid var(--border); border-radius: 12px; background: var(--code-bg);
      padding: 20px 22px; margin: 6px 0;
    }
    .chai-doc-section > .chai-grid { margin-top: 8px; }
    .chai-zstack { position: relative; display: inline-grid; }
    .chai-zstack > * { grid-area: 1 / 1; }
    .chai-scroll { overflow-x: auto; overflow-y: auto; max-height: 480px; }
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
    // Lightweight Chai Hinglish syntax highlighter for all .chai-pre code blocks
    const __chaiEsc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const __chaiTokenRe = /(\\/\\/.*$)|("(?:\\\\.|[^"\\\\])*")|\\b(pakka|badlo|kaam|saath|intezar|wapas|agar|warna|har|mein|jabtak|roko|aage|dekh|jab|baaki|sahi|galat|khali|aur|ya|nahi|kamzor|binaMalik|aakhir|pakkaDekh|model|class|chunaav|niyam|khud|shuru|koshish|pakdo|pheko|parda|dikhao|server|rasta|import|struct|func|var|let|return|if|else|fun)\\b|\\b(Int|Ginti|Text|Shabd|Bool|HaNa|Double|Float|Void|Any|String|Boolean|View|Some|SwiftUI|Composable)\\b|\\b(likho|uparNeeche|aajuBaju|dabba|text|button|container|navbar|hero|badge|title|subtitle|heading|section|grid|card|link|footer|codeWindow|tabRow|tabButton|codeBlock|puchho|niyamCheck|surakshitAdapter|urjaChalaao|drishyaBanao|println|print|VStack|HStack|Text|Button|Column|Row)\\b|\\b(\\d+(?:\\.\\d+)?)\\b/gm;
    const __chaiHighlight = (code) => {
      let out = '', last = 0, m;
      __chaiTokenRe.lastIndex = 0;
      while ((m = __chaiTokenRe.exec(code)) !== null) {
        out += __chaiEsc(code.slice(last, m.index));
        if (m[1]) out += '<span class="cc">' + __chaiEsc(m[1]) + '</span>';
        else if (m[2]) out += '<span class="cs">' + __chaiEsc(m[2]) + '</span>';
        else if (m[3]) out += '<span class="ck">' + __chaiEsc(m[3]) + '</span>';
        else if (m[4]) out += '<span class="ct">' + __chaiEsc(m[4]) + '</span>';
        else if (m[5]) out += '<span class="cf">' + __chaiEsc(m[5]) + '</span>';
        else if (m[6]) out += '<span class="cn">' + __chaiEsc(m[6]) + '</span>';
        last = __chaiTokenRe.lastIndex;
      }
      return out + __chaiEsc(code.slice(last));
    };
    const __applyChaiHighlight = () => {
      document.querySelectorAll('.chai-pre').forEach((el) => {
        const raw = el.textContent || '';
        if (el.dataset.chaiHighlighted === raw) return;
        el.innerHTML = __chaiHighlight(raw);
        el.dataset.chaiHighlighted = raw;
      });
    };
    __applyChaiHighlight();
    if (typeof MutationObserver !== 'undefined') {
      new MutationObserver(() => __applyChaiHighlight()).observe(document.getElementById('app'), { childList: true, subtree: true, characterData: true });
    }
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
