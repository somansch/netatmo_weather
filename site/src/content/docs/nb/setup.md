---
title: "Oppsett"
description: "Legge til integrasjonen, gi enhetene navn og overta fra den innebygde integrasjonen."
---

1. **Innstillinger → Enheter og tjenester → Legg til integrasjon → Netatmo Weather Station.**
2. Skriv inn klient-ID-en og klienthemmeligheten til appen din, og logg deretter på hos Netatmo.
3. Oppsettet viser så hver stasjon og modul, én etter én. Hver av dem heter det samme som i Netatmo-appen; endre navnet der hvis du vil. Det blir navnet på enheten og starten på entitetsnavnene.
4. Det siste steget spør om [webhooken](../webhook/) skal brukes.

## Overta fra den innebygde integrasjonen

Hvis den innebygde Netatmo-integrasjonen er satt opp, spør oppsettet for hver enhet hva som skal skje med de eksisterende entitetene:

- **Overta:** entitetene beholder entitets-ID-ene, navnene, områdene, innstillingene og historikken. Enheten får navnet fra oppsettet.
- **Opprett nye:** enheten får nye entiteter, med entitets-ID-er laget av det nye navnet. De gamle blir hos den innebygde integrasjonen.

De offentlige værområdene i den innebygde integrasjonen kan overtas på samme måte.

Home Assistant gir bare fra seg entiteter som ikke kjører, så den innebygde integrasjonen blir **slått av** for dette – ikke slettet. Hvis den også betjener andre Netatmo-produkter, stopper de til du slår den på igjen. Når du slår den på igjen, kommer dens egne værentiteter tilbake under nye entitets-ID-er; deaktiver dem der.
