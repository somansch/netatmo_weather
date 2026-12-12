---
title: "Skapade entiteter"
description: "Entiteterna för varje enhet, och skillnaderna mot den inbyggda integrationen."
---

| Enhet | Entiteter |
|---|---|
| Väderstation | Temperatur, lägsta och högsta temperatur idag med tidpunkter, luftfuktighet, koldioxid, ljudnivå, lufttryck, absolut lufttryck, temperaturtrend, lufttryckstrend, Wi-Fi-signalstyrka, anslutning, CO₂-kalibrering, senaste mätning, senast sedd, konfigurerad, webhook-händelser, senaste webhook-händelse, API-förfrågningar senaste timmen |
| Utomhusmodul | Temperatur, lägsta och högsta temperatur idag med tidpunkter, luftfuktighet, temperaturtrend, batteri, batterispänning, radiosignalstyrka, anslutning, senaste mätning, senast sedd, konfigurerad |
| Regnmätare | Aktuell nederbörd (det som den senaste mätningen räknade), nederbörd senaste timmen (de senaste 60 minuterna), nederbörd idag (sedan midnatt), batteri, batterispänning, radiosignalstyrka, anslutning, senaste mätning, senast sedd, konfigurerad |
| Vindmätare | Vindriktning, vindhastighet, vindbyarnas riktning, vindbyarnas styrka, starkaste vind idag med vinkel och tidpunkt, batteri, batterispänning, radiosignalstyrka, anslutning, senaste mätning, senast sedd, konfigurerad |
| Extra inomhusmodul | Temperatur, lägsta och högsta temperatur idag med tidpunkter, luftfuktighet, koldioxid, temperaturtrend, batteri, batterispänning, radiosignalstyrka, anslutning, senaste mätning, senast sedd, konfigurerad |
| Offentligt väderområde | Temperatur, luftfuktighet, lufttryck, aktuell nederbörd, nederbörd senaste timmen, nederbörd idag, trend för nederbörd idag, vindriktning, vindhastighet, vindbyarnas riktning, vindbyarnas styrka, stationer, stationer med regnmätare, stationer med vindmätare, äldsta mätning |

Varje entitet är aktiverad som standard. Wi-Fi- och radiosignalstyrka är signalstyrkor i dBm, trender har översatta tillstånd, lufttrycket anges i hPa, och firmwareversionen visas på enheten. Entiteter som den inbyggda integrationen hade skapat inaktiverade aktiveras när de tas över; de som du själv har inaktiverat förblir inaktiverade.

## Skillnader mot den inbyggda integrationen

- **Ingen sensor för nåbarhet:** den binära sensorn för anslutning säger samma sak. Den inbyggda integrationens sensor tas inte över.
- **Ingen vind- och byriktning som text:** riktningssensorerna i grader visar själva väderstrecket.
- **Inga koordinater som attribut** på entiteterna.
- **Nederbörd senaste timmen** är ett vanligt mätvärde i mm i stället för en summa, eftersom det stiger och sjunker. Statistik som den inbyggda integrationen registrerade för det finns kvar; från övertagandet innehåller den ett medelvärde i stället för en summa.
- **Vind- och byriktning för ett offentligt väderområde** är stationernas medelriktning, oavsett vilken beräkning området använder, och varje station räknas efter styrkan på sin vind. Stationer som rapporterar -1 eller exakt 359° utelämnas ur riktningen: Netatmo skickar dessa för en vindmätare utan riktning. Den inbyggda integrationen räknar medelvärdet av graderna som vanliga tal.
- **Lufttryck i hPa** i stället för mbar; värdena är desamma och befintlig statistik fortsätter.
