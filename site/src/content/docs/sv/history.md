---
title: "Historik"
description: "Hämta timmarna som Netatmo har och Home Assistant saknar."
---

Netatmo sparar varje timme som en station har mätt. Efter konfigurationen hämtar integrationen timmarna som Home Assistant saknar långtidsstatistik för: tiden före integrationen och luckor efter avbrott. Därefter hämtar varje start av Home Assistant de timmar som har fallit bort sedan dess, till exempel medan Home Assistant var avstängt. Befintliga timmar ersätts aldrig.

Detta omfattar temperatur, luftfuktighet, CO₂, lufttryck och ljudnivå, regnmätaren och vindmätaren; offentliga väderområden hämtas inte. För **Nederbörd idag**, en löpande summa, hämtas bara tiden före Home Assistants första värde, och de befintliga summorna höjs med det som föll dessförinnan, så att kurvan fortsätter utan hopp.

Det körs i bakgrunden och tar bara det som de vanliga förfrågningarna lämnar över: det pausar så länge 85 förfrågningar har gått till Netatmo den senaste timmen, och de offentliga väderområdena tillfrågas mer sällan tills den här första hämtningen är klar. Flera år tar några timmar, och det fortsätter efter en omstart.
