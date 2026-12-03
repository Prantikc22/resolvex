import SwiftUI

/// ResolveX visual system on iOS: paper and ink, one signal colour for live states.
enum RX {
    static let paper = Color(red: 1.0, green: 1.0, blue: 1.0)
    static let paper2 = Color(red: 0.953, green: 0.965, blue: 0.984)
    static let card = Color(red: 1.0, green: 1.0, blue: 1.0)
    static let ink = Color(red: 0.043, green: 0.071, blue: 0.125)
    static let ink2 = Color(red: 0.2, green: 0.255, blue: 0.333)
    static let muted = Color(red: 0.392, green: 0.455, blue: 0.545)
    static let line = Color(red: 0.886, green: 0.91, blue: 0.941)
    static let signal = Color(red: 0.114, green: 0.42, blue: 1.0)
    static let signalWash = Color(red: 0.91, green: 0.941, blue: 1.0)
    static let moss = Color(red: 0.180, green: 0.416, blue: 0.298)
    static let mossWash = Color(red: 0.875, green: 0.918, blue: 0.875)
    static let amber = Color(red: 0.659, green: 0.439, blue: 0.102)
    static let amberWash = Color(red: 0.957, green: 0.902, blue: 0.784)
    static let brick = Color(red: 0.698, green: 0.227, blue: 0.133)
    static let brickWash = Color(red: 0.965, green: 0.863, blue: 0.827)
    static let signalInk = Color(red: 0.039, green: 0.31, blue: 0.847)
    static let night = Color(red: 0.071, green: 0.071, blue: 0.067)

    static func display(_ size: CGFloat) -> Font { .system(size: size, weight: .semibold, design: .default) }
    static func serif(_ size: CGFloat) -> Font { .system(size: size, weight: .regular, design: .serif).italic() }
    /// Small metadata in the UI face with tabular figures (no monospace UI text).
    static func mono(_ size: CGFloat) -> Font { .system(size: size + 0.5, weight: .medium).monospacedDigit() }
}

/// The ResolveX mark — a rounded diamond of four lobes around a four-point star.
struct LogoMark: View {
    var animate = false
    var ink: Color = RX.ink
    @State private var shown = true

    var body: some View {
        MarkShape()
            .fill(LinearGradient(colors: [Color(red: 0.812, green: 0.894, blue: 1.0), Color(red: 0.31, green: 0.576, blue: 1.0), Color(red: 0.039, green: 0.31, blue: 0.847)],
                                 startPoint: .topLeading, endPoint: .bottomTrailing),
                  style: FillStyle(eoFill: true))
            .aspectRatio(1, contentMode: .fit)
            .scaleEffect(shown ? 1 : 0.6)
            .rotationEffect(.degrees(shown ? 0 : -45))
            .opacity(shown ? 1 : 0)
            .onAppear {
                guard animate else { return }
                shown = false
                withAnimation(.spring(response: 0.9, dampingFraction: 0.75).delay(0.1)) { shown = true }
            }
    }
}

/// Rounded diamond (outer) + star (hole), in a 48×48 design grid.
struct MarkShape: Shape {
    func path(in rect: CGRect) -> Path {
        let s = rect.width / 48
        func p(_ x: CGFloat, _ y: CGFloat) -> CGPoint { CGPoint(x: x * s, y: y * s) }
        var path = Path()
        path.move(to: p(32.13, 10.21))
        path.addLine(to: p(37.79, 15.87))
        path.addCurve(to: p(37.79, 32.13), control1: p(42.28, 20.36), control2: p(42.28, 27.64))
        path.addLine(to: p(32.13, 37.79))
        path.addCurve(to: p(15.87, 37.79), control1: p(27.64, 42.28), control2: p(20.36, 42.28))
        path.addLine(to: p(10.21, 32.13))
        path.addCurve(to: p(10.21, 15.87), control1: p(5.72, 27.64), control2: p(5.72, 20.36))
        path.addLine(to: p(15.87, 10.21))
        path.addCurve(to: p(32.13, 10.21), control1: p(20.36, 5.72), control2: p(27.64, 5.72))
        path.closeSubpath()
        path.move(to: p(24, 13.2))
        path.addQuadCurve(to: p(34.8, 24), control: p(25.5, 22.5))
        path.addQuadCurve(to: p(24, 34.8), control: p(25.5, 25.5))
        path.addQuadCurve(to: p(13.2, 24), control: p(22.5, 25.5))
        path.addQuadCurve(to: p(24, 13.2), control: p(22.5, 22.5))
        path.closeSubpath()
        return path
    }
}

struct RXLabel: View {
    let text: String
    var body: some View {
        Text(text).font(.system(size: 13, weight: .medium)).foregroundStyle(RX.muted)
    }
}

struct CardBackground: ViewModifier {
    var inverted = false
    func body(content: Content) -> some View {
        content
            .padding(16)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(inverted ? RX.ink : RX.card)
            .foregroundStyle(inverted ? RX.paper : RX.ink)
            .clipShape(RoundedRectangle(cornerRadius: 18, style: .continuous))
            .overlay(RoundedRectangle(cornerRadius: 18, style: .continuous).stroke(inverted ? Color.clear : RX.line, lineWidth: 1))
    }
}

extension View {
    func rxCard(inverted: Bool = false) -> some View { modifier(CardBackground(inverted: inverted)) }
}

struct PillButtonStyle: ButtonStyle {
    var kind: Kind = .ink
    enum Kind { case ink, signal, line, record }
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size: 15, weight: .medium))
            .padding(.horizontal, 18)
            .frame(height: 46)
            .frame(maxWidth: .infinity)
            .background(kind == .ink ? RX.ink : kind == .signal ? RX.signal : kind == .record ? RX.brick : RX.card)
            .foregroundStyle(kind == .line ? RX.ink : Color.white)
            .clipShape(Capsule())
            .overlay(Capsule().stroke(kind == .line ? RX.line : Color.clear, lineWidth: 1))
            .scaleEffect(configuration.isPressed ? 0.97 : 1)
            .animation(.spring(response: 0.25, dampingFraction: 0.7), value: configuration.isPressed)
    }
}

/// A soft ring that breathes behind the record button, inviting the tap.
struct PulseRing: View {
    var active = true
    @State private var on = false
    var body: some View {
        Capsule()
            .stroke(RX.brick.opacity(active ? 0.45 : 0), lineWidth: 2)
            .scaleEffect(x: on ? 1.06 : 1, y: on ? 1.35 : 1)
            .opacity(on ? 0 : 1)
            .onAppear { withAnimation(.easeOut(duration: 1.8).repeatForever(autoreverses: false)) { on = true } }
            .allowsHitTesting(false)
    }
}

struct StatusChip: View {
    let status: String
    var body: some View {
        let (label, fg, bg): (String, Color, Color) = {
            switch status {
            case "completed": return ("Done", RX.moss, RX.mossWash)
            case "failed": return ("Failed", RX.brick, RX.brickWash)
            case "executing": return ("Running", RX.signalInk, RX.signalWash)
            case "approved": return ("Approved", RX.paper, RX.signal)
            case "cancelled": return ("Cancelled", RX.muted, RX.paper2)
            default: return ("Needs approval", RX.amber, RX.paper)
            }
        }()
        Text(label).font(RX.mono(10.5)).padding(.horizontal, 8).padding(.vertical, 4).background(bg).foregroundStyle(fg).clipShape(Capsule())
    }
}

/// A coloured square with the capture type's icon, so kinds read at a glance.
struct KindChip: View {
    let kind: String
    var size: CGFloat = 40
    var body: some View {
        let (icon, fg, bg): (String, Color, Color) = {
            switch kind {
            case "meeting", "recording": return ("person.2.fill", RX.signalInk, RX.signalWash)
            case "voice_note": return ("mic.fill", RX.brick, RX.brickWash)
            case "note": return ("square.and.pencil", RX.amber, RX.amberWash)
            case "document", "import": return ("doc.text.fill", RX.moss, RX.mossWash)
            case "dictation": return ("waveform", RX.signalInk, RX.signalWash)
            default: return ("sparkles", RX.ink2, RX.paper2)
            }
        }()
        Image(systemName: icon)
            .font(.system(size: size * 0.42, weight: .semibold))
            .foregroundStyle(fg)
            .frame(width: size, height: size)
            .background(bg, in: RoundedRectangle(cornerRadius: size * 0.3, style: .continuous))
    }
}

func kindLabel(_ kind: String) -> String { kind.replacingOccurrences(of: "_", with: " ").capitalized }

func relative(_ iso: String?) -> String {
    guard let iso, let date = ISO8601.parse(iso) else { return "" }
    let f = RelativeDateTimeFormatter()
    f.unitsStyle = .short
    return f.localizedString(for: date, relativeTo: Date())
}

enum ISO8601 {
    static func parse(_ value: String) -> Date? {
        let a = ISO8601DateFormatter()
        a.formatOptions = [.withInternetDateTime, .withFractionalSeconds]
        if let d = a.date(from: value) { return d }
        let b = ISO8601DateFormatter()
        b.formatOptions = [.withInternetDateTime]
        return b.date(from: value)
    }
}

/// Renders the assistant's markdown (bold, italics, links, lists) while keeping line breaks.
enum Markdown {
    static func render(_ s: String) -> AttributedString {
        let opts = AttributedString.MarkdownParsingOptions(interpretedSyntax: .inlineOnlyPreservingWhitespace)
        let bulleted = s.replacingOccurrences(of: "(?m)^\\s*[-*] ", with: "• ", options: .regularExpression)
        return (try? AttributedString(markdown: bulleted, options: opts)) ?? AttributedString(s)
    }
}
