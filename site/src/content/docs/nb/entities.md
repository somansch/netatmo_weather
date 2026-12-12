---
title: "Opprettede entiteter"
description: "Entitetene til hver enhet, og forskjellene fra den innebygde integrasjonen."
---

| Enhet | Entiteter |
|---|---|
| Værstasjon | Temperatur, laveste og høyeste temperatur i dag med tidspunktene, luftfuktighet, karbondioksid, støy, atmosfærisk trykk, absolutt lufttrykk, temperaturtrend, lufttrykktrend, Wi-Fi-signalstyrke, tilkobling, CO₂-kalibrering, siste måling, sist sett, satt opp, webhook-hendelser, siste webhook-hendelse, API-forespørsler siste time |
| Utendørsmodul | Temperatur, laveste og høyeste temperatur i dag med tidspunktene, luftfuktighet, temperaturtrend, batteri, batterispenning, radiosignalstyrke, tilkobling, siste måling, sist sett, satt opp |
| Regnmåler | Nedbør nå (det den siste målingen talte), nedbør siste time (de siste 60 minuttene), nedbør i dag (siden midnatt), batteri, batterispenning, radiosignalstyrke, tilkobling, siste måling, sist sett, satt opp |
| Vindmåler | Vindretning, vindstyrke, vindkastretning, vindkaststyrke, sterkeste vind i dag med vinkel og tidspunkt, batteri, batterispenning, radiosignalstyrke, tilkobling, siste måling, sist sett, satt opp |
| Ekstra innendørsmodul | Temperatur, laveste og høyeste temperatur i dag med tidspunktene, luftfuktighet, karbondioksid, temperaturtrend, batteri, batterispenning, radiosignalstyrke, tilkobling, siste måling, sist sett, satt opp |
| Offentlig værområde | Temperatur, luftfuktighet, atmosfærisk trykk, nedbør nå, nedbør siste time, nedbør i dag, trend for nedbør i dag, vindretning, vindstyrke, vindkastretning, vindkaststyrke, stasjoner, stasjoner med regnmåler, stasjoner med vindmåler, eldste måling |

Hver entitet er aktivert som standard. Wi-Fi- og radiosignalstyrke er signalstyrker i dBm, trender har oversatte tilstander, lufttrykket oppgis i hPa, og fastvareversjonen vises på enheten. Entiteter som den innebygde integrasjonen hadde opprettet deaktivert, blir aktivert når de overtas; de du selv har deaktivert, forblir deaktivert.

## Forskjeller fra den innebygde integrasjonen

- **Ingen sensor for tilgjengelighet:** binærsensoren for tilkobling sier det samme. Sensoren til den innebygde integrasjonen overtas ikke.
- **Ingen vind- og vindkastretning som tekst:** retningssensorene i grader viser kompassretningen selv.
- **Ingen koordinater som attributter** på entitetene.
- **Nedbør siste time** er en vanlig måleverdi i mm i stedet for en sum, fordi den stiger og faller. Statistikk som den innebygde integrasjonen har registrert for den, blir stående; fra overtakelsen av inneholder den et gjennomsnitt i stedet for en sum.
- **Vind- og vindkastretning for et offentlig værområde** er stasjonenes gjennomsnittsretning, uansett hvilken beregning området bruker, og hver stasjon teller etter styrken på vinden sin. Stasjoner som rapporterer -1 eller nøyaktig 359°, holdes utenfor retningen: Netatmo sender disse for en vindmåler uten retning. Den innebygde integrasjonen regner gjennomsnittet av gradene som vanlige tall.
- **Lufttrykk i hPa** i stedet for mbar; verdiene er de samme, og eksisterende statistikk fortsetter.
