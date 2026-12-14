import { ImageResponse } from "next/og";

export const alt = "Atlas Geopolítico dos Estados Unidos";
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
          background: "linear-gradient(135deg, #071329 0%, #0f2957 55%, #091936 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div style={{ display: "flex", gap: "6px" }}>
            <div style={{ width: "36px", height: "8px", borderRadius: "4px", background: "#2563eb" }} />
            <div style={{ width: "20px", height: "8px", borderRadius: "4px", background: "#60a5fa" }} />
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
            Atlas Geopolítico dos Estados Unidos
          </div>
          <div
            style={{
              fontSize: "27px",
              lineHeight: 1.4,
              color: "#dbeafe",
            }}
          >
            Petróleo e gás (1859–hoje): Standard Oil, Permian, Golfo do México, revolução do shale gas, tight oil e exportações de GNL.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              padding: "10px 22px",
              borderRadius: "999px",
              border: "1px solid rgba(96, 165, 250, 0.45)",
              background: "rgba(37, 99, 235, 0.28)",
              fontSize: "20px",
              fontWeight: 600,
              color: "#bfdbfe",
            }}
          >
            Capítulos guiados · 1859–hoje
          </div>
          <div style={{ fontSize: "20px", color: "#93c5fd", fontWeight: 500 }}>
            /eua
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
