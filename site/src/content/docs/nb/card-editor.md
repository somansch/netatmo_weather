---
title: "Den visuelle editoren"
description: "Alle innstillingene i kortets visuelle editor."
---

![Kortets visuelle editor: panelene Innstillinger og Layout, Layout åpnet på fanen Farger og skrift med én linje per tekst på kortet og farge- og skriftfeltene til måleverdietikettene](../../../assets/docs/netatmo-weather-card-editor.jpg)

Editoren er den samme som kortene [Annuals](https://github.com/somansch/annuals), [TomTom](https://github.com/somansch/tomtom), [Market Ticker Ultra](https://github.com/somansch/market_ticker_ultra) og [Tibber Bridge](https://github.com/somansch/tibberbridge) har, med samme frihet: hva kortet viser, og hvordan hvert element i det tegnes – farge, skrift, størrelse, symbol, bakgrunn – stilles inn i den visuelle editoren, uten YAML og uten card-mod. To paneler, med to og tre faner. Hvert felt har en **i** som beskriver det, og editoren skriver bare det som avviker fra standarden, så et kort som er satt opp helt i grensesnittet, forblir kort i YAML.

**Innstillinger**

- **Generelt** – stasjonen, formatet, Netatmo-symbolet (og om et trykk på det åpner Netatmo), tittelen, undertittelen og statusbrikken, hver med sin egen bryter, og atferden ved trykk.
- **Innhold** – bare det det valgte formatet tegner: delene av ruten, hver enhet med sin egen bryter og sin plass i rekkefølgen, blokkene under tegningene (tilleggsinfo, navn og tilstander, måleverdier, statusfliser, batterigrafer med lengden på forløpet, detaljer), tersklene og statustekstene.

**Layout**

- **Generelt** – kortbakgrunnen som en farge eller et eget bilde, og fargene for alt i orden, advarsel, problem og ukjent som hver tilstand tegnes i.
- **Farger og skrift** – én linje per tekst på kortet, fra tittelen til aksene i batterigrafen. En linje åpner seg til farge, skriftstørrelse, fet, kursiv, store bokstaver, understreket og bokstavavstand.
- **Symboler** – Netatmo-symbolet, symbolene i ruten (internett, Wi-Fi, radioforbindelse, batteri) med symbol, farge og størrelse per tilstand, forbindelseslinjen med tykkelse og opasitet, og størrelsen på tegningen av hver enhet.

Fire kort der ikke noe annet enn Layout-innstillinger er endret – en bakgrunnsfarge og et bakgrunnsbilde, statusfarger, et skriftutseende per tekst, andre symboler og en tykkere forbindelseslinje:

![Kortet med nytt utseende fra den visuelle editoren: en mørkeblå bakgrunn, på Enhet-kortet med et bilde bak, tittelen i sperrede store bokstaver, gule hovedmåleverdier, understrekede overskrifter, andre symboler for enhetene og signalet, og en tykk lyseblå forbindelseslinje](../../../assets/docs/netatmo-weather-card-custom.jpg)
