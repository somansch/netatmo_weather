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

The recommended way. Netatmo Weather Station is in the default list of the Marketplace - the store Home Assistant 2026.11 ships, HACS on earlier versions - so there is no repository to add:

[![Open Marketplace repository on My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)

1. Click the button above, or open Marketplace (HACS) in Home Assistant and search for "Netatmo Weather Station"
2. Click **Download**

## Manual

Download `netatmo_weather.zip` from the [latest release](https://github.com/somansch/netatmo_weather/releases/latest) and extract it to `config/custom_components/netatmo_weather`:

```bash
mkdir -p custom_components/netatmo_weather
cd custom_components/netatmo_weather
wget https://github.com/somansch/netatmo_weather/releases/latest/download/netatmo_weather.zip
unzip netatmo_weather.zip
rm netatmo_weather.zip
```
