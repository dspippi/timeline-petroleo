// Séries históricas detalhadas para o Atlas do Oriente Médio (≈ estimativas para estudo).
// Lido por scripts/oriente-medio-build/build.mjs.

// Produção por campo: [ano, valor] em kbpd (oil) ou Mm³/d (gas).
// Cobertura de todos os 36 campos de src.mjs; anos intermediários são interpolados pelo motor.
export const FPROD = {
  // --- Arábia Saudita ---
  "Dammam (poço nº 7)": [[1938, 1.5], [1940, 14], [1945, 58], [1950, 90], [1960, 45], [1970, 30], [1980, 18], [2000, 8], [2025, 4], [2026, 4]],
  "Abqaiq": [[1946, 80], [1950, 320], [1960, 450], [1970, 750], [1980, 900], [1985, 380], [1995, 550], [2010, 460], [2019, 390], [2020, 410], [2025, 420], [2026, 410]],
  "Ghawar": [[1951, 110], [1955, 550], [1960, 780], [1970, 2400], [1973, 4300], [1980, 5400], [1985, 1950], [1991, 4600], [2000, 4800], [2005, 5100], [2014, 4900], [2018, 4500], [2020, 3800], [2024, 3700], [2025, 3700], [2026, 3620]],
  "Safaniya": [[1957, 50], [1965, 320], [1973, 850], [1980, 1200], [1985, 350], [1995, 780], [2005, 1050], [2015, 1200], [2020, 1100], [2025, 1150], [2026, 1120]],
  "Khurais": [[1963, 25], [1973, 120], [1980, 180], [1985, 40], [1995, 30], [2009, 600], [2014, 1200], [2019, 1050], [2022, 1300], [2025, 1300], [2026, 1270]],
  "Manifa": [[1964, 40], [1975, 160], [1985, 40], [2000, 0], [2013, 350], [2016, 850], [2020, 800], [2025, 850], [2026, 830]],
  "Shaybah": [[1998, 250], [2002, 500], [2010, 750], [2016, 1000], [2020, 900], [2025, 980], [2026, 960]],
  "Jafurah": [[2025, 6], [2026, 18]],
  "Qatif": [[1945, 18], [1955, 95], [1973, 280], [1985, 110], [2000, 180], [2006, 480], [2015, 500], [2024, 460], [2025, 460], [2026, 450]],
  "Abu Safah": [[1966, 35], [1973, 120], [1985, 130], [2000, 145], [2005, 290], [2015, 300], [2024, 295], [2025, 295], [2026, 290]],
  "Berri": [[1967, 45], [1973, 480], [1980, 560], [1985, 180], [2000, 280], [2015, 310], [2024, 380], [2025, 410], [2026, 430]],
  "Zuluf": [[1973, 120], [1980, 460], [1985, 190], [2000, 480], [2015, 780], [2024, 760], [2025, 780], [2026, 800]],
  "Marjan": [[1973, 75], [1980, 260], [1985, 120], [2000, 310], [2015, 460], [2024, 470], [2025, 500], [2026, 520]],
  "Ghawar Khuff (Hawiyah e Haradh)": [[1984, 15], [1995, 38], [2002, 72], [2008, 115], [2015, 135], [2024, 145], [2025, 145], [2026, 148]],
  "Karan": [[2011, 14], [2013, 46], [2018, 50], [2024, 52], [2025, 52], [2026, 52]],
  "Hasbah e Arabiyah": [[2016, 32], [2019, 68], [2022, 82], [2024, 88], [2025, 90], [2026, 92]],
  "Midyan": [[2016, 2], [2020, 4], [2024, 4.5], [2025, 4.5], [2026, 4.5]],

  // --- Irã ---
  "Masjed Soleyman": [[1912, 2], [1920, 32], [1930, 110], [1940, 95], [1951, 35], [1954, 18], [1965, 30], [1975, 22], [1990, 12], [2010, 8], [2025, 6], [2026, 6]],
  "Gachsaran": [[1940, 45], [1950, 150], [1952, 20], [1960, 280], [1973, 920], [1980, 280], [1990, 560], [2005, 620], [2018, 550], [2020, 390], [2024, 520], [2025, 520], [2026, 505]],
  "Agha Jari": [[1944, 60], [1950, 310], [1952, 25], [1960, 560], [1973, 1050], [1980, 240], [1995, 360], [2010, 290], [2020, 200], [2025, 240], [2026, 230]],
  "Ahvaz": [[1959, 45], [1965, 350], [1973, 1050], [1978, 1080], [1980, 340], [1990, 720], [2005, 820], [2018, 780], [2020, 520], [2024, 720], [2025, 720], [2026, 700]],
  "Azadegan": [[2008, 40], [2014, 140], [2018, 260], [2020, 220], [2024, 340], [2025, 350], [2026, 340]],
  "South Pars": [[2002, 25], [2005, 95], [2010, 210], [2015, 360], [2018, 520], [2020, 580], [2024, 640], [2025, 645], [2026, 650]],
  "Marun": [[1966, 95], [1970, 720], [1974, 1320], [1980, 360], [1995, 580], [2010, 540], [2020, 420], [2024, 520], [2025, 520], [2026, 500]],
  "Karanj e Parsi": [[1964, 40], [1973, 460], [1980, 140], [1995, 290], [2010, 260], [2020, 190], [2024, 230], [2025, 230], [2026, 220]],
  "Rag Sefid": [[1966, 35], [1973, 290], [1980, 95], [1995, 195], [2010, 185], [2020, 150], [2024, 180], [2025, 180], [2026, 175]],
  "Dorood e Soroush": [[1964, 25], [1973, 220], [1982, 20], [1995, 95], [2006, 210], [2018, 190], [2024, 180], [2025, 180], [2026, 170]],
  "Salman": [[1968, 35], [1974, 165], [1988, 30], [2000, 95], [2015, 80], [2024, 65], [2025, 65], [2026, 60]],
  "Forouzan": [[1974, 45], [1978, 110], [1985, 35], [2000, 65], [2015, 55], [2024, 50], [2025, 50], [2026, 48]],
  "Yadavaran": [[2012, 25], [2016, 95], [2020, 110], [2024, 165], [2025, 175], [2026, 170]],
  "Khangiran (Sarakhs)": [[1983, 6], [1990, 18], [2000, 32], [2010, 42], [2020, 40], [2024, 38], [2025, 38], [2026, 38]],
  "Kangan e Nar": [[1984, 12], [1990, 42], [2000, 88], [2010, 78], [2020, 52], [2024, 45], [2025, 44], [2026, 43]],
  "Tabnak": [[2003, 15], [2008, 38], [2015, 44], [2024, 38], [2025, 37], [2026, 36]],

  // --- Iraque ---
  "Kirkuk": [[1934, 22], [1940, 55], [1950, 120], [1960, 700], [1973, 1150], [1980, 1250], [1991, 140], [2000, 880], [2005, 520], [2014, 480], [2018, 420], [2024, 340], [2025, 340], [2026, 335]],
  "Zubair": [[1951, 12], [1960, 95], [1973, 210], [1980, 260], [1991, 20], [2000, 220], [2012, 280], [2018, 460], [2024, 430], [2025, 430], [2026, 425]],
  "Rumaila": [[1954, 40], [1960, 150], [1973, 450], [1980, 820], [1991, 90], [2000, 1150], [2005, 850], [2012, 1280], [2018, 1450], [2024, 1420], [2025, 1420], [2026, 1400]],
  "West Qurna": [[1999, 120], [2005, 180], [2012, 420], [2018, 860], [2024, 910], [2025, 910], [2026, 900]],
  "Majnoon": [[2013, 120], [2016, 220], [2020, 160], [2024, 240], [2025, 240], [2026, 235]],
  "Buzurgan (Maysan)": [[1976, 35], [1980, 95], [1985, 25], [2000, 75], [2014, 160], [2020, 230], [2024, 260], [2025, 265], [2026, 260]],
  "East Baghdad": [[1989, 12], [2000, 20], [2015, 25], [2020, 45], [2024, 85], [2025, 95], [2026, 95]],
  "Halfaya": [[2012, 70], [2014, 200], [2019, 370], [2024, 375], [2025, 380], [2026, 370]],
  "Gharraf": [[2013, 35], [2018, 95], [2024, 125], [2025, 130], [2026, 125]],
  "Khurmala (Curdistão)": [[2008, 25], [2014, 105], [2020, 130], [2023, 85], [2024, 95], [2025, 115], [2026, 130]],
  "Tawke e Shaikan (Curdistão)": [[2007, 15], [2012, 75], [2016, 145], [2022, 155], [2023, 65], [2024, 110], [2025, 125], [2026, 140]],
  "Khor Mor (Curdistão)": [[2008, 4], [2014, 9], [2020, 12], [2024, 15], [2025, 16], [2026, 17]],
  "Siba": [[2018, 1.5], [2022, 3.0], [2024, 3.5], [2025, 3.8], [2026, 4.0]],

  // --- Kuwait (+ Zona Neutra) ---
  "Burgan": [[1946, 16], [1950, 340], [1960, 1450], [1973, 2250], [1980, 1250], [1990, 680], [1991, 90], [1995, 1450], [2005, 1650], [2015, 1750], [2020, 1550], [2024, 1520], [2025, 1520], [2026, 1500]],
  "Wafra": [[1954, 15], [1965, 140], [1975, 150], [1991, 15], [2005, 220], [2014, 210], [2016, 0], [2020, 90], [2024, 140], [2025, 140], [2026, 140]],
  "Raudhatain": [[1959, 60], [1970, 380], [1985, 210], [1991, 25], [2005, 420], [2018, 520], [2024, 480], [2025, 480], [2026, 470]],
  "Khafji": [[1961, 20], [1970, 260], [1985, 210], [1991, 35], [2005, 290], [2014, 280], [2016, 0], [2020, 120], [2024, 170], [2025, 170], [2026, 170]],
  "Sabriyah e Bahrah": [[1962, 25], [1973, 140], [1985, 75], [1991, 10], [2005, 165], [2018, 195], [2024, 180], [2025, 180], [2026, 178]],
  "Minagish e Umm Gudair": [[1960, 20], [1973, 130], [1985, 65], [1991, 10], [2005, 140], [2018, 150], [2024, 135], [2025, 135], [2026, 132]],
  "Jurássico Norte (Kuwait)": [[2008, 4], [2014, 10], [2018, 15], [2022, 19], [2024, 21], [2025, 22], [2026, 24]],

  // --- Emirados Árabes ---
  "Umm Shaif": [[1962, 18], [1970, 140], [1980, 260], [1995, 290], [2010, 280], [2024, 300], [2025, 300], [2026, 305]],
  "Bab (Murban)": [[1963, 45], [1973, 380], [1985, 280], [2000, 420], [2014, 580], [2020, 610], [2024, 650], [2025, 650], [2026, 660]],
  "Bu Hasa": [[1965, 90], [1973, 520], [1985, 340], [2000, 540], [2015, 620], [2024, 650], [2025, 650], [2026, 660]],
  "Zakum": [[1967, 55], [1975, 360], [1990, 580], [2005, 760], [2018, 920], [2024, 1020], [2025, 1020], [2026, 1030]],
  "Fateh": [[1969, 35], [1975, 240], [1985, 330], [1995, 260], [2010, 100], [2024, 60], [2025, 60], [2026, 58]],
  "Asab": [[1973, 90], [1980, 280], [1995, 260], [2010, 310], [2020, 330], [2024, 340], [2025, 340], [2026, 345]],
  "Al Dabb'iya e Rumaitha": [[2006, 45], [2014, 110], [2020, 165], [2024, 180], [2025, 185], [2026, 190]],
  "SARB e Umm Lulu": [[2018, 50], [2021, 145], [2024, 210], [2025, 220], [2026, 230]],
  "Sajaa (Sharjah)": [[1982, 8], [1990, 22], [2000, 18], [2010, 10], [2024, 6], [2025, 6], [2026, 6]],
  "Habshan e Bab (Gás)": [[1984, 18], [1995, 52], [2005, 86], [2015, 98], [2024, 102], [2025, 104], [2026, 106]],
  "Shah (Al Hosn)": [[2015, 14], [2018, 28], [2024, 34], [2025, 38], [2026, 40]],

  // --- Catar ---
  "Dukhan": [[1949, 2], [1955, 115], [1970, 220], [1985, 160], [2000, 270], [2010, 230], [2024, 160], [2025, 160], [2026, 160]],
  "Al Shaheen": [[1994, 15], [2000, 120], [2008, 320], [2015, 300], [2024, 290], [2025, 290], [2026, 290]],
  "North Field": [[1991, 14], [1997, 38], [2005, 120], [2010, 320], [2015, 445], [2020, 465], [2024, 480], [2025, 480], [2026, 500]],
  "Idd El Shargi": [[1964, 25], [1973, 55], [1985, 20], [1998, 110], [2008, 95], [2020, 65], [2024, 58], [2025, 58], [2026, 56]],
  "Bul Hanine e Maydan Mahzam": [[1965, 40], [1973, 240], [1985, 120], [2000, 145], [2015, 110], [2024, 95], [2025, 95], [2026, 95]],

  // --- Omã ---
  "Fahud": [[1967, 57], [1970, 150], [1980, 95], [1995, 85], [2010, 75], [2024, 65], [2025, 65], [2026, 64]],
  "Yibal": [[1969, 80], [1978, 120], [1990, 165], [1997, 225], [2005, 110], [2015, 75], [2024, 55], [2025, 55], [2026, 54]],
  "Marmul": [[1980, 28], [1990, 75], [2005, 95], [2018, 110], [2024, 105], [2025, 105], [2026, 105]],
  "Khazzan": [[2017, 28], [2020, 42], [2024, 45], [2025, 45], [2026, 47]],
  "Qarn Alam": [[1975, 45], [1985, 60], [2000, 70], [2014, 75], [2024, 68], [2025, 68], [2026, 66]],
  "Lekhwair": [[1976, 22], [1985, 35], [1995, 95], [2010, 80], [2024, 72], [2025, 72], [2026, 70]],
  "Nimr e Amal": [[1986, 35], [1995, 115], [2010, 125], [2020, 135], [2024, 135], [2025, 135], [2026, 134]],
  "Mukhaizna": [[2000, 12], [2005, 15], [2010, 95], [2016, 125], [2024, 108], [2025, 108], [2026, 106]],
  "Saih Rawl e Saih Nihayda": [[1999, 12], [2002, 34], [2010, 58], [2016, 62], [2024, 46], [2025, 45], [2026, 44]],
  "Mabrouk (Bloco 10)": [[2023, 8], [2024, 14], [2025, 15], [2026, 15]],

  // --- Bahrein ---
  "Awali (Jebel Dukhan)": [[1933, 1], [1938, 22], [1950, 30], [1960, 45], [1970, 76], [1980, 48], [1990, 42], [2000, 37], [2010, 44], [2020, 44], [2025, 40], [2026, 39]],
  "Awali Khuff (Gás do Bahrein)": [[1970, 2], [1980, 9], [1990, 16], [2000, 25], [2010, 36], [2020, 45], [2024, 47], [2025, 48], [2026, 49]],
  // --- Entorno do Oriente Médio (Egito, Israel, Síria e Iêmen) ---
  "Belayim e El Morgan": [[1957, 15], [1970, 240], [1985, 520], [2000, 340], [2015, 210], [2024, 165], [2025, 160], [2026, 158]],
  "Zohr": [[2017, 10], [2019, 68], [2021, 76], [2024, 54], [2025, 50], [2026, 48]],
  "Tamar": [[2013, 18], [2017, 27], [2024, 28], [2025, 29], [2026, 30]],
  "Leviathan": [[2019, 4], [2021, 29], [2024, 33], [2025, 34], [2026, 35]],
  "Suwaydiyah (Rumeilan)": [[1968, 25], [1980, 150], [1995, 180], [2010, 130], [2015, 25], [2024, 35], [2025, 35], [2026, 35]],
  "Al-Omar (Deir ez-Zor)": [[1989, 55], [1996, 340], [2010, 185], [2015, 20], [2024, 25], [2025, 25], [2026, 25]],
  "Marib (Alif)": [[1986, 15], [1992, 185], [2002, 140], [2014, 55], [2016, 10], [2024, 15], [2025, 15], [2026, 15]],
  "Masila": [[1993, 45], [2001, 230], [2010, 145], [2016, 25], [2021, 45], [2023, 8], [2025, 8], [2026, 8]],
};

// Vazão dos dutos de src.mjs: oil em Mt/ano (1 Mt ≈ 20,08 kbpd), gas em bcm/ano (1 bcm ≈ 2,74 Mm³/d).
// Dutos fechados/destruídos vão a 0 a partir do ano de fechamento para não manter seta fantasma no mapa.
// 2026: média anual estimada com a guerra EUA/Israel–Irã (Ormuz fechado ou restrito desde 28/2/2026). Fontes de imprensa
// (Bloomberg/Kpler/Vortexa via Fortune, CNBC, Iran International, Rudaw, Al Jazeera); revisar quando o EI publicar 2026.
export const FLOW = {
  "Masjed Soleyman – Abadan": { u: "Mt", m: "e", p: { 1912: 0.1, 1920: 1.5, 1935: 5.5, 1950: 14, 1952: 1.5, 1960: 10, 1975: 14, 1982: 3, 1995: 9, 2010: 11, 2025: 10 } },
  "Kirkuk – Haifa (IPC)": { u: "Mt", m: "e", p: { 1934: 1.1, 1940: 2.2, 1947: 2.8, 1948: 0 } },
  "Kirkuk – Trípoli (IPC)": { u: "Mt", m: "e", p: { 1934: 1.1, 1945: 2.5, 1955: 8.5, 1965: 16, 1975: 14, 1980: 9, 1981: 0 } },
  "Arábia Saudita – Bahrein (AB)": { u: "Mt", m: "e", p: { 1945: 2.5, 1955: 6.5, 1970: 9.5, 1985: 10, 2000: 11, 2018: 11.5, 2025: 12 } },
  "Abqaiq – Ras Tanura / Ju'aymah": { u: "Mt", m: "e", p: { 1945: 3, 1955: 32, 1965: 75, 1973: 240, 1980: 320, 1985: 110, 1995: 220, 2005: 265, 2015: 285, 2020: 245, 2025: 245, 2026: 125 } },
  "Tapline (Trans-Arabian)": { u: "Mt", m: "e", p: { 1950: 8, 1958: 22, 1968: 24, 1975: 8, 1983: 2, 1990: 0 } },
  "Kirkuk – Baniyas": { u: "Mt", m: "e", p: { 1952: 8, 1960: 22, 1970: 34, 1979: 28, 1982: 0, 2000: 8, 2003: 0 } },
  "Sistema Kharg (Khuzistão–Ilha de Kharg)": { u: "Mt", m: "e", p: { 1960: 15, 1968: 75, 1974: 240, 1980: 45, 1986: 85, 1995: 125, 2005: 135, 2012: 75, 2017: 130, 2020: 42, 2024: 85, 2025: 85, 2026: 40 } },
  "Omã: Linha Principal (Marmul–Fahud–Mina al-Fahal)": { u: "Mt", m: "e", p: { 1967: 3, 1975: 17, 1985: 25, 1995: 42, 2005: 38, 2016: 49, 2024: 48, 2025: 48 } },
  "Eilat – Ashkelon (Trans-Israel)": { u: "Mt", m: "e", p: { 1968: 12, 1973: 42, 1978: 40, 1980: 3, 2003: 10, 2015: 14, 2025: 12 } },
  "Oleoduto Estratégico (Iraque Norte–Sul)": { u: "Mt", m: "e", p: { 1975: 25, 1980: 35, 1985: 28, 1991: 0, 2000: 12, 2010: 10, 2024: 18, 2025: 18 } },
  "Kirkuk – Ceyhan": { u: "Mt", m: "e", p: { 1977: 25, 1984: 48, 1989: 72, 1991: 0, 1997: 32, 2003: 6, 2010: 22, 2018: 21, 2022: 20, 2023: 4, 2024: 0, 2025: 0, 2026: 1 } },
  "SUMED (Suez–Mediterrâneo)": { u: "Mt", m: "e", p: { 1977: 35, 1985: 55, 1995: 95, 2005: 115, 2015: 90, 2020: 70, 2024: 35, 2025: 35, 2026: 60 } },
  "Petroline (Leste–Oeste)": { u: "Mt", m: "e", p: { 1981: 45, 1986: 85, 1992: 120, 2000: 110, 2010: 105, 2018: 115, 2024: 165, 2025: 165, 2026: 260 } },
  "IPSA (Iraque–Arábia Saudita)": { u: "Mt", m: "e", p: { 1985: 24, 1989: 68, 1990: 0 } },
  "Shaybah – Abqaiq": { u: "Mt", m: "e", p: { 1998: 12, 2005: 25, 2016: 48, 2024: 47, 2025: 47 } },
  "Habshan – Fujairah": { u: "Mt", m: "e", p: { 2012: 22, 2015: 58, 2020: 62, 2024: 74, 2025: 74, 2026: 80 } },
  "Curdistão Iraquiano – Fishkhabur (KRI)": { u: "Mt", m: "e", p: { 2013: 8, 2016: 26, 2020: 22, 2022: 21, 2023: 0, 2024: 0, 2025: 2.4, 2026: 10 } },
  "Goreh – Jask": { u: "Mt", m: "e", p: { 2021: 3, 2023: 4, 2025: 4, 2026: 2 } },
  "Kuwait: Campos – Mina al-Ahmadi e Al-Zour": { u: "Mt", m: "e", p: { 1946: 1, 1955: 54, 1973: 150, 1985: 53, 1991: 6, 2005: 128, 2015: 145, 2024: 130, 2025: 130, 2026: 90 } },
  "Sul do Iraque – Terminais de Al Faw / Basra": { u: "Mt", m: "e", p: { 1951: 1, 1960: 12, 1979: 88, 1982: 8, 1989: 35, 1991: 0, 2000: 70, 2010: 92, 2018: 172, 2024: 168, 2025: 170, 2026: 95 } },
  "Irã: Tronco Interno (Ahvaz – Isfahan – Teerã – Tabriz)": { u: "Mt", m: "e", p: { 1975: 18, 1985: 38, 2000: 58, 2015: 66, 2024: 70, 2025: 70, 2026: 68 } },
  "Marib – Ras Isa (Iêmen)": { u: "Mt", m: "e", p: { 1986: 1, 1994: 9, 2005: 6, 2014: 2.5, 2015: 0 } },
  "Omã: Tronco Central – Ras Markaz e Duqm": { u: "Mt", m: "e", p: { 2022: 2, 2024: 11, 2025: 12, 2026: 13 } },
  // --- Gasodutos (bcm/ano) ---
  "IGAT-1 (Irã–Azerbaijão / URSS)": { u: "bcm", m: "e", p: { 1970: 3, 1975: 9.5, 1980: 1.5, 1990: 2, 2005: 4, 2020: 5, 2025: 5 } },
  "Master Gas System (Shedgum – Yanbu)": { u: "bcm", m: "e", p: { 1981: 8, 1990: 26, 2000: 42, 2010: 76, 2018: 98, 2024: 112, 2025: 114 } },
  "Omã: Rede de Gás (Khazzan – Qalhat e Sohar)": { u: "bcm", m: "e", p: { 2000: 8, 2010: 25, 2018: 34, 2024: 38, 2025: 38 } },
  "Tabriz – Ancara (Irã–Turquia)": { u: "bcm", m: "e", p: { 2001: 1.5, 2005: 4.5, 2010: 7.8, 2015: 7.8, 2020: 5.3, 2024: 7.5, 2025: 7.5 } },
  "Rede IGAT (South Pars – Teerã / Noroeste)": { u: "bcm", m: "e", p: { 2002: 12, 2008: 48, 2015: 98, 2020: 145, 2024: 165, 2025: 168 } },
  "Gasoduto Árabe (Egito–Jordânia–Síria–Líbano)": { u: "bcm", m: "e", p: { 2003: 1.2, 2008: 5.5, 2012: 1.5, 2018: 1.0, 2024: 1.4, 2025: 1.4 } },
  "Dolphin (Catar–Emirados–Omã)": { u: "bcm", m: "d", p: { 2007: 9, 2008: 18.5, 2010: 20.6, 2015: 20.6, 2020: 20.6, 2024: 20.6, 2025: 20.6 } },
  "Irã – Iraque (Bagdá e Basra)": { u: "bcm", m: "e", p: { 2017: 3.5, 2019: 8.5, 2022: 9.2, 2024: 9.5, 2025: 9.5 } },
  "Turcomenistão – Irã (Korpeje–Kordkuy e Dauletabad–Khangiran)": { u: "bcm", m: "e", p: { 1997: 0.5, 2005: 5.5, 2012: 6.5, 2017: 1.5, 2022: 3.2, 2024: 3.5, 2025: 3.5 } },
  "EMG (Ashkelon – El Arish, Israel–Egito)": { u: "bcm", m: "e", p: { 2008: 1.8, 2010: 2.5, 2012: 0, 2019: 0, 2020: 2.2, 2023: 6.5, 2024: 7.2, 2025: 7.5, 2026: 7.5 } },
  // --- Polidutos de derivados e LGN (Mt/ano) ---
  "Poliduto Abadan – Ahvaz – Teerã": { u: "Mt", m: "e", p: { 1957: 1.5, 1970: 6.5, 1978: 11, 1982: 2, 1995: 9, 2015: 13, 2024: 14, 2025: 14 } },
  "Duto de LGN Shedgum – Yanbu": { u: "Mt", m: "e", p: { 1981: 6, 1990: 14, 2005: 20, 2018: 25, 2024: 27, 2025: 27 } },
  "Poliduto Dhahran – Riad": { u: "Mt", m: "e", p: { 1981: 4, 1995: 9, 2010: 15, 2024: 19, 2025: 19 } },
  "Poliduto Yanbu – Medina – Jeddah": { u: "Mt", m: "e", p: { 1985: 3, 2000: 7, 2015: 12, 2024: 15, 2025: 15 } },
};

// Participação aproximada de cada empresa na produção nacional por ano (0..1).
// O build.mjs multiplica pelo total anual do país; qualquer diferença até 100% cai em "outras".
export function companyShare(countryKey, y, fuel) {
  if (fuel === "o") {
    switch (countryKey) {
      case "sa": {
        const aoc = y >= 1961 && y <= 2000 ? 0.03 : 0;
        const chv = y >= 1954 ? (y >= 2016 && y <= 2019 ? 0 : 0.015) : 0;
        return { aramco: Math.max(0, 1 - aoc - chv), aoc, chevron: chv };
      }
      case "ir":
        if (y <= 1950) return { aioc: 1 };
        if (y <= 1953) return { nioc: 1 };
        if (y <= 1972) return { iop: 0.94, nioc: 0.06 };
        return { nioc: 1 };
      case "iq":
        if (y <= 1971) return { ipc: 0.92, inoc: y >= 1964 ? 0.08 : 0 };
        if (y >= 2008) {
          const krg = y >= 2023 && y <= 2024 ? 0.045 : 0.07;
          const cnpc = y >= 2011 ? 0.22 : 0;
          const eni = y >= 2011 ? 0.09 : 0;
          return { inoc: 1 - krg - cnpc - eni, cnpc, eni, krg };
        }
        return { inoc: 1 };
      case "kw": {
        const aoc = y >= 1961 && y <= 2000 ? 0.07 : 0;
        const chv = y >= 1954 ? (y >= 2016 && y <= 2019 ? 0 : 0.04) : 0;
        return { koc: Math.max(0, 1 - aoc - chv), aoc, chevron: chv };
      }
      case "ae": {
        if (y <= 1962) return { aioc: 1 };
        if (y <= 1968) return { ipc: 0.55, aioc: 0.45 };
        if (y <= 1973) return { ipc: 0.48, aioc: 0.38, dubaip: 0.14 };
        const dub = y <= 1995 ? 0.13 : y <= 2010 ? 0.06 : 0.025;
        return { adnoc: 1 - dub, dubaip: dub };
      }
      case "qa": {
        if (y <= 1963) return { ipc: 1 };
        if (y <= 1975) return { ipc: 0.65, shell: 0.35 };
        if (y === 1976) return { qe: 0.72, shell: 0.28 };
        const nth = y >= 1994 ? (y < 2005 ? 0.12 : 0.21) : 0;
        return { qe: 1 - nth, north: nth };
      }
      case "om":
        return y >= 2005 ? { pdo: 0.80, oxy: 0.12 } : { pdo: 0.92 };
      case "bh":
        return { bapco: 1 };
      default:
        return {};
    }
  } else {
    switch (countryKey) {
      case "sa":
        return { aramco: 1 };
      case "ir":
        if (y <= 1972) return { iop: 0.5, nioc: 0.5 };
        return { nioc: 1 };
      case "iq":
        if (y <= 1971) return { ipc: 0.85, inoc: y >= 1964 ? 0.15 : 0 };
        return { inoc: 1 };
      case "kw":
        return { koc: 1 };
      case "ae":
        if (y <= 1973) return { ipc: 0.5, aioc: 0.5 };
        return { adnoc: 0.94, dubaip: 0.06 };
      case "qa":
        if (y <= 1975) return { ipc: 0.8, shell: 0.2 };
        return { qe: 1 };
      case "om":
        return { pdo: y >= 2017 ? 0.72 : 0.95 };
      case "bh":
        return { bapco: 1 };
      default:
        return {};
    }
  }
}

// Comércio exterior por foco ("" = Região, ou código do país).
// Petróleo (oe, oi) em kbpd; gás (ge, gi) em bcm/ano.
// Todos os países usam nomes de public/atlas-shared/flags.js (FLAG_MAP).
export const TRADES_EST = {
  "": [
    { y: 1950, oe: { "Reino Unido": 310, "França": 240, "Estados Unidos": 190, "Itália": 160, "Países Baixos": 130, "Alemanha": 95, "Japão": 55, "Índia": 45 }, n: "Europa Ocidental absorve a maior parte do óleo do Golfo via Suez e oleodutos mediterrâneos" },
    { y: 1960, oe: { "Reino Unido": 620, "França": 520, "Itália": 480, "Japão": 450, "Alemanha": 410, "Estados Unidos": 340, "Países Baixos": 310, "Brasil": 95, "Índia": 110 }, n: "Reconstrução europeia e arranque do Japão multiplicam embarques" },
    { y: 1970, oe: { "Japão": 2850, "França": 1450, "Reino Unido": 1380, "Itália": 1320, "Alemanha": 1050, "Países Baixos": 980, "Estados Unidos": 420, "Brasil": 240, "Espanha": 410, "Índia": 210 }, ge: { "Rússia": 3.0 }, n: "Japão torna-se o maior comprador individual; começa o IGAT-1 ao Cáspio" },
    { y: 1973, brk: 1, oe: { "Japão": 3950, "França": 2050, "Itália": 1820, "Reino Unido": 1620, "Alemanha": 1320, "Países Baixos": 1240, "Estados Unidos": 860, "Espanha": 620, "Brasil": 530, "Coreia do Sul": 290, "Índia": 280 }, ge: { "Rússia": 8.5 }, n: "Primeiro choque do petróleo: dependência europeia e japonesa no auge" },
    { y: 1978, oe: { "Japão": 3650, "Estados Unidos": 1950, "França": 1720, "Itália": 1420, "Alemanha": 1050, "Reino Unido": 780, "Países Baixos": 890, "Brasil": 560, "Coreia do Sul": 440, "Índia": 310 }, ge: { "Rússia": 8.0, "Japão": 1.6 }, n: "Início do GNL em Das Island (Emirados) para o Japão" },
    { y: 1980, brk: 1, oe: { "Japão": 3350, "Estados Unidos": 1720, "França": 1450, "Itália": 1120, "Alemanha": 820, "Países Baixos": 740, "Coreia do Sul": 460, "Brasil": 480, "Índia": 320 }, ge: { "Rússia": 1.5, "Japão": 2.6 }, n: "Revolução Iraniana e início da guerra Irã–Iraque reduzem exportações do norte do Golfo" },
    { y: 1985, oe: { "Japão": 2250, "França": 520, "Itália": 480, "Estados Unidos": 410, "Coreia do Sul": 390, "Singapura": 340, "Índia": 260, "Brasil": 240, "Países Baixos": 310 }, ge: { "Japão": 3.0, "Rússia": 1.0 }, n: "Mar do Norte e colapso da demanda ocidental derrubam embarques sauditas" },
    { y: 1990, brk: 1, oe: { "Japão": 3050, "Estados Unidos": 1680, "Coreia do Sul": 680, "França": 640, "Itália": 540, "Singapura": 520, "Países Baixos": 480, "Índia": 390, "Taiwan": 310, "Brasil": 290 }, ge: { "Japão": 3.4, "Rússia": 2.0 }, n: "Invasão do Kuwait e embargo sobre o Iraque redesenham fluxos" },
    { y: 1995, oe: { "Japão": 3480, "Estados Unidos": 1620, "Coreia do Sul": 1180, "Singapura": 640, "França": 610, "Índia": 520, "Taiwan": 450, "Itália": 440, "China": 210 }, ge: { "Japão": 5.0 }, n: "Ásia Oriental já responde por mais da metade das vendas do Golfo" },
    { y: 2000, oe: { "Japão": 3820, "Estados Unidos": 1950, "Coreia do Sul": 1650, "China": 680, "Índia": 740, "Singapura": 690, "Taiwan": 540, "Países Baixos": 520, "França": 490 }, ge: { "Japão": 13.5, "Coreia do Sul": 4.2, "Índia": 0.4 }, n: "GNL do Catar (1997) e de Omã (2000) escalam exportações de gás para a Ásia" },
    { y: 2005, oe: { "Japão": 3920, "Estados Unidos": 2050, "Coreia do Sul": 1780, "China": 1380, "Índia": 1150, "Singapura": 780, "Taiwan": 640, "Países Baixos": 510, "Itália": 460 }, ge: { "Japão": 17.5, "Coreia do Sul": 9.5, "Índia": 6.2, "Espanha": 4.8, "Turquia": 4.5 }, n: "China e Índia ultrapassam a Europa Ocidental no petróleo do Golfo" },
    { y: 2010, oe: { "China": 2380, "Japão": 3350, "Coreia do Sul": 1920, "Índia": 1860, "Estados Unidos": 1620, "Singapura": 890, "Taiwan": 690, "Itália": 410, "Países Baixos": 390 }, ge: { "Japão": 22.5, "Coreia do Sul": 13.8, "Índia": 11.4, "Reino Unido": 13.5, "Turquia": 7.8, "China": 4.2, "Itália": 5.5 }, n: "Catar atinge pico de expansão de trens de GNL e abastece Europa e Ásia" },
    { y: 2014, oe: { "China": 3250, "Índia": 2580, "Japão": 3080, "Coreia do Sul": 2050, "Estados Unidos": 1520, "Singapura": 920, "Taiwan": 710, "Itália": 380, "Países Baixos": 340 }, ge: { "Japão": 31.0, "Coreia do Sul": 18.2, "Índia": 15.8, "China": 11.5, "Reino Unido": 9.8, "Turquia": 8.9, "Itália": 5.8 }, n: "Revolução do xisto reduz compras americanas; eixo asiático domina" },
    { y: 2018, oe: { "China": 4120, "Índia": 3150, "Japão": 2860, "Coreia do Sul": 2240, "Estados Unidos": 1240, "Singapura": 960, "Taiwan": 740, "Países Baixos": 420, "Turquia": 410 }, ge: { "China": 14.5, "Índia": 15.6, "Japão": 22.4, "Coreia do Sul": 21.8, "Turquia": 7.8, "Reino Unido": 4.5, "Itália": 6.4 }, n: "Sanções dos EUA ao Irã redirecionam petróleo iraniano para a China" },
    { y: 2020, brk: 1, oe: { "China": 4380, "Índia": 2760, "Japão": 2340, "Coreia do Sul": 1920, "Singapura": 820, "Estados Unidos": 740, "Taiwan": 680, "Países Baixos": 350 }, ge: { "China": 15.2, "Índia": 14.8, "Japão": 18.9, "Coreia do Sul": 16.5, "Turquia": 5.3, "Itália": 6.6, "Reino Unido": 6.2 }, n: "Pandemia reduz embarques; OPEP+ corta oferta" },
    { y: 2022, oe: { "China": 4680, "Índia": 3020, "Japão": 2580, "Coreia do Sul": 2080, "Singapura": 890, "Estados Unidos": 690, "Taiwan": 710, "Países Baixos": 430, "Turquia": 390 }, ge: { "China": 22.8, "Índia": 15.4, "Coreia do Sul": 17.6, "Japão": 11.2, "Itália": 7.2, "Turquia": 9.4, "Polônia": 2.9, "Bélgica": 5.8 }, n: "Crise do gás na Europa eleva compras europeias de GNL catari e refino do Golfo" },
    { y: 2024, oe: { "China": 4890, "Índia": 2920, "Japão": 2490, "Coreia do Sul": 2140, "Singapura": 940, "Taiwan": 730, "Estados Unidos": 560, "Países Baixos": 440, "Egito": 310, "Turquia": 320 }, ge: { "China": 25.6, "Índia": 16.2, "Coreia do Sul": 15.4, "Japão": 10.6, "Itália": 6.8, "Turquia": 7.5, "Bélgica": 4.9, "Polônia": 3.2 }, n: "Mais de 75% do petróleo do Golfo segue para a Ásia; ataques no Mar Vermelho desviam rotas pelo Cabo" },
    { y: 2025, oe: { "China": 4950, "Índia": 2980, "Japão": 2450, "Coreia do Sul": 2150, "Singapura": 950, "Taiwan": 740, "Estados Unidos": 540, "Países Baixos": 430, "Egito": 320, "Turquia": 310 }, ge: { "China": 26.2, "Índia": 16.8, "Coreia do Sul": 15.2, "Japão": 10.4, "Itália": 6.6, "Turquia": 7.5, "Bélgica": 4.8, "Polônia": 3.4 }, n: "Estimativa 2025 baseada em fluxos de 2024–2025" },
    { y: 2026, oe: { "China": 4850, "Índia": 2920, "Japão": 2380, "Coreia do Sul": 2100, "Singapura": 940, "Taiwan": 720, "Estados Unidos": 510, "Países Baixos": 420, "Egito": 330, "Turquia": 310 }, ge: { "China": 27.5, "Índia": 17.4, "Coreia do Sul": 15.4, "Japão": 10.2, "Itália": 6.8, "Turquia": 7.5, "Bélgica": 5.0, "Polônia": 3.6 }, n: "Estimativa 2026 (EIA/OPEP): desvios no Mar Vermelho e Ormuz elevam rotas alternativas" },
  ],
  sa: [
    { y: 1950, oe: { "Estados Unidos": 120, "Reino Unido": 90, "França": 75, "Itália": 65, "Bahrein": 60, "Países Baixos": 40 }, n: "Tapline e Ras Tanura levam óleo saudita ao Atlântico e ao Bahrein" },
    { y: 1960, oe: { "Japão": 210, "Itália": 190, "Reino Unido": 160, "França": 150, "Estados Unidos": 140, "Bahrein": 130, "Alemanha": 110, "Brasil": 45 } },
    { y: 1973, brk: 1, oe: { "Japão": 1350, "França": 720, "Itália": 680, "Estados Unidos": 580, "Reino Unido": 560, "Países Baixos": 490, "Alemanha": 440, "Espanha": 290, "Brasil": 260, "Bahrein": 190 } },
    { y: 1980, brk: 1, oe: { "Japão": 1650, "Estados Unidos": 1320, "França": 780, "Itália": 620, "Alemanha": 480, "Países Baixos": 440, "Coreia do Sul": 280, "Brasil": 240, "Bahrein": 195 } },
    { y: 1985, oe: { "Japão": 820, "Estados Unidos": 210, "França": 190, "Coreia do Sul": 180, "Bahrein": 190, "Singapura": 160 } },
    { y: 1991, oe: { "Estados Unidos": 1780, "Japão": 1250, "Coreia do Sul": 450, "França": 380, "Países Baixos": 280, "Singapura": 260, "Brasil": 190, "Bahrein": 210 } },
    { y: 2000, oe: { "Estados Unidos": 1560, "Japão": 1350, "Coreia do Sul": 760, "Singapura": 340, "Índia": 260, "China": 150, "Países Baixos": 240, "Bahrein": 220 } },
    { y: 2010, oe: { "Japão": 1180, "Estados Unidos": 1120, "China": 920, "Coreia do Sul": 820, "Índia": 590, "Singapura": 350, "Taiwan": 280, "Bahrein": 225 } },
    { y: 2018, oe: { "China": 1150, "Japão": 1180, "Coreia do Sul": 910, "Índia": 810, "Estados Unidos": 920, "Taiwan": 310, "Egito": 240, "Bahrein": 225 } },
    { y: 2022, oe: { "China": 1750, "Japão": 1090, "Coreia do Sul": 860, "Índia": 790, "Estados Unidos": 460, "Egito": 260, "Taiwan": 290, "Países Baixos": 220, "Bahrein": 230 } },
    { y: 2024, oe: { "China": 1580, "Japão": 1020, "Coreia do Sul": 840, "Índia": 710, "Estados Unidos": 310, "Egito": 250, "Taiwan": 270, "Polônia": 210, "Bahrein": 230 }, n: "China, Japão, Coreia e Índia absorvem ~70% das exportações sauditas" },
    { y: 2025, oe: { "China": 1600, "Japão": 1010, "Coreia do Sul": 840, "Índia": 730, "Estados Unidos": 290, "Egito": 250, "Taiwan": 270, "Polônia": 210, "Bahrein": 230 } },
    { y: 2026, oe: { "China": 1560, "Japão": 980, "Coreia do Sul": 820, "Índia": 720, "Estados Unidos": 270, "Egito": 260, "Taiwan": 260, "Polônia": 210, "Bahrein": 230 }, n: "Estimativa 2026 (OPEP+/EIA)" },
  ],
  ir: [
    { y: 1950, oe: { "Reino Unido": 190, "França": 90, "Itália": 70, "Índia": 60, "Alemanha": 50 }, n: "Abadan abastece o Império Britânico e a Europa" },
    { y: 1960, oe: { "Reino Unido": 210, "Japão": 180, "Alemanha": 150, "França": 120, "Itália": 110, "Índia": 80 } },
    { y: 1973, brk: 1, oe: { "Japão": 1520, "Reino Unido": 620, "Alemanha": 540, "França": 490, "Itália": 420, "Países Baixos": 360, "Estados Unidos": 240, "Índia": 140 }, ge: { "Rússia": 8.5 } },
    { y: 1980, brk: 1, oe: { "Japão": 320, "Espanha": 95, "Itália": 90, "Turquia": 70, "Índia": 65 }, ge: { "Rússia": 1.5 }, n: "Crise dos reféns e guerra com o Iraque derrubam vendas" },
    { y: 1995, oe: { "Japão": 420, "Coreia do Sul": 240, "Itália": 240, "Turquia": 140, "França": 160, "Índia": 110, "China": 80 } },
    { y: 2005, oe: { "Japão": 560, "China": 320, "Coreia do Sul": 240, "Índia": 190, "Itália": 210, "Turquia": 160, "Grécia": 120 }, ge: { "Turquia": 4.5, "Rússia": 1.2 }, gi: { "Turcomenistão": 5.5 } },
    { y: 2012, brk: 1, oe: { "China": 440, "Índia": 290, "Japão": 190, "Coreia do Sul": 160, "Turquia": 140 }, ge: { "Turquia": 7.6, "Rússia": 1.0 }, gi: { "Turcomenistão": 6.5 }, n: "Embargo europeu e sanções de 2012 concentram clientes na Ásia" },
    { y: 2017, oe: { "China": 660, "Índia": 470, "Coreia do Sul": 380, "Itália": 180, "Turquia": 210, "Japão": 170, "Espanha": 120 }, ge: { "Turquia": 8.9, "Iraque": 3.5 }, n: "Alívio temporário do acordo nuclear (JCPOA)" },
    { y: 2020, brk: 1, oe: { "China": 390, "Iraque": 20, "Turquia": 10 }, ge: { "Turquia": 5.3, "Iraque": 8.5 }, n: "Sanções máximas dos EUA; China absorve quase todo o óleo exportado" },
    { y: 2024, oe: { "China": 1420, "Malásia": 80, "Emirados Árabes": 35 }, ge: { "Iraque": 9.5, "Turquia": 7.5 }, n: "Exportações iranianas reagem via frota paralela com destino quase exclusivo à China" },
    { y: 2025, oe: { "China": 1450, "Malásia": 80, "Emirados Árabes": 35 }, ge: { "Iraque": 9.5, "Turquia": 7.5 } },
    { y: 2026, oe: { "China": 1400, "Malásia": 80, "Emirados Árabes": 35 }, ge: { "Iraque": 9.5, "Turquia": 7.5 }, n: "Estimativa 2026 (EIA/Kpler)" },
  ],
  iq: [
    { y: 1950, oe: { "França": 45, "Reino Unido": 35, "Itália": 25 }, n: "Oleodutos da IPC ao Mediterrâneo" },
    { y: 1960, oe: { "França": 260, "Itália": 210, "Reino Unido": 170, "Países Baixos": 85, "Brasil": 30 } },
    { y: 1973, brk: 1, oe: { "França": 490, "Itália": 380, "Brasil": 180, "Reino Unido": 160, "Espanha": 120, "Japão": 90 } },
    { y: 1980, brk: 1, oe: { "França": 520, "Itália": 340, "Brasil": 320, "Japão": 310, "Espanha": 150, "Turquia": 110 } },
    { y: 1988, oe: { "Estados Unidos": 350, "Turquia": 320, "Brasil": 210, "França": 190, "Itália": 160, "Japão": 180 }, n: "Escoamento via IPSA (Arábia Saudita) e Ceyhan (Turquia)" },
    { y: 1991, brk: 1, oe: { "Turquia": 25 }, n: "Embargo da ONU paralisa quase todas as exportações" },
    { y: 2000, oe: { "Estados Unidos": 620, "França": 180, "Itália": 170, "Espanha": 140, "Turquia": 130, "Índia": 110 }, n: "Programa Petróleo por Alimentos" },
    { y: 2010, oe: { "Estados Unidos": 420, "Índia": 360, "China": 230, "Coreia do Sul": 210, "Itália": 180, "Turquia": 140 } },
    { y: 2018, oe: { "Índia": 980, "China": 910, "Estados Unidos": 520, "Coreia do Sul": 380, "Turquia": 240, "Itália": 220, "Grécia": 160 }, gi: { "Irã": 6.5 } },
    { y: 2024, oe: { "China": 1180, "Índia": 1020, "Coreia do Sul": 340, "Estados Unidos": 190, "Grécia": 140, "Itália": 130, "Turquia": 110 }, gi: { "Irã": 9.5 }, n: "China e Índia compram ~60% do óleo; KRI parado após 2023" },
    { y: 2025, oe: { "China": 1200, "Índia": 1030, "Coreia do Sul": 340, "Estados Unidos": 180, "Grécia": 140, "Itália": 130, "Turquia": 110 }, gi: { "Irã": 9.5 } },
    { y: 2026, oe: { "China": 1180, "Índia": 1020, "Coreia do Sul": 330, "Estados Unidos": 170, "Grécia": 140, "Itália": 130, "Turquia": 110 }, gi: { "Irã": 9.5 }, n: "Estimativa 2026 (OPEP/EIA)" },
  ],
  kw: [
    { y: 1950, oe: { "Reino Unido": 140, "Estados Unidos": 65, "França": 45, "Itália": 35 } },
    { y: 1960, oe: { "Reino Unido": 510, "Japão": 290, "Itália": 240, "França": 190, "Países Baixos": 140, "Estados Unidos": 130 } },
    { y: 1973, brk: 1, oe: { "Japão": 680, "Reino Unido": 460, "França": 380, "Países Baixos": 320, "Itália": 260, "Coreia do Sul": 130, "Taiwan": 110 } },
    { y: 1985, oe: { "Japão": 240, "Países Baixos": 110, "Itália": 95, "Coreia do Sul": 80, "Taiwan": 75 } },
    { y: 1991, brk: 1, oe: { "Japão": 15 }, n: "Poços incendiados durante a Guerra do Golfo" },
    { y: 2000, oe: { "Japão": 490, "Coreia do Sul": 290, "Estados Unidos": 260, "Singapura": 190, "Índia": 180, "Taiwan": 160 } },
    { y: 2014, oe: { "China": 390, "Índia": 370, "Coreia do Sul": 390, "Japão": 310, "Estados Unidos": 310, "Taiwan": 190 }, gi: { "Catar": 3.5 } },
    { y: 2024, oe: { "China": 450, "Coreia do Sul": 380, "Índia": 310, "Japão": 250, "Taiwan": 180, "Estados Unidos": 65 }, gi: { "Catar": 8.4 }, n: "Kuwait importa GNL do Catar para geração elétrica no verão" },
    { y: 2025, oe: { "China": 460, "Coreia do Sul": 380, "Índia": 320, "Japão": 245, "Taiwan": 180, "Estados Unidos": 60 }, gi: { "Catar": 8.6 } },
    { y: 2026, oe: { "China": 455, "Coreia do Sul": 375, "Índia": 315, "Japão": 240, "Taiwan": 175, "Estados Unidos": 55 }, gi: { "Catar": 8.8 }, n: "Estimativa 2026 (OPEP/EIA)" },
  ],
  ae: [
    { y: 1965, oe: { "Reino Unido": 90, "França": 70, "Japão": 65, "Alemanha": 40 } },
    { y: 1973, brk: 1, oe: { "Japão": 520, "França": 280, "Reino Unido": 190, "Alemanha": 140, "Estados Unidos": 95 } },
    { y: 1980, oe: { "Japão": 640, "França": 240, "Estados Unidos": 180, "Países Baixos": 95, "Índia": 80 }, ge: { "Japão": 2.6 } },
    { y: 1995, oe: { "Japão": 1080, "Coreia do Sul": 290, "Singapura": 220, "Índia": 160, "Taiwan": 110 }, ge: { "Japão": 6.4 } },
    { y: 2010, oe: { "Japão": 820, "Índia": 360, "Coreia do Sul": 320, "Singapura": 240, "China": 160, "Taiwan": 140 }, ge: { "Japão": 7.2 }, gi: { "Catar": 18.0 }, n: "Gasoduto Dolphin supre EAU com gás catari; Das Island exporta GNL" },
    { y: 2018, oe: { "Japão": 860, "Índia": 440, "China": 390, "Coreia do Sul": 310, "Singapura": 290, "Taiwan": 160 }, ge: { "Japão": 5.8, "Índia": 1.8 }, gi: { "Catar": 18.0 } },
    { y: 2024, oe: { "Japão": 980, "China": 520, "Índia": 410, "Coreia do Sul": 290, "Singapura": 340, "Taiwan": 160 }, ge: { "Japão": 4.2, "Índia": 2.4, "China": 1.2 }, gi: { "Catar": 18.0 }, n: "Fujairah cresce como polo exportador fora de Ormuz" },
    { y: 2025, oe: { "Japão": 970, "China": 540, "Índia": 420, "Coreia do Sul": 290, "Singapura": 350, "Taiwan": 160 }, ge: { "Japão": 4.0, "Índia": 2.5, "China": 1.4 }, gi: { "Catar": 18.0 } },
    { y: 2026, oe: { "Japão": 960, "China": 560, "Índia": 430, "Coreia do Sul": 295, "Singapura": 355, "Taiwan": 160 }, ge: { "Japão": 4.0, "Índia": 2.6, "China": 1.5 }, gi: { "Catar": 18.0 }, n: "Estimativa 2026 (EIA/Kpler)" },
  ],
  qa: [
    { y: 1955, oe: { "Reino Unido": 45, "França": 35, "Itália": 20 } },
    { y: 1973, brk: 1, oe: { "Reino Unido": 130, "França": 120, "Japão": 110, "Países Baixos": 85, "Itália": 65 } },
    { y: 1990, oe: { "Japão": 220, "Singapura": 65, "Coreia do Sul": 45, "Índia": 30 } },
    { y: 2000, oe: { "Japão": 410, "Coreia do Sul": 130, "Singapura": 95, "Índia": 55 }, ge: { "Japão": 8.0, "Coreia do Sul": 4.2, "Espanha": 0.4 } },
    { y: 2010, oe: { "Japão": 460, "Coreia do Sul": 160, "Índia": 140, "Singapura": 120, "China": 75 }, ge: { "Emirados Árabes": 18.0, "Reino Unido": 13.5, "Coreia do Sul": 10.6, "Japão": 10.4, "Índia": 10.8, "Itália": 5.5, "Espanha": 5.2, "China": 4.2, "Omã": 2.6 }, n: "Catar torna-se o maior exportador mundial de GNL" },
    { y: 2018, oe: { "Japão": 360, "Coreia do Sul": 180, "Índia": 150, "Singapura": 140, "China": 95 }, ge: { "Emirados Árabes": 18.0, "Coreia do Sul": 19.2, "Índia": 14.5, "China": 12.8, "Japão": 13.5, "Itália": 6.4, "Reino Unido": 4.5, "Taiwan": 5.6, "Kuwait": 5.2, "Omã": 2.6 } },
    { y: 2024, oe: { "Japão": 310, "Coreia do Sul": 190, "China": 180, "Índia": 160, "Singapura": 150 }, ge: { "China": 23.8, "Emirados Árabes": 18.0, "Índia": 14.2, "Coreia do Sul": 12.4, "Kuwait": 8.4, "Itália": 6.8, "Taiwan": 6.2, "Bélgica": 4.9, "Japão": 4.2, "Polônia": 3.2, "Omã": 2.6 }, n: "Contratos de longo prazo com China e Europa (Itália, Polônia, Bélgica)" },
    { y: 2025, oe: { "Japão": 300, "Coreia do Sul": 190, "China": 185, "Índia": 165, "Singapura": 150 }, ge: { "China": 24.4, "Emirados Árabes": 18.0, "Índia": 14.6, "Coreia do Sul": 12.2, "Kuwait": 8.6, "Itália": 6.6, "Taiwan": 6.4, "Bélgica": 4.8, "Japão": 4.2, "Polônia": 3.4, "Omã": 2.6 } },
    { y: 2026, oe: { "Japão": 295, "Coreia do Sul": 190, "China": 190, "Índia": 165, "Singapura": 150 }, ge: { "China": 25.8, "Emirados Árabes": 18.0, "Índia": 15.2, "Coreia do Sul": 12.5, "Kuwait": 8.8, "Itália": 6.8, "Taiwan": 6.6, "Bélgica": 5.0, "Japão": 4.2, "Polônia": 3.6, "Omã": 2.6 }, n: "Estimativa 2026 (GIIGNL/EIA): expansão do North Field" },
  ],
  om: [
    { y: 1970, oe: { "Japão": 160, "Países Baixos": 65, "França": 45, "Reino Unido": 35 } },
    { y: 1985, oe: { "Japão": 280, "Coreia do Sul": 85, "Taiwan": 45, "Estados Unidos": 25 } },
    { y: 2000, oe: { "Japão": 290, "China": 260, "Coreia do Sul": 160, "Taiwan": 75, "Índia": 45 }, ge: { "Japão": 1.2, "Coreia do Sul": 1.1 } },
    { y: 2015, oe: { "China": 650, "Taiwan": 95, "Japão": 55, "Coreia do Sul": 45, "Índia": 40 }, ge: { "Japão": 3.6, "Coreia do Sul": 5.2, "Taiwan": 1.4 }, gi: { "Catar": 2.6 } },
    { y: 2024, oe: { "China": 740, "Índia": 45, "Coreia do Sul": 35, "Japão": 25 }, ge: { "Coreia do Sul": 5.8, "Japão": 3.4, "China": 1.6, "Índia": 1.2 }, gi: { "Catar": 2.6 }, n: "China absorve quase 90% do óleo omani; Qalhat exporta GNL fora de Ormuz" },
    { y: 2025, oe: { "China": 750, "Índia": 45, "Coreia do Sul": 35, "Japão": 25 }, ge: { "Coreia do Sul": 5.8, "Japão": 3.4, "China": 1.8, "Índia": 1.2 }, gi: { "Catar": 2.6 } },
    { y: 2026, oe: { "China": 740, "Índia": 45, "Coreia do Sul": 35, "Japão": 25 }, ge: { "Coreia do Sul": 5.9, "Japão": 3.4, "China": 1.9, "Índia": 1.2 }, gi: { "Catar": 2.6 }, n: "Estimativa 2026 (EIA/Kpler)" },
  ],
  bh: [
    { y: 1950, oe: { "Reino Unido": 55, "Índia": 30 }, oi: { "Arábia Saudita": 60 }, n: "Refinaria de Sitra processa óleo de Awali e da Arábia Saudita" },
    { y: 1973, brk: 1, oe: { "Japão": 85, "Índia": 45, "Reino Unido": 35, "Singapura": 25 }, oi: { "Arábia Saudita": 190 } },
    { y: 1995, oe: { "Índia": 75, "Japão": 45, "Singapura": 40, "Emirados Árabes": 30 }, oi: { "Arábia Saudita": 210 } },
    { y: 2015, oe: { "Índia": 65, "Singapura": 55, "Emirados Árabes": 45, "Japão": 35 }, oi: { "Arábia Saudita": 225 } },
    { y: 2024, oe: { "Índia": 70, "Singapura": 55, "Emirados Árabes": 45, "Egito": 35 }, oi: { "Arábia Saudita": 230 }, n: "Bahrein importa óleo saudita via oleoduto AB-4 e exporta derivados de Sitra" },
    { y: 2025, oe: { "Índia": 70, "Singapura": 55, "Emirados Árabes": 45, "Egito": 35 }, oi: { "Arábia Saudita": 230 } },
    { y: 2026, oe: { "Índia": 70, "Singapura": 55, "Emirados Árabes": 45, "Egito": 35 }, oi: { "Arábia Saudita": 230 } },
  ],
};

export const TSRC = [
  [1978, "Energy Institute / OPEP / estimativas históricas por rota · por país ≈", "—"],
  [2000, "OPEP Annual Statistical Bulletin / IEA / EI · por país ≈", "GIIGNL / EI (GNL e duto IGAT-1) · por país ≈"],
  [2026, "EI Statistical Review 2026 / OPEP / JODI / Kpler · por país ≈ (2026 est.)", "EI Statistical Review 2026 / GIIGNL (2026 est.) · por país ≈"],
];

// Série final de comércio: Comtrade + Energy Institute onde passam na regra de qualidade, estimativa nos demais anos.
// Gerada por comtrade-aplica.mjs (trades_final.json). Sem esse arquivo, vale só a estimativa à mão (TRADES_EST).
import { readFileSync as _rf } from "node:fs";
const _FIN = (() => { try { return JSON.parse(_rf(new URL("./trades_final.json", import.meta.url), "utf8")); } catch { return null; } })();
export const TRADES = _FIN ? _FIN.trades : TRADES_EST;
export const TSRCS = _FIN ? _FIN.tsrcs : Object.fromEntries(Object.keys(TRADES_EST).map((k) => [k, TSRC]));

// Taxa de câmbio média anual aproximada (moeda local por US$) para os países em foco.
// As moedas do CCG (Arábia Saudita, EAU, Catar, Omã, Bahrein, Kuwait) são ancoradas ao dólar há décadas;
// o destaque histórico mais acentuado é a trajetória do rial iraniano e do dinar iraquiano.
export const FX_UNITS = {
  "": "",
  sa: "SAR/US$",
  ir: "IRR/US$",
  iq: "IQD/US$",
  kw: "KWD/US$",
  ae: "AED/US$",
  qa: "QAR/US$",
  om: "OMR/US$",
  bh: "BHD/US$",
};

export const FXS = {
  "": {},
  sa: { 1970: 4.5, 1973: 3.7, 1975: 3.52, 1980: 3.33, 1986: 3.75, 1990: 3.75, 2000: 3.75, 2010: 3.75, 2020: 3.75, 2025: 3.75, 2026: 3.75 },
  ir: { 1970: 76, 1978: 70, 1980: 71, 1985: 91, 1993: 1750, 2000: 8100, 2005: 8960, 2010: 10250, 2012: 26000, 2015: 33000, 2018: 95000, 2020: 230000, 2022: 320000, 2024: 610000, 2025: 780000, 2026: 890000 },
  iq: { 1970: 0.36, 1980: 0.30, 1990: 0.31, 1995: 1600, 2000: 1930, 2003: 1890, 2005: 1470, 2010: 1170, 2015: 1185, 2020: 1210, 2021: 1460, 2023: 1310, 2025: 1310, 2026: 1310 },
  kw: { 1970: 0.36, 1975: 0.29, 1980: 0.27, 1990: 0.29, 2000: 0.31, 2010: 0.29, 2020: 0.31, 2025: 0.31, 2026: 0.31 },
  ae: { 1973: 3.96, 1980: 3.71, 1985: 3.67, 1995: 3.67, 2005: 3.67, 2015: 3.67, 2025: 3.67, 2026: 3.67 },
  qa: { 1973: 3.96, 1980: 3.64, 1990: 3.64, 2000: 3.64, 2010: 3.64, 2020: 3.64, 2025: 3.64, 2026: 3.64 },
  om: { 1970: 0.42, 1975: 0.35, 1986: 0.385, 2000: 0.385, 2015: 0.385, 2025: 0.385, 2026: 0.385 },
  bh: { 1970: 0.48, 1975: 0.40, 1980: 0.376, 1995: 0.376, 2010: 0.376, 2025: 0.376, 2026: 0.376 },
};
