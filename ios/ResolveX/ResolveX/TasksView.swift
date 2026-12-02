import SwiftUI

struct TasksView: View {
    @Environment(SessionStore.self) private var session
    @State private var tasks: [TaskItem] = []
    @State private var reminders: [ReminderItem] = []
    @State private var newTitle = ""
    @State private var error: String?

    var body: some View {
        NavigationStack {
            List {
                Section {
                    HStack {
                        TextField("Add a task — “send deck to Priya Friday”", text: $newTitle).submitLabel(.done).onSubmit { Task { await add() } }
                        Button("Add") { Task { await add() } }.disabled(newTitle.trimmingCharacters(in: .whitespaces).isEmpty)
                    }
                }
                let open = tasks.filter { $0.status == "open" }
                let suggested = tasks.filter { $0.status == "suggested" }
                Section("Open") {
                    if open.isEmpty { Text("All clear.").foregroundStyle(RX.muted) }
                    ForEach(open) { t in
                        HStack(alignment: .top, spacing: 12) {
                            CheckCircle { await set(t, "done") }
                            VStack(alignment: .leading, spacing: 2) {
                                Text(t.title)
                                HStack(spacing: 6) {
                                    if t.is_commitment { Text("you promised").font(RX.mono(10.5)).foregroundStyle(RX.signal) }
                                    if let due = t.due_at { Text(relative(due)).font(RX.mono(11)).foregroundStyle(RX.muted) }
                                }
                            }
                        }
                        .swipeActions { Button("Remove", role: .destructive) { Task { await set(t, "dismissed") } } }
                    }
                }
                if !suggested.isEmpty {
                    Section("Suggested from your meetings") {
                        ForEach(suggested) { t in
                            VStack(alignment: .leading, spacing: 6) {
                                Text(t.title)
                                if let q = t.source_quote { Text("“\(q)”").font(RX.serif(13.5)).foregroundStyle(RX.muted) }
                                HStack {
                                    Button("Accept") { Task { await set(t, "open") } }.buttonStyle(.borderedProminent).tint(RX.ink)
                                    Button("Dismiss") { Task { await set(t, "dismissed") } }.buttonStyle(.bordered)
                                }.font(.system(size: 13))
                            }.padding(.vertical, 4)
                        }
                    }
                }
                Section("Reminders") {
                    if reminders.isEmpty { Text("No reminders. Ask: “remind me to… tomorrow 9am”.").foregroundStyle(RX.muted) }
                    ForEach(reminders) { r in
                        HStack { Image(systemName: "bell").foregroundStyle(RX.muted); Text(r.title); Spacer(); Text(relative(r.remind_at)).font(RX.mono(11)).foregroundStyle(RX.muted) }
                    }
                }
                if let error { Text(error).foregroundStyle(RX.brick) }
            }
            .scrollContentBackground(.hidden)
            .background(RX.paper)
            .navigationTitle("Tasks")
            .refreshable { await load() }
            .task { await load() }
        }
    }

    private func load() async {
        struct T: Decodable { let tasks: [TaskItem] }
        struct R: Decodable { let reminders: [ReminderItem] }
        do {
            tasks = (try await API.shared.request("/api/tasks?status=open,suggested", as: T.self)).tasks
            reminders = (try await API.shared.request("/api/reminders?status=scheduled", as: R.self)).reminders
            error = nil
            await session.syncReminders()
        } catch { self.error = error.localizedDescription }
    }

    private func add() async {
        let title = newTitle.trimmingCharacters(in: .whitespaces)
        guard !title.isEmpty else { return }
        newTitle = ""
        struct Body: Encodable { let title: String; let parseDates: Bool }
        let _: Empty? = try? await API.shared.request("/api/tasks", method: "POST", json: Body(title: title, parseDates: true))
        await load()
    }

    private func set(_ t: TaskItem, _ status: String) async {
        struct Body: Encodable { let status: String }
        let _: Empty? = try? await API.shared.request("/api/tasks/\(t.id)", method: "PATCH", json: Body(status: status))
        await load()
    }
}
