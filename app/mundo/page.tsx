import type { Metadata, Viewport } from "next";
import MundoFrame from "@/components/MundoFrame";

const titulo = "Atlas Geopolítico Mundial — Explorar";
const descricao =
  "Mapa interativo integrado reunindo campos, bacias, dutos, refinarias, terminais de GNL, empresas globais e rotas marítimas dos atlas do Brasil, Estados Unidos, Oriente Médio e Rússia.";

export const metadata: Metadata = {
  title: titulo,
  description: descricao,
  openGraph: {
    title: titulo,
    description: descricao,
    type: "website",
    locale: "pt_BR",
    url: "/mundo",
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

export default function MundoPage() {
  return <MundoFrame />;
}
