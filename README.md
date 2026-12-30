# Verdea Életerő

Kilencvennapos életmódprogram-alkalmazás egy kitalált életmódstúdió, a „Verdea”
példáján. Két nézet egy adatmodellen: az ügyfél napi kísérője és a mentor
munkatere. Minden név és adat kitalált (`data.js`); a felület nem orvosi eszköz.

Függőség nélküli, statikus alkalmazás (`index.html`, `styles.css`, `data.js`, `app.js`).

## Helyi futtatás

```bash
node serve.mjs          # http://localhost:4321
node build-preview.mjs  # egyfájlos előnézet: dist/eletero-90.html
```

## Mit tud

**Ügyfél** — napi bejelentkezés, mentori fókuszok, reggeli/napközbeni/esti rituálék,
hat területes felmérés, 90 napos út négy szakaszban, olajtár készletbecsléssel és
havi rendelés-tervezéssel, hígítás-kalkulátor, „Otthon, ami táplál” (tér-audit és
tiszta otthon cserék), napló „Mi változott?” összefoglalóval, konzultáció-előkészítés,
közösség és leckék, valamint egy szabályalapú kísérő, amely orvosi kérdésnél megáll.

**Mentor** — „Ma figyelmet kér” lista (csendes ügyfelek, záruló programok, közelgő
konzultációk, fogyó termékek, ajánlók), ügyféltábla és adatlap, havi rendelések,
megtartási folyamat, programsablonok.

## Technikai jegyzet

Az útválasztás memóriában él (a hash csak tükör), az űrlapok nem a böngésző
submit-eseményére épülnek, így beágyazott, korlátozott keretben is végigkattintható.
Mozgás: `cubic-bezier(.22,1,.36,1)`,
lépcsőzetes beúszás csak oldalváltáskor,
`prefers-reduced-motion` tiszteletben tartva.

## Építsd meg a sajátodat az AI-modelleddel

Töltsd le vagy klónozd a repót, nyisd meg a mappát az AI-fejlesztőeszközödben, és másold be ezt a kérést.

```text
Olvasd el a README.md és az AGENTS.md fájlt, és indítsd el a projektet.
Ebből szeretnék saját változatot. Előbb kérdezz ki, egyszerre egy kérdéssel.
Ezekre térj ki: a program témája és hossza, a szakaszok, a napi feladatok, a termékek és a biztonsági szabályok.
Utána cseréld le a mintaadatokat az enyémekre, és futtasd le az ellenőrzést.
Ne találj ki ügyfélvéleményt, eredményt vagy számot. Ami hiányzik, azt kérdezd meg.
A végén mutasd meg az oldalt böngészőben, számítógépes és mobilos méretben is.
```

Ezeket a fájlokat érdemes először átírni: `data.js`, `styles.css`.

## Licenc

A kód az MIT licenc szerint szabadon használható és módosítható, lásd a `LICENSE` fájlt. A betűkre és a stock fotókra a saját licencük vonatkozik.
