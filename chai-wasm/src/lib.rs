// chai-wasm — Zero-dependency WebAssembly (wasm32) runtime & ChaiIshara reactive core (Hinglish APIs)
use std::sync::atomic::{AtomicI64, Ordering};

static ISHARA_SLOTS: [AtomicI64; 16] = [
    AtomicI64::new(0),
    AtomicI64::new(0),
    AtomicI64::new(0),
    AtomicI64::new(0),
    AtomicI64::new(0),
    AtomicI64::new(0),
    AtomicI64::new(0),
    AtomicI64::new(0),
    AtomicI64::new(0),
    AtomicI64::new(0),
    AtomicI64::new(0),
    AtomicI64::new(0),
    AtomicI64::new(0),
    AtomicI64::new(0),
    AtomicI64::new(0),
    AtomicI64::new(0),
];

/// Compute Chai bill (hisaab) directly in native WebAssembly
#[no_mangle]
pub extern "C" fn chai_hisaab(cups: i64, daam: i64) -> i64 {
    cups.saturating_mul(daam)
}

/// Iterative fast Fibonacci (shreni) directly in native WebAssembly (O(n), zero heap)
#[no_mangle]
pub extern "C" fn chai_shreni(n: i64) -> i64 {
    if n <= 1 {
        return n.max(0);
    }
    let (mut a, mut b) = (0i64, 1i64);
    for _ in 2..=n {
        let next = a.saturating_add(b);
        a = b;
        b = next;
    }
    b
}

/// Fine-grained reactive ChaiIshara read (O(1), zero virtual DOM diffing)
#[no_mangle]
pub extern "C" fn chai_ishara_lo(slot: usize) -> i64 {
    ISHARA_SLOTS
        .get(slot)
        .map(|s| s.load(Ordering::Relaxed))
        .unwrap_or(0)
}

/// Fine-grained reactive ChaiIshara write (O(1), returns updated value)
#[no_mangle]
pub extern "C" fn chai_ishara_rakho(slot: usize, value: i64) -> i64 {
    if let Some(s) = ISHARA_SLOTS.get(slot) {
        s.store(value, Ordering::Relaxed);
        return value;
    }
    0
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn hisaab_and_shreni_work() {
        assert_eq!(chai_hisaab(3, 20), 60);
        assert_eq!(chai_shreni(0), 0);
        assert_eq!(chai_shreni(1), 1);
        assert_eq!(chai_shreni(10), 55);
        assert_eq!(chai_shreni(35), 9_227_465);
    }

    #[test]
    fn ishara_lo_and_rakho_work() {
        assert_eq!(chai_ishara_rakho(0, 42), 42);
        assert_eq!(chai_ishara_lo(0), 42);
        assert_eq!(chai_ishara_lo(99), 0);
    }
}
