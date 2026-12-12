---
title: "Openbare weergebieden"
description: "Gebieden met openbare stations, en losse stations uitsluiten."
---

Met **Configureer** bij de integratie voeg je een gebied toe, wijzig je het of verwijder je het: een naam, een cirkel op de kaart, en of de waarden van de stations worden gemiddeld of de hoogste of laagste wordt gebruikt. Bij het wijzigen van een gebied verplaats of vergroot of verklein je de cirkel of wissel je de berekening; de naam blijft, omdat de entiteiten eraan vastzitten.

Netatmo antwoordt ook met stations buiten het gevraagde gebied, in een test tot 2,5 km erbuiten. De integratie gebruikt alleen de stations binnen de cirkel die je hebt ingesteld; voor een gebied dat van de ingebouwde integratie is overgenomen, de stations binnen de rechthoek daarvan.

**Neerslag vandaag** van een gebied is een waarde over stations die komen en gaan, dus ze kan dalen. Het is daarom een gewone meting, geen oplopend totaal zoals bij je eigen regenmeter, en **Trend neerslag vandaag** zegt of ze sinds het laatste antwoord is gestegen, gedaald of gelijk gebleven. Als de ingebouwde integratie haar als totaal heeft vastgelegd, vraagt Home Assistant na een overname wat er met die statistieken moet gebeuren.

## Stations uitsluiten

**Configureer → Stations uitsluiten van een gebied** toont elk openbaar station van een gebied, het dichtstbijzijnde bij je huis bovenaan, met de afstand, de plaats, de temperatuur, of het een regen- of windmeter heeft, en hoe oud de laatste meting is. De stations die je aanvinkt, tellen niet meer mee. De diagnostische sensoren van het gebied laten zien op hoeveel stations de waarden berusten en hoe oud de oudste meting is.
