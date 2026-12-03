import SwiftUI

struct AskView: View {
    @Environment(SessionStore.self) private var session
    @State private var messages: [ChatMessage] = []
    @State private var input = ""
    @State private var conversationId: String?
    @State private var busy = false
    @FocusState private var focused: Bool

    private let suggestions = [
        "What am I supposed to follow up on this week?",
        "What did we decide in my last meeting?",
        "Remind me to send the contract tomorrow at 10am",
    ]

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                ScrollViewReader { proxy in
                    ScrollView {
                        VStack(alignment: .leading, spacing: 18) {
                            if messages.isEmpty {
                                VStack(alignment: .leading, spacing: 14) {
                                    Text("What do you need to know, or get done?").font(RX.serif(28))
                                    Text("Answers come from your memory, with sources. Requests become steps you approve.")
                                        .font(.system(size: 14)).foregroundStyle(RX.muted)
                                    ForEach(suggestions, id: \.self) { s in
                                        Button(s) { input = s; Task { await send() } }
                                            .font(.system(size: 14)).foregroundStyle(RX.ink2).multilineTextAlignment(.leading)
                                            .rxCard()
                                    }
                                }.padding(.top, 20)
                            }
                            ForEach(messages) { m in
                                if m.role == "user" {
                                    Text(m.content).font(.system(size: 15)).padding(.horizontal, 14).padding(.vertical, 10)
                                        .background(RX.ink).foregroundStyle(RX.paper).clipShape(RoundedRectangle(cornerRadius: 18))
                                        .frame(maxWidth: .infinity, alignment: .trailing)
                                } else {
                                    VStack(alignment: .leading, spacing: 10) {
                                        Text(Markdown.render(m.content)).font(.system(size: 15.5)).textSelection(.enabled)
                                        if let cites = m.citations, !cites.isEmpty {
                                            VStack(alignment: .leading, spacing: 4) {
                                                ForEach(cites, id: \.self) { c in
                                                    NavigationLink(value: c.captureId) {
                                                        Text("[\(c.ref)] \(c.title) · \(relative(c.occurredAt))").font(RX.mono(11)).foregroundStyle(RX.ink2)
                                                    }
                                                }
                                            }
                                        }
                                        if let plan = m.plan_id {
                                            NavigationLink("Review steps →", value: "plan:\(plan)").font(.system(size: 14, weight: .medium))
                                        }
                                    }
                                }
                            }
                            if busy { HStack { ProgressView(); Text("Searching your memory…").font(.system(size: 14)).foregroundStyle(RX.muted) } }
                            Color.clear.frame(height: 1).id("bottom")
                        }
                        .padding(20)
                    }
                    .onChange(of: messages.count) { _, _ in withAnimation { proxy.scrollTo("bottom") } }
                }
                HStack(spacing: 10) {
                    TextField("Ask, or say what to get done…", text: $input, axis: .vertical)
                        .lineLimit(1...4).focused($focused)
                        .padding(12).background(RX.card).clipShape(RoundedRectangle(cornerRadius: 16)).overlay(RoundedRectangle(cornerRadius: 16).stroke(RX.ink))
                        .submitLabel(.send).onSubmit { Task { await send() } }
                    Button { Task { await send() } } label: {
                        Image(systemName: "arrow.up").font(.system(size: 16, weight: .bold)).frame(width: 44, height: 44).background(RX.ink).foregroundStyle(RX.paper).clipShape(RoundedRectangle(cornerRadius: 14))
                    }.disabled(input.trimmingCharacters(in: .whitespaces).isEmpty || busy)
                }
                .padding(12)
                .background(RX.paper)
            }
            .background(RX.paper)
            .navigationTitle("Ask")
            .navigationBarTitleDisplayMode(.inline)
            .navigationDestination(for: String.self) { value in
                if value.hasPrefix("plan:") { PlanView(planId: String(value.dropFirst(5))) } else { CaptureDetailView(id: value) }
            }
        }
    }

    private func send() async {
        let text = input.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty, !busy else { return }
        input = ""
        busy = true
        messages.append(ChatMessage(id: UUID().uuidString, role: "user", content: text, citations: nil, plan_id: nil))
        struct Body: Encodable { let message: String; let conversationId: String? }
        do {
            let reply: AssistantReply = try await API.shared.request("/api/assistant", method: "POST", json: Body(message: text, conversationId: conversationId))
            conversationId = reply.conversationId
            messages.append(reply.message)
            UIImpactFeedbackGenerator(style: .light).impactOccurred()
            session.remindersChanged()
        } catch {
            messages.append(ChatMessage(id: UUID().uuidString, role: "assistant", content: error.localizedDescription, citations: nil, plan_id: nil))
        }
        busy = false
    }
}

/// Plan review: approve each step; nothing runs until you do.
struct PlanView: View {
    @Environment(SessionStore.self) private var session
    let planId: String
    @State private var plan: Plan?
    @State private var busy: String?
    @State private var error: String?

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                Text("Review steps").font(RX.display(28)).tracking(-1)
                Text("Nothing is sent or created until you approve it. Edit drafts on the web or Mac app.").font(.system(size: 14)).foregroundStyle(RX.muted)
                if let error { Text(error).font(.system(size: 14)).foregroundStyle(RX.brick) }
                ForEach(plan?.actions ?? []) { a in
                    VStack(alignment: .leading, spacing: 10) {
                        HStack { Text(a.title).font(.system(size: 15, weight: .medium)); Spacer(); StatusChip(status: a.kind == "draft_email" && a.status == "completed" ? "proposed" : a.status) }
                        if a.kind == "draft_email" && a.status == "completed" { Text("Draft ready · not sent").font(RX.mono(11)).foregroundStyle(RX.muted) }
                        if let e = a.error { Text(e).font(.system(size: 13)).foregroundStyle(RX.brick) }
                        if a.status == "proposed" || a.status == "failed" {
                            Button(busy == a.id ? "Working…" : (a.status == "failed" ? "Retry" : "Approve")) { Task { await approve(a) } }
                                .buttonStyle(PillButtonStyle(kind: .ink)).disabled(busy != nil)
                        }
                        if a.kind == "draft_email" && a.status == "completed" {
                            Button(busy == a.id ? "Sending…" : "Approve & send via Gmail") { Task { await approve(a, deliver: true) } }
                                .buttonStyle(PillButtonStyle(kind: .line)).disabled(busy != nil)
                        }
                    }.rxCard()
                }
            }.padding(20)
        }
        .background(RX.paper)
        .task { await load() }
    }

    private func load() async {
        do { plan = (try await API.shared.request("/api/plans/\(planId)", as: PlanEnvelope.self)).plan } catch { self.error = error.localizedDescription }
    }

    private func approve(_ a: Plan.Action, deliver: Bool = false) async {
        busy = a.id
        struct Deliver: Encodable { let kind: String; let provider: String }
        struct Body: Encodable { let op: String; let deliver: Deliver? }
        do {
            let res: ActionEnvelope = try await API.shared.request("/api/actions/\(a.id)", method: "PATCH", json: Body(op: a.status == "failed" ? "retry" : "approve", deliver: deliver ? Deliver(kind: "send_email", provider: "gmail") : nil))
            if res.action.status == "completed" { UINotificationFeedbackGenerator().notificationOccurred(.success) }
            error = res.action.error
        } catch { self.error = error.localizedDescription }
        busy = nil
        await load()
        session.remindersChanged()
    }
}
