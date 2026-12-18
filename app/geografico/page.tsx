import type { Metadata, Viewport } from "next";
import GeograficoFrame from "@/components/GeograficoFrame";

const titulo = "Atlas Geográfico Mundial — Relevo, Topologia e Fronteiras Atuais";
const descricao =
  "Mapa-múndi geográfico interativo com relevo hipsométrico, sombreamento SRTM, terreno 3D, Top-O-Map, acidentes físicos (cordilheiras, picos, rios, estreitos), clima, energia e fronteiras atuais.";

export const metadata: Metadata = {
  title: titulo,
  description: descricao,
  openGraph: {
    title: titulo,
    description: descricao,
    type: "website",
    locale: "pt_BR",
    url: "/geografico",
  },
  twitter: { card: "summary_large_image", title: titulo, description: descricao },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default function GeograficoPage() {
  return <GeograficoFrame />;
}
