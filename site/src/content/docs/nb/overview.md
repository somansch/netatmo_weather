---
title: "Oversikt"
description: "Hva integrasjonen Netatmo Weather Station for Home Assistant gjør, hvem den er for, og hurtigstarten."
---

En Home Assistant-integrasjon for **Netatmo Weather Station** og ingenting annet: innendørsstasjonen, utendørsmodulen, regnmåleren, vindmåleren og ekstra innendørsmoduler, pluss offentlige værområder. Den logger på med din egen Netatmo-app, spør stasjonen selv om det den måler akkurat nå, og har med seg et dashbordkort.

Home Assistant har allerede en Netatmo-integrasjon, og for mange er den alt de trenger. Denne er for deg hvis ett av disse punktene stemmer:

- **Du vil ha inneverdiene oftere enn hvert tiende minutt.** Stasjonen selv spørres hvert 2. minutt om temperatur, luftfuktighet, CO₂ og støy, slik den måler dem i det øyeblikket. Den innebygde integrasjonen leser det stasjonen sist lagret hos Netatmo, og det er opptil ti minutter gammelt.
- **Værentitetene dine blir utilgjengelige nå og da.** Netatmos tjeneste har korte utfall flere ganger om dagen. Her blir de siste verdiene stående, neste forespørsel kommer tidligere, og entitetene blir først utilgjengelige etter 90 minutter uten nye data.
- **Du vil ha forespørsler som telles for deg alene.** Integrasjonen logger på med en app du oppretter på dev.netatmo.com, i stedet for en som mange installasjoner deler. Du bestemmer hvor ofte den spør, den viser hvor mange forespørsler i timen det blir, og den sier fra når Netatmo avviser en fordi det er sendt for mange.
- **Du vil ha årene stasjonen din allerede har målt.** Integrasjonen laster timene Home Assistant ikke har langtidsstatistikk for, fra Netatmo: tiden før Home Assistant og hull etter utfall.
- **Du vil ha mer enn den innebygde integrasjonen viser.** Absolutt lufttrykk, dagens laveste og høyeste temperatur med tidspunktene, batterispenning, signalstyrker i dBm, når hver enhet sist målte og sist ble sett, og alt sammen aktivert fra starten.
- **Du bruker offentlige værområder og vil vite hva de bygger på.** Bare stasjonene innenfor sirkelen du tegner, teller, enkeltstasjoner kan utelates, og sensorer sier hvor mange stasjoner en verdi bygger på og hvor gammel den eldste målingen er.
- **Du vil se med ett blikk om alt virker.** [Kortet](card/) tegner veien dataene tar fra internett via stasjonen til hver modul, med signalstyrker og batterier.

Bli hos den innebygde integrasjonen hvis du bruker Netatmos **termostater, kameraer, ringeklokker eller andre produkter** – denne integrasjonen støtter dem ikke – eller hvis værentitetene der gjør alt du trenger. Begge kan kjøre side om side: den innebygde for de andre produktene, denne for værstasjonen. Du kan [overta de eksisterende værentitetene](setup/#overta-fra-den-innebygde-integrasjonen) med entitets-ID-er, navn og historikk, enhet for enhet.

## Hurtigstart

1. **Opprett en Netatmo-app** på dev.netatmo.com – én gang, to minutter. Se [Opprett en Netatmo-app](netatmo-app/).
2. **Installer** via [Marketplace (HACS)](installation/#marketplace-hacs) eller [manuelt](installation/#manuelt), og start deretter Home Assistant på nytt.
3. Gå til **Innstillinger → Enheter og tjenester → Legg til integrasjon** og søk etter «Netatmo Weather Station». Skriv inn klient-ID-en og klienthemmeligheten til appen din, og logg deretter på hos Netatmo.
4. Oppsettet viser hver stasjon og modul, én etter én: gi den et navn, og velg om den skal [overta](setup/#overta-fra-den-innebygde-integrasjonen) entitetene den innebygde integrasjonen allerede har for den.
5. Velg om du vil bruke [webhooken](webhook/). Ferdig – historikken begynner å laste i bakgrunnen.
6. Sett det på et dashbord: **Legg til kort → Netatmo Weather Station** gir deg [kortet som følger med integrasjonen](card/).

Det er hele oppsettet. De andre sidene går dypere inn i de enkelte delene.
