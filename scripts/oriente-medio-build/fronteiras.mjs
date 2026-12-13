// Gera public/atlas-oriente-medio/fronteiras.json (fronteiras históricas da região, 1299–1991).
// Quem governa cada lugar em cada ano: Cliopatria, Seshat Global History Databank (CC BY 4.0)
//   https://github.com/Seshat-Global-History-Databank/cliopatria  (baixe cliopatria.geojson.zip e descompacte)
// Desenho das linhas: Natural Earth 1:10m (domínio público), províncias (admin-1)
//   https://github.com/nvkelso/natural-earth-vector/tree/master/geojson  (ne_10m_admin_1_states_provinces.geojson)
// A Cliopatria tem um ponto a cada ~40 km; as províncias do Natural Earth, a cada ~3,5 km. Cada província é uma
// peça: se um Estado a cobre (sobra só uma faixa fina, efeito do traçado grosseiro), entra a província inteira,
// com o contorno detalhado; se dois Estados a dividem de fato, ela é cortada pela linha da Cliopatria.
// Nenhum território fica sem nome: onde a fonte não tem Estado entram povos em traçado esquemático (COMPLEMENTO).
// Leva cerca de 15 minutos.
// Uso: npm i --no-save polygon-clipping topojson-server
//      node --max-old-space-size=8192 scripts/oriente-medio-build/fronteiras.mjs cliopatria.geojson ne_10m_admin_1_states_provinces.geojson ne_10m_admin_0_countries.geojson
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(import.meta.url);
const topojson = require(path.join(ROOT, "public/atlas-shared/vendor/topojson-client.min.js"));
const pc = require("polygon-clipping");
const { topology } = require("topojson-server");
import { NOMES_MUNDO, POVOS_MUNDO } from "./nomes_mundo.mjs";
// --puro: piloto só com a Cliopatria (sem províncias, sem povos complementares); grava fronteiras_clio.json
const PURO = process.argv.includes("--puro");
const src = process.argv[2], srcNE = process.argv[3], srcNE0 = process.argv[4];
if (!src || (!PURO && (!srcNE || !srcNE0))) throw new Error("informe cliopatria.geojson, ne_10m_admin_1_states_provinces.geojson e ne_10m_admin_0_countries.geojson");

const BOX = [-180, -58, 180, 84]; // o mundo inteiro (sem a Antártida): nada de mapa-base, para não haver emenda
const NUCLEO = [22, 10, 70, 44]; // países que tocam o núcleo entram província por província; os demais, inteiros e simplificados
const Y0 = 1299, Y1 = 1991;
const PROT = new Set(["sa", "ir"]); // protagonistas: preenchidos e com o nome grande, como a Rússia no atlas da Rússia

// ---------- nomes em português: nome na fonte -> [nome, cor, país do atlas] ----------
const OTOMANO = "#a0703c", PERSA = "#c0504d", SAUDITA = "#2e8b57", ARABE = "#8a9a2b", BRIT = "#c76b98",
  FRANCA = "#3f6fb5", RUSSIA = "#8c6bb1", OUTRO = "#7f8c8d", CASA = "#d08a2e";
const N = {
  "Ottoman Empire": ["Império Otomano", OTOMANO], "Republic of Turkey": ["Turquia", OTOMANO],
  "Safavid Dynasty": ["Império Safávida", PERSA, "ir"], "Afsharid Iran": ["Irã afshárida", PERSA, "ir"], "Zand Dynasty": ["Pérsia (Zand)", PERSA, "ir"],
  "Qajar Dynasty": ["Pérsia (Qajar)", PERSA, "ir"], "Pahlavi Dynasty": ["Irã (Pahlavi)", PERSA, "ir"], "Islamic Republic of Iran": ["Irã", PERSA, "ir"],
  "Emirate of Diriyah": ["Emirado de Diriyah (1º Estado saudita)", SAUDITA, "sa"], "Emirate of Nejd": ["Emirado de Negede", SAUDITA, "sa"],
  "Third Saudi State": ["Negede (Ibn Saud)", SAUDITA, "sa"], "Kingdom of Hejaz and Nejd": ["Hejaz e Negede", SAUDITA, "sa"], "Kingdom of Saudi Arabia": ["Arábia Saudita", SAUDITA, "sa"],
  "Kingdom of Hejaz": ["Reino do Hejaz", CASA], "Emirate of Jabal Shammar": ["Jabal Shammar (Al Rashid)", CASA], "Emirate of Asir": ["Emirado de Asir", ARABE],
  "Kingdom of Iraq": ["Iraque", CASA, "iq"], "Iraqi Republic": ["Iraque", CASA, "iq"],
  "Emirate of Kuwait": ["Kuwait", "#2471a3", "kw"], "State of Kuwait": ["Kuwait", "#2471a3", "kw"],
  "Trucial States": ["Estados da Trégua", "#7d3c98", "ae"], "United Arab Emirates": ["Emirados Árabes", "#7d3c98", "ae"],
  "Qatar Dynasty": ["Catar", "#8e2442", "qa"], Qatar: ["Catar", "#8e2442", "qa"], "State of Qatar": ["Catar", "#8e2442", "qa"],
  "House of Khalifa": ["Bahrein (Al Khalifa)", "#566573", "bh"], Bahrain: ["Bahrein", "#566573", "bh"], "Kingdom of Bahrain": ["Bahrein", "#566573", "bh"],
  "Sultanate of Oman": ["Omã", "#117a65", "om"], "Sultanate of Muscat and Oman": ["Mascate e Omã", "#117a65", "om"], "Imamate of Oman": ["Imamato de Omã", "#4aa08c", "om"],
  "Yarubid Dynasty": ["Omã (Yaruba)", "#117a65", "om"], "Nabhani Dynasty": ["Omã (Nabhani)", "#117a65", "om"], "Omani Slave Coast": ["Domínios de Omã", "#117a65", "om"],
  "Kingdom of Jordan": ["Jordânia", CASA], "State of Israel": ["Israel", "#5d8aa8"], Lebanon: ["Líbano", FRANCA],
  "Second Syrian Republic": ["Síria", "#6c8ebf"], "Republic of Syria": ["Síria", "#6c8ebf"], "Syrian Arab Republic": ["Síria", "#6c8ebf"],
  "French Mandate for Syria and Lebanon": ["Síria e Líbano (mandato francês)", FRANCA],
  "British Empire": ["Reino Unido", BRIT], "British Africa": ["Reino Unido", BRIT], "British Colonial Empire": ["Reino Unido", BRIT], "British Raj": ["Índia Britânica", BRIT], "British East India Company": ["Companhia das Índias", BRIT],
  "Muhammad Ali Dynasty": ["Egito (Muhammad Ali)", "#c9a227"], "Khedivate of Egypt": ["Quedivato do Egito", "#c9a227"], "Kingdom of Egypt": ["Egito", "#c9a227"],
  "Republic of Egypt": ["Egito", "#c9a227"], "Arab Republic of Egypt": ["Egito", "#c9a227"], "United Arab Republic": ["República Árabe Unida", "#c9a227"], "Arab Federation": ["Federação Árabe", CASA],
  "Mamluk Sultanate": ["Sultanato Mameluco", "#c9a227"],
  "Kingdom of Yemen": ["Iêmen", ARABE], "Imamate of Yemen": ["Imamato do Iêmen", ARABE], "Yemen Arab Republic": ["Iêmen do Norte", ARABE],
  "People's Democratic Republic of Yemen": ["Iêmen do Sul", "#b5651d"], "Republic of Yemen": ["Iêmen", ARABE], Qasimids: ["Iêmen (Qasimidas)", ARABE],
  "Rasulid Dynasty": ["Iêmen (Rasulidas)", ARABE], "Tahirid Sultanate": ["Iêmen (Tahiridas)", ARABE],
  "Bani Khalid Emirate": ["Bani Khalid", ARABE], Jabrids: ["Jabridas", ARABE], "Jarwanid Dynasty": ["Jarwanidas", ARABE], Usfurids: ["Usfuridas", ARABE],
  Ilkhanate: ["Ilcanato", PERSA], "Timurid Empire": ["Império Timúrida", "#8e7cc3"], "Jalayirid Sultanate": ["Jalayridas", CASA], "Qara Qoyunlu": ["Qara Qoyunlu", CASA],
  "Aq Qoyunlu": ["Aq Qoyunlu", "#b9770e"], Injuids: ["Injuidas", OUTRO], Muzaffarids: ["Muzafáridas", "#b9770e"], Chobanids: ["Chobânidas", OUTRO], Kartids: ["Cártidas", OUTRO], Sarbadars: ["Sarbadares", OUTRO],
  "Hotaki Dynasty": ["Hotakis", OUTRO], "Durrani Empire": ["Império Durrani", OUTRO], "Durrani Dynasty": ["Afeganistão", OUTRO], "Emirate of Afghanistan": ["Afeganistão", OUTRO],
  "Kingdom of Afghanistan": ["Afeganistão", OUTRO], "Republic of Afghanistan": ["Afeganistão", OUTRO], Afghanistan: ["Afeganistão", OUTRO], "Afghanistan Mujahideen": ["Mujahidin afegãos", "#999999"],
  "Russian Empire": ["Império Russo", RUSSIA], "Russian Republic": ["Rússia", RUSSIA], "Russian State": ["Rússia", RUSSIA],
  "Republics of the Soviet Union": ["Repúblicas soviéticas", RUSSIA], "Union of Soviet Socialist Republics": ["URSS", RUSSIA],
  "Khanate of Khiva": ["Canato de Khiva", "#76a5af"], "Khanate of Bukhara": ["Canato de Bukhara", "#a2c4c9"], "Emirate of Bukhara": ["Emirado de Bukhara", "#a2c4c9"],
  "Khanate of Kokand": ["Canato de Kokand", "#6aa84f"], "Kazakh Khanate": ["Canato Cazaque", "#93c47d"], Shaybanids: ["Xaibânidas", "#93c47d"],
  "Golden Horde": ["Horda Dourada", "#76a5af"], "Chagatai Khanate": ["Canato de Chagatai", "#a2c4c9"], "Blue Horde": ["Horda Azul", "#76a5af"], "White Horde": ["Horda Branca", "#a2c4c9"], "Nogai Horde": ["Horda Nogai", "#93c47d"],
  "Delhi Sultanate": ["Sultanato de Délhi", OUTRO], "Khalji Dynasty": ["Sultanato de Délhi", OUTRO], "Tughlaq Dynasty": ["Sultanato de Délhi", OUTRO], "Mughal Empire": ["Império Mogol", "#a64d79"],
  "Sind-Samma Dynasty": ["Sinde", OUTRO], "Talpur Dynasty": ["Sinde (Talpur)", OUTRO],
  "Funj Sultanate": ["Sultanato Funj", OUTRO], "Sultanate of Darfur": ["Darfur", OUTRO], "Mahdist State": ["Estado Mahdista", "#6aa84f"], "Republic of Sudan": ["Sudão", OUTRO],
  "Ethiopian Empire": ["Etiópia", "#6aa84f"], Ethiopia: ["Etiópia", "#6aa84f"], "Ifat Sultanate": ["Ifat", OUTRO], "Adal Sultanate": ["Adal", OUTRO], Makuria: ["Macúria", OUTRO], "Makuria Kingdom": ["Macúria", OUTRO], Alodia: ["Alódia", OUTRO],
  "Majeerteen Sultanate": ["Majeerteen", OUTRO], "Federal Republic of Somalia": ["Somália", OUTRO], "Republic of Djibouti": ["Djibouti", OUTRO], "Republic of Chad": ["Chade", OUTRO],
  "Byzantine Empire": ["Império Bizantino", "#8e44ad"], "Empire of Trebizond": ["Trebizonda", "#8e44ad"], "Sultanate of Rum": ["Sultanato de Rum", OUTRO],
  "Armenian Kingdom of Cilicia": ["Armênia Cilícia", OUTRO], "Beylik of Karaman": ["Caramanidas", CASA], "Beylik of Dulkadir": ["Dulcádiros", OUTRO], "Ramadanid Emirate": ["Ramazânidas", OUTRO],
  "Beylik of Aydin": ["Aydin", OUTRO], "Beylik of Karasi": ["Karasi", OUTRO], "Beylik of Hamid": ["Hamid", OUTRO], "Beylik of Sinop": ["Sinop", OUTRO], Eshrefids: ["Eshrefidas", OUTRO],
  Germiyanids: ["Germiyan", OUTRO], Kastamonu: ["Kastamonu", OUTRO], "Beylik of Menteshe": ["Menteshe", OUTRO], "Beylik of Isfendiyar": ["Isfendiyar", OUTRO], "Ahi Republic": ["República Ahi", OUTRO],
  "Beylik of Saruhan": ["Saruhan", OUTRO], "Beylik of Teke": ["Teke", OUTRO],
  "Kingdom of Georgia": ["Geórgia", OUTRO], "Kingdom of Imereti": ["Imerécia", OUTRO], "Principality of Abkhazia": ["Abcásia", OUTRO], "Samtskhe-Saatabago": ["Samtskhe", OUTRO],
  "Kingdom of Kartli": ["Cártlia", OUTRO], "Principality of Mingrelia": ["Mingrélia", OUTRO], "Kingdom of Kakheti": ["Caquécia", OUTRO], "Principality of Guria": ["Gúria", OUTRO],
  "Kingdom of Kartli-Kakheti": ["Cártlia-Caquécia", OUTRO], "Principality of Svaneti": ["Suanécia", OUTRO], Shirvan: ["Shirvan", OUTRO], "Khanates of the Caucasus": ["Canatos do Cáucaso", OUTRO], "Caucasian Imamate": ["Imamato do Cáucaso", OUTRO],
  "Azerbaijan Democratic Republic": ["Azerbaijão", OUTRO], Armenia: ["Armênia", OUTRO], Georgia: ["Geórgia", OUTRO],
  "Kingdom of Portugal": ["Portugal", "#38761d"], "Portuguese Empire": ["Portugal", "#38761d"], "Portuguese Africa": ["Portugal", "#38761d"], "Portuguese Colonies": ["Portugal", "#38761d"],
  "Spanish Empire": ["Espanha", "#38761d"], "Iberian Union": ["Espanha", "#38761d"],
  "Republic of Venice": ["Veneza", "#a64d79"], "Republic of Genoa": ["Gênova", "#a64d79"], "Kingdom of Cyprus": ["Chipre", OUTRO], "Duchy of Athens": ["Ducado de Atenas", OUTRO], "Duchy of the Archipelago": ["Ducado do Arquipélago", OUTRO],
  "Catalan Company": ["Companhia Catalã", OUTRO], "Principality of Achaea": ["Acaia", OUTRO], "Crown of Aragon": ["Aragão", OUTRO], "House of Anjou-Sicily": ["Anjou", OUTRO],
  "Serbian Empire": ["Sérvia", OUTRO], "Despotate of Dobruja": ["Dobruja", OUTRO], "Second Bulgarian Empire": ["Bulgária", OUTRO], "Principality of Bulgaria": ["Bulgária", OUTRO], "Kingdom of Bulgaria": ["Bulgária", OUTRO],
  "People's Republic of Bulgaria": ["Bulgária", OUTRO], "Republic of Bulgaria": ["Bulgária", OUTRO],
  "First Hellenic Republic": ["Grécia", "#3d85c6"], "Kingdom of Greece": ["Grécia", "#3d85c6"], "Second Hellenic Republic": ["Grécia", "#3d85c6"], "Greek junta": ["Grécia", "#3d85c6"], "Third Hellenic Republic": ["Grécia", "#3d85c6"],
  "Cretan State": ["Creta", "#3d85c6"], "Republic of Cyprus": ["Chipre", OUTRO], "Turkish Republic of Northern Cyprus": ["Chipre do Norte", OUTRO],
  "Kingdom of Italy": ["Itália", "#6aa84f"], "Italian Africa": ["África italiana", "#6aa84f"], "French Africa": ["África francesa", FRANCA], "French Third Republic": ["França", FRANCA], "French Fifth Republic": ["França", FRANCA],
  "French Directory": ["França", FRANCA], "French Consulate": ["França", FRANCA], "Free French": ["França Livre", FRANCA], "Nazi Germany": ["Alemanha", OUTRO],
  "Ottoman Tripolitania": ["Trípoli otomana", OTOMANO], "Karamanli Dynasty": ["Trípoli (Karamanli)", OTOMANO], "Kingdom of Libya": ["Líbia", CASA], "Libyan Arab Republic": ["Líbia", CASA], "Great Socialist People's Libyan Arab Jamahiriya": ["Líbia", CASA],
  "Islamic Republic of Pakistan": ["Paquistão", OUTRO], "Republic of India": ["Índia", OUTRO],
  // bordas da região (Bálcãs, estepes, África e Índia)
  Thessaly: ["Tessália", OUTRO], "Despotate of Epirus": ["Épiro", OUTRO], "Despotate of Arta": ["Arta", OUTRO], "Commune of the Zealots": ["Tessalônica", OUTRO], "Albanian Principalities": ["Principados albaneses", OUTRO],
  "Kingdom of Serbia": ["Sérvia", OUTRO], "Moravian Serbia": ["Sérvia", OUTRO], "Serbian Despots": ["Sérvia", OUTRO], "Principality of Serbia": ["Sérvia", OUTRO], "Despotate of Vidin": ["Vidin", OUTRO],
  "Principality of Wallachia": ["Valáquia", OUTRO], "Principality of Moldavia": ["Moldávia", OUTRO], "United Principalities of Moldavia and Wallachia": ["Principados Unidos", OUTRO],
  "Kingdom of Romania": ["Romênia", OUTRO], "Socialist Republic of Romania": ["Romênia", OUTRO], Romania: ["Romênia", OUTRO],
  "Kingdom of Yugoslavia": ["Iugoslávia", OUTRO], "Socialist Federal Republic of Yugoslavia": ["Iugoslávia", OUTRO], "Septinsular Republic": ["Ilhas Jônicas", OUTRO],
  "Republic of Florence": ["Florença", OUTRO], "Habsburg Monarchy": ["Monarquia Habsburgo", OUTRO], "Austrian Empire": ["Império Austríaco", OUTRO], "Austria-Hungary": ["Áustria-Hungria", OUTRO],
  "Astrakhan Khanate": ["Canato de Astracã", "#76a5af"], "Kalmyk Khanate": ["Canato Calmuco", "#93c47d"], "Dzungar Khanate": ["Canato Dzungar", "#93c47d"], "Tsardom of Russia": ["Czarado da Rússia", RUSSIA],
  "Sur Empire": ["Império Sur", OUTRO], "Maratha Empire": ["Império Marata", OUTRO], "Sikh Empire": ["Império Sikh", OUTRO],
  // bordas largas (Europa, África e Ásia)
  "Giudicato of Arborea": ["Sardenha", OUTRO], "Kingdom of Sardinia": ["Sardenha", OUTRO],
  "Empire of Kanem": ["Kanem-Bornu", OUTRO], "Bornu Empire": ["Kanem-Bornu", OUTRO],
  "Duchy of Styria": ["Áustria", OUTRO], "House of Habsburg": ["Áustria", OUTRO], "Electorate of Salzburg": ["Áustria", OUTRO], "Republic of Austria": ["Áustria", OUTRO], "Second Republic of Austria": ["Áustria", OUTRO],
  "Hoysala Kingdom": ["Reinos do sul da Índia", OUTRO], "Yadava Dynasty": ["Reinos do sul da Índia", OUTRO], "Vijayanagara Empire": ["Reinos do sul da Índia", OUTRO], "Kingdom of Mysore": ["Reinos do sul da Índia", OUTRO], "Hyderabad State": ["Reinos do sul da Índia", OUTRO],
  "Banate of Bosnia": ["Bósnia", OUTRO], "Kingdom of Bosnia": ["Bósnia", OUTRO], "Duchy of Saint Sava": ["Bósnia", OUTRO],
  "Papal States": ["Estados Papais", OUTRO], "Revolutionary Roman Republic": ["Estados Papais", OUTRO],
  "Kingdom of Naples": ["Nápoles e Sicília", OUTRO], "Kingdom of Sicily": ["Nápoles e Sicília", OUTRO], "Kingdom of Naples (Napoleonic)": ["Nápoles e Sicília", OUTRO], "Kingdom of the Two Sicilies": ["Nápoles e Sicília", OUTRO],
  "Republic of Pisa": ["Estados italianos", OUTRO], "Patriarchate of Aquileia": ["Estados italianos", OUTRO], "Duchy of Milan": ["Estados italianos", OUTRO], "Ambrosian Republic": ["Estados italianos", OUTRO], "Grand Duchy of Tuscany": ["Estados italianos", OUTRO], "Kingdom of Etruria": ["Estados italianos", OUTRO], "Ligurian Republic": ["Estados italianos", OUTRO], "Cisalpine Republic": ["Estados italianos", OUTRO], "Cispadane Republic": ["Estados italianos", OUTRO], "Italian Republic (Napoleonic)": ["Estados italianos", OUTRO], "Kingdom of Italy (Napoleonic)": ["Estados italianos", OUTRO], "Duchy of Parma and Piacenza": ["Estados italianos", OUTRO], "Duchy of Modena and Reggio": ["Estados italianos", OUTRO],
  "Holy Roman Empire Minor States": ["Sacro Império", OUTRO], "Duchy of Bavaria": ["Sacro Império", OUTRO], "House of Wittelsbach": ["Sacro Império", OUTRO], "Margraviate of Brandenburg": ["Sacro Império", OUTRO], "Electorate of Baden": ["Sacro Império", OUTRO], "Grand Duchy of Baden": ["Sacro Império", OUTRO], "Kingdom of Württemberg": ["Sacro Império", OUTRO], "Kingdom of Bavaria": ["Sacro Império", OUTRO], "Principality of Liechtenstein": ["Sacro Império", OUTRO],
  "Kingdom of Galicia-Volhynia": ["Galícia-Volínia", OUTRO],
  "Kingdom of Hungary": ["Hungria", OUTRO], "Eastern Hungarian Kingdom": ["Hungria", OUTRO], "Principality of Upper Hungary": ["Hungria", OUTRO], "Hungarian Nationalists": ["Hungria", OUTRO], "Hungary": ["Hungria", OUTRO], "Hungarian People's Republic": ["Hungria", OUTRO], "Kingdom of Syrmia": ["Hungria", OUTRO],
  "Hafsid Dynasty": ["Magrebe (Háfsidas)", OUTRO],
  "Marinid Sultanate": ["Marrocos", OUTRO],
  "Swiss Confederation": ["Suíça", OUTRO], "Helvetic Republic": ["Suíça", OUTRO],
  "Kashmir": ["Caxemira", OUTRO], "Kashmiri Sultanate": ["Caxemira", OUTRO], "Kashmir and Jammu": ["Caxemira", OUTRO],
  "Kingdom of Bohemia": ["Boêmia", OUTRO],
  "Principality of Theodoro": ["Teodoro (Crimeia)", OUTRO],
  "Principality of Valona": ["Principados albaneses", OUTRO], "Principality of Valona and Kanina": ["Principados albaneses", OUTRO], "House of Tocco": ["Principados albaneses", OUTRO],
  "Kingdom of Poland": ["Polônia", OUTRO], "House of Jagiellon": ["Polônia", OUTRO], "Pro-Swedish Poland": ["Polônia", OUTRO],
  "Polish-Lithuanian Commonwealth": ["Polônia-Lituânia", OUTRO],
  "Grand Duchy of Lithuania": ["Lituânia", OUTRO],
  "Republic of Ragusa": ["Ragusa", OUTRO],
  "Bahmani Sultanate": ["Sultanatos do Decã", OUTRO], "Ahmadnagar Sultanate": ["Sultanatos do Decã", OUTRO], "Bijapur Sultanate": ["Sultanatos do Decã", OUTRO],
  "County of Savoy": ["Saboia", OUTRO], "Duchy of Savoy": ["Saboia", OUTRO], "House of Savoy": ["Saboia", OUTRO],
  "Kingdom of France": ["França", OUTRO], "French First Republic": ["França", OUTRO], "First French Empire": ["França", OUTRO], "Bourbon Kingdom of France": ["França", OUTRO], "French Second Republic": ["França", OUTRO], "Second French Empire": ["França", OUTRO], "Vichy France": ["França", OUTRO], "French Fourth Republic": ["França", OUTRO],
  "Sayyid Dynasty": ["Sultanato de Délhi", OUTRO], "Lodi Dynasty": ["Sultanato de Délhi", OUTRO],
  "Khanate of Sibir": ["Canato de Sibir", OUTRO],
  "Crimean Khanate": ["Canato da Crimeia", OUTRO],
  "Moghulistan": ["Moghulistão", OUTRO], "Eastern Moghulistan": ["Moghulistão", OUTRO], "Western Moghulistan": ["Moghulistão", OUTRO],
  "Crown of Castile": ["Espanha", OUTRO], "Kingdom of Spain": ["Espanha", OUTRO],
  "Don Cossacks": ["Cossacos", OUTRO], "Zaporozhian Cossacks": ["Cossacos", OUTRO], "Nalyvaiko Uprising": ["Cossacos", OUTRO],
  "Principality of Transylvania": ["Transilvânia", OUTRO],
  "Swedish Empire": ["Suécia", OUTRO],
  "English Colonial Empire": ["Reino Unido", OUTRO], "Kingdom of Great Britain": ["Reino Unido", OUTRO], "British Gold Coast": ["Reino Unido", OUTRO], "East Africa Protectorate": ["Reino Unido", OUTRO],
  "Regency of Algiers": ["Argel", OUTRO],
  "Beylik of Tunis": ["Túnis", OUTRO],
  "Corsican Republic": ["Córsega", OUTRO],
  "Qing Dynasty": ["China", OUTRO], "Republic of China": ["China", OUTRO], "Empire of China": ["China", OUTRO], "Kuomintang": ["China", OUTRO], "Communist Party of China": ["China", OUTRO], "People's Republic of China": ["China", OUTRO],
  "Sikh Confederacy": ["Sikhs", OUTRO],
  "Sokoto Caliphate": ["Califado de Sokoto", OUTRO],
  "Bessarabia": ["Bessarábia", OUTRO],
  "French Algeria": ["Argélia francesa", OUTRO],
  "Italian Nationalists": ["Itália", OUTRO], "Republic of Italy": ["Itália", OUTRO],
  "Principality of Montenegro": ["Montenegro", OUTRO], "Kingdom of Montenegro": ["Montenegro", OUTRO],
  "Kamerun": ["Camarões", OUTRO], "Republic of Cameroon": ["Camarões", OUTRO],
  "German Africa": ["África alemã", OUTRO],
  "German Empire": ["Alemanha", OUTRO], "Weimar Republic": ["Alemanha", OUTRO], "Federal Republic of Germany": ["Alemanha", OUTRO], "Federated Republic of Germany": ["Alemanha", OUTRO],
  "Sultanate of Hobyo": ["Hobyo", OUTRO],
  "Belgian Congo": ["Congo", OUTRO], "Democratic Republic of the Congo": ["Congo", OUTRO], "Zaire": ["Congo", OUTRO],
  "Portuguese Republic": ["Portugal", OUTRO], "Estado Novo": ["Portugal", OUTRO],
  "Czechoslovakia": ["Tchecoslováquia", OUTRO],
  "Ukrainian People's Republic": ["Ucrânia", OUTRO],
  "Albania": ["Albânia", OUTRO], "People's Socialist Republic of Albania": ["Albânia", OUTRO], "Republic of Albania": ["Albânia", OUTRO],
  "Independent State of Croatia": ["Croácia", OUTRO],
  "Yugoslav Partisans": ["Iugoslávia", OUTRO],
  "United States of America": ["Estados Unidos", OUTRO],
  "Republic of Tunisia": ["Tunísia", OUTRO],
  "Federal Republic of Nigeria": ["Nigéria", OUTRO],
  "Republic of the Niger": ["Níger", OUTRO],
  "Republic of Kenya": ["Quênia", OUTRO],
  "People's Democratic Republic of Algeria": ["Argélia", OUTRO],
  "Malta": ["Malta", OUTRO],
  "Wadai Empire": ["Uadai", OUTRO], "Central African Republic": ["Rep. Centro-Africana", OUTRO],
};
for (const [k, v] of Object.entries(NOMES_MUNDO)) if (!N[k]) N[k] = [v, OUTRO];
const FORA = new Set(["Arab Federation", "Palestinians", "Kapisa"]);
// independências de 1971: a fonte troca de nome só em 1973
const DATAS = { "Trucial States": [null, 1971], "United Arab Emirates": [1972, null], "State of Qatar": [1972, null], Qatar: [null, 1971], "Kingdom of Bahrain": [1972, null], Bahrain: [null, 1971] };

// ---------- geometria ----------
const [X0, Ya, X1, Yb] = BOX;
function recorta(ring) { // Sutherland–Hodgman contra o retângulo
  let p = ring;
  for (const [ax, lim, s] of [[0, X0, 1], [0, X1, -1], [1, Ya, 1], [1, Yb, -1]]) {
    const out = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], ia = (a[ax] - lim) * s >= 0, ib = (b[ax] - lim) * s >= 0;
      if (ia) out.push(a);
      if (ia !== ib) { const t = (lim - a[ax]) / (b[ax] - a[ax]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    p = out;
    if (!p.length) break;
  }
  return p;
}
const dSeg = (p, a, b) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0;
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
};
function simplifica(pts, tol) { // Douglas–Peucker
  if (pts.length < 3) return pts;
  let max = 0, k = 0;
  for (let i = 1; i < pts.length - 1; i++) { const d = dSeg(pts[i], pts[0], pts[pts.length - 1]); if (d > max) { max = d; k = i; } }
  return max <= tol ? [pts[0], pts[pts.length - 1]] : [...simplifica(pts.slice(0, k + 1), tol).slice(0, -1), ...simplifica(pts.slice(k), tol)];
}
const r3 = (p) => [Math.round(p[0] * 1000) / 1000, Math.round(p[1] * 1000) / 1000];
const area = (r) => { let a = 0; for (let i = 0; i < r.length; i++) { const [x1, y1] = r[i], [x2, y2] = r[(i + 1) % r.length]; a += x1 * y2 - x2 * y1; } return Math.abs(a / 2); };
const perim = (r) => { let s = 0; for (let i = 1; i < r.length; i++) s += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]); return s; };
const dentro = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
// multipolígono (formato do polygon-clipping: [[anel externo, buracos...], ...])
const A = (g) => g.reduce((s, pg) => s + pg.reduce((t, r, i) => t + (i ? -1 : 1) * area(r), 0), 0);
const PER = (g) => g.reduce((s, pg) => s + pg.reduce((t, r) => t + perim(r), 0), 0);
const caixaDe = (g) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const pg of g) for (const [x, y] of pg[0]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return [x0, y0, x1, y1]; };
const cruza = (a, b) => a[0] <= b[2] && b[0] <= a[2] && a[1] <= b[3] && b[1] <= a[3];
// faixa fina: sobra do traçado grosseiro da Cliopatria ao longo de uma linha que já existe (largura média < ~18 km)
const fino = (pg) => { const a = A([pg]); return a < 0.012 || a / PER([pg]) < 0.08; };
const seguro = (op, ...gs) => { try { return op(...gs); } catch { try { return op(...gs.map((g) => g.map((pg) => pg.map((r) => r.map(r3))))); } catch { return null; } } };
const menos = (a, b) => seguro(pc.difference, a, b) || a;
const mais = (a, b) => seguro(pc.union, a, b) || a.concat(b);
const corta = (a, b) => seguro(pc.intersection, a, b) || [];

// ---------- peças: províncias do Natural Earth 1:10m dentro da caixa ----------
const CAIXA = [[[X0, Ya], [X1, Ya], [X1, Yb], [X0, Yb], [X0, Ya]]];
const UN = [];
const NOME_PT = new Map(); // país atual de cada unidade (para nomear o que a fonte não cobre depois de 1930)
if (!PURO) {
for (const f of JSON.parse(fs.readFileSync(srcNE, "utf8")).features) {
  const g0 = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  if (!cruza(caixaDe(g0), BOX)) continue;
  const g = corta(g0, CAIXA).map((pg) => pg.map((r) => r.map(r3)));
  const a = A(g);
  if (a < 1e-4) continue;
  UN.push({ n: f.properties.name, p: f.properties.adm0_a3, g, a, bb: caixaDe(g) });
}
{ // países longe do núcleo: uma peça por país (admin-0)
  const perto = new Set(UN.filter((u) => cruza(u.bb, NUCLEO)).map((u) => u.p));
  const resto = UN.filter((u) => perto.has(u.p));
  for (const f of JSON.parse(fs.readFileSync(srcNE0, "utf8")).features) {
    const p = f.properties.ADM0_A3;
    NOME_PT.set(p, f.properties.NAME_PT || f.properties.NAME);
    if (perto.has(p)) continue;
    const g0 = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
    let g = g0.filter((pg) => area(pg[0]) > 0.03);
    if (!g.length) g = [g0.reduce((a, b) => (area(b[0]) > area(a[0]) ? b : a))];
    g = g.map((pg) => pg.filter((r, i) => !i || area(r) > 0.05));
    g = corta(g, CAIXA);
    if (!g.length) continue;
    resto.push({ n: p, p, g, a: A(g), longe: true });
  }
  // simplificação por arcos: os dois vizinhos ficam com a mesma linha
  const tp = topology({ u: { type: "GeometryCollection", geometries: resto.map((u) => ({ type: "MultiPolygon", coordinates: u.g })) } });
  const dePerto = new Set();
  tp.objects.u.geometries.forEach((gm, i) => { if (!resto[i].longe) gm.arcs.flat(2).forEach((a) => dePerto.add(a < 0 ? ~a : a)); });
  tp.arcs = tp.arcs.map((a, i) => (dePerto.has(i) || a.length < 4 ? a : simplifica(a, 0.04)));
  tp.objects.u.geometries.forEach((gm, i) => {
    const u = resto[i];
    if (u.longe) {
      const g = topojson.feature(tp, gm).geometry, c = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
      const limpo = c.map((pg) => pg.map((r) => r.map(r3)).filter((r) => r.length > 3)).filter((pg) => pg.length);
      if (limpo.length) u.g = limpo;
      u.a = A(u.g);
    }
    u.bb = caixaDe(u.g);
    const maior = u.g.reduce((a, b) => (area(b[0]) > area(a[0]) ? b : a));
    const [x0, y0, x1, y1] = caixaDe([maior]);
    u.c = [(x0 + x1) / 2, (y0 + y1) / 2];
  });
  UN.length = 0; UN.push(...resto.filter((u) => u.a > 1e-4));
}
console.log(`${UN.length} peças-base na caixa`);

}
// ---------- leitura e recorte ----------
const feats = JSON.parse(fs.readFileSync(src, "utf8")).features;
const semNome = new Set();
let itens = [];
for (const f of feats) {
  const p = f.properties;
  // erro da fonte: de 1895 a 1897 o polígono do Irã vem com o nome das Índias Orientais Holandesas
  if (p.Name === "Dutch East Indies") {
    const P = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
    if (P.every((pg) => pg[0].every(([x]) => x < 70))) p.Name = "Qajar Dynasty";
  }
  if (p.Type !== "POLITY" || p.Components || p.FromYear > Y1 || p.ToYear < Y0 || FORA.has(p.Name)) continue;
  const polys = (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates)
    // a fonte chama de "Bahrain" um trecho do litoral de Hasa: fica só o arquipélago
    .filter((pg) => !(p.Name === "Bahrain" && Math.min(...pg[0].map((c) => c[0])) < 50.3))
    .map((pg) => pg.map(recorta).filter((r) => r.length > 2).map((r) => { const s = simplifica([...r, r[0]], cruza(caixaDe([[r]]), NUCLEO) ? 0.015 : 0.05).map(r3).slice(0, -1); return s; }).filter((r) => r.length > 2))
    .filter((pg) => pg.length && area(pg[0]) > 0.015);
  if (!polys.length) continue;
  if (!N[p.Name]) { semNome.add(p.Name); continue; }
  const [d0, d1] = DATAS[p.Name] || [];
  // só o período que atravessa 1971–73 é ajustado; os anteriores ficam como na fonte
  const de = d0 && p.FromYear === 1973 ? d0 : p.FromYear, ate = d1 && p.ToYear >= 1968 ? d1 : p.ToYear;
  itens.push({ src: p.Name, de, ate: Math.min(Y1, ate), polys: polys.map((pg) => pg.map((r) => [...r, r[0]])) });
}
if (semNome.size) throw new Error("sem nome em português: " + [...semNome].join(", "));
// 1517: os otomanos tomam o Egito, a Síria e o Hejaz (a fonte só troca em 1519)
for (const it of itens) {
  if (it.src === "Mamluk Sultanate" && it.ate === 1518) it.ate = 1516;
  if (it.src === "Ottoman Empire" && it.de === 1519) it.de = 1517;
}

// ---------- mandatos: a fonte junta tudo em "British ..."; separa e renomeia por região ----------
const cx = (pg) => { const xs = pg[0].map((p) => p[0]), ys = pg[0].map((p) => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const perto = (b, q) => b.every((v, i) => Math.abs(v - q[i]) < 1.6);
const iraque = itens.find((i) => i.src === "Kingdom of Iraq").polys;
const palestina = itens.filter((i) => i.src === "British Africa").flatMap((i) => i.polys).find((pg) => perto(cx(pg), [34, 29, 39, 33]));
if (!palestina) throw new Error("contorno da Palestina/Transjordânia não encontrado");
const extra = (nome, cor, de, ate, polys, k) => ({ de, ate, polys, fixo: [nome, cor, k] });
const novos = [];
for (const it of itens) {
  if (!/^British (Empire|Africa|Colonial Empire)$/.test(it.src)) continue;
  const resto = [];
  for (const pg of it.polys) {
    const b = cx(pg);
    if (b[2] - b[0] > 12 && b[0] > 33 && b[1] > 26 && b[3] > 36 && b[2] < 56) { // Iraque + Palestina + Transjordânia num só anel
      novos.push(extra("Iraque (mandato britânico)", CASA, it.de, it.ate, iraque, "iq"), extra("Palestina e Transjordânia (mandato)", BRIT, it.de, it.ate, [palestina]));
    } else if (b[0] >= 38 && b[1] >= 26 && b[3] >= 30 && b[2] < 52 && b[3] < 40) novos.push(extra(it.de >= 1920 && it.de < 1932 ? "Iraque (mandato britânico)" : "Mesopotâmia (ocupação britânica)", CASA, it.de, it.ate, [pg], "iq"));
    else if (perto(b, [34, 29, 39, 33])) novos.push(extra("Palestina e Transjordânia (mandato)", BRIT, it.de, it.ate, [pg]));
    else if (b[0] > 42 && b[3] < 20 && b[2] < 54) novos.push(extra("Áden (Reino Unido)", BRIT, it.de, it.ate, [pg]));
    else if (b[0] > 31 && b[2] < 36 && b[1] > 34) novos.push(extra("Chipre (Reino Unido)", BRIT, it.de, it.ate, [pg]));
    else resto.push(pg);
  }
  it.polys = resto;
}
// buracos da fonte
novos.push(extra("Palestina e Transjordânia (mandato)", BRIT, 1920, 1921, [palestina]));
novos.push(extra("Iraque", CASA, 1958, 1959, iraque, "iq"));
novos.push(extra("Jordânia", CASA, 1958, 1959, itens.find((i) => i.src === "Kingdom of Jordan" && i.de >= 1956).polys));
itens = [...itens.filter((i) => i.polys.length), ...novos];

// ---------- o que a fonte não tem (complemento editorial, traçado esquemático) ----------
// povos e confederações sem Estado na Cliopatria: só valem onde nenhum Estado da fonte está (prio < 0)
const caixaPg = (pts) => [[[...pts, pts[0]]]];
const ret = (x0, y0, x1, y1) => caixaPg([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
const COMPLEMENTO = [
  ["Tribos do Négede", ARABE, caixaPg([[40, 21], [49, 21], [49, 28], [40, 28]])],
  ["Beduínos do Rub al-Khali", ARABE, caixaPg([[43, 16], [45, 21], [52, 23], [57, 21], [55, 17], [50, 15.5]])],
  ["Beduínos do deserto sírio e do norte da Arábia", ARABE, caixaPg([[36, 28], [40, 27], [48, 28], [44, 33], [37, 33]])],
  ["Hadramaute e Mahra", ARABE, caixaPg([[46, 12], [46, 17], [52, 19], [55, 17], [53, 14]])],
  ["Tribos do interior de Omã", "#4aa08c", ret(52, 16, 60, 26)],
  ["Tribos do litoral do Golfo", ARABE, caixaPg([[47, 24], [47, 29], [49, 29], [52, 26], [56, 25], [52, 22]])],
  ["Tribos do Hejaz e do Asir", ARABE, caixaPg([[34.5, 29.5], [38.5, 29.5], [44, 20], [44, 16], [41, 16], [38, 22]])],
  ["Tribos beja", OUTRO, caixaPg([[33, 14], [33, 23], [36, 23], [40, 17], [39, 14]])],
  ["Núbia, Cordofão e povos do Nilo", OUTRO, ret(21.9, 4, 36, 22)],
  ["Tribos do Saara líbio", OUTRO, ret(8, 19, 25, 33.5)],
  ["Povos do Saara e do Sahel", OUTRO, ret(8, 4, 24, 19)],
  ["Povos do Chifre da África", OUTRO, ret(34, 4, 52, 13)],
  ["Tribos balúchis", OUTRO, ret(57, 24, 68, 31)],
  ["Tribos pashtuns", OUTRO, ret(60, 31, 75, 37)],
  ["Tribos turcomenas", OUTRO, ret(52, 36, 63, 43)],
  ["Povos do Cáucaso", OUTRO, ret(37, 41, 49, 45.5)],
  ["Nômades da estepe", OUTRO, ret(24, 43, 75, 48)],
];
for (const [n, cor, polys] of COMPLEMENTO) itens.push({ src: "compl", de: Y0, ate: Y1, polys, fixo: [n, cor], prio: -10 });
for (const [n, x0, y0, x1, y1] of POVOS_MUNDO) itens.push({ src: "povo", de: Y0, ate: 1929, polys: ret(x0, y0, x1, y1), fixo: [n, OUTRO], prio: -20 });
// país atual: depois de 1930, o que a fonte não cobre leva o nome do país de hoje
const ATUAL = new Map();
// os xarifes de Meca (depois os hachemitas) governavam o Hejaz como vassalos; o reino próprio vem em 1916
const HEJAZ = caixaPg([[34.6, 29], [36.8, 29.4], [39.6, 27], [41.8, 22.5], [42, 19.5], [40.8, 19.2], [38.8, 21], [37, 24.8]]);
for (const [de, ate, n] of [[1299, 1516, "Xarifado de Meca (Hejaz)"], [1517, 1804, "Hejaz otomano (xarifes de Meca)"], [1814, 1833, "Hejaz otomano (xarifes de Meca)"], [1842, 1916, "Hejaz otomano (xarifes de Meca)"]])
  itens.push({ src: "compl", de, ate, polys: HEJAZ, fixo: [n, CASA], prio: 10 });
// a fonte junta o Egito e o Sudão no bloco britânico da África: nomeia os dois, que continuam sendo países à parte
for (const [de, ate, n, polys] of [
  [1885, 1921, "Egito (sob ocupação britânica)", caixaPg([[25, 22], [25, 31.8], [32, 31.6], [34.3, 31.2], [34.9, 29.4], [37, 22]])],
  [1899, 1921, "Sudão anglo-egípcio", caixaPg([[22, 10], [22, 22], [37, 22], [38, 18], [33, 12], [30, 10]])],
]) itens.push({ src: "compl", de, ate, polys, fixo: [n, "#c9a227"], prio: 10 });

// ---------- impérios coloniais: longe da metrópole e fora do Oriente Médio, o nome diz que é colônia ----------
// (antes o mesmo "Reino Unido" ou "França" aparecia escrito em vários continentes)
const METRO = [
  [/^(British (Empire|Africa|Colonial Empire)|English Colonial Empire)$/, "Colônia britânica", [-11, 49, 3, 61]],
  [/^(French (Third|Fifth|Second|Fourth) Republic|French Africa|French Directory|French Consulate|Free French|Vichy France|Kingdom of France|First French Empire|Second French Empire|Bourbon Kingdom of France|French First Republic)$/, "Colônia francesa", [-6, 41, 10, 52]],
  [/^(Kingdom of Portugal|Portuguese (Empire|Africa|Colonies|Republic)|Portugal|Estado Novo)$/, "Colônia portuguesa", [-10, 36, -6, 43]],
  [/^(Spanish Empire|Iberian Union|Kingdom of Spain|Crown of Castile|Francoist Spain)$/, "Domínio espanhol", [-10, 35, 5, 44]],
  [/^(Kingdom of Italy|Italian Africa|Republic of Italy)$/, "Colônia italiana", [6, 36, 19, 48]],
  [/^(German Empire|German Africa|Nazi Germany|Weimar Republic)$/, "Colônia alemã", [-6, 40, 40, 72]],
];
itens = itens.flatMap((it) => {
  const m = !it.fixo && METRO.find(([re]) => re.test(it.src));
  if (!m) return [it];
  const [, nome, casa] = m, grupos = { casa: [], fora: [], orm: [] };
  for (const pg of it.polys) {
    const [x0, y0, x1, y1] = caixaDe([pg]), c = [(x0 + x1) / 2, (y0 + y1) / 2];
    const em = ([a, b, cc, d]) => c[0] >= a && c[0] <= cc && c[1] >= b && c[1] <= d;
    // a fonte atribui à Espanha os fortes portugueses do Golfo durante a União Ibérica
    if (em(NUCLEO)) grupos.orm.push(pg); else grupos[em(casa) ? "casa" : "fora"].push(pg);
  }
  const orm = /^(Spanish Empire|Iberian Union)$/.test(it.src) ? ["Portugal", "#38761d"] : null;
  return [
    grupos.casa.length && { ...it, polys: grupos.casa },
    grupos.orm.length && { ...it, polys: grupos.orm, ...(orm ? { fixo: orm } : {}) },
    grupos.fora.length && { ...it, polys: grupos.fora, fixo: [nome, N[it.src][1]] },
  ].filter(Boolean);
});

// ---------- protagonistas: datas e nomes conforme a cronologia do atlas (modos Estudar e Explorar) ----------
const acha = (s, de) => { const i = itens.find((x) => x.src === s && x.de === de); if (!i) throw new Error(`período não encontrado: ${s} ${de}`); return i; };
const achaFim = (s, ate) => { const i = itens.find((x) => x.src === s && x.ate === ate); if (!i) throw new Error(`período não encontrado: ${s} até ${ate}`); return i; };
acha("Safavid Dynasty", 1502).de = 1501;       // Ismail I é coroado em Tabriz em 1501
achaFim("Aq Qoyunlu", 1501).ate = 1500;
achaFim("Safavid Dynasty", 1737).ate = 1735;   // Nader depõe o último safávida e é coroado em 1736
acha("Afsharid Iran", 1734).de = 1736;
achaFim("Emirate of Diriyah", 1819).ate = 1818; // queda de Diriyah diante do Egito (1818)
achaFim("Emirate of Nejd", 1894).ate = 1891;    // batalha de Mulayda: os Al Rashid tomam o Négede (1891)
{ // 1902: Ibn Saud retoma Riade; até 1903 o Estado é o sul do Négede (a fonte só começa em 1905, já com Qassim)
  if (!PURO) {
  const t = acha("Third Saudi State", 1905), riad = UN.find((u) => u.n === "Ar Riyad" && u.p === "SAU");
  t.de = 1904;
  itens.push({ src: "Third Saudi State", de: 1902, ate: 1903, polys: corta(t.polys, riad.g) });
  }
}
// nomes ao longo de um mesmo período da fonte: [de, até, nome]
const RN = {
  "Third Saudi State": [[1902, 1920, "Emirado de Riade (Ibn Saud)"], [1921, 1925, "Sultanato de Négede"]],
  "Kingdom of Hejaz and Nejd": [[1926, 1931, "Reino do Hejaz e Négede"], [1932, 9999, "Arábia Saudita"]],
  "Emirate of Nejd": [[0, 9999, "Emirado de Négede (2º Estado saudita)"]],
  "Pahlavi Dynasty": [[0, 1924, "Pérsia (Qajar)"], [1925, 1934, "Pérsia (Pahlavi)"], [1935, 9999, "Irã (Pahlavi)"]],
  "Islamic Republic of Iran": [[1979, 9999, "Irã (República Islâmica)"]],
};
itens = itens.flatMap((it) => {
  const R = RN[it.src];
  if (!R || it.fixo) return [it];
  return R.map(([a, b, n]) => ({ ...it, de: Math.max(it.de, a), ate: Math.min(it.ate, b), fixo: [n, "", N[it.src][2]] })).filter((x) => x.de <= x.ate);
});
itens = itens.filter((i) => i.de <= i.ate && i.polys.length);
const nomeDe = (it) => (it.fixo || N[it.src])[0], paisDe = (it) => (it.fixo || N[it.src])[2] || "";

// ---------- correções editoriais sobre a Cliopatria (soberania no Oriente Médio) ----------
if (PURO) {
  const PERSAS = /^(Safavid|Hotaki|Afsharid|Zand|Qajar|Pahlavi)|^Islamic Republic of Iran$/;
  const real = (i) => i.src !== "compl" && i.src !== "povo";
  const limpa = (g) => g.filter((pg) => !fino(pg));
  // recorte e união só nos pedaços que tocam a área: o resto do Estado fica exatamente como na fonte
  const toca = (pg, m) => cruza(caixaDe([pg]), caixaDe(m)) && corta([pg], m).length > 0;
  const tira = (g, m) => g.flatMap((pg) => (toca(pg, m) ? limpa(menos([pg], m)) : [pg]));
  const junta = (g, m) => {
    const perto = g.filter((pg) => toca(pg, m));
    return perto.length ? [...g.filter((pg) => !perto.includes(pg)), ...mais(perto, m)] : g;
  };
  // aplica f aos polígonos de it só entre os anos a e b; fora deles, fica como estava
  const noPeriodo = (it, a, b, f) => {
    if (it.ate < a || it.de > b) return [it];
    const g = f(it.polys);
    return [
      it.de < a && { ...it, ate: a - 1 },
      g.length && { ...it, de: Math.max(it.de, a), ate: Math.min(it.ate, b), polys: g },
      it.ate > b && { ...it, de: b + 1 },
    ].filter(Boolean);
  };
  // um Estado segue soberano apesar de ocupado: a fonte entrega (ou esburaca) o território de a até b
  const continua = (re, ref, a, b) => {
    const refs = itens.filter((i) => re.test(i.src || "") && i.de <= ref && i.ate >= ref);
    if (!refs.length) throw new Error(`sem referência em ${ref}: ${re}`);
    const area0 = refs.flatMap((i) => i.polys).reduce((s, pg) => (s ? mais(s, [pg]) : [pg]), null);
    itens = itens.flatMap((it) => {
      if (!real(it)) return [it];
      if (re.test(it.src || "")) return noPeriodo(it, a, b, () => []);
      return noPeriodo(it, a, b, (g) => tira(g, area0));
    });
    itens.push(...refs.map((i) => ({ ...i, de: a, ate: b })));
  };
  continua(PERSAS, 1914, 1915, 1921); // Irã na 1ª Guerra
  continua(PERSAS, 1940, 1942, 1945); // ocupação anglo-soviética
  continua(/^(Kingdom of Iraq|Iraqi Republic)$/, 1940, 1943, 1946); // o mandato acabou em 1932
  continua(/^Mahdist/, 1890, 1885, 1889); // Cartum caiu para os mahdistas em 1885
  { // 1501: os Aq Qoyunlu ainda governam o que Ismail I não tomou (o ajuste de datas deixava um buraco)
    const safavida = itens.filter((i) => i.src === "Safavid Dynasty" && i.de <= 1501 && i.ate >= 1501).flatMap((i) => i.polys);
    for (const i of itens.filter((i) => i.src === "Aq Qoyunlu" && i.ate === 1500)) {
      const g = tira(i.polys, safavida);
      if (g.length) itens.push({ ...i, de: 1501, ate: 1501, polys: g });
    }
  }

  const paises = JSON.parse(fs.readFileSync(srcNE0, "utf8")).features;
  const paisNE = (...siglas) => paises.filter((f) => siglas.includes(f.properties.ADM0_A3))
    .flatMap((f) => (f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates));
  // margem persa do Xatt al-Arab (Abadan, Khorramshahr): persa desde o tratado de Zuhab (1639)
  const MARGEM = corta(paisNE("IRN"), [[[47.5, 29.8], [49.6, 29.8], [49.6, 31.6], [47.5, 31.6], [47.5, 29.8]]]);
  if (!MARGEM.length) throw new Error("margem persa do Xatt al-Arab vazia");
  itens = itens.flatMap((it) => {
    if (!real(it) || !cruza(caixaDe(it.polys), caixaDe(MARGEM))) return [it];
    // só as dinastias cujo território chega à região (as demais fases são do leste do país)
    return noPeriodo(it, 1639, Y1, (g) => (PERSAS.test(it.src || "") ? junta(g, MARGEM) : tira(g, MARGEM)));
  });

  // ocupação britânica: Iraque, Egito e Sudão levam nome e contorno próprios
  for (const [nome, de, ate, area0] of [
    ["Iraque (ocupação britânica)", 1915, 1919, paisNE("IRQ")],
    ["Egito (sob ocupação britânica)", 1885, 1921, paisNE("EGY")],
    ["Sudão anglo-egípcio", 1899, 1955, paisNE("SDN", "SDS")],
  ]) {
    const novos = [];
    itens = itens.flatMap((it) => {
      const brit = /^British/.test(it.src || "") || /mandato britânico|ocupação britânica\)|^Mesopotâmia/.test(it.fixo?.[0] || "");
      if (!brit || (it.fixo?.[0] || "") === nome || it.ate < de || it.de > ate || !cruza(caixaDe(it.polys), caixaDe(area0))) return [it];
      const dentroP = limpa(corta(it.polys, area0));
      if (!dentroP.length) return [it];
      novos.push({ de: Math.max(it.de, de), ate: Math.min(it.ate, ate), polys: dentroP, fixo: [nome, "#c9a227", it.fixo?.[2]] });
      return noPeriodo(it, de, ate, (g) => tira(g, area0));
    });
    if (!novos.length) throw new Error("sem território britânico em " + nome);
    itens.push(...novos);
  }
}

// ---------- piloto: os polígonos da própria Cliopatria, ano a ano ----------
if (PURO) {
  const F = itens.filter((i) => i.src !== "compl" && i.src !== "povo");
  const POL = [], idPol = new Map(), geo = [];
  for (const it of F) {
    const c = nomeDe(it) + "|" + paisDe(it);
    if (!idPol.has(c)) { idPol.set(c, POL.length); POL.push({ n: nomeDe(it), k: paisDe(it) }); }
    const coords = it.polys.map((pg) => pg.map((r) => r.map(r3)));
    it.geo = geo.length;
    geo.push({ o: idPol.get(c), g: coords, l: rotulos({ type: "MultiPolygon", coordinates: coords }).filter((l) => l[2] > 0.15 || PROT.has(paisDe(it))) });
  }
  const anos = [...new Set(F.flatMap((i) => [Math.max(Y0, i.de), i.ate + 1]))].filter((y) => y >= Y0 && y <= Y1).sort((a, b) => a - b);
  const st = anos.map((y) => ({ y, i: F.filter((it) => it.de <= y && it.ate >= y).map((it) => it.geo) }));
  // nomes genéricos: só texto (sem fronteira) nas grandes áreas de terra que a fonte deixa sem Estado.
  // Até 1929, o povo ou a região; depois, o país atual. Grade de 1°; manchas menores que MIN células ficam sem nome.
  if (!srcNE0) throw new Error("piloto: informe ne_10m_admin_0_countries.geojson depois de --puro");
  const LG = 360, AL = 144, LAT0 = -60, MIN = 10;
  const pinta = (grade, pg, v) => { // preenche as células cujo centro cai no polígono (par-ímpar, com buracos)
    for (let j = 0; j < AL; j++) {
      const y = LAT0 + j + 0.5, xs = [];
      for (const r of pg) for (let a = 0, b = r.length - 1; a < r.length; b = a++)
        if ((r[a][1] > y) !== (r[b][1] > y)) xs.push(r[a][0] + ((y - r[a][1]) * (r[b][0] - r[a][0])) / (r[b][1] - r[a][1]));
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2)
        for (let i = Math.max(0, Math.ceil(xs[k] + 179.5)); i <= Math.min(LG - 1, Math.floor(xs[k + 1] + 179.5)); i++) grade[j * LG + i] = v;
    }
  };
  const terra = new Int16Array(LG * AL).fill(-1), PAIS = [];
  for (const ft of JSON.parse(fs.readFileSync(srcNE0, "utf8")).features) {
    const g = ft.geometry, k = PAIS.push(ft.properties.NAME_PT || ft.properties.NAME) - 1;
    for (const pg of g.type === "Polygon" ? [g.coordinates] : g.coordinates) pinta(terra, pg, k);
  }
  const povoDe = (p) => COMPLEMENTO.find(([, , polys]) => polys.some((pg) => dentro(p, pg[0])))?.[0]
    ?? POVOS_MUNDO.find(([, x0, y0, x1, y1]) => p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1)?.[0]
    ?? [["Tribos do Magrebe", -12, 30, 25, 38], ["Povos do Ural e do Volga", 40, 50, 66, 62], ["Povos das estepes", 30, 45, 45, 55], ["Povos do planalto iraniano", 44, 25, 64, 40], ["Povos da Manchúria", 115, 40, 145, 55], ["China sem governo único", 98, 20, 123, 42], ["Senhorios gaélicos", -11, 50, -1, 61]]
      .find(([, x0, y0, x1, y1]) => p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1)?.[0]
    ?? "Área sem Estado registrado";
  const centro = (c) => [-180 + (c % LG) + 0.5, LAT0 + Math.floor(c / LG) + 0.5];
  const povoCel = [...terra.keys()].map((c) => (terra[c] < 0 ? null : povoDe(centro(c))));
  const viz = (c) => [c % LG ? c - 1 : -1, c % LG < LG - 1 ? c + 1 : -1, c - LG, c + LG].filter((v) => v >= 0 && v < LG * AL);
  for (const e of st) {
    const coberto = new Uint8Array(LG * AL), usados = new Set();
    for (const k of e.i) { for (const pg of geo[k].g) pinta(coberto, pg, 1); if (geo[k].l.length) usados.add(POL[geo[k].o].n); }
    const nome = povoCel.map((p, c) => (p === null || coberto[c] ? null : e.y <= 1929 || (e.y <= 1931 && PAIS[terra[c]] === "Arábia Saudita") ? p : PAIS[terra[c]]));
    const visto = new Uint8Array(LG * AL);
    e.g = [];
    for (let c = 0; c < LG * AL; c++) {
      if (!nome[c] || visto[c]) continue;
      const mancha = [c]; visto[c] = 1;
      for (let h = 0; h < mancha.length; h++) for (const v of viz(mancha[h])) if (!visto[v] && nome[v] === nome[c]) { visto[v] = 1; mancha.push(v); }
      if (mancha.length < MIN || (e.y > 1929 && usados.has(nome[c]))) continue;
      // o nome vai na célula mais afastada da borda da mancha
      const dentroM = new Set(mancha), fila = mancha.filter((m) => viz(m).some((v) => !dentroM.has(v))), feito = new Set(fila);
      for (let h = 0; h < fila.length; h++) for (const v of viz(fila[h])) if (dentroM.has(v) && !feito.has(v)) { feito.add(v); fila.push(v); }
      e.g.push([...centro(fila.length ? fila[fila.length - 1] : c), nome[c]]);
    }
  }
  // o Hejaz não tem polígono próprio na fonte antes de 1916: entra só o nome, sobre o território do suserano
  for (const [de, ate] of [[1299, 1804], [1814, 1833], [1842, 1916]]) for (const e of st) if (e.y >= de && e.y <= ate) e.g.push([39.4, 21.8, "Hejaz (xarifes de Meca)"]);
  for (const y of [1805, 1814, 1834, 1842, 1917]) if (!st.some((e) => e.y === y)) throw new Error("sem mudança em " + y + " para o rótulo do Hejaz");
  console.log("nomes genéricos por época: " + [1299, 1517, 1800, 1914, 1950].map((y) => y + ":" + st.filter((e) => e.y <= y).at(-1).g.length).join(" "));
  const assin = (e) => e.i.filter((k) => PROT.has(POL[geo[k].o].k)).join();
  const hk = st.filter((e, i) => !i || assin(e) !== assin(st[i - 1])).map((e) => e.y);
  const out = path.join(ROOT, "public/atlas-shared/fronteiras_clio.json");
  // cada linha de fronteira é gravada uma vez (TopoJSON): o mesmo traçado se repete entre Estados e períodos
  const topo = topology({ r: { type: "GeometryCollection", geometries: geo.map((g) => ({ type: "MultiPolygon", coordinates: JSON.parse(JSON.stringify(g.g)) })) } }, 1e5);
  fs.writeFileSync(out, JSON.stringify({ fonte: "Cliopatria (Seshat), CC BY 4.0, com correções editoriais no Oriente Médio", prot: [...PROT], hk, pol: POL, geo: geo.map(({ o, l }) => ({ o, l })), st, topo }));
  console.log(`piloto: ${POL.length} Estados · ${geo.length} polígonos · ${st.length} mudanças · ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
  process.exit(0);
}

// ---------- cobertura de cada província por cada período ----------
console.time("cobertura");
for (const it of itens) {
  it.cov = new Map();
  const bb = caixaDe(it.polys);
  // caixas dos segmentos do Estado: se nenhuma toca a província, ela está toda dentro ou toda fora (basta um ponto)
  const segs = [];
  for (const pg of it.polys) for (const r of pg) for (let k = 1; k < r.length; k++) segs.push([Math.min(r[k - 1][0], r[k][0]), Math.min(r[k - 1][1], r[k][1]), Math.max(r[k - 1][0], r[k][0]), Math.max(r[k - 1][1], r[k][1])]);
  UN.forEach((u, j) => {
    if (!cruza(bb, u.bb)) return;
    if (it.src === "povo" || (it.src === "compl" && u.longe)) { // um único povo por unidade distante, sem recortes retos
      if (it.polys.some((pg) => dentro(u.c, pg[0]))) it.cov.set(j, { a: 1, g: null });
      return;
    }
    if (it.src === "compl" && u.a < 15) { // grupos esquemáticos: província inteira, pelo centro (evita linhas retas)
      const p = [(u.bb[0] + u.bb[2]) / 2, (u.bb[1] + u.bb[3]) / 2];
      if (it.polys.some((pg) => dentro(p, pg[0]))) it.cov.set(j, { a: 1, g: null });
      return;
    }
    if (!segs.some((s) => cruza(s, u.bb))) {
      const p = u.g[0][0][0];
      if (it.polys.some((pg) => dentro(p, pg[0]) && !pg.slice(1).some((h) => dentro(p, h)))) it.cov.set(j, { a: 1, g: null });
      return;
    }
    const g = corta(u.g, it.polys), a = A(g) / u.a;
    if (a > 1e-4) it.cov.set(j, { a, g: a > 0.995 ? null : g });
  });
}
console.timeEnd("cobertura");

// ---------- partilha de cada ano: cada província vai inteira para um Estado ou é dividida ----------
const PECAS = [], idPeca = new Map();
const chave = (g) => { let h = 2166136261, n = 0; for (const pg of g) for (const r of pg) for (const p of r) { h = Math.imul(h ^ Math.round(p[0] * 1000), 16777619); h = Math.imul(h ^ Math.round(p[1] * 1000), 16777619); n++; } return (h >>> 0).toString(36) + ":" + n; };
const peca = (g) => { const k = chave(g); if (!idPeca.has(k)) { idPeca.set(k, PECAS.length); PECAS.push(g); } return idPeca.get(k); };
const inteira = UN.map((u) => peca(u.g));
UN.forEach((u, j) => {
  const n = NOME_PT.get(u.p);
  if (!n) return;
  let it = ATUAL.get(n);
  if (it === undefined) { it = itens.push({ src: "atual", de: 1930, ate: Y1, polys: [], fixo: [n, OUTRO], prio: -15, cov: new Map() }) - 1; ATUAL.set(n, it); }
  itens[it].cov.set(j, { a: 1, g: null });
});
const peso = (i, j) => itens[i].cov.get(j).a + (PROT.has(paisDe(itens[i])) ? 0.05 : 0) + (itens[i].prio || 0);
const memo = new Map();
function reparte(j, cands) {
  const k = j + ":" + cands.join(",");
  if (memo.has(k)) return memo.get(k);
  const u = UN[j];
  let out;
  if (!cands.length) out = [[-1, inteira[j]]];
  else {
    const c0 = itens[cands[0]].cov.get(j);
    if (!c0.g || menos(u.g, c0.g).every(fino)) out = [[cands[0], inteira[j]]];
    else {
      let acc = null; const kept = [];
      for (const i of cands) {
        const c = itens[i].cov.get(j);
        let g = c.g || u.g;
        if (acc) g = menos(g, acc);
        g = g.filter((pg) => !fino(pg));
        if (!g.length) continue;
        kept.push([i, g]); acc = acc ? mais(acc, g) : g;
      }
      const rest = acc ? menos(u.g, acc) : u.g, rk = rest.filter((pg) => !fino(pg));
      if (rk.length) kept.push([-1, rk]);
      if (!kept.length) { out = [[cands[0], inteira[j]]]; memo.set(k, out); return out; } // tudo era faixa fina: a província inteira fica com o 1º candidato
      // faixas finas que sobraram ficam com a peça vizinha (a que se funde a elas)
      for (const pg of rest.filter(fino)) {
        let b = kept.findIndex(([, g]) => mais(g, [pg]).length <= g.length);
        if (b < 0) b = kept.reduce((m, x, i) => (A(x[1]) > A(kept[m][1]) ? i : m), 0);
        kept[b][1] = mais(kept[b][1], [pg]);
      }
      out = kept.length === 1 ? [[kept[0][0], inteira[j]]] : kept.map(([o, g]) => [o, peca(g)]);
    }
  }
  memo.set(k, out);
  return out;
}
const anos = [...new Set(itens.flatMap((i) => [Math.max(Y0, i.de), i.ate + 1]))].filter((y) => y >= Y0 && y <= Y1).sort((a, b) => a - b);
console.time("partilha");
const ESTADOS = anos.map((y) => {
  const ativos = itens.map((it, i) => (it.de <= y && it.ate >= y ? i : -1)).filter((i) => i >= 0);
  const g = [], o = [];
  UN.forEach((u, j) => {
    let cands = ativos.filter((i) => itens[i].cov.has(j)).sort((a, b) => peso(b, j) - peso(a, j));
    const k = cands.findIndex((i) => itens[i].src === "povo" || itens[i].src === "atual");
    if (k >= 0) cands = cands.slice(0, k + 1);
    for (const [dono, p] of reparte(j, cands)) { g.push(p); o.push(dono); }
  });
  return { y, g, o };
});
console.timeEnd("partilha");

// ---------- topologia (arcos compartilhados) e rótulos ----------
const usados = new Set(ESTADOS.flatMap((e) => e.o).filter((x) => x >= 0));
const POL = [], idPol = new Map(), idNome = new Map();
const pol = (i) => {
  if (!idPol.has(i)) {
    const n = nomeDe(itens[i]), k = paisDe(itens[i]), c = n + "|" + k;
    if (!idNome.has(c)) { idNome.set(c, POL.length); POL.push({ n, k }); }
    idPol.set(i, idNome.get(c));
  }
  return idPol.get(i);
};
[...usados].sort((a, b) => a - b).forEach(pol);
// costura: cada anel recebe os vértices das peças vizinhas que caem sobre os seus lados; sem isso os dois
// lados de um corte não formam o mesmo arco e a fronteira entre eles aparece interrompida
{
  for (let i = 0; i < PECAS.length; i++) PECAS[i] = PECAS[i].map((pg) => pg.map((r) => r.map(r3).filter((p, k, a) => !k || p[0] !== a[k - 1][0] || p[1] !== a[k - 1][1])).filter((r) => r.length > 3)).filter((pg) => pg.length);
  const C = 0.25, grade = new Map();
  for (const g of PECAS) for (const pg of g) for (const r of pg) for (const p of r) { const k = Math.floor(p[0] / C) + "," + Math.floor(p[1] / C); (grade.get(k) || grade.set(k, new Map()).get(k)).set(p[0] + "," + p[1], p); }
  const costura = (r) => {
    const out = [r[0]];
    for (let i = 1; i < r.length; i++) {
      const a = r[i - 1], b = r[i], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, meio = [];
      for (let x = Math.floor((Math.min(a[0], b[0]) - 0.002) / C); x <= Math.floor((Math.max(a[0], b[0]) + 0.002) / C); x++)
        for (let y = Math.floor((Math.min(a[1], b[1]) - 0.002) / C); y <= Math.floor((Math.max(a[1], b[1]) + 0.002) / C); y++)
          for (const p of grade.get(x + "," + y)?.values() || []) {
            const s = L ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L : 0;
            if (s > 0 && s < 1 && dSeg(p, a, b) < 0.0015 && Math.hypot(p[0] - a[0], p[1] - a[1]) > 0.0015 && Math.hypot(p[0] - b[0], p[1] - b[1]) > 0.0015) meio.push([s, p]);
          }
      meio.sort((m, n) => m[0] - n[0]);
      for (const [, p] of meio) out.push(p);
      out.push(b);
    }
    return out;
  };
  for (let i = 0; i < PECAS.length; i++) PECAS[i] = PECAS[i].map((pg) => pg.map(costura));
}
const topo = topology({ p: { type: "GeometryCollection", geometries: PECAS.map((g) => ({ type: "MultiPolygon", coordinates: g })) } }, 2e5);
const GEO = topo.objects.p.geometries;
// nenhuma área fica sem dono: o que sobrou vai para o vizinho mais frequente (ilhas soltas: o mais próximo)
const VIZ = topojson.neighbors(GEO);
const CENTRO = PECAS.map((g) => { const [x0, y0, x1, y1] = caixaDe(g); return [(x0 + x1) / 2, (y0 + y1) / 2]; });
for (const e of ESTADOS) {
  const dono = new Map(e.g.map((p, i) => [p, e.o[i]]));
  for (let mudou = true; mudou; ) {
    mudou = false;
    e.g.forEach((p, i) => {
      if (e.o[i] >= 0) return;
      const n = new Map();
      for (const v of VIZ[p]) { const d = dono.get(v); if (d >= 0) n.set(d, (n.get(d) || 0) + 1); }
      if (!n.size) return;
      e.o[i] = [...n].sort((a, b) => b[1] - a[1])[0][0]; dono.set(p, e.o[i]); mudou = true;
    });
  }
  e.g.forEach((p, i) => {
    if (e.o[i] >= 0) return;
    let best = -1, bd = 1e9;
    e.g.forEach((q, k) => { if (e.o[k] < 0) return; const d = Math.hypot(CENTRO[p][0] - CENTRO[q][0], CENTRO[p][1] - CENTRO[q][1]); if (d < bd) { bd = d; best = e.o[k]; } });
    e.o[i] = best;
  });
}
function rotulos(gm) { // um nome no maior pedaço e em cada outro pedaço grande
  const P = gm.type === "Polygon" ? [gm.coordinates] : gm.coordinates;
  const ord = [...P].sort((a, b) => area(b[0]) - area(a[0]));
  return ord.filter((pg, i) => !i || area(pg[0]) > 8).map(rotulo);
}
function rotulo(pg) { // ponto do polígono mais afastado das bordas
  const r = pg[0];
  const [x0, y0, x1, y1] = caixaDe([pg]);
  let best = r[0], bd = -1;
  for (let i = 1; i < 30; i++) for (let j = 1; j < 30; j++) {
    const p = [x0 + ((x1 - x0) * i) / 30, y0 + ((y1 - y0) * j) / 30];
    if (!dentro(p, r) || pg.slice(1).some((h) => dentro(p, h))) continue;
    let d = 1e9;
    for (const rr of pg) for (let k = 1; k < rr.length; k++) d = Math.min(d, dSeg(p, rr[k - 1], rr[k]));
    if (d > bd) { bd = d; best = p; }
  }
  return [...r3(best), Math.round(area(r) * 1.1 * 100) / 100];
}
const memoL = new Map();
const st = ESTADOS.map((e, x) => {
  const por = new Map();
  e.o.forEach((d, i) => { if (d >= 0) (por.get(pol(d)) || por.set(pol(d), []).get(pol(d))).push(e.g[i]); });
  const l = [];
  for (const [d, ps] of por) {
    const k = d + "|" + ps.join(",");
    if (!memoL.has(k)) memoL.set(k, rotulos(topojson.merge(topo, ps.map((i) => GEO[i]))));
    for (const [lx, ly, s] of memoL.get(k)) if (s > 0.15 || PROT.has(POL[d].k)) l.push([d, lx, ly, s]);
  }
  return { y: e.y, g: e.g, o: e.o.map((d) => (d < 0 ? -1 : pol(d))), l };
});
// anos em que um protagonista muda de nome ou de território (paradas da linha do tempo)
const assin = (e) => e.o.map((d, i) => (d >= 0 && POL[d].k && PROT.has(POL[d].k) ? POL[d].n + "@" + e.g[i] : "")).filter(Boolean).sort().join(";");
const hk = st.filter((e, i) => !i || assin(e) !== assin(st[i - 1])).map((e) => e.y);

const out = path.join(ROOT, "public/atlas-oriente-medio/fronteiras.json");
const delta = st.map((e, i) => {
  if (!i) return e;
  const antes = new Map(st[i - 1].g.map((g, k) => [g, st[i - 1].o[k]])), agora = new Set(e.g);
  return { y: e.y, d: e.g.map((g, k) => [g, e.o[k]]).filter(([g, o]) => antes.get(g) !== o), r: [...antes.keys()].filter((g) => !agora.has(g)), l: e.l };
});
fs.writeFileSync(out, JSON.stringify({ fonte: "Cliopatria (Seshat), CC BY 4.0; Natural Earth 1:10m; povos e Hejaz: complemento esquemático", box: BOX, prot: [...PROT], hk, pol: POL, topo, st: delta }));
console.log(`${UN.length} províncias · ${PECAS.length} peças · ${POL.length} Estados · ${st.length} mudanças (${hk.length} dos protagonistas) · ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
// conferência: quem é protagonista em cada ano citado nos modos Estudar e Explorar
const chk = process.env.ANOS ? process.env.ANOS.split(",").map(Number) : [];
for (const y of chk) { const e = [...st].reverse().find((s) => s.y <= y); console.log(y, [...new Set(e.o.filter((d) => d >= 0 && PROT.has(POL[d].k)).map((d) => POL[d].n))].join(" · ")); }
