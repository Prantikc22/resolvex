import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#111318",
        color: "#d8ff70",
        fontSize: 120,
        fontWeight: 800,
        fontFamily: "sans-serif",
      }}
    >
      R
    </div>,
    size,
  );
}
