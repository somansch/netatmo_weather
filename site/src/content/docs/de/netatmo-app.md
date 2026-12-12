---
title: "Netatmo-App anlegen"
description: "Bevor du anfängst: die Netatmo-App, mit der sich die Integration anmeldet."
---

Die Integration meldet sich mit einer eigenen App an, damit ihre Abfragen nur für dich zählen.

1. Melde dich bei [dev.netatmo.com/apps](https://dev.netatmo.com/apps) an und lege eine App an.
2. Trage `https://my.home-assistant.io/redirect/oauth` als **Redirect URI** ein.
3. Kopiere die **Client-ID** und das **Client-Secret**. Home Assistant fragt bei der Einrichtung nach beiden.

Die Integration bittet Netatmo nur um das Recht, deine Wetterstation zu lesen.
