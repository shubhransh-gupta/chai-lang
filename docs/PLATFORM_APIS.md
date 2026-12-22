# Chai Native Platform APIs

Every native Swift & Android Kotlin file emitted by `chai-rs` automatically exposes unified, everyday Hinglish platform APIs so your code stays clean and portable while accessing real OS power.

## 1. App Lifecycle Delegate (`AppLifecycleDelegate`)

Implement `AppLifecycleDelegate` to react to OS lifecycle transitions on iOS (`UIApplicationDelegate` / `ScenePhase`) and Android (`Activity` / `LifecycleObserver`):

| Method | Meaning | iOS Equivalent | Android Equivalent |
| --- | --- | --- | --- |
| `appShuruHua()` | App finished launching | `didFinishLaunching` | `onCreate` |
| `appActiveHua()` | App entered foreground | `didBecomeActive` | `onResume` |
| `appBackgroundGaya()` | App moved to background | `didEnterBackground` | `onPause` / `onStop` |
| `appBandHua()` | App is terminating | `willTerminate` | `onDestroy` |
| `memoryKamHai()` | OS low-memory pressure | `didReceiveMemoryWarning` | `onTrimMemory` |

```chai
class ChaiAppDelegate: AppLifecycleDelegate {
    kaam appBackgroundGaya() {
        rakhoData(key: "lastState", value: "background")
    }
}
```

## 2. Multi-Subscriber Pub/Sub (`ChaiPublisher<T>`)

Publish events to multiple listeners simultaneously — works like Apple Combine `PassthroughSubject` / Kotlin `MutableSharedFlow`:

- `publisher.suno { value in ... }` — subscribe a listener
- `publisher.bhejo(value)` — broadcast an event to all subscribers
- `publisher.subscriberCount()` — number of active listeners

## 3. Concurrency & GCD Queues

- `backgroundMein { ... }` — runs on background thread (`DispatchQueue.global(qos: .userInitiated).async`)
- `mainMein { ... }` — dispatches back to UI/main thread (`DispatchQueue.main.async`)

## 4. Local Key-Value Storage

- `rakhoData(key: "token", value: "abc")` — persists via `UserDefaults.standard` (iOS) / local store (Android)
- `laoData(key: "token")` — returns optional `Text?`
