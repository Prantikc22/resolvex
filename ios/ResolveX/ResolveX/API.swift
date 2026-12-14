import Foundation
import Security
import UIKit

/// Talks to the ResolveX API with the device token (Keychain-stored).
enum APIConfig {
    #if DEBUG
    static let baseURL = URL(string: ProcessInfo.processInfo.environment["RESOLVEX_API_URL"] ?? "http://localhost:3000")!
    #else
    static let baseURL = URL(string: "https://www.getresolvex.com")!
    #endif
}

struct APIError: LocalizedError {
    let status: Int
    let message: String
    let code: String?
    var errorDescription: String? { message }
}

enum Keychain {
    private static let service = "com.resolutex.resolvex"
    private static let account = "device-token"

    static func read() -> String? {
        let query: [String: Any] = [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: service, kSecAttrAccount as String: account, kSecReturnData as String: true]
        var item: CFTypeRef?
        guard SecItemCopyMatching(query as CFDictionary, &item) == errSecSuccess, let data = item as? Data else { return nil }
        return String(data: data, encoding: .utf8)
    }

    static func write(_ token: String?) {
        let base: [String: Any] = [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: service, kSecAttrAccount as String: account]
        SecItemDelete(base as CFDictionary)
        guard let token else { return }
        var add = base
        add[kSecValueData as String] = Data(token.utf8)
        add[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
        SecItemAdd(add as CFDictionary, nil)
    }
}

final class API {
    static let shared = API()
    private let session: URLSession = {
        let config = URLSessionConfiguration.default
        config.timeoutIntervalForRequest = 90
        return URLSession(configuration: config)
    }()
    var onSignedOut: (() -> Void)?

    func request<T: Decodable>(_ path: String, method: String = "GET", json: Encodable? = nil, form: MultipartForm? = nil, as type: T.Type = T.self) async throws -> T {
        var req = URLRequest(url: APIConfig.baseURL.appendingPathComponent(path))
        if let query = path.split(separator: "?", maxSplits: 1).dropFirst().first {
            var comps = URLComponents(url: APIConfig.baseURL, resolvingAgainstBaseURL: false)!
            comps.path = String(path.split(separator: "?")[0])
            comps.percentEncodedQuery = String(query)
            req.url = comps.url
        }
        req.httpMethod = method
        if let token = Keychain.read() { req.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization") }
        if let json {
            req.setValue("application/json", forHTTPHeaderField: "Content-Type")
            req.httpBody = try JSONEncoder().encode(AnyEncodable(json))
        } else if let form {
            req.setValue("multipart/form-data; boundary=\(form.boundary)", forHTTPHeaderField: "Content-Type")
            req.httpBody = form.body
        }
        let (data, response): (Data, URLResponse)
        do {
            (data, response) = try await session.data(for: req)
        } catch {
            throw APIError(status: 0, message: "Can't reach ResolveX. Check your connection.", code: "offline")
        }
        let status = (response as? HTTPURLResponse)?.statusCode ?? 0
        guard (200..<300).contains(status) else {
            let body = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any]
            if status == 401 { await MainActor.run { self.onSignedOut?() } }
            throw APIError(status: status, message: body?["error"] as? String ?? "Something went wrong (\(status)).", code: body?["code"] as? String)
        }
        if T.self == Empty.self { return Empty() as! T }
        do {
            return try JSONDecoder().decode(T.self, from: data)
        } catch {
            throw APIError(status: status, message: "Unexpected response from ResolveX.", code: "decode")
        }
    }
}

struct Empty: Decodable {}

struct AnyEncodable: Encodable {
    let value: Encodable
    init(_ value: Encodable) { self.value = value }
    func encode(to encoder: Encoder) throws { try value.encode(to: encoder) }
}

struct MultipartForm {
    let boundary = "rx-\(UUID().uuidString)"
    private(set) var body = Data()

    mutating func add(_ name: String, _ value: String) {
        body.append("--\(boundary)\r\nContent-Disposition: form-data; name=\"\(name)\"\r\n\r\n\(value)\r\n".data(using: .utf8)!)
    }

    mutating func addFile(_ name: String, filename: String, mime: String, data: Data) {
        body.append("--\(boundary)\r\nContent-Disposition: form-data; name=\"\(name)\"; filename=\"\(filename)\"\r\nContent-Type: \(mime)\r\n\r\n".data(using: .utf8)!)
        body.append(data)
        body.append("\r\n".data(using: .utf8)!)
    }

    func finalized() -> MultipartForm {
        var copy = self
        copy.body.append("--\(boundary)--\r\n".data(using: .utf8)!)
        return copy
    }
}

// MARK: - Models

struct Me: Decodable {
    struct User: Decodable { let id: String; let email: String?; let name: String?; let timezone: String }
    struct Workspace: Decodable { let id: String; let plan: String }
    struct Usage: Decodable {
        struct Metric: Decodable { let metric: String; let used: Double; let limit: Double }
        let metrics: [Metric]
    }
    let user: User
    let workspace: Workspace
    let usage: Usage
}

struct Overview: Decodable {
    struct Task: Decodable, Identifiable { let id: String; let title: String; let due_at: String?; let is_commitment: Bool }
    struct Reminder: Decodable, Identifiable { let id: String; let title: String; let remind_at: String }
    struct Capture: Decodable, Identifiable { let id: String; let kind: String; let title: String; let summary: String?; let status: String; let occurred_at: String }
    struct PendingAction: Decodable, Identifiable { let id: String; let kind: String; let title: String; let status: String; let plan_id: String? }
    struct Stats: Decodable { let wordsDictatedThisWeek: Int; let minutesSavedEstimate: Int }
    struct InboxCloser: Decodable {
        struct Top: Decodable, Identifiable { let id: String; let direction: String; let name: String?; let reason: String?; let subject: String?; let last_message_at: String? }
        let connected: Bool
        let youOwe: Int
        let owedToYou: Int
        let top: [Top]
    }
    let tasks: [Task]
    let reminders: [Reminder]
    let captures: [Capture]
    let pendingActions: [PendingAction]
    let stats: Stats
    let inboxCloser: InboxCloser?
    struct Booked: Decodable { let url: String; let upcoming: Int }
    let booked: Booked?
}

struct CaptureSummary: Decodable, Identifiable, Hashable {
    let id: String
    let kind: String
    let title: String
    let summary: String?
    let status: String
    let occurred_at: String
    let duration_seconds: Int?
    let preview: String?
}

struct CaptureDetail: Decodable {
    struct Segment: Decodable, Hashable { let start_ms: Int?; let speaker: String?; let text: String }
    struct Insights: Decodable {
        struct Decision: Decodable, Hashable { let text: String; let quote: String? }
        let decisions: [Decision]?
        let open_questions: [String]?
    }
    struct Capture: Decodable {
        let id: String
        let kind: String
        let title: String
        let content: String
        let summary: String?
        let status: String
        let occurred_at: String
        let segments: [Segment]
        let insights: Insights?
    }
    struct Task: Decodable, Identifiable, Hashable { let id: String; let title: String; let status: String }
    let capture: Capture
    let tasks: [Task]
}

struct SearchResult: Decodable, Identifiable, Hashable {
    var id: String { "\(captureId)-\(ref)" }
    let ref: Int
    let captureId: String
    let title: String
    let kind: String
    let occurredAt: String
    let startMs: Int?
    let excerpt: String
}

struct Citation: Decodable, Hashable { let ref: Int; let captureId: String; let title: String; let occurredAt: String; let startMs: Int? }

struct ChatMessage: Decodable, Identifiable, Hashable {
    let id: String
    let role: String
    let content: String
    let citations: [Citation]?
    let plan_id: String?
}

struct AssistantReply: Decodable { let conversationId: String; let message: ChatMessage }

struct PlanEnvelope: Decodable { let plan: Plan }
struct Plan: Decodable {
    struct Action: Decodable, Identifiable, Hashable {
        let id: String
        let kind: String
        let title: String
        let status: String
        let error: String?
    }
    let id: String
    let actions: [Action]
}
struct ActionEnvelope: Decodable { let action: Plan.Action }

struct TaskItem: Decodable, Identifiable, Hashable {
    let id: String
    let title: String
    let status: String
    let due_at: String?
    let is_commitment: Bool
    let source_quote: String?
}
struct ReminderItem: Decodable, Identifiable, Hashable { let id: String; let title: String; let remind_at: String; let status: String }
