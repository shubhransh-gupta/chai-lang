import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function makeEl(tag) {
  return {
    tagName: tag,
    className: '',
    textContent: '',
    innerHTML: '',
    id: '',
    href: '',
    type: '',
    dataset: {},
    style: {},
    children: [],
    appendChild(c) { this.children.push(c); return c; },
    append(...cs) { this.children.push(...cs); },
    replaceChildren(...cs) { this.children = cs; },
    addEventListener() {},
    setAttribute() {},
    querySelectorAll() { return []; },
  };
}

function countNodes(el) {
  if (!el || !el.children) return 1;
  return 1 + el.children.reduce((sum, c) => sum + countNodes(c), 0);
}

const PAGES = [
  { file: 'site/index.html', minNodes: 50 },
  { file: 'site/docs.html', minNodes: 150 },
  { file: 'site/chaiui.html', minNodes: 80 },
  { file: 'site/chaiserver.html', minNodes: 150 },
  { file: 'site/deep-dive.html', minNodes: 100 },
  { file: 'site/chai-live-docs.html', minNodes: 30 },
];

for (const page of PAGES) {
  test(`${page.file} executes cleanly and renders >= ${page.minNodes} DOM nodes`, () => {
    const html = fs.readFileSync(page.file, 'utf8');
    const match = html.match(/<script>([\s\S]*?)<\/script>/);
    assert.ok(match, `Missing inline <script> in ${page.file}`);

    const app = makeEl('div');
    const con = makeEl('pre');
    const ctx = {
      console,
      setTimeout: () => {},
      document: {
        createElement: makeEl,
        createDocumentFragment: () => makeEl('fragment'),
        createTextNode: (t) => ({ textContent: t }),
        getElementById: (id) => (id === 'app' ? app : con),
        querySelectorAll: () => [],
      },
      globalThis: null,
    };
    ctx.globalThis = ctx;

    vm.runInNewContext(match[1], ctx);
    const total = countNodes(app);
    assert.ok(total >= page.minNodes, `${page.file} rendered only ${total} nodes (expected >= ${page.minNodes})`);
  });
}
