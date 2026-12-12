---
title: "Förfrågningar"
description: "Hur ofta stationen, dess moduler och de offentliga väderområdena tillfrågas."
---

Stationen och dess moduler rapporterar inte på samma sätt, så de tillfrågas var för sig. **Konfigurera → Stationens förfrågningar och webhook** har två intervall:

| Inställning | Vad den läser | Standard | Intervall |
|---|---|---|---|
| **Station (livevärden)** | Det som stationen själv mäter just nu: temperatur, luftfuktighet, CO₂, ljudnivå och absolut lufttryck | 2 minuter | 0 till 60 minuter, 0 stänger av detta |
| **Moduler och alla andra värden** | Allt annat: modulerna, regnsummor, dagens lägsta och högsta värden, trender, batterier, lufttrycket vid havsnivå | 10 minuter | 10 till 60 minuter |

Modulerna lämnar sina mätningar till stationen var tionde minut, så det finns inget nyare att fråga efter däremellan. Stationen anger när den senast skickade dem till Netatmo, och integrationen frågar strax efter att nästa mätningar väntas i stället för med ett fast intervall. Om de inte finns där ännu frågar den igen efter en, två och fem minuter och sedan var tionde minut.

**Konfigurera → Områdenas uppdateringsintervall** ändrar hur ofta varje [offentligt väderområde](../public-weather/) tillfrågas, mellan 2 och 60 minuter.

Båda formulären visar hur många förfrågningar i timmen inställningarna leder till. Integrationen planerar för 100 förfrågningar i timmen: med standardvärdena behöver stationen 36 av dem, och områdenas kortaste intervall ökar med deras antal så att allt får plats. Den stannar inte av sig själv över det – se [När Netatmo inte svarar](../outages/). Diagnostiksensorn **API-förfrågningar senaste timmen** räknar det som verkligen skickades, även över en omstart.
