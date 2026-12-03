import SwiftUI
import UserNotifications

@main
struct ResolveXApp: App {
    @State private var session = SessionStore()

    var body: some Scene {
        WindowGroup {
            Group {
                if session.signedIn {
                    RootTabs()
                } else {
                    SignInView()
                }
            }
            .environment(session)
            .tint(RX.ink)
            .preferredColorScheme(.light)
            .task {
                API.shared.onSignedOut = { session.signOut() }
                if session.signedIn { await session.refresh() }
            }
        }
    }
}

@Observable
final class SessionStore {
    var signedIn = Keychain.read() != nil
    var me: Me?
    let recorder = Recorder()

    func refresh() async {
        if let me: Me = try? await API.shared.request("/api/me") {
            await MainActor.run { self.me = me }
        }
    }

    func signOut() {
        Keychain.write(nil)
        me = nil
        signedIn = false
    }

    /// Mirrors scheduled reminders as local notifications on this iPhone.
    func syncReminders() async {
        struct List: Decodable { let reminders: [ReminderItem] }
        guard let list: List = try? await API.shared.request("/api/reminders?status=scheduled") else { return }
        let center = UNUserNotificationCenter.current()
        let granted = (try? await center.requestAuthorization(options: [.alert, .sound])) ?? false
        guard granted else { return }
        center.removeAllPendingNotificationRequests()
        for r in list.reminders.prefix(60) {
            guard let date = ISO8601.parse(r.remind_at), date > Date() else { continue }
            let content = UNMutableNotificationContent()
            content.title = "ResolveX reminder"
            content.body = r.title
            content.sound = .default
            let comps = Calendar.current.dateComponents([.year, .month, .day, .hour, .minute], from: date)
            try? await center.add(UNNotificationRequest(identifier: r.id, content: content, trigger: UNCalendarNotificationTrigger(dateMatching: comps, repeats: false)))
        }
    }
}

struct RootTabs: View {
    @Environment(SessionStore.self) private var session
    @State private var tab = 0
    @State private var handled = 0
    private let quick = QuickCapture.shared
    var body: some View {
        TabView(selection: $tab) {
            TodayView().tabItem { Image(systemName: "sun.horizon"); Text("Today") }.tag(0)
            RecordView().tabItem { Image(systemName: "record.circle"); Text("Record") }.tag(1)
            AskView().tabItem { Image(systemName: "bubble.left.and.text.bubble.right"); Text("Ask") }.tag(2)
            MemoryView().tabItem { Image(systemName: "books.vertical"); Text("Memory") }.tag(3)
            TasksView().tabItem { Image(systemName: "checklist"); Text("Tasks") }.tag(4)
        }
        .tint(RX.signal)
        .sensoryFeedback(.selection, trigger: tab)
        .task { await session.syncReminders() }
        // Siri / Shortcuts / Action Button: jump to Record and start a voice note.
        .onChange(of: quick.requests) { _, _ in startQuickNote() }
        .onAppear { startQuickNote() }
    }

    private func startQuickNote() {
        guard quick.requests > handled else { return }
        handled = quick.requests
        tab = 1
        guard session.recorder.state != .recording, session.recorder.state != .starting else { return }
        Task { await session.recorder.start(kind: "voice_note", title: "", consent: false) }
    }
}
