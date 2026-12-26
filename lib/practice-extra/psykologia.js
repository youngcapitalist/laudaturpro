import { buildQuestions } from "./build.js";

const K = "Kognitio ja muisti";
const B = "Aivot ja oppiminen";
const D = "Kehityspsykologia";
const E = "Tunteet ja mielenterveys";
const T = "Tutkimusmetodit";
const S = "Sosiaalipsykologia";
const P = "Persoonallisuus";
const Y = "Yo-koetehtävät ja kertaus";

export const PSYKOLOGIA_EXTRA = buildQuestions("psykologia", "ps", [
  // Kognitio ja muisti
  [K, "Mikä muistin osa säilyttää aistitiedon vain hetken, alle sekunnista muutamaan sekuntiin?", ["Sensorinen muisti", "Työmuisti", "Semanttinen muisti", "Proseduraalinen muisti"],
    "Sensorinen muisti (esim. näkö- ja kuuloaistimuisti) pitää aistitiedon hyvin lyhyesti. Vain tarkkaavaisuuden kohteeksi päätyvä tieto siirtyy työmuistiin."],
  [K, "Muistat yksityiskohtaisesti viime kesän mökkireissun tapahtumat. Mikä säilömuistin osa on kyseessä?", ["Episodinen muisti", "Semanttinen muisti", "Proseduraalinen muisti", "Sensorinen muisti"],
    "Episodinen muisti sisältää omat, aikaan ja paikkaan sidotut kokemukset. Se kuuluu semanttisen muistin kanssa deklaratiiviseen (tietoiseen) muistiin."],
  [K, "Tiedät, että Helsinki on Suomen pääkaupunki, mutta et muista, milloin opit sen. Mikä muisti on kyseessä?", ["Semanttinen muisti", "Episodinen muisti", "Proseduraalinen muisti", "Työmuisti"],
    "Semanttinen muisti sisältää yleistä tietoa, faktoja ja käsitteitä, jotka eivät ole sidottuja oppimistilanteeseen."],
  [K, "Osaat ajaa pyörällä, vaikka et osaa selittää sanoin, miten tasapaino säilyy. Mikä muisti on kyseessä?", ["Proseduraalinen muisti", "Episodinen muisti", "Semanttinen muisti", "Sensorinen muisti"],
    "Proseduraalinen muisti on taitomuistia. Se kuuluu implisiittiseen (tiedostamattomaan) muistiin ja säilyy usein hyvin pitkään."],
  [K, "Mitä konsolidaatio tarkoittaa?", ["Muistijäljen vahvistumista ja vakiintumista erityisesti unen aikana", "Muistin unohtamista", "Tiedon siirtoa sensorisesta muistista työmuistiin", "Väärän muiston syntymistä"],
    "Konsolidaatiossa uusi muistijälki vahvistuu ja siirtyy pysyvämmäksi, ja hippokampus ja uni ovat siinä keskeisiä. Siksi valvominen ennen koetta heikentää oppimista."],
  [K, "Kuulet oman nimesi meluisissa juhlissa, vaikka keskityit toiseen keskusteluun. Mitä ilmiö kertoo tarkkaavaisuudesta?", ["Huomiotta jätettyä tietoa käsitellään jossain määrin, ja merkityksellinen tieto voi nousta tietoisuuteen", "Tarkkaavaisuus suodattaa kaiken muun tiedon täysin pois", "Kuulo toimii ilman aivoja", "Työmuistin kapasiteetti on rajaton"],
    "Ns. cocktailkutsuilmiö osoittaa, että valikoiva tarkkaavaisuus ei ole täydellinen suodatin. Henkilökohtaisesti merkittävä tieto voi läpäistä sen."],
  [K, "Mikä on skeema kognitiivisessa psykologiassa?", ["Kokemuksen kautta syntynyt tietorakenne, joka ohjaa havaitsemista ja tulkintaa", "Aivojen alue, joka säätelee tunteita", "Synnynnäinen refleksi", "Mielenterveyden häiriö"],
    "Skeemat (esim. ”ravintolassa käynti”) nopeuttavat tiedonkäsittelyä, mutta voivat myös vääristää muistamista ja synnyttää stereotypioita."],
  [K, "Näppäilet uuteen puhelimeesi jatkuvasti vanhaa PIN-koodiasi. Mistä ilmiöstä on kyse?", ["Proaktiivisesta interferenssistä", "Retroaktiivisesta interferenssistä", "Konsolidaatiosta", "Primaarivaikutuksesta"],
    "Proaktiivisessa interferenssissä vanha tieto häiritsee uuden muistamista. Retroaktiivisessa uusi tieto häiritsee vanhan muistamista."],
  [K, "Miksi asian selittäminen omin sanoin ja liittäminen aiempaan tietoon auttaa muistamaan sen?", ["Syvä, merkitykseen perustuva prosessointi luo vahvemman muistijäljen", "Selittäminen kasvattaa työmuistin kapasiteettia pysyvästi", "Puhuminen siirtää tiedon suoraan sensoriseen muistiin", "Se ei auta, vaan vain toisto auttaa"],
    "Prosessoinnin tasojen teorian mukaan merkityksen käsittely (syvä prosessointi) tuottaa paremman muistamisen kuin pelkkä ulkoasun tai äänteiden käsittely."],
  [K, "Kumpi opiskelutapa tuottaa tutkimusten mukaan pysyvämmän oppimisen?", ["Hajautettu harjoittelu: lyhyitä kertauksia useana päivänä", "Kaikki kerralla edellisenä iltana", "Saman tekstin lukeminen moneen kertaan peräkkäin", "Alleviivaaminen ilman kertausta"],
    "Hajautettu harjoittelu ja itsensä testaaminen (muistista hakeminen) ovat parhaiten tutkittuja oppimisstrategioita. Tämä on hyvä esimerkki yo-vastaukseen."],
  [K, "Ihmiset pitävät lento-onnettomuuksia todennäköisempinä kuin ne ovat, koska niistä uutisoidaan näyttävästi. Mikä ajattelun vinouma on kyseessä?", ["Saatavuusheuristiikka", "Vahvistusharha", "Perusattribuutiovirhe", "Ankkurointi"],
    "Saatavuusheuristiikassa arvioimme todennäköisyyttä sen mukaan, kuinka helposti esimerkkejä tulee mieleen."],
  [K, "Etsit ja muistat lähinnä tietoa, joka tukee omaa mielipidettäsi. Mikä vinouma on kyseessä?", ["Vahvistusharha", "Saatavuusheuristiikka", "Ryhmäajattelu", "Kognitiivinen dissonanssi"],
    "Vahvistusharha ohjaa tiedonhakua ja tulkintaa. Tieteellinen menetelmä pyrkii nimenomaan suojautumaan siltä."],

  // Aivot ja oppiminen
  [B, "Mitä synapsissa tapahtuu?", ["Välittäjäaineet välittävät viestin hermosolusta toiseen", "Hermosolu jakautuu kahdeksi", "Veri siirtää happea aivoihin", "Aivolohkot erottuvat toisistaan"],
    "Sähköinen impulssi kulkee aksonia pitkin, ja synapsissa viesti välittyy kemiallisesti välittäjäaineiden (esim. dopamiini, serotoniini) avulla."],
  [B, "Missä aivolohkossa näköaivokuori sijaitsee?", ["Takaraivolohkossa", "Otsalohkossa", "Päälakilohkossa", "Ohimolohkossa"],
    "Näköaistimusten ensisijainen käsittely tapahtuu takaraivolohkossa. Ohimolohko liittyy kuuloon ja muistiin, päälakilohko tuntoaistiin ja tilan hahmottamiseen."],
  [B, "Mikä aivojen rakenne on keskeinen uusien säilömuistojen muodostumisessa?", ["Hippokampus", "Pikkuaivot", "Aivorunko", "Mantelitumake"],
    "Hippokampus on tärkeä uusien episodisten ja semanttisten muistojen tallentamisessa. Kuuluisan potilas H.M.:n tapaus osoitti tämän."],
  [B, "Mikä toiminto liitetään erityisesti otsalohkon etuosaan?", ["Toiminnanohjaus: suunnittelu, impulssien hillintä ja päätöksenteko", "Näköaistimusten käsittely", "Tasapainon säätely", "Hengityksen säätely"],
    "Otsalohkon etuosa kypsyy viimeisenä, vasta noin 20–25 vuoden iässä. Tämä selittää osin nuoruuden riskinottoa."],
  [B, "Mitä neuroplastisuus tarkoittaa?", ["Aivojen kykyä muokkautua kokemusten ja oppimisen myötä", "Aivojen kasvun pysähtymistä aikuisuudessa", "Hermosolujen muuttumista muoviksi", "Perinnöllisten ominaisuuksien muuttumattomuutta"],
    "Oppiminen muuttaa hermosolujen välisiä yhteyksiä: käytetyt yhteydet vahvistuvat ja käyttämättömät heikkenevät. Plastisuus säilyy läpi elämän."],
  [B, "Opiskelija siivoaa huoneensa, koska vanhemmat lopettavat silloin nalkuttamisen. Siivoaminen lisääntyy. Mikä oppimisen muoto on kyseessä?", ["Negatiivinen vahvistaminen", "Rangaistus", "Positiivinen vahvistaminen", "Klassinen ehdollistuminen"],
    "Negatiivinen vahvistaminen lisää käyttäytymistä poistamalla jotain epämiellyttävää. Se ei ole rangaistus, sillä rangaistus vähentää käyttäytymistä."],
  [B, "Lapsi oppii kohteliaisuuden seuraamalla, miten vanhemmat kiittävät ja saavat siitä myönteistä palautetta. Mikä oppimisen muoto on kyseessä?", ["Mallioppiminen", "Klassinen ehdollistuminen", "Habituaatio", "Leimautuminen"],
    "Albert Banduran sosiaalisen oppimisen teoriassa ihminen oppii havainnoimalla muiden käyttäytymistä ja sen seurauksia."],

  // Kehityspsykologia
  [D, "Mitä Mary Ainsworthin vierastilannetutkimus mittasi?", ["Lapsen kiintymyssuhteen laatua", "Lapsen älykkyyttä", "Lapsen kielellistä kehitystä", "Lapsen motorisia taitoja"],
    "Vierastilanteessa havainnoitiin, miten lapsi reagoi hoitajan poistumiseen ja paluuseen. Tulosten perusteella erotettiin turvallinen ja turvaton kiintymys."],
  [D, "Vauva alkaa etsiä lelua, joka piilotetaan peiton alle. Minkä kyvyn kehittymistä tämä kuvaa Piaget'n teoriassa?", ["Esineen pysyvyyden", "Säilyvyyden", "Abstraktin ajattelun", "Egosentrismin"],
    "Esineen pysyvyys kehittyy sensomotorisessa vaiheessa (0–2 v.): lapsi ymmärtää, että esine on olemassa, vaikka sitä ei näe."],
  [D, "Mitä Lev Vygotskin lähikehityksen vyöhyke tarkoittaa?", ["Taitoja, joihin lapsi pystyy taitavamman tuella mutta ei vielä yksin", "Ikävaihetta, jolloin kieli kehittyy nopeimmin", "Aivojen aluetta, jossa oppiminen tapahtuu", "Lapsen synnynnäisiä taitoja"],
    "Vygotskin mukaan oppiminen on sosiaalista. Opetus kannattaa kohdistaa vyöhykkeelle: ei liian helppoa, ei ylivoimaista."],
  [D, "Mikä on Erik Eriksonin mukaan nuoruuden keskeinen kehitystehtävä?", ["Identiteetin muodostaminen", "Perusluottamuksen syntyminen", "Elämän eheyden hyväksyminen", "Ahkeruuden oppiminen"],
    "Eriksonin psykososiaalisessa teoriassa nuoruuden kriisi on identiteetti vastaan roolihajaannus. Perusluottamus on varhaislapsuuden tehtävä."],
  [D, "Miksi identtisiä ja epäidenttisiä kaksosia vertaillaan psykologisessa tutkimuksessa?", ["Jotta voidaan arvioida perimän ja ympäristön osuutta ominaisuuksien vaihtelussa", "Koska kaksoset ovat muita älykkäämpiä", "Jotta voidaan tutkia kielten oppimista", "Koska kaksoset kasvavat aina eri perheissä"],
    "Identtisillä kaksosilla perimä on lähes sama, epäidenttisillä keskimäärin puolet. Jos ominaisuus on identtisillä samankaltaisempi, perimän osuus on todennäköisesti suurempi."],
  [D, "Mitä epigenetiikka tarkoittaa?", ["Ympäristö vaikuttaa siihen, mitkä geenit ilmenevät, muuttamatta DNA:n emäsjärjestystä", "Geenit määräävät käyttäytymisen täysin", "Ympäristöllä ei ole vaikutusta kehitykseen", "DNA muuttuu jokaisen oppimiskokemuksen jälkeen"],
    "Epigeneettiset muutokset (esim. stressin vaikutus) säätelevät geenien toimintaa. Perimä ja ympäristö ovat vuorovaikutuksessa."],

  // Tunteet ja mielenterveys
  [E, "Mikä hormoni erittyy erityisesti pitkittyneessä stressissä?", ["Kortisoli", "Melatoniini", "Oksitosiini", "Insuliini"],
    "Stressissä HPA-akseli (hypotalamus–aivolisäke–lisämunuaiset) aktivoituu ja kortisolia erittyy. Pitkään jatkuessaan se voi heikentää muistia ja vastustuskykyä."],
  [E, "Mikä hermoston osa aktivoi taistele tai pakene -reaktion (syke nousee, hengitys kiihtyy)?", ["Sympaattinen hermosto", "Parasympaattinen hermosto", "Pikkuaivot", "Selkäydinneste"],
    "Sympaattinen hermosto valmistaa elimistön toimintaan. Parasympaattinen hermosto rauhoittaa ja palauttaa (”lepää ja sulattele”)."],
  [E, "Opiskelija tekee koestressiin aikataulun ja jakaa luettavan osiin. Millainen stressinhallintakeino on kyseessä?", ["Ongelmakeskeinen", "Tunnekeskeinen", "Välttelevä", "Kieltävä"],
    "Ongelmakeskeinen hallinta pyrkii muuttamaan stressin aiheuttajaa. Tunnekeskeinen säätelee omaa tunnereaktiota (esim. liikunta, rentoutuminen). Molempia tarvitaan."],
  [E, "Mikä on masennuksen keskeinen oire?", ["Mielihyvän ja kiinnostuksen menettäminen pitkäksi aikaa", "Yksittäinen huono päivä", "Jännittäminen ennen koetta", "Lyhyt suru menetyksen jälkeen"],
    "Masennukseen kuuluu vähintään kahden viikon ajan alakulo tai mielihyvän menetys sekä muita oireita, kuten uni- ja keskittymisvaikeuksia. Normaali suru ja jännitys eivät ole häiriöitä."],
  [E, "Mihin kognitiivinen käyttäytymisterapia keskittyy?", ["Ajatusten, tunteiden ja toiminnan yhteyksien tunnistamiseen ja muuttamiseen", "Lapsuuden unien tulkintaan", "Pelkkään lääkehoitoon", "Hypnoosiin"],
    "Kognitiivisessa käyttäytymisterapiassa opetellaan tunnistamaan haitallisia ajatusmalleja ja kokeilemaan uutta toimintaa. Sen teho on tutkittu hyvin esim. masennuksen ja ahdistuksen hoidossa."],
  [E, "Ennen koetta ajattelet tietoisesti: ”Jännitys tarkoittaa, että kehoni valmistautuu suoritukseen.” Mikä tunteiden säätelyn keino on kyseessä?", ["Tilanteen uudelleenarviointi", "Tunteen tukahduttaminen", "Välttäminen", "Projektio"],
    "Uudelleenarvioinnissa tilanteen merkitystä tulkitaan uudelleen, jolloin tunnereaktio muuttuu. Tutkimusten mukaan se on tukahduttamista toimivampi keino."],
  [E, "Mitä resilienssi tarkoittaa?", ["Kykyä selviytyä vastoinkäymisistä ja palautua niistä", "Taipumusta masentua", "Synnynnäistä älykkyyttä", "Kykyä muistaa unet"],
    "Resilienssiin vaikuttavat yksilön ominaisuudet ja ympäristö, kuten turvalliset ihmissuhteet. Se ei ole pysyvä piirre, vaan sitä voi vahvistaa."],

  // Tutkimusmetodit
  [T, "Tutkimuksessa havaitaan, että jäätelön myynti ja hukkumiset lisääntyvät samaan aikaan. Mikä johtopäätös on oikea?", ["Korrelaatio ei osoita syy-yhteyttä; taustalla voi olla kolmas muuttuja, kuten helle", "Jäätelö aiheuttaa hukkumisia", "Hukkumiset lisäävät jäätelön myyntiä", "Muuttujat eivät liity toisiinsa mitenkään"],
    "Korrelaatio kertoo muuttujien yhteisvaihtelusta. Syy-yhteyden osoittamiseen tarvitaan koeasetelma, jossa muuttujaa manipuloidaan ja häiriötekijät kontrolloidaan."],
  [T, "Mitä tutkimuksen validiteetti tarkoittaa?", ["Mitataanko sitä, mitä on tarkoitus mitata", "Saadaanko toistettaessa samat tulokset", "Kuinka suuri otos on", "Kuinka kauan tutkimus kesti"],
    "Validiteetti on pätevyyttä ja reliabiliteetti toistettavuutta. Mittari voi olla reliaabeli mutta silti epävalidi."],
  [T, "Mitä kaksoissokkokoe tarkoittaa?", ["Kumpikaan, tutkittava tai tutkija, ei tiedä, kuka kuuluu koe- ja kuka kontrolliryhmään", "Koehenkilöt eivät näe mitään kokeen aikana", "Tutkimus tehdään kahdesti", "Tutkittavia on kaksi"],
    "Kaksoissokko estää sekä tutkittavien odotusten (plasebo) että tutkijan odotusten vaikutuksen tuloksiin."],
  [T, "Miksi satunnaisotanta on tärkeä?", ["Se parantaa tulosten yleistettävyyttä perusjoukkoon", "Se tekee tutkimuksesta halvemman", "Se takaa, että hypoteesi vahvistuu", "Se poistaa tarpeen kontrolliryhmälle"],
    "Kun jokaisella perusjoukon jäsenellä on yhtä suuri mahdollisuus tulla valituksi, otos todennäköisesti edustaa perusjoukkoa."],
  [T, "Tutkija haluaa ymmärtää syvällisesti, miten nuoret kokevat koulu-uupumuksen. Mikä menetelmä sopii parhaiten?", ["Laadullinen teemahaastattelu", "Laaja monivalintakysely", "Aivokuvantaminen", "Laboratoriokoe"],
    "Laadullinen tutkimus sopii kokemusten ja merkitysten ymmärtämiseen. Määrällinen tutkimus sopii ilmiöiden yleisyyden ja yhteyksien mittaamiseen."],
  [T, "Mikä on tutkimuseettinen perusperiaate?", ["Tietoon perustuva suostumus ja oikeus keskeyttää osallistuminen", "Tutkittavia ei tarvitse informoida", "Tulokset saa muokata hypoteesin mukaisiksi", "Alaikäisiä saa tutkia ilman lupaa"],
    "Osallistumisen on oltava vapaaehtoista, ja tutkittavien yksityisyyttä on suojattava. Yo-vastauksessa eettisen näkökulman pohtiminen tuo usein lisäpisteitä."],
  [T, "Potilaiden olo paranee, vaikka he saivat vaikuttamattoman sokeripillerin. Mikä ilmiö on kyseessä?", ["Plasebovaikutus", "Nosebovaikutus", "Hawthorne-vaikutus", "Habituaatio"],
    "Plasebovaikutus syntyy odotuksista. Siksi lääke- ja terapiatutkimuksissa tarvitaan lumekontrolliryhmä."],

  // Sosiaalipsykologia
  [S, "Mitä Solomon Aschin viivakokeet osoittivat?", ["Ihmiset mukautuvat ryhmän selvästi väärään näkemykseen", "Ihmiset tottelevat auktoriteettia", "Ryhmässä työskentely parantaa aina suoritusta", "Ihmiset arvioivat viivojen pituudet huonosti"],
    "Noin kolmannes vastauksista myötäili ryhmän väärää vastausta. Kokeet osoittivat sosiaalisen paineen ja konformismin voiman."],
  [S, "Mitä Stanley Milgramin kokeet tutkivat?", ["Tottelevaisuutta auktoriteetille", "Ryhmäpainetta havaintotehtävässä", "Lasten aggressiivisuuden oppimista", "Muistin kapasiteettia"],
    "Suurin osa koehenkilöistä antoi ohjeiden mukaan voimakkaiksi luulemiaan sähköiskuja. Kokeet herättivät myös vilkasta tutkimuseettistä keskustelua."],
  [S, "Näet ihmisen kompastuvan ja ajattelet, että hän on kömpelö, vaikka lattia on liukas. Mikä ajattelun vinouma on kyseessä?", ["Perusattribuutiovirhe", "Saatavuusheuristiikka", "Sosiaalinen fasilitaatio", "Ryhmäpolarisaatio"],
    "Perusattribuutiovirheessä toisten käytös selitetään liikaa persoonalla ja liian vähän tilanteella. Omaa käytöstä selitämme usein tilanteella."],
  [S, "Taitava juoksija juoksee nopeammin, kun yleisö katsoo. Mikä ilmiö on kyseessä?", ["Sosiaalinen fasilitaatio", "Sosiaalinen laiskottelu", "Ryhmäajattelu", "Deindividuaatio"],
    "Muiden läsnäolo parantaa hyvin opittujen tehtävien suoritusta, mutta voi heikentää uusien ja vaikeiden tehtävien suoritusta."],
  [S, "Mitä stereotypia tarkoittaa?", ["Yleistettyä, yksinkertaistettua käsitystä jonkin ryhmän jäsenistä", "Yksilön persoonallisuuspiirrettä", "Tieteellisesti todistettua tietoa ryhmästä", "Kahden ryhmän välistä sopimusta"],
    "Stereotypia on kognitiivinen yleistys. Ennakkoluulo sisältää lisäksi kielteisen asenteen, ja syrjintä on teko."],
  [S, "Mikä luonnehtii kollektivistista kulttuuria?", ["Ryhmän tavoitteet ja ihmissuhteet painavat enemmän kuin yksilön oma etu", "Yksilön itsenäisyys on tärkein arvo", "Ihmiset eivät kuulu mihinkään ryhmiin", "Perheellä ei ole merkitystä"],
    "Kulttuuri vaikuttaa minäkäsitykseen. Individualistisissa kulttuureissa korostuu itsenäinen minä, kollektivistisissa muihin kytkeytynyt minä."],

  // Persoonallisuus
  [P, "Mikä seuraavista EI kuulu persoonallisuuden viiden suuren piirteen (Big Five) malliin?", ["Itsetunto", "Tunnollisuus", "Ulospäinsuuntautuneisuus", "Neuroottisuus"],
    "Big Five -piirteet ovat avoimuus, tunnollisuus, ulospäinsuuntautuneisuus, sovinnollisuus ja neuroottisuus. Itsetunto on tärkeä käsite, mutta ei yksi näistä piirteistä."],
  [P, "Mikä Big Five -piirre ennustaa tutkimusten mukaan parhaiten opintomenestystä?", ["Tunnollisuus", "Ulospäinsuuntautuneisuus", "Neuroottisuus", "Sovinnollisuus"],
    "Tunnollisuuteen liittyvät suunnitelmallisuus, sinnikkyys ja itsekuri, jotka tukevat pitkäjänteistä opiskelua."],

  // Yo-koetehtävät ja kertaus
  [Y, "Mitä yo-tehtävän käskysana ”arvioi” edellyttää?", ["Perusteltua pohdintaa vahvuuksista, heikkouksista ja merkityksestä", "Pelkkää käsitteen määrittelyä", "Luetteloa ilman perusteluja", "Oman mielipiteen ilmaisemista ilman tutkimustietoa"],
    "Arvioinnissa esitetään eri näkökulmia ja perustellaan ne psykologisen tiedon avulla. ”Selitä” taas edellyttää syiden ja mekanismien avaamista."],
]);
