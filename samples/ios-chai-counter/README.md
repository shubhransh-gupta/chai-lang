# Chai Counter — iOS Sample App (`.chai`-first) ☕

This entire sample app is written in **Chai (`.chai`)** — there are no hand-written Swift files here.

```text
samples/ios-chai-counter/
├── chai.config.json        # Project config
├── app/
│   ├── Models.chai         # Data models & enums in .chai
│   └── ChaiCounter.chai    # Declarative UI screen in .chai
└── build.sh                # Translates .chai → Xcode/SwiftUI app in build/
```

## Build & Run
```bash
chmod +x build.sh
./build.sh
open build/Package.swift   # Press Cmd + R in Xcode
```
