/* Verdea Életerő — szintetikus bemutató-adatok.
   Minden név, érték és napló kitalált. Valódi egészségügyi adat nincs benne. */
(function () {
  'use strict';

  // Determinisztikus álvéletlen, hogy a napló minden betöltéskor ugyanaz legyen.
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const PROGRAM_DAY = 38;

  // Napi önbevallás 1–5 skálán, lassan javuló trenddel és valószerű zajjal.
  function seedCheckins() {
    const r = rng(20261030);
    const metrics = {
      energia: [2.1, 3.7], alvas: [1.9, 3.9], nyugalom: [2.0, 3.6], emesztes: [2.6, 3.8], fokusz: [2.4, 3.4]
    };
    const out = [];
    for (let d = 1; d < PROGRAM_DAY; d++) {
      if (r() < 0.12 && d < PROGRAM_DAY - 9) continue; // kihagyott napok — az utolsó 9 nap folyamatos sorozat
      const row = { day: d };
      for (const [k, [a, b]] of Object.entries(metrics)) {
        const trend = a + (b - a) * Math.min(1, d / 34);
        const v = trend + (r() - 0.5) * 1.6;
        row[k] = Math.max(1, Math.min(5, Math.round(v)));
      }
      out.push(row);
    }
    return out;
  }

  window.AROMA_DATA = {
    brand: {
      name: 'Verdea',
      app: 'Életerő',
      tagline: 'Kilencvennapos életmódprogram, napi apró lépésekben',
      mentor: 'Vass Orsolya',
      mentorRole: 'életmód-mentor · aromaterápiás tanácsadó',
      quote: 'A hosszú, jó élet apró, naponta megismételt döntésekből épül.',
      site: 'https://verdea.example'
    },

    member: {
      id: 'reka',
      name: 'Szabó Réka',
      firstName: 'Réka',
      age: 41,
      program: 'Életerő 90',
      day: PROGRAM_DAY,
      length: 90,
      goals: [
        'Nyugodtabb esték és mélyebb alvás',
        'A délutáni energia-hullámvölgy megszelídítése',
        'Tisztább, egészségesebb otthon a családnak'
      ],
      // Havi (előfizetéses) termékrendelés — az app ehhez igazítja a fogyás-előrejelzést.
      reorder: { inDays: 16 },
      freeConsultation: 'Havonta 1 ingyenes konzultáció — tagsági előny'
    },

    metrics: [
      { id: 'energia', label: 'Energia', color: '#C98A3A' },
      { id: 'alvas', label: 'Alvás', color: '#3E6E8E' },
      { id: 'nyugalom', label: 'Nyugalom', color: '#4F8A7E' },
      { id: 'emesztes', label: 'Emésztés', color: '#B07A4F' },
      { id: 'fokusz', label: 'Fókusz', color: '#7A8B3A' }
    ],

    checkins: seedCheckins(),

    // A program hat életminőség-területe — 0–10 skála, önbevallás + mentori értékelés.
    pillars: [
      { id: 'alvas', label: 'Alvás és regeneráció', baseline: 3.5, now: 6.0 },
      { id: 'energia', label: 'Energia és mozgás', baseline: 4.0, now: 6.0 },
      { id: 'emesztes', label: 'Emésztés és étkezés', baseline: 5.0, now: 6.5 },
      { id: 'fokusz', label: 'Fókusz és tisztánlátás', baseline: 4.5, now: 5.5 },
      { id: 'bor', label: 'Bőr és öngondoskodás', baseline: 5.5, now: 6.5 },
      { id: 'tiszta', label: 'Tiszta környezet', baseline: 3.0, now: 6.0 }
    ],

    priorities: [
      { id: 'p1', title: 'Esti levezetés és alvásritmus', why: 'A felmérésben ez volt a legalacsonyabb terület, és minden másra kihat.', action: 'Minden este 21:30-kor levezető rituálé, képernyő nélkül.', pillar: 'alvas' },
      { id: 'p2', title: 'Tisztább otthoni környezet', why: 'Gyors, látható eredmény — és az egész családnak jó.', action: 'Hetente 3 csere a tiszta otthon listáról.', pillar: 'tiszta' },
      { id: 'p3', title: 'Reggeli energia-indító', why: 'A délutáni mélypont gyakran reggel dől el.', action: 'Víz, fény, 5 perc mozgás és citrusos belégzés ébredés után.', pillar: 'energia' }
    ],

    rituals: [
      { id: 'r1', slot: 'reggel', title: 'Pohár víz ébredés után', detail: 'Egy nagy pohár langyos víz, mielőtt bármi mást ennél vagy innál.', oil: null },
      { id: 'r2', slot: 'reggel', title: 'Citrusos ébresztő belégzés', detail: '1 csepp vadnarancs a tenyérbe, dörzsöld össze, és lélegezz mélyen 5-öt. Bőrre napozás előtt ne!', oil: 'vadnarancs' },
      { id: 'r3', slot: 'reggel', title: '5 perc mozgás a napfényen', detail: 'Nyújtás az ablaknál vagy egy rövid séta — a reggeli fény a belső órádat állítja.', oil: null },
      { id: 'r4', slot: 'nap', title: 'Délutáni fókusz-szünet', detail: 'Borsmenta a diffúzorba 30 percre, vagy 1 csepp egy zsebkendőre. Közben igyál egy pohár vizet.', oil: 'borsmenta' },
      { id: 'r5', slot: 'nap', title: 'Egy csere a listádról', detail: 'Válassz ma egy terméket az otthonodban, amit természetes alternatívára cserélsz.', oil: null },
      { id: 'r6', slot: 'este', title: 'Levezető diffúzor-keverék', detail: '3 csepp levendula + 2 csepp tömjén a hálóban, 30–45 perccel lefekvés előtt.', oil: 'levendula' },
      { id: 'r7', slot: 'este', title: 'Talpmasszázs hígított olajjal', detail: '10 ml kókuszolaj + 3 csepp levendula (kb. 1,5%). Lassú, nyugodt mozdulatok.', oil: 'levendula' },
      { id: 'r8', slot: 'este', title: 'Három hála-mondat', detail: 'Írj le három dolgot, amiért ma hálás vagy. Képernyő már nélküle.', oil: null }
    ],

    // 15 ml ≈ 250 csepp. A napi fogyás a rituálékból és a rögzített használatból becsült.
    oils: [
      { id: 'levendula', name: 'Levendula', latin: 'Lavandula angustifolia', note: 'virágos, nyugtató', color: '#8E7CC3', ml: 15, drops: 58, perDay: 5, use: ['aromás', 'helyi'], for: ['alvas', 'bor'], safety: ['Bőrre mindig hígítva — arcra 1%, testre 2–3%.'], pairs: ['tomjen', 'vadnarancs'] },
      { id: 'vadnarancs', name: 'Vadnarancs', latin: 'Citrus sinensis', note: 'friss, édes, derűs', color: '#E28248', ml: 15, drops: 164, perDay: 2, use: ['aromás', 'helyi'], for: ['energia'], safety: ['A hidegen sajtolt citrusolajok fényérzékenyíthetnek: bőrre vitel után 12 óráig kerüld a napot és a szoláriumot.'], pairs: ['borsmenta', 'levendula'] },
      { id: 'borsmenta', name: 'Borsmenta', latin: 'Mentha piperita', note: 'hűsítő, élénkítő', color: '#5F8F7A', ml: 15, drops: 41, perDay: 3, use: ['aromás', 'helyi'], for: ['fokusz', 'energia'], safety: ['Kisgyermek arca közelébe ne kerüljön.', 'Szembe, nyálkahártyára ne kerüljön.'], pairs: ['citrom', 'vadnarancs'] },
      { id: 'tomjen', name: 'Tömjén', latin: 'Boswellia carterii', note: 'meleg, földelő', color: '#B9934A', ml: 15, drops: 196, perDay: 2, use: ['aromás', 'helyi'], for: ['alvas', 'bor'], safety: ['Bőrre hígítva használd.'], pairs: ['levendula'] },
      { id: 'citrom', name: 'Citrom', latin: 'Citrus limon', note: 'tiszta, üde', color: '#D9B43C', ml: 15, drops: 120, perDay: 2, use: ['aromás', 'háztartás'], for: ['tiszta', 'energia'], safety: ['Fényérzékenyít — bőrre vitel után 12 óráig ne napozz.'], pairs: ['teafa', 'borsmenta'] },
      { id: 'teafa', name: 'Teafa', latin: 'Melaleuca alternifolia', note: 'friss, gyógynövényes', color: '#4F7DA6', ml: 15, drops: 210, perDay: 1, use: ['helyi', 'háztartás'], for: ['bor', 'tiszta'], safety: ['Háziállatok — különösen macskák — közelében óvatosan.'], pairs: ['citrom'] }
    ],

    blends: [
      { id: 'b1', title: 'Csendes esték', kind: 'Diffúzor', oils: [['levendula', 3], ['tomjen', 2]], when: 'Lefekvés előtt 30–45 perccel', pillar: 'alvas' },
      { id: 'b2', title: 'Délutáni tisztánlátás', kind: 'Diffúzor', oils: [['borsmenta', 2], ['citrom', 2]], when: 'Munka közben, 30 percre', pillar: 'fokusz' },
      { id: 'b3', title: 'Napfényes reggel', kind: 'Diffúzor', oils: [['vadnarancs', 3], ['borsmenta', 1]], when: 'Reggeli készülődés alatt', pillar: 'energia' },
      { id: 'b4', title: 'Nyugalom roll-on', kind: '10 ml roll-on, 2%', oils: [['levendula', 4], ['tomjen', 2]], when: 'Csukló, tarkó — hordozó: frakcionált kókuszolaj', pillar: 'alvas' },
      { id: 'b5', title: 'Konyhai felülettisztító', kind: '500 ml szórófej', oils: [['citrom', 15], ['teafa', 10]], when: '250 ml ecet + 250 ml víz alapra', pillar: 'tiszta' }
    ],

    swaps: [
      { id: 's1', area: 'Takarítás', from: 'Általános tisztítószer', to: 'Ecetes-citromos felülettisztító', how: 'Fele ecet, fele víz, 15 csepp citrom + 10 csepp teafa egy üveg szórófejes flakonban.' },
      { id: 's2', area: 'Takarítás', from: 'Illatosított öblítő', to: 'Ecet + levendula az öblítőbe', how: '1 dl ecet az öblítőrekeszbe, 5 csepp levendula egy gyapjú szárítólabdára.' },
      { id: 's3', area: 'Takarítás', from: 'Szobaillatosító spray', to: 'Diffúzor vagy citrusos levegőfrissítő', how: 'Desztillált víz + 1 tk. alkohol + 10 csepp vadnarancs.' },
      { id: 's4', area: 'Takarítás', from: 'Súrolókrém', to: 'Szódabikarbóna-paszta', how: 'Szódabikarbóna, kevés folyékony szappan, 5 csepp citrom.' },
      { id: 's5', area: 'Takarítás', from: 'Ablaktisztító', to: 'Ecetes ablaktisztító', how: '1 rész ecet, 2 rész víz, 5 csepp citrom.' },
      { id: 's6', area: 'Konyha', from: 'Teflon serpenyő (kopott)', to: 'Öntöttvas vagy rozsdamentes acél', how: 'A sérült bevonatú edényt fokozatosan cseréld le.' },
      { id: 's7', area: 'Konyha', from: 'Műanyag ételtároló', to: 'Üveg ételtároló', how: 'Melegíteni különösen üvegben érdemes.' },
      { id: 's8', area: 'Konyha', from: 'Palackos víz', to: 'Szűrt csapvíz kulacsban', how: 'Kancsós vagy csapra szerelhető szűrő, üveg- vagy acélkulacs.' },
      { id: 's9', area: 'Konyha', from: 'Mosogatószer (illatosított)', to: 'Illatmentes, öko mosogatószer', how: 'Ha illatot szeretnél: 3 csepp citrom a mosogatóvízbe.' },
      { id: 's10', area: 'Fürdő', from: 'Illatosított tusfürdő', to: 'Illatmentes alap + saját illóolaj', how: '250 ml illatmentes tusfürdő + 10 csepp levendula.' },
      { id: 's11', area: 'Fürdő', from: 'Alumíniumos dezodor', to: 'Alumíniummentes dezodor', how: 'Az átállás 1–2 hét — ez természetes.' },
      { id: 's12', area: 'Fürdő', from: 'Vegyszeres WC-tisztító', to: 'Szódabikarbóna + ecet + teafa', how: 'Szórj be szódát, öntsd rá az ecetet, 5 csepp teafa, 10 perc után kefe.' },
      { id: 's13', area: 'Bőrápolás', from: 'Parfümös testápoló', to: 'Hidegen sajtolt olaj vagy shea vaj', how: 'Zuhany után, nedves bőrre. Illatnak 1–2% levendula.' },
      { id: 's14', area: 'Bőrápolás', from: 'Kémiai fényvédő', to: 'Ásványi (cink-oxidos) fényvédő', how: 'Részletek a „Citrusolajok és a napfény” leckében.' },
      { id: 's15', area: 'Bőrápolás', from: 'Sminklemosó kendő', to: 'Olajos tisztítás + mosható korong', how: 'Pár csepp jojobaolaj, meleg vizes textilkorong.' },
      { id: 's16', area: 'Levegő', from: 'Illatgyertya (paraffin)', to: 'Diffúzor vagy méhviasz gyertya', how: 'A diffúzort 30–60 percenként pihentesd.' },
      { id: 's17', area: 'Levegő', from: 'Zárt hálószoba éjjel', to: 'Lefekvés előtti 10 perc szellőztetés', how: 'Friss levegő, hűvösebb szoba — jobb alvás.' },
      { id: 's18', area: 'Levegő', from: 'Autóillatosító', to: 'Agyag illatkő vadnaranccsal', how: '3 csepp hetente, a műszerfalra ne csepegjen.' }
    ],
    swapsDone: ['s1', 's2', 's3', 's7', 's8', 's10', 's13', 's16', 's17', 's5', 's11'],

    // Az „Otthon, ami táplál” tér-auditja természetközeli (biofil) tervezési elvekre
    // épül; a „pro” sor a stúdió partner lakberendezőjének megoldása.
    interior: {
      brand: 'Partner lakberendező',
      line: 'A környezet is része a programnak: fény, levegő, anyagok és rend — természetközeli tervezési elvek szerint.',
      offer: 'Online otthon-konzultáció',
      offerText: '60 perc a fotóid és alaprajzod alapján: térszervezés, fények, anyagok, növények — konkrét bevásárlólistával.'
    },
    rooms: [
      { id: 'halo', name: 'Hálószoba', icon: 'moon', why: 'Az alvás az első fókuszod — a tér is része az esti rituálénak.', items: [
        { id: 'h1', t: 'Teljes sötétség éjjel', quick: 'Sötétítő függöny vagy roló; a készenléti LED-eket takard le.', pro: 'Rétegzett függöny- és árnyékolórendszer tervezése.' },
        { id: 'h2', t: 'Hűvösebb szoba éjszakára', quick: 'Radiátor lejjebb, lefekvés előtt 10 perc szellőztetés.', pro: null },
        { id: 'h3', t: 'Képernyő nélküli éjjeliszekrény', quick: 'A telefon töltője kerüljön a hálón kívülre — egy hagyományos ébresztőóra elég.', pro: 'Töltőállomás kialakítása az előszobában.' },
        { id: 'h4', t: 'Meleg, alacsony esti fények', quick: '2700 K vagy melegebb izzó, éjjeli lámpa a mennyezeti helyett.', pro: 'Esti világítási jelenet: dimmelhető, közvetett fények.' },
        { id: 'h5', t: 'Természetes ágynemű és textil', quick: 'Pamut vagy len, illatmentes mosószerrel.', pro: null },
        { id: 'h6', t: 'Nyugodt, rendezett látvány', quick: 'Ami nem az alváshoz kell, kerüljön ki — a „ruhaszék” is.', pro: 'Gardrób- és tárolórendszer, hogy minden a helyére kerüljön.' }
      ] },
      { id: 'nappali', name: 'Nappali és munkasarok', icon: 'sun', why: 'Itt dől el a délutáni energia és fókusz.', items: [
        { id: 'n1', t: 'Munkahely az ablak mellett', quick: 'Fordítsd az asztalt oldalt az ablakhoz: természetes fény, kevesebb vakítás.', pro: 'Térszervezés: elkülönített munkazóna a lakásban.' },
        { id: 'n2', t: 'Élő növények', quick: '2–3 könnyen gondozható növény; háziállat mellett nézz utána, melyik biztonságos.', pro: 'Növénykoncepció fényviszonyok szerint.' },
        { id: 'n3', t: 'Természetes anyagok', quick: 'Fa, len, gyapjú, kő — akár egy-egy kiegészítővel kezdve.', pro: 'Biofil anyag- és színkoncepció.' },
        { id: 'n4', t: 'Kilátás a zöldre vagy az égre', quick: 'Ahol sokat ülsz, onnan láss ki — rendezd át a fotelt.', pro: 'Bútorelrendezés újragondolása a fény és a kilátás köré.' }
      ] },
      { id: 'levego', name: 'Levegő és anyagok', icon: 'leaf', why: 'A tiszta környezet nem csak a tisztítószereken múlik.', items: [
        { id: 'l1', t: 'Kétszeri kereszthuzat naponta', quick: '5–10 perc reggel és este, télen is.', pro: null },
        { id: 'l2', t: 'Diffúzor a parfümös illatosítók helyett', quick: 'Lásd a cserelistát — a saját olajaiddal.', pro: null },
        { id: 'l3', t: 'Alacsony kibocsátású festék felújításnál', quick: 'Festésnél kérj alacsony VOC-tartalmú, minősített falfestéket, és szellőztess bőven.', pro: 'Fenntartható festék-, burkolat- és anyagválasztás a tervezésben.' },
        { id: 'l4', t: 'Tömörfa vagy minősített bútor', quick: 'Új bútornál kérdezz rá a ragasztóra és a felületkezelésre; az első hetekben szellőztess.', pro: 'Fenntartható bútorbeszerzés, megbízható gyártókkal.' }
      ] }
    ],
    roomsDone: ['h2', 'h5', 'n2', 'l1', 'l2'],

    phases: [
      { id: 'f1', title: 'Alapozás', from: 1, to: 14, text: 'Felmérés, saját olajtár, esti rituálé. Megtanulod a biztonságos használatot.' },
      { id: 'f2', title: 'Tisztulás', from: 15, to: 44, text: '30 napos otthoni méregtelenítés: cserék, víz, könnyebb esték.' },
      { id: 'f3', title: 'Egyensúly', from: 45, to: 74, text: 'Mozgás, stresszkezelés, fókusz. A rituálék beépülnek a hétköznapokba.' },
      { id: 'f4', title: 'Megtartás', from: 75, to: 90, text: 'Saját rutin, záró felmérés és a következő lépés közös megtervezése.' }
    ],

    milestones: [
      { day: 1, title: 'Kezdő konzultáció Orsolyával', kind: 'konzultacio' },
      { day: 3, title: 'Életerő-felmérés kitöltve', kind: 'felmeres' },
      { day: 14, title: '1. utánkövető hívás (20 perc)', kind: 'konzultacio' },
      { day: 30, title: 'Köztes felmérés', kind: 'felmeres' },
      { day: 45, title: '2. konzultáció — személyes, Budapest', kind: 'konzultacio' },
      { day: 52, title: 'Hálószoba tér-audit — szakértői visszajelzéssel', kind: 'otthon' },
      { day: 60, title: '„Csendes esték” 14 napos közösségi kihívás', kind: 'kozosseg' },
      { day: 75, title: 'Záró Életerő-felmérés', kind: 'felmeres' },
      { day: 90, title: 'Záró konzultáció és következő lépés', kind: 'konzultacio' }
    ],

    appointment: {
      day: 45,
      title: '2. konzultáció',
      mode: 'Személyesen, Budapest · 60 perc',
      with: 'Vass Orsolya',
      questions: [
        'Az esti rituálé után hamarabb elalszom, de hajnali 4 körül néha felébredek. Mit tehetnék még?',
        'Biztonságos-e a borsmenta a 6 éves fiam szobájában?'
      ]
    },

    events: [
      { id: 'e1', date: '2026-11-12', time: '19:00', title: 'Illóolaj alapok — élő webinár', where: 'Online', text: 'Hígítás, tárolás, diffúzorozás — kezdőknek és családoknak.', cta: 'Jelentkezem' },
      { id: 'e2', date: '2026-11-17', time: 'egész nap', title: '„Csendes esték” — 14 napos alvás-kihívás', where: 'Online közösség', text: 'Napi egy apró lépés, közös esti rituálé, heti élő kérdezz-felelek Orsolyával.', cta: 'Csatlakozom' },
      { id: 'e3', date: '2026-11-22', time: '10:00', title: 'Tiszta otthon workshop', where: 'Budapest', text: 'Közösen keverünk tisztítószert, roll-ont és szobaillatot — mindenki hazaviszi.', cta: 'Helyet foglalok' },
      { id: 'e4', date: '2026-12-03', time: 'szabad időpontok', title: 'Illóolajos relaxációs kezelés', where: 'Budapest', text: 'Nyugodt, illóolajos hát- és kézmasszázs a mély ellazulásért.', cta: 'Időpontot kérek' }
    ],

    lessons: [
      { id: 'l1', min: 3, title: 'Hígítás egyszerűen', tag: 'Biztonság', body: [
        'Az illóolaj tömény növényi kivonat — a bőrre szinte mindig hordozóolajjal hígítva kerül.',
        'Arcra: 1% (10 ml hordozóolajhoz 2 csepp). Testre: 2–3% (10 ml-hez 4–6 csepp). Gyermekeknél, idősebbeknél és érzékeny bőrön ennél is kevesebb.',
        'Új olajnál először bőrpróba: a hígított keverékből egy cseppet az alkar belső oldalára, és várj 24 órát.',
        'Szembe, fülbe, nyálkahártyára ne kerüljön. Ha mégis: hordozóolajjal töröld ki, ne vízzel.'
      ] },
      { id: 'l2', min: 4, title: 'Illat, emlék, rituálé', tag: 'Tudás', body: [
        'Az illatok szorosan kötődnek az emlékekhez és a hangulathoz — ezért lehet egy illat egy napi rituálé „horgonya”.',
        'Ha minden este ugyanazzal az illattal vezetsz le, a tested idővel összekapcsolja a pihenéssel.',
        'Egy illat, egy időpont, egy mozdulat: így lesz a rituáléból szokás.'
      ] },
      { id: 'l3', min: 3, title: 'Okos diffúzorozás', tag: 'Gyakorlat', body: [
        '30–60 perc működés, utána ugyanennyi szünet. Folyamatosan egész nap nem kell.',
        'Kisgyermek, várandós kismama és háziállat közelében kevesebb cseppel, jól szellőző helyen, és hagyj nekik kivonulási lehetőséget.',
        'Hetente egyszer tisztítsd ki a diffúzort pár csepp ecettel.'
      ] },
      { id: 'l4', min: 5, title: 'Citrusolajok és a napfény', tag: 'Biztonság', body: [
        'A citrusolajok egy része fényérzékenyít — bőrre vitel után 12 óráig kerüld a napot.',
        'Diffúzorban nyugodtan használhatod őket — a fényérzékenység a bőrre vitt olajra vonatkozik.'
      ] },
      { id: 'l5', min: 4, title: 'Tisztítás öt alapanyagból', tag: 'Otthon', body: [
        'Ecet, szódabikarbóna, citromsav, illatmentes szappan, és néhány illóolaj: citrom, teafa, levendula.',
        'Ezzel a készlettel a háztartási tisztítószerek nagy részét kiválthatod — olcsóbban is.'
      ] }
    ],

    // A mentor munkatere: a programban lévő ügyfelek (szintetikus).
    clients: [
      { id: 'reka', name: 'Szabó Réka', program: 'Életerő 90', day: 38, length: 90, indexStart: 43, indexNow: 61, adherence: 82, lastCheckin: 0, low: [['Levendula', 12], ['Borsmenta', 14]], next: { day: 45, label: '2. konzultáció' }, reorder: 16, note: 'Alvás javul, hajnali ébredés. Gyerekszoba-kérdés.' },
      { id: 'anna', name: 'Kiss Anna', program: 'Életerő 90', day: 81, length: 90, indexStart: 39, indexNow: 66, adherence: 74, lastCheckin: 1, low: [['Tömjén', 9]], next: { day: 90, label: 'Záró konzultáció' }, reorder: 4, note: 'Nagyon motivált, folytatná. Mozgás a fő téma.' },
      { id: 'bence', name: 'Tóth Bence', program: 'Fókusz 30', day: 22, length: 30, indexStart: 51, indexNow: 58, adherence: 41, lastCheckin: 6, low: [], next: { day: 30, label: 'Zárás' }, reorder: null, note: 'Projekthajrá a munkahelyén.' },
      { id: 'zsofia', name: 'Varga Zsófia', program: 'Életerő 90', day: 12, length: 90, indexStart: 36, indexNow: 40, adherence: 90, lastCheckin: 0, low: [], next: { day: 14, label: '1. utánkövetés' }, reorder: 22, note: 'Új ügyfél, kisbabás anyuka — óvatos diffúzorozás.' },
      { id: 'eszter', name: 'Horváth Eszter', program: 'Csendes esték 21', day: 19, length: 21, indexStart: 44, indexNow: 57, adherence: 88, lastCheckin: 0, low: [['Levendula', 6]], next: { day: 21, label: 'Zárás' }, reorder: 9, note: 'Alvás kiemelkedően javult.' },
      { id: 'dora', name: 'Molnár Dóra', program: 'Életerő 90', day: 57, length: 90, indexStart: 47, indexNow: 59, adherence: 63, lastCheckin: 3, low: [['Vadnarancs', 18], ['Citrom', 21]], next: { day: 60, label: 'Közösségi kihívás' }, reorder: 16, note: '' },
      { id: 'gabor', name: 'Németh Gábor', program: 'Fókusz 30', day: 9, length: 30, indexStart: 55, indexNow: 57, adherence: 70, lastCheckin: 2, low: [], next: { day: 14, label: 'Utánkövetés' }, reorder: null, note: '' },
      { id: 'lilla', name: 'Farkas Lilla', program: 'Életerő 90', day: 88, length: 90, indexStart: 41, indexNow: 72, adherence: 91, lastCheckin: 0, low: [['Tömjén', 25]], next: { day: 90, label: 'Záró konzultáció' }, reorder: 2, note: 'Ajánlotta két barátnőjének — ajánlói partner lehet.', referrals: 2 },
      { id: 'judit', name: 'Balogh Judit', program: 'Tiszta otthon 30', day: 27, length: 30, indexStart: 49, indexNow: 60, adherence: 79, lastCheckin: 1, low: [['Citrom', 5], ['Teafa', 16]], next: { day: 30, label: 'Zárás' }, reorder: 6, note: '24/30 csere kész.', home: 'Tavasszal hálószoba-felújítást tervez — festék- és anyagkérdések.' },
      { id: 'krisztina', name: 'Papp Krisztina', program: 'Életerő 90', day: 33, length: 90, indexStart: 38, indexNow: 41, adherence: 38, lastCheckin: 8, low: [], next: { day: 45, label: '2. konzultáció' }, reorder: 11, note: 'Két hete nem jelentkezett.' },
      { id: 'petra', name: 'Lakatos Petra', program: 'Csendes esték 21', day: 4, length: 21, indexStart: 42, indexNow: 42, adherence: 100, lastCheckin: 0, low: [], next: { day: 7, label: 'Első heti visszajelzés' }, reorder: 27, note: '' },
      { id: 'noemi', name: 'Takács Noémi', program: 'Életerő 90', day: 66, length: 90, indexStart: 45, indexNow: 63, adherence: 77, lastCheckin: 1, low: [['Levendula', 11]], next: { day: 75, label: 'Záró felmérés' }, reorder: 16, note: '' },
      { id: 'marta', name: 'Juhász Márta', program: 'Tiszta otthon 30', day: 30, length: 30, indexStart: 50, indexNow: 64, adherence: 85, lastCheckin: 0, low: [], next: { day: 30, label: 'Zárás ma' }, reorder: null, note: 'Folytatásra nyitott: Csendes esték?', home: 'Az otthoni tér-auditban a munkasarok 0/4 — érdeklődött a konzultáció iránt.' },
      { id: 'viktoria', name: 'Oláh Viktória', program: 'Életerő 90', day: 47, length: 90, indexStart: 40, indexNow: 52, adherence: 56, lastCheckin: 4, low: [['Borsmenta', 8]], next: { day: 60, label: 'Közösségi kihívás' }, reorder: 13, note: '' }
    ],

    programs: [
      { id: 'eletero-90', title: 'Életerő 90', length: 90, text: 'A teljes, négy szakaszos longevity program: alapozás, tisztulás, egyensúly, megtartás.', parts: ['4 konzultáció', '2 felmérés', 'Napi rituálék', 'Tiszta otthon lista', 'Közösségi kihívás'] },
      { id: 'csendes-21', title: 'Csendes esték 21', length: 21, text: 'Rövid belépő program az alvás és az esti levezetés köré.', parts: ['1 konzultáció', 'Esti rituálé', 'Alvásnapló'] },
      { id: 'tiszta-30', title: 'Tiszta otthon 30', length: 30, text: '30 nap, 30 csere — tisztább otthon a mindennapokban.', parts: ['Cserelista', 'Receptek', 'Heti élő kérdezz-felelek'] },
      { id: 'otthon-30', title: 'Otthon, ami táplál 30', length: 30, text: 'Tiszta otthon cserék, tér-audit és egy online konzultáció a stúdió partner lakberendezőjével — a természetközeli otthonért.', parts: ['Cserelista', 'Tér-audit 3 területen', '1 online otthon-konzultáció', 'Bevásárlólista'] },
      { id: 'fokusz-30', title: 'Fókusz 30', length: 30, text: 'Koncentráció, energia és stresszkezelés munka mellett.', parts: ['1 konzultáció', 'Munkanapi rituálék', 'Heti visszajelzés'] }
    ]
  };
})();
