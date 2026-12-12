---
title: "Den visuella redigeraren"
description: "Alla inställningar i kortets visuella redigerare."
---

![Kortets visuella redigerare: panelerna Inställningar och Layout, Layout öppen på fliken Färger och typsnitt med en rad per text på kortet och färg- och typsnittsfälten för mätvärdesetiketterna](../../../assets/docs/netatmo-weather-card-editor.jpg)

Redigeraren är densamma som korten [Annuals](https://github.com/somansch/annuals), [TomTom](https://github.com/somansch/tomtom), [Market Ticker Ultra](https://github.com/somansch/market_ticker_ultra) och [Tibber Bridge](https://github.com/somansch/tibberbridge) har, med samma frihet: vad kortet visar och hur varje del av det ritas – färg, typsnitt, storlek, symbol, bakgrund – ställs in i den visuella redigeraren, utan YAML och utan card-mod. Två paneler, med två respektive tre flikar. Varje fält har ett **i** som beskriver det, och redigeraren skriver bara det som avviker från standardvärdet, så ett kort som konfigureras helt i gränssnittet förblir kort i YAML.

**Inställningar**

- **Allmänt** – stationen, formatet, Netatmo-symbolen (och om ett tryck på den öppnar Netatmo), rubriken, underrubriken och statusbrickan, var och en med eget reglage, och beteendet vid tryck.
- **Innehåll** – bara det som det valda formatet ritar: ruttens delar, varje enhet med eget reglage och sin plats i ordningen, blocken under teckningarna (extrauppgifter, namn och tillstånd, mätvärden, statusrutor, batterigrafer med längden på deras historik, detaljer), tröskelvärdena och statustexterna.

**Layout**

- **Allmänt** – kortets bakgrund som en färg eller en egen bild, och färgerna för allt bra, varning, problem och okänt som varje tillstånd ritas i.
- **Färger och typsnitt** – en rad per text på kortet, från rubriken till batterigrafens axlar. En rad öppnas till sin färg, teckenstorlek, fet, kursiv, versaler, understruken och teckenavstånd.
- **Symboler** – Netatmo-symbolen, ruttens symboler (internet, Wi-Fi, radiolänk, batteri) med symbol, färg och storlek per tillstånd, förbindelselinjen med tjocklek och genomskinlighet, och storleken på varje enhets teckning.

Fyra kort där inget annat än inställningarna under Layout har ändrats – en bakgrundsfärg och en bakgrundsbild, statusfärger, ett eget utseende på typsnittet per text, andra symboler och en tjockare förbindelselinje:

![Kortet omstylat i den visuella redigeraren: en mörkblå bakgrund, på Enhet-kortet med en bild bakom, rubriken i spärrade versaler, gula huvudmätvärden, understrukna rubriker, andra symboler för enheterna och signalen, och en tjock ljusblå förbindelselinje](../../../assets/docs/netatmo-weather-card-custom.jpg)
