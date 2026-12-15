import { ImageResponse } from "next/og";

export const alt = "Timeline do Petróleo — Geopolítica Energética";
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
          background: "linear-gradient(135deg, #0a0b0e 0%, #14171f 60%, #181410 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "44px",
              height: "6px",
              borderRadius: "3px",
              background: "#e5a93c",
            }}
          />
          <span
            style={{
              fontSize: "20px",
              fontWeight: 600,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#d4a348",
            }}
          >
            Geopolítica Energética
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
            Timeline do Petróleo
          </div>
          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.4,
              color: "#cbd5e1",
            }}
          >
            Visualização interativa de crises, choques, embargos e marcos geopolíticos correlacionados aos preços históricos do petróleo (Brent desde 1984).
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "16px", height: "16px", borderRadius: "4px", background: "#e5a93c" }} />
            <div style={{ width: "42px", height: "4px", borderRadius: "2px", background: "#475569" }} />
            <div style={{ width: "16px", height: "16px", borderRadius: "4px", background: "#38bdf8" }} />
            <div style={{ width: "42px", height: "4px", borderRadius: "2px", background: "#475569" }} />
            <div style={{ width: "16px", height: "16px", borderRadius: "4px", background: "#22c55e" }} />
            <span style={{ fontSize: "20px", color: "#94a3b8", marginLeft: "10px" }}>
              Eventos & Série Histórica do Petróleo (Brent desde 1984)
            </span>
          </div>
          <div style={{ fontSize: "20px", color: "#e5a93c", fontWeight: 500 }}>
            /timeline
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
