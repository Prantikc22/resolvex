import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

/** Branded 1200×630 share card used by every opengraph-image route. */
export function ogImage({
  eyebrow,
  title,
  subtitle = "AI employees for chat, email and phone · from $15 per seat",
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  const size = title.length > 60 ? 62 : title.length > 36 ? 74 : 88;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px",
        background: "#111318",
        color: "white",
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 14,
            background: "#d8ff70",
            color: "#111318",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 32,
            fontWeight: 800,
          }}
        >
          R
        </div>
        <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: -1 }}>
          ResolveX
        </div>
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            fontSize: 22,
            fontWeight: 700,
            color: "#111318",
            background: "#ff5c35",
            borderRadius: 999,
            padding: "8px 20px",
          }}
        >
          7-day free trial
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            fontSize: 24,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: 4,
            color: "#d8ff70",
          }}
        >
          {eyebrow}
        </div>
        <div
          style={{
            marginTop: 22,
            fontSize: size,
            fontWeight: 700,
            lineHeight: 1.02,
            letterSpacing: -3,
            maxWidth: 1050,
          }}
        >
          {title}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 26,
          color: "rgba(255,255,255,.62)",
          borderTop: "1px solid rgba(255,255,255,.14)",
          paddingTop: 26,
        }}
      >
        {subtitle}
      </div>
    </div>,
    ogSize,
  );
}
