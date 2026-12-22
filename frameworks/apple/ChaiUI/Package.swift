// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "ChaiUI",
    platforms: [.iOS(.v16), .macOS(.v13)],
    products: [
        .library(name: "ChaiUI", targets: ["ChaiUI"]),
    ],
    targets: [
        .target(name: "ChaiUI", path: "Sources/ChaiUI"),
    ]
)
