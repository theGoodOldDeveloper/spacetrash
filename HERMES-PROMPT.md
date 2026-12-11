# Feladat Hermesnek: a „spacetrash" webapp kitelepítése

**Cél:** a `https://spacetrash.thegoodolddeveloper.cloud` aldomainen publikusan elérhetővé tenni a
spacetrash nevű statikus webappot a Contabo VPS-en. Az app egy 3D űrszemét- és műholdkövető (HU/EN),
amelynek számításai a látogató böngészőjében futnak. A szerverre csak statikus fájlok és egy
gyorsítótárazó proxy kerül. Nincs adatbázis, nincs backend-kód, nincs Node/Python futtatás.

## Forrás
- Git repó: `https://github.com/theGoodOldDeveloper/spacetrash.git` (main ág). Ha a klónozás nem megy, szólj, ne találgass.
- Célmappa: `/var/www/spacetrash` (a repó gyökere legyen itt, tulajdonos: a webszerver felhasználó
  vagy egy dedikált, jogosultság nélküli user; az `index.html` közvetlenül a célmappában legyen).

## Amit meg kell csinálnod
1. **DNS:** ellenőrizd, hogy `spacetrash.thegoodolddeveloper.cloud` A (és ha van IPv6, AAAA) rekordja a
   VPS-re mutat (`dig +short`). Ha nem, add meg pontosan, mit kell beállítani, és állj meg.
2. **nginx:** másold a repó `deploy/nginx-spacetrash.conf` fájlját `/etc/nginx/conf.d/spacetrash.conf`
   néven (http-kontextusú fájl, `proxy_cache_path` és `limit_req_zone` van benne).
   - Hozd létre a cache-mappát: `/var/cache/nginx/spacetrash` (a nginx futtató usere írhassa).
   - Ha a szerveren már van más oldal, ne bántsd azokat; a `server_name` csak a spacetrash aldomain.
   - `nginx -t`, majd reload. Ha a teszt hibát ad, javítsd a **konfigot** a legkisebb módosítással,
     és jelezd, mit változtattál.
3. **HTTPS:** Let's Encrypt (certbot --nginx vagy a szerveren használt módszer) az aldomainre,
   HTTP→HTTPS átirányítással és automatikus megújítással. Ellenőrizd, hogy a certbot által beszúrt
   sorok a security header-eket és a cache-beállításokat nem írták felül.
4. **Gyorsítótár melegítése:** `deploy/warm-cache.sh` legyen futtatható, és kerüljön cronba:
   `5 */2 * * *  /var/www/spacetrash/deploy/warm-cache.sh >> /var/log/spacetrash-warm.log 2>&1`
   Az első futtatást egyszer kézzel végezd el (11 csoport, kb. 40 mp), és nézd meg a kimenetet.
5. **Tűzfal:** csak 80/443 legyen kifelé nyitva ehhez az oldalhoz (a meglévő szabályokat ne lazítsd).

## Szigorúan tartsd be (miért: CelesTrak tiltás)
A CelesTrak ugyanazt az adatot 2 óránként frissíti, és **HTTP 403-mal tiltja** azt az IP-t, amely
ugyanazt a csoportot 2 órán belül újra letölti. A tiltás ~2 órára szól, és ez a VPS IP-jét érintené.
- Soha ne töröld a `/var/cache/nginx/spacetrash` tartalmát, és ne indítsd újra a letöltéseket „teszt"
  címén. Ne kérd le a `celestrak.org`-ot közvetlenül `curl`-lel, csak a saját `/tle/...` útvonalon át.
- A tesztelés a saját gépről a `https://spacetrash.thegoodolddeveloper.cloud/tle/<csoport>.tle`
  címeken történjen; ezek a cache-ből jönnek. `X-Cache-Status` header: első kérésnél `MISS`
  (ez az egyetlen CelesTrak-letöltés), utána `HIT`.
- Ha egy csoport 403/5xx választ ad, **ne ismételgesd**: várj, és jelezd. Az nginx a legutolsó jó
  másolatot adja tovább (`use_stale`), ha van.

## Ellenőrzési lista (a végén mindegyik eredményét jelentsd)
- [ ] `https://spacetrash.thegoodolddeveloper.cloud/` 200, érvényes tanúsítvány, HTTP→HTTPS átirányítás.
- [ ] `/vendor/three.min.js`, `/vendor/satellite.min.js`, `/assets/earth-blue-marble.jpg`, `/app.js` 200.
- [ ] mind a 11 `/tle/<csoport>.tle` 200, szöveges TLE (3 soros), második kérésre `X-Cache-Status: HIT`.
  Csoportok: cosmos-2251-debris, iridium-33-debris, fengyun-1c-debris, cosmos-1408-debris, stations,
  starlink, oneweb, gps-ops, galileo, geo, weather.
- [ ] `/tle/valami-mas.tle` és `/tle/../etc/passwd` → 404 (a proxy nem lehet nyitott proxy).
- [ ] gzip be van kapcsolva a `.tle` és `.js` válaszokon (`Content-Encoding: gzip`).
- [ ] a válaszokban ott vannak: `X-Content-Type-Options`, `Content-Security-Policy`, `Referrer-Policy`.
- [ ] böngészőben megnyitva az oldal betölt, a Föld textúrával megjelenik, a rétegek számlálói kitöltődnek
  (Starlink ~10 500, összesen ~14 500 objektum), a konzolban nincs CSP-hiba. (A Starlink réteg alapból
  kikapcsolt, pipával lehet bekapcsolni.)
- [ ] a cron be van állítva, a naplófájl létrejön (`/var/log/spacetrash-warm.log`), logrotate-tal.

## Nem a te feladatod
- Az alkalmazás kódjának módosítása. Ha szerint változtatni kell (pl. CSP túl szigorú, útvonal hiba),
  írd le pontosan a hibát és a javaslatot, a javítást a fejlesztő végzi, és új commit után húzd le (`git pull`).
- Más oldalak, más domainek, DNS-zóna szerkesztése a spacetrash aldomainen túl.

## Frissítés később
`cd /var/www/spacetrash && git pull` elegendő (statikus fájlok). nginx-reload csak akkor kell,
ha a `deploy/nginx-spacetrash.conf` változott.

## Jelentés
A végén adj rövid összefoglalót: mit telepítettél, milyen fájlokat/cron sorokat hoztál létre, az
ellenőrzési lista eredménye, és minden eltérés az eredeti konfigtól.
