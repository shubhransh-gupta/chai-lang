# Chai Counter — Android Sample App (`.chai`-first) ☕

This entire sample app is written in **Chai (`.chai`)** — there are no hand-written Kotlin files here.

```text
samples/android-chai-counter/
├── chai.config.json        # Project config
├── app/
│   ├── Models.chai         # Data models & enums in .chai
│   └── ChaiCounter.chai    # Declarative UI screen in .chai
└── build.sh                # Translates .chai → Android Gradle/Compose app in build/
```

## Build & Run
```bash
chmod +x build.sh
./build.sh
# Then open ./build in Android Studio and click Run!
```
