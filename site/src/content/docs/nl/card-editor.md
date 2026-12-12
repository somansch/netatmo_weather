---
title: "De visuele editor"
description: "Elke instelling van de visuele editor van de kaart."
---

![De visuele editor van de kaart: de panelen Instellingen en Lay-out, Lay-out geopend op het tabblad Kleuren en lettertypen met één regel per tekst van de kaart en de kleur- en lettertypevelden van de meetwaardelabels](../../../assets/docs/netatmo-weather-card-editor.jpg)

De editor is dezelfde als die van de kaarten van [Annuals](https://github.com/somansch/annuals), [TomTom](https://github.com/somansch/tomtom), [Market Ticker Ultra](https://github.com/somansch/market_ticker_ultra) en [Tibber Bridge](https://github.com/somansch/tibberbridge), met dezelfde vrijheid: wat de kaart toont en hoe elk element ervan wordt getekend - kleur, lettertype, grootte, symbool, achtergrond - stel je in de visuele editor in, zonder YAML en zonder card-mod. Twee panelen, met twee en drie tabbladen. Elk veld heeft een **i** die het beschrijft, en de editor schrijft alleen wat van de standaard afwijkt, dus een kaart die helemaal in de interface is ingesteld, blijft kort in YAML.

**Instellingen**

- **Algemeen** - het station, de indeling, het Netatmo-symbool (en of een tik erop Netatmo opent), de titel, de ondertitel en het statuslabel, elk met een eigen schakelaar, en het gedrag bij tikken.
- **Inhoud** - alleen wat de gekozen indeling tekent: de onderdelen van de route, elk apparaat met zijn eigen schakelaar en zijn plaats in de volgorde, de blokken onder de tekeningen (extra info, namen en statussen, meetwaarden, statustegels, batterijgrafieken met de lengte van hun verloop, details), de drempelwaarden en de statusteksten.

**Lay-out**

- **Algemeen** - de kaartachtergrond als kleur of als eigen afbeelding, en de kleuren voor in orde, waarschuwing, probleem en onbekend waarin elke status wordt getekend.
- **Kleuren en lettertypen** - één regel per tekst van de kaart, van de titel tot de assen van de batterijgrafiek. Een regel klapt open naar kleur, lettergrootte, vet, cursief, hoofdletters, onderstreept en letterafstand.
- **Symbolen** - het Netatmo-symbool, de symbolen van de route (internet, wifi, radioverbinding, batterij) met een symbool, kleur en grootte per status, de verbindingslijn met haar dikte en dekking, en de grootte van de tekening van elk apparaat.

Vier kaarten waarbij alleen instellingen onder Lay-out zijn gewijzigd - een achtergrondkleur en -afbeelding, statuskleuren, een eigen letterbeeld per tekst, andere symbolen en een dikkere verbindingslijn:

![De kaart, in de visuele editor anders vormgegeven: een donkerblauwe achtergrond, bij de kaart Apparaat met een afbeelding erachter, de titel in gespatieerde hoofdletters, gele hoofdmeetwaarden, onderstreepte koppen, andere symbolen voor de apparaten en het signaal, en een dikke lichtblauwe verbindingslijn](../../../assets/docs/netatmo-weather-card-custom.jpg)
