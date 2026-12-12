---
title: "Verzoeken"
description: "Hoe vaak het station, zijn modules en de openbare weergebieden worden bevraagd."
---

Het station en zijn modules melden zich niet op dezelfde manier, dus ze worden apart bevraagd. **Configureer → Verzoeken en webhook van het station** heeft twee intervallen:

| Instelling | Wat ze leest | Standaard | Bereik |
|---|---|---|---|
| **Station (live-waarden)** | Wat het station zelf op dit moment meet: temperatuur, luchtvochtigheid, CO₂, geluid en absolute luchtdruk | 2 minuten | 0 tot 60 minuten, 0 schakelt het uit |
| **Modules en alle andere waarden** | Al het andere: de modules, regensommen, de laagste en hoogste waarden van de dag, trends, batterijen, de luchtdruk op zeeniveau | 10 minuten | 10 tot 60 minuten |

De modules geven hun metingen elke tien minuten door aan het station, dus tussendoor valt er niets nieuwers op te vragen. Het station zegt wanneer het ze voor het laatst naar Netatmo heeft gestuurd, en de integratie vraagt kort nadat de volgende worden verwacht, in plaats van met een vast interval. Als ze er nog niet zijn, vraagt ze opnieuw na één, twee en vijf minuten en daarna elke tien minuten.

**Configureer → Update-interval van de gebieden** wijzigt hoe vaak elk [openbaar weergebied](../public-weather/) wordt bevraagd, tussen 2 en 60 minuten.

Beide formulieren laten zien tot hoeveel verzoeken per uur de instellingen leiden. De integratie gaat uit van 100 verzoeken per uur: met de standaardwaarden heeft het station er daarvan 36 nodig, en het kortste interval van de gebieden loopt op met hun aantal, zodat alles past. Daarboven stopt ze niet vanzelf - zie [Als Netatmo niet antwoordt](../outages/). De diagnostische sensor **API-verzoeken in het afgelopen uur** telt wat er echt is verstuurd, ook over een herstart heen.
