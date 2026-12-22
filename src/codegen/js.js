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

  function emitUIStmt(stmt) {
    if (stmt.type === 'ExprStmt' && stmt.expr.type === 'CallExpr' && stmt.expr.callee.type === 'Identifier') {
      const name = stmt.expr.callee.name;
      if (['uparNeeche', 'aajuBaju', 'dabba', 'text', 'button', 'input'].includes(name)) {
        return `__boliUI.append(${emitUIExpr(stmt.expr)});`;
      }
    }
    return emitStmt(stmt);
  }

  function emitUIExpr(expr) {
    if (expr.type === 'CallExpr' && expr.callee.type === 'Identifier') {
      const name = expr.callee.name;
      if (name === 'uparNeeche' || name === 'aajuBaju' || name === 'dabba') {
        const children = expr.trailingClosure
          ? expr.trailingClosure.body.statements.map((s) =>
              s.type === 'ExprStmt' ? emitUIExpr(s.expr) : `(() => { ${emitStmt(s)} })()`
            ).join(', ')
          : '';
        return `__boliUI.${name}([${children}])`;
      }
      if (name === 'text') {
        const arg = expr.args[0] ? emitExpr(expr.args[0].value) : '""';
        return `__boliUI.text(${arg})`;
      }
      if (name === 'button') {
        const label = expr.args[0] ? emitExpr(expr.args[0].value) : '"Button"';
        const handler = expr.trailingClosure
          ? `() => { ${expr.trailingClosure.body.statements.map(emitStmt).join(' ')} __boliUI.triggerRerun(); }`
          : '() => {}';
        return `__boliUI.button(${label}, ${handler})`;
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
  uparNeeche(children) {
    const d = document.createElement('div');
    d.style.display = 'flex'; d.style.flexDirection = 'column'; d.style.gap = '12px'; d.style.alignItems = 'center';
    children.filter(Boolean).forEach(c => d.appendChild(c));
    return d;
  },
  aajuBaju(children) {
    const d = document.createElement('div');
    d.style.display = 'flex'; d.style.flexDirection = 'row'; d.style.gap = '12px'; d.style.alignItems = 'center';
    children.filter(Boolean).forEach(c => d.appendChild(c));
    return d;
  },
  dabba(children) {
    const d = document.createElement('div');
    d.style.padding = '16px'; d.style.borderRadius = '12px'; d.style.background = 'rgba(255,255,255,0.06)';
    children.filter(Boolean).forEach(c => d.appendChild(c));
    return d;
  },
  text(content) {
    const p = document.createElement('p');
    p.textContent = String(content);
    p.style.margin = '0'; p.style.fontSize = '18px';
    return p;
  },
  button(label, onClick) {
    const b = document.createElement('button');
    b.textContent = String(label);
    b.style.padding = '10px 20px'; b.style.borderRadius = '10px'; b.style.border = 'none';
    b.style.background = '#ff6b35'; b.style.color = '#fff'; b.style.fontWeight = '600'; b.style.cursor = 'pointer';
    b.addEventListener('click', onClick);
    return b;
  }
};`;
  }
  return base;
}
