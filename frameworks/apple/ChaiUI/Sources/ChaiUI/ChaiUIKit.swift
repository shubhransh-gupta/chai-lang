import SwiftUI

// MARK: - ChaiUI Complete Kit (SwiftUI Parity — Pure Everyday Hinglish)

public struct ChaiInput: View {
    private let placeholder: String
    @Binding private var text: String
    public init(_ placeholder: String, text: Binding<String>) {
        self.placeholder = placeholder
        self._text = text
    }
    public var body: some View { TextField(placeholder, text: $text).textFieldStyle(.roundedBorder) }
}

public struct ChaiSearch: View {
    private let placeholder: String
    @Binding private var query: String
    public init(_ placeholder: String = "Khojo...", query: Binding<String>) {
        self.placeholder = placeholder
        self._query = query
    }
    public var body: some View { TextField(placeholder, text: $query).textFieldStyle(.roundedBorder) }
}

public struct ChaiSwitch: View {
    private let label: String
    @Binding private var isOn: Bool
    public init(_ label: String, isOn: Binding<Bool>) {
        self.label = label
        self._isOn = isOn
    }
    public var body: some View { Toggle(label, isOn: $isOn) }
}

public struct ChaiSlider: View {
    @Binding private var value: Double
    private let range: ClosedRange<Double>
    public init(value: Binding<Double>, in range: ClosedRange<Double> = 0...100) {
        self._value = value
        self.range = range
    }
    public var body: some View { Slider(value: $value, in: range) }
}

public struct ChaiTaareekh: View {
    private let label: String
    @Binding private var date: Date
    public init(_ label: String = "Taareekh", selection: Binding<Date>) {
        self.label = label
        self._date = selection
    }
    public var body: some View { DatePicker(label, selection: $date, displayedComponents: .date) }
}

public struct ChaiSamay: View {
    private let label: String
    @Binding private var date: Date
    public init(_ label: String = "Samay", selection: Binding<Date>) {
        self.label = label
        self._date = selection
    }
    public var body: some View { DatePicker(label, selection: $date, displayedComponents: .hourAndMinute) }
}

public struct ChaiStepper: View {
    private let label: String
    @Binding private var value: Int
    private let range: ClosedRange<Int>
    public init(_ label: String = "Ginti", value: Binding<Int>, in range: ClosedRange<Int> = 0...99) {
        self.label = label
        self._value = value
        self.range = range
    }
    public var body: some View { Stepper("\(label): \(value)", value: $value, in: range) }
}

public struct ChaiRating: View {
    let value: Int
    let max: Int
    public init(value: Int, max: Int = 5) {
        self.value = value
        self.max = max
    }
    public var body: some View {
        HStack(spacing: 4) {
            ForEach(1...max, id: \.self) { i in
                Text("★").foregroundColor(i <= value ? Color(red: 0.83, green: 0.64, blue: 0.35) : .gray)
            }
        }
    }
}

public struct ChaiProgress: View {
    let value: Double
    let total: Double
    public init(value: Double, total: Double = 100) {
        self.value = value
        self.total = total
    }
    public var body: some View { ProgressView(value: value, total: total) }
}

public struct ChaiSpinner: View {
    public init() {}
    public var body: some View { ProgressView() }
}

public struct ChaiDivider: View {
    public init() {}
    public var body: some View { Divider() }
}

public struct ChaiSpacer: View {
    public init() {}
    public var body: some View { Spacer() }
}

public struct ChaiBadge: View {
    let text: String
    public init(_ text: String) { self.text = text }
    public var body: some View {
        Text(text)
            .font(.caption.bold())
            .padding(.horizontal, 10)
            .padding(.vertical, 4)
            .background(Color(red: 0.83, green: 0.64, blue: 0.35))
            .foregroundColor(.black)
            .clipShape(Capsule())
    }
}

public struct ChaiAvatar: View {
    let initials: String
    let size: CGFloat
    public init(_ initials: String, size: CGFloat = 40) {
        self.initials = initials
        self.size = size
    }
    public var body: some View {
        Text(initials)
            .font(.headline)
            .frame(width: size, height: size)
            .background(Color(red: 0.88, green: 0.48, blue: 0.22))
            .foregroundColor(.black)
            .clipShape(Circle())
    }
}

public struct ChaiKhaali: View {
    let title: String
    let subtitle: String
    public init(title: String = "Kuch nahi mila", subtitle: String = "") {
        self.title = title
        self.subtitle = subtitle
    }
    public var body: some View {
        VStack(spacing: 6) {
            Text(title).font(.headline)
            Text(subtitle).font(.subheadline).foregroundColor(.secondary)
        }
        .padding(24)
    }
}

public struct ChaiStat: View {
    let label: String
    let value: String
    let hint: String
    public init(label: String, value: String, hint: String = "") {
        self.label = label
        self.value = value
        self.hint = hint
    }
    public var body: some View {
        ChaiDabba {
            Text(label).font(.caption).foregroundColor(.secondary)
            Text(value).font(.title.bold())
            if !hint.isEmpty { Text(hint).font(.caption2) }
        }
    }
}
