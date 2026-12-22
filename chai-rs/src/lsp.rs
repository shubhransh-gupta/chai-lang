//! Minimal zero-dependency stdio JSON-RPC 2.0 Language Server for Chai (.chai).
//!
//! Supported methods:
//! - `initialize`
//! - `textDocument/didOpen`
//! - `textDocument/didChange`
//! - `textDocument/completion`
//! - `shutdown` / `exit`
//!
//! Emits `textDocument/publishDiagnostics` powered by `lexer`, `parser`, and `typecheck`.

use std::io::{self, BufRead, Read, Write};

use crate::{lexer, parser, typecheck};

pub const HINGLISH_KEYWORDS: &[(&str, &str)] = &[
    ("pakka", "Immutable constant (let)"),
    ("badlo", "Mutable variable (var)"),
    ("kamzor", "Weak ARC reference (weak)"),
    ("binaMalik", "Unowned ARC reference (unowned)"),
    ("kaam", "Function declaration (func)"),
    ("saath", "Async function modifier (async)"),
    ("intezar", "Await async call (await)"),
    ("wapas", "Return value (return)"),
    ("aakhir", "Deferred cleanup block (defer)"),
    ("pakkaDekh", "Guard early-exit check (guard)"),
    ("agar", "Conditional branch (if)"),
    ("warna", "Else branch (else)"),
    ("har", "For-in loop (for)"),
    ("mein", "In keyword for loops (in)"),
    ("jabtak", "While loop (while)"),
    ("roko", "Break loop (break)"),
    ("aage", "Continue loop (continue)"),
    ("dekh", "Switch expression/statement (switch)"),
    ("jab", "Switch case (case)"),
    ("baaki", "Switch default (default)"),
    ("sahi", "Boolean true"),
    ("galat", "Boolean false"),
    ("khali", "Null / nil optional value"),
    ("aur", "Logical AND (&&)"),
    ("ya", "Logical OR (||)"),
    ("nahi", "Logical NOT (!)"),
    ("model", "Value-type struct"),
    ("class", "Reference-type ARC class"),
    ("chunaav", "Enumeration (enum)"),
    ("niyam", "Protocol / interface"),
    ("khud", "Self reference (self)"),
    ("shuru", "Initializer (init)"),
    ("koshish", "Try block (try/do)"),
    ("pakdo", "Catch error block (catch)"),
    ("pheko", "Throw error (throw)"),
    ("parda", "Declarative UI screen (View / Composable)"),
    ("dikhao", "UI body block"),
    ("server", "Backend HTTP/RPC server block"),
    ("rasta", "Backend route handler"),
    ("likho", "Print output builtin"),
    ("uparNeeche", "Vertical layout stack (VStack / Column)"),
    ("aajuBaju", "Horizontal layout stack (HStack / Row)"),
    ("dabba", "Card / Box container"),
];

#[derive(Debug, Clone, PartialEq)]
pub struct Diagnostic {
    pub line: usize,
    pub col: usize,
    pub message: String,
}

/// Escape a string for safe embedding inside a JSON string literal.
fn json_escape(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    for ch in s.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c if (c as u32) < 0x20 => out.push_str(&format!("\\u{:04x}", c as u32)),
            c => out.push(c),
        }
    }
    out
}

/// Run lexer -> parser -> typechecker and return structured diagnostics (0-indexed lines).
pub fn diagnose(source: &str) -> Vec<Diagnostic> {
    let tokens = match lexer::tokenize(source) {
        Ok(t) => t,
        Err(e) => {
            return vec![Diagnostic {
                line: e.line.saturating_sub(1),
                col: e.col.saturating_sub(1),
                message: format!("LexerError: {}", e.message),
            }];
        }
    };
    let program = match parser::parse(&tokens) {
        Ok(p) => p,
        Err(e) => {
            return vec![Diagnostic {
                line: e.line.saturating_sub(1),
                col: e.col.saturating_sub(1),
                message: format!("ParseError: {}", e.message),
            }];
        }
    };
    let mut tc = typecheck::TypeChecker::new();
    match tc.check_program(&program) {
        Ok(()) => Vec::new(),
        Err(errs) => errs
            .into_iter()
            .map(|e| Diagnostic {
                line: 0,
                col: 0,
                message: e.message,
            })
            .collect(),
    }
}

/// Build the JSON payload for `textDocument/publishDiagnostics`.
pub fn format_diagnostics_notification(uri: &str, diagnostics: &[Diagnostic]) -> String {
    let items: Vec<String> = diagnostics
        .iter()
        .map(|d| {
            format!(
                r#"{{"range":{{"start":{{"line":{},"character":{}}},"end":{{"line":{},"character":{}}}}},"severity":1,"source":"chai-lsp","message":"{}"}}"#,
                d.line,
                d.col,
                d.line,
                d.col + 1,
                json_escape(&d.message)
            )
        })
        .collect();
    format!(
        r#"{{"jsonrpc":"2.0","method":"textDocument/publishDiagnostics","params":{{"uri":"{}","diagnostics":[{}]}}}}"#,
        json_escape(uri),
        items.join(",")
    )
}

/// Build the JSON completion response with Hinglish keywords.
pub fn format_completion_response(id_raw: &str) -> String {
    let items: Vec<String> = HINGLISH_KEYWORDS
        .iter()
        .map(|(kw, detail)| {
            format!(
                r#"{{"label":"{}","kind":14,"detail":"{}"}}"#,
                json_escape(kw),
                json_escape(detail)
            )
        })
        .collect();
    format!(
        r#"{{"jsonrpc":"2.0","id":{},"result":{{"isIncomplete":false,"items":[{}]}}}}"#,
        id_raw,
        items.join(",")
    )
}

/// Minimal string-field extractor from a JSON object body.
fn extract_json_string(json: &str, key: &str) -> Option<String> {
    let needle = format!("\"{}\":", key);
    let idx = json.find(&needle)?;
    let rest = json[idx + needle.len()..].trim_start();
    if !rest.starts_with('"') {
        return None;
    }
    let mut out = String::new();
    let mut chars = rest[1..].chars();
    while let Some(ch) = chars.next() {
        match ch {
            '"' => return Some(out),
            '\\' => {
                if let Some(esc) = chars.next() {
                    match esc {
                        'n' => out.push('\n'),
                        'r' => out.push('\r'),
                        't' => out.push('\t'),
                        '"' => out.push('"'),
                        '\\' => out.push('\\'),
                        other => out.push(other),
                    }
                }
            }
            c => out.push(c),
        }
    }
    None
}

/// Extract numeric or string JSON `id` field as raw JSON token.
fn extract_json_id(json: &str) -> Option<String> {
    let idx = json.find("\"id\":")?;
    let rest = json[idx + 5..].trim_start();
    if rest.starts_with('"') {
        let end = rest[1..].find('"')?;
        return Some(rest[..end + 2].to_string());
    }
    let token: String = rest
        .chars()
        .take_while(|c| c.is_ascii_digit() || *c == '-')
        .collect();
    if token.is_empty() {
        None
    } else {
        Some(token)
    }
}

fn write_frame<W: Write>(writer: &mut W, payload: &str) -> io::Result<()> {
    write!(
        writer,
        "Content-Length: {}\r\n\r\n{}",
        payload.len(),
        payload
    )?;
    writer.flush()
}

fn read_frame<R: BufRead>(reader: &mut R) -> io::Result<Option<String>> {
    let mut content_length: Option<usize> = None;
    let mut line = String::new();
    loop {
        line.clear();
        let n = reader.read_line(&mut line)?;
        if n == 0 {
            return Ok(None);
        }
        let trimmed = line.trim();
        if trimmed.is_empty() {
            break;
        }
        if let Some(val) = trimmed.strip_prefix("Content-Length:") {
            content_length = val.trim().parse::<usize>().ok();
        }
    }
    let len = match content_length {
        Some(l) => l,
        None => return Ok(None),
    };
    let mut buf = vec![0u8; len];
    reader.read_exact(&mut buf)?;
    Ok(Some(String::from_utf8_lossy(&buf).into_owned()))
}

/// Process a single JSON-RPC message and return zero or more response/notification payloads.
pub fn handle_message(msg: &str) -> (Vec<String>, bool) {
    let method = extract_json_string(msg, "method").unwrap_or_default();
    let id = extract_json_id(msg);
    let mut replies = Vec::new();
    let mut should_exit = false;

    match method.as_str() {
        "initialize" => {
            if let Some(id_raw) = id {
                replies.push(format!(
                    r#"{{"jsonrpc":"2.0","id":{},"result":{{"capabilities":{{"textDocumentSync":1,"completionProvider":{{"resolveProvider":false}}}},"serverInfo":{{"name":"chai-lsp","version":"0.4.0"}}}}}}"#,
                    id_raw
                ));
            }
        }
        "textDocument/didOpen" | "textDocument/didChange" => {
            let uri = extract_json_string(msg, "uri").unwrap_or_else(|| "untitled.chai".into());
            let text = extract_json_string(msg, "text").unwrap_or_default();
            let diags = diagnose(&text);
            replies.push(format_diagnostics_notification(&uri, &diags));
        }
        "textDocument/completion" => {
            if let Some(id_raw) = id {
                replies.push(format_completion_response(&id_raw));
            }
        }
        "shutdown" => {
            if let Some(id_raw) = id {
                replies.push(format!(r#"{{"jsonrpc":"2.0","id":{},"result":null}}"#, id_raw));
            }
        }
        "exit" => {
            should_exit = true;
        }
        _ => {}
    }

    (replies, should_exit)
}

/// Start the stdio JSON-RPC 2.0 LSP loop.
pub fn run_stdio() {
    let stdin = io::stdin();
    let stdout = io::stdout();
    let mut reader = io::BufReader::new(stdin.lock());
    let mut writer = io::BufWriter::new(stdout.lock());

    while let Ok(Some(msg)) = read_frame(&mut reader) {
        let (replies, should_exit) = handle_message(&msg);
        for reply in replies {
            if write_frame(&mut writer, &reply).is_err() {
                return;
            }
        }
        if should_exit {
            return;
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn lsp_initialize_returns_capabilities() {
        let req = r#"{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}"#;
        let (replies, exit) = handle_message(req);
        assert!(!exit);
        assert_eq!(replies.len(), 1);
        assert!(replies[0].contains("chai-lsp"));
        assert!(replies[0].contains("completionProvider"));
    }

    #[test]
    fn lsp_did_open_publishes_hinglish_diagnostic_for_pakka() {
        let req = r#"{"jsonrpc":"2.0","method":"textDocument/didOpen","params":{"textDocument":{"uri":"file:///app.chai","text":"pakka x: Int = 1\nx = 2"}}}"#;
        let (replies, _) = handle_message(req);
        assert_eq!(replies.len(), 1);
        assert!(replies[0].contains("publishDiagnostics"));
        assert!(replies[0].contains("badlo x"));
    }

    #[test]
    fn lsp_completion_includes_hinglish_keywords() {
        let req = r#"{"jsonrpc":"2.0","id":7,"method":"textDocument/completion","params":{}}"#;
        let (replies, _) = handle_message(req);
        assert_eq!(replies.len(), 1);
        assert!(replies[0].contains("\"label\":\"pakka\""));
        assert!(replies[0].contains("\"label\":\"parda\""));
        assert!(replies[0].contains("\"label\":\"saath\""));
    }

    #[test]
    fn lsp_exit_stops_loop() {
        let (replies, exit) = handle_message(r#"{"jsonrpc":"2.0","method":"exit"}"#);
        assert!(replies.is_empty());
        assert!(exit);
    }
}
