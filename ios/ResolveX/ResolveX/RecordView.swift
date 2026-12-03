import SwiftUI

struct RecordView: View {
    @Environment(SessionStore.self) private var session
    @State private var kind = "meeting"
    @State private var title = ""
    @State private var consent = false
    @State private var openedCapture: String?
    @State private var helpAnswer: String?
    @State private var helpBusy: String?

    private var recorder: Recorder { session.recorder }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 20) {
                    Text("Record").font(RX.display(34)).tracking(-1.4)
                    Text("Recording happens only while the red indicator is on. No bot joins your call.")
                        .font(.system(size: 14)).foregroundStyle(RX.muted)

                    if recorder.state == .recording || recorder.state == .finishing {
                        live
                    } else {
                        setup
                    }
                    if case .failed(let message) = recorder.state {
                        Text(message).font(.system(size: 14)).foregroundStyle(RX.brick)
                    }
                }
                .padding(20)
            }
            .background(RX.paper)
            .navigationDestination(item: $openedCapture) { CaptureDetailView(id: $0) }
        }
    }

    private var setup: some View {
        VStack(alignment: .leading, spacing: 16) {
            Picker("Type", selection: $kind) {
                Text("Meeting").tag("meeting")
                Text("Voice note").tag("voice_note")
            }
            .pickerStyle(.segmented)
            TextField(kind == "meeting" ? "Meeting name (optional)" : "Title (optional)", text: $title)
                .padding(14).background(RX.card).clipShape(RoundedRectangle(cornerRadius: 14)).overlay(RoundedRectangle(cornerRadius: 14).stroke(RX.line))
            if kind == "meeting" {
                Toggle(isOn: $consent) {
                    Text("Everyone in this meeting knows it's being recorded, and has consented where required.").font(.system(size: 14))
                }
                .tint(RX.moss)
                .rxCard()
                Text("Tip: on a Zoom, Meet or Teams call from your phone, use speaker mode so both sides are captured.")
                    .font(.system(size: 12.5)).foregroundStyle(RX.muted)
            }
            Button {
                Task { await recorder.start(kind: kind, title: title, consent: consent) }
            } label: {
                HStack(spacing: 10) { Circle().fill(Color.white).frame(width: 10, height: 10); Text(kind == "meeting" ? "Start recording meeting" : "Start voice note") }
            }
            .buttonStyle(PillButtonStyle(kind: .record))
            .background(PulseRing(active: !(kind == "meeting" && !consent)))
            .disabled((kind == "meeting" && !consent) || recorder.state == .starting)
            .opacity((kind == "meeting" && !consent) ? 0.5 : 1)
        }
    }

    private var live: some View {
        VStack(spacing: 18) {
            HStack(spacing: 8) {
                Circle().fill(RX.signal).frame(width: 8, height: 8).opacity(recorder.state == .recording ? 1 : 0.4)
                Text(recorder.state == .recording ? "Recording" : "Finishing — uploading").font(RX.mono(12))
            }
            .padding(.horizontal, 12).padding(.vertical, 6).background(RX.signalWash).foregroundStyle(RX.signal).clipShape(Capsule())
            Text(timeString(recorder.elapsed)).font(.system(size: 64, weight: .semibold)).monospacedDigit().tracking(-2)
            LevelBars(level: CGFloat(recorder.level), active: recorder.state == .recording).frame(height: 44)
            if recorder.pendingUploads > 0 { Text("\(recorder.pendingUploads) piece(s) uploading · saved on this iPhone").font(RX.mono(11)).foregroundStyle(RX.amber) }
            Button {
                Task {
                    UIImpactFeedbackGenerator(style: .heavy).impactOccurred()
                    if let id = await recorder.stop() {
                        openedCapture = id
                        // Reminders found in the recording are added once it's processed.
                        session.remindersChanged(alsoAfter: .seconds(45))
                    }
                }
            } label: { HStack { Image(systemName: "stop.fill"); Text("Stop & save") } }
            .buttonStyle(PillButtonStyle(kind: .ink))
            .disabled(recorder.state != .recording)

            VStack(alignment: .leading, spacing: 10) {
                RXLabel(text: "Live help · uses the transcript so far")
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack {
                        ForEach(["What should I say?", "Summarise so far", "What have I committed to?"], id: \.self) { q in
                            Button(helpBusy == q ? "Thinking…" : q) { Task { await ask(q) } }
                                .font(.system(size: 13)).padding(.horizontal, 12).padding(.vertical, 8)
                                .overlay(Capsule().stroke(Color.white.opacity(0.2))).foregroundStyle(RX.paper)
                        }
                    }
                }
                if let helpAnswer { Text(helpAnswer).font(.system(size: 14)).foregroundStyle(RX.paper.opacity(0.9)) }
            }
            .rxCard(inverted: true)

            if !recorder.transcript.isEmpty {
                VStack(alignment: .leading, spacing: 8) {
                    RXLabel(text: "Transcript")
                    ForEach(Array(recorder.transcript.suffix(12).enumerated()), id: \.offset) { _, s in
                        Text("\(s.speaker.map { "\($0) — " } ?? "")\(s.text)").font(.system(size: 14))
                    }
                }.rxCard()
            }
        }
        .frame(maxWidth: .infinity)
    }

    private func ask(_ q: String) async {
        guard let id = recorder.captureId else { return }
        helpBusy = q
        struct Body: Encodable { let message: String; let meetingCaptureId: String }
        do {
            let reply: AssistantReply = try await API.shared.request("/api/assistant", method: "POST", json: Body(message: q, meetingCaptureId: id))
            helpAnswer = reply.message.content
        } catch { helpAnswer = error.localizedDescription }
        helpBusy = nil
    }

    private func timeString(_ t: TimeInterval) -> String {
        let s = Int(t)
        return s >= 3600 ? String(format: "%d:%02d:%02d", s / 3600, (s % 3600) / 60, s % 60) : String(format: "%d:%02d", s / 60, s % 60)
    }
}

struct LevelBars: View {
    let level: CGFloat
    let active: Bool
    var body: some View {
        TimelineView(.animation) { context in
            let t = context.date.timeIntervalSinceReferenceDate
            HStack(alignment: .center, spacing: 4) {
                ForEach(0..<28, id: \.self) { i in
                    let center = 1 - abs(CGFloat(i) - 14) / 14
                    let jitter = 0.55 + 0.45 * sin(t * 9 + Double(i) * 1.7)
                    Capsule().fill(RX.ink).frame(width: 3.5, height: active ? max(4, 40 * min(1, level * 1.4) * (0.35 + 0.65 * center) * CGFloat(jitter)) : 4)
                }
            }
        }
    }
}
