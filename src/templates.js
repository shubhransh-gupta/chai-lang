import fs from 'node:fs';
import path from 'node:path';
import { compile } from './index.js';

export function scaffoldProject(platform, targetDir, chaiFile = null) {
  const absDir = path.resolve(targetDir);
  const srcPath = chaiFile
    ? path.resolve(chaiFile)
    : path.resolve('examples/chai-counter.chai');

  const source = fs.existsSync(srcPath)
    ? fs.readFileSync(srcPath, 'utf8')
    : `parda ChaiCounter {\n    badlo cups: Int = 0\n    dikhao {\n        uparNeeche {\n            text("Chai Counter: \\(cups) cup")\n            button("Ek aur Chai!") { cups = cups + 1 }\n        }\n    }\n}\n`;

  const ast = compile(source, 'ast');
  const firstScreen = ast.body.find((s) => s.type === 'PardaDecl')?.name ?? 'ChaiCounter';

  if (platform === 'ios') {
    const srcDir = path.join(absDir, 'Sources', 'ChaiApp');
    fs.mkdirSync(srcDir, { recursive: true });

    const swiftScreen = compile(source, 'swift');
    fs.writeFileSync(path.join(srcDir, `${firstScreen}.swift`), swiftScreen, 'utf8');

    fs.writeFileSync(
      path.join(srcDir, 'ChaiApp.swift'),
      `import SwiftUI

@main
struct ChaiApp: App {
    var body: some Scene {
        WindowGroup {
            ${firstScreen}()
        }
    }
}
`,
      'utf8'
    );

    fs.writeFileSync(
      path.join(absDir, 'Package.swift'),
      `// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "ChaiApp",
    platforms: [.iOS(.v16), .macOS(.v13)],
    targets: [
        .executableTarget(
            name: "ChaiApp",
            path: "Sources/ChaiApp"
        )
    ]
)
`,
      'utf8'
    );

    fs.writeFileSync(
      path.join(absDir, 'README.md'),
      `# ${firstScreen} (iOS / SwiftUI Sample)

Generated directly from Chai (\`.chai\`).

## Run in Xcode
1. Open \`Package.swift\` in Xcode (File → Open).
2. Select an iOS Simulator or Mac destination.
3. Press **Cmd + R** to run!
`,
      'utf8'
    );

    return { platform: 'ios', dir: absDir, screen: firstScreen };
  }

  if (platform === 'android') {
    const pkgDir = path.join(absDir, 'app', 'src', 'main', 'java', 'dev', 'chai', 'app');
    fs.mkdirSync(pkgDir, { recursive: true });

    const kotlinScreen = compile(source, 'kotlin');
    fs.writeFileSync(
      path.join(pkgDir, `${firstScreen}.kt`),
      `package dev.chai.app\n\n${kotlinScreen}\n`,
      'utf8'
    );

    fs.writeFileSync(
      path.join(pkgDir, 'MainActivity.kt'),
      `package dev.chai.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            MaterialTheme {
                Surface {
                    ${firstScreen}()
                }
            }
        }
    }
}
`,
      'utf8'
    );

    fs.writeFileSync(
      path.join(absDir, 'settings.gradle.kts'),
      `pluginManagement {
    repositories { google(); mavenCentral(); gradlePluginPortal() }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories { google(); mavenCentral() }
}
rootProject.name = "ChaiApp"
include(":app")
`,
      'utf8'
    );

    fs.writeFileSync(
      path.join(absDir, 'app', 'build.gradle.kts'),
      `plugins {
    id("com.android.application") version "8.5.0"
    id("org.jetbrains.kotlin.android") version "2.0.0"
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.0"
}

android {
    namespace = "dev.chai.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "dev.chai.app"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "0.1.0"
    }

    buildFeatures { compose = true }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2024.09.00"))
    implementation("androidx.activity:activity-compose:1.9.2")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.ui:ui")
}
`,
      'utf8'
    );

    fs.writeFileSync(
      path.join(absDir, 'app', 'src', 'main', 'AndroidManifest.xml'),
      `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application android:label="ChaiApp">
        <activity android:name=".MainActivity" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`,
      'utf8'
    );

    fs.writeFileSync(
      path.join(absDir, 'README.md'),
      `# ${firstScreen} (Android / Jetpack Compose Sample)

Generated directly from Chai (\`.chai\`).

## Run in Android Studio
1. Open this folder in Android Studio.
2. Let Gradle sync.
3. Click **Run** on an emulator or physical Android device!
`,
      'utf8'
    );

    return { platform: 'android', dir: absDir, screen: firstScreen };
  }

  throw new Error(`Unknown platform '${platform}'. Use: ios or android`);
}
