import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#ffffff" }}>
      <svg width="130" height="130" viewBox="0 0 24 24">
        <path d="M16 16 L21.5 21.5" stroke="#0b1437" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="10" cy="10" r="8" fill="#dce8ff" stroke="#1557e6" strokeWidth="3.2" />
        <path d="M6.8 9.2l3-3h3.6v3.6l-3 3q-.7.7-1.4 0L6.8 10.6q-.7-.7 0-1.4z" fill="#f7b500" />
      </svg>
    </div>,
    size,
  );
}
