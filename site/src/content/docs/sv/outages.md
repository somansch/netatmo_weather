---
title: "När Netatmo inte svarar"
description: "Korta avbrott, för många förfrågningar och en inloggning som har gått ut."
---

- **Korta avbrott.** Netatmo avvisar enstaka förfrågningar flera gånger om dagen. De senaste värdena står kvar, nästa förfrågan kommer efter två minuter, och entiteter blir otillgängliga först efter 90 minuter utan nya data.
- **För många förfrågningar.** När Netatmo avvisar en förfrågan som en för mycket (HTTP 429, eller dess felkod 26) meddelar en varning i loggen och en **avisering** det, med Netatmos svar och antalet förfrågningar de senaste 60 minuterna. Nästa förfrågan kommer då efter 30 minuter, eller efter den tid som Netatmo anger. Längre intervall under **Konfigurera** får ned antalet.
- **En inloggning som Netatmo inte längre godtar.** Home Assistant ber dig logga in igen.
