import { ImageResponse } from "next/og";

export const alt = "Atlas Geopolítico da Rússia";
export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #070b18 0%, #0d1733 55%, #160c14 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ display: "flex", gap: "6px" }}>
            <div style={{ width: "28px", height: "8px", borderRadius: "4px", background: "#0039a6" }} />
            <div style={{ width: "28px", height: "8px", borderRadius: "4px", background: "#d52b1e" }} />
          </div>
          <span
            style={{
              fontSize: "20px",
              fontWeight: 600,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#93c5fd",
            }}
          >
            Geopolítica da Energia
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "980px" }}>
          <div
            style={{
              fontSize: "66px",
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
              color: "#ffffff",
            }}
          >
            Atlas Geopolítico da Rússia
          </div>
          <div
            style={{
              fontSize: "27px",
              lineHeight: 1.4,
              color: "#dbeafe",
            }}
          >
            Petróleo e gás de 1480 a hoje: bacias, oleodutos, gasodutos, campos, empresas, mercados e capítulos guiados.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: "999px",
              border: "1px solid rgba(213, 43, 30, 0.55)",
              background: "rgba(0, 57, 166, 0.35)",
              fontSize: "20px",
              fontWeight: 600,
              color: "#fecaca",
            }}
          >
            Capítulos guiados · 1480–hoje
          </div>
          <div style={{ fontSize: "20px", color: "#93c5fd", fontWeight: 500 }}>
            /russia
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
