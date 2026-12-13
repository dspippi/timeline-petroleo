import { ImageResponse } from "next/og";

export const alt = "Atlas Geopolítico do Oriente Médio";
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
          background: "linear-gradient(135deg, #07191f 0%, #0f4c5c 52%, #291608 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ display: "flex", gap: "6px" }}>
            <div style={{ width: "28px", height: "8px", borderRadius: "4px", background: "#b45309" }} />
            <div style={{ width: "28px", height: "8px", borderRadius: "4px", background: "#0f4c5c" }} />
          </div>
          <span
            style={{
              fontSize: "20px",
              fontWeight: 600,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#fbbf24",
            }}
          >
            Geopolítica da Energia
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "1000px" }}>
          <div
            style={{
              fontSize: "62px",
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
              color: "#ffffff",
            }}
          >
            Atlas Geopolítico do Oriente Médio
          </div>
          <div
            style={{
              fontSize: "27px",
              lineHeight: 1.4,
              color: "#e2e8f0",
            }}
          >
            Petróleo e gás no Golfo Pérsico: impérios, Sykes-Picot, concessões, OPEP, guerras, estreitos e 8 países.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: "999px",
              border: "1px solid rgba(251, 191, 36, 0.45)",
              background: "rgba(180, 83, 9, 0.35)",
              fontSize: "20px",
              fontWeight: 600,
              color: "#fde68a",
            }}
          >
            Golfo Pérsico · 8 países
          </div>
          <div style={{ fontSize: "20px", color: "#a5f3fc", fontWeight: 500 }}>
            /oriente-medio
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
