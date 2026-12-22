// JavaScript code generator for Chai (.chai) (CLI, Node backend, and Browsers)

export function generateJS(ast, options = {}) {
  const { includeRuntime = true, mode = 'script' } = options;
  const knownModels = new Map();
  const knownFuncs = new Map();

  // First pass: collect model field names & function param names for named-arg calls
  for (const stmt of ast.body) {
    if (stmt.type === 'ModelDecl' || stmt.type === 'ClassDecl') {
      knownModels.set(stmt.name, stmt.fields.map((f) => f.name));
    } else if (stmt.type === 'FuncDecl') {
      knownFuncs.set(stmt.name, stmt.params.map((p) => p.name));
    }
  }

  let indent = 0;
  const pad = () => '  '.repeat(indent);

  function emitProgram(program) {
    const lines = [];
    if (includeRuntime) {
      lines.push(getJSRuntime(mode));
      lines.push('');
    }
    for (const stmt of program.body) {
      lines.push(emitStmt(stmt));
    }
    return lines.join('\n');
  }

  function emitBlock(block, inlineBraces = true) {
    indent++;
    const inner = block.statements.map((s) => pad() + emitStmt(s)).join('\n');
    indent--;
    if (!inlineBraces) return inner;
    if (!inner.trim()) return '{}';
    return `{\n${inner}\n${pad()}}`;
  }

  function emitStmt(node) {
    switch (node.type) {
      case 'VarDecl': {
        const kw = node.mutable ? 'let' : 'const';
        const init = node.init ? emitExpr(node.init) : 'null';
        return `${kw} ${node.name} = ${init};`;
      }
      case 'FuncDecl': {
        const params = node.params
          .map((p) => (p.defaultValue ? `${p.name} = ${emitExpr(p.defaultValue)}` : p.name))
          .join(', ');
        const asyncKw = node.isAsync ? 'async ' : '';
        return `${asyncKw}function ${node.name}(${params}) ${emitBlock(node.body)}`;
      }
      case 'ModelDecl': {
        const fieldNames = node.fields.map((f) => f.name);
        const lines = [];
        lines.push(`function ${node.name}(__args = {}) {`);
        indent++;
        for (const f of node.fields) {
          const def = f.init ? emitExpr(f.init) : 'null';
          lines.push(`${pad()}const __${f.name} = __args.${f.name} !== undefined ? __args.${f.name} : ${def};`);
        }
        lines.push(`${pad()}const __self = {`);
        indent++;
        for (const f of node.fields) {
          lines.push(`${pad()}${f.name}: __${f.name},`);
        }
        for (const m of node.methods) {
          const params = m.params
            .map((p) => (p.defaultValue ? `${p.name} = ${emitExpr(p.defaultValue)}` : p.name))
            .join(', ');
          lines.push(`${pad()}${m.name}(${params}) ${emitBlock(m.body)},`);
        }
        indent--;
        lines.push(`${pad()}};`);
        lines.push(`${pad()}return __self;`);
        indent--;
        lines.push(`${pad()}}`);
        return lines.join('\n');
      }
      case 'ClassDecl': {
        const ext = node.superClass && !isProtocol(node.superClass) ? ` extends ${node.superClass}` : '';
        const lines = [`class ${node.name}${ext} {`];
        indent++;
        if (node.inits.length > 0) {
          const init = node.inits[0];
          const params = init.params.map((p) => p.name).join(', ');
          lines.push(`${pad()}constructor(${params}) {`);
          indent++;
          for (const f of node.fields) {
            if (f.init) lines.push(`${pad()}this.${f.name} = ${emitExpr(f.init)};`);
          }
          lines.push(emitBlock(init.body, false));
          indent--;
          lines.push(`${pad()}}`);
        } else {
          lines.push(`${pad()}constructor(__args = {}) {`);
          indent++;
          for (const f of node.fields) {
            const def = f.init ? emitExpr(f.init) : 'null';
            lines.push(`${pad()}this.${f.name} = __args.${f.name} !== undefined ? __args.${f.name} : ${def};`);
          }
          indent--;
          lines.push(`${pad()}}`);
        }
        for (const m of node.methods) {
          const params = m.params
            .map((p) => (p.defaultValue ? `${p.name} = ${emitExpr(p.defaultValue)}` : p.name))
            .join(', ');
          lines.push(`${pad()}${m.name}(${params}) ${emitBlock(m.body)}`);
        }
        indent--;
        lines.push(`${pad()}}`);
        return lines.join('\n');
      }
      case 'EnumDecl': {
        const entries = node.cases.map((c) => {
          const val = c.rawValue ? emitExpr(c.rawValue) : JSON.stringify(c.name);
          return `${c.name}: ${val}`;
        });
        return `const ${node.name} = Object.freeze({ ${entries.join(', ')} });`;
      }
      case 'ProtocolDecl': {
        return `// niyam (protocol) ${node.name}`;
      }
      case 'PardaDecl': {
        return emitParda(node);
      }
      case 'ServerDecl': {
        return emitServer(node);
      }
      case 'DeferStmt':
        return `/* aakhir (defer) */ (() => ${emitBlock(node.body)})();`;
      case 'GuardStmt':
        return `if (!(${emitExpr(node.condition)})) ${emitBlock(node.elseBlock)}`;
      case 'ReturnStmt':
        return node.value ? `return ${emitExpr(node.value)};` : 'return;';
      case 'IfStmt': {
        let out = `if (${emitExpr(node.condition)}) ${emitBlock(node.consequent)}`;
        if (node.alternate) {
          out += node.alternate.type === 'IfStmt'
            ? ` else ${emitStmt(node.alternate)}`
            : ` else ${emitBlock(node.alternate)}`;
        }
        return out;
      }
      case 'SwitchStmt': {
        const lines = [`switch (${emitExpr(node.discriminant)}) {`];
        indent++;
        for (const c of node.cases) {
          lines.push(`${pad()}case ${emitExpr(c.pattern)}: {`);
          indent++;
          for (const s of c.body.statements) lines.push(`${pad()}${emitStmt(s)}`);
          lines.push(`${pad()}break;`);
          indent--;
          lines.push(`${pad()}}`);
        }
        if (node.defaultCase) {
          lines.push(`${pad()}default: {`);
          indent++;
          for (const s of node.defaultCase.statements) lines.push(`${pad()}${emitStmt(s)}`);
          indent--;
          lines.push(`${pad()}}`);
        }
        indent--;
        lines.push(`${pad()}}`);
        return lines.join('\n');
      }
      case 'ForInStmt': {
        return `for (const ${node.item} of ${emitExpr(node.iterable)}) ${emitBlock(node.body)}`;
      }
      case 'WhileStmt':
        return `while (${emitExpr(node.condition)}) ${emitBlock(node.body)}`;
      case 'BreakStmt':
        return 'break;';
      case 'ContinueStmt':
        return 'continue;';
      case 'TryCatchStmt': {
        return `try ${emitBlock(node.tryBlock)} catch (${node.catchParam}) ${emitBlock(node.catchBlock)}`;
      }
      case 'ThrowStmt':
        return `throw ${emitExpr(node.value)};`;
      case 'ExprStmt':
        return `${emitExpr(node.expr)};`;
      default:
        throw new Error(`Unsupported AST node in JS codegen: ${node.type}`);
    }
  }

  function isProtocol(name) {
    return ast.body.some((s) => s.type === 'ProtocolDecl' && s.name === name);
  }

  function emitParda(node) {
    const lines = [];
    lines.push(`function ${node.name}(__mountEl) {`);
    indent++;
    for (const f of node.stateFields) {
      const init = f.init ? emitExpr(f.init) : 'null';
      lines.push(`${pad()}let ${f.name} = ${init};`);
    }
    lines.push(`${pad()}function __render() {`);
    indent++;
    lines.push(`${pad()}const __root = __boliUI.root(__mountEl);`);
    if (node.body) {
      for (const s of node.body.statements) {
        lines.push(`${pad()}${emitUIStmt(s)}`);
      }
    }
    lines.push(`${pad()}return __root;`);
    indent--;
    lines.push(`${pad()}}`);
    lines.push(`${pad()}const __rerun = () => { if (__mountEl) { __mountEl.innerHTML = ''; __mountEl.appendChild(__render()); } };`);
    lines.push(`${pad()}__boliUI.setRerun(__rerun);`);
    lines.push(`${pad()}if (__mountEl) __rerun();`);
    lines.push(`${pad()}return { render: __render };`);
    indent--;
    lines.push(`${pad()}}`);
    return lines.join('\n');
  }

  const UI_NODES = [
    'uparNeeche', 'aajuBaju', 'dabba', 'text', 'button', 'input',
    'container', 'navbar', 'hero', 'tabRow', 'codeWindow', 'grid',
    'card', 'section', 'footer', 'badge', 'title', 'heading',
    'subtitle', 'codeBlock', 'link', 'tabButton',
  ];

  function emitUIStmt(stmt) {
    if (stmt.type === 'ExprStmt' && stmt.expr.type === 'CallExpr' && stmt.expr.callee.type === 'Identifier') {
      const name = stmt.expr.callee.name;
      if (UI_NODES.includes(name)) {
        return `__boliUI.append(${emitUIExpr(stmt.expr)});`;
      }
    }
    return emitStmt(stmt);
  }

  function emitUIExpr(expr) {
    if (expr.type === 'CallExpr' && expr.callee.type === 'Identifier') {
      const name = expr.callee.name;
      const containerNodes = ['uparNeeche', 'aajuBaju', 'dabba', 'container', 'hero', 'tabRow', 'codeWindow', 'grid', 'card', 'section', 'footer'];
      if (containerNodes.includes(name)) {
        const children = expr.trailingClosure
          ? expr.trailingClosure.body.statements.map((s) =>
              s.type === 'ExprStmt' ? emitUIExpr(s.expr) : `(() => { ${emitStmt(s)} })()`
            ).join(', ')
          : '';
        return `__boliUI.${name}([${children}])`;
      }
      if (name === 'navbar') {
        const brand = expr.args[0] ? emitExpr(expr.args[0].value) : '"Chai"';
        const ext = expr.args[1] ? emitExpr(expr.args[1].value) : '".chai"';
        const children = expr.trailingClosure
          ? expr.trailingClosure.body.statements.map((s) =>
              s.type === 'ExprStmt' ? emitUIExpr(s.expr) : `(() => { ${emitStmt(s)} })()`
            ).join(', ')
          : '';
        return `__boliUI.navbar(${brand}, ${ext}, [${children}])`;
      }
      if (['text', 'badge', 'title', 'heading', 'subtitle', 'codeBlock'].includes(name)) {
        const arg = expr.args[0] ? emitExpr(expr.args[0].value) : '""';
        return `__boliUI.${name}(${arg})`;
      }
      if (name === 'link') {
        const label = expr.args[0] ? emitExpr(expr.args[0].value) : '""';
        const href = expr.args[1] ? emitExpr(expr.args[1].value) : '"#"';
        return `__boliUI.link(${label}, ${href})`;
      }
      if (name === 'tabButton') {
        const label = expr.args[0] ? emitExpr(expr.args[0].value) : '"Tab"';
        const active = expr.args[1] ? emitExpr(expr.args[1].value) : 'false';
        const handler = expr.trailingClosure
          ? `() => { ${expr.trailingClosure.body.statements.map(emitStmt).join(' ')} __boliUI.triggerRerun(); }`
          : '() => {}';
        return `__boliUI.tabButton(${label}, ${active}, ${handler})`;
      }
      if (name === 'button') {
        const label = expr.args[0] ? emitExpr(expr.args[0].value) : '"Button"';
        const variant = expr.args[1] ? emitExpr(expr.args[1].value) : '"primary"';
        const handler = expr.trailingClosure
          ? `() => { ${expr.trailingClosure.body.statements.map(emitStmt).join(' ')} __boliUI.triggerRerun(); }`
          : '() => {}';
        return `__boliUI.button(${label}, ${handler}, ${variant})`;
      }
    }
    return emitExpr(expr);
  }

  function emitServer(node) {
    const lines = [];
    lines.push(`(async () => {`);
    indent++;
    lines.push(`${pad()}const http = await import('node:http');`);
    lines.push(`${pad()}const __port = ${emitExpr(node.port)};`);
    lines.push(`${pad()}const __server = http.createServer(async (req, res) => {`);
    indent++;
    lines.push(`${pad()}const __url = new URL(req.url, 'http://localhost:' + __port);`);
    lines.push(`${pad()}const __req = { method: req.method, path: __url.pathname, query: Object.fromEntries(__url.searchParams) };`);
    lines.push(`${pad()}res.setHeader('Content-Type', 'application/json; charset=utf-8');`);
    for (const r of node.routes) {
      lines.push(`${pad()}if (req.method === ${JSON.stringify(r.method)} && __url.pathname === ${JSON.stringify(r.path)}) {`);
      indent++;
      lines.push(`${pad()}const ${r.paramName} = __req;`);
      lines.push(`${pad()}const __result = await (async () => ${emitBlock(r.body)})();`);
      lines.push(`${pad()}res.end(typeof __result === 'string' ? __result : JSON.stringify(__result));`);
      lines.push(`${pad()}return;`);
      indent--;
      lines.push(`${pad()}}`);
    }
    lines.push(`${pad()}res.statusCode = 404;`);
    lines.push(`${pad()}res.end(JSON.stringify({ error: 'Rasta nahi mila!' }));`);
    indent--;
    lines.push(`${pad()}});`);
    lines.push(`${pad()}__server.listen(__port, () => console.log('Chai server chal raha hai: http://localhost:' + __port));`);
    lines.push(`${pad()}async function puchho(prompt) {`);
    lines.push(`${pad()}  const key = process.env.GEMINI_API_KEY;`);
    lines.push(`${pad()}  if (!key) return '[Set GEMINI_API_KEY] ' + prompt;`);
    lines.push(`${pad()}  const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + key;`);
    lines.push(`${pad()}  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ parts: [{ text: String(prompt) }] }] }) });`);
    lines.push(`${pad()}  const d = await r.json();`);
    lines.push(`${pad()}  return d?.candidates?.[0]?.content?.parts?.[0]?.text ?? 'No reply';`);
    lines.push(`${pad()}}`);
    indent--;
    lines.push(`${pad()}})();`);
    return lines.join('\n');
  }

  function emitExpr(node) {
    switch (node.type) {
      case 'Literal':
        if (node.kind === 'string') return JSON.stringify(node.value);
        if (node.kind === 'null') return 'null';
        return String(node.value);
      case 'Identifier':
        return node.name;
      case 'SelfExpr':
        return '__self';
      case 'InterpString': {
        const inner = node.parts
          .map((p) =>
            p.type === 'Literal' && p.kind === 'string'
              ? p.value.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${')
              : `\${${emitExpr(p)}}`
          )
          .join('');
        return '`' + inner + '`';
      }
      case 'BinaryExpr':
        return `(${emitExpr(node.left)} ${node.op} ${emitExpr(node.right)})`;
      case 'UnaryExpr':
        return `${node.op}${emitExpr(node.operand)}`;
      case 'AwaitExpr':
        return `(await ${emitExpr(node.expr)})`;
      case 'AssignExpr':
        return `${emitExpr(node.target)} ${node.op} ${emitExpr(node.value)}`;
      case 'MemberExpr':
        return `${emitExpr(node.object)}${node.optional ? '?.' : '.'}${node.property}`;
      case 'IndexExpr':
        return `${emitExpr(node.object)}[${emitExpr(node.index)}]`;
      case 'RangeExpr':
        return `__boliRange(${emitExpr(node.start)}, ${emitExpr(node.end)}, ${node.inclusive})`;
      case 'ArrayLiteral':
        return `[${node.elements.map(emitExpr).join(', ')}]`;
      case 'MapLiteral': {
        const pairs = node.entries.map((e) => {
          const k = e.key.type === 'Literal' && e.key.kind === 'string'
            ? JSON.stringify(e.key.value)
            : `[${emitExpr(e.key)}]`;
          return `${k}: ${emitExpr(e.value)}`;
        });
        return `{ ${pairs.join(', ')} }`;
      }
      case 'ClosureExpr': {
        const params = node.params.join(', ');
        return `(${params}) => ${emitBlock(node.body)}`;
      }
      case 'CallExpr': {
        // Built-in likho() -> print
        if (node.callee.type === 'Identifier' && node.callee.name === 'likho') {
          const args = node.args.map((a) => emitExpr(a.value)).join(', ');
          return `likho(${args})`;
        }
        // Check if calling a model constructor with named arguments
        if (node.callee.type === 'Identifier' && knownModels.has(node.callee.name)) {
          const hasLabels = node.args.some((a) => a.label !== null);
          if (hasLabels) {
            const obj = node.args.map((a) => `${a.label}: ${emitExpr(a.value)}`).join(', ');
            return `${node.callee.name}({ ${obj} })`;
          }
          const fields = knownModels.get(node.callee.name);
          const obj = node.args.map((a, idx) => `${fields[idx]}: ${emitExpr(a.value)}`).join(', ');
          return `${node.callee.name}({ ${obj} })`;
        }
        // Normal function call (supports Swift-style named args by ordering or positional)
        let callArgs = [];
        if (node.callee.type === 'Identifier' && knownFuncs.has(node.callee.name)) {
          const paramNames = knownFuncs.get(node.callee.name);
          const hasLabels = node.args.some((a) => a.label !== null);
          if (hasLabels) {
            const map = new Map(node.args.map((a) => [a.label, a.value]));
            callArgs = paramNames.map((p) => (map.has(p) ? emitExpr(map.get(p)) : 'undefined'));
          } else {
            callArgs = node.args.map((a) => emitExpr(a.value));
          }
        } else {
          callArgs = node.args.map((a) => emitExpr(a.value));
        }
        if (node.trailingClosure) {
          callArgs.push(emitExpr(node.trailingClosure));
        }
        return `${emitExpr(node.callee)}(${callArgs.join(', ')})`;
      }
      default:
        throw new Error(`Unsupported expr node in JS codegen: ${node.type}`);
    }
  }

  return emitProgram(ast);
}

function getJSRuntime(mode) {
  const base = `// Chai Runtime v0.1
function likho(...args) {
  if (typeof globalThis.__boliPrint === 'function') {
    globalThis.__boliPrint(args.map(a => typeof a === 'object' && a !== null ? JSON.stringify(a) : String(a)).join(' '));
  } else {
    console.log(...args);
  }
}
function __boliRange(start, end, inclusive) {
  const out = [];
  for (let i = start; inclusive ? i <= end : i < end; i++) out.push(i);
  return out;
}`;
  if (mode === 'browser') {
    return `${base}
const __boliUI = {
  __rerun: null,
  __container: null,
  setRerun(fn) { this.__rerun = fn; },
  triggerRerun() { if (this.__rerun) this.__rerun(); },
  root(el) { this.__container = el; return document.createDocumentFragment(); },
  append(node) { if (this.__container && node) this.__container.appendChild(node); },
  __el(tag, cls, children) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (children) children.filter(Boolean).forEach(c => el.appendChild(c));
    return el;
  },
  container(children) { return this.__el('div', 'chai-container', children); },
  navbar(brand, ext, children) {
    const nav = this.__el('nav', 'chai-nav');
    const logo = this.__el('a', 'chai-logo');
    logo.href = 'index.html';
    logo.textContent = String(brand);
    const span = document.createElement('span');
    span.textContent = String(ext);
    logo.appendChild(span);
    const links = this.__el('div', 'chai-nav-links', children);
    nav.appendChild(logo);
    nav.appendChild(links);
    return nav;
  },
  hero(children) { return this.__el('section', 'chai-hero', children); },
  section(children) { return this.__el('section', 'chai-section', children); },
  footer(children) { return this.__el('footer', 'chai-footer', children); },
  tabRow(children) { return this.__el('div', 'chai-tabs', children); },
  codeWindow(children) { return this.__el('div', 'chai-code-window', children); },
  grid(children) { return this.__el('div', 'chai-grid', children); },
  card(children) { return this.__el('div', 'chai-card', children); },
  uparNeeche(children) { return this.__el('div', 'chai-vstack', children); },
  aajuBaju(children) { return this.__el('div', 'chai-hstack', children); },
  dabba(children) { return this.__el('div', 'chai-card', children); },
  badge(content) {
    const el = this.__el('div', 'chai-eyebrow');
    el.textContent = String(content);
    return el;
  },
  title(content) {
    const el = this.__el('h1', 'chai-title');
    el.textContent = String(content);
    return el;
  },
  heading(content) {
    const el = this.__el('h2', 'chai-heading');
    el.textContent = String(content);
    return el;
  },
  subtitle(content) {
    const el = this.__el('p', 'chai-subtitle');
    el.textContent = String(content);
    return el;
  },
  text(content) {
    const el = this.__el('p', 'chai-text');
    el.textContent = String(content);
    return el;
  },
  codeBlock(content) {
    const pre = this.__el('pre', 'chai-pre');
    pre.textContent = String(content);
    return pre;
  },
  link(label, href) {
    const a = this.__el('a', 'chai-link');
    a.href = String(href);
    a.textContent = String(label);
    return a;
  },
  tabButton(label, isActive, onClick) {
    const b = this.__el('button', isActive ? 'chai-tab active' : 'chai-tab');
    b.type = 'button';
    b.textContent = String(label);
    b.addEventListener('click', onClick);
    return b;
  },
  button(label, onClick, variant = 'primary') {
    const b = this.__el('button', variant === 'secondary' ? 'chai-btn chai-btn-secondary' : 'chai-btn chai-btn-primary');
    b.type = 'button';
    b.textContent = String(label);
    b.addEventListener('click', onClick);
    return b;
  }
};`;
  }
  return base;
}
