import { TYPE_MAP } from '../tokens.js';

// Idiomatic Swift & SwiftUI code generator for Boli (iOS / macOS)

export function generateSwift(ast) {
  let indent = 0;
  const pad = () => '    '.repeat(indent);
  const hasUI = ast.body.some((s) => s.type === 'PardaDecl');
  const hasThrow = JSON.stringify(ast).includes('"ThrowStmt"');

  function mapType(t) {
    if (!t) return null;
    const isOpt = t.endsWith('?');
    const base = isOpt ? t.slice(0, -1) : t;
    const mapped = TYPE_MAP.swift[base] ?? base;
    return isOpt ? `${mapped}?` : mapped;
  }

  function emitProgram(program) {
    const lines = [];
    lines.push('// Generated from Chai (.chai) -> Swift (Native ARC + Concurrency + GCD)');
    lines.push('import Foundation');
    lines.push('import Dispatch');
    if (hasUI) lines.push('import SwiftUI');
    if (hasThrow) {
      lines.push('');
      lines.push('struct ChaiError: Error, CustomStringConvertible {');
      lines.push('    let message: String');
      lines.push('    var description: String { message }');
      lines.push('}');
    }
    lines.push('');
    for (const stmt of program.body) {
      lines.push(emitStmt(stmt));
    }
    return lines.join('\n');
  }

  function emitBlock(block) {
    indent++;
    const inner = block.statements.map((s) => pad() + emitStmt(s)).join('\n');
    indent--;
    if (!inner.trim()) return '{}';
    return `{\n${inner}\n${pad()}}`;
  }

  function emitStmt(node) {
    switch (node.type) {
      case 'VarDecl': {
        const own = node.ownership ? `${node.ownership} ` : '';
        const kw = node.mutable ? 'var' : 'let';
        const typ = node.typeAnnotation ? `: ${mapType(node.typeAnnotation)}` : '';
        const init = node.init ? ` = ${emitExpr(node.init)}` : '';
        return `${own}${kw} ${node.name}${typ}${init}`;
      }
      case 'FuncDecl': {
        const params = node.params
          .map((p) => {
            const typ = p.typeAnnotation ? mapType(p.typeAnnotation) : 'Any';
            const def = p.defaultValue ? ` = ${emitExpr(p.defaultValue)}` : '';
            return `${p.name}: ${typ}${def}`;
          })
          .join(', ');
        const ret = node.returnType ? ` -> ${mapType(node.returnType)}` : '';
        const asyncKw = node.isAsync ? ' async' : '';
        return `func ${node.name}(${params})${asyncKw}${ret} ${emitBlock(node.body)}`;
      }
      case 'ModelDecl': {
        const conf = node.conformances.length ? `: ${node.conformances.join(', ')}` : '';
        const lines = [`struct ${node.name}${conf} {`];
        indent++;
        for (const f of node.fields) lines.push(`${pad()}${emitStmt(f)}`);
        for (const i of node.inits) {
          const params = i.params.map((p) => `${p.name}: ${mapType(p.typeAnnotation) ?? 'Any'}`).join(', ');
          lines.push(`${pad()}init(${params}) ${emitBlock(i.body)}`);
        }
        for (const m of node.methods) lines.push(`${pad()}${emitStmt(m)}`);
        indent--;
        lines.push(`${pad()}}`);
        return lines.join('\n');
      }
      case 'ClassDecl': {
        const supers = [];
        if (node.superClass) supers.push(node.superClass);
        supers.push(...node.conformances);
        const conf = supers.length ? `: ${supers.join(', ')}` : '';
        const lines = [`class ${node.name}${conf} {`];
        indent++;
        for (const f of node.fields) lines.push(`${pad()}${emitStmt(f)}`);
        for (const i of node.inits) {
          const params = i.params.map((p) => `${p.name}: ${mapType(p.typeAnnotation) ?? 'Any'}`).join(', ');
          lines.push(`${pad()}init(${params}) ${emitBlock(i.body)}`);
        }
        for (const m of node.methods) lines.push(`${pad()}${emitStmt(m)}`);
        indent--;
        lines.push(`${pad()}}`);
        return lines.join('\n');
      }
      case 'EnumDecl': {
        const hasRaw = node.cases.some((c) => c.rawValue !== null);
        const raw = hasRaw ? ': String' : '';
        const lines = [`enum ${node.name}${raw} {`];
        indent++;
        for (const c of node.cases) {
          const val = c.rawValue ? ` = ${emitExpr(c.rawValue)}` : '';
          lines.push(`${pad()}case ${c.name}${val}`);
        }
        indent--;
        lines.push(`${pad()}}`);
        return lines.join('\n');
      }
      case 'ProtocolDecl': {
        const lines = [`protocol ${node.name} {`];
        indent++;
        for (const r of node.requirements) {
          const params = r.params.map((p) => `${p.name}: ${mapType(p.typeAnnotation) ?? 'Any'}`).join(', ');
          const ret = r.returnType ? ` -> ${mapType(r.returnType)}` : '';
          lines.push(`${pad()}func ${r.name}(${params})${ret}`);
        }
        indent--;
        lines.push(`${pad()}}`);
        return lines.join('\n');
      }
      case 'PardaDecl': {
        const lines = [`struct ${node.name}: View {`];
        indent++;
        for (const f of node.stateFields) {
          const attr = f.mutable ? '@State private var' : 'let';
          const typ = f.typeAnnotation ? `: ${mapType(f.typeAnnotation)}` : '';
          const init = f.init ? ` = ${emitExpr(f.init)}` : '';
          lines.push(`${pad()}${attr} ${f.name}${typ}${init}`);
        }
        lines.push(`${pad()}var body: some View {`);
        indent++;
        if (node.body) {
          for (const s of node.body.statements) {
            lines.push(`${pad()}${emitUIStmt(s)}`);
          }
        }
        indent--;
        lines.push(`${pad()}}`);
        indent--;
        lines.push(`${pad()}}`);
        return lines.join('\n');
      }
      case 'DeferStmt':
        return `defer ${emitBlock(node.body)}`;
      case 'GuardStmt':
        return `guard ${emitExpr(node.condition)} else ${emitBlock(node.elseBlock)}`;
      case 'ReturnStmt':
        return node.value ? `return ${emitExpr(node.value)}` : 'return';
      case 'IfStmt': {
        let out = `if ${emitExpr(node.condition)} ${emitBlock(node.consequent)}`;
        if (node.alternate) {
          out += node.alternate.type === 'IfStmt'
            ? ` else ${emitStmt(node.alternate)}`
            : ` else ${emitBlock(node.alternate)}`;
        }
        return out;
      }
      case 'SwitchStmt': {
        const lines = [`switch ${emitExpr(node.discriminant)} {`];
        for (const c of node.cases) {
          lines.push(`${pad()}case ${emitExpr(c.pattern)}:`);
          indent++;
          for (const s of c.body.statements) lines.push(`${pad()}${emitStmt(s)}`);
          indent--;
        }
        if (node.defaultCase) {
          lines.push(`${pad()}default:`);
          indent++;
          for (const s of node.defaultCase.statements) lines.push(`${pad()}${emitStmt(s)}`);
          indent--;
        }
        lines.push(`${pad()}}`);
        return lines.join('\n');
      }
      case 'ForInStmt':
        return `for ${node.item} in ${emitExpr(node.iterable)} ${emitBlock(node.body)}`;
      case 'WhileStmt':
        return `while ${emitExpr(node.condition)} ${emitBlock(node.body)}`;
      case 'BreakStmt':
        return 'break';
      case 'ContinueStmt':
        return 'continue';
      case 'TryCatchStmt': {
        return `do ${emitBlock(node.tryBlock)} catch let ${node.catchParam} ${emitBlock(node.catchBlock)}`;
      }
      case 'ThrowStmt':
        return `throw ChaiError(message: String(describing: ${emitExpr(node.value)}))`;
      case 'ServerDecl':
        return `// Note: server block targets Node.js/backend runtime (port ${emitExpr(node.port)})`;
      case 'ExprStmt':
        return emitExpr(node.expr);
      default:
        return `// unsupported: ${node.type}`;
    }
  }

  function emitUIStmt(stmt) {
    if (stmt.type === 'ExprStmt') return emitUIExpr(stmt.expr);
    return emitStmt(stmt);
  }

  function emitUIExpr(expr) {
    if (expr.type === 'CallExpr' && expr.callee.type === 'Identifier') {
      const name = expr.callee.name;
      const arg = (i, def = '""') => (expr.args[i] ? emitExpr(expr.args[i].value) : def);
      const stackMap = {
        uparNeeche: 'VStack', aajuBaju: 'HStack', dabba: 'VStack',
        container: 'VStack', hero: 'VStack', navbar: 'HStack',
        tabRow: 'HStack', codeWindow: 'VStack', grid: 'LazyVGrid(columns: [GridItem(.adaptive(minimum: 260))])',
        card: 'VStack', section: 'VStack', footer: 'VStack',
        split: 'HStack', zstack: 'ZStack', scroll: 'ScrollView',
      };
      if (stackMap[name]) {
        indent++;
        const inner = expr.trailingClosure
          ? expr.trailingClosure.body.statements.map((s) => `${pad()}${emitUIStmt(s)}`).join('\n')
          : '';
        indent--;
        return `${stackMap[name]} {\n${inner}\n${pad()}}`;
      }
      if (name === 'accordion') {
        indent++;
        const inner = expr.trailingClosure
          ? expr.trailingClosure.body.statements.map((s) => `${pad()}${emitUIStmt(s)}`).join('\n')
          : '';
        indent--;
        return `DisclosureGroup(${arg(0, '"Details"')}) {\n${inner}\n${pad()}}`;
      }
      if (name === 'modal') {
        indent++;
        const inner = expr.trailingClosure
          ? expr.trailingClosure.body.statements.map((s) => `${pad()}${emitUIStmt(s)}`).join('\n')
          : '';
        indent--;
        return `/* modal */\n${pad()}Group {\n${inner}\n${pad()}}`;
      }
      if (['text', 'badge', 'title', 'heading', 'subtitle', 'codeBlock', 'chip', 'callout', 'toast'].includes(name)) {
        const val = name === 'callout' ? arg(1) : arg(0);
        if (name === 'title') return `Text(${val}).font(.largeTitle)`;
        if (name === 'heading') return `Text(${val}).font(.title2)`;
        if (name === 'codeBlock') return `Text(${val}).font(.system(.body, design: .monospaced))`;
        return `Text(${val})`;
      }
      if (name === 'spacer') return 'Spacer()';
      if (name === 'divider') return 'Divider()';
      if (name === 'theme') return `// theme preset: ${arg(0)}`;
      if (name === 'input') return `TextField(${arg(0)}, text: .constant(${arg(1)}))`;
      if (name === 'toggle') return `Toggle(${arg(0)}, isOn: .constant(${arg(1, 'false')}))`;
      if (name === 'slider') return `Slider(value: .constant(Double(${arg(0, '50')})), in: Double(${arg(1, '0')})...Double(${arg(2, '100')}))`;
      if (name === 'progress') return `ProgressView(value: Double(${arg(0, '0')}), total: Double(${arg(1, '100')}))`;
      if (name === 'image') return `AsyncImage(url: URL(string: ${arg(0)}))`;
      if (name === 'icon') return `Image(systemName: ${arg(0, '"cup.and.saucer"')})`;
      if (name === 'avatar') return `Text(${arg(1, '"C"')}).frame(width: ${arg(2, '40')}, height: ${arg(2, '40')}).clipShape(Circle())`;
      if (name === 'select') return `Picker("Select", selection: .constant(${arg(1)})) { EmptyView() }`;
      if (name === 'alert') return `Text(${arg(0)} + ": " + ${arg(1)})`;
      if (name === 'stat') return `VStack { Text(${arg(0)}); Text(${arg(1)}).font(.title) }`;
      if (name === 'emptyState') return `VStack { Text(${arg(0)}).font(.headline); Text(${arg(1)}) }`;
      if (name === 'skeleton') return `ProgressView()`;
      if (name === 'copyButton') return `Button("Copy") { /* copy ${arg(0)} */ }`;
      if (name === 'table') return `/* table(${arg(0)}, ${arg(1)}) */ EmptyView()`;
      if (name === 'breadcrumbs') return `/* breadcrumbs(${arg(0)}) */ EmptyView()`;
      if (name === 'link') {
        return `Link(${arg(0)}, destination: URL(string: ${arg(1, '"https://github.com/shubhransh-gupta/chai-lang"')})!)`;
      }
      if (name === 'button' || name === 'tabButton') {
        const body = expr.trailingClosure ? emitBlock(expr.trailingClosure.body) : '{}';
        return `Button(${arg(0, '"Button"')}) ${body}`;
      }
    }
    return emitExpr(expr);
  }

  function emitExpr(node) {
    switch (node.type) {
      case 'Literal':
        if (node.kind === 'string') return JSON.stringify(node.value);
        if (node.kind === 'null') return 'nil';
        return String(node.value);
      case 'Identifier':
        return node.name;
      case 'SelfExpr':
        return 'self';
      case 'InterpString': {
        const inner = node.parts
          .map((p) =>
            p.type === 'Literal' && p.kind === 'string'
              ? p.value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')
              : `\\(${emitExpr(p)})`
          )
          .join('');
        return `"${inner}"`;
      }
      case 'BinaryExpr':
        return `(${emitExpr(node.left)} ${node.op} ${emitExpr(node.right)})`;
      case 'UnaryExpr':
        return `${node.op}${emitExpr(node.operand)}`;
      case 'AwaitExpr':
        return `await ${emitExpr(node.expr)}`;
      case 'AssignExpr':
        return `${emitExpr(node.target)} ${node.op} ${emitExpr(node.value)}`;
      case 'MemberExpr':
        return `${emitExpr(node.object)}${node.optional ? '?.' : '.'}${node.property}`;
      case 'IndexExpr':
        return `${emitExpr(node.object)}[${emitExpr(node.index)}]`;
      case 'RangeExpr':
        return `${emitExpr(node.start)}${node.inclusive ? '...' : '..<'}${emitExpr(node.end)}`;
      case 'ArrayLiteral':
        return `[${node.elements.map(emitExpr).join(', ')}]`;
      case 'MapLiteral': {
        if (node.entries.length === 0) return '[:]';
        return `[${node.entries.map((e) => `${emitExpr(e.key)}: ${emitExpr(e.value)}`).join(', ')}]`;
      }
      case 'ClosureExpr': {
        const params = node.params.length ? `${node.params.join(', ')} in ` : '';
        return `{ ${params}${node.body.statements.map(emitStmt).join('; ')} }`;
      }
      case 'CallExpr': {
        const callee = node.callee.type === 'Identifier' && node.callee.name === 'likho'
          ? 'print'
          : emitExpr(node.callee);
        const args = node.args
          .map((a) => (a.label ? `${a.label}: ${emitExpr(a.value)}` : emitExpr(a.value)))
          .join(', ');
        const trailing = node.trailingClosure ? ` ${emitExpr(node.trailingClosure)}` : '';
        return `${callee}(${args})${trailing}`;
      }
      default:
        return `/* unsupported ${node.type} */`;
    }
  }

  return emitProgram(ast);
}
