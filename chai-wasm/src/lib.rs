// chai-wasm — Zero-dependency WebAssembly (wasm32) runtime & ChaiIshara reactive core
// Includes lock-free ring-buffer Time-Travel & Replay Debugging (zero heap allocation).
use std::sync::atomic::{AtomicI64, AtomicUsize, Ordering};

const SLOT_COUNT: usize = 16;
const HISTORY_CAP: usize = 64;

static ISHARA_SLOTS: [AtomicI64; SLOT_COUNT] = [
    AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0),
    AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0),
    AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0),
    AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0),
];

// Time-travel history ring buffer (packed entries: slot + value)
static HISTORY_SLOTS: [AtomicUsize; HISTORY_CAP] = [
    AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0),
    AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0),
    AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0),
    AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0),
    AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0),
    AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0),
    AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0),
    AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0),
    AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0),
    AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0),
    AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0),
    AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0),
    AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0),
    AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0),
    AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0),
    AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0), AtomicUsize::new(0),
];

static HISTORY_VALUES: [AtomicI64; HISTORY_CAP] = [
    AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0),
    AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0),
    AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0),
    AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0),
    AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0),
    AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0),
    AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0),
    AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0),
    AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0),
    AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0),
    AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0),
    AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0),
    AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0),
    AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0),
    AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0),
    AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0), AtomicI64::new(0),
];

static HISTORY_CURSOR: AtomicUsize = AtomicUsize::new(0);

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

/// Fine-grained reactive ChaiIshara write (O(1)) + records transition for time-travel replay
#[no_mangle]
pub extern "C" fn chai_ishara_rakho(slot: usize, value: i64) -> i64 {
    if let Some(s) = ISHARA_SLOTS.get(slot) {
        s.store(value, Ordering::Relaxed);
        let idx = HISTORY_CURSOR.fetch_add(1, Ordering::Relaxed) % HISTORY_CAP;
        HISTORY_SLOTS[idx].store(slot, Ordering::Relaxed);
        HISTORY_VALUES[idx].store(value, Ordering::Relaxed);
        return value;
    }
    0
}

/// Number of recorded time-travel transitions (capped at HISTORY_CAP = 64)
#[no_mangle]
pub extern "C" fn chai_ishara_itihaas_ginti() -> usize {
    HISTORY_CURSOR.load(Ordering::Relaxed).min(HISTORY_CAP)
}

/// Read historical value at ring index `idx`
#[no_mangle]
pub extern "C" fn chai_ishara_itihaas_value(idx: usize) -> i64 {
    HISTORY_VALUES
        .get(idx % HISTORY_CAP)
        .map(|v| v.load(Ordering::Relaxed))
        .unwrap_or(0)
}

/// Read historical slot at ring index `idx`
#[no_mangle]
pub extern "C" fn chai_ishara_itihaas_slot(idx: usize) -> usize {
    HISTORY_SLOTS
        .get(idx % HISTORY_CAP)
        .map(|s| s.load(Ordering::Relaxed))
        .unwrap_or(0)
}

/// Rewind (time-travel) `steps` transitions back for a given slot and return the restored value
#[no_mangle]
pub extern "C" fn chai_ishara_peeche(slot: usize, steps: usize) -> i64 {
    let total = HISTORY_CURSOR.load(Ordering::Relaxed).min(HISTORY_CAP);
    if total == 0 || steps == 0 {
        return chai_ishara_lo(slot);
    }
    let cursor = HISTORY_CURSOR.load(Ordering::Relaxed);
    let mut seen = 0usize;
    let mut offset = 1usize;
    while offset <= total {
        let idx = cursor.wrapping_sub(offset) % HISTORY_CAP;
        if HISTORY_SLOTS[idx].load(Ordering::Relaxed) == slot {
            if seen == steps {
                let restored = HISTORY_VALUES[idx].load(Ordering::Relaxed);
                if let Some(s) = ISHARA_SLOTS.get(slot) {
                    s.store(restored, Ordering::Relaxed);
                }
                return restored;
            }
            seen += 1;
        }
        offset += 1;
    }
    chai_ishara_lo(slot)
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
    fn ishara_lo_rakho_and_time_travel_work() {
        let slot = 3;
        assert_eq!(chai_ishara_rakho(slot, 10), 10);
        assert_eq!(chai_ishara_rakho(slot, 20), 20);
        assert_eq!(chai_ishara_rakho(slot, 30), 30);
        assert!(chai_ishara_itihaas_ginti() >= 3);
        assert_eq!(chai_ishara_lo(slot), 30);
        assert_eq!(chai_ishara_peeche(slot, 1), 20);
        assert_eq!(chai_ishara_lo(slot), 20);
    }
}
