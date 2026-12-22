// chaiserver-rs — Zero-dependency native Rust HTTP & JSON-RPC 2.0 server engine for Chai
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Arc;
use std::thread;
use std::time::Instant;

struct Metrics {
    requests: AtomicU64,
    rpc_calls: AtomicU64,
    errors: AtomicU64,
    started: Instant,
}

impl Metrics {
    fn new() -> Self {
        Self {
            requests: AtomicU64::new(0),
            rpc_calls: AtomicU64::new(0),
            errors: AtomicU64::new(0),
            started: Instant::now(),
        }
    }
}

fn json_response(status: u16, reason: &str, body: &str, req_id: u64) -> String {
    format!(
        "HTTP/1.1 {status} {reason}\r\n\
         Content-Type: application/json; charset=utf-8\r\n\
         Content-Length: {}\r\n\
         X-Content-Type-Options: nosniff\r\n\
         X-Frame-Options: DENY\r\n\
         Referrer-Policy: strict-origin-when-cross-origin\r\n\
         X-Request-Id: chai-{req_id}\r\n\
         Connection: close\r\n\r\n\
         {body}",
        body.len()
    )
}

fn extract_json_str(body: &str, key: &str) -> Option<String> {
    let needle = format!("\"{key}\"");
    let idx = body.find(&needle)?;
    let rest = &body[idx + needle.len()..];
    let colon = rest.find(':')?;
    let after = rest[colon + 1..].trim_start();
    if let Some(stripped) = after.strip_prefix('"') {
        let end = stripped.find('"')?;
        return Some(stripped[..end].to_string());
    }
    None
}

fn extract_json_u64(body: &str, key: &str) -> Option<u64> {
    let needle = format!("\"{key}\"");
    let idx = body.find(&needle)?;
    let rest = &body[idx + needle.len()..];
    let colon = rest.find(':')?;
    let after = rest[colon + 1..].trim_start();
    let num: String = after.chars().take_while(|c| c.is_ascii_digit()).collect();
    num.parse::<u64>().ok()
}

fn handle_request(method: &str, path: &str, body: &str, metrics: &Metrics) -> (u16, &'static str, String) {
    let clean_path = path.split('?').next().unwrap_or(path);
    match (method, clean_path) {
        ("GET", "/health") => (
            200,
            "OK",
            r#"{"status":"ok","engine":"chaiserver-rs"}"#.to_string(),
        ),
        ("GET", "/metrics") => {
            let uptime = metrics.started.elapsed().as_secs();
            let reqs = metrics.requests.load(Ordering::Relaxed);
            let rpcs = metrics.rpc_calls.load(Ordering::Relaxed);
            let errs = metrics.errors.load(Ordering::Relaxed);
            (
                200,
                "OK",
                format!(
                    r#"{{"engine":"chaiserver-rs","uptimeSeconds":{uptime},"requests":{reqs},"rpcCalls":{rpcs},"errors":{errs}}}"#
                ),
            )
        }
        ("GET", p) if p.starts_with("/chai/") => {
            let flavour = p.trim_start_matches("/chai/").trim_end_matches('/');
            (
                200,
                "OK",
                format!(r#"{{"flavour":"{flavour}","price":20,"status":"garma-garam"}}"#),
            )
        }
        ("POST", "/rpc") => {
            metrics.rpc_calls.fetch_add(1, Ordering::Relaxed);
            let version = extract_json_str(body, "jsonrpc");
            let rpc_method = extract_json_str(body, "method");
            let id = extract_json_u64(body, "id").unwrap_or(0);

            if version.as_deref() != Some("2.0") || rpc_method.is_none() {
                metrics.errors.fetch_add(1, Ordering::Relaxed);
                return (
                    400,
                    "Bad Request",
                    format!(
                        r#"{{"jsonrpc":"2.0","error":{{"code":-32600,"message":"Invalid JSON-RPC 2.0 request"}},"id":{id}}}"#
                    ),
                );
            }

            match rpc_method.as_deref() {
                Some("chai.ping") => (
                    200,
                    "OK",
                    format!(r#"{{"jsonrpc":"2.0","result":"pong","id":{id}}}"#),
                ),
                Some("chai.bill") => {
                    let cups = extract_json_u64(body, "cups").unwrap_or(1);
                    let price = extract_json_u64(body, "price").unwrap_or(20);
                    let total = cups * price;
                    (
                        200,
                        "OK",
                        format!(
                            r#"{{"jsonrpc":"2.0","result":{{"cups":{cups},"total":{total}}},"id":{id}}}"#
                        ),
                    )
                }
                Some(unknown) => {
                    metrics.errors.fetch_add(1, Ordering::Relaxed);
                    (
                        404,
                        "Not Found",
                        format!(
                            r#"{{"jsonrpc":"2.0","error":{{"code":-32601,"message":"Method not found: {unknown}"}},"id":{id}}}"#
                        ),
                    )
                }
                None => unreachable!(),
            }
        }
        _ => {
            metrics.errors.fetch_add(1, Ordering::Relaxed);
            (
                404,
                "Not Found",
                format!(r#"{{"error":"Rasta nahi mila!","path":"{clean_path}"}}"#),
            )
        }
    }
}

fn handle_client(mut stream: TcpStream, metrics: Arc<Metrics>) {
    let req_id = metrics.requests.fetch_add(1, Ordering::Relaxed) + 1;
    let mut buf = [0u8; 8192];
    let n = match stream.read(&mut buf) {
        Ok(n) if n > 0 => n,
        _ => return,
    };
    let raw = String::from_utf8_lossy(&buf[..n]);
    let mut parts = raw.splitn(2, "\r\n\r\n");
    let head = parts.next().unwrap_or("");
    let body = parts.next().unwrap_or("");
    let first_line = head.lines().next().unwrap_or("");
    let mut tokens = first_line.split_whitespace();
    let method = tokens.next().unwrap_or("GET");
    let path = tokens.next().unwrap_or("/");

    let (status, reason, resp_body) = handle_request(method, path, body, &metrics);
    let resp = json_response(status, reason, &resp_body, req_id);
    let _ = stream.write_all(resp.as_bytes());
    let _ = stream.flush();
}

fn main() {
    let addr = std::env::var("CHAI_ADDR").unwrap_or_else(|_| "127.0.0.1:3000".into());
    let listener = TcpListener::bind(&addr).expect("Failed to bind chaiserver-rs");
    let metrics = Arc::new(Metrics::new());
    println!("chaiserver-rs chal raha hai: http://{addr}");
    for incoming in listener.incoming() {
        if let Ok(stream) = incoming {
            let m = Arc::clone(&metrics);
            thread::spawn(move || handle_client(stream, m));
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn health_and_dynamic_chai_route() {
        let m = Metrics::new();
        let (s1, _, b1) = handle_request("GET", "/health", "", &m);
        assert_eq!(s1, 200);
        assert!(b1.contains("chaiserver-rs"));

        let (s2, _, b2) = handle_request("GET", "/chai/masala", "", &m);
        assert_eq!(s2, 200);
        assert!(b2.contains("\"flavour\":\"masala\""));
    }

    #[test]
    fn json_rpc_bill_and_errors() {
        let m = Metrics::new();
        let payload = r#"{"jsonrpc":"2.0","method":"chai.bill","params":{"cups":4,"price":20},"id":9}"#;
        let (s, _, b) = handle_request("POST", "/rpc", payload, &m);
        assert_eq!(s, 200);
        assert!(b.contains("\"total\":80"));
        assert!(b.contains("\"id\":9"));

        let bad = r#"{"method":"chai.bill","id":1}"#;
        let (s_bad, _, b_bad) = handle_request("POST", "/rpc", bad, &m);
        assert_eq!(s_bad, 400);
        assert!(b_bad.contains("-32600"));

        let miss = r#"{"jsonrpc":"2.0","method":"unknown.fn","id":2}"#;
        let (s_miss, _, b_miss) = handle_request("POST", "/rpc", miss, &m);
        assert_eq!(s_miss, 404);
        assert!(b_miss.contains("-32601"));
    }

    #[test]
    fn security_headers_present() {
        let resp = json_response(200, "OK", "{}", 7);
        assert!(resp.contains("X-Content-Type-Options: nosniff"));
        assert!(resp.contains("X-Frame-Options: DENY"));
        assert!(resp.contains("X-Request-Id: chai-7"));
    }
}
