#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const pages = [
  { src: 'site/src/index.chai', out: 'site/index.html', title: 'Chai (.chai) — The Compiled Hinglish Programming Language' },
  { src: 'site/src/docs.chai', out: 'site/docs.html', title: 'Chai Documentation — v0.5.0 (.chai)' },
  { src: 'site/src/chaiui.chai', out: 'site/chaiui.html', title: 'ChaiUI Framework — Cross-Platform APIs (.chai)' },
  { src: 'site/src/chaiserver.chai', out: 'site/chaiserver.html', title: 'ChaiServer Framework — Backend & JSON-RPC 2.0 (.chai)' },
  { src: 'site/src/deep-dive.chai', out: 'site/deep-dive.html', title: 'Chai Deep Dive — Architecture (.chai)' },
];

for (const page of pages) {
  if (!fs.existsSync(page.src)) {
    throw new Error(`Missing Chai site source: ${page.src}`);
  }
  execFileSync('node', ['src/cli.js', 'build', page.src, '-t', 'html', '-o', page.out], {
    stdio: 'inherit',
  });
  const html = fs.readFileSync(page.out, 'utf8');
  const updated = html.replace(/<title>[^<]*<\/title>/, `<title>${page.title}</title>`);
  fs.writeFileSync(page.out, updated);
  const kb = (Buffer.byteLength(updated) / 1024).toFixed(2);
  console.log(`☕ Compiled ${path.basename(page.src)} -> ${page.out} (${kb} KB)`);
}
