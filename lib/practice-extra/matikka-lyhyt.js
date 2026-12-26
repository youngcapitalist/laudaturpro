import { buildQuestions } from "./build.js";

const P = "Prosentit ja verrannot";
const Y = "Yhtälöt arjen tilanteissa";
const F = "Funktiot ja kuvaajat";
const T = "Tilastot";
const TN = "Todennäköisyys";
const TA = "Talouden matematiikka";
const G = "Geometria";

export const MATIKKA_LYHYT_EXTRA = buildQuestions("matikka-lyhyt", "mab", [
  // Prosentit ja verrannot
  [P, "Takin hinta 120 € alennetaan 30 %. Mikä on uusi hinta?", ["84 €", "90 €", "36 €", "114 €"],
    "Alennuksen jälkeen jää 100 % − 30 % = 70 % hinnasta: 0,70 · 120 € = 84 €. (36 € on itse alennuksen suuruus.)"],
  [P, "Lipun hinta nousi 50 eurosta 60 euroon. Kuinka monta prosenttia hinta nousi?", ["20 %", "10 %", "16,7 %", "25 %"],
    "Muutos jaetaan aina alkuperäisellä arvolla: (60 − 50) / 50 = 0,20 = 20 %. Jos hinta laskisi 60 eurosta 50 euroon, lasku olisi 10/60 ≈ 16,7 %."],
  [P, "Hinta laski 60 eurosta 45 euroon. Kuinka monta prosenttia hinta laski?", ["25 %", "15 %", "33,3 %", "75 %"],
    "Lasku 15 € suhteutetaan alkuperäiseen hintaan: 15 / 60 = 0,25 = 25 %. Jakaja on aina muutosta edeltävä arvo."],
  [P, "Tuote maksaa 20 %:n alennuksen jälkeen 64 €. Mikä oli alkuperäinen hinta?", ["80 €", "76,80 €", "84 €", "51,20 €"],
    "Alennettu hinta on 80 % alkuperäisestä: 0,8x = 64 → x = 64 / 0,8 = 80 €. Yleinen virhe on lisätä 20 % hintaan 64 €, jolloin saadaan väärin 76,80 €."],
  [P, "Hinta nousee ensin 10 % ja laskee sitten 10 %. Miten hinta muuttuu alkuperäiseen verrattuna?", ["Laskee 1 %", "Ei muutu", "Nousee 1 %", "Laskee 10 %"],
    "Muutoskertoimet kerrotaan: 1,10 · 0,90 = 0,99, joten hinta on 99 % alkuperäisestä eli 1 % pienempi. Prosentteja ei voi suoraan laskea yhteen."],
  [P, "300 gramman liuoksessa on 12 g suolaa. Mikä on suolapitoisuus?", ["4 %", "3,6 %", "12 %", "0,4 %"],
    "Pitoisuus = osa / kokonaisuus = 12 / 300 = 0,04 = 4 %."],
  [P, "Kartan mittakaava on 1 : 25 000. Kartalla kahden paikan etäisyys on 4 cm. Kuinka pitkä matka on luonnossa?", ["1 km", "100 m", "10 km", "250 m"],
    "4 cm · 25 000 = 100 000 cm = 1 000 m = 1 km. Muista yksikkömuunnokset: 100 cm = 1 m ja 1 000 m = 1 km."],
  [P, "6 työntekijää tekee työn 10 päivässä. Kuinka monessa päivässä 4 työntekijää tekee saman työn samalla tahdilla?", ["15 päivässä", "6,7 päivässä", "12 päivässä", "8 päivässä"],
    "Työntekijöiden määrä ja aika ovat kääntäen verrannollisia: työmäärä on 6 · 10 = 60 henkilötyöpäivää, joten 60 / 4 = 15 päivää."],
  [P, "Lainan korko nousi 2 prosentista 3 prosenttiin. Mikä väite on oikein?", ["Korko nousi 1 prosenttiyksikön eli 50 %", "Korko nousi 1 %", "Korko nousi 50 prosenttiyksikköä", "Korko nousi 1 prosenttiyksikön eli 33 %"],
    "Prosenttiyksikkö kertoo prosenttilukujen erotuksen: 3 − 2 = 1 prosenttiyksikkö. Suhteellinen muutos on 1 / 2 = 50 %."],
  [P, "Paljonko on 0,5 % luvusta 3 000?", ["15", "150", "1,5", "1 500"],
    "0,5 % = 0,005, joten 0,005 · 3 000 = 15. Muista: 1 % = 0,01, joten 0,5 % on puolet siitä."],
  [P, "Bensiini maksaa 1,80 €/l ja auto kuluttaa 6,5 l / 100 km. Paljonko 250 km:n matkan polttoaine maksaa?", ["29,25 €", "11,70 €", "27,00 €", "32,50 €"],
    "Kulutus 250 km:llä: 6,5 · 2,5 = 16,25 l. Hinta: 16,25 · 1,80 € = 29,25 €. (11,70 € on 100 km:n hinta.)"],

  // Yhtälöt arjen tilanteissa
  [Y, "Ratkaise yhtälö 3x − 7 = 11.", ["x = 6", "x = 4/3", "x = 18", "x = −6"],
    "Lisätään 7 molemmille puolille: 3x = 18. Jaetaan kolmella: x = 6. Tarkistus: 3 · 6 − 7 = 11 ✓."],
  [Y, "Ratkaise yhtälö 2(x + 4) = x − 1.", ["x = −9", "x = −3", "x = 9", "x = −7"],
    "Avataan sulut: 2x + 8 = x − 1. Siirretään termit: 2x − x = −1 − 8, joten x = −9. Tarkistus: 2(−5) = −10 ja −9 − 1 = −10 ✓."],
  [Y, "Taksimatka maksaa 6 € perusmaksun lisäksi 1,50 € kilometriltä. Matka maksoi 21 €. Kuinka pitkä matka oli?", ["10 km", "14 km", "18 km", "9 km"],
    "Muodostetaan yhtälö 6 + 1,5x = 21 → 1,5x = 15 → x = 10 km."],
  [Y, "Ratkaise yhtälöpari x + y = 10 ja x − y = 4.", ["x = 7, y = 3", "x = 3, y = 7", "x = 6, y = 4", "x = 14, y = −4"],
    "Lasketaan yhtälöt yhteen: 2x = 14 → x = 7. Sijoitetaan: 7 + y = 10 → y = 3. Tarkistus: 7 − 3 = 4 ✓."],
  [Y, "Aikuisen lippu maksaa 12 € ja lapsen 8 €. Viisi lippua maksoi yhteensä 52 €. Montako aikuisten lippua ostettiin?", ["3", "2", "4", "1"],
    "Olkoon aikuisia a, jolloin lapsia on 5 − a: 12a + 8(5 − a) = 52 → 4a + 40 = 52 → a = 3. Tarkistus: 36 € + 16 € = 52 € ✓."],
  [Y, "Ratkaise yhtälö x² = 49.", ["x = 7 tai x = −7", "x = 7", "x = 24,5", "x = ±24,5"],
    "Neliöjuuri otetaan molemmista merkeistä: sekä 7² että (−7)² ovat 49. Negatiivinen ratkaisu unohtuu helposti, ja siitä menee kokeessa pisteitä."],
  [Y, "Ratkaise yhtälö x² − 5x + 6 = 0.", ["x = 2 tai x = 3", "x = −2 tai x = −3", "x = 1 tai x = 6", "x = −1 tai x = 6"],
    "Toisen asteen ratkaisukaava tai tekijöihin jako: x² − 5x + 6 = (x − 2)(x − 3) = 0, joten x = 2 tai x = 3."],
  [Y, "Ratkaise yhtälö x/4 + 2 = 5.", ["x = 12", "x = 28", "x = 0,75", "x = 3"],
    "Vähennetään 2: x/4 = 3. Kerrotaan neljällä: x = 12."],
  [Y, "Ratkaise kaavasta v = s / t aika t.", ["t = s / v", "t = v / s", "t = s · v", "t = v − s"],
    "Kerrotaan molemmat puolet t:llä: vt = s. Jaetaan v:llä: t = s / v. Esim. 120 km nopeudella 60 km/h vie 2 h."],

  // Funktiot ja kuvaajat
  [F, "Funktio on f(x) = 3x − 2. Laske f(4).", ["10", "12", "14", "2"],
    "Sijoitetaan x = 4: f(4) = 3 · 4 − 2 = 12 − 2 = 10."],
  [F, "Mikä on pisteiden (0, 3) ja (2, 7) kautta kulkevan suoran yhtälö?", ["y = 2x + 3", "y = 3x + 2", "y = 4x + 3", "y = 2x + 7"],
    "Kulmakerroin k = (7 − 3) / (2 − 0) = 2. Suora leikkaa y-akselin kohdassa 3, joten y = 2x + 3."],
  [F, "Missä pisteessä suora y = −2x + 6 leikkaa x-akselin?", ["(3, 0)", "(0, 6)", "(−3, 0)", "(6, 0)"],
    "X-akselilla y = 0: 0 = −2x + 6 → x = 3. Piste (0, 6) on y-akselin leikkauspiste."],
  [F, "Vuokra on nyt 450 € kuukaudessa ja nousee 15 € joka vuosi. Mikä lauseke kertoo vuokran x vuoden kuluttua?", ["450 + 15x", "15 + 450x", "450 · 15x", "465x"],
    "Tasainen kasvu tarkoittaa lineaarista mallia: alkuarvo + muutos vuodessa · vuodet = 450 + 15x."],
  [F, "Kaupungissa asuu 20 000 ihmistä, ja väkiluku kasvaa 3 % vuodessa. Mikä lauseke kertoo väkiluvun t vuoden kuluttua?", ["20 000 · 1,03^t", "20 000 · 0,03^t", "20 000 + 1,03t", "20 000 · 3^t"],
    "Prosentuaalinen kasvu on eksponentiaalista: joka vuosi kerrotaan kasvukertoimella 1 + 0,03 = 1,03."],
  [F, "25 000 euron auton arvo laskee 15 % vuodessa. Mikä on auton arvo kolmen vuoden kuluttua?", ["noin 15 353 €", "13 750 €", "21 250 €", "noin 84 €"],
    "Arvo kerrotaan joka vuosi luvulla 0,85: 25 000 · 0,85³ ≈ 15 353 €. 13 750 € saataisiin vähentämällä väärin 45 % kerralla, ja 21 250 € on arvo yhden vuoden jälkeen."],
  [F, "Mitkä ovat funktion f(x) = x² − 4 nollakohdat?", ["x = 2 ja x = −2", "x = 4", "x = −4", "x = 4 ja x = −4"],
    "Nollakohdassa f(x) = 0: x² − 4 = 0 → x² = 4 → x = ±2."],
  [F, "Missä kohdassa funktio f(x) = 2x² − 8x + 3 saa pienimmän arvonsa?", ["x = 2", "x = −2", "x = 4", "x = 8"],
    "Paraabelin huippu on kohdassa x = −b / (2a) = 8 / 4 = 2. Koska a = 2 > 0, paraabeli aukeaa ylöspäin, joten huippu on minimi."],
  [F, "Suoran kulmakerroin on −0,5. Mitä se tarkoittaa?", ["Kun x kasvaa yhdellä, y pienenee 0,5:llä", "Kun x kasvaa yhdellä, y kasvaa 0,5:llä", "Suora leikkaa y-akselin kohdassa −0,5", "Suora on vaakasuora"],
    "Kulmakerroin kertoo y:n muutoksen, kun x kasvaa yhdellä. Negatiivinen kulmakerroin tarkoittaa laskevaa suoraa."],

  // Tilastot
  [T, "Mikä on lukujen 4, 6, 8, 10 ja 12 keskiarvo?", ["8", "10", "40", "6"],
    "Summa 4 + 6 + 8 + 10 + 12 = 40 jaetaan lukujen määrällä 5: 40 / 5 = 8."],
  [T, "Mikä on aineiston 2, 5, 5, 7, 9, 9, 9 tyyppiarvo?", ["9", "5", "7", "6,57"],
    "Tyyppiarvo on yleisin arvo. Luku 9 esiintyy kolme kertaa. Mediaani olisi 7 ja keskiarvo noin 6,57."],
  [T, "Viiden opiskelijan koepisteiden keskiarvo on 7,0. Kuudes opiskelija saa 10 pistettä. Mikä on uusi keskiarvo?", ["7,5", "8,5", "7,0", "8,0"],
    "Viiden pisteiden summa on 5 · 7,0 = 35. Uusi summa on 35 + 10 = 45, ja keskiarvo 45 / 6 = 7,5."],
  [T, "Mitä keskihajonta kuvaa?", ["Kuinka paljon havainnot keskimäärin poikkeavat keskiarvosta", "Aineiston yleisintä arvoa", "Suurimman ja pienimmän arvon summaa", "Havaintojen lukumäärää"],
    "Mitä suurempi keskihajonta on, sitä enemmän arvot hajaantuvat keskiarvon ympärille. Kaksi aineistoa voi olla samalla keskiarvolla mutta eri hajonnalla."],
  [T, "Mikä on aineiston 1, 4, 6, 9, 11, 20 mediaani?", ["7,5", "6", "8,5", "9"],
    "Parillisessa aineistossa mediaani on kahden keskimmäisen arvon keskiarvo: (6 + 9) / 2 = 7,5. Keskiarvo 8,5 on suurempi, koska 20 vetää sitä ylöspäin."],
  [T, "Kyselyssä 25 % vastaajista valitsi vaihtoehdon A. Kuinka suuri on A:n sektorin keskuskulma ympyrädiagrammissa?", ["90°", "25°", "45°", "120°"],
    "Koko ympyrä on 360°, joten 0,25 · 360° = 90°."],
  [T, "Kumpi tunnusluku muuttuu herkemmin, jos aineistoon tulee yksi hyvin suuri poikkeava arvo?", ["Keskiarvo", "Mediaani", "Tyyppiarvo", "Kaikki muuttuvat yhtä paljon"],
    "Keskiarvo lasketaan kaikista arvoista, joten yksi ääriarvo siirtää sitä. Mediaani riippuu vain järjestyksestä, joten se on vakaampi. Siksi tulojen kuvaamiseen käytetään usein mediaania."],

  // Todennäköisyys
  [TN, "Noppaa heitetään kerran. Millä todennäköisyydellä silmäluku on suurempi kuin 4?", ["1/3", "1/2", "1/6", "2/3"],
    "Suotuisat tulokset ovat 5 ja 6, eli 2 kuudesta: 2/6 = 1/3."],
  [TN, "Tavallisesta 52 kortin pakasta nostetaan yksi kortti. Millä todennäköisyydellä se on hertta?", ["1/4", "1/13", "1/52", "1/2"],
    "Herttoja on 13 ja kortteja 52: 13/52 = 1/4."],
  [TN, "Kahta noppaa heitetään. Millä todennäköisyydellä saadaan vähintään yksi kuutonen?", ["11/36", "1/3", "1/36", "10/36"],
    "Lasketaan komplementin avulla: P(ei yhtään kuutosta) = (5/6)² = 25/36. P(vähintään yksi) = 1 − 25/36 = 11/36. Ilmaus ”vähintään yksi” vihjaa yleensä komplementtiin."],
  [TN, "Pussissa on 3 punaista ja 5 sinistä palloa. Nostetaan kaksi palloa palauttamatta. Millä todennäköisyydellä molemmat ovat punaisia?", ["3/28", "9/64", "3/8", "6/64"],
    "Ensimmäinen punainen: 3/8. Toinen punainen, kun yksi on jo poistettu: 2/7. Kertolaskusääntö: 3/8 · 2/7 = 6/56 = 3/28. Arvo 9/64 olisi oikea, jos pallo palautettaisiin."],
  [TN, "Sateen todennäköisyys huomenna on 0,35. Millä todennäköisyydellä huomenna ei sada?", ["0,65", "0,35", "0,5", "1,35"],
    "Komplementtisääntö: P(ei A) = 1 − P(A) = 1 − 0,35 = 0,65."],
  [TN, "Kuinka monella eri tavalla neljä ihmistä voi asettua jonoon?", ["24", "16", "12", "4"],
    "Ensimmäiseksi voi tulla 4 ihmistä, toiseksi 3, kolmanneksi 2 ja viimeiseksi 1: 4! = 4 · 3 · 2 · 1 = 24."],

  // Talouden matematiikka
  [TA, "Hintaindeksi oli vuonna 2015 100 ja vuonna 2025 125. Tuote maksoi vuonna 2015 40 €. Paljonko se maksaa 2025 indeksin mukaan?", ["50 €", "65 €", "45 €", "32 €"],
    "Hinnat nousivat indeksin mukaan 125 / 100 = 1,25-kertaisiksi: 1,25 · 40 € = 50 €."],
  [TA, "Tuotteen veroton hinta on 100 € ja arvonlisävero 25,5 %. Mikä on verollinen hinta?", ["125,50 €", "125,00 €", "74,50 €", "102,55 €"],
    "Vero lasketaan verottomasta hinnasta: 100 € · 1,255 = 125,50 €."],
  [TA, "Tuotteen verollinen hinta on 125,50 €, ja siihen sisältyy 25,5 %:n arvonlisävero. Mikä on veroton hinta?", ["100,00 €", "93,50 €", "32,00 €", "112,45 €"],
    "Verollinen hinta on 125,5 % verottomasta: 125,50 € / 1,255 = 100 €. Väärin olisi vähentää 25,5 % verollisesta hinnasta, jolloin saadaan 93,50 €."],
  [TA, "Otat 10 000 euron lainan 4 %:n vuosikorolla. Paljonko korkoa maksetaan ensimmäiseltä vuodelta, jos lainaa ei lyhennetä?", ["400 €", "40 €", "4 000 €", "10 400 €"],
    "Korko = pääoma · korkokanta = 10 000 € · 0,04 = 400 €. 10 400 € on velka korkoineen."],
  [TA, "Palkka nousee 3 % ja hinnat (inflaatio) 4 %. Miten ostovoima muuttuu?", ["Laskee noin 1 %", "Nousee 7 %", "Nousee 1 %", "Ei muutu"],
    "Reaalimuutos on 1,03 / 1,04 ≈ 0,990, joten ostovoima laskee noin 1 %. Rahaa on enemmän, mutta sillä saa vähemmän."],
  [TA, "Sijoitat 2 000 € 6 %:n vuosituotolla korkoa korolle 10 vuodeksi. Paljonko sinulla on lopussa?", ["noin 3 582 €", "3 200 €", "noin 2 120 €", "noin 12 000 €"],
    "Korkoa korolle: 2 000 · 1,06¹⁰ ≈ 3 581,70 €. 3 200 € saataisiin yksinkertaisella korolla (120 € vuodessa)."],

  // Geometria
  [G, "Suorakulmaisen kolmion kateetit ovat 6 cm ja 8 cm. Kuinka pitkä on hypotenuusa?", ["10 cm", "14 cm", "12 cm", "48 cm"],
    "Pythagoraan lause: c² = 6² + 8² = 36 + 64 = 100, joten c = 10 cm."],
  [G, "Ympyrän halkaisija on 10 cm. Kuinka pitkä on sen kehä?", ["noin 31,4 cm", "noin 78,5 cm", "noin 15,7 cm", "noin 62,8 cm"],
    "Kehä = π · d = π · 10 ≈ 31,4 cm. 78,5 cm² olisi pinta-ala (π · 5²), ja sen yksikkö on neliösenttimetri."],
  [G, "Kuution särmä on 3 cm. Mikä on kuution tilavuus?", ["27 cm³", "9 cm³", "54 cm³", "18 cm³"],
    "Tilavuus V = a³ = 3 · 3 · 3 = 27 cm³. Yhden tahkon ala on 9 cm² ja kaikkien tahkojen ala yhteensä 54 cm²."],
]);
