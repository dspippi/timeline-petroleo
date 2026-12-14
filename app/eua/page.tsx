import type { Metadata, Viewport } from "next";
import EuaFrame from "@/components/EuaFrame";

const titulo = "Atlas Geopolítico dos Estados Unidos";
const descricao =
  "Atlas interativo do petróleo e do gás natural nos Estados Unidos (1859–hoje): Standard Oil, Permian, Golfo do México, revolução do shale gas e tight oil, dutos, Cushing, Henry Hub e exportações de GNL.";

export const metadata: Metadata = {
  title: titulo,
  description: descricao,
  openGraph: {
    title: titulo,
    description: descricao,
    type: "website",
    locale: "pt_BR",
    url: "/eua",
  },
  twitter: { card: "summary_large_image", title: titulo, description: descricao },
};

// Permite ampliar a página (WCAG 1.4.4); o layout raiz fixa maximumScale 1 para a timeline.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default function EuaPage() {
  return <EuaFrame />;
}
