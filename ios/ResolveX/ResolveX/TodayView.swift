import SwiftUI

struct TodayView: View {
    @Environment(SessionStore.self) private var session
    @State private var overview: Overview?
    @State private var error: String?
    @State private var confirmDelete = false
    @State private var deleting = false

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 24) {
                    VStack(alignment: .leading, spacing: 4) {
                        RXLabel(text: Date().formatted(.dateTime.weekday(.wide).month(.wide).day()))
                        HStack(alignment: .firstTextBaseline, spacing: 0) {
                            Text(greeting).font(RX.display(34)).tracking(-1.4)
                            if let name = session.me?.user.name?.split(separator: " ").first {
                                Text(", \(name)").font(RX.serif(34))
                            }
                        }
                    }
                    if let error { Text(error).font(.system(size: 14)).foregroundStyle(RX.brick) }

                    if let o = overview {
                        if !o.pendingActions.isEmpty {
                            section("Needs your approval") {
                                ForEach(o.pendingActions) { a in
                                    NavigationLink(value: a.plan_id ?? "") {
                                        HStack { Text(a.title).font(.system(size: 15)).lineLimit(1); Spacer(); StatusChip(status: a.status) }.rxCard()
                                    }.buttonStyle(.plain)
                                }
                            }
                        }
                        section("On your plate") {
                            if o.tasks.isEmpty { Text("Nothing open. Ask ResolveX to remind you of something.").font(.system(size: 14)).foregroundStyle(RX.muted) }
                            ForEach(o.tasks) { t in
                                HStack(alignment: .top, spacing: 12) {
                                    CheckCircle { await complete(t.id) }
                                    VStack(alignment: .leading, spacing: 2) {
                                        Text(t.title).font(.system(size: 15))
                                        if let due = t.due_at { Text("Due \(relative(due))").font(RX.mono(11)).foregroundStyle(RX.muted) }
                                    }
                                    Spacer()
                                }
                                .padding(.vertical, 6)
                            }
                        }
                        HStack(spacing: 10) {
                            stat("\(o.stats.wordsDictatedThisWeek)", "words dictated")
                            stat("\(max(0, o.stats.minutesSavedEstimate))", "min saved (est.)")
                        }
                        section("Recently captured") {
                            ForEach(o.captures) { c in
                                NavigationLink(value: CaptureSummary(id: c.id, kind: c.kind, title: c.title, summary: c.summary, status: c.status, occurred_at: c.occurred_at, duration_seconds: nil, preview: nil)) {
                                    VStack(alignment: .leading, spacing: 4) {
                                        Text("\(c.kind.replacingOccurrences(of: "_", with: " ").capitalized) · \(relative(c.occurred_at))").font(RX.mono(11)).foregroundStyle(RX.muted)
                                        Text(c.title).font(.system(size: 16, weight: .medium))
                                        if let s = c.summary { Text(s).font(.system(size: 14)).foregroundStyle(RX.ink2).lineLimit(2) }
                                    }.rxCard()
                                }.buttonStyle(.plain)
                            }
                        }
                    } else if error == nil {
                        ProgressView().frame(maxWidth: .infinity).padding(.top, 40)
                    }
                }
                .padding(20)
            }
            .background(RX.paper)
            .refreshable { await load() }
            .task { await load() }
            .navigationDestination(for: CaptureSummary.self) { CaptureDetailView(id: $0.id) }
            .navigationDestination(for: String.self) { PlanView(planId: $0) }
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Menu {
                        if let email = session.me?.user.email { Text(email) }
                        Text(session.me?.workspace.plan == "pro" ? "Pro plan" : session.me?.workspace.plan == "lifetime" ? "Founding Lifetime" : "Free plan")
                        Link("Open ResolveX on the web", destination: APIConfig.baseURL.appendingPathComponent("app"))
                        Link("Privacy policy", destination: APIConfig.baseURL.appendingPathComponent("privacy"))
                        Button("Sign out") { session.signOut() }
                        Button("Delete account…", role: .destructive) { confirmDelete = true }
                    } label: { LogoMark().frame(width: 26) }
                }
            }
            .alert("Delete your ResolveX account?", isPresented: $confirmDelete) {
                Button("Cancel", role: .cancel) {}
                Button(deleting ? "Deleting…" : "Delete everything", role: .destructive) { Task { await deleteAccount() } }
            } message: {
                Text("This permanently deletes your account, meetings, notes, memory and tasks on every device. It can't be undone. Paid subscriptions are cancelled.")
            }
        }
    }

    private func deleteAccount() async {
        deleting = true
        defer { deleting = false }
        do {
            let _: Empty = try await API.shared.request("/api/account", method: "DELETE", json: ["confirm": "DELETE"])
            session.signOut()
        } catch {
            self.error = "Couldn't delete your account. Check your connection and try again, or delete it from Settings on the web."
        }
    }

    private var greeting: String {
        let h = Calendar.current.component(.hour, from: Date())
        return h < 5 ? "Working late" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"
    }

    private func load() async {
        do {
            overview = try await API.shared.request("/api/overview")
            error = nil
        } catch { self.error = error.localizedDescription }
    }

    private func complete(_ id: String) async {
        struct Body: Encodable { let status: String }
        let _: Empty? = try? await API.shared.request("/api/tasks/\(id)", method: "PATCH", json: Body(status: "done"))
        await load()
    }

    @ViewBuilder private func section<Content: View>(_ title: String, @ViewBuilder content: () -> Content) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            Text(title).font(.system(size: 17, weight: .semibold)).tracking(-0.4)
            content()
        }
    }

    private func stat(_ value: String, _ label: String) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(value).font(RX.display(34)).tracking(-1.5)
            Text(label).font(.system(size: 12)).foregroundStyle(RX.muted)
        }.rxCard()
    }
}

/// A satisfying check: draws, pops, haptic.
struct CheckCircle: View {
    let action: () async -> Void
    @State private var done = false
    var body: some View {
        Button {
            guard !done else { return }
            UIImpactFeedbackGenerator(style: .medium).impactOccurred()
            withAnimation(.spring(response: 0.3, dampingFraction: 0.5)) { done = true }
            Task {
                try? await Task.sleep(for: .milliseconds(450))
                await action()
            }
        } label: {
            ZStack {
                Circle().stroke(done ? RX.moss : RX.ink2, lineWidth: 1.5).background(Circle().fill(done ? RX.moss : .clear))
                Image(systemName: "checkmark").font(.system(size: 11, weight: .bold)).foregroundStyle(RX.paper).scaleEffect(done ? 1 : 0.2).opacity(done ? 1 : 0)
            }
            .frame(width: 22, height: 22)
            .scaleEffect(done ? 1.1 : 1)
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Complete")
    }
}
