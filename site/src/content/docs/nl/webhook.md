---
title: "Webhook"
description: "Wat de webhook toevoegt, wat hij nodig heeft en wanneer je hem uitschakelt."
---

Met de webhook stuurt Netatmo nieuwe waarden van het station uit zichzelf naar Home Assistant, naast de [verzoeken](../requests/). Een gebeurtenis die te laat aankomt, met oudere waarden dan de getoonde, wordt genegeerd.

Netatmo moet je Home Assistant vanaf internet via **https** kunnen bereiken. De integratie gebruikt, in deze volgorde:

1. het webhookadres van Home Assistant Link (voorheen Home Assistant Cloud), als je een abonnement hebt,
2. de externe URL uit de netwerkinstellingen van Home Assistant (**Settings → System → Network**).

Alleen het pad `/api/webhook/<willekeurige ID>` hoeft bereikbaar te zijn, op een van de poorten die Netatmo aanroept (80, 88, 443, 9443). Elke gebeurtenis is ondertekend met het client-secret van je app, en gebeurtenissen met een verkeerde handtekening worden geweigerd. Zonder openbaar https-adres werkt de integratie alleen met haar verzoeken.

**Uitschakelen.** Een Netatmo-app heeft maar ruimte voor een paar webhookadressen. Als de ingebouwde Netatmo-integratie met dezelfde Netatmo-app andere apparaten bedient en de webhook nodig heeft, schakel hem dan hier uit: in de laatste stap van de installatie, of later onder **Configureer → Verzoeken en webhook van het station**. Uitschakelen neemt bij Netatmo alleen het adres van deze integratie terug; de andere blijven.

**Een bezette plek.** Netatmo houdt een webhookadres vast tot het wordt teruggenomen. Als de ruimte is opgebruikt door een adres van een eerdere installatie, vervangt de integratie dat door haar eigen adres en meldt ze dat in het logboek. De download met diagnostische gegevens vermeldt de hosts die Netatmo voor je app bijhoudt.

Twee diagnostische sensoren bij het weerstation laten zien wat er binnenkomt: **Webhookgebeurtenissen** telt de gebeurtenissen en **Laatste webhookgebeurtenis** bevat het tijdstip van de laatste. Beide lopen door na een herstart. De download met diagnostische gegevens voegt daar de status, de geweigerde gebeurtenissen en de laatst ontvangen gebeurtenissen aan toe.
