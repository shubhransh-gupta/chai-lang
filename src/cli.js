#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { compile } from './index.js';
import { runAgentSpec } from './agent/runner.js';
import { scaffoldProject } from './templates.js';

const args = process.argv.slice(2);
const command = args[0];

function printHelp() {
  console.log(`
Chai v0.2.0 — Compiled Everyday Hinglish Language
ARC • GCD & Concurrency • Optionals • Declarative UI • Agent .md Specs • iOS • Android • Web • Backend

Usage:
  chai run <file.chai>                              Run a Chai file directly
  chai compile <file.chai> [-o <binary>]            Compile to a native binary
  chai build <file.chai> --target <t> [-o <out>]    Compile to target language
  chai ship <file.chai> [-o <dir>]                  One command: ship Web + iOS + Android + JS at once
  chai agent <spec.md> [-o <dir>]                   Generate .chai & targets from a feature .md spec
  chai init <ios|android> <dir> [file.chai]         Scaffold a runnable iOS or Android app project
  chai check <file.chai>                            Syntax-check a Chai file
  chai help                                         Show this help

Targets (--target / -t):
  native    Native machine-code binary (real ARC, GCD, concurrency)
  swift     SwiftUI / iOS source code
  kotlin    Jetpack Compose / Android source code
  html      Standalone interactive HTML page
  js        JavaScript (Node.js / Browser)
  backend   Node.js HTTP server (for server / rasta blocks)
  ast       Parsed JSON Abstract Syntax Tree

Examples:
  chai run examples/hello.chai
  chai compile examples/concurrency.chai -o dist/concurrency
  chai agent specs/profile-screen.md -o generated/profile
  chai init ios samples/ios-chai-counter examples/chai-counter.chai
  chai init android samples/android-chai-counter examples/chai-counter.chai
`);
}

function getFlag(names) {
  for (let i = 0; i < args.length; i++) {
    if (names.includes(args[i]) && args[i + 1]) return args[i + 1];
  }
  return null;
}

function readSource(filePath) {
  if (!filePath) {
    console.error('Error: Please provide a .chai file path.');
    process.exit(1);
  }
  const resolved = path.resolve(filePath);
  if (!fs.existsSync(resolved)) {
    console.error(`Error: File not found: ${resolved}`);
    process.exit(1);
  }
  return { resolved, source: fs.readFileSync(resolved, 'utf8') };
}

function compileNative(source, filePath, outPath) {
  const swiftCode = compile(source, 'swift');
  const tmpSwift = path.join(os.tmpdir(), `chai_${Date.now()}.swift`);
  const baseName = path.basename(filePath, path.extname(filePath));
  const absOut = path.resolve(outPath ?? path.join('dist', baseName));
  fs.mkdirSync(path.dirname(absOut), { recursive: true });
  fs.writeFileSync(tmpSwift, swiftCode, 'utf8');
  try {
    execFileSync('swiftc', ['-O', tmpSwift, '-o', absOut], { stdio: 'inherit' });
    console.log(`Ban gaya! Native binary compiled to ${absOut}`);
  } finally {
    if (fs.existsSync(tmpSwift)) fs.unlinkSync(tmpSwift);
  }
}

try {
  if (!command || command === 'help' || command === '--help' || command === '-h') {
    printHelp();
    process.exit(0);
  }

  if (command === 'ship') {
    const { resolved, source } = readSource(args[1]);
    const outRoot = path.resolve(getFlag(['--out', '-o']) ?? 'dist');
    const name = path.basename(resolved, path.extname(resolved));
    const ast = compile(source, 'ast');
    const screen = ast.body.find((s) => s.type === 'PardaDecl')?.name ?? name;

    const webDir = path.join(outRoot, 'web');
    const iosDir = path.join(outRoot, 'ios');
    const androidDir = path.join(outRoot, 'android');
    const jsDir = path.join(outRoot, 'js');
    [webDir, iosDir, androidDir, jsDir].forEach((d) => fs.mkdirSync(d, { recursive: true }));

    fs.writeFileSync(path.join(webDir, 'index.html'), compile(source, 'html', { title: name, mode: 'browser' }), 'utf8');
    fs.writeFileSync(path.join(iosDir, `${screen}.swift`), compile(source, 'swift'), 'utf8');
    fs.writeFileSync(path.join(androidDir, `${screen}.kt`), compile(source, 'kotlin'), 'utf8');
    fs.writeFileSync(path.join(jsDir, `${name}.js`), compile(source, 'js', { mode: 'script' }), 'utf8');

    console.log(`Shipped ${path.basename(resolved)} to all platforms -> ${outRoot}`);
    console.log(`  Web (secured HTML):   ${path.join(webDir, 'index.html')}`);
    console.log(`  iOS (SwiftUI):        ${path.join(iosDir, `${screen}.swift`)}`);
    console.log(`  Android (Compose):    ${path.join(androidDir, `${screen}.kt`)}`);
    console.log(`  JS (Runtime):         ${path.join(jsDir, `${name}.js`)}`);
    process.exit(0);
  }

  if (command === 'agent') {
    const specFile = args[1];
    if (!specFile) {
      console.error('Error: Please provide a .md spec file path.');
      process.exit(1);
    }
    const outDir = getFlag(['--out', '-o']) ?? 'generated';
    const { spec, written } = await runAgentSpec(specFile, outDir);
    console.log(`Agent completed [${spec.classification}] "${spec.title}" ->`);
    for (const f of written) console.log(`  - ${f}`);
    process.exit(0);
  }

  if (command === 'init') {
    const platform = args[1];
    const dir = args[2];
    const chaiFile = args[3] ?? null;
    if (!platform || !dir) {
      console.error('Usage: chai init <ios|android> <dir> [file.chai]');
      process.exit(1);
    }
    const res = scaffoldProject(platform, dir, chaiFile);
    console.log(`Ban gaya! ${res.platform.toUpperCase()} app scaffolded at ${res.dir} (screen: ${res.screen})`);
    process.exit(0);
  }

  if (command === 'run') {
    const { resolved, source } = readSource(args[1]);
    const js = compile(source, 'js', { includeRuntime: true, mode: 'script' });
    if (source.includes('server(')) {
      const dataUrl = `data:text/javascript;base64,${Buffer.from(js).toString('base64')}`;
      await import(dataUrl);
    } else {
      const ctx = vm.createContext({ console, Math, JSON, Date, Object, Array, String, Number, Boolean, Error, Promise, setTimeout });
      vm.runInContext(js, ctx, { filename: resolved });
    }
    process.exit(0);
  }

  if (command === 'compile') {
    const { resolved, source } = readSource(args[1]);
    const outPath = getFlag(['--out', '-o']);
    compileNative(source, resolved, outPath);
    process.exit(0);
  }

  if (command === 'check') {
    const { resolved, source } = readSource(args[1]);
    compile(source, 'ast');
    console.log(`Sahi hai! No syntax errors in ${path.basename(resolved)}`);
    process.exit(0);
  }

  if (command === 'build') {
    const { resolved, source } = readSource(args[1]);
    const target = getFlag(['--target', '-t']) ?? 'js';
    const outPath = getFlag(['--out', '-o']);
    if (target === 'native') {
      compileNative(source, resolved, outPath);
      process.exit(0);
    }
    const title = path.basename(resolved, path.extname(resolved));
    const result = compile(source, target, { title, mode: target === 'html' ? 'browser' : 'script' });
    const output = typeof result === 'string' ? result : JSON.stringify(result, null, 2);

    if (outPath) {
      const absOut = path.resolve(outPath);
      fs.mkdirSync(path.dirname(absOut), { recursive: true });
      fs.writeFileSync(absOut, output, 'utf8');
      console.log(`Ban gaya! ${target} output written to ${absOut}`);
    } else {
      console.log(output);
    }
    process.exit(0);
  }

  console.error(`Unknown command '${command}'. Run 'chai help' for usage.`);
  process.exit(1);
} catch (err) {
  console.error(`Galti (${err.name}): ${err.message}`);
  process.exit(1);
}
