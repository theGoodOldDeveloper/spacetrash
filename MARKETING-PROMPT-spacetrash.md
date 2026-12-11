# Feladat a marketingesnek: a „Spacetrash" űrszemét-követő app bemutatása

Készíts marketing-anyagokat (leírás, rövid poszt-szövegek, hírlevél-bekezdés, landing-szöveg) a
**Spacetrash** nevű webapphoz. A tartalom a saját, ellenőrzött tényekre épüljön; ne tegyél hozzá
adatot, ami nincs ebben a briefben (ha kell valami, kérdezd meg Tibort).

## Mi az app?
- Élő, 3D-ben forgatható Föld, körülötte az **űrszemét és a műholdak** valós pályaadatok alapján.
- **URL:** https://spacetrash.thegoodolddeveloper.cloud
- Nyelv: **magyar és angol** (HU/EN kapcsoló az oldalon). Alapértelmezetten magyar célközönségnek írj, de kérésre angol változat is készüljön.
- Telepítés nélkül, bármilyen böngészőben megy (asztali gép, tablet, telefon – húzással forgatható, görgetéssel/csippentéssel zoomolható).
- Nincs regisztráció, nincs bejelentkezés, nincs követés/süti, nem gyűjt személyes adatot (a számítás a látogató böngészőjében fut, a szerverre csak statikus fájlok és egy gyorsítótár kerül).

## Mit tud (ezeket lehet kiemelni)
- Rétegek ki-be kapcsolhatók, mindegyiknél látszik a darabszám:
  - Űrszemét: Cosmos 2251 töredékek, Iridium 33 töredékek, Fengyun-1C töredékek, Cosmos 1408 töredékek
  - Űrállomások (referenciaként, pl. ISS)
  - Aktív műholdak: Starlink, OneWeb, GPS, Galileo, geostacionárius műholdak, meteorológiai műholdak
- Egy pontra kattintva részletek az adott objektumról; **„Kijelölt pálya mutatása"**: az objektum pályája kirajzolódik.
- Idő-vezérlés: valós idő, szünet, gyorsítás **1× – 10× – 60× – 600× – 3600×**, „Most" gomb – gyorsítva látványosan megfigyelhető, hogyan keringenek az objektumok.
- Az adatok kb. 2 óránként frissülnek, a pályaszámítás (SGP4) közvetlenül a böngészőben fut.

## A számok – PONTOSAN, és ne ferdíts
Az app jelenleg **~14 600 objektumot** jelenít meg (a pillanatnyi érték változik, ezért a szövegben
„közel 14 500 / több mint 14 000" fogalmazás javasolt, nem tizedre pontos szám).
Az összetétel:

| Réteg | Darab (kb.) |
|---|---|
| Starlink (aktív műholdak) | 10 550 |
| OneWeb | 650 |
| Geostacionárius műholdak | 550 |
| Weather műholdak | 74 |
| GPS | 32 |
| Galileo | 32 |
| Űrállomások (ref.) | 12 |
| **Űrszemét-töredék (4 ismert esemény)** | **~2 700** (Fengyun-1C ~1 990, Cosmos 2251 ~580, Iridium 33 ~110, Cosmos 1408 ~2) |

**FONTOS – gyakori tévedés, kerüld el:** az app 14 600 objektumának nagy része **nem szemét**, hanem
működő műhold (főleg Starlink). A megjelenített **tényleges szemét kb. 2 700 darab**, és ez négy
nevezetes esemény maradványa: a 2007-es kínai műhold-lelövés (Fengyun-1C), a 2009-es
Iridium–Cosmos ütközés, valamint a 2021-es orosz műhold-lelövés (Cosmos 1408; ennek már szinte minden
darabja kiégett a légkörben, ezért csak 2 maradt). **Ne írd azt, hogy „az app az összes űrszemetet
mutatja"**, és azt sem, hogy „14 500 űrszemét-darab". Helyes: „közel 14 500 követett objektum,
köztük több mint 2 500 darab híres ütközések és lelövések maradványából".

## A teljes kép – ennyi van valójában fent (hivatkozható, hiteles források)
Forrás: **ESA Space Debris Office – „Space debris by the numbers"** (DISCOS, utolsó frissítés: 2026. november 17.), https://sdup.esoc.esa.int/discosweb/statistics/embed/bythenumbers

- **~47 500** objektumot követnek rendszeresen a világ űrfelügyeleti hálózatai (katalogizált objektum).
  Ebből **~15 700 működő műhold**, a többi (kb. 30 000+) leszerelt műhold, rakétafokozat és töredék.
- A katalógus csak a kb. **5–10 cm-nél nagyobb** (LEO-ban) tárgyakat látja. A statisztikai modell (ESA MASTER-8) szerint a valóság sokkal több:
  - **~68 000** objektum nagyobb 10 cm-nél (ebben ~11 300 működő műhold)
  - **~1,5 millió** darab 1–10 cm között
  - **~230 millió** darab 1 mm – 1 cm között
- Több mint 660 szétesés/robbanás/ütközés történt az űrkorszak kezdete óta.
- Az összes keringő objektum tömege több mint **17 600 tonna**.
- Az űrszemét sebessége pályamenti körülmények közt kb. 7–8 km/s, ezért már egy apró darab is komoly kárt tud okozni (ez általános szakmai tény, nem kell külön hivatkozni).

**Arányok (használhatók, de pontosan):**
- Az app **~14 600 objektuma ≈ a követett ~47 500 objektum kb. 30%-a** (nem a fele!). A Starlink-réteg bekapcsolása nélkül a kép sokkal ritkább.
- A **megjelenített szemét (~2 700) a követett objektumoknak kb. 6%-a**, a becsült 1 cm-nél nagyobb szemétmennyiségnek pedig ezredrésze (~0,2%).
- Mondd ki őszintén: **az app a látható csúcsot mutatja**. A veszélyes, de követhetetlenül apró részek (1 cm alatt/körül) milliós nagyságrendben vannak fent, és nem szerepelnek az app adatai közt. Ez erős, valós üzenet, nem gyengeség.
- Tibor korábbi becslése („kb. a fele") kerekítve inkább a *követett objektumok harmada* – ezt a számot használd, ne a felet.

## Hangnem és célközönség
- **Magyar, tegező vagy tegezős-közvetlen, emberi, nem robotos.** Szakmai, de laikusnak is érthető, látványos („nézd meg, mi kering a fejünk felett").
- Márkahang: **The Good Old Developer** (Végh Tibor, 40 év IT tapasztalat, Gyöngyös) – megbízható, nem hype-os. Humor szabad, a tartalom előbbre való.
- Célcsoportok: tudomány iránt érdeklődők, diákok és tanárok (oktatási eszközként: fizika, csillagászat, földrajz), techbarátok, sajtó/blogger. Másodlagosan: **referencia Tibor fejlesztői portfóliójához** (gyors, modern, böngészős 3D app, telepítés és backend nélkül).
- Javasolt kampány-szögek (válassz/mixeld):
  1. „Mi kering a fejed felett? Nézd meg élőben." (látvány, GIF/rövid videó)
  2. „14 500 objektum – és ez még csak a jéghegy csúcsa." (a követett vs. valós mennyiség)
  3. „Hogyan lett 2 700 szemétdarab 4 eseményből?" (Fengyun-1C, Iridium–Cosmos ütközés, Cosmos 1408 – sztori)
  4. Tanároknak: használd órán – 10 perces tanári ötletlista.

## Kötelező elemek
- Mindig szerepeljen a link: https://spacetrash.thegoodolddeveloper.cloud
- **Forrás-feltüntetés** (az app is kiírja, a szövegekben is szerepeljen): *Adatok: CelesTrak · Földtextúra: NASA Blue Marble.* A „teljes mennyiség" számokhoz: *Forrás: ESA Space Debris Office (DISCOS, 2026. nov.).*
- Dátum az adatoknál: a számok pillanatnyiak („2026. decemberi állapot szerint"), hosszú élettartamú anyagnál tüntesd fel.
- Ne állítsd, hogy az app „valós idejű pozíciót" ad a méter pontosságig: **a pályák modellszámításból (SGP4/TLE) jönnek**, a pontosság oktatási/ismeretterjesztő szintű, nem ütközésvédelmi.
- Ne ígérj olyat, ami nincs benne (pl. ütközés-előrejelzés, értesítések, mobilapp, letölthető adat). Ha ilyesmi terv, azt Tibor mondja meg.

## Nem tudom / kérdezd meg Tibort
- Ingyenes marad-e, lesz-e támogatás/adomány gomb, van-e saját Facebook/LinkedIn poszt-ütemezés, melyik csatornákon induljon (HU Facebook-csoportok, LinkedIn, Reddit r/space angolul, tanári csoportok).
- Szerepeljen-e a DOOMester/DVA/INDIVA márka a kampányban, vagy csak a The Good Old Developer.

## Elvárt leadandók (első kör)
1. 1 db rövid app-leírás HU (max. 600 karakter) + EN (max. 600 karakter).
2. 3 db közösségi poszt-szöveg (HU), különböző szögekkel + hashtag-javaslat.
3. 1 db hírlevél-/blogbekezdés (150–200 szó) a „csúcs a jéghegyből" üzenettel.
4. 5 db rövid, idézhető tény (egy-egy mondat, forrással) a „teljes kép" szakaszból.
5. Képernyőkép/videó javaslat: mit érdemes felvenni (pl. Starlink be/ki; 600×-os gyorsítás; kijelölt pálya).

A kész anyagot Tibornak add át jóváhagyásra, publikálni ne publikálj.
