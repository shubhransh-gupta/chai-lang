// Chai Browser Loader — lets you embed <script type="text/chai" src="app.chai"></script> directly
import { compile } from '../index.js';

async function bootChaiScripts() {
  const scripts = document.querySelectorAll('script[type="text/chai"]');
  for (const tag of scripts) {
    const src = tag.getAttribute('src');
    const code = src ? await fetch(src).then((r) => r.text()) : tag.textContent;
    const js = compile(code, 'js', { includeRuntime: true, mode: 'browser' });
    const ast = compile(code, 'ast');
    const parda = ast.body.find((s) => s.type === 'PardaDecl')?.name;
    const mountId = tag.getAttribute('data-mount') ?? 'app';
    let mountEl = document.getElementById(mountId);
    if (!mountEl) {
      mountEl = document.createElement('div');
      mountEl.id = mountId;
      document.body.appendChild(mountEl);
    }
    const runner = new Function('__mountEl', `${js}\n${parda ? `${parda}(__mountEl);` : ''}`);
    runner(mountEl);
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootChaiScripts);
  } else {
    bootChaiScripts();
  }
}
