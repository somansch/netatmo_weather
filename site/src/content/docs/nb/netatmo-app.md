---
title: "Opprett en Netatmo-app"
description: "Før du starter: Netatmo-appen integrasjonen logger på med."
---

Integrasjonen logger på med din egen app, slik at forespørslene telles for deg alene.

1. Logg på [dev.netatmo.com/apps](https://dev.netatmo.com/apps) og opprett en app.
2. Oppgi `https://my.home-assistant.io/redirect/oauth` som **omdirigerings-URI** (redirect URI).
3. Kopier **klient-ID-en** (client ID) og **klienthemmeligheten** (client secret). Home Assistant spør etter begge under oppsettet.

Integrasjonen ber bare Netatmo om retten til å lese værstasjonen din.
