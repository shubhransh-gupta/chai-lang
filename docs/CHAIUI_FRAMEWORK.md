# ChaiUI Framework

Just like `import SwiftUI` or Jetpack Compose, **ChaiUI** ships as an importable framework for both Apple and Android so developers can access every Chai declarative component and platform API with a single import.

## Apple (iOS / macOS — Swift Package)

Location: [`frameworks/apple/ChaiUI/`](../frameworks/apple/ChaiUI/)

```swift
import ChaiUI

struct HomeView: View {
    @State private var cups = 0

    var body: some View {
        ChaiCard {
            ChaiUparNeeche {
                ChaiText("Chai Counter: \(cups)")
                ChaiAajuBaju {
                    ChaiButton("Ek aur Chai!") { cups += 1 }
                    ChaiButton("Reset") { cups = 0 }
                }
            }
        }
    }
}
```

Also included in `import ChaiUI`:
- `AppLifecycleDelegate` (`appShuruHua`, `appActiveHua`, `appBackgroundGaya`, `appBandHua`, `memoryKamHai`)
- `ChaiPublisher<T>` (`suno`, `bhejo`, `subscriberCount`)
- `backgroundMein { ... }` / `mainMein { ... }` (GCD queues)
- `rakhoData(key:value:)` / `laoData(key:)` (`UserDefaults.standard`)

## Android (Kotlin / Jetpack Compose)

Location: [`frameworks/android/chaiui/ChaiUI.kt`](../frameworks/android/chaiui/ChaiUI.kt)

```kotlin
import dev.chai.ui.*

@Composable
fun HomeView() {
    ChaiCard {
        ChaiUparNeeche {
            ChaiText("Chai Counter")
            ChaiAajuBaju {
                ChaiButton("Ek aur Chai!") { /* ... */ }
            }
        }
    }
}
```
