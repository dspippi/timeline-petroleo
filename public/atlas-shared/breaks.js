/* GERADO por scripts/build-fontes.mjs a partir de data/canonical/registry.json (campo "quebras"). Não edite.
   Avisos de mudança de fonte nas séries de produção. Lido por chart_style.js (ChartStyle.breaks) e pelo ⓘ do celular.
   Cada aviso: s = série ("oil", "gas", "oilT", "gasT"), y = primeiro ano da nova fonte, t = texto do tooltip. */
window.CHART_BREAKS=(function(){
 var B={
  "brasil":[
   {"s":"oil","y":1953,"t":"Mudança de fonte em 1953: até 1952, IBGE (extração na Bahia); desde 1953, Petrobras."},
   {"s":"oil","y":1965,"t":"Mudança de fonte em 1965: até 1964, ANP/Petrobras (só petróleo bruto); desde 1965, Energy Institute (bruto, condensado e LGN). Parte do salto é efeito da troca."},
   {"s":"gas","y":1970,"t":"Mudança de fonte em 1970: até 1969, estimativa ANP/Petrobras; desde 1970, Energy Institute (produção comercializada)."}],
  "eua":[
   {"s":"oil","y":1920,"t":"Mudança de fonte em 1920: até 1919, US Census; desde 1920, EIA."},
   {"s":"oil","y":1965,"t":"Mudança de fonte em 1965: até 1964, EIA (só petróleo bruto); desde 1965, Energy Institute (bruto, condensado e LGN). Quebra de série: o salto de 7.562 para 9.014 kbpd (+19%) vem sobretudo da entrada dos LGN e não mede alta real da produção."},
   {"s":"gas","y":1970,"t":"Mudança de fonte em 1970: até 1969, EIA (retirada bruta, conceito mais amplo); desde 1970, Energy Institute (produção comercializada). Quebra de série: a queda de 1.740 para 1.566 Mm³/d (−10%) é efeito da troca e não mede queda real da produção."}],
  "oriente-medio":[
   {"s":"oil","y":1965,"t":"Mudança de fonte em 1965: até 1964, The Shift Data Portal (convertido de Mtep); desde 1965, Energy Institute (bruto, condensado e LGN). Parte do salto é efeito da troca."},
   {"s":"gas","y":1970,"t":"Mudança de fonte em 1970: até 1969, The Shift Data Portal (convertido de Mtep, tratado como estimativa); desde 1970, Energy Institute (produção comercializada)."}],
  "russia":[
   {"s":"oil","y":1985,"t":"Mudança de fonte em 1985: até 1984, RSFSR, a república russa dentro da URSS (anuários, convertido de toneladas; o total da URSS é a linha própria); desde 1985, Energy Institute (bruto, condensado e LGN)."},
   {"s":"gas","y":1985,"t":"Mudança de fonte em 1985: até 1984, RSFSR, a república russa dentro da URSS (anuários; o total da URSS é a linha própria); desde 1985, Energy Institute (produção comercializada)."},
   {"s":"oilT","y":1965,"t":"Mudança de fonte em 1965: até 1964, anuários soviéticos (convertidos de toneladas); desde 1965, Energy Institute (bruto, condensado e LGN) (URSS)."},
   {"s":"gasT","y":1970,"t":"Mudança de fonte em 1970: até 1969, anuários soviéticos; desde 1970, Energy Institute (produção comercializada) (URSS)."}]
 };
 var id=(location.pathname.match(/atlas-(brasil|eua|russia|oriente-medio)/)||[])[1];
 return {all:B,
  // avisos das séries visíveis: on = {oil:true,gas:false,...}
  get:function(on){return ((B[id]||[]).filter(function(k){return on[k.s];}));}};
})();
