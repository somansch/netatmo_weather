---
title: "Als Netatmo niet antwoordt"
description: "Korte storingen, te veel verzoeken en een verlopen aanmelding."
---

- **Korte storingen.** Netatmo wijst meerdere keren per dag losse verzoeken af. De laatste waarden blijven staan, het volgende verzoek komt na twee minuten, en entiteiten worden pas na 90 minuten zonder nieuwe gegevens niet beschikbaar.
- **Te veel verzoeken.** Als Netatmo een verzoek weigert omdat het er te veel zijn (HTTP 429, of zijn foutcode 26), melden een waarschuwing in het logboek en een **notificatie** dat, met het antwoord van Netatmo en het aantal verzoeken van de afgelopen 60 minuten. Het volgende verzoek komt dan na 30 minuten, of na de tijd die Netatmo noemt. Langere intervallen onder **Configureer** brengen het aantal omlaag.
- **Een aanmelding die Netatmo niet meer accepteert.** Home Assistant vraagt je om je opnieuw aan te melden.
