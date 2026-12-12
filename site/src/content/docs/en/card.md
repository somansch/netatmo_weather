---
title: "Dashboard card"
description: "The card that comes with the integration: what it shows, its formats and thresholds."
---

![The Netatmo Weather Station card in its three formats: Minimal as one line of colored symbols with the battery levels, Device with the station and its four modules side by side, their measurements and a details block, and Route with the way from the internet over the station to each module, radio signals, batteries and status tiles](../../../assets/docs/netatmo-weather-card-overview.jpg)

The integration brings its own card, **Netatmo Weather Station**. It is registered by itself; pick it in the card picker or use `type: custom:netatmo-weather-card`, and Home Assistant suggests it when you add one of the integration's entities to a dashboard. Everything is set in [the visual editor](../card-editor/), no YAML and no card-mod required.

The card shows the way the data takes and what the devices measure:

- **Connection:** whether Netatmo delivers, the station's Wi-Fi signal and each module's radio signal, colored by state.
- **Dependencies:** the modules hang on the station. While the station is not reachable, its modules are drawn as unknown instead of as fine.
- **Batteries:** a battery symbol with the percentage for each module, and on request the battery's course from the long-term statistics.
- **Measurements:** one tile per device - temperature with its trend, humidity, CO₂, pressure and noise for the station, lowest and highest temperature for the outdoor module, rain today and in the last hour, wind with direction and gusts.
- **Status pill:** one line that says what is wrong, the most important problem first. Its texts can be changed.

There are three formats: **Route** (internet, Wi-Fi, station and one branch per module), **Device** (the devices side by side, drawn larger) and **Minimal** (one line of colored symbols). Status tiles, the battery graphs and a details block can be switched on below the drawings. Every device has its own switch and can be moved up or down in the order, every figure opens its entity, and colors, fonts and symbols can be changed under Layout.

The thresholds the card grades by are settings of the card (Settings → Content → Thresholds). The defaults: Wi-Fi weak below -71 dBm and critical below -86 dBm, radio signal weak below -80 dBm and critical below -90 dBm, battery low below 20 % and critical below 10 %.

The title bar shows the Netatmo logo; under Layout → Symbols it can be replaced by an MDI icon or a picture of your own. When the title and the subtitle are both hidden, the title bar is gone and the status sits at the top right of the drawing.
