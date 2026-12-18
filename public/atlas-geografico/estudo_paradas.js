/* Atlas Geográfico — o que cada parada dos capítulos liga no mapa (window.GEO_ESTUDO)
   Chave: "<id do capítulo>:<índice da parada, de 0>". Campos opcionais:
     clima: { v: "temp" | "chuva" | "koppen", m: 0–11 (mês) ou 12 (ano) }   camada de clima
     perfil: { pts: [[lon, lat], ...], titulo }                              perfil do terreno ao longo da linha
     alt: { modo: "acima" | "mar", m: metros }                               filtro de altitude
   Ao sair da parada, o atlas devolve o clima e o filtro que o leitor tinha antes.
   Os textos dos capítulos continuam em tim_marshall.js. */
window.GEO_ESTUDO = {
  "p1-russia:0": { perfil: { pts: [[13.4, 52.5], [21.0, 52.2], [37.6, 55.75]], titulo: "A Planície do Norte Europeu: de Berlim a Moscou" } },
  "p1-russia:1": { clima: { v: "temp", m: 0 } },
  "p2-china:0": { perfil: { pts: [[121.5, 31.2], [104.1, 30.7], [91.1, 29.65]], titulo: "Do litoral chinês ao Tibete: Xangai, Chengdu, Lhasa" }, alt: { modo: "acima", m: 4000 } },
  "p3-usa:0": { perfil: { pts: [[-74.0, 40.7], [-90.2, 38.6], [-105.0, 39.7], [-122.4, 37.8]], titulo: "Da costa leste ao Pacífico: Nova York, St. Louis, Denver, São Francisco" } },
  "p4-europe:0": { perfil: { pts: [[11.6, 48.1], [12.3, 45.4]], titulo: "Os Alpes entre a Baviera e o Adriático: Munique a Veneza" } },
  "p5-africa:0": { perfil: { pts: [[12.4, -6.1], [15.3, -4.3], [27.5, -11.7]], titulo: "Do Atlântico ao planalto africano: Soyo, Kinshasa, Lubumbashi" } },
  "p5-africa:2": { clima: { v: "chuva", m: 7 } },
  "p6-middle-east:1": { clima: { v: "chuva", m: 12 } },
  "p7-india-pakistan:0": { perfil: { pts: [[77.2, 28.6], [91.1, 29.65]], titulo: "Delhi a Lhasa: o muro do Himalaia" }, clima: { v: "chuva", m: 6 } },
  "p8-korea-japan:1": { perfil: { pts: [[137.2, 36.7], [139.7, 35.7]], titulo: "Os Alpes Japoneses: de Toyama a Tóquio" } },
  "p9-latin-america:0": { perfil: { pts: [[-77.0, -12.0], [-60.0, -3.1]], titulo: "Dos Andes à Amazônia: Lima a Manaus" } },
  "w1-australia:0": { clima: { v: "chuva", m: 12 } },
  "w2-iran:0": { perfil: { pts: [[50.8, 28.9], [51.7, 32.7], [51.4, 35.7]], titulo: "Do Golfo Pérsico ao planalto: Bushehr, Isfahan, Teerã" } },
  "w3-saudi-arabia:0": { clima: { v: "chuva", m: 12 } },
  "w7-sahel:0": { clima: { v: "chuva", m: 7 } },
  "w8-ethiopia:0": { perfil: { pts: [[32.5, 15.6], [38.7, 9.0]], titulo: "Do Nilo ao planalto etíope: Cartum a Adis Abeba" }, alt: { modo: "acima", m: 2000 } },
  "w9-spain:0": { perfil: { pts: [[-9.1, 38.7], [-3.7, 40.4], [-0.4, 39.5]], titulo: "A Meseta: de Lisboa a Madri e Valência" } },
};
