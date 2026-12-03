import SwiftUI

struct MemoryView: View {
    @State private var captures: [CaptureSummary] = []
    @State private var query = ""
    @State private var results: [SearchResult]?
    @State private var error: String?

    var body: some View {
        NavigationStack {
            List {
                if let results {
                    Section(results.isEmpty ? "No matches" : "\(results.count) matches") {
                        ForEach(results) { r in
                            NavigationLink(value: r.captureId) {
                                VStack(alignment: .leading, spacing: 4) {
                                    Text(r.title).font(.system(size: 15, weight: .medium))
                                    Text(r.excerpt).font(.system(size: 13.5)).foregroundStyle(RX.ink2).lineLimit(3)
                                }.padding(.vertical, 4)
                            }
                        }
                    }
                } else {
                    ForEach(captures) { c in
                        NavigationLink(value: c.id) {
                            HStack(alignment: .top, spacing: 12) {
                                KindChip(kind: c.kind, size: 36)
                                VStack(alignment: .leading, spacing: 4) {
                                    Text("\(kindLabel(c.kind)) · \(relative(c.occurred_at))").font(RX.mono(11)).foregroundStyle(RX.muted)
                                    Text(c.title).font(.system(size: 16, weight: .medium))
                                    if let p = c.preview, !p.isEmpty { Text(p).font(.system(size: 13.5)).foregroundStyle(RX.ink2).lineLimit(2) }
                                }
                            }.padding(.vertical, 4)
                        }
                    }
                    if captures.isEmpty && error == nil {
                        Text("Record a meeting or voice note and it shows up here.").foregroundStyle(RX.muted)
                    }
                }
                if let error { Text(error).foregroundStyle(RX.brick) }
            }
            .listStyle(.plain)
            .scrollContentBackground(.hidden)
            .background(RX.paper)
            .navigationTitle("Memory")
            .searchable(text: $query, prompt: "Search meetings, notes, decisions…")
            .onSubmit(of: .search) { Task { await search() } }
            .onChange(of: query) { _, value in if value.isEmpty { results = nil } }
            .refreshable { await load() }
            .task { await load() }
            .navigationDestination(for: String.self) { CaptureDetailView(id: $0) }
        }
    }

    private func load() async {
        struct List: Decodable { let captures: [CaptureSummary] }
        do {
            let list: List = try await API.shared.request("/api/captures?limit=60")
            captures = list.captures
            error = nil
        } catch { self.error = error.localizedDescription }
    }

    private func search() async {
        struct Res: Decodable { let results: [SearchResult] }
        let q = query.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? ""
        results = (try? await API.shared.request("/api/memory/search?q=\(q)", as: Res.self))?.results ?? []
    }
}

struct CaptureDetailView: View {
    let id: String
    @State private var detail: CaptureDetail?
    @State private var error: String?
    @State private var planId: String?
    @State private var drafting = false

    var body: some View {
        ScrollView {
            if let d = detail {
                VStack(alignment: .leading, spacing: 20) {
                    Text(d.capture.title).font(RX.display(28)).tracking(-1)
                    if d.capture.status == "processing" {
                        HStack { ProgressView(); Text("Summarising — decisions, tasks and people…").font(.system(size: 14)).foregroundStyle(RX.amber) }
                    }
                    if let s = d.capture.summary {
                        VStack(alignment: .leading, spacing: 6) { RXLabel(text: "Summary"); Text(s).font(.system(size: 16)) }
                    }
                    if let decisions = d.capture.insights?.decisions, !decisions.isEmpty {
                        VStack(alignment: .leading, spacing: 8) {
                            RXLabel(text: "Decisions")
                            ForEach(decisions, id: \.self) { dec in
                                VStack(alignment: .leading, spacing: 4) {
                                    Text(dec.text).font(.system(size: 15))
                                    if let q = dec.quote { Text("“\(q)”").font(RX.serif(14)).foregroundStyle(RX.muted) }
                                }.rxCard()
                            }
                        }
                    }
                    if !d.tasks.isEmpty {
                        VStack(alignment: .leading, spacing: 8) {
                            RXLabel(text: "Action items")
                            ForEach(d.tasks) { t in
                                HStack { Text(t.title).font(.system(size: 15)); Spacer(); Text(t.status == "suggested" ? "suggested" : t.status).font(RX.mono(11)).foregroundStyle(RX.muted) }.rxCard()
                            }
                        }
                    }
                    if d.capture.status == "ready" {
                        Button(drafting ? "Drafting…" : "Draft follow-up") { Task { await draft(d.capture.title) } }.buttonStyle(PillButtonStyle(kind: .ink)).disabled(drafting)
                    }
                    VStack(alignment: .leading, spacing: 8) {
                        RXLabel(text: d.capture.segments.isEmpty ? "Content" : "Transcript")
                        if d.capture.segments.isEmpty {
                            Text(d.capture.content).font(.system(size: 15))
                        } else {
                            ForEach(Array(d.capture.segments.enumerated()), id: \.offset) { _, s in
                                HStack(alignment: .top, spacing: 10) {
                                    Text(stamp(s.start_ms)).font(RX.mono(11)).foregroundStyle(RX.muted).frame(width: 44, alignment: .leading)
                                    Text("\(s.speaker.map { "\($0) — " } ?? "")\(s.text)").font(.system(size: 15))
                                }
                            }
                        }
                    }
                }
                .padding(20)
            } else if let error {
                Text(error).foregroundStyle(RX.brick).padding()
            } else {
                ProgressView().padding(.top, 60)
            }
        }
        .background(RX.paper)
        .navigationBarTitleDisplayMode(.inline)
        .task { await load() }
        .navigationDestination(item: $planId) { PlanView(planId: $0) }
    }

    private func load() async {
        do {
            detail = try await API.shared.request("/api/captures/\(id)")
            if detail?.capture.status == "processing" {
                try? await Task.sleep(for: .seconds(4))
                await load()
            }
        } catch { self.error = error.localizedDescription }
    }

    private func draft(_ title: String) async {
        drafting = true
        struct Body: Encodable { let instruction: String; let captureId: String }
        struct Res: Decodable { let planId: String }
        if let res: Res = try? await API.shared.request("/api/actions/plan", method: "POST", json: Body(instruction: "Prepare a concise follow-up email for \"\(title)\" summarising decisions and next steps.", captureId: id)) {
            planId = res.planId
        }
        drafting = false
    }

    private func stamp(_ ms: Int?) -> String {
        let s = (ms ?? 0) / 1000
        return String(format: "%d:%02d", s / 60, s % 60)
    }
}
