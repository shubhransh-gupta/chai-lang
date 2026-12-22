// swift-tools-version: 5.9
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
