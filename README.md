<!-- ha-marketplace:exclude-start -->
# <img src="https://raw.githubusercontent.com/somansch/netatmo_weather/main/custom_components/netatmo_weather/brand/icon.png" width="40" height="40" align="top"> Netatmo Weather Station Integration for Home Assistant - live values, your own Netatmo app, and the history Netatmo keeps

[![Marketplace (HACS)](https://img.shields.io/badge/Marketplace%20%28HACS%29-Custom-41BDF5?style=for-the-badge&logo=homeassistantcommunitystore&logoColor=white)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)
[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2026.9%2B-41BDF5?style=for-the-badge&logo=homeassistant&logoColor=white)](https://www.home-assistant.io/)
[![License](https://img.shields.io/github/license/somansch/netatmo_weather?style=for-the-badge)](https://github.com/somansch/netatmo_weather/blob/main/LICENSE)
[![Downloads](https://img.shields.io/github/downloads/somansch/netatmo_weather/total?style=for-the-badge&label=Downloads)](https://github.com/somansch/netatmo_weather/releases)
[![Downloads latest](https://img.shields.io/github/downloads/somansch/netatmo_weather/latest/total?style=for-the-badge&label=Downloads%20latest)](https://github.com/somansch/netatmo_weather/releases/latest)
[![Version](https://img.shields.io/github/v/release/somansch/netatmo_weather?style=for-the-badge&label=Version&color=e83ef7)](https://github.com/somansch/netatmo_weather/releases/latest) <!-- ha-marketplace:exclude-end -->
[![Website](https://img.shields.io/badge/Website-Docs%20%26%20Live%20Demo-E17000?style=for-the-badge&logo=githubpages&logoColor=white)](https://somansch.github.io/netatmo_weather/)
[![Buy me a coffee](https://img.shields.io/badge/-Buy%20me%20a%20%E2%98%95%2F%F0%9F%8D%BA-ff6b6b?style=for-the-badge&logo=buymeacoffee&logoColor=white)](https://buymeacoffee.com/ou4lgpvlju)

> **Unofficial.** Not affiliated with, endorsed by or supported by Netatmo. "Netatmo" is a trademark of Netatmo SAS.

**Available languages:** English, Deutsch, Français, Italiano, Español, Português, Nederlands, Svenska, Norsk bokmål, Polski, Čeština, Русский, 日本語, 简体中文, 繁體中文 - the languages of the Netatmo app.

<img src="https://raw.githubusercontent.com/somansch/netatmo_weather/main/docs/netatmo-weather-card-overview.jpg" alt="The Netatmo Weather Station card in its three formats: Minimal as one line of colored symbols with the battery levels, Device with the station and its four modules side by side, their measurements and a details block, and Route with the way from the internet over the station to each module, radio signals, batteries and status tiles" width="100%">

**[Website and documentation](https://somansch.github.io/netatmo_weather/)** - try the card live in your browser, and read how every part works, in 15 languages.

## Overview

A Home Assistant integration for the **Netatmo Weather Station** and nothing else: the indoor station, the outdoor module, the rain gauge, the wind gauge and additional indoor modules, plus public weather areas. It signs in with a Netatmo app of your own, asks the station itself for what it measures right now, and brings a dashboard card along.

Home Assistant already has a Netatmo integration, and for many it is all they need. This one is for you if one of these is true:

- **You want the indoor values sooner than every ten minutes.** The station itself is asked every 2 minutes for temperature, humidity, CO₂ and noise as it measures them at that moment. The built-in integration reads what the station last stored at Netatmo, which is up to ten minutes old.
- **Your weather entities turn unavailable now and then.** Netatmo's service has short outages several times a day. Here the last values stay, the next request comes sooner, and entities only turn unavailable after 90 minutes without new data.
- **You want requests that are counted for you alone.** The integration signs in with an app you create at dev.netatmo.com instead of one that many installations share. You set how often it asks, it shows how many requests an hour that makes, and it tells you when Netatmo refuses one as too many.
- **You want the years your station has already measured.** The integration loads the hours Home Assistant has no long-term statistics for from Netatmo: the time before Home Assistant, and gaps left by outages.
- **You want more than the built-in integration shows.** Absolute pressure, the day's lowest and highest temperature with their times, battery voltage, signal strengths in dBm, when each device last measured and was last seen, and all of it enabled from the start.
- **You use public weather areas and want to know what they rest on.** Only the stations inside the circle you draw count, single stations can be excluded, and sensors say how many stations a value rests on and how old the oldest measurement is.
- **You want to see at a glance whether everything works.** The [card](https://somansch.github.io/netatmo_weather/docs/card/) draws the way the data takes from the internet over the station to each module, with signal strengths and batteries.

Stay with the built-in integration if you use Netatmo's **thermostats, cameras, doorbells or other products** - this integration does not support them - or if its weather entities do all you need. Both can run side by side: the built-in one for the other products, this one for the weather station. You can [take the existing weather entities over](https://somansch.github.io/netatmo_weather/docs/setup/#taking-over-from-the-built-in-integration) with their entity IDs, names and history, device by device.

## Quick start

1. **Create a Netatmo app** at dev.netatmo.com - once, two minutes. See [Before you start](https://somansch.github.io/netatmo_weather/docs/netatmo-app/).
2. **Install** via [Marketplace (HACS)](#marketplace-hacs) or [manually](#manual), then restart Home Assistant.
3. Go to **Settings → Devices & services → Add integration** and search for "Netatmo Weather Station". Enter the client ID and the client secret of your app, then sign in at Netatmo.
4. The setup shows every station and module, one after the other: give it a name, and choose whether it [takes over](https://somansch.github.io/netatmo_weather/docs/setup/#taking-over-from-the-built-in-integration) the entities the built-in integration already has for it.
5. Choose whether to use the [webhook](https://somansch.github.io/netatmo_weather/docs/webhook/). Done - the history starts loading in the background.
6. Put it on a dashboard: **Add card → Netatmo Weather Station** gives you the [card that comes with the integration](https://somansch.github.io/netatmo_weather/docs/card/).

That is the whole setup. The [documentation](https://somansch.github.io/netatmo_weather/docs/) covers the individual parts in more depth.

## Documentation

The documentation lives on the [website](https://somansch.github.io/netatmo_weather/docs/):

- [Create a Netatmo app](https://somansch.github.io/netatmo_weather/docs/netatmo-app/) and [Setup](https://somansch.github.io/netatmo_weather/docs/setup/) - with taking over the entities of the built-in integration
- [Requests](https://somansch.github.io/netatmo_weather/docs/requests/), [Webhook](https://somansch.github.io/netatmo_weather/docs/webhook/), [When Netatmo does not answer](https://somansch.github.io/netatmo_weather/docs/outages/) and [History](https://somansch.github.io/netatmo_weather/docs/history/) - how the values arrive
- [Public weather areas](https://somansch.github.io/netatmo_weather/docs/public-weather/)
- [Created entities](https://somansch.github.io/netatmo_weather/docs/entities/) - and the differences to the built-in integration
- [Dashboard card](https://somansch.github.io/netatmo_weather/docs/card/) and its [visual editor](https://somansch.github.io/netatmo_weather/docs/card-editor/)

## Installation

Needs Home Assistant **2026.9** or newer, and a [Netatmo app of your own](https://somansch.github.io/netatmo_weather/docs/netatmo-app/).

### What you get

Two things, in one download:

- The **integration** itself.
- The **[dashboard card](https://somansch.github.io/netatmo_weather/docs/card/)**. Served by the integration and handed to every dashboard, so there is no file to copy into `www` and no resource to register.
  After the first installation, load the dashboard page once - a page that is already open holds nothing of the card yet. From then on an update reaches every open page by itself: after Home Assistant restarts, the card checks which version is served and takes the new one over in place, with no reload and no cache to clear.

### Marketplace (HACS)

The recommended way. Until Netatmo Weather Station is in the Marketplace's default list, add it as a custom repository:

[![Open Marketplace repository on My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)

1. Click the button above - or open Marketplace (HACS) in Home Assistant, choose **Custom repositories** from the three dots, and add `https://github.com/somansch/netatmo_weather` as an **Integration**
2. Search for "Netatmo Weather Station" and click **Download**
3. Restart Home Assistant

### Manual

Download `netatmo_weather.zip` from the [latest release](https://github.com/somansch/netatmo_weather/releases/latest) and extract it to `config/custom_components/netatmo_weather`:

```bash
mkdir -p custom_components/netatmo_weather
cd custom_components/netatmo_weather
wget https://github.com/somansch/netatmo_weather/releases/latest/download/netatmo_weather.zip
unzip netatmo_weather.zip
rm netatmo_weather.zip
```

## Help and Contribution

If you find a problem, feel free to open an issue and I will do my best to help. If you have something to contribute, your help is greatly appreciated! If you want to add a new feature, please open a pull request first so we can discuss the details.

## Disclaimer

This custom integration is not officially endorsed or supported by Netatmo. It uses Netatmo's public API with an app and an account of your own; Netatmo can change that API and its limits. Provided as is, without warranty - use it at your own risk.

---

[![Buy Me A Coffee](https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png)](https://buymeacoffee.com/ou4lgpvlju)
