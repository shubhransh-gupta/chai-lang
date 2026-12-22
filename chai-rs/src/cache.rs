use std::fs;
use std::path::{Path, PathBuf};

const CACHE_DIR: &str = ".chai-cache";
const COMPILER_VERSION: &str = env!("CARGO_PKG_VERSION");

/// Fast zero-dependency FNV-1a 64-bit hash for incremental build caching
pub fn content_hash(source: &str) -> String {
    let mut hash: u64 = 0xcbf29ce484222325;
    for byte in COMPILER_VERSION.bytes().chain(std::iter::once(0)).chain(source.bytes()) {
        hash ^= byte as u64;
        hash = hash.wrapping_mul(0x100000001b3);
    }
    format!("{hash:016x}")
}

pub fn lookup(hash: &str) -> Option<PathBuf> {
    let p = Path::new(CACHE_DIR).join(format!("bin_{hash}"));
    if p.exists() {
        Some(p)
    } else {
        None
    }
}

pub fn store(hash: &str, built_bin: &Path) {
    let dir = Path::new(CACHE_DIR);
    if fs::create_dir_all(dir).is_ok() {
        let cached = dir.join(format!("bin_{hash}"));
        let _ = fs::copy(built_bin, cached);
    }
}
