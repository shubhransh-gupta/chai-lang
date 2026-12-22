import { TYPE_MAP } from '../tokens.js';

// Idiomatic Kotlin & Jetpack Compose code generator for Boli (Android)

export function generateKotlin(ast) {
  let indent = 0;
  const pad = () => '    '.repeat(indent);
  const hasUI = ast.body.some((s) => s.type === 'PardaDecl');

  function mapType(t) {
    if (!t) return null;
    const isOpt = t.endsWith('?');
    const base = isOpt ? t.slice(0, -1) : t;
    const mapped = TYPE_MAP.kotlin[base] ?? base;
    return isOpt ? `${mapped}?` : mapped;
  }

  function emitProgram(program) {
    const lines = [];
    lines.push('// Generated from Chai (.chai) -> Kotlin (Android)');
    if (hasUI) {
      lines.push('import androidx.compose.foundation.layout.*');
      lines.push('import androidx.compose.material3.*');
      lines.push('import androidx.compose.runtime.*');
      lines.push('');
    }
    const topStmts = [];
    const decls = [];
    for (const s of program.body) {
      if (['FuncDecl', 'ModelDecl', 'ClassDecl', 'EnumDecl', 'ProtocolDecl', 'PardaDecl'].includes(s.type)) {
        decls.push(s);
      } else {
        topStmts.push(s);
      }
    }
    for (const d of decls) lines.push(emitStmt(d));
    if (topStmts.length > 0) {
      if (decls.length > 0) lines.push('');
      lines.push('fun main() {');
      indent++;
      for (const s of topStmts) lines.push(`${pad()}${emitStmt(s)}`);
      indent--;
      lines.push('}');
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
        const kw = node.mutable ? 'var' : 'val';
        const typ = node.typeAnnotation ? `: ${mapType(node.typeAnnotation)}` : '';
        const init = node.init ? ` = ${emitExpr(node.init)}` : '';
        return `${kw} ${node.name}${typ}${init}`;
      }
      case 'FuncDecl': {
        const params = node.params
          .map((p) => {
            const typ = p.typeAnnotation ? mapType(p.typeAnnotation) : 'Any';
            const def = p.defaultValue ? ` = ${emitExpr(p.defaultValue)}` : '';
            return `${p.name}: ${typ}${def}`;
          })
          .join(', ');
        const ret = node.returnType ? `: ${mapType(node.returnType)}` : '';
        const susp = node.isAsync ? 'suspend ' : '';
        return `${susp}fun ${node.name}(${params})${ret} ${emitBlock(node.body)}`;
      }
      case 'ModelDecl': {
        const ctorFields = node.fields
          .map((f) => {
            const kw = f.mutable ? 'var' : 'val';
            const typ = f.typeAnnotation ? mapType(f.typeAnnotation) : 'Any';
            const def = f.init ? ` = ${emitExpr(f.init)}` : '';
            return `${kw} ${f.name}: ${typ}${def}`;
          })
          .join(', ');
        const conf = node.conformances.length ? ` : ${node.conformances.join(', ')}` : '';
        if (node.methods.length === 0) {
          return `data class ${node.name}(${ctorFields})${conf}`;
        }
        const lines = [`data class ${node.name}(${ctorFields})${conf} {`];
        indent++;
        for (const m of node.methods) lines.push(`${pad()}${emitStmt(m)}`);
        indent--;
        lines.push(`${pad()}}`);
        return lines.join('\n');
      }
      case 'ClassDecl': {
        const supers = [];
        if (node.superClass) supers.push(node.superClass);
        supers.push(...node.conformances);
        const conf = supers.length ? ` : ${supers.join(', ')}` : '';
        const lines = [`class ${node.name}${conf} {`];
        indent++;
        for (const f of node.fields) lines.push(`${pad()}${emitStmt(f)}`);
        for (const m of node.methods) lines.push(`${pad()}${emitStmt(m)}`);
        indent--;
        lines.push(`${pad()}}`);
        return lines.join('\n');
      }
      case 'EnumDecl': {
        const cases = node.cases.map((c) => c.name).join(', ');
        return `enum class ${node.name} { ${cases} }`;
      }
      case 'ProtocolDecl': {
        const lines = [`interface ${node.name} {`];
        indent++;
        for (const r of node.requirements) {
          const params = r.params.map((p) => `${p.name}: ${mapType(p.typeAnnotation) ?? 'Any'}`).join(', ');
          const ret = r.returnType ? `: ${mapType(r.returnType)}` : '';
          lines.push(`${pad()}fun ${r.name}(${params})${ret}`);
        }
        indent--;
        lines.push(`${pad()}}`);
        return lines.join('\n');
      }
      case 'PardaDecl': {
        const lines = ['@Composable', `fun ${node.name}() {`];
        indent++;
        for (const f of node.stateFields) {
          const init = f.init ? emitExpr(f.init) : 'null';
          if (f.mutable) {
            lines.push(`${pad()}var ${f.name} by remember { mutableStateOf(${init}) }`);
          } else {
            lines.push(`${pad()}val ${f.name} = ${init}`);
          }
        }
        if (node.body) {
          for (const s of node.body.statements) {
            lines.push(`${pad()}${emitUIStmt(s)}`);
          }
        }
        indent--;
        lines.push(`${pad()}}`);
        return lines.join('\n');
      }
      case 'DeferStmt':
        return `// aakhir (defer) runs on scope exit\n${pad()}run ${emitBlock(node.body)}`;
      case 'GuardStmt':
        return `if (!(${emitExpr(node.condition)})) ${emitBlock(node.elseBlock)}`;
      case 'ReturnStmt':
        return node.value ? `return ${emitExpr(node.value)}` : 'return';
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
        const lines = [`when (${emitExpr(node.discriminant)}) {`];
        indent++;
        for (const c of node.cases) {
          lines.push(`${pad()}${emitExpr(c.pattern)} -> ${emitBlock(c.body)}`);
        }
        if (node.defaultCase) {
          lines.push(`${pad()}else -> ${emitBlock(node.defaultCase)}`);
        }
        indent--;
        lines.push(`${pad()}}`);
        return lines.join('\n');
      }
      case 'ForInStmt':
        return `for (${node.item} in ${emitExpr(node.iterable)}) ${emitBlock(node.body)}`;
      case 'WhileStmt':
        return `while (${emitExpr(node.condition)}) ${emitBlock(node.body)}`;
      case 'BreakStmt':
        return 'break';
      case 'ContinueStmt':
        return 'continue';
      case 'TryCatchStmt':
        return `try ${emitBlock(node.tryBlock)} catch (${node.catchParam}: Exception) ${emitBlock(node.catchBlock)}`;
      case 'ThrowStmt':
        return `throw Exception(${emitExpr(node.value)}.toString())`;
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
        uparNeeche: 'Column', aajuBaju: 'Row', dabba: 'Column',
        container: 'Column', hero: 'Column', navbar: 'Row',
        tabRow: 'Row', codeWindow: 'Column', grid: 'Column',
        card: 'Column', section: 'Column', footer: 'Column',
        split: 'Row', zstack: 'Box', scroll: 'Column',
        accordion: 'Column', modal: 'Box',
      };
      if (stackMap[name]) {
        indent++;
        const inner = expr.trailingClosure
          ? expr.trailingClosure.body.statements.map((s) => `${pad()}${emitUIStmt(s)}`).join('\n')
          : '';
        indent--;
        return `${stackMap[name]} {\n${inner}\n${pad()}}`;
      }
      if (['text', 'badge', 'title', 'heading', 'subtitle', 'codeBlock', 'link', 'chip', 'callout', 'toast', 'alert', 'emptyState'].includes(name)) {
        const val = name === 'callout' ? arg(1) : arg(0);
        return `Text(${val})`;
      }
      if (name === 'spacer') return `Spacer(modifier = Modifier.height(${arg(0, '16')}.dp))`;
      if (name === 'divider') return 'HorizontalDivider()';
      if (name === 'theme') return `// theme preset: ${arg(0)}`;
      if (name === 'input') return `OutlinedTextField(value = ${arg(1)}, onValueChange = {}, label = { Text(${arg(0)}) })`;
      if (name === 'toggle') return `Switch(checked = ${arg(1, 'false')}, onCheckedChange = {})`;
      if (name === 'slider') return `Slider(value = ${arg(0, '50')}f, onValueChange = {}, valueRange = ${arg(1, '0')}f..${arg(2, '100')}f)`;
      if (name === 'progress') return `LinearProgressIndicator(progress = { ${arg(0, '0')}f / ${arg(1, '100')}f })`;
      if (name === 'stat') return `Column { Text(${arg(0)}); Text(${arg(1)}) }`;
      if (name === 'avatar') return `Text(${arg(1, '"C"')})`;
      if (name === 'image') return `// image(${arg(0)}, ${arg(1)})`;
      if (name === 'icon') return `// icon(${arg(0)})`;
      if (name === 'select') return `// select(${arg(0)}, ${arg(1)})`;
      if (name === 'skeleton') return `LinearProgressIndicator()`;
      if (name === 'table') return `// table(${arg(0)}, ${arg(1)})`;
      if (name === 'breadcrumbs') return `// breadcrumbs(${arg(0)})`;
      if (name === 'copyButton') return `Button(onClick = {}) { Text("Copy") }`;
      if (name === 'button' || name === 'tabButton') {
        const body = expr.trailingClosure ? emitBlock(expr.trailingClosure.body) : '{}';
        return `Button(onClick = ${body}) { Text(${arg(0, '"Button"')}) }`;
      }
    }
    return emitExpr(expr);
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
        return 'this';
      case 'InterpString': {
        const inner = node.parts
          .map((p) =>
            p.type === 'Literal' && p.kind === 'string'
              ? p.value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\$/g, '\\$')
              : `\${${emitExpr(p)}}`
          )
          .join('');
        return `"${inner}"`;
      }
      case 'BinaryExpr': {
        const op = node.op === '??' ? '?:' : node.op;
        return `(${emitExpr(node.left)} ${op} ${emitExpr(node.right)})`;
      }
      case 'UnaryExpr':
        return `${node.op}${emitExpr(node.operand)}`;
      case 'AwaitExpr':
        return emitExpr(node.expr);
      case 'AssignExpr':
        return `${emitExpr(node.target)} ${node.op} ${emitExpr(node.value)}`;
      case 'MemberExpr':
        return `${emitExpr(node.object)}${node.optional ? '?.' : '.'}${node.property}`;
      case 'IndexExpr':
        return `${emitExpr(node.object)}[${emitExpr(node.index)}]`;
      case 'RangeExpr':
        return `${emitExpr(node.start)}${node.inclusive ? '..' : ' until '}${emitExpr(node.end)}`;
      case 'ArrayLiteral':
        return `listOf(${node.elements.map(emitExpr).join(', ')})`;
      case 'MapLiteral':
        return `mapOf(${node.entries.map((e) => `${emitExpr(e.key)} to ${emitExpr(e.value)}`).join(', ')})`;
      case 'ClosureExpr': {
        const params = node.params.length ? `${node.params.join(', ')} -> ` : '';
        return `{ ${params}${node.body.statements.map(emitStmt).join('; ')} }`;
      }
      case 'CallExpr': {
        const callee = node.callee.type === 'Identifier' && node.callee.name === 'likho'
          ? 'println'
          : emitExpr(node.callee);
        const args = node.args
          .map((a) => (a.label ? `${a.label} = ${emitExpr(a.value)}` : emitExpr(a.value)))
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
