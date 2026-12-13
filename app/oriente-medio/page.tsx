import type { Metadata, Viewport } from "next";
import OrienteMedioFrame from "@/components/OrienteMedioFrame";

const titulo = "Atlas Geopolítico do Oriente Médio";
const descricao =
  "Atlas interativo do petróleo e do gás no Golfo Pérsico: impérios, povos e religiões, Sykes-Picot, concessões, OPEP, guerras e estreitos, com 8 países e capítulos guiados.";

export const metadata: Metadata = {
  title: titulo,
  description: descricao,
  openGraph: {
    title: titulo,
    description: descricao,
    type: "website",
    locale: "pt_BR",
    url: "/oriente-medio",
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

export default function OrienteMedioPage() {
  return <OrienteMedioFrame />;
}
