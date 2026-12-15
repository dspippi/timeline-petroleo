/* Avisos de mudança de fonte nas séries de produção (auditoria 2026-12, item C2). Lido por chart_style.js (ChartStyle.breaks).
   Cada aviso: s = série ("oil", "gas", "oilT", "gasT"), y = primeiro ano da nova fonte, t = texto do tooltip.
   Ao mudar o intervalo de uma série em fontes.js (SERIES_SRC), atualize aqui. */
window.CHART_BREAKS=(function(){
 var T_EI_OIL="Energy Institute (bruto, condensado e LGN)",T_EI_GAS="Energy Institute (produção comercializada)";
 var B={
  brasil:[
   {s:"oil",y:1953,t:"Mudança de fonte em 1953: até 1952, IBGE (extração na Bahia); desde 1953, Petrobras."},
   {s:"oil",y:1965,t:"Mudança de fonte em 1965: até 1964, ANP/Petrobras (só petróleo bruto); desde 1965, "+T_EI_OIL+". Parte do salto é efeito da troca."},
   {s:"gas",y:1970,t:"Mudança de fonte em 1970: até 1969, estimativa ANP/Petrobras; desde 1970, "+T_EI_GAS+"."}],
  eua:[
   {s:"oil",y:1920,t:"Mudança de fonte em 1920: até 1919, US Census; desde 1920, EIA."},
   {s:"oil",y:1965,t:"Mudança de fonte em 1965: até 1964, EIA (só petróleo bruto); desde 1965, "+T_EI_OIL+". Quebra de série: o salto de 7.562 para 9.014 kbpd (+19%) vem sobretudo da entrada dos LGN e não mede alta real da produção."},
   {s:"gas",y:1970,t:"Mudança de fonte em 1970: até 1969, EIA (retirada bruta, conceito mais amplo); desde 1970, "+T_EI_GAS+". Quebra de série: a queda de 1.740 para 1.566 Mm³/d (−10%) é efeito da troca e não mede queda real da produção."}],
  russia:[
   {s:"oil",y:1985,t:"Mudança de fonte em 1985: até 1984, RSFSR, a república russa dentro da URSS (anuários, convertido de toneladas; o total da URSS é a linha própria); desde 1985, "+T_EI_OIL+"."},
   {s:"gas",y:1985,t:"Mudança de fonte em 1985: até 1984, RSFSR, a república russa dentro da URSS (anuários; o total da URSS é a linha própria); desde 1985, "+T_EI_GAS+"."},
   {s:"oilT",y:1965,t:"Mudança de fonte em 1965: até 1964, anuários soviéticos (convertidos de toneladas); desde 1965, "+T_EI_OIL+" (URSS)."},
   {s:"gasT",y:1970,t:"Mudança de fonte em 1970: até 1969, anuários soviéticos; desde 1970, "+T_EI_GAS+" (URSS)."}],
  "oriente-medio":[
   {s:"oil",y:1965,t:"Mudança de fonte em 1965: até 1964, The Shift Data Portal (convertido de Mtep); desde 1965, "+T_EI_OIL+". Parte do salto é efeito da troca."},
   {s:"gas",y:1970,t:"Mudança de fonte em 1970: até 1969, estimativa; desde 1970, "+T_EI_GAS+"."}]
 };
 var id=(location.pathname.match(/atlas-(brasil|eua|russia|oriente-medio)/)||[])[1];
 return {all:B,
  // avisos das séries visíveis: on = {oil:true,gas:false,...}
  get:function(on){return ((B[id]||[]).filter(function(k){return on[k.s];}));}};
})();
