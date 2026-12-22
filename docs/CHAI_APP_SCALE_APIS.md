# Chai Large-Scale App & 3D Graphics APIs (Pure Hinglish)

All APIs below extend **ChaiUI** across **iOS**, **Android**, and **Web** — while keeping **3D graphics (`ChaiDrishya`) opt-in** so normal apps remain ultra-lightweight (~5 KB gzipped).

## 1. Commerce & Consumer-App UI (`ChaiUI`)

| Hinglish API | Purpose (Swiggy / Zomato / DoorDash / MakeMyTrip) | Web | iOS (SwiftUI) | Android (Compose) |
| --- | --- | --- | --- | --- |
| `ChaiSoochi` | Windowed / lazy infinite list (500+ items smoothly) | Scroll-windowed DOM | `ScrollView` + `LazyVStack` | `LazyColumn` |
| `ChaiTasveer` | Lazy-loaded async image with rounded corners | `<img loading="lazy">` | `AsyncImage` | Coil/Image slot |
| `ChaiTabBaar` | Section tab switcher | Interactive flex tabs | `TabView` ready | `TabRow` ready |
| `ChaiSheet` | Bottom / modal sheet overlay | Fixed sheet overlay | `.sheet` ready | `ModalBottomSheet` ready |
| `ChaiNaksha` | Map & live rider tracking container | Data-attributed slot | SwiftUI view slot | Compose view slot |
| `ChaiYatra` | Lightweight navigation stack (`aage`, `peeche`, `abhi`) | Stack router + `suno` | `ObservableObject` | Stack class |

## 2. Opt-In 3D Graphics (`frameworks/web/chaidrishya.js`)

```js
import { drishyaBanao } from './frameworks/web/chaidrishya.js';

const scene = drishyaBanao({ width: 960, height: 540 })
  .cameraRakho({ x: 0, y: 2, z: 6, fov: 60 })
  .prakashJodo({ type: 'directional', intensity: 1.2, color: '#ffbe76' });

scene.aakaarJodo({ id: 'kulhad', shape: 'cylinder', color: '#e07b39' });
scene.ghoomao('kulhad', { ry: 0.4 });
scene.chaluDrishya(document.getElementById('canvas'));
```

> **Production 3D roadmap:** Swap `ChaiDrishya`'s backend cleanly to **WebGPU** (Web), **Metal / RealityKit** (iOS/macOS), and **Vulkan / Filament** (Android) while keeping the exact same Hinglish scene-graph API.
