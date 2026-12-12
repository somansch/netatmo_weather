---
title: "Når Netatmo ikke svarer"
description: "Korte utfall, for mange forespørsler og en pålogging som er utløpt."
---

- **Korte utfall.** Netatmo avviser enkeltforespørsler flere ganger om dagen. De siste verdiene blir stående, neste forespørsel kommer etter to minutter, og entitetene blir først utilgjengelige etter 90 minutter uten nye data.
- **For mange forespørsler.** Når Netatmo avviser en forespørsel fordi det er sendt for mange (HTTP 429, eller Netatmos feilkode 26), sier en advarsel i loggen og et **varsel** fra om det, med Netatmos svar og antallet forespørsler de siste 60 minuttene. Neste forespørsel kommer da etter 30 minutter, eller etter den tiden Netatmo oppgir. Lengre intervaller under **Konfigurer** får antallet ned.
- **En pålogging Netatmo ikke lenger godtar.** Home Assistant ber deg logge på igjen.
