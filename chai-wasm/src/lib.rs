// chai-wasm — Zero-dependency WebAssembly (wasm32) runtime & ChaiSignal reactive state core
use std::sync::atomic::{AtomicI64, Ordering};

static SIGNAL_SLOTS: [AtomicI64; 16] = [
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

/// Compute Chai bill directly in native WebAssembly
#[no_mangle]
pub extern "C" fn chai_bill(cups: i64, price_per_cup: i64) -> i64 {
    cups.saturating_mul(price_per_cup)
}

/// Iterative fast Fibonacci directly in native WebAssembly (O(n), zero heap)
#[no_mangle]
pub extern "C" fn chai_fib(n: i64) -> i64 {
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

/// Fine-grained reactive ChaiSignal read (O(1), zero virtual DOM diffing)
#[no_mangle]
pub extern "C" fn chai_signal_get(slot: usize) -> i64 {
    SIGNAL_SLOTS
        .get(slot)
        .map(|s| s.load(Ordering::Relaxed))
        .unwrap_or(0)
}

/// Fine-grained reactive ChaiSignal write (O(1), returns updated value)
#[no_mangle]
pub extern "C" fn chai_signal_set(slot: usize, value: i64) -> i64 {
    if let Some(s) = SIGNAL_SLOTS.get(slot) {
        s.store(value, Ordering::Relaxed);
        return value;
    }
    0
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn computes_bill_and_fib() {
        assert_eq!(chai_bill(3, 20), 60);
        assert_eq!(chai_fib(0), 0);
        assert_eq!(chai_fib(1), 1);
        assert_eq!(chai_fib(10), 55);
        assert_eq!(chai_fib(35), 9_227_465);
    }

    #[test]
    fn signal_get_and_set_works() {
        assert_eq!(chai_signal_set(0, 42), 42);
        assert_eq!(chai_signal_get(0), 42);
        assert_eq!(chai_signal_get(99), 0);
    }
}
