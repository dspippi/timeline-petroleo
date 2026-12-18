/* GERADO por scripts/build-fontes.mjs a partir de data/canonical/registry.json. Não edite. Tabela "fonte usada em cada situação" das páginas dados.html. */
window.FONTES_SITUACAO={
 "atualizado": "2026-12-18",
 "bases": [
  "Energy Institute Statistical Review 2026",
  "CEPII BACI 202601",
  "JODI-Oil Extended Primary (baixado em 15/12/2026)",
  "EIA (preços diários, baixado em 15/12/2026)",
  "ANP dados abertos (baixado em 15/12/2026)",
  "Global Energy Monitor GOIT 2026-06 e GGIT 2026-10",
  "University of Delaware Air Temperature & Precipitation v5.01, normais 1981–2010 (NOAA PSL, baixado em 18/12/2026)",
  "Placas PB2002 (Bird 2003), USGS Earthquake Catalog, Smithsonian GVP e Natural Earth (baixados em 18/12/2026)",
  "RESOLVE Ecoregions 2017, NSIDC Sea Ice Index G02135 v4 e Marine Regions Maritime Boundaries v12 (baixados em 18/12/2026)"
 ],
 "linhas": [
  {
   "situacao": "Produção de petróleo e gás por país, 1965 (petróleo) e 1970 (gás) a 2025",
   "fonte": "Energy Institute, Statistical Review 2026",
   "validacao": "JODI (mensal, 2002 em diante)",
   "estado": "Em uso",
   "nivel": "Oficial"
  },
  {
   "situacao": "Produção antes de 1965 (petróleo) e 1970 (gás)",
   "fonte": "The Shift Data Portal (convertido de Mtep); EIA e Census nos EUA; IBGE e Petrobras no Brasil",
   "validacao": "—",
   "estado": "Em uso, com aviso de quebra de série; Brasil e Rússia antes de 1970 ainda divergem entre atlas e Mundo",
   "nivel": "Oficial, histórico misto"
  },
  {
   "situacao": "Produção de 2026",
   "fonte": "Projeção rotulada (EIA STEO, ANP, OPEP); sem cópia do ano anterior",
   "validacao": "—",
   "estado": "Em uso",
   "nivel": "Estimativa"
  },
  {
   "situacao": "Preço do petróleo, média anual",
   "fonte": "Energy Institute até 1986; EIA Brent spot desde maio de 1987",
   "validacao": "—",
   "estado": "Em uso",
   "nivel": "Oficial"
  },
  {
   "situacao": "Preço do petróleo, mensal e diário (Brent, WTI)",
   "fonte": "EIA",
   "validacao": "Energy Institute (anual)",
   "estado": "Em uso (mensal); diário adotado, migração pendente",
   "nivel": "Oficial"
  },
  {
   "situacao": "Preço do gás natural",
   "fonte": "Energy Institute (TTF, JKM) e EIA (Henry Hub)",
   "validacao": "—",
   "estado": "Em uso parcial; FMI/FRED 1992–2015 a substituir",
   "nivel": "Oficial"
  },
  {
   "situacao": "Comércio entre países, 1995–2024",
   "fonte": "CEPII BACI, versão 202601 (HS 2709 bruto, 2710 derivados, 2711 gás)",
   "validacao": "Energy Institute (por região) e JODI; alerta acima de 15% de divergência",
   "estado": "Adotada; migração pendente (hoje estimativas do atlas e UN Comtrade no Oriente Médio)",
   "nivel": "Oficial, espelho"
  },
  {
   "situacao": "Comércio em 2025",
   "fonte": "Energy Institute, por região de destino",
   "validacao": "—",
   "estado": "Adotada; migração pendente",
   "nivel": "Oficial"
  },
  {
   "situacao": "Brasil: produção e comércio detalhados",
   "fonte": "ANP, dados abertos",
   "validacao": "Energy Institute",
   "estado": "Em uso parcial",
   "nivel": "Oficial"
  },
  {
   "situacao": "Dutos e terminais de GNL: capacidade e traçado",
   "fonte": "Global Energy Monitor (GOIT jun/2026, GGIT out/2026)",
   "validacao": "—",
   "estado": "Adotada; fluxos médios anuais continuam estimados",
   "nivel": "Oficial (capacidade); estimativa (fluxo)"
  },
  {
   "situacao": "Produção por bacia, campo e empresa fora do Brasil e dos EUA",
   "fonte": "Relatórios anuais das operadoras e das estatais",
   "validacao": "—",
   "estado": "Em uso",
   "nivel": "Estimativa, interpolada entre âncoras"
  },
  {
   "situacao": "Câmbio",
   "fonte": "Banco Central do Brasil, OECD e FMI; série única a definir",
   "validacao": "—",
   "estado": "Pendente",
   "nivel": "Oficial / estimativa"
  },
  {
   "situacao": "Atlas Geográfico: placas tectônicas",
   "fonte": "Bird (2003), modelo PB2002 (GeoJSON de fraxen/tectonicplates)",
   "validacao": "—",
   "estado": "Em uso",
   "nivel": "Oficial (modelo publicado)"
  },
  {
   "situacao": "Atlas Geográfico: terremotos de magnitude 6,5 ou mais, 1900 a 2026",
   "fonte": "USGS Earthquake Catalog (consulta de 18/12/2026); catálogo antigo menos completo antes de 1960",
   "validacao": "—",
   "estado": "Em uso",
   "nivel": "Oficial"
  },
  {
   "situacao": "Atlas Geográfico: vulcões do Holoceno",
   "fonte": "Smithsonian Institution, Global Volcanism Program, Volcanoes of the World",
   "validacao": "—",
   "estado": "Em uso",
   "nivel": "Oficial"
  },
  {
   "situacao": "Atlas Geográfico: geleiras, portos e cidades com 1 milhão ou mais",
   "fonte": "Natural Earth (50m geleiras; 10m portos e localidades), domínio público",
   "validacao": "—",
   "estado": "Em uso",
   "nivel": "Referência"
  },
  {
   "situacao": "Atlas Geográfico: temperatura e chuva médias de cada mês e tipo de clima (Köppen)",
   "fonte": "University of Delaware Air Temperature & Precipitation v5.01 (NOAA PSL), médias de 1981–2010, grade de 0,5°; tipo de clima calculado pelos critérios de Peel et al. (2007)",
   "validacao": "—",
   "estado": "Em uso",
   "nivel": "Oficial (normal climatológica); Köppen calculado"
  },
  {
   "situacao": "Atlas Geográfico: biomas do mundo",
   "fonte": "RESOLVE Ecoregions 2017 (Dinerstein et al., 2017, BioScience), CC BY 4.0, rasterizado em grade de 0,1°",
   "validacao": "—",
   "estado": "Em uso",
   "nivel": "Oficial (base científica publicada)"
  },
  {
   "situacao": "Atlas Geográfico: borda mediana do gelo marinho por mês",
   "fonte": "NSIDC Sea Ice Index G02135 v4 (Fetterer et al.), mediana 1981–2010, concentração ≥ 15%",
   "validacao": "—",
   "estado": "Em uso",
   "nivel": "Oficial"
  },
  {
   "situacao": "Atlas Geográfico: zonas econômicas exclusivas e disputas marítimas",
   "fonte": "Marine Regions (VLIZ), Maritime Boundaries v12, CC BY 4.0; linhas simplificadas a 0,03°",
   "validacao": "—",
   "estado": "Em uso",
   "nivel": "Oficial (compilação de terceiro)"
  },
  {
   "situacao": "Atlas Geográfico: luzes noturnas",
   "fonte": "NASA GIBS, VIIRS Black Marble (2016), servido por mosaicos da NASA em tempo de uso",
   "validacao": "—",
   "estado": "Em uso",
   "nivel": "Oficial"
  },
  {
   "situacao": "Atlas Geográfico: correntes oceânicas, rotas marítimas e monções",
   "fonte": "Traçados esquemáticos desenhados pelo atlas, sem arquivo de dados; só ilustram o caminho geral",
   "validacao": "—",
   "estado": "Em uso",
   "nivel": "Estimativa do atlas"
  },
  {
   "situacao": "Eventos da timeline",
   "fonte": "Link da Wikipedia por evento; fonte por evento a registrar",
   "validacao": "—",
   "estado": "Pendente",
   "nivel": "Referência"
  }
 ],
 "lacunas": "Não há fonte pública na base para: fluxo médio anual de dutos (o GEM dá capacidade), produção por campo e empresa fora do Brasil e dos EUA, e comércio por país antes de 1995 (estimativa rotulada). Reservas: decisão adiada.",
 "series": {
  "brasil": {
   "OIL": "Produção de petróleo (kbpd)",
   "GAS": "Produção de gás (Mm³/d)",
   "BIOFUELS": "Biocombustíveis (kboed)",
   "PRICE": "Preço do petróleo (US$/barril)",
   "FX": "Câmbio (R$/US$)",
   "FX94": "Câmbio de 1994 (jul–dez) (R$/US$)",
   "GASEU": "Gás Europa (US$/MMBtu)",
   "JKM": "GNL Ásia (JKM) (US$/MMBtu)",
   "TTOTO": "Exportação total de petróleo (kbpd)",
   "TTOTG": "Exportação total de gás (bcm/ano)",
   "COMP": "Produção por empresa (kbpd)",
   "BAS": "Produção por bacia (kbpd e Mm³/d)",
   "FLD": "Produção por campo (kbpd e Mm³/d)",
   "BASG": "Produção de gás por bacia (Mm³/d)",
   "FLDG": "Produção de gás por campo (Mm³/d)",
   "WORLD": "Produção mundial e por país (kbpd e Mm³/d)",
   "TPAIS": "Divisão do comércio por país (kbpd e Mm³/d)"
  },
  "eua": {
   "OIL": "Produção de petróleo (kbpd)",
   "GAS": "Produção de gás (Mm³/d)",
   "BIOFUELS": "Biocombustíveis (kboed)",
   "PRICE": "Preço do petróleo (US$/barril)",
   "GASHH": "Gás Henry Hub (US$/MMBtu)",
   "GASEU": "Gás Europa (US$/MMBtu)",
   "JKM": "GNL Ásia (JKM) (US$/MMBtu)",
   "TTOTO": "Exportação total de petróleo (kbpd)",
   "TTOTG": "Exportação total de gás (bcm/ano)",
   "COMP": "Produção por empresa (kbpd)",
   "BAS": "Produção por bacia (kbpd e Mm³/d)",
   "BAS:g:Apalaches (Marcellus / Utica)": "Produção de gás, Apalaches (Marcellus / Utica) (Mm³/d)",
   "BAS:o:Apalaches (Marcellus / Utica)": "Produção de petróleo, Apalaches (Marcellus / Utica) (kbpd)",
   "BAS:g:Haynesville": "Produção de gás, Haynesville (Mm³/d)",
   "BAS:o:Haynesville": "Produção de petróleo, Haynesville (kbpd)",
   "BAS:g:Permian (Midland / Delaware)": "Produção de gás, Permian (Midland / Delaware) (Mm³/d)",
   "BAS:o:Permian (Midland / Delaware)": "Produção de petróleo, Permian (Midland / Delaware) (kbpd)",
   "BAS:g:Eagle Ford": "Produção de gás, Eagle Ford (Mm³/d)",
   "BAS:o:Eagle Ford": "Produção de petróleo, Eagle Ford (kbpd)",
   "BAS:g:Williston (Bakken)": "Produção de gás, Williston (Bakken) (Mm³/d)",
   "BAS:o:Williston (Bakken)": "Produção de petróleo, Williston (Bakken) (kbpd)",
   "BAS:g:Anadarko / Mid-Continent": "Produção de gás, Anadarko / Mid-Continent (Mm³/d)",
   "BAS:o:Anadarko / Mid-Continent": "Produção de petróleo, Anadarko / Mid-Continent (kbpd)",
   "BAS:g:Denver–Julesburg / Niobrara": "Produção de gás, Denver–Julesburg / Niobrara (Mm³/d)",
   "BAS:o:Denver–Julesburg / Niobrara": "Produção de petróleo, Denver–Julesburg / Niobrara (kbpd)",
   "BAS:o:Golfo do México (Offshore)": "Produção de petróleo, Golfo do México (Offshore) (kbpd)",
   "BAS:g:Golfo do México (Offshore)": "Produção de gás, Golfo do México (Offshore) (Mm³/d)",
   "BAS:o:North Slope (Alasca)": "Produção de petróleo, North Slope (Alasca) (kbpd)",
   "BAS:o:Califórnia (San Joaquin / LA)": "Produção de petróleo, Califórnia (San Joaquin / LA) (kbpd)",
   "BAS:g:Califórnia (San Joaquin / LA)": "Produção de gás, Califórnia (San Joaquin / LA) (Mm³/d)",
   "FLD": "Produção por campo (kbpd e Mm³/d)",
   "WORLD": "Produção mundial e por país (kbpd e Mm³/d)",
   "TPAIS": "Divisão do comércio por país (kbpd e Mm³/d)"
  },
  "oriente-medio": {
   "OIL": "Produção de petróleo (kbpd)",
   "GAS": "Produção de gás (Mm³/d)",
   "PRICE": "Preço do petróleo (US$/barril)",
   "FX": "Câmbio (moeda local por US$)",
   "GASEU": "Gás Europa (US$/MMBtu)",
   "JKM": "GNL Ásia (JKM) (US$/MMBtu)",
   "TTOTO": "Exportação total de petróleo (kbpd)",
   "TTOTG": "Exportação total de gás (bcm/ano)",
   "COMP": "Produção por empresa (kbpd)",
   "BAS": "Produção por bacia (kbpd e Mm³/d)",
   "FLD": "Produção por campo (kbpd e Mm³/d)",
   "WORLD": "Produção mundial e por país (kbpd e Mm³/d)",
   "TPAIS": "Divisão do comércio por país (kbpd e Mm³/d)"
  },
  "russia": {
   "OIL": "Produção de petróleo (kbpd)",
   "OILT": "Produção de petróleo, Império/URSS (kbpd)",
   "GAS": "Produção de gás (Mm³/d)",
   "GAST": "Produção de gás, URSS (Mm³/d)",
   "PRICE": "Preço do petróleo (US$/barril)",
   "FX": "Câmbio (rublos por US$)",
   "GASEU": "Gás Europa (US$/MMBtu)",
   "JKM": "GNL Ásia (JKM) (US$/MMBtu)",
   "TTOTO": "Exportação total de petróleo (kbpd)",
   "TTOTG": "Exportação total de gás (bcm/ano)",
   "COMP": "Produção por empresa (kbpd)",
   "BAS": "Produção por bacia (kbpd e Mm³/d)",
   "FLD": "Produção por campo (kbpd e Mm³/d)",
   "WORLD": "Produção mundial e por país (kbpd e Mm³/d)",
   "TPAIS": "Divisão do comércio por país (kbpd e Mm³/d)"
  }
 }
};
