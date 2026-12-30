# StartRay

**Build your own startup animation for your car, right in the browser.** Pick paint, flag, plate and sequence, watch it, download it. By MacRayItSolutions.

> **Only fits Audi cars with MIB2 High.** Other brands, MIB1, MIB2 Standard and MIB3 are not supported.

🇩🇪 [Diese Seite auf Deutsch](../source/docs/README.de.md)

![StartRay](../source/docs/screenshot.jpg)

## New in version 1.1

- Four radiator grilles: chrome bars, S-style aluminium, honeycomb or black bars
- Audi rings in black
- ACC sensors
- Bucket seats with diamond stitching

The new parts have not been tested on a real MMI yet. Already using StartRay? Download it again to get them. [All changes](../source/docs/CHANGELOG.md)

## Get started

1. **[Download StartRay](https://github.com/MacRayItSolutions/startray/archive/refs/heads/main.zip)** (ZIP, about 8 MB)
2. Unpack the ZIP on your PC or Mac.
3. Double-click `StartRay.html` in the folder. Done.

It runs in your browser, with no installation and no internet connection. Your images and entries stay on your device. The page is available in English and German.

## What it can do

- Audi A6 C7 facelift and A7 Sportback, each with LED, Matrix LED or xenon headlights, plus the pre-2014 LED for the A6
- 13 paint colours and a custom colour
- 74 flags, on the whole car or just the bonnet, plus your own images
- 10 animations and 6 light effects
- Badge on the left of the grille: quattro or your own image
- Four radiator grilles: chrome bars, S-style aluminium, honeycomb or black bars
- Audi rings in chrome or black, ACC sensors, bucket seats with diamond stitching
- Your own plate and welcome text
- Export as an animation file, as an SD package or as a portrait video for TikTok, Reels and Shorts

## Cars and versions

| Car | Version | Status |
| --- | --- | --- |
| Audi A6 C7 facelift, MIB2 High (800 × 480) | `MHI2_ER_AU57x_K3663` | Tested: "Classic", "Out of the dark", "Rings show", "Neon outlines" |
| Audi A7 Sportback facelift, MIB2 High (800 × 480) | `MHI2_ER_AU57x_K3663` | Same MMI software as the A6, **not tested in an A7 yet** |
| Audi A6 and A7 with MIB2 High | all 30 known versions, see below | **Not tested** |
| Other Audi cars with MIB2 High | enter it yourself, starts with `MHI2_`, then `_AU…` | **Not tested** |

Choose "Other, untested" when downloading and the SD package runs on all known versions for A6 and A7. If it does not know the version in the car, it stops without changing the startup animation. The images are made for 800 × 480 screens. MIB2 Standard and MHI2Q are different systems and do not work.

The A7 images have already run on the real screen, in an A6. **A7 drivers wanted:** [tell me here](https://github.com/MacRayItSolutions/startray/issues/new) if it works in yours.

**Installing this modifies the software of your infotainment system.** The MMI may show errors or no longer start afterwards. Back up your original data first. Use at your own risk.

<details><summary>Known versions for A6 and A7</summary>

- **Europe** `MHI2_ER_AU57x_`: K3663, P3663, P3634, P3236, K2589, S2589, K2570, K2519, S2519, R5011
- **USA** `MHI2_US_AU57x_`: K3341, P3327, K3324, P3237, K0539, K0538, S0536, R6522
- **China** `MHI2_CN_AU57x_`: K1006, P1006, K0612, P0632, P0623, S0037
- **Japan** `MHI2_JP_AU57x_`: P0615, K0038
- **Korea** `MHI2_KR_AU57x_`: P0901, S0035
- **Taiwan** `MHI2_TW_AUG11_`: P0011, S0011

Each one also with the suffix `_1`, `_2` or `_3`.

</details>

Did it work for you or not? [Tell me here](https://github.com/MacRayItSolutions/startray/issues/new) and your car goes on the list.

## Install it in the car

1. Format an empty SD card of up to 32 GB as FAT32.
2. Unpack the SD package and copy everything inside straight onto the card.
3. Park outside and keep the engine running, or connect a charger. Insert the card into SD1. Leave SD2 empty.
4. Wait two minutes. If the update does not start by itself, hold BACK and the top left button until the red menu appears. There: Software update, SD1, Standard, set "macrayitsolutions" to Y, Start.
5. The MMI restarts a few times. Leave the card in and the power on. If you see "Version back documentation", choose "Cancel".
6. Done.

## Back to the original

In StartRay, under "How to get it into the car", there is a **reset package**. It removes your startup animation, and Audi's own startup screens appear again. Unpack it onto an empty SD card and proceed as for installing. This only works if you installed with the SD package and the MMI still starts. Not tested in a car yet.

## Support

StartRay is free and has no ads. If you like it, **[buy me a coffee](https://buymeacoffee.com/macrayitsolutions)**. It helps me test more cars and build new animations.

## Rights

© 2026 MacRayItSolutions. You may use StartRay privately for free and show your finished animations and videos. Passing on copies of StartRay, publishing modified versions or selling it is only allowed with permission. Third-party parts are covered by their own licences, see [THIRD_PARTY.md](../source/docs/THIRD_PARTY.md).

> **Copying StartRay to make money with it?** Not allowed, and you're not a good person if you do. 😄

StartRay is not a product of AUDI AG and is not affiliated with it.
