import { ImageResponse } from "next/og";

export const alt = "ResolveX — Speak it. Remember it. Get it done.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#ffffff", color: "#0b1220", padding: 72 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <svg width="72" height="72" viewBox="0 0 48 48">
            <defs>
              <linearGradient id="og" x1="9" y1="7" x2="40" y2="42" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#cfe4ff" /><stop offset="0.42" stopColor="#4f93ff" /><stop offset="1" stopColor="#0a4fd8" /></linearGradient>
            </defs>
            <path fillRule="evenodd" fill="url(#og)" d="M32.13 10.21 L37.79 15.87 C42.28 20.36 42.28 27.64 37.79 32.13 L32.13 37.79 C27.64 42.28 20.36 42.28 15.87 37.79 L10.21 32.13 C5.72 27.64 5.72 20.36 10.21 15.87 L15.87 10.21 C20.36 5.72 27.64 5.72 32.13 10.21 Z M24 13.2 Q25.5 22.5 34.8 24 Q25.5 25.5 24 34.8 Q22.5 25.5 13.2 24 Q22.5 22.5 24 13.2 Z" />
          </svg>
          <div style={{ display: "flex", fontSize: 52, fontWeight: 700, letterSpacing: -2 }}>resolve<span style={{ color: "#1d6bff" }}>x</span></div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 104, fontWeight: 700, letterSpacing: -5, lineHeight: 0.98 }}>
          <div>Speak it.</div>
          <div>Remember it.</div>
          <div style={{ color: "#1d6bff" }}>Get it done.</div>
        </div>
        <div style={{ fontSize: 26, color: "#475569" }}>AI dictation · meeting memory · approved follow-ups · Mac, iPhone, Windows, Android & web</div>
      </div>
    ),
    size,
  );
}
