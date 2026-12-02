import AppIntents
import SwiftUI

/// One-press capture: Siri, the Shortcuts app, the Action Button, Control
/// Center or Spotlight can start a ResolveX voice note. The app opens on the
/// Record tab already recording; it's saved to the user's memory when they stop.
@MainActor
@Observable
final class QuickCapture {
    static let shared = QuickCapture()
    /// Bumped each time a quick voice note is requested.
    var requests = 0
}

struct StartVoiceNoteIntent: AppIntent {
    static let title: LocalizedStringResource = "Record a voice note"
    static let description = IntentDescription("Starts a ResolveX voice note. Stop it in the app to save it to your memory.")
    static let openAppWhenRun = true

    @MainActor
    func perform() async throws -> some IntentResult {
        QuickCapture.shared.requests += 1
        return .result()
    }
}

struct ResolveXShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(
            intent: StartVoiceNoteIntent(),
            phrases: [
                "Record a voice note in \(.applicationName)",
                "Start a \(.applicationName) voice note",
                "Remember this with \(.applicationName)",
            ],
            shortTitle: "Voice note",
            systemImageName: "waveform.badge.mic"
        )
    }
}
