#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { compile } from './index.js';

const args = process.argv.slice(2);
const command = args[0];

function printHelp() {
  console.log(`
Chai v0.1.0 — A Compiled, Swift-Inspired, Everyday Hinglish Language ☕
Native ARC • GCD & Concurrency • Optionals • Declarative UI • Web • iOS • Android • Backend

Usage:
  chai run <file.chai>                              Run a Chai file directly
  chai compile <file.chai> [-o <binary>]            Compile to a native binary via Swift/LLVM
  chai build <file.chai> --target <t> [-o <out>]    Compile to target language
  chai check <file.chai>                            Syntax-check a Chai file
  chai help                                         Show this help

Targets (--target / -t):
  native    Native machine-code binary (real ARC, GCD, Swift Concurrency)
  swift     Swift & SwiftUI (iOS / macOS)
  kotlin    Kotlin & Jetpack Compose (Android)
  html      Standalone interactive HTML page
  js        JavaScript (Node.js / Browser)
  backend   Node.js HTTP server (for server / rasta blocks)
  ast       Parsed JSON Abstract Syntax Tree

Examples:
  chai run examples/hello.chai
  chai compile examples/concurrency.chai -o dist/concurrency
  chai build examples/chai-counter.chai -t swift -o dist/ChaiCounter.swift
  chai build examples/chai-counter.chai -t kotlin -o dist/ChaiCounter.kt
  chai build examples/chai-counter.chai -t html -o dist/chai-counter.html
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
