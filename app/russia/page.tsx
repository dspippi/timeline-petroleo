import type { Metadata, Viewport } from "next";
import RussiaFrame from "@/components/RussiaFrame";

const titulo = "Atlas do óleo e gás russo: do Império ao Ártico";
const descricao =
  "Atlas interativo da geopolítica do petróleo e do gás da Rússia, de 1480 a hoje: mapa, dutos, campos, empresas, mercados e capítulos guiados.";

export const metadata: Metadata = {
  title: titulo,
  description: descricao,
  openGraph: {
    title: titulo,
    description: descricao,
    type: "website",
    locale: "pt_BR",
    url: "/russia",
  },
  twitter: { card: "summary", title: titulo, description: descricao },
};

// Permite ampliar a página (WCAG 1.4.4); o layout raiz fixa maximumScale 1 para a timeline.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default function RussiaPage() {
  return <RussiaFrame />;
}
