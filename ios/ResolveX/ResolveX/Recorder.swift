import AVFoundation
import Foundation
import Observation

/// Records 16 kHz mono audio and ships it in 45-second pieces. Pieces are
/// written to disk before upload and deleted only after the server confirms,
/// so a dropped connection, a locked phone or a crash never loses a meeting.
@Observable
final class Recorder {
    enum State: Equatable { case idle, starting, recording, finishing, failed(String) }

    var state: State = .idle
    var level: Float = 0
    var elapsed: TimeInterval = 0
    var pendingUploads = 0
    var lastError: String?
    var captureId: String?
    var transcript: [CaptureDetail.Segment] = []

    private let engine = AVAudioEngine()
    private var converter: AVAudioConverter?
    private var buffer: [Float] = []
    private var takenSamples = 0
    private var pieceIndex = 0
    private var startedAt = Date()
    private var timer: Timer?
    private var pollTask: Task<Void, Never>?
    private let rate: Double = 16_000
    private let pieceSeconds: Double = 45
    private let lock = NSLock()
    let queue = UploadQueue()

    func start(kind: String, title: String, consent: Bool) async {
        state = .starting
        lastError = nil
        let granted = await AVAudioApplication.requestRecordPermission()
        guard granted else {
            state = .failed("Microphone access is off. Turn it on in Settings → ResolveX.")
            return
        }
        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playAndRecord, mode: .spokenAudio, options: [.defaultToSpeaker, .allowBluetoothHFP, .mixWithOthers])
            try session.setActive(true)

            struct Body: Encodable { let kind: String; let title: String?; let live: Bool; let consent: Bool?; let clientId: String }
            struct Created: Decodable { struct C: Decodable { let id: String }; let capture: C }
            let created: Created = try await API.shared.request(
                "/api/captures", method: "POST",
                json: Body(kind: kind, title: title.isEmpty ? nil : title, live: true, consent: kind == "meeting" ? consent : nil, clientId: "ios-\(UUID().uuidString)"))
            captureId = created.capture.id

            let input = engine.inputNode
            let inputFormat = input.outputFormat(forBus: 0)
            let target = AVAudioFormat(commonFormat: .pcmFormatFloat32, sampleRate: rate, channels: 1, interleaved: false)!
            converter = AVAudioConverter(from: inputFormat, to: target)
            buffer = []
            takenSamples = 0
            pieceIndex = 0
            transcript = []
            input.installTap(onBus: 0, bufferSize: 4096, format: inputFormat) { [weak self] pcm, _ in
                self?.ingest(pcm, target: target)
            }
            engine.prepare()
            try engine.start()
            startedAt = Date()
            state = .recording
            timer = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { [weak self] _ in self?.tick() }
            startPolling()
        } catch let error as APIError {
            state = .failed(error.message)
        } catch {
            state = .failed("Couldn't start recording: \(error.localizedDescription)")
        }
    }

    private func ingest(_ pcm: AVAudioPCMBuffer, target: AVAudioFormat) {
        guard let converter else { return }
        let ratio = target.sampleRate / pcm.format.sampleRate
        let capacity = AVAudioFrameCount(Double(pcm.frameLength) * ratio + 64)
        guard let out = AVAudioPCMBuffer(pcmFormat: target, frameCapacity: capacity) else { return }
        var consumed = false
        var error: NSError?
        converter.convert(to: out, error: &error) { _, status in
            if consumed { status.pointee = .noDataNow; return nil }
            consumed = true
            status.pointee = .haveData
            return pcm
        }
        guard let data = out.floatChannelData?[0] else { return }
        let samples = Array(UnsafeBufferPointer(start: data, count: Int(out.frameLength)))
        var sum: Float = 0
        for s in samples { sum += s * s }
        let rms = sqrt(sum / Float(max(1, samples.count)))
        lock.lock()
        buffer.append(contentsOf: samples)
        lock.unlock()
        DispatchQueue.main.async { self.level = min(1, rms * 6) }
    }

    private func tick() {
        elapsed = Date().timeIntervalSince(startedAt)
        lock.lock()
        let ready = Double(buffer.count) / rate >= pieceSeconds
        lock.unlock()
        if ready { shipPiece() }
        pendingUploads = queue.pendingCount
    }

    private func shipPiece() {
        guard let captureId else { return }
        lock.lock()
        let samples = buffer
        buffer = []
        lock.unlock()
        guard samples.count > Int(rate * 0.5) else { return }
        let offsetMs = Int(Double(takenSamples) / rate * 1000)
        takenSamples += samples.count
        queue.enqueue(captureId: captureId, index: pieceIndex, offsetMs: offsetMs, wav: WAV.encode(samples, rate: Int(rate)))
        pieceIndex += 1
    }

    private func startPolling() {
        pollTask?.cancel()
        pollTask = Task { [weak self] in
            while !Task.isCancelled {
                try? await Task.sleep(for: .seconds(8))
                guard let self, let id = self.captureId, self.state == .recording else { continue }
                if let detail: CaptureDetail = try? await API.shared.request("/api/captures/\(id)") {
                    await MainActor.run { self.transcript = detail.capture.segments }
                }
            }
        }
    }

    /// Stops, uploads everything and asks the server to summarise.
    func stop() async -> String? {
        guard state == .recording, let captureId else { return nil }
        state = .finishing
        timer?.invalidate()
        pollTask?.cancel()
        engine.inputNode.removeTap(onBus: 0)
        engine.stop()
        try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
        shipPiece()
        let duration = Int(Date().timeIntervalSince(startedAt))
        await queue.drain()
        if queue.pending(for: captureId) > 0 {
            state = .failed("Some audio is still uploading. It's saved on this iPhone and will finish when you're back online.")
            return nil
        }
        struct Finish: Encodable { let durationSeconds: Int; let expectedPieces: Int }
        do {
            let _: Empty = try await API.shared.request("/api/captures/\(captureId)/finish", method: "POST", json: Finish(durationSeconds: duration, expectedPieces: pieceIndex))
            state = .idle
            return captureId
        } catch let error as APIError {
            state = .failed(error.message)
            return nil
        } catch {
            state = .failed(error.localizedDescription)
            return nil
        }
    }
}

enum WAV {
    static func encode(_ samples: [Float], rate: Int) -> Data {
        var data = Data()
        func append<T>(_ value: T) { withUnsafeBytes(of: value) { data.append(contentsOf: $0) } }
        let bytes = samples.count * 2
        data.append("RIFF".data(using: .ascii)!); append(UInt32(36 + bytes).littleEndian)
        data.append("WAVEfmt ".data(using: .ascii)!); append(UInt32(16).littleEndian)
        append(UInt16(1).littleEndian); append(UInt16(1).littleEndian)
        append(UInt32(rate).littleEndian); append(UInt32(rate * 2).littleEndian)
        append(UInt16(2).littleEndian); append(UInt16(16).littleEndian)
        data.append("data".data(using: .ascii)!); append(UInt32(bytes).littleEndian)
        for s in samples {
            let v = max(-1, min(1, s))
            append(Int16(v < 0 ? v * 32768 : v * 32767).littleEndian)
        }
        return data
    }
}

/// Durable, sequential uploader for recording pieces.
final class UploadQueue {
    private let dir: URL = {
        let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("pending-pieces")
        try? FileManager.default.createDirectory(at: base, withIntermediateDirectories: true)
        return base
    }()
    private var draining = false

    var pendingCount: Int { files().count }
    func pending(for captureId: String) -> Int { files().filter { $0.lastPathComponent.contains(captureId) }.count }

    private func files() -> [URL] {
        ((try? FileManager.default.contentsOfDirectory(at: dir, includingPropertiesForKeys: nil)) ?? [])
            .filter { $0.pathExtension == "wav" }
            .sorted { $0.lastPathComponent < $1.lastPathComponent }
    }

    func enqueue(captureId: String, index: Int, offsetMs: Int, wav: Data) {
        let name = String(format: "%013d_%@_%05d_%d.wav", Int(Date().timeIntervalSince1970 * 1000), captureId, index, offsetMs)
        try? wav.write(to: dir.appendingPathComponent(name), options: .atomic)
        Task { await drain() }
    }

    func drain() async {
        if draining { while draining { try? await Task.sleep(for: .milliseconds(300)) }; return }
        draining = true
        defer { draining = false }
        var backoff: Double = 1
        var failures = 0
        while let file = files().first, failures < 6 {
            let parts = file.deletingPathExtension().lastPathComponent.split(separator: "_")
            guard parts.count == 4, let index = Int(parts[2]), let offset = Int(parts[3]) else {
                try? FileManager.default.removeItem(at: file)
                continue
            }
            let captureId = String(parts[1])
            var form = MultipartForm()
            form.add("index", String(index))
            form.add("offsetMs", String(offset))
            form.add("channel", "mixed")
            form.addFile("audio", filename: "piece.wav", mime: "audio/wav", data: (try? Data(contentsOf: file)) ?? Data())
            do {
                let _: Empty = try await API.shared.request("/api/captures/\(captureId)/segments", method: "POST", form: form.finalized())
                try? FileManager.default.removeItem(at: file)
                backoff = 1
            } catch let error as APIError {
                if error.status == 404 { try? FileManager.default.removeItem(at: file); continue }
                if error.status == 402 || error.status == 401 { return }
                failures += 1
                try? await Task.sleep(for: .seconds(backoff))
                backoff = min(backoff * 2, 30)
            } catch {
                failures += 1
                try? await Task.sleep(for: .seconds(backoff))
                backoff = min(backoff * 2, 30)
            }
        }
    }
}
