import Foundation
import Dispatch
import SwiftUI

// MARK: - App Jeevan Niyam (Lifecycle Protocol)

public protocol AppJeevanNiyam: AnyObject {
    func appShuruHua()
    func appSaamneAaya()
    func appPeecheGaya()
    func appBandHua()
    func memoryKamHai()
}

public extension AppJeevanNiyam {
    func appShuruHua() {}
    func appSaamneAaya() {}
    func appPeecheGaya() {}
    func appBandHua() {}
    func memoryKamHai() {}
}

// MARK: - ChaiPrasar (Reactive Multi-Subscriber Pub/Sub)

public final class ChaiPrasar<T> {
    private var sunneWale: [(T) -> Void] = []

    public init() {}

    public func suno(_ handler: @escaping (T) -> Void) {
        sunneWale.append(handler)
    }

    public func bhejo(_ value: T) {
        for sub in sunneWale {
            sub(value)
        }
    }

    public func sunneWaleGinti() -> Int {
        sunneWale.count
    }
}

// MARK: - Threading / GCD Helpers

public func peecheChalaao(_ kaam: @escaping () -> Void) {
    DispatchQueue.global(qos: .userInitiated).async(execute: kaam)
}

public func mukhyaMeinChalaao(_ kaam: @escaping () -> Void) {
    DispatchQueue.main.async(execute: kaam)
}

// MARK: - Local Key-Value Storage

public func rakhoData(key: String, value: String) {
    UserDefaults.standard.set(value, forKey: key)
}

public func laoData(key: String) -> String? {
    UserDefaults.standard.string(forKey: key)
}

// MARK: - Declarative ChaiUI Components (SwiftUI)

public struct ChaiUparNeeche<Content: View>: View {
    private let spacing: CGFloat
    private let content: () -> Content

    public init(spacing: CGFloat = 12, @ViewBuilder content: @escaping () -> Content) {
        self.spacing = spacing
        self.content = content
    }

    public var body: some View {
        VStack(spacing: spacing, content: content)
    }
}

public struct ChaiAajuBaju<Content: View>: View {
    private let spacing: CGFloat
    private let content: () -> Content

    public init(spacing: CGFloat = 12, @ViewBuilder content: @escaping () -> Content) {
        self.spacing = spacing
        self.content = content
    }

    public var body: some View {
        HStack(spacing: spacing, content: content)
    }
}

public struct ChaiDabba<Content: View>: View {
    private let content: () -> Content

    public init(@ViewBuilder content: @escaping () -> Content) {
        self.content = content
    }

    public var body: some View {
        VStack(spacing: 12, content: content)
            .padding(20)
            .background(Color(red: 0.12, green: 0.08, blue: 0.06))
            .cornerRadius(14)
    }
}

public struct ChaiShabd: View {
    private let value: String

    public init(_ value: String) {
        self.value = value
    }

    public var body: some View {
        Text(value)
    }
}

public struct ChaiDabaao: View {
    private let label: String
    private let action: () -> Void

    public init(_ label: String, action: @escaping () -> Void) {
        self.label = label
        self.action = action
    }

    public var body: some View {
        Button(label, action: action)
            .buttonStyle(.borderedProminent)
            .tint(Color(red: 0.88, green: 0.48, blue: 0.22))
    }
}
