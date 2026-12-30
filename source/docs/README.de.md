# StartRay

**Startanimation für dein Auto, gebaut im Browser.** Lack, Flagge, Kennzeichen und Ablauf wählen, ansehen, herunterladen. Von MacRayItSolutions.

> **Passt nur für Audi mit MIB2 High.** Andere Marken, MIB1, MIB2 Standard und MIB3 gehen nicht.

[This page in English](https://github.com/MacRayItSolutions/startray)

![StartRay](screenshot-de.jpg)

## Neu in Version 1.1

- Vier Kühlergrille: Chromstreben, S-Grill in Alu, Wabengrill oder schwarze Streben
- Audi-Ringe in Schwarz
- ACC-Sensoren
- Schalensitze mit Rautensteppung

Die neuen Teile sind noch nicht im echten MMI getestet. Du hast StartRay schon? Dann lade es neu herunter. [Alle Änderungen](CHANGELOG.md)

## So startest du StartRay

1. **[StartRay herunterladen](https://github.com/MacRayItSolutions/startray/archive/refs/heads/main.zip)** (ZIP, etwa 8 MB)
2. Die ZIP-Datei am PC oder Mac entpacken.
3. Im Ordner `StartRay.html` doppelklicken. Fertig.

Die Datei läuft im Browser, ohne Installation und ohne Internet. Deine Bilder und Eingaben bleiben auf deinem Gerät.

## Was es kann

- Audi A6 C7 Facelift und A7 Sportback, beide mit LED, Matrix LED oder Xenon, der A6 zusätzlich mit dem LED von vor 2014
- 13 Lackfarben und eigene Farbe
- 74 Flaggen, auf dem ganzen Auto oder nur auf der Haube, dazu eigene Bilder
- 10 Animationen und 6 Lichteffekte
- Emblem links am Kühlergrill: quattro oder ein eigenes Bild
- Vier Kühlergrille: Chromstreben, S-Grill in Alu, Wabengrill oder schwarze Streben
- Audi-Ringe in Chrom oder Schwarz, ACC-Sensoren, Schalensitze mit Rautensteppung
- Eigenes Kennzeichen und eigener Begrüßungstext
- Export als Animationsdatei, als SD-Paket oder als Hochformat-Video für TikTok, Reels und Shorts
- Läuft komplett im Browser, Bilder und Eingaben verlassen das Gerät nicht

## Welche Autos und Versionen

| Auto | Version | Stand |
| --- | --- | --- |
| Audi A6 C7 Facelift, MIB2 High (800 × 480) | `MHI2_ER_AU57x_K3663` | Getestet: „Klassisch“, „Aus der Dunkelheit“, „Ringe-Show“, „Neon-Konturen“ |
| Audi A7 Sportback Facelift, MIB2 High (800 × 480) | `MHI2_ER_AU57x_K3663` | Gleiche MMI-Software wie im A6, **im A7 noch nicht getestet** |
| Audi A6 und A7 mit MIB2 High | alle 30 bekannten Versionen, siehe unten | **Nicht getestet** |
| Andere Audi mit MIB2 High | selbst eintragen, beginnt mit `MHI2_`, dann `_AU…` | **Nicht getestet** |

Wähle beim Herunterladen „Andere, ungetestet“, dann läuft das SD-Paket auf allen bekannten Versionen für A6 und A7. Kennt es die Version im Auto nicht, bricht es ab, ohne die Startanimation zu ändern. Die Bilder sind für Bildschirme mit 800 × 480 gemacht. MIB2 Standard und MHI2Q sind andere Systeme und gehen nicht.

Die A7-Bilder liefen schon auf dem echten Bildschirm, und zwar in einem A6. **A7-Fahrer gesucht:** [Sag mir hier](https://github.com/MacRayItSolutions/startray/issues/new), ob es bei dir klappt.

**Die Installation greift in die Software des Infotainmentsystems ein.** Das MMI kann danach Fehler zeigen oder nicht mehr starten. Sichere vorher deine Originaldaten. Nutzung auf eigene Gefahr.

<details><summary>Liste der bekannten Versionen für A6 und A7</summary>

- **Europa** `MHI2_ER_AU57x_`: K3663, P3663, P3634, P3236, K2589, S2589, K2570, K2519, S2519, R5011
- **USA** `MHI2_US_AU57x_`: K3341, P3327, K3324, P3237, K0539, K0538, S0536, R6522
- **China** `MHI2_CN_AU57x_`: K1006, P1006, K0612, P0632, P0623, S0037
- **Japan** `MHI2_JP_AU57x_`: P0615, K0038
- **Korea** `MHI2_KR_AU57x_`: P0901, S0035
- **Taiwan** `MHI2_TW_AUG11_`: P0011, S0011

Jeweils auch mit Zusatz `_1`, `_2` oder `_3`.

</details>

Hat es bei dir geklappt oder nicht? [Schreib es hier](https://github.com/MacRayItSolutions/startray/issues/new), dann kommt dein Auto in die Liste.

## So kommt es ins Auto

1. Leere SD-Karte mit höchstens 32 GB als FAT32 formatieren.
2. Das SD-Paket entpacken und den ganzen Inhalt direkt auf die Karte kopieren.
3. Auto draußen abstellen, Motor laufen lassen oder Ladegerät anhängen. Karte in SD1 stecken, SD2 bleibt leer.
4. Zwei Minuten warten. Startet das Update nicht von selbst: BACK und die Taste links oben halten, bis das rote Menü kommt. Dort Software update, SD1, Standard, „macrayitsolutions“ auf Y, Start.
5. Das MMI startet ein paar Mal neu. Karte stecken lassen, Strom anlassen. Bei „Version back documentation“ auf „Abbrechen“ oder „Cancel“.
6. Fertig.

## Zurück zum Original

In StartRay gibt es unter „So kommt es ins Auto“ das **Paket zum Zurücksetzen**. Es entfernt deine Startanimation, danach erscheinen wieder die Startbilder von Audi. Auf eine leere SD-Karte entpacken und wie beim Installieren vorgehen. Das klappt nur, wenn mit dem SD-Paket installiert wurde und das MMI noch startet. Im Auto noch nicht getestet.

## Unterstützen

StartRay ist kostenlos und ohne Werbung. Wenn es dir gefällt: **[Spendier mir einen Kaffee](https://buymeacoffee.com/macrayitsolutions)**. Damit kann ich weitere Autos testen und neue Animationen bauen.

## Rechte

© 2026 MacRayItSolutions. Du darfst StartRay kostenlos privat nutzen und deine fertigen Animationen und Videos zeigen. Kopien von StartRay weitergeben, verändert veröffentlichen oder verkaufen darfst du nur mit Erlaubnis. Für fremde Bestandteile gelten deren Lizenzen, siehe [THIRD_PARTY.md](THIRD_PARTY.md).

> **StartRay kopieren und damit Geld verdienen?** Nicht erlaubt, und ein guter Mensch bist du dann auch nicht. 😄

StartRay ist kein Produkt der AUDI AG und nicht mit ihr verbunden.
