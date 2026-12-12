---
title: "Een Netatmo-app aanmaken"
description: "Voordat je begint: de Netatmo-app waarmee de integratie zich aanmeldt."
---

De integratie meldt zich aan met een eigen app, zodat haar verzoeken alleen voor jou worden geteld.

1. Meld je aan op [dev.netatmo.com/apps](https://dev.netatmo.com/apps) en maak een app aan.
2. Vul `https://my.home-assistant.io/redirect/oauth` in als **redirect-URI**.
3. Kopieer de **client-ID** en het **client-secret**. Home Assistant vraagt bij het instellen om beide.

De integratie vraagt Netatmo alleen om het recht om je weerstation uit te lezen.
