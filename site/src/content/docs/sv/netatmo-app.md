---
title: "Skapa en Netatmo-app"
description: "Innan du börjar: Netatmo-appen som integrationen loggar in med."
---

Integrationen loggar in med en egen app, så dess förfrågningar räknas för dig ensam.

1. Logga in på [dev.netatmo.com/apps](https://dev.netatmo.com/apps) och skapa en app.
2. Ange `https://my.home-assistant.io/redirect/oauth` som **omdirigerings-URI** (redirect URI).
3. Kopiera **klient-ID** (client ID) och **klienthemligheten** (client secret). Home Assistant frågar efter båda under konfigurationen.

Integrationen ber bara Netatmo om rätten att läsa din väderstation.
