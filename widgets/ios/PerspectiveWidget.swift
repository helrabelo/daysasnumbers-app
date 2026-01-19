import WidgetKit
import SwiftUI

// MARK: - Data Model

struct WidgetData: Codable {
    let perspectiveId: String
    let title: String
    let subtitle: String
    let total: Int
    let filled: Int
    let colorFilled: String
    let colorEmpty: String
    let backgroundColor: String
    let textColor: String
    let lastUpdated: Double
}

// MARK: - Timeline Provider

struct PerspectiveProvider: TimelineProvider {
    // App Group identifier - must match React Native side
    static let appGroupIdentifier = "group.com.helskyapps.daysasnumbers"

    func placeholder(in context: Context) -> PerspectiveEntry {
        PerspectiveEntry(date: Date(), data: defaultWidgetData())
    }

    func getSnapshot(in context: Context, completion: @escaping (PerspectiveEntry) -> Void) {
        let entry = PerspectiveEntry(date: Date(), data: loadWidgetData() ?? defaultWidgetData())
        completion(entry)
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<PerspectiveEntry>) -> Void) {
        let currentDate = Date()
        let data = loadWidgetData() ?? defaultWidgetData()
        let entry = PerspectiveEntry(date: currentDate, data: data)

        // Update every hour to catch date-based changes
        let nextUpdate = Calendar.current.date(byAdding: .hour, value: 1, to: currentDate)!
        let timeline = Timeline(entries: [entry], policy: .after(nextUpdate))
        completion(timeline)
    }

    private func loadWidgetData() -> WidgetData? {
        guard let containerURL = FileManager.default.containerURL(
            forSecurityApplicationGroupIdentifier: Self.appGroupIdentifier
        ) else {
            return nil
        }

        let fileURL = containerURL.appendingPathComponent("widget_data.json")

        guard let data = try? Data(contentsOf: fileURL),
              let widgetData = try? JSONDecoder().decode(WidgetData.self, from: data) else {
            return nil
        }

        return widgetData
    }

    private func defaultWidgetData() -> WidgetData {
        WidgetData(
            perspectiveId: "",
            title: "DaysAsNumbers",
            subtitle: "Open app to configure",
            total: 100,
            filled: 45,
            colorFilled: "#1A1A1A",
            colorEmpty: "#E5E5E5",
            backgroundColor: "#FFFFFF",
            textColor: "#1A1A1A",
            lastUpdated: Date().timeIntervalSince1970 * 1000
        )
    }
}

// MARK: - Timeline Entry

struct PerspectiveEntry: TimelineEntry {
    let date: Date
    let data: WidgetData
}

// MARK: - Widget Views

struct PerspectiveWidgetEntryView: View {
    var entry: PerspectiveProvider.Entry
    @Environment(\.widgetFamily) var family

    var body: some View {
        switch family {
        case .systemSmall:
            SmallWidgetView(data: entry.data)
        case .systemMedium:
            MediumWidgetView(data: entry.data)
        case .systemLarge:
            LargeWidgetView(data: entry.data)
        default:
            SmallWidgetView(data: entry.data)
        }
    }
}

struct SmallWidgetView: View {
    let data: WidgetData

    // Small widget: 6x6 grid max (36 squares)
    private let columns = 6
    private let rows = 6

    var body: some View {
        VStack(spacing: 4) {
            Text(data.title)
                .font(.system(size: 12, weight: .semibold))
                .foregroundColor(Color(hex: data.textColor))
                .lineLimit(1)

            Spacer()

            GridView(
                total: min(data.total, columns * rows),
                filled: min(data.filled, columns * rows),
                columns: columns,
                colorFilled: data.colorFilled,
                colorEmpty: data.colorEmpty
            )

            Spacer()

            Text(data.subtitle)
                .font(.system(size: 10))
                .foregroundColor(Color(hex: data.textColor).opacity(0.6))
                .lineLimit(1)
        }
        .padding(12)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color(hex: data.backgroundColor))
    }
}

struct MediumWidgetView: View {
    let data: WidgetData

    // Medium widget: 12x4 grid (48 squares)
    private let columns = 12
    private let rows = 4

    var body: some View {
        HStack(spacing: 12) {
            VStack(alignment: .leading, spacing: 4) {
                Text(data.title)
                    .font(.system(size: 16, weight: .bold))
                    .foregroundColor(Color(hex: data.textColor))
                    .lineLimit(2)

                Text(data.subtitle)
                    .font(.system(size: 13))
                    .foregroundColor(Color(hex: data.textColor).opacity(0.6))
                    .lineLimit(1)

                Spacer()

                ProgressView(value: Double(data.filled), total: Double(data.total))
                    .progressViewStyle(LinearProgressViewStyle())
                    .tint(Color(hex: data.colorFilled))
            }
            .frame(maxWidth: 100)

            GridView(
                total: min(data.total, columns * rows),
                filled: min(data.filled, columns * rows),
                columns: columns,
                colorFilled: data.colorFilled,
                colorEmpty: data.colorEmpty
            )
            .frame(maxWidth: .infinity)
        }
        .padding(16)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color(hex: data.backgroundColor))
    }
}

struct LargeWidgetView: View {
    let data: WidgetData

    // Large widget: 10x10 grid (100 squares)
    private let columns = 10
    private let rows = 10

    var body: some View {
        VStack(spacing: 12) {
            HStack {
                VStack(alignment: .leading, spacing: 2) {
                    Text(data.title)
                        .font(.system(size: 20, weight: .bold))
                        .foregroundColor(Color(hex: data.textColor))

                    Text(data.subtitle)
                        .font(.system(size: 14))
                        .foregroundColor(Color(hex: data.textColor).opacity(0.6))
                }
                Spacer()
            }

            GridView(
                total: min(data.total, columns * rows),
                filled: scaleFilled(total: data.total, filled: data.filled, maxSquares: columns * rows),
                columns: columns,
                colorFilled: data.colorFilled,
                colorEmpty: data.colorEmpty
            )
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        .padding(20)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color(hex: data.backgroundColor))
    }

    private func scaleFilled(total: Int, filled: Int, maxSquares: Int) -> Int {
        if total <= maxSquares {
            return filled
        }
        let ratio = Double(filled) / Double(total)
        return Int(ratio * Double(maxSquares))
    }
}

struct GridView: View {
    let total: Int
    let filled: Int
    let columns: Int
    let colorFilled: String
    let colorEmpty: String

    var body: some View {
        GeometryReader { geometry in
            let spacing: CGFloat = 2
            let availableWidth = geometry.size.width - CGFloat(columns - 1) * spacing
            let availableHeight = geometry.size.height - CGFloat(rows - 1) * spacing
            let squareSize = min(availableWidth / CGFloat(columns), availableHeight / CGFloat(rows))

            VStack(spacing: spacing) {
                ForEach(0..<rows, id: \.self) { row in
                    HStack(spacing: spacing) {
                        ForEach(0..<columns, id: \.self) { col in
                            let index = row * columns + col
                            if index < total {
                                let squareNumber = total - index
                                let isFilled = squareNumber <= filled
                                RoundedRectangle(cornerRadius: squareSize * 0.15)
                                    .fill(Color(hex: isFilled ? colorFilled : colorEmpty))
                                    .frame(width: squareSize, height: squareSize)
                            } else {
                                Color.clear
                                    .frame(width: squareSize, height: squareSize)
                            }
                        }
                    }
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
        }
    }

    private var rows: Int {
        (total + columns - 1) / columns
    }
}

// MARK: - Color Extension

extension Color {
    init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let a, r, g, b: UInt64
        switch hex.count {
        case 3: // RGB (12-bit)
            (a, r, g, b) = (255, (int >> 8) * 17, (int >> 4 & 0xF) * 17, (int & 0xF) * 17)
        case 6: // RGB (24-bit)
            (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)
        case 8: // ARGB (32-bit)
            (a, r, g, b) = (int >> 24, int >> 16 & 0xFF, int >> 8 & 0xFF, int & 0xFF)
        default:
            (a, r, g, b) = (255, 0, 0, 0)
        }
        self.init(
            .sRGB,
            red: Double(r) / 255,
            green: Double(g) / 255,
            blue: Double(b) / 255,
            opacity: Double(a) / 255
        )
    }
}

// MARK: - Widget Configuration

@main
struct PerspectiveWidget: Widget {
    let kind: String = "PerspectiveWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: PerspectiveProvider()) { entry in
            PerspectiveWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("Perspective")
        .description("View your life perspective at a glance.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}

// MARK: - Preview

struct PerspectiveWidget_Previews: PreviewProvider {
    static var previews: some View {
        let sampleData = WidgetData(
            perspectiveId: "year",
            title: "Your Year",
            subtitle: "45 of 365 days",
            total: 365,
            filled: 45,
            colorFilled: "#1A1A1A",
            colorEmpty: "#E5E5E5",
            backgroundColor: "#FFFFFF",
            textColor: "#1A1A1A",
            lastUpdated: Date().timeIntervalSince1970 * 1000
        )

        Group {
            PerspectiveWidgetEntryView(
                entry: PerspectiveEntry(date: Date(), data: sampleData)
            )
            .previewContext(WidgetPreviewContext(family: .systemSmall))

            PerspectiveWidgetEntryView(
                entry: PerspectiveEntry(date: Date(), data: sampleData)
            )
            .previewContext(WidgetPreviewContext(family: .systemMedium))

            PerspectiveWidgetEntryView(
                entry: PerspectiveEntry(date: Date(), data: sampleData)
            )
            .previewContext(WidgetPreviewContext(family: .systemLarge))
        }
    }
}
