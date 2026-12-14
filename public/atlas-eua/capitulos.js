/* capitulos.js — conteúdo do modo Estudar para o Atlas Geopolítico dos Estados Unidos (1859–2026).
   Cada capítulo usa o mesmo formato das trilhas (TRAILS, em data.js) e é tocado pelo mesmo motor:
     id, t (título), sub (período · resumo), ideia (ideia central, 1 frase), L (camadas), s (passos).
   Passo: y (ano), v [lon, lat, zoom], t (título), x (parágrafos, **negrito**), o (Observe no mapa/gráfico),
     hl (destaques: f campos, p dutos, h nós, s rotas marítimas, l GNL, c países, b bacias, m marcadores [lon,lat,"nome"]),
     ch (gráfico: m modo "", "b" bacias, "e" empresas, "t" comércio, "w" mundo; f produto; r janela; b faixa; a anotações; k série em foco),
     hc (empresa em destaque).
   Textos: cada parada diz o contexto (por que aconteceu), o fato (data e número) e a consequência.
   O título (t) é a chave da foto em fotos.js: não alterar sem atualizar fotos.js e quadros.js.
*/
var CAPITULOS = [
  {
    id: "c1",
    t: "De Titusville à Standard Oil",
    sub: "1859–1911 · Poço Drake, Spindletop e quebra do monopólio",
    ideia: "Nascida na Pensilvânia para iluminar residências com querosene, a indústria americana do petróleo foi consolidada pelo truste da Standard Oil, saltou para o Texas e a Califórnia e acabou reestruturada pela Suprema Corte em 1911.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lBas", "lExp"], exp: "all", city: "main", names: 1 },
    s: [
      {
        y: 1859,
        v: [-79.66, 41.61, 6.0],
        t: "Poço Drake inaugura a indústria na Pensilvânia",
        x: [
          "Em meados do século XIX, o óleo de baleia estava cada vez mais caro e escasso para iluminar cidades e oficinas. Empresários do Nordeste buscavam um substituto derivado do óleo mineral que aflorava em riachos dos Apalaches.",
          "Em **27 de agosto de 1859**, o ex-maquinista **Edwin Drake**, contratado pela Seneca Oil, perfurou até ≈ 21 metros às margens do riacho Oil Creek, em **Titusville** (Pensilvânia), utilizando revestimento de ferro para evitar o desmoronamento do poço e extraindo cerca de 25 barris por dia.",
          "Como a legislação americana reconhecia ao dono da terra a propriedade privada do **subsolo**, centenas de pequenos produtores invadiram o vale, provocando ciclos violentos de superprodução e queda de preços sob a **Regra da Captura**."
        ],
        o: "Titusville fica no noroeste da Pensilvânia, na extremidade norte da Bacia dos Apalaches, perto dos lagos Erie e Ontário.",
        hl: { b: ["Apalaches (Marcellus / Utica)"], f: ["Titusville (Poço Drake)"], m: [[-79.66, 41.61, "Titusville (1859)"]] }
      },
      {
        y: 1870,
        v: [-81.69, 41.50, 5.2],
        t: "Rockefeller e o império da Standard Oil",
        x: [
          "Com a perfuração pulverizada em milhares de poços na Pensilvânia, os preços do óleo bruto oscilavam de dez dólares para poucos centavos. Quem dominasse o transporte e o refino controlaria toda a cadeia.",
          "Em **1870**, **John D. Rockefeller** fundou a **Standard Oil** em Cleveland (Ohio). Negociando descontos secretos com ferrovias e absorvendo rivais, construiu em **1882** o primeiro grande truste industrial do país, controlando cerca de **90% do refino americano** e uma extensa rede de oleodutos rumo à Costa Leste.",
          "A concentração de poder deu escala e estabilidade técnica à indústria, mas gerou forte reação política de produtores independentes e levou à aprovação da **Lei Sherman Antitruste (1890)**."
        ],
        o: "o eixo inicial do refino e do transporte ligava Cleveland e os campos da Pensilvânia às refinarias atlânticas em Nova Jersey e Filadélfia.",
        hl: { h: ["Bayway / Filadélfia (NJ/PA)"], m: [[-81.69, 41.50, "Cleveland (Standard Oil, 1870)"]] },
        hc: "standard",
        ch: { m: "e", f: "o", r: [1865, 1912], k: "standard" }
      },
      {
        y: 1901,
        v: [-94.07, 30.02, 6.2],
        t: "Spindletop desloca o centro para o Texas",
        x: [
          "Até a virada do século, quase todo o petróleo americano vinha do Nordeste e de Ohio e servia principalmente para fazer querosene, já ameaçado pela lâmpada elétrica de Thomas Edison.",
          "Em **10 de janeiro de 1901**, o poço **Lucas**, perfurado no domo salino de **Spindletop** em Beaumont (Texas), jorrou até **100 mil barris por dia** — mais do que metade de toda a extração nacional somada até então.",
          "A abundância na Costa do Golfo deu origem a rivais da Standard Oil, como a **Texaco** (The Texas Company) e a **Gulf Oil**, e tornou barato o **óleo combustível** para navios, ferrovias e fábricas do Sul."
        ],
        o: "Spindletop fica junto ao litoral do Golfo em Beaumont e Port Arthur, com saída imediata para navios oceânicos.",
        hl: { b: ["East Texas / Gulf Coast"], f: ["Spindletop"], h: ["Motiva Port Arthur (TX)", "ExxonMobil Beaumont (TX)"] },
        hc: "texaco",
        ch: { m: "b", f: "o", r: [1895, 1915], k: "East Texas / Gulf Coast" }
      },
      {
        y: 1905,
        v: [-96.40, 35.95, 6.0],
        t: "Glenn Pool e o petróleo de Oklahoma",
        x: [
          "Após Spindletop, geólogos e perfuradores independentes avançaram pelo Meio-Continente em busca de estruturas semelhantes nas pradarias do Território Indígena (futuro estado de Oklahoma).",
          "Em **novembro de 1905**, a descoberta de **Glenn Pool**, ao sul de Tulsa, colocou Oklahoma na liderança nacional da produção por mais de uma década. Em **1912**, a descoberta vizinha de **Cushing** transformou o estado no grande cruzamento de oleodutos rumo a Chicago e à Costa do Golfo.",
          "Como a Standard Oil ainda não controlava o acesso ferroviário da região na mesma escala do Leste, independentes como Harry Sinclair e a futura ConocoPhillips ergueram refinarias e dutos próprios no centro do país."
        ],
        o: "Glenn Pool e Cushing formam o núcleo histórico da Bacia Anadarko / Mid-Continent, ligado tanto ao Meio-Oeste quanto ao Golfo.",
        hl: { b: ["Anadarko / Mid-Continent"], f: ["Glenn Pool / Cushing"], h: ["Cushing (Oklahoma — Hub WTI)"] },
        ch: { m: "b", f: "o", r: [1900, 1920], k: "Anadarko / Mid-Continent" }
      },
      {
        y: 1909,
        v: [-119.35, 35.20, 5.5],
        t: "A Califórnia entra na era do combustível",
        x: [
          "Isolada das bacias do Leste pelas Montanhas Rochosas e sem reservas relevantes de carvão, a Costa Oeste americana dependia de importações caras de energia até o fim do século XIX.",
          "Descobertos no vale de San Joaquin, os campos gigantes de **Kern River** (1899) e **Midway-Sunset** (marcado em 1909–1910 pelo espetacular jorro do *Lakeview Gusher*) fizeram da Califórnia a maior produtora estadual do país em diversos anos entre 1903 e 1923.",
          "O petróleo pesado californiano alimentou as locomotivas do Pacífico, a Marinha americana e a urbanização acelerada de Los Angeles (seguida por **Wilmington** em 1932), consolidando a **Standard Oil of California** (futura **Chevron**)."
        ],
        o: "os grandes campos californianos alinham-se no Vale de San Joaquin e na Bacia de Los Angeles, perto do complexo de El Segundo.",
        hl: { b: ["Califórnia (San Joaquin / LA)"], f: ["Midway-Sunset", "Kern River", "Wilmington"], h: ["Chevron El Segundo (CA)"] },
        hc: "chevron",
        ch: { m: "b", f: "o", r: [1895, 1925], k: "Califórnia (San Joaquin / LA)" }
      },
      {
        y: 1911,
        v: [-77.04, 38.90, 5.0],
        t: "Suprema Corte dissolve a Standard Oil",
        x: [
          "A investigação jornalística de Ida Tarbell (1904) e a pressão progressista do governo **Theodore Roosevelt** levaram o Departamento de Justiça a processar o truste da Standard Oil por práticas anticompetitivas.",
          "Em **15 de maio de 1911**, a **Suprema Corte dos Estados Unidos** confirmou a condenação pela Lei Sherman e ordenou o desmembramento da holding em **34 companhias independentes**.",
          "Desse corte nasceram empresas que dominariam o século XX — entre elas **Exxon** (Standard of New Jersey), **Mobil** (Standard of New York), **Chevron** (Standard of California) e **Amoco** (Standard of Indiana) —, justamente quando o automóvel fazia a demanda por gasolina explodir."
        ],
        o: "a decisão de Washington fragmentou o monopólio vertical, mas manteve empresas regionais gigantescas que logo competiram globalmente.",
        hl: { m: [[-77.04, 38.90, "Suprema Corte (Washington, 1911)"]], h: ["Bayway / Filadélfia (NJ/PA)"] },
        hc: "exxon",
        ch: { m: "e", f: "o", r: [1900, 1925], a: [[1911, "Cisão Standard Oil"]] }
      }
    ]
  },

  {
    id: "c2",
    t: "Motor, East Texas e guerras mundiais",
    sub: "1911–1945 · Ford T, Black Giant, Texas RRC e dutos Big Inch",
    ideia: "A motorização em massa multiplicou o consumo de gasolina enquanto descobertas gigantescas no Permian e em East Texas forçaram o estado do Texas a criar cotas de produção — e a Segunda Guerra integrou o petróleo texano à segurança nacional e ao Oriente Médio.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lHub", "lPip", "lBas"] },
    s: [
      {
        y: 1926,
        v: [-101.9, 31.4, 5.2],
        t: "Automóveis, Sete Irmãs e o Permian nascente",
        x: [
          "A linha de montagem do **Ford Modelo T** (1913) e a mecanização da Primeira Guerra Mundial transformaram a gasolina — antes subproduto descartado do querosene — no motor da economia americana.",
          "Nos anos 1920, a exploração cruzou os desertos do oeste do Texas e revelou a **Bacia Permian**, com o campo gigante de **Yates** (1926) e descobertas em **Midland** e **Delaware**. No plano internacional, em **1928**, o Acordo de Achnacarry organizou o cartel informal das futuras **Sete Irmãs** (cinco delas americanas: Exxon, Mobil, Chevron, Texaco e Gulf).",
          "Apesar do novo peso texano, a ausência de limite para perfurar poços vizinhos deixava o mercado à beira da superoferta."
        ],
        o: "no oeste do Texas e sudeste do Novo México, a Bacia Permian começa com campos convencionais rasos como Yates, um século antes do boom do shale.",
        hl: { b: ["Permian (Midland / Delaware)"], f: ["Yates", "Wasson / Slaughter"] },
        ch: { m: "b", f: "o", r: [1915, 1940], k: "Permian (Midland / Delaware)" }
      },
      {
        y: 1930,
        v: [-94.88, 32.35, 6.2],
        t: "East Texas e o colapso dos preços em 1930",
        x: [
          "Em pleno início da Grande Depressão, o veterano explorador Dad Joiner perfurava uma área considerada estéril pelas grandes companhias no nordeste do Texas.",
          "Em **outubro de 1930**, revelou o campo de **East Texas (Black Giant)**, o maior reservatório convencional dos **Lower 48** (mais de 5 bilhões de barris recuperáveis). Sob a **Regra da Captura**, milhares de pequenos proprietários perfuraram poços colados uns aos outros, despejando cerca de 1 milhão de barris por dia num mercado em recessão.",
          "O preço do barril despencou de mais de US$ 1,00 para **10 centavos de dólar**, arruinando produtores de todo o país e levando o governador do Texas a enviar a Guarda Nacional para fechar os poços à força."
        ],
        o: "East Texas concentra milhares de torres numa faixa estreita em torno de Kilgore e Longview, a caminho da Costa do Golfo.",
        hl: { b: ["East Texas / Gulf Coast"], f: ["East Texas (Black Giant)"] },
        ch: { m: "", f: "o", r: [1925, 1940], a: [[1930, "East Texas / US$ 0,10"]] }
      },
      {
        y: 1932,
        v: [-97.74, 30.27, 5.0],
        t: "Texas Railroad Commission impõe cotas",
        x: [
          "Sem um mecanismo que freasse a extração simultânea, o desperdício de pressão subterrânea destruiria os reservatórios do Texas e do Meio-Continente.",
          "Entre **1931 e 1935**, a **Texas Railroad Commission (RRC)** recebeu poderes legais para fixar cotas mensais de produção por poço (**prorationing**), reforçados em nível federal pela **Lei Connally (Hot Oil Act, 1935)**, que proibiu o transporte interestadual de óleo extraído acima das cotas.",
          "Durante quarenta anos (1932–1972), a RRC atuou de fato como banco central do petróleo mundial: mantinha capacidade ociosa no Texas, conservava energia nos campos e estabilizava os preços antes da OPEP."
        ],
        o: "a partir de Austin, as cotas texanas regulam os maiores polos do estado: East Texas, Permian e Costa do Golfo.",
        hl: { b: ["East Texas / Gulf Coast", "Permian (Midland / Delaware)"], f: ["East Texas (Black Giant)", "Yates"], m: [[-97.74, 30.27, "Austin (Texas RRC)"]] },
        ch: { m: "", f: "o", r: [1930, 1950], a: [[1932, "Cotas RRC"], [1935, "Lei Connally"]] }
      },
      {
        y: 1938,
        v: [-101.2, 36.5, 5.2],
        t: "Gasodutos pioneiros e o gás de Hugoton",
        x: [
          "Até os anos 1920, o gás natural encontrado com o petróleo era queimado na boca do poço ou restrito a cidades vizinhas, porque tubos antigos vazavam sob alta pressão.",
          "Com o advento da soldagem elétrica de dutos de aço de grande diâmetro, o gigantesco campo de **Hugoton–Panhandle** (entre Kansas, Oklahoma e norte do Texas) passou a abastecer Chicago, Detroit e Minneapolis na década de 1930. Em **1938**, o Congresso aprovou o **Natural Gas Act**, submetendo o transporte interestadual à regulação federal.",
          "Ficou lançada a base regulatória e física que mais tarde permitiria levar o gás do Golfo a todo o território continental."
        ],
        o: "Hugoton–Panhandle estende-se pela faixa entre o Panhandle do Texas, o oeste de Oklahoma e o sudoeste do Kansas.",
        hl: { b: ["Anadarko / Mid-Continent"], f: ["Hugoton–Panhandle"] },
        ch: { m: "", f: "g", r: [1925, 1950], a: [[1938, "Natural Gas Act"]] }
      },
      {
        y: 1943,
        v: [-85.5, 35.0, 3.8],
        t: "Big Inch vence os submarinos na Guerra",
        x: [
          "Ao entrar na Segunda Guerra Mundial em dezembro de 1941, os EUA enviavam petróleo do Texas para as refinarias de Nova Jersey e Filadélfia em navios-tanque costeiros — que passaram a ser afundados em dezenas pelos submarinos alemães no Atlântico.",
          "Em resposta emergencial, o governo federal financiou e concluiu em tempo recorde dois troncos estratégicos: o **Big Inch** (24 polegadas para petróleo bruto, de Longview à Pensilvânia/NY, em **1943**) e o **Little Big Inch** (20 polegadas para derivados, em **1944**).",
          "Suprindo ≈ 6 em cada 7 barris consumidos pelas forças aliadas, os dutos salvaram o abastecimento atlântico e, no pós-guerra, foram vendidos e convertidos para transportar gás natural (**TETCO**)."
        ],
        o: "veja o traçado diagonal do Big Inch e do Little Big Inch ligando East Texas diretamente ao corredor Filadélfia–Nova York.",
        hl: { p: ["Big Inch (Texas–NY/PA)", "Little Big Inch (derivados)", "Texas Eastern (TETCO)"], h: ["Bayway / Filadélfia (NJ/PA)"] },
        ch: { m: "", f: "o", r: [1938, 1948], a: [[1943, "Big Inch"]] }
      },
      {
        y: 1945,
        v: [-20.0, 31.0, 1.5],
        t: "Pacto com Ibn Saud e o pós-guerra",
        x: [
          "Embora produzissem mais de 60% do petróleo mundial durante a guerra, estrategistas de Washington alertavam que as reservas domésticas americanas não sustentariam sozinhas a reconstrução da Europa e do Japão.",
          "Em **14 de fevereiro de 1945**, ao retornar da Conferência de Yalta, **Franklin D. Roosevelt** reuniu-se com o rei **Ibn Saud** a bordo do cruzador *USS Quincy*, no Canal de Suez, selando a aliança de segurança americana em troca do acesso estável ao petróleo saudita explorado por **SoCal**, **Texaco**, **Exxon** e **Mobil** na **Aramco**.",
          "Nos anos seguintes, o petróleo barato do Golfo Pérsico e da Venezuela permitiu aos EUA poupar parte de suas reservas internas até a virada dos anos 1970."
        ],
        o: "o eixo entre a Costa Leste americana e o Golfo Pérsico torna-se pilar geopolítico da Guerra Fria.",
        hl: { c: ["Arábia Saudita", "Venezuela"], s: ["Oriente Médio → EUA (importação histórica)"], m: [[32.3, 30.6, "USS Quincy (Canal de Suez, 1945)"]] },
        ch: { m: "w", f: "o", r: [1935, 1955] }
      }
    ]
  },

  {
    id: "c3",
    t: "Do mar raso ao pico convencional",
    sub: "1945–1973 · Offshore no Golfo, Alasca e o pico de 1970",
    ideia: "A busca por novas reservas levou a indústria ao mar do Golfo do México e ao Ártico do Alasca, mas não impediu o pico histórico de 1970 — deixando os EUA expostos ao embargo árabe de 1973.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lHub", "lPip", "lBas", "lRel"] },
    s: [
      {
        y: 1947,
        v: [-90.92, 28.88, 6.0],
        t: "Ship Shoal 32 abre a fronteira marítima",
        x: [
          "Com as áreas terrestres mais fáceis já mapeadas, pequenas independentes passaram a olhar para as formações de sal que continuavam sob as águas rasas do Golfo do México.",
          "Em **novembro de 1947**, a **Kerr-McGee** concluiu o poço **Kermac 16** no bloco **Ship Shoal 32**, a cerca de 17 km da costa da Louisiana (≈ 6 metros de água) — o primeiro poço produtivo comercial fora da vista da terra firme na história.",
          "A descoberta inaugurou a indústria offshore mundial e levou à aprovação do **Submerged Lands Act** e do **Outer Continental Shelf Lands Act (1953)**, dividindo as águas rasas estaduais dos blocos federais."
        ],
        o: "Ship Shoal 32 fica na plataforma rasa ao sul da Louisiana, ponto de partida de toda a província offshore do Golfo.",
        hl: { b: ["Golfo do México (Offshore)"], f: ["Ship Shoal 32 (Kermac 16)"] },
        ch: { m: "b", f: "o", r: [1945, 1965], k: "Golfo do México (Offshore)" }
      },
      {
        y: 1951,
        v: [-84.0, 35.0, 3.8],
        t: "Malha transcontinental leva gás ao Nordeste",
        x: [
          "Depois da guerra, grandes metrópoles como Nova York, Filadélfia e Boston ainda cozinhavam e aqueciam casas com gás caro fabricado a partir do carvão, enquanto gás natural abundante era queimado nos campos do Texas e da Louisiana.",
          "Entre **1947 e 1951**, o **Texas Eastern (TETCO)** converteu os dutos Big Inch para gás, enquanto o **Tennessee Gas Pipeline** e o **Transco** (inaugurado em 1951 entre o Golfo e Manhattan) cruzaram mais de 2.900 km até a Costa Leste.",
          "O gás natural tornou-se energia nacional de massa, embora uma decisão da Suprema Corte em **1954** (caso Phillips) tenha congelado os preços interestaduais e causado escassez regional nos anos 1970."
        ],
        o: "Transco, Tennessee Gas e TETCO formam o feixe de gasodutos entre o Golfo (Texas/Louisiana) e o corredor industrial do Nordeste.",
        hl: { p: ["Transco (Golfo–Nova York)", "Tennessee Gas Pipeline", "Texas Eastern (TETCO)", "Colonial Pipeline (Houston–NY)"] },
        ch: { m: "", f: "g", r: [1945, 1973], a: [[1951, "Transco NY"]] }
      },
      {
        y: 1968,
        v: [-148.45, 70.26, 4.2],
        t: "Prudhoe Bay revela gigante no Ártico",
        x: [
          "Diante da maturação dos campos do Texas e da Califórnia nos anos 1960, as petroleiras voltaram-se para a costa gelada do oceano Ártico, no norte do Alasca.",
          "Em **1968**, a **ARCO** e a **Humble Oil (Exxon)** confirmaram o supergigante de **Prudhoe Bay**, com cerca de **13 bilhões de barris recuperáveis** (25 bilhões no reservatório) — até hoje o maior campo convencional já encontrado na América do Norte.",
          "A descoberta (seguida por **Kuparuk River** em 1969) prometia alívio estratégico, mas exigiria construir um oleoduto sem precedentes através do permafrost até o sul do Alasca."
        ],
        o: "Prudhoe Bay e Kuparuk situam-se na planície costeira do North Slope, voltada para o mar de Beaufort.",
        hl: { b: ["North Slope (Alasca)"], f: ["Prudhoe Bay", "Kuparuk River"] },
        hc: "exxon",
        ch: { m: "b", f: "o", r: [1960, 1985], k: "North Slope (Alasca)" }
      },
      {
        y: 1970,
        v: [-98.0, 38.0, 3.2],
        t: "O pico histórico de 1970 e a aposta de Hubbert",
        x: [
          "Em 1956, o geofísico da Shell **M. King Hubbert** causou incredulidade ao prever que a extração de petróleo nos **Lower 48** atingiria um pico máximo entre 1965 e 1970 e depois cairia irreversivelmente.",
          "Em **1970**, a produção americana de óleo bruto alcançou **≈ 9,6 Mbpd** (11,3 Mbpd incluindo líquidos de gás natural) e começou a recuar ano após ano.",
          "A confirmação da chamada **curva de Hubbert** mudou a psicologia da economia americana: durante quase quatro décadas, consolidou-se a certeza de que os EUA estavam condenados ao declínio petrolífero."
        ],
        o: "no gráfico de produção nacional de petróleo, observe a inflexão nítida exatamente em 1970.",
        hl: { b: ["East Texas / Gulf Coast", "Permian (Midland / Delaware)", "Califórnia (San Joaquin / LA)"] },
        ch: { m: "", f: "o", r: [1955, 1985], a: [[1970, "Pico Hubbert (9,6 Mbpd)"]], big: 1 }
      },
      {
        y: 1972,
        v: [-97.74, 30.27, 4.6],
        t: "Fim do excesso ocioso e dependência externa",
        x: [
          "Nos choques de Suez (1956) e da Guerra dos Seis Dias (1967), os EUA haviam neutralizado cortes no Oriente Médio simplesmente elevando as cotas da Texas Railroad Commission.",
          "Em **março de 1972**, pela primeira vez em mais de vinte anos, a **Texas RRC** fixou o fator de produção permitido em **100%** — os campos texanos já não tinham margem ociosa para responder a crises externas.",
          "Com o consumo crescendo rapidamente, as importações de petróleo dobraram em poucos anos para mais de um terço da demanda, transferindo o poder de fixar preços dos EUA para a **OPEP**."
        ],
        o: "com Texas e Louisiana no limite físico de capacidade, a diferença entre consumo e produção passa a ser coberta por importações.",
        hl: { b: ["East Texas / Gulf Coast", "Permian (Midland / Delaware)"], c: ["Arábia Saudita", "Venezuela", "Canadá"] },
        ch: { m: "", f: "o", r: [1960, 1978], a: [[1972, "RRC 100%"]] }
      },
      {
        y: 1973,
        v: [-35.0, 30.0, 1.5],
        t: "Embargo de 1973 e choque nos postos",
        x: [
          "Durante a Guerra do Yom Kippur (outubro de 1973), os EUA reabasteceram militarmente Israel por ponte aérea.",
          "Em **17–19 de outubro de 1973**, os membros árabes da OPEP liderados pela **Arábia Saudita** decretaram **embargo petrolífero contra os Estados Unidos** e reduziram a oferta global. Em poucos meses, o preço do barril quadruplicou (de ≈ US$ 3 para ≈ US$ 12).",
          "Longas filas nos postos de gasolina, racionamento e estagflação marcaram a opinião pública americana, transformando a segurança energética em prioridade máxima da política interna e externa."
        ],
        o: "a rota de importação do Oriente Médio para a Costa Leste e o Golfo sofre o corte abrupto de outubro de 1973.",
        hl: { c: ["Arábia Saudita"], s: ["Oriente Médio → EUA (importação histórica)"] },
        ch: { m: "", f: "o", r: [1965, 1982], b: [1973, 1974], a: [[1973, "Embargo OPEP"]], big: 1 }
      }
    ]
  },

  {
    id: "c4",
    t: "Choques, SPR e mercados de referência",
    sub: "1973–1998 · TAPS, Reserva Estratégica, Cushing WTI e Henry Hub",
    ideia: "Para responder aos choques da OPEP, os EUA criaram a Reserva Estratégica, abriram o Alasca pelo TAPS e desregularam os mercados — dando origem aos dois grandes referenciais de preço: WTI em Cushing e Henry Hub.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lFlow"] },
    s: [
      {
        y: 1975,
        v: [-93.45, 29.88, 5.2],
        t: "Reserva Estratégica e veto às exportações",
        x: [
          "Washington precisava de um instrumento para evitar nova paralisia caso ocorresse outro embargo árabe, além de manter dentro do país todo o óleo doméstico.",
          "Em **dezembro de 1975**, o presidente Gerald Ford sancionou o **Energy Policy and Conservation Act (EPCA)**, que criou a **Reserva Estratégica de Petróleo (SPR)** — armazenada em gigantescas cavernas de sal subterrâneas na Costa do Golfo do Texas e da Louisiana — e instaurou o **veto às exportações de petróleo bruto americano**.",
          "A SPR atingiria mais de 700 milhões de barris de capacidade, mas o controle doméstico de preços mantido até 1981 agravou o segundo choque após a Revolução Iraniana de **1979**."
        ],
        o: "as quatro unidades da SPR (Bryan Mound, Big Hill, West Hackberry e Bayou Choctaw) concentram-se na costa Texas–Louisiana.",
        hl: { h: ["Reserva Estratégica — SPR (TX/LA)"], c: ["Irã", "Arábia Saudita"] },
        ch: { m: "", f: "o", r: [1970, 1985], b: [1973, 1981], a: [[1975, "EPCA: SPR + Veto"]] }
      },
      {
        y: 1977,
        v: [-148.5, 65.5, 3.3],
        t: "Oleoduto Trans-Alaska chega a Valdez",
        x: [
          "Após a descoberta de Prudhoe Bay em 1968, disputas judiciais ambientais e negociações sobre terras indígenas mantiveram o óleo preso no Ártico por cinco anos.",
          "Desbloqueado pelo Congresso logo após o embargo de 1973, o **Trans-Alaska Pipeline System (TAPS)** — **1.288 km** cruzando três cadeias de montanhas sobre suportes térmicos para não derreter o *permafrost* — começou a operar em **junho de 1977**, chegando a transportar mais de **2 Mbpd** no pico de 1988 até **Valdez**.",
          "O fluxo ártico deu uma década de fôlego à produção dos EUA (subindo temporariamente para ≈ 9 Mbpd em 1985), mas o declínio natural de Prudhoe Bay retomou a queda nacional nos anos 1990."
        ],
        o: "acompanhe o TAPS descendo de norte a sul por todo o Alasca até o terminal marítimo de Valdez, onde navios levam o óleo à Costa Oeste.",
        hl: { b: ["North Slope (Alasca)"], f: ["Prudhoe Bay", "Kuparuk River"], p: ["Trans-Alaska Pipeline (TAPS)"], h: ["Valdez Marine Terminal (AK)"], s: ["Alasca (Valdez) → Costa Oeste (petróleo)"] },
        hc: "bp",
        ch: { m: "b", f: "o", r: [1975, 2005], k: "North Slope (Alasca)" }
      },
      {
        y: 1983,
        v: [-96.77, 35.98, 5.4],
        t: "Desregulamentação e criação do WTI em Cushing",
        x: [
          "Os controles de preços criados nos anos 1970 criaram distorções entre óleo antigo e novo e desestimularam perfurações nos EUA. Em **janeiro de 1981**, **Ronald Reagan** eliminou de imediato o tabelamento do petróleo bruto.",
          "Em **30 de março de 1983**, a bolsa **NYMEX** lançou o contrato futuro de petróleo leve doce **WTI (West Texas Intermediate)**, escolhendo os parques de tanques de **Cushing (Oklahoma)** como ponto de entrega física.",
          "Conectado a oleodutos do Texas, do Meio-Continente e do Canadá, Cushing tornou-se a principal referência diária de preço do petróleo na América do Norte."
        ],
        o: "Cushing está no centro do continente, onde convergem linhas de Oklahoma, Texas e Canadá.",
        hl: { h: ["Cushing (Oklahoma — Hub WTI)"], f: ["Glenn Pool / Cushing"], p: ["Seaway (Cushing–Freeport)", "Capline (Golfo–Midwest)"] },
        ch: { m: "", f: "o", r: [1978, 1992], a: [[1981, "Desregulamentação"], [1983, "WTI Cushing"]] }
      },
      {
        y: 1986,
        v: [-95.36, 29.76, 4.0],
        t: "Contracorrente de 1986 e fusões das majors",
        x: [
          "Após os preços altos de 1979–1981, a conservação de energia, o Alasca, o Mar do Norte e o México reduziram a fatia de mercado da OPEP, obrigando a Arábia Saudita a cortar sua própria produção.",
          "No fim de **1985–1986**, Riad abandonou o papel de produtor-tampão e inundou o mercado: o **WTI desabou de cerca de US$ 30 para abaixo de US$ 12/barril**. A crise encerrou milhares de pequenas perfuradoras texanas, aprofundou a dependência americana de importações e desencadeou grandes fusões nas décadas seguintes (**BP–Amoco–ARCO**, **Exxon–Mobil**, **Chevron–Texaco**, **Conoco–Phillips**).",
          "Com barril barato e poços convencionais em queda, quase ninguém apostava em nova fronteira terrestre nos Estados Unidos."
        ],
        o: "no gráfico de preços, o tombo de 1986 marca o fim da escalada dos choques dos anos 1970.",
        hl: { c: ["Arábia Saudita", "México", "Canadá"], h: ["Houston Ship Channel (TX)", "Motiva Port Arthur (TX)"] },
        hc: "chevron",
        ch: { m: "", f: "o", r: [1978, 2000], a: [[1986, "Contrachoque"]], big: 1 }
      },
      {
        y: 1990,
        v: [-92.03, 29.96, 5.5],
        t: "Henry Hub unifica o preço do gás",
        x: [
          "No mercado de gás natural, a regulação dos preços na boca do poço provocara faltas graves nos invernos dos anos 1970; a remoção gradual dos tetos iniciou-se com o **NGPA (1978)**.",
          "Entre **1985 e 1992**, as **Ordens 436 e 636 da FERC** separaram a venda do gás da operação dos gasodutos (**acesso aberto**). Em **abril de 1990**, a NYMEX estreou o contrato futuro de gás natural em **Henry Hub** (Erath, Louisiana), onde se interligam 13 dutos.",
          "O mercado competitivo e transparente de Henry Hub criou a infraestrutura comercial sem a qual pequenos produtores de *shale* não teriam conseguido vender gás na década seguinte."
        ],
        o: "Henry Hub no sul da Louisiana liga a bacia do Golfo aos grandes troncos rumo ao Meio-Oeste e ao Nordeste.",
        hl: { h: ["Henry Hub (Erath, Louisiana)"], p: ["Transco (Golfo–Nova York)", "Tennessee Gas Pipeline", "Texas Eastern (TETCO)"] },
        ch: { m: "", f: "g", r: [1980, 2000], a: [[1990, "Henry Hub NYMEX"]] }
      },
      {
        y: 1995,
        v: [-89.4, 28.2, 5.6],
        t: "Águas profundas renascem com Mars no Golfo",
        x: [
          "Com campos rasos do Golfo do México em declínio e custos altos sob o barril abaixo de US$ 20, grandes empresas precisavam de incentivo econômico e sísmica 3D para perfurar além da plataforma continental.",
          "O **Deep Water Royalty Relief Act (1995)** isentou temporariamente royalties em blocos profundos federais; logo em **1996**, a **Shell** iniciou produção no gigante **Mars** (≈ 900 m de lâmina d'água), seguido por **Ursa**, **Thunder Horse** (BP, 2008) e **Atlantis**.",
          "O Golfo profundo trouxe quase 1,8–2,0 Mbpd de óleo de alta qualidade, mas não bastou para evitar que as importações americanas batessem recorde em 2005."
        ],
        o: "os grandes campos profundos (Mars / Ursa, Thunder Horse, Atlantis, Mad Dog) alinham-se ao sul do delta do Mississippi.",
        hl: { b: ["Golfo do México (Offshore)"], f: ["Mars / Ursa", "Thunder Horse", "Atlantis", "Mad Dog / Argos", "Eugene Island 330"], h: ["LOOP — Louisiana Offshore Oil Port"] },
        hc: "shell",
        ch: { m: "b", f: "o", r: [1990, 2015], k: "Golfo do México (Offshore)" }
      }
    ]
  },

  {
    id: "c5",
    t: "George Mitchell e o nascimento do shale gas",
    sub: "1981–2009 · Barnett Shale, fraturamento e a virada do gás não convencional",
    ideia: "A teimosia de George Mitchell no Barnett Shale, combinada à perfuração horizontal e aplicada a Marcellus e Haynesville, fez a produção americana de gás disparar, derrubou o Henry Hub e expulsou o carvão das usinas elétricas.",
    L: { p: "g", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lFlow"] },
    s: [
      {
        y: 1998,
        v: [-97.5, 32.9, 6.2],
        t: "Barnett Shale: a teimosia de George Mitchell",
        x: [
          "No fim dos anos 1970, enquanto seus próprios geólogos e grandes companhias apostavam que os folhelhos negros eram impermeáveis demais para produzir gás comercialmente, o empresário independente **George Mitchell** temia ficar sem gás para cumprir contratos em Chicago.",
          "Entre **1981 e 1998**, a **Mitchell Energy** investiu mais de US$ 250 milhões e perfurou dezenas de poços no **Barnett Shale**, ao norte de Fort Worth. Em **1998**, o engenheiro Nick Steinsberger abandonou os géis caros e testou **slickwater** — água tratada com redutor de atrito e areia — obtendo fluxo econômico no poço S.H. Griffin nº 3.",
          "A descoberta reduziu o custo de estimulação em mais de 60% e provou que a rocha-mãe podia virar reservatório produtivo."
        ],
        o: "o Barnett Shale estende-se sob a área metropolitana de Fort Worth e condados vizinhos no centro-norte do Texas.",
        hl: { b: ["Fort Worth (Barnett)"], f: ["Barnett Shale (Fort Worth)"] },
        hc: "mitchell",
        ch: { m: "b", f: "g", r: [1985, 2005], k: "Fort Worth (Barnett)" }
      },
      {
        y: 2002,
        v: [-97.4, 32.8, 5.6],
        t: "Slickwater e perfuração horizontal destravam a rocha",
        x: [
          "Embora o *slickwater* funcionasse em poços verticais no Barnett, o contato com a camada fina de folhelho ainda limitava o retorno financeiro de cada perfuração.",
          "Em **2002**, a **Devon Energy** comprou a **Mitchell Energy** por **US$ 3,5 bilhões** e uniu o fraturamento com *slickwater* à **perfuração horizontal** multiestágio — desviando a broca por mais de um quilômetro dentro da formação. Em poucos anos, o Barnett superou **5 Bcf/d**.",
          "Ao mesmo tempo, o regime americano de **subsolo privado** (*mineral rights*) fez proprietários e fazendeiros receberem royalties milionários, acelerando o arrendamento de terras por independentes como **Chesapeake**, **EOG** e **XTO**."
        ],
        o: "no gráfico de bacias em gás, Fort Worth (Barnett) dispara após 2002, inaugurando a curva exponencial do shale.",
        hl: { b: ["Fort Worth (Barnett)"], f: ["Barnett Shale (Fort Worth)"] },
        hc: "devon",
        ch: { m: "b", f: "g", r: [1995, 2012], k: "Fort Worth (Barnett)", a: [[2002, "Devon + Mitchell"]] }
      },
      {
        y: 2007,
        v: [-78.2, 40.8, 5.0],
        t: "Marcellus transforma os Apalaches em potência",
        x: [
          "A apenas um dia de caminhão dos grandes mercados da Costa Leste, o folhelho devoniano **Marcellus** sob a Pensilvânia e a Virgínia Ocidental era considerado seco demais ou profundo demais para o padrão antigo.",
          "Em **2004–2007**, a **Range Resources** perfurou o poço Renz nº 1 com técnica do Barnett; logo **EQT**, **Chesapeake**, **Southwestern** e **Cabot** transformaram **Marcellus** e a camada subjacente **Utica** (Ohio) no maior polo de gás dos Estados Unidos, superando **30 Bcf/d** na década seguinte.",
          "Os Apalaches — berço do Poço Drake em 1859 — voltaram ao centro da geopolítica energética, revertendo o sentido histórico de gasodutos como o Texas Eastern e exigindo novos dutos como **Rover**."
        ],
        o: "Marcellus e Utica cobrem Pensilvânia, Virgínia Ocidental e leste de Ohio, junto ao antigo eixo industrial do Nordeste.",
        hl: { b: ["Apalaches (Marcellus / Utica)"], f: ["Marcellus (Pensilvânia / WV)", "Utica (Ohio / PA)"], p: ["Rover Pipeline (Marcellus–Midwest)", "Columbia Gas Appalachian", "Texas Eastern (TETCO)"] },
        hc: "eqt",
        ch: { m: "b", f: "g", r: [2004, 2022], k: "Apalaches (Marcellus / Utica)", big: 1 }
      },
      {
        y: 2008,
        v: [-93.5, 33.0, 5.2],
        t: "Haynesville e Fayetteville aceleram o gás",
        x: [
          "Com o sucesso no Texas e nos Apalaches, dezenas de empresas correram para mapear outros folhelhos ricos em gás seco no Sul profundo.",
          "Em **2008**, a **Chesapeake Energy** anunciou poços recordes no **Haynesville–Bossier** (noroeste da Louisiana e leste do Texas, a > 3.500 m de profundidade), enquanto a **Southwestern Energy** escalava o **Fayetteville Shale** no Arkansas.",
          "Situado a pouca distância de Henry Hub e dos polos químicos do Golfo, Haynesville tornou-se o supridor mais ágil de gás próximo ao futuro cinturão exportador de GNL."
        ],
        o: "Haynesville fica exatamente na divisa entre Texas e Louisiana, ligado diretamente à rede de Henry Hub.",
        hl: { b: ["Haynesville"], f: ["Haynesville–Bossier", "Fayetteville Shale"], h: ["Henry Hub (Erath, Louisiana)"] },
        hc: "expand",
        ch: { m: "b", f: "g", r: [2006, 2022], k: "Haynesville" }
      },
      {
        y: 2009,
        v: [-92.03, 29.96, 4.5],
        t: "Henry Hub despenca e descola da Europa e Ásia",
        x: [
          "Entre 2003 e 2008, o gás natural parecia tão escasso nos EUA (chegando a US$ 8–13/MMBtu) que dezenas de terminais foram construídos ou projetados na Costa do Golfo e na Costa Leste para **importar GNL**.",
          "Em **2009**, a enxurrada simultânea de Barnett, Marcellus, Haynesville e Fayetteville derrubou a média de **Henry Hub para menos de US$ 4/MMBtu** (caindo abaixo de US$ 2,80 em 2012), enquanto o gás europeu (**TTF**) e asiático (**JKM**) subia acima de US$ 10–16/MMBtu após o acidente de Fukushima (2011).",
          "O descolamento de preços arruinou projetos de importação como Sabine Pass e Corpus Christi — mas criou o diferencial econômico que motivou sua conversão para **exportação de GNL**."
        ],
        o: "no gráfico de preços de gás, a curva americana (Henry Hub) cai e se separa das cotações da Europa e da Ásia a partir de 2009.",
        hl: { h: ["Henry Hub (Erath, Louisiana)"], l: ["Sabine Pass LNG (LA)", "Cove Point LNG (MD)", "Elba Island LNG (GA)"] },
        hc: "cheniere",
        ch: { m: "", f: "g", r: [2000, 2020], a: [[2009, "Henry Hub descola"]], big: 1 }
      },
      {
        y: 2009,
        v: [-83.0, 38.5, 4.0],
        t: "Térmicas a gás substituem o carvão",
        x: [
          "Por décadas, usinas a carvão dos Apalaches e da bacia de Powder River geravam cerca de metade da eletricidade dos Estados Unidos.",
          "Com o gás em **Henry Hub** abaixo de US$ 3–4/MMBtu desde **2009**, usinas termelétricas de ciclo combinado a gás passaram a despachar energia mais barata do que o carvão (**coal-to-gas switching**): a fatia do carvão despencou de ≈ 45% em 2009 para menos de 17% nos anos 2020, enquanto o gás subiu para > 40%.",
          "Essa troca de mercado explicou a maior parte da queda de emissões de CO₂ do setor elétrico americano nos anos 2010 e devolveu competitividade à indústria química e siderúrgica."
        ],
        o: "o gás dos Apalaches (Marcellus/Utica) abastece diretamente o antigo cinturão industrial e elétrico do Meio-Oeste e da Costa Leste.",
        hl: { b: ["Apalaches (Marcellus / Utica)", "Fort Worth (Barnett)", "Haynesville"] },
        ch: { m: "", f: "g", r: [2005, 2022], a: [[2009, "Coal-to-gas"], [2015, "Gás > carvão"]] }
      }
    ]
  },

  {
    id: "c6",
    t: "Tight oil e a corrida pelo Permian",
    sub: "2008–2016 · Bakken, Eagle Ford, Permian e queda do WTI",
    ideia: "Quando o gás barateou e o petróleo ultrapassou US$ 80–100, os perfuradores levaram o fraturamento hidráulico para formações de óleo no Bakken, em Eagle Ford e no Permian — dobrando a oferta dos EUA e levando o Congresso a derrubar o veto de exportação em 2015.",
    L: { p: "o", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lBas", "lFlow"] },
    s: [
      {
        y: 2008,
        v: [-103.3, 48.1, 5.4],
        t: "Bakken leva um novo boom à Dakota do Norte",
        x: [
          "Com a queda do preço do gás em 2008–2009 e o petróleo WTI acima de US$ 90–100, empresas como **EOG Resources**, **Continental Resources** e **Whiting** passaram a testar o fraturamento multiestágio em folhelhos oleíferos.",
          "Na **Bacia de Williston** (Dakota do Norte e Montana), a formação **Bakken / Three Forks** saltou de cerca de 100 mil barris/dia em 2008 para mais de **1,2 milhão de barris/dia em 2014**, transformando a Dakota do Norte no segundo maior produtor estadual americano.",
          "Como não havia oleodutos suficientes nas planícies do norte, o petróleo leve do Bakken passou inicialmente a cruzar o país em longos trens-tanque até a conclusão do **Dakota Access Pipeline (DAPL)** em 2017."
        ],
        o: "Williston (Bakken) fica no extremo norte das Grandes Planícies, junto à fronteira canadense, longe das refinarias do Golfo.",
        hl: { b: ["Williston (Bakken)"], f: ["Bakken / Three Forks"], p: ["Dakota Access (DAPL — Bakken–IL)", "Northern Border / Alliance"] },
        hc: "eog",
        ch: { m: "b", f: "o", r: [2005, 2020], k: "Williston (Bakken)" }
      },
      {
        y: 2010,
        v: [-98.5, 28.8, 6.0],
        t: "Eagle Ford une óleo, condensado e gás",
        x: [
          "Mais vantajoso geograficamente do que a distante Dakota do Norte, o sul do Texas guardava a formação **Eagle Ford**, estendendo-se da fronteira mexicana em direção a Houston.",
          "A partir de **2009–2010**, **EOG**, **ConocoPhillips**, **Petrohawk** e **Marathon** perfuraram três faixas paralelas de óleo leve, condensado rico em LGNs e gás seco, levando Eagle Ford acima de **1,5 milhão de barris/dia** entre 2014 e 2015.",
          "Situada a poucas dezenas de quilômetros dos portos de **Corpus Christi** e **Houston**, a bacia consolidou o modelo de poços rápidos e retornou bilhões em receita ao sul texano."
        ],
        o: "Eagle Ford forma uma faixa curva no sul do Texas ao lado do complexo portuário e de refino de Corpus Christi.",
        hl: { b: ["Eagle Ford"], f: ["Eagle Ford"], h: ["Complexo de Refino Corpus Christi (TX)", "Houston Ship Channel (TX)"] },
        hc: "conocophillips",
        ch: { m: "b", f: "o", r: [2008, 2022], k: "Eagle Ford" }
      },
      {
        y: 2012,
        v: [-102.5, 31.9, 5.4],
        t: "Permian ressuscita em Midland e Delaware",
        x: [
          "Considerada madura após produzir desde os anos 1920, a **Bacia Permian** (oeste do Texas e sudeste do Novo México) possuía algo raro: múltiplas camadas empilhadas (Wolfcamp, Bone Spring, Spraberry) com milhares de metros de espessura de rocha geradora.",
          "A partir de **2012–2014**, o uso de poços horizontais empilhados em **Midland** e **Delaware** transformou a bacia num gigantesco complexo industrial contínuo: de menos de 1 Mbpd em 2010, o Permian saltaria para mais de **6 Mbpd** na década seguinte.",
          "Ao lado de majors como **ExxonMobil** e **Chevron**, independentes focadas como **Pioneer**, **Diamondback**, **Concho**, **Devon** e **Oxy** transformaram Midland e Odessa na capital mundial do *tight oil*."
        ],
        o: "a Bacia Permian divide-se em duas grandes sub-bacias produtoras: Delaware (oeste/Novo México) e Midland (leste).",
        hl: { b: ["Permian (Midland / Delaware)"], f: ["Permian — Bacia Delaware", "Permian — Bacia Midland", "Spraberry Trend"] },
        hc: "diamondback",
        ch: { m: "b", f: "o", r: [2008, 2025], k: "Permian (Midland / Delaware)", big: 1 }
      },
      {
        y: 2013,
        v: [-96.5, 39.0, 3.6],
        t: "Gargalos em Cushing e veto a Keystone XL",
        x: [
          "Com o aumento simultâneo do óleo das areias betuminosas do **Canadá** (via **Keystone** e **Enbridge**) e do *tight oil* do Bakken rumo a Oklahoma, os oleodutos ao Golfo ficaram saturados.",
          "Entre **2011 e 2013**, o congestionamento de tanques em **Cushing** derrubou o preço do **WTI** em até US$ 20 abaixo do Brent até a reversão dos dutos **Seaway** (para Freeport) e **Keystone Sul**. Em paralelo, a extensão **Keystone XL** virou bandeira ambiental nacional, sendo vetada por Barack Obama em **2015** (e cancelada em definitivo em 2021).",
          "A lição logística forçou investimentos maciços em novos corredores ligando o Permian diretamente à Costa do Golfo."
        ],
        o: "os oleodutos canadenses descem até Cushing, onde precisam de linhas como Seaway para chegar às refinarias do Golfo.",
        hl: { h: ["Cushing (Oklahoma — Hub WTI)"], p: ["Keystone (Canadá–Cushing/Golfo)", "Keystone XL (cancelado)", "Seaway (Cushing–Freeport)", "Enbridge Mainline / Line 3"], c: ["Canadá"] },
        ch: { m: "", f: "o", r: [2008, 2018], a: [[2012, "Reversão Seaway"], [2015, "Veto Keystone XL"]] }
      },
      {
        y: 2014,
        v: [-20.0, 31.0, 1.4],
        t: "OPEP tenta conter o shale na guerra de preços",
        x: [
          "Entre 2011 e 2014, o crescimento do *tight oil* americano absorveu quase todo o aumento da demanda mundial, ameaçando a participação de mercado da OPEP.",
          "Na reunião de **novembro de 2014**, liderada pela **Arábia Saudita**, a OPEP recusou-se a cortar produção e deixou o mercado testar os produtores americanos de maior custo. O WTI desabou de mais de US$ 100 para menos de **US$ 30/barril em início de 2016**, gerando dezenas de falências no setor.",
          "Em vez de desaparecer, a indústria de *shale* cortou custos operacionais pela metade com laterais mais longos e perfuração em bloco — e voltou a crescer já no fim de 2016."
        ],
        o: "no gráfico de preços, a queda abrupta de 2014–2016 testa a sobrevivência do tight oil frente ao cartel saudita.",
        hl: { c: ["Arábia Saudita", "Rússia"], b: ["Permian (Midland / Delaware)", "Williston (Bakken)", "Eagle Ford"] },
        ch: { m: "", f: "o", r: [2010, 2020], b: [2014, 2016], a: [[2014, "Guerra de preços OPEP"]], big: 1 }
      },
      {
        y: 2015,
        v: [-77.04, 38.90, 4.4],
        t: "Congresso derruba o veto de 40 anos",
        x: [
          "As refinarias da Costa do Golfo haviam investido bilhões nos anos 1990–2000 para processar óleo pesado de Canadá, México e Venezuela — e não conseguiam absorver o excesso de óleo ultraleve do Eagle Ford, Bakken e Permian sem descontos pesados.",
          "Em **18 de dezembro de 2015**, um acordo bipartidário no Congresso americano (associado a incentivos para energia solar e eólica) **revogou o veto de 40 anos às exportações de petróleo bruto**, instituído pela lei EPCA de 1975.",
          "A liberação abriu caminho para que navios carregados em Corpus Christi e Houston colocassem o petróleo americano diretamente nos mercados da Europa e da Ásia."
        ],
        o: "com o fim do veto em Washington, o Golfo do Texas torna-se plataforma de exportação marítima de WTI.",
        hl: { h: ["Complexo de Refino Corpus Christi (TX)", "Houston Ship Channel (TX)"], s: ["Golfo dos EUA → Europa (petróleo WTI)", "Golfo dos EUA → Ásia (petróleo)"] },
        ch: { m: "t", f: "o", r: [2012, 2022], a: [[2015, "Fim do veto"]] }
      }
    ]
  },

  {
    id: "c7",
    t: "Sabine Pass e a virada exportadora de GNL",
    sub: "2016–2021 · Terminais revertidos, Panamá ampliado e pandemia",
    ideia: "A partir de 2016, a reversão de terminais na Costa do Golfo, a ampliação do Canal do Panamá e os dutos do Permian transformaram os Estados Unidos em exportadores líquidos de energia, mesmo após o choque pandêmico de 2020.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lLng", "lSea", "lFlow"] },
    s: [
      {
        y: 2016,
        v: [-93.87, 29.74, 5.8],
        t: "Sabine Pass embarca o primeiro GNL do Lower 48",
        x: [
          "O empresário Charif Souki e a **Cheniere Energy** haviam construído **Sabine Pass** na fronteira Texas–Louisiana para importar GNL, mas o colapso do Henry Hub após 2008 tornou o terminal ocioso.",
          "Convertido com bilhões em financiamento para liquefazer gás a −162 °C, o terminal embarcou em **24 de fevereiro de 2016** a **primeira carga comercial de GNL dos EUA continentais** (com destino ao Brasil).",
          "Inaugurava-se um modelo contratual inédito no mundo: vendas flexíveis sem destino obrigatório e indexadas ao **Henry Hub** (em vez do preço do petróleo), seguidas rapidamente por **Cove Point**, **Cameron**, **Freeport** e **Elba Island**."
        ],
        o: "Sabine Pass fica no canal entre Texas e Louisiana, alimentado diretamente pelo Henry Hub Feeder e pelas malhas do Golfo.",
        hl: { l: ["Sabine Pass LNG (LA)", "Cameron LNG (LA)", "Freeport LNG (TX)"], p: ["Henry Hub–Sabine Pass Feeder"], h: ["Henry Hub (Erath, Louisiana)"], c: ["Brasil"] },
        hc: "cheniere",
        ch: { m: "t", f: "g", r: [2014, 2022], a: [[2016, "Sabine Pass"]] }
      },
      {
        y: 2016,
        v: [-90.0, 20.0, 2.7],
        t: "Canal do Panamá ampliado abre a Ásia",
        x: [
          "Até 2016, quase nenhum navio metaneiro padrão cabia nas eclusas centenárias do Canal do Panamá, obrigando cargas do Golfo rumo ao Japão ou à Coreia do Sul a contornar a África ou a América do Sul.",
          "Em **junho de 2016** — apenas quatro meses após a estreia de Sabine Pass — entrou em operação o **Canal do Panamá ampliado (Neopanamax)**, capaz de receber mais de 90% da frota mundial de navios de GNL e cortar a viagem do Golfo dos EUA ao Nordeste Asiático de ≈ 34 para ≈ **20 dias**.",
          "Com o frete reduzido, compradores de **Japão**, **Coreia do Sul** e **China** assinaram contratos de 20 anos com projetos americanos."
        ],
        o: "a rota marítima do Golfo dos EUA cruza o Caribe e o Canal do Panamá rumo ao Pacífico asiático.",
        hl: { s: ["Golfo dos EUA → Ásia via Panamá (GNL)", "Golfo dos EUA → América Latina (GNL)"], c: ["Japão", "Coreia do Sul", "China"], m: [[-79.9, 9.1, "Canal do Panamá ampliado (2016)"]] },
        ch: { m: "t", f: "g", r: [2014, 2022] }
      },
      {
        y: 2018,
        v: [-98.5, 29.5, 4.8],
        t: "Corpus Christi e o corredor de saída do Permian",
        x: [
          "Com o Permian em aceleração vertical e o fim do veto às exportações de óleo bruto, a logística interna texana ficou congestionada entre o oeste árido do estado e o litoral.",
          "Entre **2018 e 2020**, uma onda de infraestrutura privada conectou o Permian ao Golfo: o terminal **Corpus Christi LNG** da Cheniere iniciou exportações no fim de 2018 (primeiro projeto construído do zero para exportar), enquanto os oleodutos **EPIC**, **Gray Oak**, **Permian Express** e **BridgeTex** transformaram **Corpus Christi** no maior porto exportador de petróleo dos EUA.",
          "Ao mesmo tempo, gasodutos como **NET Mexico** e **Valley Crossing** levaram gás do sul do Texas diretamente à rede elétrica e industrial do **México**."
        ],
        o: "Corpus Christi concentra tanto os terminais exportadores de petróleo do Permian quanto a planta de GNL e o corredor para o México.",
        hl: { h: ["Complexo de Refino Corpus Christi (TX)", "Houston Ship Channel (TX)"], l: ["Corpus Christi LNG (TX)"], p: ["EPIC / Gray Oak (Permian–Corpus Christi)", "Permian Express / BridgeTex", "NET Mexico / Valley Crossing"], c: ["México"] },
        ch: { m: "t", f: "o", r: [2015, 2023], a: [[2018, "Corpus Christi LNG"]] }
      },
      {
        y: 2019,
        v: [-103.05, 31.26, 5.4],
        t: "Preços negativos em Waha e disciplina de capital",
        x: [
          "Cada barril de *tight oil* extraído no Permian traz junto grande volume de **gás natural associado**. Em 2018–2019, a produção de óleo disparou muito antes dos novos gasodutos rumo à costa.",
          "Sem saída física e sob restrições à queima (*flaring*), o preço do gás no hub local de **Waha** caiu abaixo de zero em **2019** (chegando a −US$ 4 a −US$ 9/MMBtu): produtores pagavam para que transportadoras levassem o gás. O alívio só veio com a entrada do **Permian Highway Pipeline (PHP)** e, depois, do **Matterhorn Express**.",
          "Em paralelo, cansados de anos de dívida elevada, investidores de Wall Street impuseram **disciplina de capital**: em vez de crescer a qualquer custo, as produtoras passaram a priorizar geração de caixa livre e dividendos."
        ],
        o: "Waha Hub fica no coração da Bacia Permian, ponto de partida do Permian Highway Pipeline e do Matterhorn Express para o Golfo.",
        hl: { h: ["Waha Hub (Permian, TX)"], p: ["Permian Highway Pipeline (PHP)", "Matterhorn Express (Permian–Golfo)", "El Paso Natural Gas (Permian–CA)"], b: ["Permian (Midland / Delaware)"] },
        ch: { m: "b", f: "g", r: [2015, 2024], k: "Permian (Midland / Delaware)" }
      },
      {
        y: 2019,
        v: [-94.0, 32.0, 3.3],
        t: "EUA tornam-se exportadores líquidos totais",
        x: [
          "Desde 1953, os Estados Unidos consumiam mais energia do que produziam, fechando a diferença com importações líquidas de petróleo e derivados.",
          "Em **2019** (em base anual), pela primeira vez em **67 anos**, os EUA tornaram-se **exportadores líquidos totais de energia**, somando óleo bruto, derivados refinados (gasolina, diesel, propano), GNL, gás por duto e carvão.",
          "O país manteve importações pesadas do Canadá para abastecer refinarias do Meio-Oeste e do Golfo, mas compensou-as com embarques ainda maiores de óleo leve WTI, derivados e gás natural para todo o mundo."
        ],
        o: "no gráfico de comércio exterior, observe as barras de exportação de petróleo e gás superando o saldo importador no fim da década de 2010.",
        hl: { c: ["Canadá", "México", "Países Baixos", "Coreia do Sul", "Japão", "Brasil"], h: ["LOOP — Louisiana Offshore Oil Port", "Houston Ship Channel (TX)"] },
        ch: { m: "t", f: "o", r: [2010, 2024], a: [[2019, "Exportador líquido"]], big: 1 }
      },
      {
        y: 2020,
        v: [-96.77, 35.98, 4.8],
        t: "WTI negativo na pandemia e recuperação rápida",
        x: [
          "Os lockdowns globais da pandemia de COVID-19 na primavera de 2020 derrubaram a demanda mundial de combustíveis em cerca de 20–30 milhões de barris/dia em questão de semanas.",
          "Em **20 de abril de 2020**, sem espaço livre nos tanques de **Cushing** na véspera do vencimento do contrato futuro de maio, operadores pagaram para se livrar da entrega física e o **WTI fechou a históricos −US$ 37,63/barril**. A produção americana chegou a cair quase 3 Mbpd no segundo trimestre.",
          "Apoiada em poços já perfurados e não completados (**DUCs**), cortes de custo e rápida retomada do consumo, a indústria voltou a crescer em 2021 com balanços muito mais enxutos."
        ],
        o: "Cushing concentrou o gargalo físico mundial de estocagem no colapso de abril de 2020.",
        hl: { h: ["Cushing (Oklahoma — Hub WTI)"], b: ["Permian (Midland / Delaware)", "Williston (Bakken)"] },
        ch: { m: "", f: "o", r: [2016, 2023], b: [2020, 2020], a: [[2020, "WTI −US$ 37,63"]], big: 1 }
      }
    ]
  },

  {
    id: "c8",
    t: "Maior produtor e exportador global",
    sub: "2022–hoje · Crise europeia, consolidação no Permian e liderança de GNL",
    ideia: "A guerra na Ucrânia transformou o GNL e o petróleo americanos na âncora energética da Europa; na sequência, megafusões consolidaram o Permian e levaram os EUA à liderança mundial simultânea em óleo, gás e GNL.",
    L: { p: "a", on: ["lCtry", "lNames", "lFld", "lPip", "lHub", "lLng", "lBas", "lSea", "lFlow"] },
    s: [
      {
        y: 2022,
        v: [-40.0, 38.0, 1.8],
        t: "Guerra na Ucrânia faz do GNL dos EUA âncora da Europa",
        x: [
          "Quando a Rússia invadiu a Ucrânia em **fevereiro de 2022** e cortou gradualmente os fluxos de gasodutos como o Nord Stream, a União Europeia enfrentou a maior crise energética desde os anos 1970.",
          "Os terminais americanos redirecionaram rapidamente embarques para portos como Roterdã, Reino Unido, França, Espanha e novos terminais flutuantes na **Alemanha** — mais do que dobrando as entregas para a Europa, que absorveu acima de **60% do GNL dos EUA em 2022–2023**, enquanto Washington bania o óleo russo e o **WTI Midland** passava a integrar o índice **Brent (2023)**.",
          "O gás de folhelho do Lower 48 converteu-se em instrumento geopolítico central para sustentar a economia europeia sem o suprimento russo."
        ],
        o: "siga as rotas marítimas atlânticas ligando o cinturão de GNL e WTI do Golfo dos EUA diretamente aos portos europeus.",
        hl: {
          c: ["Alemanha", "Países Baixos", "Reino Unido", "Rússia"],
          l: ["Sabine Pass LNG (LA)", "Corpus Christi LNG (TX)", "Cameron LNG (LA)", "Freeport LNG (TX)", "Calcasieu Pass LNG (LA)"],
          s: ["Golfo dos EUA → Europa (GNL)", "Golfo dos EUA → Europa (petróleo WTI)"]
        },
        ch: { m: "t", f: "g", r: [2018, 2025], a: [[2022, "Crise na Europa"]], big: 1 }
      },
      {
        y: 2022,
        v: [-93.45, 29.88, 5.2],
        t: "Liberação histórica da SPR contém a disparada",
        x: [
          "Com o petróleo acima de US$ 110–120/barril na primavera de 2022 e a gasolina superando US$ 5/galão nas bombas americanas, o governo **Joe Biden** buscou um choque rápido de oferta.",
          "Entre março e o fim de **2022**, os EUA executaram a maior venda da história da **Reserva Estratégica (SPR)** — cerca de **180 milhões de barris** (ao ritmo de até 1 Mbpd) — reduzindo os estoques de emergência a ≈ 347 milhões de barris, o menor nível desde 1984.",
          "A intervenção ajudou a aliviar os preços dos combustíveis no verão americano e abriu debate estratégico sobre o ritmo de recompra do estoque nos anos seguintes."
        ],
        o: "as quatro cavernas de sal da SPR no Texas e na Louisiana estão ligadas diretamente aos polos de refino do Houston Ship Channel e Port Arthur.",
        hl: { h: ["Reserva Estratégica — SPR (TX/LA)", "Houston Ship Channel (TX)", "Motiva Port Arthur (TX)"] },
        ch: { m: "", f: "o", r: [2018, 2025], a: [[2022, "SPR −180 Mbbl"]] }
      },
      {
        y: 2023,
        v: [-102.5, 31.9, 5.3],
        t: "Megafusões consolidam o Permian e Haynesville",
        x: [
          "Com os melhores pontos de perfuração já mapeados e a exigência de escala para manter eficiência e metas de carbono, a indústria americana entrou em onda histórica de consolidação entre **2023 e 2024**.",
          "A **ExxonMobil** comprou a **Pioneer Natural Resources** (≈ US$ 60 bi), a **Chevron** avançou sobre a **Hess**, a **Occidental** adquiriu a **CrownRock**, a **ConocoPhillips** absorveu a **Marathon Oil** e a **Diamondback** uniu-se à **Endeavor Energy** no Permian; no gás, **Chesapeake** e **Southwestern** formaram a **Expand Energy**, e a **EQT** reincorporou a Equitrans.",
          "O controle do *shale*, antes pulverizado entre dezenas de pequenas independentes, concentrou-se nas mãos de gigantes integradas com baixo custo de capital."
        ],
        o: "a onda de consolidação concentra-se no Permian (Midland e Delaware) e nos grandes polos de gás de Haynesville e Marcellus.",
        hl: { b: ["Permian (Midland / Delaware)", "Haynesville", "Apalaches (Marcellus / Utica)"], f: ["Permian — Bacia Midland", "Permian — Bacia Delaware", "Haynesville–Bossier"] },
        hc: "exxon",
        ch: { m: "e", f: "o", r: [2018, 2025], k: ["exxon", "chevron", "conocophillips", "diamondback"] }
      },
      {
        y: 2024,
        v: [-96.5, 31.0, 3.8],
        t: "EUA atingem recorde absoluto de 13+ Mbpd de óleo",
        x: [
          "Mesmo com menos sondas ativas do que em 2014 ou 2018, laterais de até 3–5 quilômetros, fraturamento simultâneo e ganhos de produtividade multiplicaram o rendimento por poço.",
          "Em **2023–2024**, a extração americana de petróleo bruto superou **13,2 Mbpd** (ultrapassando **20 Mbpd** com LGNs e biocombustíveis), puxada pelo **Permian** (quase metade do óleo nacional) e por novos projetos profundos no **Golfo do México** como **Mad Dog 2 / Argos**, **Whale** e **Anchor**.",
          "Os Estados Unidos bateram o recorde absoluto de produção petrolífera já alcançado por qualquer país, abrindo ampla vantagem sobre a Arábia Saudita e a Rússia."
        ],
        o: "no gráfico Mundo e no gráfico de bacias, os EUA lideram isoladamente com a Bacia Permian muito à frente de qualquer outra província.",
        hl: { b: ["Permian (Midland / Delaware)", "Golfo do México (Offshore)"], f: ["Permian — Bacia Midland", "Permian — Bacia Delaware", "Mad Dog / Argos", "Whale / Anchor"] },
        hc: "chevron",
        ch: { m: "w", f: "o", r: [2010, 2025], big: 1 }
      },
      {
        y: 2024,
        v: [-92.0, 29.3, 5.4],
        t: "Liderança mundial em GNL e novos projetos no Golfo",
        x: [
          "Com demanda firme na Europa e na Ásia, a capacidade de liquefação da Costa do Golfo continuou em rápida expansão após Sabine Pass, Cameron, Freeport e Corpus Christi.",
          "Em **2023**, os Estados Unidos ultrapassaram Catar e Austrália para tornar-se o **1º exportador mundial de GNL**, posição ampliada em **2024–2025** com o avanço de **Calcasieu Pass** e a entrada de **Plaquemines LNG** (da **Venture Global**) ao sul de Nova Orleans, além das obras de **Golden Pass LNG** (ExxonMobil/QatarEnergy) e expansões em Corpus Christi.",
          "Enquanto o governo Biden anunciou em 2024 uma pausa temporária em novas licenças de exportação para revisão climática, a volta de **Donald Trump** em **2025** reabriu imediatamente as autorizações para novos terminais."
        ],
        o: "o cinturão de nove terminais exportadores de GNL estende-se de Corpus Christi (TX) e Louisiana até Cove Point (MD) e Elba Island (GA).",
        hl: { l: ["Plaquemines LNG (LA)", "Calcasieu Pass LNG (LA)", "Golden Pass LNG (TX)", "Sabine Pass LNG (LA)", "Corpus Christi LNG (TX)"], s: ["Golfo dos EUA → Europa (GNL)", "Golfo dos EUA → Ásia via Panamá (GNL)"] },
        hc: "venture",
        ch: { m: "t", f: "g", r: [2016, 2025], big: 1 }
      },
      {
        y: 2025,
        v: [-98.0, 42.0, 2.7],
        t: "Mountain Valley, Willow e os limites da transição",
        x: [
          "A dupla condição dos EUA — maior potência de combustíveis fósseis da história e grande investidor em transição limpa pelo *Inflation Reduction Act (IRA)* de 2022 — gera disputas intensas por infraestrutura e licenças.",
          "Em **junho de 2024**, após anos de ações judiciais, entrou finalmente em operação o **Mountain Valley Pipeline (MVP)**, destravando o gás dos Apalaches para a Virgínia; no Ártico, o projeto **Willow** da **ConocoPhillips** (na Reserva NPR-A, oeste de Prudhoe Bay) iniciou obras após aprovação federal em 2023. Em 2025, o novo governo priorizou a ampliação de licenças de óleo, gás e GNL.",
          "Entre recordes produtivos no Permian, eletrificação industrial por centros de dados de IA e metas climáticas globais, o sistema energético americano segue moldando preços e alianças em todos os continentes."
        ],
        o: "observe os dois extremos geográficos dos debates recentes de infraestrutura: o gasoduto Mountain Valley nos Apalaches e o projeto Willow no Ártico do Alasca.",
        hl: { p: ["Mountain Valley Pipeline (MVP)"], f: ["Alpine / Willow (NPR-A)", "Marcellus (Pensilvânia / WV)"], b: ["Apalaches (Marcellus / Utica)", "North Slope (Alasca)"] },
        hc: "conocophillips",
        ch: { m: "", f: "o", r: [2015, 2025], a: [[2024, "Recorde 13,2+ Mbpd"]] }
      }
    ]
  }
];

/* os capítulos entram na lista de trilhas, para usar o mesmo motor (trStart / trGo) */
if (typeof TRAILS !== "undefined" && Array.isArray(TRAILS)) {
  CAPITULOS.forEach(function (c) {
    c.cap = 1;
    TRAILS.push(c);
  });
}
