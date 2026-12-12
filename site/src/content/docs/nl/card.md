---
title: "Dashboardkaart"
description: "De kaart die bij de integratie hoort: wat ze toont, haar indelingen en drempelwaarden."
---

![De kaart Netatmo Weather Station in haar drie indelingen: Minimaal als één regel gekleurde symbolen met de batterijniveaus, Apparaat met het station en zijn vier modules naast elkaar, hun meetwaarden en een detailblok, en Route met de weg van internet via het station naar elke module, radiosignalen, batterijen en statustegels](../../../assets/docs/netatmo-weather-card-overview.jpg)

De integratie brengt haar eigen kaart mee, **Netatmo Weather Station**. Ze wordt vanzelf geregistreerd; kies haar in de kaartkiezer of gebruik `type: custom:netatmo-weather-card`, en Home Assistant stelt haar voor wanneer je een van de entiteiten van de integratie aan een dashboard toevoegt. Alles stel je in [de visuele editor](../card-editor/) in, zonder YAML en zonder card-mod.

De kaart toont de weg die de gegevens afleggen en wat de apparaten meten:

- **Verbinding:** of Netatmo levert, het wifi-signaal van het station en het radiosignaal van elke module, gekleurd naar status.
- **Afhankelijkheden:** de modules hangen aan het station. Zolang het station niet bereikbaar is, worden zijn modules als onbekend getekend in plaats van als in orde.
- **Batterijen:** een batterijsymbool met het percentage voor elke module, en desgewenst het verloop van de batterij uit de langetermijnstatistieken.
- **Meetwaarden:** één tegel per apparaat - temperatuur met haar trend, luchtvochtigheid, CO₂, luchtdruk en geluid voor het station, laagste en hoogste temperatuur voor de buitenmodule, regen vandaag en in het afgelopen uur, wind met richting en windstoten.
- **Statuslabel:** één regel die zegt wat er mis is, het belangrijkste probleem eerst. De teksten ervan kun je wijzigen.

Er zijn drie indelingen: **Route** (internet, wifi, station en één tak per module), **Apparaat** (de apparaten naast elkaar, groter getekend) en **Minimaal** (één regel gekleurde symbolen). Statustegels, de batterijgrafieken en een detailblok kun je onder de tekeningen inschakelen. Elk apparaat heeft zijn eigen schakelaar en kan in de volgorde omhoog of omlaag worden gezet, elke waarde opent haar entiteit, en kleuren, lettertypen en symbolen kun je onder Lay-out wijzigen.

De drempelwaarden waarmee de kaart beoordeelt, zijn instellingen van de kaart (Instellingen → Inhoud → Drempelwaarden). De standaardwaarden: wifi zwak onder -71 dBm en kritiek onder -86 dBm, radiosignaal zwak onder -80 dBm en kritiek onder -90 dBm, batterij laag onder 20% en kritiek onder 10%.

De titelbalk toont het Netatmo-logo; onder Lay-out → Symbolen kun je het vervangen door een MDI-symbool of een eigen afbeelding. Als de titel en de ondertitel allebei verborgen zijn, verdwijnt de titelbalk en staat de status rechtsboven in de tekening.
