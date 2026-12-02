import SwiftUI
import UIKit

/// Device sign-in: no password is typed into the app. The user approves this
/// iPhone on the ResolveX website, where they're already signed in.
struct SignInView: View {
    @Environment(SessionStore.self) private var session
    @Environment(\.openURL) private var openURL
    @State private var code: String?
    @State private var error: String?
    @State private var working = false

    var body: some View {
        ZStack {
            RX.paper.ignoresSafeArea()
            VStack(alignment: .leading, spacing: 0) {
                HStack(spacing: 10) {
                    LogoMark().frame(width: 34)
                    (Text("resolve").foregroundStyle(RX.ink) + Text("x").foregroundStyle(RX.signal)).font(.system(size: 28, weight: .semibold, design: .rounded)).tracking(-1.0)
                }
                Spacer()
                LogoMark(animate: true).frame(width: 120).padding(.bottom, 28)
                Text("Speak it.").font(RX.display(52)).tracking(-2.4)
                Text("Remember it.").font(RX.display(52)).tracking(-2.4)
                Text("Get it done.").font(RX.serif(54))
                Text("Record meetings and voice notes, ask your memory, and keep every promise — on your iPhone.")
                    .font(.system(size: 16)).foregroundStyle(RX.ink2).padding(.top, 16)
                Spacer()
                if let code {
                    VStack(alignment: .leading, spacing: 8) {
                        RXLabel(text: "Approve this iPhone")
                        Text(code).font(.system(size: 34, weight: .semibold, design: .monospaced)).tracking(6)
                        HStack(spacing: 8) {
                            ProgressView()
                            Text("Waiting for approval in your browser…").font(.system(size: 14)).foregroundStyle(RX.muted)
                        }
                    }
                    .rxCard()
                    .padding(.bottom, 12)
                }
                if let error { Text(error).font(.system(size: 14)).foregroundStyle(RX.brick).padding(.bottom, 10) }
                Button(code == nil ? "Sign in" : "Open the approval page again") { Task { await start() } }
                    .buttonStyle(PillButtonStyle(kind: .ink))
                    .disabled(working && code == nil)
                Link("New here? Create a free account", destination: APIConfig.baseURL.appendingPathComponent("signup"))
                    .font(.system(size: 14)).foregroundStyle(RX.ink2).frame(maxWidth: .infinity).padding(.top, 14)
            }
            .padding(24)
        }
    }

    private func start() async {
        error = nil
        if let code {
            openURL(URL(string: "\(APIConfig.baseURL.absoluteString)/link?code=\(code)")!)
            return
        }
        working = true
        struct Body: Encodable { let deviceName: String; let platform: String }
        struct Link: Decodable { let code: String; let pollSecret: String; let expiresIn: Int; let interval: Int }
        do {
            let link: Link = try await API.shared.request("/api/devices/link", method: "POST", json: Body(deviceName: UIDevice.current.name, platform: "ios"))
            code = link.code
            openURL(URL(string: "\(APIConfig.baseURL.absoluteString)/link?code=\(link.code)")!)
            await poll(link.code, link.pollSecret, until: Date().addingTimeInterval(TimeInterval(link.expiresIn)))
        } catch {
            self.error = error.localizedDescription
        }
        working = false
    }

    private func poll(_ code: String, _ secret: String, until deadline: Date) async {
        struct Body: Encodable { let code: String; let pollSecret: String }
        struct Res: Decodable { let status: String; let token: String? }
        while Date() < deadline {
            try? await Task.sleep(for: .seconds(2))
            if let res: Res = try? await API.shared.request("/api/devices/link/poll", method: "POST", json: Body(code: code, pollSecret: secret)), res.status == "approved", let token = res.token {
                Keychain.write(token)
                await MainActor.run {
                    session.signedIn = true
                    UINotificationFeedbackGenerator().notificationOccurred(.success)
                }
                await session.refresh()
                return
            }
        }
        await MainActor.run {
            self.code = nil
            self.error = "That code expired. Try again."
        }
    }
}
