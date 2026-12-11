# spacetrash — 3D Space Debris & Satellite Tracker (HU/EN)

Live 3D view of orbital debris and active satellites around Earth. Pure static front end
(three.js + satellite.js, SGP4 runs in the browser) plus a cached proxy to CelesTrak TLE data.

Live site: https://spacetrash.thegoodolddeveloper.cloud

## Layout

| Path | Purpose |
|---|---|
| `index.html`, `app.js` | the app (no build step) |
| `vendor/` | three.js r128, satellite.js 4.1.3 (self-hosted) |
| `assets/earth-blue-marble.jpg` | NASA Blue Marble texture |
| `deploy/nginx-spacetrash.conf` | nginx site: static files + whitelisted, cached `/tle/<group>.tle` proxy |
| `deploy/warm-cache.sh` | cron script that keeps the TLE cache warm |
| `HERMES-PROMPT.md` | deployment brief for the server agent |

## Why the proxy matters

CelesTrak refreshes each dataset about every 2 hours and answers **HTTP 403** to anyone who
downloads the same dataset again sooner. The browser therefore never talks to CelesTrak in
production: it requests `tle/<group>.tle` from the same origin, and nginx fetches each dataset
at most once per 2 h (and keeps serving the last good copy if CelesTrak errors).

## Local run

- Open `index.html` directly (file://): data is then fetched straight from CelesTrak.
  Avoid reloading repeatedly or you will get 403 for ~2 h.
- Or serve the folder with any static server — then `/tle/*.tle` must be provided (see nginx conf).

## Credits

Orbital data: [CelesTrak](https://celestrak.org). Earth texture: NASA Visible Earth (Blue Marble).
three.js (MIT), satellite.js (MIT).
