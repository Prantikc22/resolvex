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
                    hero
                    if let error { Text(error).font(.system(size: 14)).foregroundStyle(RX.brick) }

                    if let o = overview {
                        if !o.pendingActions.isEmpty {
                            section("Needs your approval", count: o.pendingActions.count) {
                                ForEach(o.pendingActions) { a in
                                    NavigationLink(value: a.plan_id ?? "") {
                                        HStack(spacing: 10) {
                                            Circle().fill(RX.amber).frame(width: 8, height: 8)
                                            Text(a.title).font(.system(size: 15, weight: .medium)).lineLimit(1)
                                            Spacer()
                                            StatusChip(status: a.status)
                                        }
                                        .padding(14)
                                        .background(RX.amberWash.opacity(0.7), in: RoundedRectangle(cornerRadius: 16, style: .continuous))
                                        .overlay(RoundedRectangle(cornerRadius: 16, style: .continuous).stroke(RX.amber.opacity(0.25), lineWidth: 1))
                                    }.buttonStyle(.plain)
                                }
                            }
                        }
                        if let ic = o.inboxCloser {
                            NavigationLink(value: InboxCloserRoute()) {
                                VStack(alignment: .leading, spacing: 8) {
                                    HStack {
                                        Label("Inbox Closer", systemImage: "tray").font(.system(size: 13, weight: .medium)).foregroundStyle(RX.muted)
                                        Spacer()
                                        Image(systemName: "chevron.right").font(.system(size: 13, weight: .semibold)).foregroundStyle(RX.muted)
                                    }
                                    if ic.connected {
                                        Text(ic.youOwe + ic.owedToYou == 0 ? "Inbox closed. Nobody is waiting on you." : "\(ic.youOwe) \(ic.youOwe == 1 ? "reply" : "replies") you owe · \(ic.owedToYou) waiting")
                                            .font(.system(size: 18, weight: .semibold)).tracking(-0.4)
                                        ForEach(ic.top.prefix(2)) { t in
                                            HStack(alignment: .top) {
                                                Text(t.name ?? "Someone").font(.system(size: 13, weight: .semibold))
                                                Text(t.reason ?? t.subject ?? "").font(.system(size: 13)).foregroundStyle(RX.ink2).lineLimit(1)
                                            }
                                        }
                                    } else {
                                        Text("How many replies do you owe?").font(.system(size: 18, weight: .semibold)).tracking(-0.4)
                                        + Text(" Find out free.").font(RX.serif(18)).foregroundColor(RX.signalInk)
                                    }
                                }
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .rxCard()
                            }.buttonStyle(.plain)
                        }
                        if let b = o.booked, let url = URL(string: b.url) {
                            HStack(spacing: 12) {
                                Image(systemName: "calendar.badge.checkmark").font(.system(size: 20)).foregroundStyle(RX.signal)
                                VStack(alignment: .leading, spacing: 2) {
                                    Text("Your booking link").font(.system(size: 15, weight: .semibold))
                                    Text(b.upcoming == 0 ? url.host().map { "\($0)\(url.path())" } ?? b.url : "\(b.upcoming) upcoming \(b.upcoming == 1 ? "booking" : "bookings")")
                                        .font(.system(size: 12.5)).foregroundStyle(RX.muted).lineLimit(1)
                                }
                                Spacer()
                                ShareLink(item: url) { Image(systemName: "square.and.arrow.up").font(.system(size: 16, weight: .semibold)) }
                            }
                            .rxCard()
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
                            stat("\(o.stats.wordsDictatedThisWeek)", "words dictated", RX.signalInk, RX.signalWash)
                            stat("\(max(0, o.stats.minutesSavedEstimate))", "min saved (est.)", RX.moss, RX.mossWash)
                        }
                        section("Recently captured") {
                            ForEach(o.captures) { c in
                                NavigationLink(value: CaptureSummary(id: c.id, kind: c.kind, title: c.title, summary: c.summary, status: c.status, occurred_at: c.occurred_at, duration_seconds: nil, preview: nil)) {
                                    HStack(alignment: .top, spacing: 12) {
                                        KindChip(kind: c.kind)
                                        VStack(alignment: .leading, spacing: 4) {
                                            Text("\(kindLabel(c.kind)) · \(relative(c.occurred_at))").font(RX.mono(11)).foregroundStyle(RX.muted)
                                            Text(c.title).font(.system(size: 16, weight: .medium))
                                            if let s = c.summary { Text(s).font(.system(size: 14)).foregroundStyle(RX.ink2).lineLimit(2) }
                                        }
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
            .navigationDestination(for: InboxCloserRoute.self) { _ in InboxCloserView() }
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

    /// The blue greeting block: date, name and what's waiting, at a glance.
    private var hero: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(Date().formatted(.dateTime.weekday(.wide).month(.wide).day())).font(.system(size: 13, weight: .medium)).foregroundStyle(.white.opacity(0.75))
            HStack(alignment: .firstTextBaseline, spacing: 0) {
                Text(greeting).font(RX.display(32)).tracking(-1.3)
                if let name = session.me?.user.name?.split(separator: " ").first {
                    Text(", \(name)").font(RX.serif(32))
                }
            }
            .minimumScaleFactor(0.8).lineLimit(1)
            if let o = overview {
                HStack(spacing: 8) {
                    heroPill("\(o.pendingActions.count)", "to approve", "checkmark.seal.fill")
                    heroPill("\(o.tasks.count)", "on your plate", "tray.full.fill")
                }
                .padding(.top, 10)
            }
        }
        .foregroundStyle(.white)
        .padding(20)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(RX.signal, in: RoundedRectangle(cornerRadius: 26, style: .continuous))
        .shadow(color: RX.signal.opacity(0.35), radius: 18, y: 10)
    }

    private func heroPill(_ value: String, _ label: String, _ icon: String) -> some View {
        HStack(spacing: 6) {
            Image(systemName: icon).font(.system(size: 12, weight: .semibold))
            Text(value).font(.system(size: 14, weight: .bold)).monospacedDigit()
            Text(label).font(.system(size: 13, weight: .medium)).opacity(0.85)
        }
        .padding(.horizontal, 11).padding(.vertical, 7)
        .background(.white.opacity(0.18), in: Capsule())
        .contentTransition(.numericText())
    }

    @ViewBuilder private func section<Content: View>(_ title: String, count: Int? = nil, @ViewBuilder content: () -> Content) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 8) {
                Text(title).font(.system(size: 17, weight: .semibold)).tracking(-0.4)
                if let count {
                    Text("\(count)").font(.system(size: 12, weight: .bold)).foregroundStyle(.white)
                        .padding(.horizontal, 7).padding(.vertical, 2).background(RX.amber, in: Capsule())
                }
            }
            content()
        }
    }

    private func stat(_ value: String, _ label: String, _ fg: Color, _ bg: Color) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(value).font(RX.display(34)).tracking(-1.5).foregroundStyle(fg).contentTransition(.numericText())
            Text(label).font(.system(size: 12, weight: .medium)).foregroundStyle(fg.opacity(0.8))
        }
        .padding(16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(bg, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
    }
}

/// A satisfying check: draws, pops, haptic.
struct CheckCircle: View {
    let action: () async -> Void
    @State private var done = false
    @State private var burst = false
    private static let colors: [Color] = [RX.signal, RX.moss, Color(red: 0.96, green: 0.65, blue: 0.14), RX.brick]
    var body: some View {
        Button {
            guard !done else { return }
            UINotificationFeedbackGenerator().notificationOccurred(.success)
            withAnimation(.spring(response: 0.3, dampingFraction: 0.5)) { done = true }
            withAnimation(.easeOut(duration: 0.55)) { burst = true }
            Task {
                try? await Task.sleep(for: .milliseconds(650))
                await action()
            }
        } label: {
            ZStack {
                if done {
                    ForEach(0..<8, id: \.self) { i in
                        let a = Double(i) / 8 * 2 * .pi
                        Circle().fill(Self.colors[i % 4]).frame(width: 5, height: 5)
                            .offset(x: burst ? cos(a) * 20 : 0, y: burst ? sin(a) * 20 : 0)
                            .opacity(burst ? 0 : 1)
                    }
                }
                Circle().stroke(done ? RX.moss : RX.muted.opacity(0.6), lineWidth: 2).background(Circle().fill(done ? RX.moss : .clear))
                Image(systemName: "checkmark").font(.system(size: 11, weight: .bold)).foregroundStyle(RX.paper).scaleEffect(done ? 1 : 0.2).opacity(done ? 1 : 0)
            }
            .frame(width: 22, height: 22)
            .scaleEffect(done ? 1.1 : 1)
        }
        .buttonStyle(.plain)
        .accessibilityLabel("Complete")
    }
}
