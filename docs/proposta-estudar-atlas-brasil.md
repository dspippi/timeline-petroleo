# Proposta de revisão — modo Estudar do Atlas do Brasil

Arquivo de referência: `public/atlas-brasil/capitulos.js`.

> **Aplicada em 13/12/2026**, depois de conferir na web os itens marcados [conferir]. O texto final está em `capitulos.js` e difere desta proposta onde a checagem pediu ajuste (Link contratado no fim de 1954; dependência de 85% em 1979 e 45% em 1985; soldados ocuparam campos de gás na Bolívia, e não as refinarias; mecânica da capitalização com títulos do Tesouro; UPGN de Boaventura com 21 milhões de m³/d só em maio de 2025; refinarias do acordo com o Cade). Os glossários de `data.js` e `scripts/brasil-build/out_editorial.json` receberam os 7 termos novos.

## Critérios usados

1. **Cada parada responde a três perguntas**, nesta ordem, sem rótulos fixos: *qual era o problema ou a situação* (contexto), *o que aconteceu* (fato, com data e número), *o que isso mudou depois* (consequência). Os rótulos em negrito do tipo "**O problema**:" ficam reservados para paradas mais técnicas (como já está na Nova Lei do Gás).
2. **Fio entre as paradas.** Quando uma consequência só aparece mais adiante, o texto avisa ("isso volta em 2006"). Assim o leitor percebe causas que atravessam décadas: refinarias feitas para óleo leve importado × óleo pesado de Campos; dependência da Bolívia → GNL; preço controlado → PPI → greve dos caminhoneiros.
3. **O campo "Observe" aponta algo a olhar** no mapa ou no gráfico e diz o que aquilo prova, sem repetir o texto.
4. **Títulos das paradas não mudam** (são a chave das fotos em `fotos.js`).
5. **Sem fecho de efeito**: o último parágrafo termina na consequência concreta.
6. Paradas com 3 parágrafos curtos (≈ 40–70 palavras cada). Quatro paradas passam disso porque o assunto pede (partilha, Cessão Onerosa, gasodutos, Lei do Gás).

Marcações:
- **[conferir]** = dado novo que convém checar antes de publicar.
- **[correção]** = ponto em que o texto atual parece impreciso.
- **[glossário]** = termo novo sugerido para o `GLOSS` de `data.js`.

---

## Capítulo 1 — Das concessões à Petrobras

**ideia (proposta):** Durante quase um século o Brasil procurou petróleo sem técnica, sem capital e sem regras claras sobre quem era dono do subsolo. A Lei nº 2.004 (1953) resolve as três faltas de uma vez, entregando ao Estado a busca, a propriedade e a empresa.

### 1858 · Primeiras concessões na Bahia
- Em meados do século XIX, o que se queria do petróleo era **querosene para iluminação**, que substituía o óleo de baleia e as velas. A indústria moderna nem existia: o primeiro poço comercial dos EUA, na Pensilvânia, é de 1859.
- **1858**: pelo Decreto nº 2.266, o Império concede a José de Barros Pimentel o direito de extrair **betume** e carvão às margens do rio Maraú, na Baía de Camamu (BA), para fabricar querosene. Em **1864**, o inglês Thomas Denny Sargent recebe concessão parecida em Camamu e Ilhéus.
- Essas concessões exploravam apenas o que aflorava na superfície, com picareta e retorta. Sem sondas e sem capital, nenhuma virou indústria, e o Brasil continuou importando todo o querosene que consumia.

**Observe:** as primeiras buscas ficam no litoral sul da Bahia, a poucos quilômetros de bacias que só produziriam comercialmente um século depois. O petróleo estava perto; faltava como chegar a ele.

### 1897 · Primeira perfuração profunda em SP
- No fim do século XIX, São Paulo tinha o capital do café e algumas manchas de óleo em rochas da Bacia do Paraná, o que bastou para atrair investidores particulares.
- **1892–1897**: o fazendeiro **Eugênio Ferreira de Camargo** importa uma sonda a vapor dos EUA e perfura até ≈ 488 m em **Bofete** (SP), a primeira sondagem profunda do país. Encontra água sulfurosa e vestígios de óleo, sem volume comercial.
- O fracasso mostrou que perfurar ao acaso não bastava: era preciso conhecer a geologia. Em **1907** o governo cria o **Serviço Geológico e Mineralógico do Brasil (SGMB)** para mapear as bacias sedimentares, e a busca passa aos poucos das mãos de particulares para as do Estado.

**Observe:** a Bacia do Paraná está coberta por camadas espessas de basalto, restos de derrames vulcânicos. Com a tecnologia da época, atravessá-las era caro e enxergar o que havia embaixo era quase impossível.

### 1934 · Subsolo separado do solo e Monteiro Lobato
- Até 1934 valia a regra da Constituição de 1891: **quem era dono da terra era dono do que estava embaixo dela**. Cada fazendeiro podia autorizar quem quisesse a perfurar, e o governo não tinha como planejar a exploração nem cobrar por ela.
- **1934**: a nova Constituição e o **Código de Minas** separam a propriedade do solo da do **subsolo** e exigem autorização federal para a lavra. Em **1941**, o Decreto-Lei nº 3.236 declara as jazidas de petróleo propriedade da União. É essa regra que permite, depois, criar um monopólio estatal e cobrar royalties.
- No mesmo período, o escritor **Monteiro Lobato** abre empresas de prospecção, perfura em São Paulo e em Riacho Doce (AL) e publica *O Escândalo do Petróleo* (1936), acusando o governo e as petroleiras estrangeiras de esconderem o petróleo brasileiro. As empresas dele não acharam óleo comercial, mas o livro fez do petróleo um tema popular e preparou a campanha nacionalista dos anos 1940.

**Observe:** com carros, caminhões e aviões militares se espalhando nos anos 1930, o combustível deixa de ser assunto de geólogos e passa a ser tratado como questão de defesa.

### 1938 · CNP assume a pesquisa e controla o refino
- O contexto de 1938 explica a decisão. A guerra na Europa se aproximava e o Brasil importava 100% dos combustíveis. Na vizinhança, a **Bolívia (1937)** e o **México (março de 1938)** tinham acabado de nacionalizar as petroleiras estrangeiras.
- **29 de abril de 1938**: no Estado Novo, Getúlio Vargas edita o Decreto-Lei nº 395, cria o **Conselho Nacional do Petróleo (CNP)** e **nacionaliza o refino**. Não houve estatização: as refinarias continuam privadas, mas o capital e a direção passam a ser restritos a brasileiros natos, o que barra Standard Oil e Shell.
- Sem petróleo próprio, o que o Estado podia controlar era o refino e o abastecimento. As três pequenas refinarias existentes (**Destilaria Rio-Grandense**, Uruguaiana, 1933; **Matarazzo**, São Caetano, 1936; **Ipiranga**, Rio Grande, 1937) passam a depender de autorização, cotas e preços fixados pelo CNP, presidido pelo general Horta Barbosa. O CNP também assume a perfuração, que vai dar resultado no ano seguinte.

**Observe:** em 1938 o refino brasileiro eram três unidades privadas no Sul e em São Paulo, todas processando óleo importado. O país ainda não produzia um barril.

### 1939 · Primeiro petróleo na Bahia
- Depois de décadas de buscas frustradas, a posição oficial era cética: muitos técnicos duvidavam que houvesse petróleo em quantidade no Brasil.
- **21 de janeiro de 1939**: o poço DNPM-163 encontra óleo leve em **Lobato**, subúrbio de Salvador. A vazão era pequena demais para ser comercial, mas provava que a Bacia do **Recôncavo** tinha petróleo. Em **1941** o CNP descobre **Candeias**, o primeiro campo comercial do país, e em **1947**, **Dom João**.
- Com óleo próprio, fazia sentido refiná-lo perto dos poços: a **Refinaria de Mataripe** (1950), na Baía de Todos os Santos, foi a primeira construída pelo Estado. A Bahia seria a única província produtora do Brasil até os anos 1960.

**Observe:** os primeiros campos produtores aparecem às margens da Baía de Todos os Santos, perto de um porto e de uma cidade grande, o que barateava o escoamento.

### 1953 · Nasce a Petrobras e o monopólio
- Com petróleo achado, a questão passa a ser **quem vai explorá-lo**. Em 1948, o governo Dutra propõe o **Estatuto do Petróleo**, que abriria a exploração a empresas privadas e estrangeiras. A reação é a campanha **"O Petróleo é Nosso"** (1947–1953), que reúne militares nacionalistas, estudantes, sindicatos e parte da imprensa.
- O projeto que Vargas envia em 1951 criava a Petrobras como empresa de economia mista, **sem monopólio**. Foi o Congresso, por emenda da oposição (UDN), que acrescentou o monopólio. Em **3 de outubro de 1953**, a **Lei nº 2.004** reserva à União, por meio da **Petrobras**, a pesquisa, a lavra, o refino e o transporte de petróleo por navio e por duto.
- A distribuição ficou de fora: os postos continuaram com Esso, Shell, Texaco e outras. O argumento central dos defensores do monopólio era que uma multinacional com petróleo barato no Oriente Médio não teria interesse em investir no Brasil, um país de geologia ainda desconhecida e importador de combustível.

**Observe:** a Petrobras começa pequena. Herda do CNP os campos do Recôncavo, a Refinaria de Mataripe e a Frota Nacional de Petroleiros, e produz menos de 3 mil barris por dia.

**Notas:** [conferir] a autoria da emenda do monopólio (atribuída a Bilac Pinto/UDN) e a frase "menos de 3 mil barris" contra a série do gráfico (2,5 kbpd em 1953 segundo o texto atual do c2).

---

## Capítulo 2 — Petróleo baiano, refino e ida ao mar

**ideia (proposta):** A Petrobras nasce com pouco petróleo e muito consumo para atender. Primeiro, constrói refinarias para gastar menos dólares; depois, ao constatar que em terra há pouco óleo, começa a procurá-lo no mar.

### 1955 · Formação técnica e Missão Link
- A Petrobras tinha o monopólio, mas quase nenhum geólogo de petróleo: o Brasil não formava esses profissionais.
- A solução foi importar quem sabia e ensinar quem ficaria. A empresa contrata o geólogo americano **Walter K. Link**, ex-chefe de exploração da Standard Oil of New Jersey, para dirigir a exploração, e cria em **1955** o **CENAP**, que, com universidades, forma as primeiras turmas de geólogos e engenheiros brasileiros.
- Enquanto isso, a produção cresce graças a **Água Grande** (descoberto em 1951): de 2,5 mil barris por dia em 1953 para mais de 80 mil em 1960. Ainda assim, o país importava a maior parte do que consumia, e o consumo crescia mais rápido do que a produção.

**Observe:** no gráfico de bacias, toda a produção brasileira dos anos 1950 vem de uma única região, o Recôncavo Baiano.

**Notas:** [correção/conferir] Link foi contratado em 1954; o CENAP é de 1955. O título pode ficar.

### 1960 · Limites em terra e criação da OPEP
- Depois de cinco anos perfurando a Amazônia, o Paraná e outras bacias do interior, a Petrobras tinha pouco a mostrar. Em **agosto de 1960**, o [**Relatório Link**](https://pt.wikipedia.org/wiki/Relat%C3%B3rio_Link) conclui que essas bacias têm baixo potencial e recomenda concentrar o esforço nas **bacias costeiras**, na **plataforma continental** e em contratos no exterior.
- A reação foi dura: para muitos nacionalistas, um americano estava dizendo que o Brasil não tinha petróleo, o que serviria às petroleiras estrangeiras. A história deu razão a Link no essencial: as grandes reservas brasileiras estavam de fato no mar, mas só seriam achadas com tecnologia que ainda não existia.
- **Setembro de 1960**: em Bagdá, Arábia Saudita, Irã, Iraque, Kuwait e Venezuela fundam a **OPEP**, depois que as grandes petroleiras cortaram por conta própria o preço de referência sobre o qual pagavam impostos. Nos anos 1960 o barril seguiu barato, o que facilitava a vida de um importador como o Brasil. Isso muda em 1973.

**Observe:** no gráfico, a produção brasileira fica abaixo de 100 mil barris por dia até meados dos anos 1960, enquanto o consumo cresce com a industrialização e passa a depender do óleo do Oriente Médio e da Venezuela.

**[glossário]** Plataforma continental — faixa do fundo do mar que continua o continente, em geral até 200 m de profundidade, antes do talude.

### 1963 · Carmópolis: maior campo terrestre
- Seguindo a recomendação de procurar nas bacias costeiras, os geólogos da Petrobras voltam-se para o Nordeste.
- **Outubro de 1963**: descobrem **Carmópolis** (SE), com ≈ 1,15 bilhão de barris de óleo pesado no reservatório. Até hoje é o maior campo já achado em terra no Brasil.
- Carmópolis fez duas coisas: acabou com a exclusividade da Bahia e mostrou que as rochas produtoras de Sergipe continuavam em direção ao mar. Foi ali, na costa sergipana, que a Petrobras fez sua primeira descoberta marítima, cinco anos depois.

**Observe:** a fronteira produtora sobe do Recôncavo para a Bacia de Sergipe-Alagoas, e a bacia continua mar adentro.

### 1968 · Parque estatal de refino
- Para um país sem dólares, a conta era simples: **importar petróleo bruto custava bem menos do que importar gasolina e diesel prontos**. Por isso a primeira prioridade da Petrobras foi refinar, antes mesmo de produzir muito.
- Depois de **Mataripe (BA, 1950)**, vêm a **Refinaria Presidente Bernardes (RPBC)**, em Cubatão (SP, 1955), a **REDUC** (RJ, 1961), a **REGAP** (MG, 1968) e a **REFAP** (RS, 1968). Elas acompanham a chegada das montadoras e a abertura de rodovias, que multiplicam a demanda por gasolina e diesel. Em 1963, a importação de petróleo também passa a ser monopólio da Petrobras.
- Essas refinarias foram projetadas para o **óleo leve importado** do Oriente Médio e da Venezuela. A escolha fazia sentido na época, mas criou um descompasso: quando o Brasil passar a produzir muito óleo pesado em Campos, as refinarias não estarão preparadas para ele. Isso volta em 2006.

**Observe:** as refinarias ficam perto dos portos e dos grandes centros consumidores do Sudeste e do Sul, e não perto dos poços. No gráfico de comércio, veja o salto das importações de petróleo bruto para abastecê-las.

**Notas:** [conferir] decreto de 1963 do monopólio de importação (governo Goulart).

### 1968 · Guaricema: primeiro petróleo no mar
- Em terra, o petróleo fácil estava acabando, e a plataforma continental de Sergipe era a continuação natural de Carmópolis.
- **Setembro de 1968**: a plataforma autoelevatória *Petrobras I*, construída no Brasil, descobre **Guaricema**, a ≈ 30 m de lâmina d'água. Uma autoelevatória apoia pernas no fundo do mar e por isso só funciona em águas rasas.
- Guaricema era pequeno, mas foi o primeiro campo comercial marítimo do país e deu à Petrobras a primeira experiência de produzir no mar. É essa experiência que ela usa, seis anos depois, na Bacia de Campos.

**Observe:** pela primeira vez um campo produtor aparece fora do continente, ainda muito perto da praia.

---

## Capítulo 3 — Choques externos, Campos e Proálcool

**ideia (proposta):** Em 1973 o Brasil importava cerca de 80% do petróleo que consumia, e o preço quadruplicou. Para não parar de crescer, o governo combinou quatro saídas: substituir gasolina por álcool, buscar óleo no exterior, abrir uma fresta para estrangeiras e acelerar a produção no mar.

### 1973 · Choque de 1973 e dependência externa
- O "Milagre Econômico" (1968–1973) foi movido a petróleo barato: indústria, caminhões e carros cresciam rápido, e quase todo o combustível vinha de fora. Em 1973 o Brasil importava **≈ 80%** do petróleo que consumia, sobretudo da **Arábia Saudita** e do **Iraque**.
- **Outubro de 1973**: durante a Guerra do Yom Kippur, os países árabes cortam a produção e embargam quem apoiava Israel. O barril sobe de ≈ US$ 3 para US$ 12 em poucos meses, e a conta de importação brasileira sobe na mesma proporção.
- O governo Geisel escolhe **não frear a economia**: segue investindo, financiado por empréstimos externos, que estavam baratos porque os bancos tinham muitos petrodólares para emprestar. A decisão manteve o crescimento nos anos 1970, mas aumentou muito a dívida externa, que vai estourar em 1982.

**Observe:** no gráfico, o preço internacional salta em 1973 enquanto a produção brasileira mal chegava a 170 mil barris por dia. O país não tinha como compensar com óleo próprio.

### 1974 · Garoupa abre a Bacia de Campos
- Depois do choque, achar petróleo no Brasil virou questão de dinheiro e de segurança. A Petrobras já perfurava a plataforma continental do Espírito Santo (1969) e do Rio Grande do Norte (1973), com resultados modestos.
- **Novembro de 1974**: o poço 1-RJS-9A descobre **Garoupa**, a ≈ 120 m de profundidade, no litoral norte fluminense. É a primeira descoberta da **Bacia de Campos**, que liderará a produção brasileira por mais de 30 anos.
- Plataformas fixas levavam anos para ser construídas. Para começar a produzir antes, a Petrobras instala em **Enchova** (1977) um **sistema de produção antecipada** com uma plataforma flutuante adaptada. Produzir com unidades flutuantes, em vez de esperar estruturas fixas, vira a marca da empresa e prepara o caminho para os FPSOs.

**Observe:** o centro da exploração passa do Nordeste para o Sudeste, a poucas centenas de quilômetros das maiores refinarias e do maior mercado do país.

### 1975 · Proálcool e contratos de risco
- O Brasil precisava gastar menos dólares com petróleo. Ao mesmo tempo, o preço do **açúcar** havia despencado em 1975, deixando usinas com cana sobrando. As duas crises tinham uma solução em comum.
- **Novembro de 1975**: o Decreto nº 76.593 cria o **Proálcool**, que financia destilarias para produzir **etanol anidro** e misturá-lo à gasolina. Cada litro de álcool na mistura era um litro de gasolina a menos para importar.
- **Outubro de 1975**: sem revogar a Lei nº 2.004, Geisel autoriza **contratos de risco**: a empresa estrangeira pagava toda a exploração e só seria remunerada se achasse petróleo, que continuava sendo da Petrobras. Foi uma decisão polêmica para um governo nacionalista e trouxe pouco resultado: a principal descoberta foi o gás de **Merluza** (Pecten/Shell, 1979), o primeiro campo comercial da Bacia de Santos.

**Observe:** o país ataca o problema por duas frentes ao mesmo tempo: substitui gasolina por álcool no interior paulista e abre a costa a sondas estrangeiras.

**[glossário]** Etanol anidro × hidratado — o anidro (sem água) é misturado à gasolina; o hidratado é vendido puro na bomba para carros a álcool e flex.

### 1976 · Braspetro descobre Majnoon no Iraque
- Se o petróleo não estava no Brasil, a alternativa era ir buscá-lo fora. A **Braspetro**, subsidiária criada em 1972 para atuar no exterior, consegue um contrato de exploração no Iraque, então o maior fornecedor do Brasil.
- **1976**: a Braspetro descobre **Majnoon**, no sul do Iraque, um dos maiores campos do mundo, com bilhões de barris.
- O achado não ficou com o Brasil. Em **1979**, com o petróleo iraquiano já nacionalizado e a guerra com o Irã se aproximando, Bagdá retoma o campo e paga a Petrobras com óleo a preços garantidos. A relação com o Iraque se estreitou (o Brasil também vendia veículos militares e obras de engenharia ao país), o que deixou o abastecimento brasileiro ainda mais exposto quando a guerra começou.

**Observe:** Majnoon fica ao lado da fronteira com o Irã, exatamente na zona que seria campo de batalha entre 1980 e 1988.

**Notas:** [conferir] o vínculo de vendas militares (Engesa) é bem documentado; mantenho genérico.

### 1979 · Segundo choque e carro a álcool
- **1979–1980**: a Revolução Iraniana derruba a produção do Irã e, em 1980, a guerra com o Iraque interrompe embarques iraquianos, que respondiam por quase metade do óleo importado pelo Brasil. O barril passa de ≈ US$ 14 para mais de US$ 30.
- O governo responde com a **Fase II do Proálcool**: além de misturar álcool à gasolina, incentiva o **carro movido só a etanol hidratado** (o primeiro sai em 1979). Em meados dos anos 1980, a grande maioria dos carros novos vendidos no país era a álcool. Em 1980 entra em operação a **REVAP**, no Vale do Paraíba.
- O segundo choque coincidiu com a alta brusca dos juros nos EUA (1979). Para o Brasil, endividado em dólar e pagando mais por petróleo, a combinação levou à crise da dívida de 1982 e à década de baixo crescimento que se seguiu.

**Observe:** no gráfico, o maior pico real do barril do século XX (1979–1980) coincide com a arrancada do etanol e da Bacia de Campos. As duas respostas nascem da mesma pressão.

### 1981 · Campos supera a produção baiana
- O petróleo de Campos estava no mar, mas perto do maior mercado do país, e a Petrobras já sabia produzir com unidades flutuantes.
- **1981–1985**: com **Garoupa**, **Enchova** e **Namorado** ligados ao **Terminal de Cabiúnas** (Macaé, 1982), a Bacia de Campos ultrapassa o Recôncavo e leva o Brasil a passar de **500 mil barris por dia** em 1985. Em terra, **Fazenda Belém** (1980) e **Canto do Amaro** (1985) firmam a Bacia Potiguar como segundo polo do Nordeste.
- Em poucos anos, a parcela do consumo coberta por petróleo nacional passa de menos de um quinto para cerca de metade. Macaé deixa de ser uma cidade de pesca e vira base de apoio da indústria offshore.

**Observe:** no gráfico de bacias, a curva de Campos cruza a do Recôncavo e assume a liderança nacional, que só perderia para Santos em 2017.

**Notas:** [conferir] "menos de um quinto → cerca de metade" contra as séries de produção e consumo; [conferir] ano da virada Santos × Campos no gráfico.

---

## Capítulo 4 — Salto para águas profundas

**ideia (proposta):** As maiores reservas de Campos estavam em profundidades onde ninguém no mundo produzia. Como não havia tecnologia para comprar, a Petrobras teve de desenvolvê-la, e foi isso que mudou a escala da produção brasileira.

### 1984 · Albacora abre as águas profundas
- Até o início dos anos 1980, produzir petróleo no mar significava apoiar a plataforma no fundo e mandar mergulhadores instalar os equipamentos. Os dois métodos tinham um limite, por volta de 300 a 400 m.
- **Setembro de 1984**: na borda externa de Campos, a Petrobras descobre **Albacora**, um campo gigante que vai de 250 m a mais de 1.000 m de lâmina d'água. O petróleo existia, mas parte dele estava fora do alcance de qualquer técnica disponível.
- **1986**: a Arábia Saudita abre as torneiras para recuperar mercado e o barril cai para cerca de US$ 10 (**contrachoque**). Para o Brasil, a conta de importação diminui. Para o etanol, o efeito é o oposto: com gasolina barata, o álcool deixa de compensar, o governo corta subsídios e, em 1989, falta álcool nos postos. A confiança no carro a álcool desaba.

**Observe:** no gráfico, o barril despenca em 1986 justamente quando o Brasil descobre reservas gigantes no mar profundo. Com petróleo barato, desenvolver esses campos ficaria ainda mais difícil de justificar.

### 1985 · Marlim e engenharia submarina própria
- **Fevereiro de 1985**: o poço 1-RJS-219 revela **Marlim**, entre 600 m e 1.000 m de profundidade, seguido por **Marlim Sul** e **Marlim Leste** (1987). Era a maior descoberta do país até então.
- Nenhuma petroleira produzia nessa profundidade, porque nenhuma precisava: o Golfo do México e o Mar do Norte ainda eram rasos o bastante. Em **1986**, o CENPES (centro de pesquisa da Petrobras) lança o **PROCAP**, que desenvolve com fornecedores **árvores de natal molhadas** (válvulas instaladas no fundo do mar e operadas por robôs), **linhas flexíveis** e o uso de navios adaptados como plataformas, os **FPSOs**.
- O resultado foi uma vantagem técnica que a Petrobras manteve por décadas. Marlim começa a produzir em 1991, e a empresa recebe em 1992 o principal prêmio da indústria offshore (OTC), que voltaria a ganhar outras vezes.

**Observe:** no gráfico de bacias, depois da fase de desenvolvimento (1985–1991), Marlim praticamente dobra a produção brasileira nos anos 1990 (de ≈ 650 para 1.275 mil barris por dia em 2000).

**[glossário]** Árvore de natal molhada — conjunto de válvulas instalado sobre o poço, no fundo do mar, que controla o fluxo de óleo e gás sem precisar de plataforma em cima.

### 1986 · Urucu: óleo e gás na Amazônia
- Mesmo depois do Relatório Link, a Petrobras não abandonou a Amazônia. A persistência deu resultado em **outubro de 1986**, em Coari (AM), na **Bacia do Solimões**: **Urucu**, a maior reserva terrestre de petróleo leve e gás natural do Brasil.
- O problema era tirar a produção do meio da floresta, a centenas de quilômetros de qualquer cidade. O óleo desce por duto até o rio e segue de balsa até a refinaria de Manaus (**REMAN**). O gás não tinha como sair: a maior parte era **reinjetada** no reservatório.
- Só em **2009**, com o gasoduto **Urucu–Coari–Manaus**, esse gás passa a gerar eletricidade em Manaus, cidade que até então dependia de usinas a óleo diesel e combustível, caras e poluentes.

**Observe:** Urucu é um ponto isolado no interior da Amazônia, longe de toda a malha de dutos da costa. Compare a distância até Manaus com a dos campos de Campos até o Rio.

### 1994 · Campos em produção e gás em Santos
- Descobrir era a primeira etapa; produzir levava de sete a dez anos de engenharia. Entre **1987** e **1994**, os gigantes de águas profundas entram em operação: **Albacora** (1987) e **Marlim** (1991). O mar passa a responder pela maior parte do petróleo brasileiro.
- **1992–1993**: na **Bacia de Santos**, começa a produção de gás de **Merluza**, descoberto num contrato de risco de 1979. É a primeira produção comercial da bacia que, 15 anos depois, revelaria o Pré-Sal.
- Com mais óleo nacional, a conta de importação cai, mas o crescimento dependia de investimentos cada vez maiores. Em meados dos anos 1990, isso esbarra na crise fiscal do Estado, que é o tema da parada seguinte.

**Observe:** no mapa, a produção marítima concentra-se em Campos, enquanto Santos aparece com um único campo de gás.

### 1995 · Quebra do monopólio (EC nº 9)
- Em meados dos anos 1990, o governo Fernando Henrique Cardoso enfrentava dívida alta e controlava a inflação com o Plano Real. Investir sozinho em campos que custavam bilhões competia com saúde, educação e com o próprio ajuste fiscal. No mundo, vários países abriam seus setores de energia.
- **9 de novembro de 1995**: a **Emenda Constitucional nº 9** flexibiliza o monopólio de 1953. O **subsolo** continua sendo da União, mas a pesquisa, a lavra, o refino e o transporte podem ser contratados com empresas privadas e estrangeiras. A Petrobras continua estatal; o governo se comprometeu a não privatizá-la para aprovar a emenda.
- A emenda só abriu a possibilidade. As regras de como contratar, cobrar e fiscalizar vieram dois anos depois, com a Lei do Petróleo.

**Observe:** no gráfico, a produção caminha para 1 milhão de barris por dia quando acabam as quatro décadas de exclusividade da Petrobras.

**Notas:** [conferir] o compromisso de não privatizar a Petrobras (carta de FHC ao Senado, 1995).

### 1996 · Roncador chega às águas ultraprofundas
- **Outubro de 1996**: a Petrobras descobre **Roncador**, entre 1.500 m e 1.900 m de lâmina d'água no norte de Campos. Abaixo de ≈ 1.500 m, fala-se em **águas ultraprofundas**.
- Cada metro a mais de profundidade exige plataformas maiores, linhas mais resistentes e poços mais caros. Roncador mostrou que as reservas continuavam a crescer na direção do oceano, e que o custo também.
- Essa conta reforçou o argumento da abertura: dividir o risco e o investimento com outras empresas. Em Roncador estava a P-36, cujo naufrágio em 2001 mostraria o custo de operar nesse limite.

**Observe:** Roncador ocupa a borda mais profunda de Campos. Compare sua distância da costa com a de Garoupa (1974).

---

## Capítulo 5 — Abertura, gás boliviano e autossuficiência

**ideia (proposta):** A Lei do Petróleo cria regras para que outras empresas invistam ao lado da Petrobras; o gás da Bolívia entra na indústria e mostra o risco de depender de um só fornecedor; e em 2006 o país passa a produzir tanto petróleo quanto consome, mas não o petróleo que suas refinarias precisam.

### 1997 · Lei do Petróleo, ANP e concessões
- Para atrair investimento privado era preciso dizer quem decide, quem fiscaliza e quanto se paga. **6 de agosto de 1997**: a **Lei nº 9.478 (Lei do Petróleo)** cria o **CNPE**, que define a política, e a **ANP**, que regula, fiscaliza e organiza leilões.
- No regime de **concessão**, a empresa que vence o leilão assume o risco, e, se achar petróleo, ele é dela. Em troca, paga **royalties** (até 10% do valor produzido) e, nos campos muito grandes, **participação especial**. Na "Rodada Zero" (1998), a Petrobras fica com os campos que já operava; os leilões abertos começam em 1999.
- A arrecadação dispara, e cidades como **Macaé** e **Campos dos Goytacazes** passam a ter orçamentos muito acima da média nacional. A Petrobras se adapta à concorrência: cria a **Transpetro** (1998), lista ações em Nova York (2000) e passa a dividir blocos com Shell, Chevron, Statoil (hoje Equinor), Repsol e Galp.

**Observe:** no gráfico de empresas, a primeira operadora privada (Shell) só aparece em 2003. A abertura legal foi rápida; a produção privada demorou, porque um campo marítimo leva anos entre o leilão e o primeiro óleo.

**Notas:** [conferir] alíquota de royalties: 10% padrão, podendo ser reduzida a 5%.

### 1999 · GASBOL traz o gás da Bolívia
- Nos anos 1990, o gás natural era menos de 3% da energia consumida no Brasil. O país tinha pouco gás próprio, e quase todo ele estava associado ao petróleo no mar. A Bolívia, vizinha, tinha muito gás e pouco mercado.
- **Julho de 1999**: entra em operação o **GASBOL**, com ≈ 3.150 km entre Santa Cruz de la Sierra, Paulínia (SP) e Canoas (RS), operado no lado brasileiro pela **TBG**. A capacidade é de ≈ 30 milhões de m³ por dia. O contrato era do tipo ***take-or-pay***: a Petrobras pagava por um volume mínimo mesmo que não o usasse, o que a obrigou a criar mercado rapidamente.
- O mercado veio da indústria paulista e sulista e, depois do **racionamento de eletricidade de 2001**, das usinas termelétricas, que dão segurança ao sistema elétrico quando falta chuva nos reservatórios das hidrelétricas. O Brasil passa a depender de um único fornecedor estrangeiro de gás. Isso volta em 2006.

**Observe:** no gráfico de comércio, o GASBOL inaugura a importação de gás em larga escala. Até 2009, todo o gás importado vinha por esse duto.

**[glossário]** Take-or-pay — cláusula que obriga o comprador a pagar um volume mínimo contratado, use-o ou não.

### 2001 · Naufrágio da P-36 muda a segurança
- Em 2000, a Petrobras teve dois grandes vazamentos: na **Baía de Guanabara** (janeiro) e na refinaria de **Araucária** (PR, julho). Em março de 2001 veio o pior acidente.
- **15 de março de 2001**: explosões numa coluna da **P-36**, então a maior plataforma semissubmersível de produção do mundo, em **Roncador**, matam 11 trabalhadores. A unidade afunda cinco dias depois.
- A sequência levou a Petrobras a criar programas de segurança operacional e ambiental com investimento bilionário, e a ANP a endurecer a fiscalização. O acidente também mostrou o risco de concentrar muita produção numa única unidade gigante.

**Observe:** no gráfico, a perda da P-36 interrompe por algum tempo o crescimento de Roncador em 2001.

**Notas:** [correção] retirei a frase "consolida a preferência por FPSO", que não encontrei bem fundamentada; se houver fonte, pode voltar.

### 2002 · Espírito Santo, privadas e carro flex
- **2001–2004**: a descoberta de **Jubarte** abre o **Parque das Baleias**, no trecho capixaba de Campos, e **Golfinho** avança no Espírito Santo. Campos achados antes pela Petrobras passam a ser desenvolvidos por estrangeiras: **Frade** (Chevron), Parque das Conchas (Shell) e **Peregrino** (Statoil). É o efeito prático da abertura de 1997.
- Em terra, o etanol ainda sofria com a falta de 1989: ninguém queria comprar um carro que podia ficar sem combustível. Em **2003** as montadoras lançam o motor **flex fuel**, que aceita gasolina, álcool ou qualquer mistura dos dois.
- Com o flex, o motorista escolhe na bomba conforme o preço, e o risco de desabastecimento deixa de existir. Em poucos anos, a maioria dos carros novos passa a ser flex, e o etanol volta a crescer sem subsídio direto ao veículo.

**Observe:** a mancha de campos marítimos avança do Rio de Janeiro para a costa do Espírito Santo.

### 2006 · Crise na Bolívia e aposta no GNL
- Na Bolívia, a disputa sobre quem lucrava com o gás derrubou dois presidentes entre 2003 e 2005 e levou ao poder Evo Morales, que prometia recuperar os hidrocarbonetos.
- **1º de maio de 2006**: Morales decreta a nacionalização do setor e manda o Exército ocupar instalações, inclusive as da Petrobras, que havia comprado duas refinarias no país em 1999. A Petrobras vende as refinarias ao Estado boliviano e aceita pagar mais pelo gás do GASBOL.
- A lição foi a do risco de um único fornecedor. O Brasil passa a contratar navios que transformam **GNL** de volta em gás (**regaseificação**), o que permite comprar de qualquer país, e acelera o gasoduto **GASENE**, que levaria gás do Sudeste ao Nordeste.

**Observe:** no gráfico de comércio, a Bolívia responde por 100% do gás importado até a chegada do GNL, em 2009.

### 2006 · P-50: autossuficiência em óleo bruto
- **21 de abril de 2006**: a entrada do FPSO **P-50** em **Albacora Leste** leva a produção a ≈ 1.800 mil barris por dia, o mesmo volume que o país consumia. O governo anuncia a **autossuficiência**.
- A palavra vale para o volume, não para o tipo de petróleo. O óleo de Campos é em grande parte **pesado**, e as refinarias construídas nos anos 1950–70 foram feitas para o óleo **leve** importado. Por isso o Brasil continua importando óleo leve e diesel, e exporta parte do óleo pesado.
- A autossuficiência também não se manteve nos anos seguintes: com o consumo crescendo, o saldo voltou a oscilar até que o Pré-Sal, mais leve e muito mais volumoso, tornasse o Brasil exportador de forma estável. O déficit de diesel, por falta de capacidade de refino, permanece até hoje.

**Observe:** no gráfico de comércio, a linha tracejada de saldo líquido (exportação − importação) cruza o zero em 2006–2007, quando a exportação (≈ 370 → 420 mil barris por dia) iguala e supera a importação (≈ 395 → 412 mil). Veja como ela oscila nos anos seguintes.

**Notas:** [conferir] na série do gráfico, se o saldo volta a ficar negativo entre 2008 e 2014 (sustenta a frase "voltou a oscilar").

**[glossário]** Óleo leve × pesado — medidos pelo grau API: quanto mais alto, mais leve e mais fácil de transformar em gasolina e diesel. Óleos pesados exigem refinarias mais complexas.

---

## Capítulo 6 — Descoberta e partilha do Pré-Sal

**ideia (proposta):** Sob uma camada de sal com até dois quilômetros, estavam reservatórios gigantes de óleo leve. Como o risco de não achar nada era baixo, o governo concluiu que o Estado devia ficar com uma parte maior da renda, e mudou as regras.

### 2007 · Tupi revela o Pré-Sal em Santos
- Há ≈ 120 milhões de anos, a América do Sul e a África começaram a se separar. Nos lagos que se formaram na fenda, acumularam-se rochas carbonáticas ricas em matéria orgânica. Depois o mar invadiu a região, evaporou repetidas vezes e deixou uma camada de **sal** de até 2 km. O sal funcionou como tampa, impedindo o óleo de escapar.
- Perfurar sal é difícil e caro: ele se deforma e fecha o poço. A Petrobras arriscou, e em **2006** o consórcio Petrobras (65%), **BG** (25%, hoje Shell) e **Galp** (10%) encontrou óleo leve em **Tupi** (hoje **Lula**), a quase 300 km da costa e mais de 5.000 m abaixo do nível do mar. O anúncio, em **novembro de 2007**, estimou 5 a 8 bilhões de barris recuperáveis.
- O efeito foi imediato: dias depois, o governo retira 41 blocos da área do Pré-Sal do leilão que estava marcado e abre o debate sobre um novo modelo de contrato.

**Observe:** no gráfico de bacias, Santos começa em Tupi a subida que vai tirar de Campos a liderança e torná-la a maior província petrolífera do Atlântico Sul.

**Notas:** [correção] "Tupi (Lula)" — o campo foi rebatizado Lula em 2010 e voltou a se chamar Tupi em 2020; sugiro "Tupi (chamado Lula entre 2010 e 2020)". Se o nome de feição no mapa é "Tupi (Lula)", o texto pode citar só "Tupi".

### 2010 · Primeiros terminais de GNL e malha unificada
- A crise boliviana e os anos de seca nas hidrelétricas mostravam a mesma coisa: o país precisava de gás que pudesse chegar rápido, de mais de uma origem.
- **2009**: entram em operação os terminais flutuantes de regaseificação de **Pecém (CE)** e **Baía de Guanabara (RJ)**. Navios com gás liquefeito atracam, o gás volta ao estado gasoso e entra na rede. No mesmo ano fica pronto o gasoduto **Urucu–Coari–Manaus**. Em **2010**, o **GASENE** (≈ 1.387 km) liga pela primeira vez as redes de gás do Sudeste e do Nordeste.
- O GNL deu flexibilidade, mas a um preço variável: o país passa a disputar cargas com Ásia e Europa, e em anos secos paga caro por elas.

**Observe:** no gráfico de comércio de gás, além da Bolívia aparecem Catar, Trinidad e Tobago, Nigéria e EUA. No mapa, os terminais de GNL ficam na costa, perto das termelétricas.

### 2010 · Cessão Onerosa, Búzios e capitalização
- O Pré-Sal exigiria centenas de bilhões de dólares, e a Petrobras não tinha esse dinheiro. Abrir capital diluiria o controle do Estado. O governo montou uma operação para resolver os dois problemas ao mesmo tempo.
- **2010**: a União cede à Petrobras, sem leilão, o direito de produzir até 5 bilhões de barris em áreas do Pré-Sal, a **Cessão Onerosa** (**Búzios**, **Atapu**, **Sépia**, **Itapu** e outras), por US$ 42,5 bilhões. A Petrobras paga com ações novas, e a União compra ações com o dinheiro. Na mesma oferta, investidores privados entram com o restante. A capitalização, de **US$ 70 bilhões**, foi a maior da história até então, e a participação do Estado na empresa aumentou.
- Em 2009, um empréstimo de US$ 10 bilhões do Banco de Desenvolvimento da **China**, pago com petróleo, abre um canal que levaria a China a ser o principal comprador do óleo brasileiro. Mais tarde se verificou que as áreas da Cessão Onerosa tinham muito mais do que 5 bilhões de barris. Esse **excedente** foi leiloado em 2019.

**Observe:** no gráfico de comércio, a China ultrapassa os EUA em 2010 como principal destino do petróleo brasileiro.

**Notas:** [conferir] a mecânica exata (pagamento em títulos da dívida usados na subscrição) e se Búzios (poço Franco) foi descoberto antes ou depois da operação; o texto atual diz "logo após".

### 2010 · Regime de partilha e Fundo Social
- Na **concessão**, a empresa assume o risco de não achar nada, e por isso fica com o petróleo. No Polígono do Pré-Sal, quase todo poço achava óleo. O governo entendeu que, com risco tão baixo, o Estado podia ficar com uma parcela maior.
- **Dezembro de 2010**: a **Lei nº 12.351** cria a **Partilha de Produção** para as áreas ainda não leiloadas. A empresa recupera em petróleo o que gastou (**óleo-custo**), e o restante (**óleo-lucro**) é dividido com a União. Ganha o leilão quem oferece a maior fatia à União. A **PPSA** (instalada em 2013) representa a União nos contratos e vende o óleo dela. A Petrobras passa a ser **operadora obrigatória** de todos os blocos, com pelo menos 30%.
- A lei cria também o **Fundo Social**, inspirado no da Noruega, para aplicar parte da renda em educação e saúde e evitar que uma receita volátil desorganize a economia. A obrigação de a Petrobras operar tudo vai pesar quando a empresa entrar em crise, em 2014.

**Observe:** três regimes convivem em Santos: Concessão (Tupi), Cessão Onerosa (Búzios) e Partilha (Mero). Depois dos leilões do excedente (2019–2021), regimes diferentes passam a conviver dentro do mesmo campo, como em Búzios, Atapu e Sépia.

**[glossário]** Óleo-custo e óleo-lucro — na partilha, a parte da produção que paga os custos da empresa e a parte que sobra, dividida entre empresa e União.

### 2011 · Rota 1 e reinjeção do gás
- O óleo do Pré-Sal sai do poço com muito gás e, em alguns campos, com muito **CO₂**. Esse gás está a quase 300 km da costa, e no começo não havia dutos para trazê-lo.
- **2011**: entram em operação o campo de **Mexilhão** e o gasoduto submarino **Rota 1**, que leva a Caraguatatuba (SP) o gás de Tupi e Sapinhoá. Ainda assim, cerca de metade do gás passa a ser **reinjetada** nos reservatórios. A reinjeção mantém a pressão e aumenta a quantidade de óleo extraída, e é também a forma de devolver o CO₂ ao subsolo em vez de soltá-lo no ar.
- O resultado é um paradoxo que dura até hoje: o país reinjeta grande parte do gás que produz enquanto importa GNL. Ampliar o escoamento é o tema das Rotas 2 (2016) e 3 (2024).

**Observe:** no gráfico de bacias em gás, a oferta líquida de Santos sobe com a Rota 1, mas fica bem abaixo da produção bruta por causa da reinjeção.

### 2012 · A disputa dos royalties
- Com o Pré-Sal, os royalties prometiam crescer muito. Pela regra de 1997, a maior parte ia para os estados e municípios **"produtores"**, definidos pela posição em frente aos campos marítimos, sobretudo o Rio de Janeiro e o Espírito Santo. Os demais estados queriam dividir esse dinheiro.
- **30 de novembro de 2012**: a **Lei nº 12.734** aumenta a fatia dos **não produtores**. A presidente Dilma Rousseff veta a aplicação aos contratos já assinados; em **março de 2013** o Congresso derruba o veto, e em 18 de março a ministra **Cármen Lúcia**, do STF, suspende a nova divisão a pedido do Rio de Janeiro.
- O julgamento do mérito só começou em maio de 2026 e, após pedido de vista, seguia sem decisão no fim do ano. Enquanto isso vale a divisão antiga. O caso mostra que o petróleo no mar não divide apenas empresas e governo, mas também os estados entre si.

**Observe:** no mapa, as bacias de Campos e Santos ficam em frente ao Espírito Santo, ao Rio e a São Paulo. É essa vizinhança que define quem recebe como "produtor".

### 2013 · Leilão de Mero e gás no Maranhão
- **Outubro de 2013**: o primeiro leilão de partilha oferece **Libra** (hoje campo de **Mero**), um dos maiores blocos do Pré-Sal. Havia um único consórcio: Petrobras (40%), **Shell** (20%), **TotalEnergies** (20%), **CNOOC** (10%) e **CNPC** (10%), que ofereceu à União o mínimo exigido, 41,65% do óleo-lucro.
- A falta de disputa refletia as regras: a Petrobras seria operadora de qualquer forma, o bônus de assinatura era alto (R$ 15 bilhões) e o modelo era novo. A presença de duas estatais chinesas confirma o interesse da China pelo óleo brasileiro.
- No mesmo ano, no Maranhão, **Gavião Real** inaugura a produção na **Bacia do Parnaíba**. Sem gasodutos na região para levar o gás a clientes, a **Eneva** construiu termelétricas ao lado dos poços e vende eletricidade em vez de gás, o modelo *reservoir-to-wire*.

**Observe:** Mero reúne estatais chinesas e grandes petroleiras europeias no Pré-Sal, enquanto no Parnaíba surge um polo de gás longe de qualquer duto.

---

## Capítulo 7 — Crise, venda de ativos e novos atores

**ideia (proposta):** Entre 2014 e 2016, a Petrobras perde dinheiro em três frentes ao mesmo tempo: preços de combustível controlados, corrupção em obras e queda do barril. Para pagar a dívida, vende dutos, refinarias e campos, e o setor passa a ter muitos donos.

### 2014 · Lava Jato e queda do barril
- Entre 2007 e 2014 a Petrobras investiu como nunca: Pré-Sal, novas refinarias (**RNEST**, **Comperj**), navios e sondas encomendados no Brasil. Ao mesmo tempo, o governo segurou o preço da gasolina e do diesel abaixo do preço internacional para conter a inflação, e a empresa importava caro para vender barato.
- **Março de 2014**: a **Operação Lava Jato** revela um cartel de empreiteiras e o pagamento de propina em grandes obras da empresa. A Petrobras reconhece perdas bilionárias com corrupção e com projetos que não se pagariam.
- **2014–2016**: o *shale* americano aumenta a oferta mundial, a OPEP decide não cortar a produção, e o Brent cai de mais de US$ 100 para menos de US$ 30. Com receita menor e dívida em dólar acima de US$ 100 bilhões, a Petrobras se torna a petroleira mais endividada do mundo.

**Observe:** no gráfico, o Brent desaba em 2014–2016, mas a produção física continua subindo. Os poços do Pré-Sal eram produtivos o bastante para continuar operando mesmo com o barril barato.

**Notas:** [conferir] "petroleira mais endividada do mundo" (dívida bruta ~US$ 130 bi em 2015) e Brent mínimo (~US$ 28 em jan/2016).

### 2016 · Fim da operação única e paridade de preços
- Em crise, a Petrobras não tinha como ser operadora de todos os blocos da partilha. Sem ela, os leilões do Pré-Sal ficavam parados.
- **Novembro de 2016**: a **Lei nº 13.365** acaba com a operação obrigatória. A Petrobras mantém o **direito de preferência**: escolhe antes de cada leilão em quais blocos quer ser operadora com 30%. Em **outubro**, a empresa adota o **PPI (Preço de Paridade de Importação)**: o preço nas refinarias passa a acompanhar o que custaria importar o combustível, somando o Brent, o câmbio e o frete.
- O PPI acabou com as perdas da Petrobras e permitiu que outras empresas importassem combustível, mas transferiu a oscilação do mercado mundial para o consumidor. Em **maio de 2018**, com reajustes quase diários do diesel, os caminhoneiros fazem uma greve que para o país por dez dias.

**Observe:** no gráfico, a recuperação do Brent depois de 2016 passa a chegar diretamente à bomba via PPI.

**Notas:** [corte] o parágrafo sobre a primeira carga de GNL de *shale* dos EUA foi retirado daqui; pode ir para a parada de GNL (2010) como desdobramento, ou ficar só no gráfico.

### 2017 · Venda dos gasodutos e Rota 2
*(texto atual já segue o padrão didático; proposta só de ajuste)*
- Há dois tipos de gasoduto nesta parada. O de **escoamento** (como as **Rotas**) traz o gás bruto das plataformas até a costa, onde ele é tratado. O de **transporte** leva o gás já tratado, por terra, até as distribuidoras e os grandes consumidores.
- **Transporte à venda (2016–2019)**: para reduzir a dívida, a Petrobras vende suas duas transportadoras. A **NTS** (em azul) reúne a rede de Rio, São Paulo e Minas, como o GASCAR, e vai para a Brookfield e a Itaúsa em 2017. A **TAG** (em roxo) reúne a rede de Macaé (RJ) ao Ceará, com o GASENE, além do duto Urucu–Manaus, e vai para a Engie e o fundo CDPQ em 2019.
- Vender o transporte tinha também um objetivo de concorrência: enquanto a Petrobras fosse dona dos dutos, decidia quem podia usá-los. **(novo)**
- **Escoamento em expansão (2016)**: a **Rota 2** (em laranja, ≈ 400 km) começa a levar o gás do Pré-Sal de Santos até Cabiúnas, em Macaé.

**Observe:** sem mudança.

### 2019 · Megaleilão de Búzios e avanço estrangeiro
- A Cessão Onerosa de 2010 dava à Petrobras 5 bilhões de barris, mas as áreas tinham muito mais. Para leiloar o **excedente**, União e Petrobras precisaram primeiro rever o contrato de 2010, o que levou anos.
- **Novembro de 2019**: no leilão, **Búzios**, já em produção desde 2018, sai por um bônus recorde de R$ 68,2 bilhões para a Petrobras com as chinesas **CNOOC** e **CNPC**. As grandes petroleiras estrangeiras não apresentaram oferta, e Sépia e Atapu ficaram sem comprador. Relançadas em 2021, com regras mais simples, atraíram TotalEnergies, Shell, Petronas e QatarEnergy.
- Enquanto isso, as estrangeiras cresciam por outros caminhos. A **Shell**, ao comprar o BG Group (2016), herda as fatias em Tupi e vira a maior parceira privada do país. A **Equinor** lidera **Bacalhau** (com ExxonMobil e Galp) e o projeto de gás **Raia** (com Repsol Sinopec e Petrobras).

**Observe:** no gráfico de empresas, crescem as fatias de Shell, TotalEnergies, Equinor, Galp, CNOOC e CNPC no Pré-Sal.

### 2021 · Nova Lei do Gás e venda de refinarias
*(texto atual já está no padrão; manter. Única sugestão: no último parágrafo, dizer o porquê da venda das refinarias)*
- Em paralelo, em **2021–2022**, a Petrobras vende as refinarias **RLAM / Mataripe** (BA, para a Acelen/Mubadala) e **REMAN** (AM, para o Grupo Atem). As vendas faziam parte do mesmo acordo com o Cade, que previa a saída de metade da capacidade de refino; a maior parte das vendas foi suspensa em 2023.

**Notas:** [conferir] o acordo com o Cade de 2019 sobre refino (TCC previa venda de 8 refinarias) e a suspensão em 2023.

### 2022 · Independentes revitalizam campos maduros
- Um campo **maduro** já passou do pico e produz cada vez menos. Para a Petrobras, cada dólar rendia mais no Pré-Sal; manter campos antigos, com custo alto por barril, deixou de valer a pena.
- Para empresas menores, a conta é outra: com estrutura enxuta e foco num só campo, elas investem em novos poços, manutenção e recuperação secundária e freiam a queda. Em Campos, a **PRIO** reúne **Polvo / Tubarão Martelo**, **Frade**, **Albacora Leste** (2023) e **Peregrino** (2024–2025).
- **3R Petroleum** e **Enauta**, unidas na **Brava Energia** em 2024, assumem polos em Potiguar, Recôncavo, Espírito Santo e **Papa-Terra**; a **Karoon** opera Baúna (Santos) e a **Eneva** desenvolve **Azulão** (AM). Isso mantém empregos e royalties em regiões que dependiam da Petrobras.

**Observe:** no gráfico de empresas, operadoras independentes brasileiras passam a responder por uma parte crescente da produção das bacias maduras.

**[glossário]** Recuperação secundária — injeção de água ou gás no reservatório para empurrar mais óleo até os poços depois que a pressão natural cai.

---

## Capítulo 8 — Exportação recorde, Búzios e novas fronteiras

**ideia (proposta):** Com o Pré-Sal, o Brasil vira um grande exportador de petróleo bruto, mas continua importando diesel. As decisões agora são sobre para quem vender, como aproveitar o gás e onde procurar o petróleo que substituirá o Pré-Sal quando ele começar a declinar.

### 2023 · Óleo para a China e diesel da Rússia
- O óleo do Pré-Sal é médio e tem pouco enxofre, o tipo que as refinarias chinesas procuram. A **China** passa a absorver quase metade das exportações brasileiras de petróleo bruto.
- Ao mesmo tempo, o Brasil importa cerca de um quarto do diesel que consome, porque suas refinarias não dão conta. Quando a União Europeia proíbe a compra de derivados russos (fevereiro de 2023), a Rússia passa a vender **diesel** com desconto a outros mercados. Em 2024, ela fornece ≈ 60%–65% do diesel importado pelo Brasil.
- **2023**: em maio a Petrobras abandona o PPI e adota uma política própria, que acompanha o mercado internacional mas com reajustes menos frequentes. Em novembro, o Brasil é convidado para a Carta de Cooperação da **OPEP+**, que dá voz nas discussões sem obrigar a cortar produção (adesão aprovada pelo CNPE em fevereiro de 2025).

**Observe:** no gráfico de comércio, dois movimentos ao mesmo tempo: superávit crescente de óleo bruto rumo à Ásia e entrada de diesel russo.

**Notas:** [conferir] "cerca de um quarto do diesel" (importação ~25% do consumo em 2023–2024).

### 2023 · Leilão de Pelotas no extremo sul
- Antes de a América do Sul e a África se separarem, a costa do Rio Grande do Sul e a da Namíbia eram vizinhas. Em 2022, TotalEnergies e Shell anunciaram grandes descobertas na Namíbia, e as petroleiras passaram a procurar rochas parecidas do lado brasileiro.
- **Dezembro de 2023**: no 4º Ciclo da Oferta Permanente da ANP, 44 blocos da **Bacia de Pelotas** (RS/SC) são arrematados por **Petrobras**, **Shell**, **Chevron** e **CNOOC**.
- Ninguém sabe ainda se há petróleo comercial em Pelotas: os primeiros poços levam anos para ser perfurados. O leilão mostra que o setor já procura reservas para depois do Pré-Sal, cuja produção deve começar a cair na próxima década.

**Observe:** Pelotas fica fora do eixo Campos–Santos. Mova o mapa para leste e imagine a costa da Namíbia encaixada nesta margem.

**Notas:** [correção] retirei a frase sobre a Brava Energia (2024), que já aparece em "Independentes revitalizam campos maduros". Se mantida, verificar destaques `hl` (Papa-Terra, Peroá) que hoje não se relacionam com Pelotas. [conferir] previsão de pico do Pré-Sal (EPE/ANP indicam ~2030).

### 2024 · Rota 3 amplia escoamento do gás
- O gargalo do gás do Pré-Sal não era a falta de gás, e sim a falta de caminho até a costa e de unidades para tratá-lo (ver Rota 1, 2011).
- **Setembro–novembro de 2024**: entram em operação o gasoduto **Rota 3** (~355 km) e a unidade de processamento de gás natural (UPGN) do **Complexo de Energias Boaventura** (antigo Comperj, em Itaboraí, RJ), com capacidade de até ≈ 21 milhões de m³ por dia. O Comperj, parado desde a Lava Jato, ganha uma função.
- No mesmo ano estreiam os terminais privados de GNL **TRSP (Santos, SP)** e **GNL Barcarena (PA)**, este o primeiro na Amazônia Oriental. Mais gás nacional e mais portas de entrada para o importado são as condições para que a Nova Lei do Gás produza concorrência de fato.

**Observe:** a Rota 3 completa, com as Rotas 1 e 2, os três corredores submarinos que ligam a Bacia de Santos ao continente. Veja onde cada um chega à costa.

### 2025 · Búzios lidera produção acima de 1 milhão bpd
- Búzios tem reservatórios com espessura e permeabilidade fora do comum: alguns poços produzem mais de 40 mil barris por dia cada, número raro no mundo. A Petrobras instala ali uma série de FPSOs parecidos entre si, o que reduz o prazo de construção.
- **Agosto–dezembro de 2025**: com o FPSO *Almirante Tamandaré* (225 mil barris por dia de capacidade), **Búzios** supera **Tupi** em agosto como maior campo produtor do Brasil (e maior de águas profundas do mundo), passa de **1 milhão de barris por dia** em outubro e recebe a **P-78** em dezembro. Em **outubro**, a **Equinor** inicia **Bacalhau** (220 mil barris por dia de capacidade), o primeiro campo do Pré-Sal operado por uma estrangeira.
- O país bate recorde de exportação, mas a produção fica concentrada: poucos campos de uma única bacia sustentam a maior parte do petróleo nacional.

**Observe:** no gráfico de bacias, Búzios, Tupi e Mero sustentam a Bacia de Santos acima de 80% do petróleo extraído no Brasil.

**Notas:** [conferir] "mais de 40 mil barris por dia" por poço em Búzios.

### 2025 · Novos projetos de gás e conexão argentina
- Desde 2006, o Brasil busca reduzir a dependência do gás boliviano. Agora é a própria Bolívia que tem menos para vender: seus campos estão em declínio e o país mal atende ao próprio consumo e aos contratos.
- **2025–2026**: avançam os dois maiores projetos de gás **não associado** (gás sem petróleo, que pode ser todo vendido) em águas ultraprofundas: **Raia (BM-C-33)**, em Campos (Equinor/Repsol/Petrobras, até 16 milhões de m³ por dia), e **Sergipe Águas Profundas (SEAP)**, no Nordeste.
- Do sul vem outra opção: o gás de xisto de **Vaca Muerta**, na **Argentina**, começou em **2025** a chegar ao Brasil em pequenos volumes, passando pela rede boliviana e pelo **GASBOL**. Os dois países estudam como ampliar essa rota.

**Observe:** Raia, SEAP e o gás argentino podem substituir aos poucos o gás boliviano. Siga no mapa o caminho do gás de Vaca Muerta até São Paulo.

### 2026 · Poço Morpho abre a Foz do Amazonas
- Do outro lado da fronteira, a Guiana descobriu em 2015 reservas que a transformaram em grande exportadora em menos de uma década, e o Suriname seguiu o mesmo caminho. As rochas continuam na direção da costa do Amapá, a **Margem Equatorial** brasileira.
- Perfurar ali era controverso: a região tem manguezais extensos, recifes e correntes fortes que dificultariam conter um vazamento. O Ibama negou a licença em 2023 e só a concedeu em **outubro de 2025**, depois que a Petrobras ampliou seu plano de emergência e resgate de fauna.
- **Agosto–outubro de 2026**: a Petrobras identifica três intervalos com petróleo de boa qualidade no poço pioneiro **Morpho (bloco FZA-M-59)**, a 2.886 m de lâmina d'água e ≈ 175 km do Amapá. Começa a fase de avaliação, que dirá se há volume comercial. Enquanto isso, em Santos, a **P-79** leva **Búzios** além de 1,1 milhão de barris diários.

**Observe:** o Poço Morpho fica na mesma faixa de margem que os campos da Guiana e do Suriname. Compare sua distância da costa e a profundidade com as de Garoupa (1974) e Tupi (2007).

---

## Resumo das correções sugeridas

| Parada | Ponto |
|---|---|
| 1955 · Missão Link | Link contratado em 1954 (CENAP em 1955) |
| 2001 · P-36 | Afundou em 20/3, explosões em 15/3; frase sobre FPSO sem fonte |
| 2007 · Tupi | Lula ⇄ Tupi: nomes conforme o período |
| 2016 · PPI | Carga de GNL dos EUA desvia o assunto da parada |
| 2023 · Pelotas | Parágrafo da Brava repete outra parada e não se relaciona com Pelotas |

## Termos novos sugeridos para o glossário
Plataforma continental · Etanol anidro × hidratado · Árvore de natal molhada · Take-or-pay · Óleo leve × pesado (grau API) · Óleo-custo e óleo-lucro · Recuperação secundária

## Próximo passo
Depois da sua revisão, aplico em `capitulos.js` (preservando `t`, `hl`, `ch` e `v`), adiciono os termos ao `GLOSS` de `data.js` e confiro no navegador se os textos mais longos cabem no painel sem esconder o "Observe".
