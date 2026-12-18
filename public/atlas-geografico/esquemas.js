/* Atlas Geográfico — traçados didáticos (window.GEO_ESQUEMAS)
   Correntes oceânicas, rotas marítimas e ventos de monção. SÃO ESQUEMAS EDITORIAIS, desenhados à mão
   a partir do conhecimento geral de oceanografia e de rotas de navegação (sem arquivo de dados por trás):
   mostram o sentido e o caminho geral, não a posição exata de cada dia. Coordenadas [lon, lat]. */
window.GEO_ESQUEMAS = {
  aviso: "Traçado esquemático (didático): mostra o caminho geral, não a posição exata.",
  // q = corrente quente, f = corrente fria; a seta fica no último ponto
  correntes: [
    { n: "Corrente do Golfo", t: "q", d: "Leva água quente do Golfo do México e do Caribe até o Atlântico Norte; suaviza o clima do noroeste da Europa.", c: [[-82, 24.5], [-80, 27], [-77, 33], [-72, 37.5], [-62, 40.5], [-50, 44], [-38, 48]] },
    { n: "Deriva do Atlântico Norte", t: "q", d: "Prolongamento da Corrente do Golfo rumo à Europa.", c: [[-38, 48], [-26, 52], [-14, 56], [-4, 61], [8, 66]] },
    { n: "Corrente do Labrador", t: "f", d: "Água fria do Ártico descendo pela costa canadense; encontra a Corrente do Golfo perto da Terra Nova.", c: [[-58, 62], [-57, 55], [-54, 49], [-50, 44]] },
    { n: "Corrente das Canárias", t: "f", d: "Corrente fria ao longo da costa noroeste da África.", c: [[-10, 44], [-14, 35], [-18, 26], [-22, 19], [-30, 14]] },
    { n: "Corrente Norte Equatorial", t: "q", d: "Empurrada pelos alísios, atravessa o Atlântico tropical de leste a oeste.", c: [[-30, 14], [-45, 14.5], [-60, 14]] },
    { n: "Corrente do Brasil", t: "q", d: "Corrente quente que desce a costa brasileira.", c: [[-34, -7], [-38, -15], [-43, -24], [-49, -32], [-54, -38]] },
    { n: "Corrente das Malvinas", t: "f", d: "Corrente fria que sobe pela costa argentina.", c: [[-62, -55], [-60, -48], [-57, -41], [-54, -38]] },
    { n: "Corrente de Benguela", t: "f", d: "Água fria e rica em nutrientes ao longo do sudoeste da África (deserto da Namíbia).", c: [[16, -36], [13, -28], [11, -20], [8, -12], [3, -4]] },
    { n: "Corrente das Agulhas", t: "q", d: "Forte corrente quente do Índico ao longo do leste da África do Sul.", c: [[37, -17], [34, -25], [29, -32], [22, -36], [18, -38]] },
    { n: "Corrente de Humboldt (Peru)", t: "f", d: "Corrente fria ao longo da costa oeste da América do Sul; sustenta grande pesca e ressecca o litoral.", c: [[-75, -42], [-77, -33], [-79, -22], [-81, -12], [-85, -5], [-93, -2]] },
    { n: "Corrente da Califórnia", t: "f", d: "Corrente fria ao longo da costa oeste dos EUA.", c: [[-130, 49], [-127, 42], [-121, 34], [-117, 27], [-114, 22]] },
    { n: "Corrente do Alasca", t: "q", d: "Corrente quente que contorna o Golfo do Alasca.", c: [[-138, 52], [-145, 58], [-155, 58], [-165, 54]] },
    { n: "Kuroshio", t: "q", d: "Equivalente da Corrente do Golfo no Pacífico; passa pelo leste de Taiwan e do Japão.", c: [[123, 18], [126, 24], [131, 30], [137, 33.5], [143, 36], [153, 39], [165, 42]] },
    { n: "Oyashio", t: "f", d: "Corrente fria que desce do mar de Bering e se encontra com o Kuroshio ao largo do Japão.", c: [[166, 58], [158, 52], [149, 46], [144, 41]] },
    { n: "Corrente Leste da Austrália", t: "q", d: "Corrente quente que desce a costa leste australiana.", c: [[152, -18], [154, -27], [153, -34], [157, -41]] },
    { n: "Corrente Circumpolar Antártica", t: "f", d: "A maior corrente do planeta: circula a Antártida de oeste para leste, sem nenhum continente no caminho.", c: [[-175, -58], [-150, -60], [-120, -61], [-90, -58], [-60, -57], [-30, -54], [0, -52], [30, -52], [60, -55], [90, -56], [120, -58], [150, -60], [175, -58]] },
  ],
  // rotas principais de navegação comercial (esquemáticas)
  rotas: [
    { n: "Europa – Ásia pelo Suez", d: "Rotterdam, Gibraltar, Suez, Bab el-Mandeb, Colombo, estreito de Malaca e Xangai: a principal rota de contêineres e petróleo entre Ásia e Europa.", c: [[4.0, 52.0], [-5.6, 36.0], [10, 37.5], [26, 33.5], [32.4, 31.3], [32.6, 29.9], [34, 27.5], [43.4, 12.6], [52, 14], [64, 10], [76, 6.5], [88, 5], [97, 5.5], [101, 2.6], [103.8, 1.2], [110, 9], [116, 16], [122, 25], [122.5, 31]] },
    { n: "Cabo da Boa Esperança", d: "Alternativa ao Suez entre o Atlântico e o Índico; usada por superpetroleiros e quando o Mar Vermelho é arriscado.", c: [[-10, 38], [-17, 25], [-17, 10], [-5, -10], [8, -28], [18, -35.5], [30, -34], [40, -25], [52, -10], [60, 5], [73, 8]] },
    { n: "Transpacífico", d: "Liga os portos chineses, coreanos e japoneses à costa oeste dos EUA.", c: [[122, 31], [128, 33], [140, 36], [165, 42], [190, 46], [210, 44], [230, 40], [237.5, 37.7]] },
    { n: "Atlântico Norte", d: "Rota entre a Europa e a costa leste da América do Norte, uma das mais antigas e movimentadas.", c: [[4.0, 52.0], [-5, 49.5], [-25, 48], [-45, 44], [-62, 42], [-74, 40.5]] },
    { n: "Canal do Panamá", d: "Atalho entre Atlântico e Pacífico; limita o tamanho dos navios (Panamax).", c: [[-74, 40.5], [-76, 33], [-78, 26], [-76, 19], [-79.9, 9.4], [-79.5, 8.9], [-80, 7], [-90, 10], [-110, 20], [-118, 33.7]] },
    { n: "Golfo Pérsico – Ásia", d: "Petróleo e gás saem pelo estreito de Ormuz rumo à Índia, China, Japão e Coreia.", c: [[50, 27], [56.4, 26.6], [60, 24], [66, 20], [76, 8.5], [88, 5], [97, 5.5], [101, 2.6], [103.8, 1.2], [112, 9], [120, 20], [126, 30], [130, 33.5]] },
    { n: "Brasil – Ásia", d: "Minério de ferro e soja do Brasil rumo à China, em geral pelo Cabo da Boa Esperança.", c: [[-43, -23], [-30, -28], [-5, -36], [18, -37], [40, -28], [65, -15], [90, -8], [105, -3], [110, 6], [117, 20], [122, 31]] },
    { n: "Ártico (Rota Marítima do Norte)", d: "Rota pela costa ártica da Rússia; só navegável parte do ano e mais curta entre a Europa e a Ásia.", c: [[24, 71], [45, 70], [70, 73.5], [100, 77], [130, 74], [160, 71], [180, 68], [190, 66]] },
  ],
  // ventos de monção sazonais (setas esquemáticas)
  monsoes: [
    { n: "Monção de verão (jun–set)", e: "v", d: "No verão do hemisfério norte, a terra aquecida puxa ar úmido do Índico: chuvas intensas na Índia e no Sudeste Asiático.", linhas: [
      [[52, -8], [62, 2], [70, 10], [76, 16], [80, 23]],
      [[85, 2], [89, 10], [90, 18], [88, 24]],
      [[105, 4], [108, 12], [108, 20]],
    ] },
    { n: "Monção de inverno (dez–mar)", e: "i", d: "No inverno, o ar frio e seco sopra do interior da Ásia para o oceano: estação seca no sul da Ásia.", linhas: [
      [[88, 30], [84, 22], [78, 14], [72, 6], [66, 0]],
      [[112, 30], [115, 20], [112, 10], [108, 2]],
      [[135, 40], [128, 30], [122, 20], [117, 10]],
    ] },
  ],
};
