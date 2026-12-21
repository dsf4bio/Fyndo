import { ImageResponse } from "next/og";
import { ui } from "@/i18n";
import { readLang } from "@/lib/page";

export const alt = "FYNDO";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage({ params }: { params: Promise<{ lang: string }> }) {
  const { tagline } = ui[await readLang(params)];
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "linear-gradient(160deg, #dfe6ff, #ffffff)", color: "#0b1437" }}>
      <div style={{ display: "flex", alignItems: "center", fontSize: 170, letterSpacing: -8, fontWeight: 700 }}>
        <svg width="190" height="190" viewBox="0 0 24 24" style={{ marginRight: 40 }}>
          <path d="M16 16 L21.5 21.5" stroke="#0b1437" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="10" cy="10" r="8" fill="#dce8ff" stroke="#1557e6" strokeWidth="3.2" />
        </svg>
        FYN<span style={{ color: "#1557e6" }}>DO</span>
      </div>
      <div style={{ fontSize: 60 }}>{tagline}</div>
    </div>,
    size,
  );
}
