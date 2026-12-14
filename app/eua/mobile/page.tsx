import type { Metadata, Viewport } from "next";

const PREFIX = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata: Metadata = {
  title: "Atlas Geopolítico dos Estados Unidos (celular)",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default function EuaMobilePage() {
  return (
    <iframe
      src={`${PREFIX}/atlas-eua-mobile/index.html`}
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        border: "none",
      }}
      title="Atlas geopolítico dos Estados Unidos, versão celular"
    />
  );
}
