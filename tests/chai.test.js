import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { compile, tokenize, parse } from '../src/index.js';
import { detectProvider } from '../src/agent/providers.js';
import { ChaiServer } from '../frameworks/backend/chaiserver.js';

function runChai(source) {
  const logs = [];
  const js = compile(source, 'js', { includeRuntime: true, mode: 'script' });
  const ctx = vm.createContext({
    __boliPrint: (line) => logs.push(line),
    console: { log: (...a) => logs.push(a.join(' ')) },
    Math, JSON, Date, Object, Array, String, Number, Boolean, Error,
  });
  vm.runInContext(js, ctx);
  return logs;
}

test('lexer and parser handle core Hinglish + Swift syntax', () => {
  const src = `
    pakka naam: Text = "Aarav"
    badlo count: Int = 0
    kaam add(a: Int, b: Int) -> Int {
      wapas a + b
    }
    likho("\\(naam): \\(add(a: 2, b: 3))")
  `;
  const tokens = tokenize(src);
  assert.ok(tokens.length > 0);
  const ast = parse(tokens);
  assert.equal(ast.body.length, 4);
});

test('runs variables, interpolation, optionals, and nil coalescing', () => {
  const logs = runChai(`
    pakka naam: Text = "Priya"
    badlo nick: Text? = khali
    pakka shown = nick ?? "Dost"
    likho("Namaste \\(naam) aur \\(shown)")
  `);
  assert.deepEqual(logs, ['Namaste Priya aur Dost']);
});

test('runs control flow, switch (dekh/jab/baaki), loops, and ranges', () => {
  const logs = runChai(`
    badlo sum = 0
    har i mein 1...5 {
      sum += i
    }
    likho("sum=\\(sum)")
    dekh sum {
      jab 10 { likho("das") }
      jab 15 { likho("pandrah") }
      baaki { likho("kuch aur") }
    }
    agar sum == 15 aur nahi galat {
      likho("sahi")
    } warna {
      likho("galat")
    }
  `);
  assert.deepEqual(logs, ['sum=15', 'pandrah', 'sahi']);
});

test('runs model (struct), methods with khud, enum (chunaav), and try/catch (koshish/pakdo)', () => {
  const logs = runChai(`
    model ChaiOrder {
      pakka flavour: Text
      badlo cups: Int
      kaam bill() -> Int {
        wapas khud.cups * 20
      }
    }
    pakka o = ChaiOrder(flavour: "Masala", cups: 4)
    likho("\\(o.flavour): \\(o.bill())")

    chunaav Status {
      jab pending
      jab ready
    }
    likho(Status.ready)

    koshish {
      pheko "Chai khatam!"
    } pakdo(e) {
      likho("Pakda: \\(e)")
    }
  `);
  assert.deepEqual(logs, ['Masala: 80', 'ready', 'Pakda: Chai khatam!']);
});

test('generates idiomatic Swift & SwiftUI code', () => {
  const uiSrc = fs.readFileSync(path.resolve('examples/chai-counter.chai'), 'utf8');
  const swift = compile(uiSrc, 'swift');
  assert.match(swift, /import SwiftUI/);
  assert.match(swift, /struct ChaiCounter: View/);
  assert.match(swift, /@State private var cups: Int = 0/);
  assert.match(swift, /VStack/);
  assert.match(swift, /HStack/);
  assert.match(swift, /Text\("Chai Counter: \\\(cups\) cup"\)/);
  assert.match(swift, /Button\("Ek aur Chai!"\)/);
});

test('generates idiomatic Kotlin & Jetpack Compose code', () => {
  const uiSrc = fs.readFileSync(path.resolve('examples/chai-counter.chai'), 'utf8');
  const kotlin = compile(uiSrc, 'kotlin');
  assert.match(kotlin, /@Composable/);
  assert.match(kotlin, /fun ChaiCounter\(\)/);
  assert.match(kotlin, /remember \{ mutableStateOf\(0\) \}/);
  assert.match(kotlin, /Column/);
  assert.match(kotlin, /Row/);
  assert.match(kotlin, /Button\(onClick =/);
});

test('generates standalone interactive HTML page', () => {
  const uiSrc = fs.readFileSync(path.resolve('examples/chai-counter.chai'), 'utf8');
  const html = compile(uiSrc, 'html', { title: 'Chai Counter' });
  assert.match(html, /<!DOCTYPE html>/);
  assert.match(html, /ChaiCounter\(document\.getElementById\('app'\)\)/);
  assert.match(html, /__boliUI/);
});

test('compiles concurrency.chai to a native binary with ARC, defer, guard, and async', () => {
  const outBin = path.resolve('/tmp/chai_concurrency_test');
  execFileSync('node', ['src/cli.js', 'compile', 'examples/concurrency.chai', '-o', outBin], { encoding: 'utf8' });
  const runOut = execFileSync(outBin, [], { encoding: 'utf8' });
  assert.match(runOut, /2 garma-garam Masala Chai ready hai!/);
  assert.match(runOut, /Kam se kam 1 cup order karo bhai!/);
  assert.match(runOut, /Counter saaf ho gaya!/);
  fs.unlinkSync(outBin);
});

test('hello.chai runs cleanly via CLI and passes swiftc -typecheck', () => {
  const out = execFileSync('node', ['src/cli.js', 'run', 'examples/hello.chai'], { encoding: 'utf8' });
  assert.match(out, /Namaste Dost!/);
  assert.match(out, /3 Masala chai = Rs\. 60/);
  assert.match(out, /Order confirm ho gaya!/);

  const helloSrc = fs.readFileSync(path.resolve('examples/hello.chai'), 'utf8');
  const swiftOut = compile(helloSrc, 'swift');
  const tmpSwift = path.resolve('/tmp/chai_hello_check.swift');
  fs.writeFileSync(tmpSwift, swiftOut, 'utf8');
  execFileSync('swiftc', ['-typecheck', tmpSwift], { encoding: 'utf8' });
  fs.unlinkSync(tmpSwift);
});

test('api-server.chai parses and compiles to Node HTTP server', () => {
  const serverSrc = fs.readFileSync(path.resolve('examples/api-server.chai'), 'utf8');
  const js = compile(serverSrc, 'backend');
  assert.match(js, /node:http/);
  assert.match(js, /\/hello/);
  assert.match(js, /\/chai/);
});

test('llm-server.chai compiles with built-in puchho() LLM helper', () => {
  const llmSrc = fs.readFileSync(path.resolve('examples/llm-server.chai'), 'utf8');
  const js = compile(llmSrc, 'backend');
  assert.match(js, /async function puchho\(prompt\)/);
  assert.match(js, /await puchho\(sawal\)/);
  assert.match(js, /\/ask/);
});

test('agent .md spec plugin generates valid .chai and platform outputs', () => {
  const outDir = path.resolve('/tmp/chai_agent_test');
  fs.rmSync(outDir, { recursive: true, force: true });
  execFileSync('node', ['src/cli.js', 'agent', 'specs/profile-screen.md', '-o', outDir], { encoding: 'utf8' });
  assert.ok(fs.existsSync(path.join(outDir, 'profile-screen.chai')));
  assert.ok(fs.existsSync(path.join(outDir, 'ProfileScreen.swift')));
  assert.ok(fs.existsSync(path.join(outDir, 'ProfileScreen.kt')));
  assert.ok(fs.existsSync(path.join(outDir, 'ProfileScreen.html')));
  fs.rmSync(outDir, { recursive: true, force: true });
});

test('init scaffolds runnable iOS and Android sample projects', () => {
  const iosDir = path.resolve('/tmp/chai_ios_test');
  const androidDir = path.resolve('/tmp/chai_android_test');
  fs.rmSync(iosDir, { recursive: true, force: true });
  fs.rmSync(androidDir, { recursive: true, force: true });

  execFileSync('node', ['src/cli.js', 'init', 'ios', iosDir, 'examples/chai-counter.chai'], { encoding: 'utf8' });
  assert.ok(fs.existsSync(path.join(iosDir, 'Package.swift')));
  assert.ok(fs.existsSync(path.join(iosDir, 'Sources/ChaiApp/ChaiApp.swift')));
  assert.ok(fs.existsSync(path.join(iosDir, 'Sources/ChaiApp/ChaiCounter.swift')));

  execFileSync('node', ['src/cli.js', 'init', 'android', androidDir, 'examples/chai-counter.chai'], { encoding: 'utf8' });
  assert.ok(fs.existsSync(path.join(androidDir, 'settings.gradle.kts')));
  assert.ok(fs.existsSync(path.join(androidDir, 'app/build.gradle.kts')));
  assert.ok(fs.existsSync(path.join(androidDir, 'app/src/main/java/dev/chai/app/MainActivity.kt')));

  fs.rmSync(iosDir, { recursive: true, force: true });
  fs.rmSync(androidDir, { recursive: true, force: true });
});

test('agent provider detection supports Anthropic, OpenAI, OpenRouter, Gemini, local & offline', () => {
  assert.equal(detectProvider({}), 'offline-fallback');
  assert.equal(detectProvider({ ANTHROPIC_API_KEY: 'test' }), 'anthropic');
  assert.equal(detectProvider({ OPENAI_API_KEY: 'test' }), 'openai');
  assert.equal(detectProvider({ OPENROUTER_API_KEY: 'test' }), 'openrouter');
  assert.equal(detectProvider({ GEMINI_API_KEY: 'test' }), 'gemini');
  assert.equal(detectProvider({ CHAI_LOCAL_LLM_URL: 'http://localhost:11434/v1/chat/completions' }), 'local');
  assert.equal(detectProvider({ OPENAI_API_KEY: 'x', CHAI_AI_PROVIDER: 'ollama' }), 'ollama');
});

test('chai ship builds secured Web, iOS, Android & JS from one command', () => {
  const outDir = path.resolve('/tmp/chai_ship_test');
  fs.rmSync(outDir, { recursive: true, force: true });
  execFileSync('node', ['src/cli.js', 'ship', 'examples/chai-counter.chai', '-o', outDir], { encoding: 'utf8' });
  const html = fs.readFileSync(path.join(outDir, 'web/index.html'), 'utf8');
  assert.match(html, /Content-Security-Policy/);
  assert.ok(fs.existsSync(path.join(outDir, 'ios/ChaiCounter.swift')));
  assert.ok(fs.existsSync(path.join(outDir, 'android/ChaiCounter.kt')));
  assert.ok(fs.existsSync(path.join(outDir, 'js/chai-counter.js')));
  fs.rmSync(outDir, { recursive: true, force: true });
});

test('ChaiServer handles Hinglish REST routes, params, middleware, security headers & 404s', async () => {
  const app = new ChaiServer({ port: 0 }).sabkoAllow();
  let mwRan = false;
  app.pehle(() => { mwRan = true; });
  app.laao('/chai/:flavour', (req) => ({ flavour: req.params.flavour, daam: 20 }));

  await app.chaluKaro();
  try {
    const res = await fetch(`http://127.0.0.1:${app.port}/chai/masala`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-frame-options'), 'DENY');
    assert.deepEqual(await res.json(), { flavour: 'masala', daam: 20 });
    assert.equal(mwRan, true);

    const notFound = await fetch(`http://127.0.0.1:${app.port}/nope`);
    assert.equal(notFound.status, 404);
  } finally {
    await app.bandKaro();
  }
});

test('ChaiServer supports Hinglish JSON-RPC 2.0 (bulao/rpcChaluKaro), ginti & seemaaLagao', async () => {
  const app = new ChaiServer({ port: 0 })
    .seemaaLagao({ max: 5, windowMs: 10_000 })
    .bulao('chai.hisaab', ({ cups = 1, daam = 20 }) => ({ kul: cups * daam }))
    .rpcChaluKaro('/rpc')
    .gintiChaluKaro('/ginti');

  await app.chaluKaro();
  try {
    const rpcRes = await fetch(`http://127.0.0.1:${app.port}/rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', method: 'chai.hisaab', params: { cups: 3 }, id: 42 }),
    });
    assert.equal(rpcRes.status, 200);
    assert.ok(rpcRes.headers.get('x-request-id'));
    assert.deepEqual(await rpcRes.json(), { jsonrpc: '2.0', result: { kul: 60 }, id: 42 });

    const missing = await fetch(`http://127.0.0.1:${app.port}/rpc`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', method: 'anjana.kaam', id: 7 }),
    });
    assert.equal(missing.status, 404);

    const gintiRes = await fetch(`http://127.0.0.1:${app.port}/ginti`);
    const ginti = await gintiRes.json();
    assert.ok(ginti.requests >= 3);
    assert.deepEqual(ginti.rpcKaam, ['chai.hisaab']);
  } finally {
    await app.bandKaro();
  }
});


test('design-system.chai compiles all 5 UI tiers across HTML, SwiftUI & Compose', () => {
  const src = fs.readFileSync(path.resolve('examples/design-system.chai'), 'utf8');
  const html = compile(src, 'html', { title: 'Chai Design System' });
  assert.match(html, /chai-table/);
  assert.match(html, /chai-callout/);
  assert.match(html, /chai-accordion/);
  assert.match(html, /chai-input/);
  assert.match(html, /chai-toggle/);
  assert.match(html, /chai-progress/);
  assert.match(html, /chai-skeleton/);
  assert.match(html, /chai-breadcrumbs/);
  assert.match(html, /chai-copy-btn/);
  assert.match(html, /chai-stat/);

  const swift = compile(src, 'swift');
  assert.match(swift, /DisclosureGroup/);
  assert.match(swift, /TextField/);
  assert.match(swift, /Toggle/);
  assert.match(swift, /ProgressView/);
  assert.match(swift, /Divider\(\)/);

  const kt = compile(src, 'kotlin');
  assert.match(kt, /OutlinedTextField/);
  assert.match(kt, /Switch\(/);
  assert.match(kt, /LinearProgressIndicator/);
  assert.match(kt, /HorizontalDivider\(\)/);
});
