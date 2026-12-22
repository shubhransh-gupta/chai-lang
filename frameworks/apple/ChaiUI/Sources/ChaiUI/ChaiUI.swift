import Foundation
import Dispatch
import SwiftUI

// MARK: - App Lifecycle Delegate

public protocol AppLifecycleDelegate: AnyObject {
    func appShuruHua()
    func appActiveHua()
    func appBackgroundGaya()
    func appBandHua()
    func memoryKamHai()
}

public extension AppLifecycleDelegate {
    func appShuruHua() {}
    func appActiveHua() {}
    func appBackgroundGaya() {}
    func appBandHua() {}
    func memoryKamHai() {}
}

// MARK: - Reactive Multi-Subscriber Pub/Sub

public final class ChaiPublisher<T> {
    private var subscribers: [(T) -> Void] = []

    public init() {}

    public func suno(_ handler: @escaping (T) -> Void) {
        subscribers.append(handler)
    }

    public func bhejo(_ value: T) {
        for sub in subscribers {
            sub(value)
        }
    }

    public func subscriberCount() -> Int {
        subscribers.count
    }
}

// MARK: - GCD / Threading Helpers

public func backgroundMein(_ work: @escaping () -> Void) {
    DispatchQueue.global(qos: .userInitiated).async(execute: work)
}

public func mainMein(_ work: @escaping () -> Void) {
    DispatchQueue.main.async(execute: work)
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

public struct ChaiCard<Content: View>: View {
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

public struct ChaiText: View {
    private let value: String

    public init(_ value: String) {
        self.value = value
    }

    public var body: some View {
        Text(value)
    }
}

public struct ChaiButton: View {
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
