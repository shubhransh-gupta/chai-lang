// Zero-dependency VS Code client wired to the native `chai lsp` stdio JSON-RPC 2.0 server.
const vscode = require('vscode');
const { spawn } = require('child_process');

let clientProc = null;
let diagCollection = null;
let reqId = 1;
const pending = new Map();
let stdoutBuf = '';

function sendRpc(obj) {
  if (!clientProc || !clientProc.stdin.writable) return;
  const payload = JSON.stringify(obj);
  const frame = `Content-Length: ${Buffer.byteLength(payload, 'utf8')}\r\n\r\n${payload}`;
  clientProc.stdin.write(frame);
}

function handleData(chunk) {
  stdoutBuf += chunk.toString('utf8');
  while (true) {
    const headerEnd = stdoutBuf.indexOf('\r\n\r\n');
    if (headerEnd === -1) break;
    const header = stdoutBuf.slice(0, headerEnd);
    const match = header.match(/Content-Length:\s*(\d+)/i);
    if (!match) {
      stdoutBuf = stdoutBuf.slice(headerEnd + 4);
      continue;
    }
    const len = parseInt(match[1], 10);
    const start = headerEnd + 4;
    if (stdoutBuf.length < start + len) break;
    const body = stdoutBuf.slice(start, start + len);
    stdoutBuf = stdoutBuf.slice(start + len);
    try {
      const msg = JSON.parse(body);
      if (msg.id && pending.has(msg.id)) {
        pending.get(msg.id)(msg);
        pending.delete(msg.id);
      } else if (msg.method === 'textDocument/publishDiagnostics' && msg.params) {
        const uri = vscode.Uri.parse(msg.params.uri);
        const diags = (msg.params.diagnostics || []).map((d) => {
          const range = new vscode.Range(
            d.range.start.line,
            d.range.start.character,
            d.range.end.line,
            d.range.end.character
          );
          return new vscode.Diagnostic(range, d.message, vscode.DiagnosticSeverity.Error);
        });
        diagCollection.set(uri, diags);
      }
    } catch {
      // Ignore malformed frames
    }
  }
}

function startLsp() {
  const cfg = vscode.workspace.getConfiguration('chai');
  const lspPath = cfg.get('lspPath', 'chai');
  try {
    clientProc = spawn(lspPath, ['lsp'], { stdio: ['pipe', 'pipe', 'ignore'] });
    clientProc.stdout.on('data', handleData);
    clientProc.on('error', () => {
      clientProc = null;
    });
    sendRpc({
      jsonrpc: '2.0',
      id: reqId++,
      method: 'initialize',
      params: { capabilities: {} },
    });
  } catch {
    clientProc = null;
  }
}

function activate(context) {
  diagCollection = vscode.languages.createDiagnosticCollection('chai');
  context.subscriptions.push(diagCollection);
  startLsp();

  const notifyDoc = (doc, method) => {
    if (doc.languageId !== 'chai') return;
    sendRpc({
      jsonrpc: '2.0',
      method,
      params: {
        textDocument: {
          uri: doc.uri.toString(),
          languageId: 'chai',
          version: doc.version,
          text: doc.getText(),
        },
      },
    });
  };

  context.subscriptions.push(
    vscode.workspace.onDidOpenTextDocument((doc) => notifyDoc(doc, 'textDocument/didOpen')),
    vscode.workspace.onDidChangeTextDocument((e) => notifyDoc(e.document, 'textDocument/didChange')),
    vscode.languages.registerCompletionItemProvider('chai', {
      provideCompletionItems() {
        return new Promise((resolve) => {
          if (!clientProc) return resolve([]);
          const id = reqId++;
          const timer = setTimeout(() => {
            pending.delete(id);
            resolve([]);
          }, 1000);
          pending.set(id, (msg) => {
            clearTimeout(timer);
            const items = ((msg.result && msg.result.items) || []).map((it) => {
              const ci = new vscode.CompletionItem(it.label, vscode.CompletionItemKind.Keyword);
              ci.detail = it.detail;
              return ci;
            });
            resolve(items);
          });
          sendRpc({ jsonrpc: '2.0', id, method: 'textDocument/completion', params: {} });
        });
      },
    })
  );
}

function deactivate() {
  if (clientProc) {
    sendRpc({ jsonrpc: '2.0', method: 'exit' });
    clientProc.kill();
    clientProc = null;
  }
}

module.exports = { activate, deactivate };
