---
title: "Aangemaakte entiteiten"
description: "De entiteiten van elk apparaat, en de verschillen met de ingebouwde integratie."
---

| Apparaat | Entiteiten |
|---|---|
| Weerstation | Temperatuur, laagste en hoogste temperatuur vandaag met hun tijdstippen, luchtvochtigheid, kooldioxide, geluid, atmosferische druk, absolute luchtdruk, temperatuurtrend, luchtdruktrend, sterkte wifi-signaal, connectiviteit, CO₂-kalibratie, laatste meting, laatst gezien, ingesteld, webhookgebeurtenissen, laatste webhookgebeurtenis, API-verzoeken in het afgelopen uur |
| Buitenmodule | Temperatuur, laagste en hoogste temperatuur vandaag met hun tijdstippen, luchtvochtigheid, temperatuurtrend, batterij, batterijspanning, sterkte radiosignaal, connectiviteit, laatste meting, laatst gezien, ingesteld |
| Regenmeter | Huidige neerslag (wat de laatste meting heeft geteld), neerslag afgelopen uur (de laatste 60 minuten), neerslag vandaag (sinds middernacht), batterij, batterijspanning, sterkte radiosignaal, connectiviteit, laatste meting, laatst gezien, ingesteld |
| Windmeter | Windrichting, windsnelheid, richting van de windstoten, sterkte van de windstoten, sterkste wind vandaag met zijn hoek en tijdstip, batterij, batterijspanning, sterkte radiosignaal, connectiviteit, laatste meting, laatst gezien, ingesteld |
| Extra binnenmodule | Temperatuur, laagste en hoogste temperatuur vandaag met hun tijdstippen, luchtvochtigheid, kooldioxide, temperatuurtrend, batterij, batterijspanning, sterkte radiosignaal, connectiviteit, laatste meting, laatst gezien, ingesteld |
| Openbaar weergebied | Temperatuur, luchtvochtigheid, atmosferische druk, huidige neerslag, neerslag afgelopen uur, neerslag vandaag, trend neerslag vandaag, windrichting, windsnelheid, richting van de windstoten, sterkte van de windstoten, stations, stations met regenmeter, stations met windmeter, oudste meting |

Elke entiteit is standaard ingeschakeld. De sterkte van het wifi- en het radiosignaal zijn signaalsterktes in dBm, trends hebben vertaalde statussen, de luchtdruk wordt in hPa gegeven, en de firmwareversie staat bij het apparaat. Entiteiten die de ingebouwde integratie uitgeschakeld had aangemaakt, worden ingeschakeld wanneer ze worden overgenomen; entiteiten die je zelf hebt uitgeschakeld, blijven uitgeschakeld.

## Verschillen met de ingebouwde integratie

- **Geen bereikbaarheidssensor:** de binaire sensor voor connectiviteit zegt hetzelfde. De sensor van de ingebouwde integratie wordt niet overgenomen.
- **Geen wind- en windstootrichting als tekst:** de richtingssensoren in graden tonen de kompasrichting zelf.
- **Geen coördinaten als attributen** bij de entiteiten.
- **Neerslag afgelopen uur** is een gewone meting in mm in plaats van een totaal, omdat ze stijgt en daalt. Statistieken die de ingebouwde integratie ervoor heeft vastgelegd, blijven; vanaf de overname bevatten ze een gemiddelde in plaats van een som.
- **Wind- en windstootrichting van een openbaar weergebied** zijn de gemiddelde richting van de stations, welke berekening het gebied ook gebruikt, en elk station telt mee naar de sterkte van zijn wind. Stations die -1 of precies 359° melden, blijven buiten de richting: Netatmo stuurt die waarden voor een windmeter zonder richting. De ingebouwde integratie middelt de graden als gewone getallen.
- **Luchtdruk in hPa** in plaats van mbar; de waarden zijn dezelfde en bestaande statistieken lopen door.
