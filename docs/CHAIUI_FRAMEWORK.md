# ChaiUI Framework — Complete API Reference (iOS, Android & Web)

**ChaiUI** gives you one simple set of UI and app APIs across **all three platforms**:
- **iOS / macOS:** [`frameworks/apple/ChaiUI/`](../frameworks/apple/ChaiUI/) (`import ChaiUI`)
- **Android:** [`frameworks/android/chaiui/ChaiUI.kt`](../frameworks/android/chaiui/ChaiUI.kt) (`import dev.chai.ui.*`)
- **Web (HTML / JS):** [`frameworks/web/chaiui.js`](../frameworks/web/chaiui.js) (`import { ... } from './chaiui.js'`)

> Full illustrated version on the website: **https://shubhransh-gupta.github.io/chai-lang/chaiui.html**

---

## 1. Layout Components

### `ChaiUparNeeche` (Vertical Stack)
**What it does:** Places elements one below another (top to bottom) with clean spacing (default `12`).

```chai
// In Chai (.chai)
uparNeeche {
    text("Masala Chai")
    text("Rs. 20")
}
```
```swift
// iOS (import ChaiUI)
ChaiUparNeeche(spacing: 12) {
    ChaiText("Masala Chai")
    ChaiText("Rs. 20")
}
```
```kotlin
// Android (import dev.chai.ui.*)
ChaiUparNeeche(spacing = 12.dp) {
    ChaiText("Masala Chai")
    ChaiText("Rs. 20")
}
```
```js
// Web (import from './chaiui.js')
ChaiUparNeeche([ChaiText("Masala Chai"), ChaiText("Rs. 20")], 12);
```

### `ChaiAajuBaju` (Horizontal Row)
**What it does:** Places elements side by side (left to right) — great for button bars, stats, and headers.

```swift
// iOS
ChaiAajuBaju(spacing: 12) {
    ChaiButton("Order") { print("Ordered!") }
    ChaiButton("Cancel") { print("Cancelled!") }
}
```
```js
// Web
ChaiAajuBaju([
  ChaiButton("Order", () => console.log("Ordered!")),
  ChaiButton("Cancel", () => console.log("Cancelled!"))
]);
```

### `ChaiCard` (Container Card)
**What it does:** Wraps any group of elements inside a warm, rounded Chai-themed card with padding.

```swift
ChaiCard {
    ChaiUparNeeche {
        ChaiText("Special Cutting Chai")
        ChaiButton("Add to Cup") { print("Added!") }
    }
}
```

---

## 2. Basic UI Controls

### `ChaiText(value)`
**What it does:** Displays a line of readable text on screen.

```swift
ChaiText("Namaste Dost!")
```

### `ChaiButton(label, action)`
**What it does:** Displays a styled button in Chai's amber theme and runs your action when tapped or clicked.

```swift
ChaiButton("Ek aur Chai!") {
    cups += 1
}
```

---

## 3. App Lifecycle (`AppLifecycleDelegate` / `registerAppLifecycle`)

**What it does:** Notifies your code whenever the app opens, comes back to screen, goes to the background, runs low on memory, or closes.

| Method | Simple English Meaning |
| --- | --- |
| `appShuruHua()` | App has just started |
| `appActiveHua()` | User opened / returned to the app |
| `appBackgroundGaya()` | User switched away or minimized the tab/app |
| `memoryKamHai()` | OS warns memory is low — free caches |
| `appBandHua()` | App or browser tab is closing |

```chai
class MyAppDelegate: AppLifecycleDelegate {
    kaam appBackgroundGaya() {
        rakhoData(key: "lastState", value: "background")
    }
    kaam memoryKamHai() {
        likho("Clearing temporary cache...")
    }
}
```

---

## 4. Multi-Subscriber Pub/Sub (`ChaiPublisher`)

**What it does:** Lets one part of your app broadcast an update (`bhejo`) to **many listeners** (`suno`) at the same time — perfect for live carts, notifications, and counters.

- `suno(handler)` — Subscribe a new listener.
- `bhejo(value)` — Send an event to every subscriber.
- `subscriberCount()` — Check how many listeners are connected.

```js
// Works the same way on iOS, Android, and Web!
const orderUpdates = new ChaiPublisher();
orderUpdates.suno((msg) => console.log("Screen 1:", msg));
orderUpdates.suno((msg) => console.log("Notification:", msg));

orderUpdates.bhejo("Masala Chai ready!");
console.log(orderUpdates.subscriberCount()); // 2
```

---

## 5. Threading & Concurrency (`backgroundMein` / `mainMein`)

**What it does:** Keeps your UI smooth by running heavy work off the main thread (`backgroundMein`) and updating the UI safely back on the main thread (`mainMein`).

```swift
backgroundMein {
    let result = "Heavy API work finished!"
    mainMein {
        print("Update UI safely:", result)
    }
}
```

---

## 6. Local Key-Value Storage (`rakhoData` / `laoData`)

**What it does:** Saves and reads simple string values locally — `UserDefaults` on iOS, in-memory/SharedPrefs store on Android, and `localStorage` on Web.

```chai
rakhoData(key: "favChai", value: "Adrak Chai")
pakka fav = laoData(key: "favChai") ?? "Masala Chai"
likho("Favourite: \(fav)")
```

---

## 7. Web + Backend Full-Stack Example

Use Chai for **both** the webpage and the API server behind it:

```chai
// backend/api.chai — Run with: node src/cli.js run backend/api.chai
server(3000) {
    rasta GET "/menu"(req) {
        wapas ["items": ["Masala Chai", "Adrak Chai", "Cutting Chai"]]
    }

    rasta GET "/ask"(req) {
        pakka sawal = req.query.q ?? "Best chai for rain?"
        pakka jawab = intezar puchho(sawal)
        wapas ["sawal": sawal, "jawab": jawab]
    }
}
```

And render the web page directly using **`frameworks/web/chaiui.js`**:

```html
<div id="root"></div>
<script type="module">
  import { ChaiCard, ChaiUparNeeche, ChaiText, ChaiButton } from './chaiui.js';
  const menu = await fetch('http://localhost:3000/menu').then(r => r.json());
  const ui = ChaiCard([
    ChaiUparNeeche([
      ChaiText("Chai Menu: " + menu.items.join(", ")),
      ChaiButton("Order Masala Chai", () => alert("Order placed!"))
    ])
  ]);
  document.getElementById('root').appendChild(ui);
</script>
```
