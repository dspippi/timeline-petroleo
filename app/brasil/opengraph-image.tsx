import { ImageResponse } from "next/og";

export const alt = "Atlas Geopolítico do Brasil";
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
          background: "linear-gradient(135deg, #05160e 0%, #0b2619 55%, #071912 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ display: "flex", gap: "6px" }}>
            <div style={{ width: "36px", height: "8px", borderRadius: "4px", background: "#008542" }} />
            <div style={{ width: "20px", height: "8px", borderRadius: "4px", background: "#fdc82f" }} />
          </div>
          <span
            style={{
              fontSize: "20px",
              fontWeight: 600,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "#fdc82f",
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
            Atlas Geopolítico do Brasil
          </div>
          <div
            style={{
              fontSize: "27px",
              lineHeight: 1.4,
              color: "#d1fae5",
            }}
          >
            Petróleo, gás natural e biocombustíveis (1858–hoje): bacias, Pré-Sal, Búzios, dutos, refinarias, empresas e comércio exterior.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: "999px",
              border: "1px solid rgba(253, 200, 47, 0.45)",
              background: "rgba(0, 133, 66, 0.28)",
              fontSize: "20px",
              fontWeight: 600,
              color: "#fef08a",
            }}
          >
            Capítulos guiados · 1858–hoje
          </div>
          <div style={{ fontSize: "20px", color: "#86efac", fontWeight: 500 }}>
            /brasil
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
