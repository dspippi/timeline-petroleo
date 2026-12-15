/* atlas-shared/flags.js — mapa compartilhado de bandeiras SVG (/atlas-shared/flags/*.svg)
   Usado por todos os atlas (Brasil, Rússia e futuros países), desktop e mobile. */
(function () {
  var BASE = "../atlas-shared/flags/";
  var MAP = {
    "Afeganistão": "af", "Albânia": "al", "Alemanha": "de", "Alemanha Ocidental": "de", "Alemanha Oriental": "de",
    "Angola": "ao", "Arábia Saudita": "sa", "Argélia": "dz", "Argentina": "ar", "Armênia": "am",
    "Áustria": "at", "Belarus": "by", "Bielorrússia": "by", "Bélgica": "be", "Bolívia": "bo",
    "Brasil": "br", "Bulgária": "bg", "Canadá": "ca", "Catar": "qa", "Kuwait": "kw", "Omã": "om", "Bahrein": "bh", "Cazaquistão": "kz",
    "Chile": "cl", "China": "cn", "Colômbia": "co", "Coreia do Sul": "kr", "Cuba": "cu",
    "Dinamarca": "dk", "Egito": "eg", "Emirados Árabes": "ae", "Emirados Árabes Unidos": "ae",
    "Eslováquia": "sk", "Espanha": "es", "Estados Unidos": "us", "EUA": "us", "Estônia": "ee",
    "Finlândia": "fi", "França": "fr", "Geórgia": "ge", "Grécia": "gr", "Guiana": "gy",
    "Holanda": "nl", "Hungria": "hu", "Império Otomano": "tr", "Império Qing": "cn", "Índia": "in", "Irã": "ir", "Iraque": "iq", "Itália": "it", "Iugoslávia": "rs",
    "Japão": "jp", "Letônia": "lv", "Líbia": "ly", "Lituânia": "lt", "Malásia": "my", "Marrocos": "ma",
    "México": "mx", "Moldávia": "md", "Mongólia": "mn", "Nigéria": "ng", "Noruega": "no",
    "Países Baixos": "nl", "Paraguai": "py", "Pérsia": "ir", "Peru": "pe", "Polônia": "pl", "Portugal": "pt",
    "Quirguistão": "kg", "Reino Unido": "gb", "República Tcheca": "cz", "Tchéquia": "cz",
    "Tchecoslováquia": "cz", "Romênia": "ro", "Rússia": "ru", "Sérvia": "rs", "Singapura": "sg",
    "Suécia": "se", "Suíça": "ch", "Suriname": "sr", "Taiwan": "tw", "Tajiquistão": "tj",
    "Trinidad e Tobago": "tt", "Tunísia": "tn", "Turcomenistão": "tm", "Turquia": "tr",
    "Ucrânia": "ua", "Uruguai": "uy", "Uzbequistão": "uz", "Venezuela": "ve",
    "Tailândia": "th", "África do Sul": "za", "Filipinas": "ph", "Paquistão": "pk", "Indonésia": "id", "Austrália": "au", "Sri Lanka": "lk", "Nova Zelândia": "nz", "Vietnã": "vn", "Iêmen": "ye", "Coreia do Norte": "kp", "Bangladesh": "bd", "Azerbaijão": "az", "Hong Kong": "hk", "Tanzânia": "tz", "Moçambique": "mz", "Mianmar": "mm", "Brunei": "bn"
  };
  window.FLAG_MAP = MAP;
  window.flagSrc = function (cc) { return cc ? BASE + cc + ".svg" : ""; };
  window.flagImg = function (name, cls) {
    var k = String(name || "").replace(/\s*\(.*\)\s*$/, "").trim();
    var cc = MAP[k];
    return cc ? '<img class="' + (cls || "tc-fl") + '" src="' + BASE + cc + '.svg" alt="" loading="lazy" onerror="this.style.display=\'none\'">' : "";
  };
})();
