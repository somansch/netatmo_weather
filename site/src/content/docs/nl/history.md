---
title: "Geschiedenis"
description: "De uren laden die Netatmo wel heeft en Home Assistant niet."
---

Netatmo bewaart elk uur dat een station heeft gemeten. Na het instellen laadt de integratie de uren waarvoor Home Assistant geen langetermijnstatistieken heeft: de tijd vóór de integratie en gaten door storingen. Daarna haalt elke start van Home Assistant de uren op die sindsdien zijn gaan ontbreken, bijvoorbeeld terwijl Home Assistant uit stond. Bestaande uren worden nooit vervangen.

Dit geldt voor temperatuur, luchtvochtigheid, CO₂, luchtdruk en geluid, de regenmeter en de windmeter; openbare weergebieden worden niet geladen. Voor **Neerslag vandaag**, een doorlopend totaal, wordt alleen de tijd vóór de eerste waarde van Home Assistant geladen, en de bestaande sommen worden verhoogd met wat er daarvoor is gevallen, zodat de curve zonder sprong doorloopt.

Het laden draait op de achtergrond en neemt alleen wat de gewone verzoeken overlaten: het pauzeert zolang er in het afgelopen uur 85 verzoeken naar Netatmo zijn gegaan, en de openbare weergebieden worden minder vaak bevraagd tot deze eerste keer laden klaar is. Meerdere jaren duren een paar uur, en na een herstart gaat het verder.
