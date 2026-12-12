---
title: "Dashboardkort"
description: "Kortet som följer med integrationen: vad det visar, dess format och tröskelvärden."
---

![Kortet Netatmo Weather Station i sina tre format: Minimal som en rad färgade symboler med batterinivåerna, Enhet med stationen och dess fyra moduler sida vid sida, deras mätvärden och ett detaljblock, och Rutt med vägen från internet via stationen till varje modul, radiosignaler, batterier och statusrutor](../../../assets/docs/netatmo-weather-card-overview.jpg)

Integrationen har med sig ett eget kort, **Netatmo Weather Station**. Det registreras av sig självt; välj det i kortväljaren eller använd `type: custom:netatmo-weather-card`, och Home Assistant föreslår det när du lägger till en av integrationens entiteter på en dashboard. Allt ställs in i [den visuella redigeraren](../card-editor/), utan YAML och utan card-mod.

Kortet visar vägen som datan tar och vad enheterna mäter:

- **Anslutning:** om Netatmo levererar, stationens Wi-Fi-signal och varje moduls radiosignal, färgade efter tillstånd.
- **Beroenden:** modulerna hänger på stationen. Så länge stationen inte är nåbar ritas dess moduler som okända i stället för som i ordning.
- **Batterier:** en batterisymbol med procenttalet för varje modul, och på begäran batteriets förlopp från långtidsstatistiken.
- **Mätvärden:** en ruta per enhet – temperatur med trend, luftfuktighet, CO₂, lufttryck och ljudnivå för stationen, lägsta och högsta temperatur för utomhusmodulen, regn idag och den senaste timmen, vind med riktning och vindbyar.
- **Statusbricka:** en rad som säger vad som är fel, det viktigaste problemet först. Dess texter kan ändras.

Det finns tre format: **Rutt** (internet, Wi-Fi, station och en gren per modul), **Enhet** (enheterna sida vid sida, ritade större) och **Minimal** (en rad färgade symboler). Statusrutor, batterigraferna och ett detaljblock kan slås på under teckningarna. Varje enhet har sitt eget reglage och kan flyttas upp eller ned i ordningen, varje värde öppnar sin entitet, och färger, typsnitt och symboler kan ändras under Layout.

Tröskelvärdena som kortet bedömer efter är inställningar i kortet (Inställningar → Innehåll → Tröskelvärden). Standardvärdena: Wi-Fi svagt under -71 dBm och kritiskt under -86 dBm, radiosignal svag under -80 dBm och kritisk under -90 dBm, batteri lågt under 20 % och kritiskt under 10 %.

Rubrikraden visar Netatmos logotyp; under Layout → Symboler kan den ersättas med en MDI-symbol eller en egen bild. När både rubriken och underrubriken är dolda försvinner rubrikraden och statusen sitter uppe till höger i teckningen.
