# For developers

`StartRay.html` is built from the files in the `source` folder. After changes, also in `config.js`, rebuild it with `python3 source/build.py`. To work on the code, start a small server in the `source` folder and open `http://localhost:8080`:

```
python3 -m http.server 8080
```

The list of tested cars is in `compat.json`, the links are in `config.js`.

## Structure

| File | Purpose |
| --- | --- |
| `build.py` | Builds `StartRay.html` from the other files |
| `app.js` | Composes the car, preview, export, controls |
| `anims.js` | Sequences and image layers of the animations |
| `flags.js` | Flags |
| `canim.js` | Writes the `splash.canim` file |
| `macray_browser.js`, `installer_data.js` | Build the SD package |
| `i18n.js` | Texts and legal texts in English and German |
| `assets/a6`, `assets/a7` | Car image, paint gloss, masks, headlight glow maps, roof for the night drive, rings, grilles, ACC sensors, bucket seats |
| `assets/a6f`, `assets/a6m`, `assets/a6x` | Car image and glow map of the A6 with LED, Matrix LED and xenon (from 2014) |
| `assets/a7m` | Car image and glow map of the A7 with Matrix LED |
| `assets/a7x` | Body of the A7 with xenon headlights (until 2014) |
| `assets/badge_*.png` | Badges for the grille |
