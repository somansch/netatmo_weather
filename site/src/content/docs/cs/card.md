---
title: "Karta pro dashboard"
description: "Karta, která je součástí integrace: co zobrazuje, její formáty a prahy."
---

![Karta Netatmo Weather Station ve třech formátech: Minimální jako jeden řádek barevných symbolů se stavy baterií, Zařízení se stanicí a jejími čtyřmi moduly vedle sebe, s jejich měřeními a blokem podrobností, a Trasa s cestou z internetu přes stanici ke každému modulu, s rádiovými signály, bateriemi a stavovými dlaždicemi](../../../assets/docs/netatmo-weather-card-overview.jpg)

Integrace přináší vlastní kartu, **Netatmo Weather Station**. Registruje se sama; vyberte ji ve výběru karet nebo použijte `type: custom:netatmo-weather-card`. Home Assistant ji také navrhne, když na dashboard přidáváte některou z entit integrace. Vše se nastavuje ve [vizuálním editoru](../card-editor/), bez YAML a bez card-mod.

Karta ukazuje cestu, kterou data putují, a to, co zařízení měří:

- **Spojení:** zda Netatmo dodává data, signál Wi-Fi stanice a rádiový signál každého modulu, obarvené podle stavu.
- **Závislosti:** moduly visí na stanici. Dokud stanice není dosažitelná, kreslí se její moduly jako neznámé, ne jako v pořádku.
- **Baterie:** symbol baterie s procenty pro každý modul a na přání průběh baterie z dlouhodobých statistik.
- **Měření:** jedna dlaždice na zařízení - teplota s trendem, vlhkost, CO₂, tlak a hluk u stanice, nejnižší a nejvyšší teplota u venkovního modulu, srážky dnes a za poslední hodinu, vítr se směrem a nárazy.
- **Stavový štítek:** jeden řádek, který říká, co není v pořádku, nejdůležitější problém jako první. Jeho texty lze změnit.

Formáty jsou tři: **Trasa** (internet, Wi-Fi, stanice a jedna větev pro každý modul), **Zařízení** (zařízení vedle sebe, kreslená větší) a **Minimální** (jeden řádek barevných symbolů). Pod kresbami lze zapnout stavové dlaždice, grafy baterie a blok podrobností. Každé zařízení má vlastní přepínač a lze ho v pořadí posunout nahoru nebo dolů, každý údaj otevře svou entitu a barvy, písma a symboly lze změnit v panelu Rozvržení.

Prahy, podle kterých karta hodnotí, jsou nastavením karty (Nastavení → Obsah → Prahy). Výchozí hodnoty: Wi-Fi slabá pod -71 dBm a kritická pod -86 dBm, rádiový signál slabý pod -80 dBm a kritický pod -90 dBm, baterie slabá pod 20 % a kritická pod 10 %.

Řádek názvu zobrazuje logo Netatmo; v části Rozvržení → Symboly ho lze nahradit ikonou MDI nebo vlastním obrázkem. Když jsou název i podtitul skryté, řádek názvu zmizí a stav se přesune do pravého horního rohu kresby.
