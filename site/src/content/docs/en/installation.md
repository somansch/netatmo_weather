---
title: "Installation"
description: "Installing the integration through the Marketplace (HACS) or by hand."
---

Needs Home Assistant **2026.9** or newer, and a [Netatmo app of your own](../netatmo-app/).

## What you get

Two things, in one download:

- The **integration** itself.
- The **[dashboard card](../card/)**. Served by the integration and handed to every dashboard, so there is no file to copy into `www` and no resource to register.
  After the first installation, load the dashboard page once - a page that is already open holds nothing of the card yet. From then on an update reaches every open page by itself: after Home Assistant restarts, the card checks which version is served and takes the new one over in place, with no reload and no cache to clear.

## Marketplace (HACS)

The recommended way. Until Netatmo Weather Station is in the Marketplace's default list, add it as a custom repository:

[![Open Marketplace repository on My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)

1. Click the button above - or open Marketplace (HACS) in Home Assistant, choose **Custom repositories** from the three dots, and add `https://github.com/somansch/netatmo_weather` as an **Integration**
2. Search for "Netatmo Weather Station" and click **Download**
3. Restart Home Assistant

## Manual

Download `netatmo_weather.zip` from the [latest release](https://github.com/somansch/netatmo_weather/releases/latest) and extract it to `config/custom_components/netatmo_weather`:

```bash
mkdir -p custom_components/netatmo_weather
cd custom_components/netatmo_weather
wget https://github.com/somansch/netatmo_weather/releases/latest/download/netatmo_weather.zip
unzip netatmo_weather.zip
rm netatmo_weather.zip
```
