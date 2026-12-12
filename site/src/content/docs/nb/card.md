---
title: "Dashbordkort"
description: "Kortet som følger med integrasjonen: hva det viser, formatene og tersklene."
---

![Netatmo Weather Station-kortet i de tre formatene: Minimal som én linje med fargede symboler og batterinivåene, Enhet med stasjonen og de fire modulene side om side, måleverdiene deres og en detaljblokk, og Rute med veien fra internett via stasjonen til hver modul, radiosignaler, batterier og statusfliser](../../../assets/docs/netatmo-weather-card-overview.jpg)

Integrasjonen har med seg sitt eget kort, **Netatmo Weather Station**. Det registreres av seg selv; velg det i kortvelgeren eller bruk `type: custom:netatmo-weather-card`, og Home Assistant foreslår det når du legger til en av integrasjonens entiteter på et dashbord. Alt stilles inn i [den visuelle editoren](../card-editor/), uten YAML og uten card-mod.

Kortet viser veien dataene tar, og hva enhetene måler:

- **Forbindelse:** om Netatmo leverer, stasjonens Wi-Fi-signal og radiosignalet til hver modul, farget etter tilstand.
- **Avhengigheter:** modulene henger på stasjonen. Så lenge stasjonen er utilgjengelig, tegnes modulene som ukjente i stedet for som i orden.
- **Batterier:** et batterisymbol med prosenten for hver modul, og om ønskelig batteriets forløp fra langtidsstatistikken.
- **Måleverdier:** én flis per enhet – temperatur med trend, luftfuktighet, CO₂, lufttrykk og støy for stasjonen, laveste og høyeste temperatur for utendørsmodulen, regn i dag og siste time, vind med retning og vindkast.
- **Statusbrikke:** én linje som sier hva som er galt, det viktigste problemet først. Tekstene kan endres.

Det finnes tre formater: **Rute** (internett, Wi-Fi, stasjon og én gren per modul), **Enhet** (enhetene side om side, tegnet større) og **Minimal** (én linje med fargede symboler). Statusfliser, batterigrafene og en detaljblokk kan slås på under tegningene. Hver enhet har sin egen bryter og kan flyttes opp eller ned i rekkefølgen, hvert tall åpner entiteten sin, og farger, skrifter og symboler kan endres under Layout.

Tersklene kortet vurderer etter, er innstillinger i kortet (Innstillinger → Innhold → Terskler). Standardverdiene: Wi-Fi svakt under -71 dBm og kritisk under -86 dBm, radiosignal svakt under -80 dBm og kritisk under -90 dBm, batteri lavt under 20 % og kritisk under 10 %.

Tittellinjen viser Netatmo-logoen; under Layout → Symboler kan den erstattes av et MDI-symbol eller et eget bilde. Når både tittelen og undertittelen er skjult, forsvinner tittellinjen, og statusen står øverst til høyre i tegningen.
