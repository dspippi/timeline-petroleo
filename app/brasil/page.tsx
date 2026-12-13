import type { Metadata, Viewport } from "next";
import BrasilFrame from "@/components/BrasilFrame";

const titulo = "Atlas Geopolítico do Brasil";
const descricao =
  "Atlas interativo do petróleo, do gás natural e dos biocombustíveis no Brasil (1858–hoje): bacias, Pré-Sal, Búzios, dutos, refinarias, empresas, comércio exterior e capítulos guiados.";

export const metadata: Metadata = {
  title: titulo,
  description: descricao,
  openGraph: {
    title: titulo,
    description: descricao,
    type: "website",
    locale: "pt_BR",
    url: "/brasil",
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

export default function BrasilPage() {
  return <BrasilFrame />;
}
