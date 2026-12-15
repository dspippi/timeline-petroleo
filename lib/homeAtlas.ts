/**
 * Dados dos cards de atlas por país na home.
 *
 * Os números (capítulos, paradas, campos, dutos) foram contados em
 * `public/atlas-*\/data.js` e `capitulos.js` (FIELDS, PIPES, CAPITULOS) em 15/12/2026.
 * Se o conteúdo de um atlas mudar de forma relevante, atualize aqui.
 *
 * As imagens em `public/home/*.jpg` são prints do modo Explorar de cada atlas
 * (painéis recolhidos, visão da região), 1000 px de largura.
 */
export type AtlasPais = {
  slug: "brasil" | "russia" | "oriente-medio" | "eua";
  href: string;
  titulo: string;
  periodo: string;
  descricao: string;
  imagem: string;
  imagemAlt: string;
  /** cor de destaque no tema claro / escuro */
  cor: string;
  corEscuro: string;
  /** códigos ISO das bandeiras em /atlas-shared/flags */
  bandeiras: string[];
  numeros: { valor: number; rotulo: string }[];
};

export const ATLAS_PAIS: AtlasPais[] = [
  {
    slug: "brasil",
    href: "/brasil",
    titulo: "Atlas Geopolítico do Brasil",
    periodo: "1858 – hoje",
    descricao:
      "Bacias, campos, Pré-Sal, dutos, refinarias, Proálcool, empresas e comércio exterior de petróleo e gás, com capítulos guiados.",
    imagem: "/home/brasil.jpg",
    imagemAlt: "Mapa do Brasil com bacias, campos, dutos e refinarias de petróleo e gás",
    cor: "#8a6300",
    corEscuro: "#fbbf24",
    bandeiras: ["br"],
    numeros: [
      { valor: 8, rotulo: "capítulos" },
      { valor: 48, rotulo: "paradas" },
      { valor: 45, rotulo: "campos" },
      { valor: 29, rotulo: "dutos" },
    ],
  },
  {
    slug: "russia",
    href: "/russia",
    titulo: "Atlas Geopolítico da Rússia",
    periodo: "1480 – hoje",
    descricao:
      "Evolução territorial, campos, oleodutos, gasodutos, empresas, comércio exterior e fluxos de petróleo e gás, de Moscou a Baku e à Sibéria.",
    imagem: "/home/russia.jpg",
    imagemAlt: "Mapa da Rússia com campos, oleodutos e gasodutos",
    cor: "#d52b1e",
    corEscuro: "#ff6b5e",
    bandeiras: ["ru"],
    numeros: [
      { valor: 10, rotulo: "capítulos" },
      { valor: 59, rotulo: "paradas" },
      { valor: 89, rotulo: "campos" },
      { valor: 34, rotulo: "dutos" },
    ],
  },
  {
    slug: "oriente-medio",
    href: "/oriente-medio",
    titulo: "Atlas Geopolítico do Oriente Médio",
    periodo: "1299 – hoje",
    descricao:
      "Impérios, povos e religiões, a partilha de Sykes-Picot e o petróleo e o gás de oito países do Golfo Pérsico: campos, dutos, terminais e rotas pelos estreitos.",
    imagem: "/home/oriente-medio.jpg",
    imagemAlt: "Mapa do Oriente Médio com campos, dutos e terminais do Golfo Pérsico",
    cor: "#008542",
    corEscuro: "#34d399",
    bandeiras: ["sa", "ir", "iq", "kw", "ae"],
    numeros: [
      { valor: 8, rotulo: "capítulos" },
      { valor: 49, rotulo: "paradas" },
      { valor: 94, rotulo: "campos" },
      { valor: 40, rotulo: "dutos" },
    ],
  },
  {
    slug: "eua",
    href: "/eua",
    titulo: "Atlas Geopolítico dos Estados Unidos",
    periodo: "1859 – hoje",
    descricao:
      "Da Standard Oil ao Golfo do México e à revolução do shale: bacias Permian e Marcellus, dutos, Cushing, Henry Hub e exportações de GNL.",
    imagem: "/home/eua.jpg",
    imagemAlt: "Mapa dos Estados Unidos com bacias de shale, dutos e terminais",
    cor: "#2563eb",
    corEscuro: "#60a5fa",
    bandeiras: ["us"],
    numeros: [
      { valor: 8, rotulo: "capítulos" },
      { valor: 54, rotulo: "paradas" },
      { valor: 36, rotulo: "campos" },
      { valor: 24, rotulo: "dutos" },
    ],
  },
];
