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
                Section {
                    if open.isEmpty { Text("All clear.").foregroundStyle(RX.muted) }
                    ForEach(open) { t in
                        HStack(alignment: .top, spacing: 12) {
                            CheckCircle { await set(t, "done") }
                            VStack(alignment: .leading, spacing: 2) {
                                Text(t.title)
                                HStack(spacing: 6) {
                                    if t.is_commitment { Text("you promised").font(.system(size: 11, weight: .semibold)).foregroundStyle(RX.signalInk).padding(.horizontal, 7).padding(.vertical, 2).background(RX.signalWash, in: Capsule()) }
                                    if let due = t.due_at { Text(relative(due)).font(RX.mono(11)).foregroundStyle(RX.muted) }
                                }
                            }
                        }
                        .swipeActions { Button("Remove", role: .destructive) { Task { await set(t, "dismissed") } } }
                    }
                } header: { header("Open", "tray.full.fill", RX.signal, count: open.count) }
                if !suggested.isEmpty {
                    Section {
                        ForEach(suggested) { t in
                            VStack(alignment: .leading, spacing: 8) {
                                Text(t.title).font(.system(size: 16, weight: .medium))
                                if let q = t.source_quote {
                                    Text("“\(q)”").font(RX.serif(14)).foregroundStyle(RX.ink2)
                                        .padding(.leading, 10)
                                        .overlay(alignment: .leading) { Capsule().fill(RX.amber).frame(width: 3) }
                                }
                                HStack {
                                    Button { Task { await set(t, "open") } } label: { Label("Accept", systemImage: "checkmark").foregroundStyle(.white) }
                                        .buttonStyle(.borderedProminent).tint(RX.moss)
                                    Button("Dismiss") { Task { await set(t, "dismissed") } }.buttonStyle(.bordered).tint(RX.muted)
                                }.font(.system(size: 13, weight: .semibold))
                            }.padding(.vertical, 4)
                        }
                    } header: { header("Suggested from your meetings", "sparkles", RX.amber, count: suggested.count) }
                }
                Section {
                    if reminders.isEmpty { Text("No reminders. Ask: “remind me to… tomorrow 9am”.").foregroundStyle(RX.muted) }
                    ForEach(reminders) { r in
                        HStack(spacing: 10) {
                            Image(systemName: "bell.fill").font(.system(size: 13)).foregroundStyle(RX.signalInk).frame(width: 30, height: 30).background(RX.signalWash, in: RoundedRectangle(cornerRadius: 9, style: .continuous))
                            Text(r.title); Spacer(); Text(relative(r.remind_at)).font(RX.mono(11)).foregroundStyle(RX.muted)
                        }
                    }
                } header: { header("Reminders", "bell.fill", RX.moss, count: nil) }
                if let error { Text(error).foregroundStyle(RX.brick) }
            }
            .scrollContentBackground(.hidden)
            .background(RX.paper2)
            .navigationTitle("Tasks")
            .refreshable { await load() }
            .task { await load() }
        }
    }

    private func header(_ title: String, _ icon: String, _ color: Color, count: Int?) -> some View {
        HStack(spacing: 7) {
            Image(systemName: icon).foregroundStyle(color)
            Text(title).foregroundStyle(RX.ink)
            if let count, count > 0 {
                Text("\(count)").font(.system(size: 11, weight: .bold)).foregroundStyle(.white).padding(.horizontal, 6).padding(.vertical, 1).background(color, in: Capsule())
            }
        }
        .font(.system(size: 14, weight: .semibold))
        .textCase(nil)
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
