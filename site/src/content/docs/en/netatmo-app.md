---
title: "Create a Netatmo app"
description: "Before you start: the Netatmo app the integration signs in with."
---

The integration signs in with an app of your own, so its requests are counted for you alone.

1. Sign in at [dev.netatmo.com/apps](https://dev.netatmo.com/apps) and create an app.
2. Enter `https://my.home-assistant.io/redirect/oauth` as **redirect URI**.
3. Copy the **client ID** and the **client secret**. Home Assistant asks for both during setup.

The integration only asks Netatmo for the right to read your weather station.
