---
title: "Overzicht"
description: "Wat de integratie Netatmo Weather Station voor Home Assistant doet, voor wie ze bedoeld is, en de snelle start."
---

Een Home Assistant-integratie voor het **Netatmo-weerstation** en niets anders: het binnenstation, de buitenmodule, de regenmeter, de windmeter en extra binnenmodules, plus openbare weergebieden. Ze meldt zich aan met een eigen Netatmo-app, vraagt het station zelf wat het op dit moment meet, en brengt een dashboardkaart mee.

Home Assistant heeft al een Netatmo-integratie, en voor velen is die alles wat ze nodig hebben. Deze is voor jou als een van de volgende punten klopt:

- **Je wilt de binnenwaarden sneller dan elke tien minuten.** Het station zelf wordt elke 2 minuten gevraagd naar temperatuur, luchtvochtigheid, CO₂ en geluid, zoals het die op dat moment meet. De ingebouwde integratie leest wat het station voor het laatst bij Netatmo heeft opgeslagen, en dat is tot tien minuten oud.
- **Je weerentiteiten worden af en toe niet beschikbaar.** De dienst van Netatmo heeft meerdere keren per dag korte storingen. Hier blijven de laatste waarden staan, komt het volgende verzoek eerder, en worden entiteiten pas na 90 minuten zonder nieuwe gegevens niet beschikbaar.
- **Je wilt verzoeken die alleen voor jou tellen.** De integratie meldt zich aan met een app die je op dev.netatmo.com aanmaakt, in plaats van met een app die veel installaties delen. Jij bepaalt hoe vaak ze vraagt, ze laat zien hoeveel verzoeken per uur dat oplevert, en ze meldt het als Netatmo een verzoek weigert omdat het er te veel zijn.
- **Je wilt de jaren die je station al heeft gemeten.** De integratie laadt de uren waarvoor Home Assistant geen langetermijnstatistieken heeft uit Netatmo: de tijd vóór Home Assistant en gaten door storingen.
- **Je wilt meer dan de ingebouwde integratie laat zien.** Absolute luchtdruk, de laagste en hoogste temperatuur van de dag met hun tijdstippen, batterijspanning, signaalsterktes in dBm, wanneer elk apparaat voor het laatst heeft gemeten en is gezien, en dat alles vanaf het begin ingeschakeld.
- **Je gebruikt openbare weergebieden en wilt weten waarop ze berusten.** Alleen de stations binnen de cirkel die je tekent tellen mee, losse stations kun je uitsluiten, en sensoren zeggen op hoeveel stations een waarde berust en hoe oud de oudste meting is.
- **Je wilt in één oogopslag zien of alles werkt.** De [kaart](card/) tekent de weg die de gegevens afleggen, van internet via het station naar elke module, met signaalsterktes en batterijen.

Blijf bij de ingebouwde integratie als je **thermostaten, camera's, deurbellen of andere producten** van Netatmo gebruikt - deze integratie ondersteunt ze niet - of als de weerentiteiten ervan alles doen wat je nodig hebt. Beide kunnen naast elkaar draaien: de ingebouwde voor de andere producten, deze voor het weerstation. Je kunt de [bestaande weerentiteiten overnemen](setup/#overnemen-van-de-ingebouwde-integratie) met hun entiteits-ID's, namen en geschiedenis, apparaat voor apparaat.

## Snelle start

1. **Maak een Netatmo-app aan** op dev.netatmo.com - eenmalig, twee minuten. Zie [Een Netatmo-app aanmaken](netatmo-app/).
2. **Installeer** via de [Marketplace (HACS)](installation/#marketplace-hacs) of [handmatig](installation/#handmatig), en start daarna Home Assistant opnieuw op.
3. Ga naar **Instellingen → Apparaten en diensten → Integratie toevoegen** en zoek naar "Netatmo Weather Station". Vul de client-ID en het client-secret van je app in en meld je daarna aan bij Netatmo.
4. De installatie toont elk station en elke module, een voor een: geef het apparaat een naam en kies of het de entiteiten [overneemt](setup/#overnemen-van-de-ingebouwde-integratie) die de ingebouwde integratie er al voor heeft.
5. Kies of je de [webhook](webhook/) wilt gebruiken. Klaar - de geschiedenis wordt op de achtergrond geladen.
6. Zet het op een dashboard: **Kaart toevoegen → Netatmo Weather Station** geeft je de [kaart die bij de integratie hoort](card/).

Dat is de hele installatie. De andere pagina's gaan dieper in op de afzonderlijke onderdelen.
