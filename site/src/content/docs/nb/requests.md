---
title: "Forespørsler"
description: "Hvor ofte stasjonen, modulene og de offentlige værområdene spørres."
---

Stasjonen og modulene rapporterer ikke på samme måte, så de spørres hver for seg. **Konfigurer → Stasjonens forespørsler og webhook** har to intervaller:

| Innstilling | Hva den leser | Standard | Område |
|---|---|---|---|
| **Stasjon (sanntidsverdier)** | Det stasjonen selv måler akkurat nå: temperatur, luftfuktighet, CO₂, støy og absolutt lufttrykk | 2 minutter | 0 til 60 minutter, 0 slår den av |
| **Moduler og alle andre verdier** | Alt annet: modulene, regnsummer, dagens laveste og høyeste verdier, trender, batterier, lufttrykket ved havnivå | 10 minutter | 10 til 60 minutter |

Modulene sender målingene sine videre til stasjonen hvert tiende minutt, så det finnes ikke noe nyere å spørre etter imellom. Stasjonen sier når den sist sendte dem til Netatmo, og integrasjonen spør kort tid etter at de neste skal være klare, i stedet for med et fast intervall. Når de ikke er der ennå, spør den igjen etter ett, to og fem minutter og deretter hvert tiende minutt.

**Konfigurer → Områdenes oppdateringsintervall** endrer hvor ofte hvert [offentlige værområde](../public-weather/) spørres, mellom 2 og 60 minutter.

Begge skjemaene viser hvor mange forespørsler i timen innstillingene fører til. Integrasjonen planlegger for 100 forespørsler i timen: med standardverdiene trenger stasjonen 36 av dem, og det korteste intervallet for områdene øker med antallet, slik at alt får plass. Den stopper ikke av seg selv over det – se [Når Netatmo ikke svarer](../outages/). Diagnosesensoren **API-forespørsler siste time** teller det som virkelig ble sendt, også over en omstart.
