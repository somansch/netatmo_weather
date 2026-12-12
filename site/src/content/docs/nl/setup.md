---
title: "Instellen"
description: "De integratie toevoegen, de apparaten een naam geven en overnemen van de ingebouwde integratie."
---

1. **Instellingen → Apparaten en diensten → Integratie toevoegen → Netatmo Weather Station.**
2. Vul de client-ID en het client-secret van je app in en meld je daarna aan bij Netatmo.
3. De installatie toont dan elk station en elke module, een voor een. Elk apparaat heet zoals in de Netatmo-app; wijzig de naam daar als je wilt. Het wordt de naam van het apparaat en het begin van de entiteitsnamen.
4. De laatste stap vraagt of je de [webhook](../webhook/) wilt gebruiken.

## Overnemen van de ingebouwde integratie

Als de ingebouwde Netatmo-integratie is ingesteld, vraagt de installatie voor elk apparaat wat er met de bestaande entiteiten gebeurt:

- **Overnemen:** de entiteiten behouden hun entiteits-ID's, namen, ruimtes, instellingen en geschiedenis. Het apparaat krijgt de naam uit de installatie.
- **Nieuw aanmaken:** het apparaat krijgt nieuwe entiteiten, met entiteits-ID's die uit de nieuwe naam worden gemaakt. De oude blijven bij de ingebouwde integratie.

De openbare weergebieden van de ingebouwde integratie kun je op dezelfde manier overnemen.

Home Assistant draagt alleen entiteiten over die niet actief zijn, dus de ingebouwde integratie wordt hiervoor **uitgeschakeld** - niet verwijderd. Als ze ook andere Netatmo-producten bedient, pauzeren die tot je haar weer inschakelt. Als je haar weer inschakelt, komen haar eigen weerentiteiten terug onder nieuwe entiteits-ID's; schakel die daar uit.
