---
title: "Creare un'app Netatmo"
description: "Prima di iniziare: l'app Netatmo con cui l'integrazione accede."
---

L'integrazione accede con un'app tua, così le sue richieste vengono contate solo per te.

1. Accedi a [dev.netatmo.com/apps](https://dev.netatmo.com/apps) e crea un'app.
2. Inserisci `https://my.home-assistant.io/redirect/oauth` come **URI di reindirizzamento** (redirect URI).
3. Copia l'**ID client** (client ID) e il **segreto client** (client secret). Home Assistant li chiede entrambi durante la configurazione.

L'integrazione chiede a Netatmo solo il permesso di leggere la tua stazione meteo.
