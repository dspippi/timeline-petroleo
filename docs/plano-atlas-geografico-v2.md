# Plano — Atlas Geográfico como referência de estudo

Objetivo: transformar o mapa de `/geografico` numa referência para estudar *Prisioneiros da Geografia* e *O Poder da Geografia*, com as informações que provam cada tese do livro (relevo, clima, água, população, fronteiras, mar) e o relevo em 3D. Os textos dos 20 capítulos não são reescritos; eles passam a acionar essas informações.

Organizado pelo que se vê e se faz no mapa. **[conferir]** = verificar antes de implementar (endereço, licença, versão).

---

## Etapa 1 — Ficha do lugar e clima ao longo do ano ✅ (18/12/2026)

**Ficha do lugar.** Clique em qualquer ponto e aparece:
- coordenadas, altitude (ou profundidade do mar) e país ou território (o histórico, se a linha do tempo estiver no passado);
- horas de luz no dia mais longo e no mais curto do ano (sol da meia-noite e noite polar);
- tipo de clima de Köppen-Geiger, com o nome e o que define o grupo;
- média do ano, chuva do ano, mês mais quente, mais frio e mais chuvoso, amplitude térmica, meses secos e meses abaixo de 0 °C;
- **climograma**: barras de chuva e linha de temperatura mês a mês, na escala de Walter-Lieth (10 °C = 20 mm), com os meses secos em laranja e o mês escolhido destacado.

No computador a ficha flutua sobre o mapa; no celular entra no topo da gaveta.

**Clima mês a mês** (botão 🌡 Clima ou aba Camadas):
- temperatura média de cada mês ou do ano;
- chuva de cada mês ou total do ano;
- tipos de clima (Köppen);
- ▶ anima os 12 meses, com legenda própria e opacidade ajustável;
- o mar é recortado pelo relevo, então o clima termina na linha de costa;
- ao passar o mouse, a barra inferior mostra coordenadas, altitude aproximada e o valor do clima.

**Dados.** University of Delaware v5.01 (NOAA PSL), médias de 1981–2010, grade de 0,5° (≈ 55 km), só continentes. Arquivo de 1,2 MB, baixado só quando o clima é ligado ou quando se clica no mapa. Valores arredondados a 0,1 °C e 1 mm. Altitude: mosaicos Terrarium (SRTM, GMTED, ETOPO1), os mesmos do relevo do mapa.

**Limites conhecidos.**
- A grade de 0,5° suaviza montanhas: Lhasa aparece com −4,7 °C em janeiro, contra cerca de −1 °C na cidade, porque a célula inclui terreno mais alto. A ficha informa a resolução.
- Não há clima sobre o mar.
- Pontos no litoral usam a célula de terra mais próxima, e a ficha avisa a distância.

---

## Etapa 2 — Altitude e relevo que ensinam

- **Perfil do terreno:** traçar uma linha e ver o corte do relevo (altitude × distância), com rios, fronteiras e cidades marcados. Perfis prontos para os capítulos:
  - Varsóvia → Moscou (planície sem barreira);
  - Delhi → Lhasa (o muro do Himalaia);
  - Lima → Manaus;
  - Golfo Pérsico → Teerã (Zagros);
  - Atlântico → Sahel → Nilo;
  - Meseta espanhola.
- **Filtro de altitude:** "só o que está acima de X m" (Tibete, Planalto Etíope, Meseta) e "nível do mar + X m" (Bangladesh, Países Baixos, Delta do Nilo).
- **Oceano vazio:** o mar fica transparente e o fundo do mar aparece em 3D (plataforma siberiana, GIUK, fossas).
- **Curvas de nível** e **declividade** (terreno difícil para exércitos e estradas).
- **3D melhor:**
  - exagero ajustável (1× a 8×), céu e névoa;
  - relevo mais detalhado [conferir Mapterhorn];
  - voo de câmera ao longo de corredores (Planície Norte-Europeia, Bósforo, Khyber, Siliguri).

## Etapa 3 — O ano em movimento (além de temperatura e chuva)

- **Gelo do mar mês a mês**: portos russos congelados no inverno e a rota do Ártico abrindo em agosto e setembro (NSIDC [conferir]).
- Neve e rios congelados.
- Ventos de monção (setas de janeiro × julho).

## Etapa 4 — Comparar lugares

- Fixar de 2 a 4 pontos e ver os climogramas lado a lado, na mesma escala:
  - Moscou × Vladivostok × Murmansk;
  - Cairo × Adis Abeba;
  - Madri × Lisboa.
- Comparar dois anos da linha do tempo ou duas camadas numa cortina deslizante.

## Etapa 5 — Natureza

- Biomas (RESOLVE Ecoregions, CC BY 4.0).
- Bacias hidrográficas (HydroBASINS [conferir licença]).
- Rios navegáveis e cachoeiras (curadoria: os rios da África não servem de estrada).
- Placas tectônicas, terremotos (USGS) e vulcões.
- Geleiras.
- Terras cultiváveis (ESA WorldCover).

## Etapa 6 — Pessoas e política

- **População:**
  - densidade em 3D (Kontur, CC BY 4.0);
  - luzes noturnas (NASA Black Marble);
  - cidades;
  - grupos étnicos e línguas [conferir licenças].
- **Fronteiras:**
  - linhas traçadas com régua (Tordesilhas, Berlim, Durand, McMahon, Sykes-Picot, Radcliffe, paralelo 38);
  - territórios disputados;
  - muros.
- **Alianças ao longo do tempo** (OTAN, Pacto de Varsóvia, UE, OCX…), usando a linha do tempo que já existe.
- **Mar:** zonas econômicas exclusivas (Marine Regions, CC BY 4.0), reivindicações no Mar do Sul da China e no Egeu, rotas de navios, portos e correntes.

## Etapa 7 — Capítulos que acionam o mapa

- Cada parada passa a ligar as camadas, o perfil, o voo ou a comparação que prova a tese. Exemplos:
  - *Sahel*: chuva mês a mês e biomas;
  - *Rússia*: perfil Varsóvia→Moscou e gelo dos portos em janeiro.
- Revisão parada por parada, em tabela para aprovar (formato de `proposta-estudar-atlas-brasil.md`).
- Exportar imagem do mapa com legenda e fonte, modo apresentação em tela cheia e glossário.

## Etapa 8 — Novo layout (quando houver muitas camadas)

- Painel de camadas à esquerda, com grupos, busca, opacidade, legenda e "por que importa".
- Leitura dos capítulos à direita e ferramentas sobre o mapa.
- **Lentes Marshall:** atalhos que ligam um conjunto de camadas (barreiras, rios navegáveis, acesso ao mar quente, gargalos…).
- Antes, reorganizar por trás as camadas num catálogo único, para cada camada nova custar pouco.

---

## Decisões pendentes

1. **Onde guardar dados pesados** (população, rotas de navios). Recomendação: no repositório, até cerca de 15 MB no total; acima disso, um bucket externo.
2. **O site seguirá sem fins comerciais?** Algumas fontes (cabos submarinos, alguns mosaicos de satélite) só podem ser usadas nessa condição.
3. **Ordem das etapas 2 a 8:** a sugerida é a acima, mas cada uma pode ser feita separadamente.


## Situação em 18/12/2026

Feito: ficha do lugar com climograma; clima mês a mês (temperatura, chuva, Köppen); modo Relevo natural com cores por Altitude, Vegetação e Temperatura; fronteiras e nomes reforçados; realce de rios e estruturas ao passar o mouse; perfil de altitude entre pontos; filtro de altitude (terra acima de uma cota, mar sobe); comparação de até 4 lugares; paradas dos capítulos que ligam clima, perfil e filtro.

Fica para depois (dependem de dados externos e conferência de licença): gelo marinho e neve por mês, ventos de monção, biomas, bacias, tectônica e vulcões, população e luzes noturnas, grupos étnicos, ZEE, rotas marítimas e correntes, modo apresentação e exportação de imagem.

Segunda leva (18/12/2026): camadas de placas tectônicas, terremotos, vulcões, geleiras, portos e cidades com 1 milhão ou mais; exportar imagem; modo apresentação.

Ainda sem fazer: gelo marinho e neve por mês, ventos de monção, biomas, bacias, rios navegáveis, população em grade e luzes noturnas, grupos étnicos, ZEE, rotas marítimas e correntes, glossário, redesenho do layout.

Terceira leva (18/12/2026): biomas, gelo marinho por mês, ZEE e disputas marítimas, correntes, rotas e monções (esquemas), concentração urbana, luzes noturnas, glossário e opção de ocultar o relevo do fundo do mar (padrão: oculto).

Não feitos por falta de dado confiável e livre: bacias hidrográficas, rios navegáveis, grupos étnicos e neve por mês.
