# Gym log

A gym, water and food log for a phone. It installs to the home screen, works with no signal and keeps everything you log on the phone.

## Put it on a phone

Open the site in Safari (iPhone), then Share > Add to Home Screen. In Chrome (Android), use the menu > Install app.

## Your data

- Nothing you log is sent anywhere or stored in this repository.
- Save a backup every few weeks: Workout tab > Backup. Deleting the app deletes its data.
- Workouts from the first version are brought across the first time this version opens. A copy of the old data is kept on the phone.
- The only thing the app looks up online is a barcode that isn't in its own list. It asks Open Food Facts for that one barcode.

Backup files hold personal data. Don't upload them here, because this repository is public.

## Files

| File | What it does |
| --- | --- |
| `index.html`, `app.css`, `app.js` | the app |
| `start.js` | the programmes a new phone starts with |
| `storage.js` | saving, backups and the upgrade from the first version |
| `scan.js`, `zxing.js`, `zxing.wasm` | the barcode scanner |
| `foods.tsv`, `shops.tsv` | the food lists |
| `sw.js` | keeps the app on the phone. Change the number in `gymlog-v4` whenever any file changes |

## Credits

- UK foods: McCance and Widdowson's Composition of Foods Integrated Dataset 2021, Public Health England. Contains public sector information licensed under the Open Government Licence v3.0.
- Shop and brand products (`shops.tsv`): made from Open Food Facts, under the Open Database Licence (ODbL) 1.0.
- Greggs: its nutrition guide, December 2026. Subway: UK and Ireland nutrition chart, September 2026.
- Barcode reader: zxing-wasm (MIT) and zxing-cpp (Apache 2.0). Fonts: Inter and Barlow Condensed (SIL Open Font Licence).
