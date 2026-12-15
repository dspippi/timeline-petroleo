import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Geopolítica da Energia — Atlas Interativos e Timeline do Petróleo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const TAGS = ["Brasil", "Rússia", "Oriente Médio", "Estados Unidos", "Mundial", "Geográfico", "Timeline"];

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
          background: "linear-gradient(135deg, #090d14 0%, #111827 55%, #0f172a 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "48px",
              height: "6px",
              borderRadius: "3px",
              background: "linear-gradient(90deg, #008542 0%, #fdc82f 50%, #0f4c5c 100%)",
            }}
          />
          <span
            style={{
              fontSize: "20px",
              fontWeight: 600,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#94a3b8",
            }}
          >
            Atlas Geopolítico da Energia
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "980px" }}>
          <div
            style={{
              fontSize: "68px",
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
              color: "#ffffff",
            }}
          >
            Geopolítica da Energia
          </div>
          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.4,
              color: "#cbd5e1",
            }}
          >
            Estudos interativos independentes sobre petróleo, gás natural e biocombustíveis: atlas por país, mapa mundial, geografia física e linha do tempo.
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "14px" }}>
          {TAGS.map((tag) => (
            <div
              key={tag}
              style={{
                display: "flex",
                padding: "10px 20px",
                borderRadius: "999px",
                border: "1px solid rgba(148, 163, 184, 0.3)",
                background: "rgba(30, 41, 59, 0.7)",
                fontSize: "20px",
                fontWeight: 500,
                color: "#e2e8f0",
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
