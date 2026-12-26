/**
 * Lisäharkkakokeet aineisiin, joissa niitä oli vain yksi.
 * Kaikki aineistot ovat synteettisiä (ei tekijänoikeudellista materiaalia).
 */

/** @type {Record<string, import("./exam-content.js").ExamTask[]>} */
export const HARKKAKOKEET_EXTRA = {
  psykologia: [
    {
      id: "ps-2",
      subject: "psykologia",
      type: "esseevastaus",
      title: "Stressi, uni ja yo-kevät",
      timeMinutes: 45,
      maxPoints: 20,
      sourceMaterial: `AINEISTO

Kuvitteellinen kyselytutkimus (n = 840 lukiolaista, keväällä 2026):
— 61 % kertoi nukkuvansa koeviikolla alle 7 tuntia yössä.
— Alle 7 tuntia nukkuneista 48 % koki keskittymisvaikeuksia, vähintään 8 tuntia nukkuneista 19 %.
— 72 % vastaajista kertoi opiskelevansa kokeisiin pääosin edellisenä iltana.`,
      assignment: `Tehtävä (20 p)

a) Selitä, miten pitkittynyt stressi vaikuttaa elimistöön ja kognitiivisiin toimintoihin, kuten muistiin ja tarkkaavaisuuteen. (8 p)

b) Arvioi aineiston perusteella, millaisia johtopäätöksiä unen ja keskittymisen yhteydestä voi tehdä ja millaisia ei. Kiinnitä huomiota tutkimusasetelmaan. (6 p)

c) Suunnittele psykologiseen tutkimustietoon perustuen kolme keinoa, joilla lukiolainen voi tukea oppimistaan ja jaksamistaan kevään yo-kokeissa. Perustele jokainen keino. (6 p)`,
    },
    {
      id: "ps-3",
      subject: "psykologia",
      type: "soveltava",
      title: "Kehitys, kiintymys ja sosiaalinen ympäristö",
      timeMinutes: 45,
      maxPoints: 20,
      assignment: `Tehtävä 1. (10 p)

16-vuotias Aino muuttaa uudelle paikkakunnalle ja aloittaa lukion, jossa hän ei tunne ketään. Hän kokee olonsa ulkopuoliseksi ja alkaa muuttaa pukeutumistaan ja mielipiteitään vastaamaan uuden kaveriporukan tapoja.

a) Analysoi Ainon tilannetta nuoruuden kehitystehtävien ja identiteetin muodostumisen näkökulmasta. (5 p)
b) Selitä Ainon käyttäytymistä sosiaalipsykologian käsitteiden avulla (esim. konformismi, ryhmään kuuluminen). (5 p)

Tehtävä 2. (10 p)

Pohdi, miten varhaiset kiintymyssuhteet voivat vaikuttaa ihmissuhteisiin myöhemmin elämässä. Käytä vastauksessasi tutkimustietoa ja arvioi myös sitä, missä määrin varhaiset kokemukset määräävät myöhempää kehitystä.`,
    },
  ],

  englanti: [
    {
      id: "en-2",
      subject: "englanti",
      type: "esseevastaus",
      title: "Reading and writing — the four-day school week",
      timeMinutes: 90,
      maxPoints: 99,
      sourceMaterial: `TEXT

Original synthetic material for practice purposes.

Several schools in the United Kingdom and the United States have experimented with a four-day school week. Supporters claim the extra free day reduces stress, improves attendance and gives students time for work or hobbies. In one pilot programme, teacher turnover fell by 15 percent within two years.

Critics, however, point to longer school days and childcare problems for working parents. A study of rural districts found that test results in mathematics dropped slightly after the change, while reading scores stayed the same.

Student Maya Collins, 17, has mixed feelings: "I love having Fridays off, but by Thursday afternoon I can barely focus. Longer days are exhausting."

Education researchers say the results depend heavily on how the extra day is used and what support is available for families.`,
      assignment: `A. Reading comprehension (30 p)

Answer in English using complete sentences. Refer to the text.

1. What advantages of the four-day school week are mentioned?
2. What concerns do critics raise, and what did the study of rural districts find?
3. How does Maya Collins feel about the change, and why?

B. Writing task (69 p)

Write a text of 350–500 words in English on ONE of the following:
— An opinion piece for a school magazine: Should Finnish upper secondary schools try a four-day week?
— A formal email to your school's principal proposing one change that would improve students' wellbeing.

Pay attention to the text type, the reader and the register.`,
    },
  ],

  "matikka-lyhyt": [
    {
      id: "mab-2",
      subject: "matikka-lyhyt",
      type: "laskutehtava",
      title: "Talousmatematiikka ja todennäköisyys",
      timeMinutes: 60,
      maxPoints: 24,
      assignment: `Tehtävä 1. (12 p)

Opiskelija ottaa 6 000 euron opintolainan. Lainan korko on 3,5 % vuodessa.

a) Paljonko korkoa kertyy ensimmäisen vuoden aikana, jos lainaa ei lyhennetä?
b) Opiskelija sijoittaa samaan aikaan 2 000 € rahastoon, jonka keskimääräinen vuosituotto on 6 %. Kuinka suureksi sijoitus kasvaa viidessä vuodessa korkoa korolle?
c) Inflaatio on keskimäärin 2,5 % vuodessa. Mikä on sijoituksen reaalinen arvo viiden vuoden kuluttua nykyrahassa? Perustele laskusi.

Tehtävä 2. (12 p)

Pussissa on 4 punaista, 3 sinistä ja 5 vihreää karkkia. Pussista otetaan sokkona kaksi karkkia peräkkäin palauttamatta.

a) Millä todennäköisyydellä molemmat ovat vihreitä?
b) Millä todennäköisyydellä karkit ovat eriväriset?
c) Millä todennäköisyydellä ainakin toinen karkeista on punainen?`,
    },
  ],
};
