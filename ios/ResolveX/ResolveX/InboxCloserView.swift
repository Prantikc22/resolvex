import SwiftUI

/// Inbox Closer: replies you owe and replies you're waiting on, from the
/// user's connected Gmail / Outlook. Drafts are sent only when the user taps Send.
struct InboxCloserRoute: Hashable {}

struct InboxLoop: Decodable, Identifiable, Equatable {
    let id: String
    let provider: String
    let direction: String
    let counterpart_name: String?
    let counterpart_email: String?
    let subject: String?
    let quote: String?
    let reason: String?
    let due_at: String?
    let status: String
    let action_id: String?
    let related_note: String?
    let last_message_at: String?
    let locked: Bool?

    var name: String { counterpart_name ?? counterpart_email ?? "Someone" }
}

struct InboxCloserData: Decodable {
    struct Summary: Decodable { let youOwe: Int; let owedToYou: Int; let overdue: Int; let locked: Int; let closedThisMonth: Int }
    struct Scan: Decodable { let created_at: String }
    let items: [InboxLoop]
    let summary: Summary
    let connected: [String]
    let lastScan: Scan?
    let paid: Bool
}

struct ReplyDraft: Decodable, Identifiable {
    struct Payload: Decodable { let body: String?; let to: String?; let missing: [String]? }
    let id: String
    let status: String
    let payload: Payload
    let error: String?
}

struct InboxCloserView: View {
    @State private var data: InboxCloserData?
    @State private var error: String?
    @State private var scanning = false
    @State private var drafting: String?
    @State private var editing: (loop: InboxLoop, draft: ReplyDraft)?
    @State private var showDraft = false

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 22) {
                header
                if let error { Text(error).font(.system(size: 14)).foregroundStyle(RX.brick) }
                if let d = data {
                    if d.connected.isEmpty {
                        connectCard
                    } else {
                        column("You owe", d.items.filter { $0.direction == "you_owe" }, empty: "Nobody is waiting on you.")
                        column("Waiting on them", d.items.filter { $0.direction == "owed_to_you" }, empty: "No one owes you a reply.")
                        if d.summary.locked > 0 { upsell(d.summary.locked) }
                    }
                } else if error == nil {
                    ProgressView().frame(maxWidth: .infinity).padding(.top, 40)
                }
            }
            .padding(20)
        }
        .background(RX.paper)
        .navigationTitle("Inbox Closer")
        .navigationBarTitleDisplayMode(.inline)
        .refreshable { await load() }
        .task { await load() }
        .sheet(isPresented: $showDraft) {
            if let editing {
                DraftSheet(loop: editing.loop, draft: editing.draft) { sent in
                    showDraft = false
                    if sent, var d = data {
                        d = InboxCloserData(items: d.items.filter { $0.id != editing.loop.id }, summary: d.summary, connected: d.connected, lastScan: d.lastScan, paid: d.paid)
                        data = d
                    }
                }
            }
        }
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("Close every loop").font(RX.display(30)).tracking(-1.2)
            + Text(" in your inbox.").font(RX.serif(30))
            Text("Every reply you owe, and everyone who owes you one. Nothing is sent until you tap Send.")
                .font(.system(size: 14)).foregroundStyle(.white.opacity(0.8))
            if let d = data, !d.connected.isEmpty {
                HStack(spacing: 8) {
                    pill("\(d.summary.youOwe)", "you owe")
                    pill("\(d.summary.owedToYou)", "waiting")
                    pill("\(d.summary.closedThisMonth)", "closed")
                }.padding(.top, 6)
                Button {
                    Task { await scan() }
                } label: {
                    HStack(spacing: 6) {
                        if scanning { ProgressView().tint(RX.ink) } else { Image(systemName: "arrow.clockwise") }
                        Text(scanning ? "Reading threads…" : "Scan now").font(.system(size: 14, weight: .semibold))
                    }
                    .padding(.horizontal, 14).padding(.vertical, 9)
                    .background(.white, in: Capsule()).foregroundStyle(RX.ink)
                }
                .disabled(scanning)
                .padding(.top, 4)
            }
        }
        .foregroundStyle(.white)
        .padding(20)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(RX.ink, in: RoundedRectangle(cornerRadius: 26, style: .continuous))
    }

    private func pill(_ value: String, _ label: String) -> some View {
        HStack(spacing: 5) {
            Text(value).font(.system(size: 15, weight: .bold)).monospacedDigit()
            Text(label).font(.system(size: 12.5, weight: .medium)).opacity(0.8)
        }
        .padding(.horizontal, 11).padding(.vertical, 7)
        .background(.white.opacity(0.12), in: Capsule())
    }

    private var connectCard: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("How many replies do you owe?").font(.system(size: 20, weight: .semibold)).tracking(-0.5)
            Text("Connect Gmail or Outlook once on the web, and Inbox Closer finds every open loop. It's free to try.")
                .font(.system(size: 14.5)).foregroundStyle(RX.ink2)
            Link(destination: APIConfig.baseURL.appendingPathComponent("app/inbox-closer")) {
                Text("Connect on the web").font(.system(size: 15, weight: .semibold))
                    .padding(.horizontal, 16).padding(.vertical, 11)
                    .background(RX.signal, in: Capsule()).foregroundStyle(.white)
            }
        }.rxCard()
    }

    @ViewBuilder private func column(_ title: String, _ loops: [InboxLoop], empty: String) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack {
                Text(title).font(.system(size: 17, weight: .semibold)).tracking(-0.4)
                Text("\(loops.count)").font(.system(size: 14)).foregroundStyle(RX.muted)
            }
            if loops.isEmpty {
                Label(empty, systemImage: "checkmark.seal").font(.system(size: 14)).foregroundStyle(RX.moss)
            }
            ForEach(loops) { loop in
                if loop.locked == true {
                    lockedCard(loop)
                } else {
                    card(loop)
                }
            }
        }
    }

    private func card(_ loop: InboxLoop) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Text(loop.name).font(.system(size: 13, weight: .semibold))
                Spacer()
                if let due = loop.due_at, let date = ISO8601.parse(due), date < Date() {
                    Text("Overdue").font(.system(size: 11, weight: .semibold)).foregroundStyle(RX.brick)
                }
                Text(relative(loop.last_message_at)).font(RX.mono(11)).foregroundStyle(RX.muted)
            }
            Text(loop.reason ?? loop.subject ?? "").font(.system(size: 15.5, weight: .medium))
            if let q = loop.quote { Text("“\(q)”").font(RX.serif(15)).foregroundStyle(RX.ink2) }
            if let note = loop.related_note {
                Text(note).font(.system(size: 12)).foregroundStyle(RX.amber)
                    .padding(.horizontal, 8).padding(.vertical, 3).background(RX.amberWash, in: Capsule())
            }
            HStack(spacing: 8) {
                Button {
                    Task { await draft(loop) }
                } label: {
                    HStack(spacing: 5) {
                        if drafting == loop.id { ProgressView().tint(.white) } else { Image(systemName: "sparkles") }
                        Text(loop.direction == "you_owe" ? "Draft reply" : "Draft a nudge")
                    }
                    .font(.system(size: 13.5, weight: .semibold))
                    .padding(.horizontal, 12).padding(.vertical, 8)
                    .background(RX.signal, in: Capsule()).foregroundStyle(.white)
                }
                .disabled(drafting != nil)
                Button("Done") { Task { await mark(loop, "done") } }
                    .font(.system(size: 13.5, weight: .medium)).foregroundStyle(RX.ink)
                Button("Tomorrow") { Task { await mark(loop, "snooze") } }
                    .font(.system(size: 13.5, weight: .medium)).foregroundStyle(RX.muted)
            }
            .padding(.top, 4)
        }
        .rxCard()
    }

    private func lockedCard(_ loop: InboxLoop) -> some View {
        HStack(spacing: 10) {
            Image(systemName: "lock.fill").foregroundStyle(RX.muted)
            VStack(alignment: .leading, spacing: 2) {
                Text("Someone is waiting on you").font(.system(size: 15, weight: .medium))
                Text("\(relative(loop.last_message_at)) · unlock with Pro").font(.system(size: 12.5)).foregroundStyle(RX.muted)
            }
            Spacer()
        }
        .rxCard()
        .opacity(0.75)
    }

    private func upsell(_ count: Int) -> some View {
        VStack(alignment: .leading, spacing: 6) {
            Text("\(count) more \(count == 1 ? "thread is" : "threads are") waiting on you.").font(.system(size: 17, weight: .semibold))
            Text("Pro shows every loop, drafts every reply and checks your inbox every morning.").font(.system(size: 14)).opacity(0.9)
            Link("See Pro on the web", destination: APIConfig.baseURL.appendingPathComponent("app/billing"))
                .font(.system(size: 14, weight: .semibold)).padding(.top, 4)
        }
        .foregroundStyle(.white)
        .padding(18)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(RX.signal, in: RoundedRectangle(cornerRadius: 22, style: .continuous))
    }

    private func load() async {
        do {
            data = try await API.shared.request("/api/inbox-closer")
            error = nil
        } catch { self.error = error.localizedDescription }
    }

    private func scan() async {
        scanning = true
        defer { scanning = false }
        do {
            data = try await API.shared.request("/api/inbox-closer/scan", method: "POST", json: [String: String]())
            UINotificationFeedbackGenerator().notificationOccurred(.success)
        } catch { self.error = error.localizedDescription }
    }

    private func draft(_ loop: InboxLoop) async {
        struct Body: Encodable { let op: String }
        struct Result: Decodable { let action: ReplyDraft }
        drafting = loop.id
        defer { drafting = nil }
        do {
            let result: Result = try await API.shared.request("/api/inbox-closer/\(loop.id)", method: "PATCH", json: Body(op: "draft"))
            editing = (loop, result.action)
            showDraft = true
        } catch { self.error = error.localizedDescription }
    }

    private func mark(_ loop: InboxLoop, _ op: String) async {
        struct Body: Encodable { let op: String }
        let _: Empty? = try? await API.shared.request("/api/inbox-closer/\(loop.id)", method: "PATCH", json: Body(op: op))
        UIImpactFeedbackGenerator(style: .light).impactOccurred()
        await load()
    }
}

private struct DraftSheet: View {
    let loop: InboxLoop
    let draft: ReplyDraft
    let onClose: (Bool) -> Void
    @State private var text = ""
    @State private var sending = false
    @State private var error: String?

    var body: some View {
        NavigationStack {
            VStack(alignment: .leading, spacing: 12) {
                Text("Reply to \(draft.payload.to ?? loop.name)").font(.system(size: 13)).foregroundStyle(RX.muted)
                TextEditor(text: $text)
                    .font(.system(size: 16))
                    .padding(10)
                    .background(RX.paper2, in: RoundedRectangle(cornerRadius: 14, style: .continuous))
                if let missing = draft.payload.missing, !missing.isEmpty {
                    Text("Fill in: \(missing.joined(separator: " · "))").font(.system(size: 13)).foregroundStyle(RX.amber)
                }
                if let error { Text(error).font(.system(size: 13)).foregroundStyle(RX.brick) }
            }
            .padding(20)
            .navigationTitle("Your reply")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Later") { onClose(false) } }
                ToolbarItem(placement: .confirmationAction) {
                    Button(sending ? "Sending…" : "Send") { Task { await send() } }
                        .disabled(sending || text.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty)
                }
            }
            .onAppear { text = draft.payload.body ?? "" }
        }
    }

    private func send() async {
        struct Patch: Encodable { let body: String; let mode: String }
        struct Body: Encodable { let op: String; let payload: Patch }
        struct Result: Decodable { let action: ReplyDraft }
        sending = true
        defer { sending = false }
        do {
            let result: Result = try await API.shared.request("/api/actions/\(draft.id)", method: "PATCH", json: Body(op: draft.status == "failed" ? "retry" : "approve", payload: Patch(body: text, mode: "send")))
            if result.action.status == "completed" {
                UINotificationFeedbackGenerator().notificationOccurred(.success)
                onClose(true)
            } else {
                error = result.action.error ?? "That didn't go through. Check the reply and try again."
            }
        } catch { self.error = error.localizedDescription }
    }
}
