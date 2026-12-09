<!-- ha-marketplace:exclude-start -->
# <img src="https://raw.githubusercontent.com/somansch/netatmo_weather/main/custom_components/netatmo_weather/brand/icon.png" width="40" height="40" align="top"> Netatmo Weather Station Integration for Home Assistant - live values, your own Netatmo app, and the history Netatmo keeps

[![Marketplace (HACS)](https://img.shields.io/badge/Marketplace%20%28HACS%29-Custom-41BDF5?style=for-the-badge&logo=homeassistantcommunitystore&logoColor=white)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)
[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2026.9%2B-41BDF5?style=for-the-badge&logo=homeassistant&logoColor=white)](https://www.home-assistant.io/)
[![License](https://img.shields.io/github/license/somansch/netatmo_weather?style=for-the-badge)](https://github.com/somansch/netatmo_weather/blob/main/LICENSE)
[![Downloads](https://img.shields.io/github/downloads/somansch/netatmo_weather/total?style=for-the-badge&label=Downloads)](https://github.com/somansch/netatmo_weather/releases)
[![Downloads latest](https://img.shields.io/github/downloads/somansch/netatmo_weather/latest/total?style=for-the-badge&label=Downloads%20latest)](https://github.com/somansch/netatmo_weather/releases/latest)
[![Version](https://img.shields.io/github/v/release/somansch/netatmo_weather?style=for-the-badge&label=Version&color=e83ef7)](https://github.com/somansch/netatmo_weather/releases/latest) <!-- ha-marketplace:exclude-end -->
[![Buy me a coffee](https://img.shields.io/badge/-Buy%20me%20a%20%E2%98%95%2F%F0%9F%8D%BA-ff6b6b?style=for-the-badge&logo=buymeacoffee&logoColor=white)](https://buymeacoffee.com/ou4lgpvlju)

> **Unofficial.** Not affiliated with, endorsed by or supported by Netatmo. "Netatmo" is a trademark of Netatmo SAS.

**Available languages:** English, Deutsch, Français, Italiano, Español, Português, Nederlands, Svenska, Norsk bokmål, Polski, Čeština, Русский, 日本語, 简体中文, 繁體中文 - the languages of the Netatmo app.

<img src="https://raw.githubusercontent.com/somansch/netatmo_weather/main/docs/netatmo-weather-card-overview.jpg" alt="The Netatmo Weather Station card in its three formats: Minimal as one line of colored symbols with the battery levels, Device with the station and its four modules side by side, their measurements and a details block, and Route with the way from the internet over the station to each module, radio signals, batteries and status tiles" width="100%">

## Overview

A Home Assistant integration for the **Netatmo Weather Station** and nothing else: the indoor station, the outdoor module, the rain gauge, the wind gauge and additional indoor modules, plus public weather areas. It signs in with a Netatmo app of your own, asks the station itself for what it measures right now, and brings a dashboard card along.

Home Assistant already has a Netatmo integration, and for many it is all they need. This one is for you if one of these is true:

- **You want the indoor values sooner than every ten minutes.** The station itself is asked every 2 minutes for temperature, humidity, CO₂ and noise as it measures them at that moment. The built-in integration reads what the station last stored at Netatmo, which is up to ten minutes old.
- **Your weather entities turn unavailable now and then.** Netatmo's service has short outages several times a day. Here the last values stay, the next request comes sooner, and entities only turn unavailable after 90 minutes without new data.
- **You want requests that are counted for you alone.** The integration signs in with an app you create at dev.netatmo.com instead of one that many installations share. You set how often it asks, it shows how many requests an hour that makes, and it tells you when Netatmo refuses one as too many.
- **You want the years your station has already measured.** The integration loads the hours Home Assistant has no long-term statistics for from Netatmo: the time before Home Assistant, and gaps left by outages.
- **You want more than the built-in integration shows.** Absolute pressure, the day's lowest and highest temperature with their times, battery voltage, signal strengths in dBm, when each device last measured and was last seen, and all of it enabled from the start.
- **You use public weather areas and want to know what they rest on.** Only the stations inside the circle you draw count, single stations can be excluded, and sensors say how many stations a value rests on and how old the oldest measurement is.
- **You want to see at a glance whether everything works.** The [card](#dashboard-card) draws the way the data takes from the internet over the station to each module, with signal strengths and batteries.

Stay with the built-in integration if you use Netatmo's **thermostats, cameras, doorbells or other products** - this integration does not support them - or if its weather entities do all you need. Both can run side by side: the built-in one for the other products, this one for the weather station. You can [take the existing weather entities over](#taking-over-from-the-built-in-integration) with their entity IDs, names and history, device by device.

## Quick start

1. **Create a Netatmo app** at dev.netatmo.com - once, two minutes. See [Before you start](#before-you-start-create-a-netatmo-app).
2. **Install** via [Marketplace (HACS)](#marketplace-hacs) or [manually](#manual), then restart Home Assistant.
3. Go to **Settings → Devices & services → Add integration** and search for "Netatmo Weather Station". Enter the client ID and the client secret of your app, then sign in at Netatmo.
4. The setup shows every station and module, one after the other: give it a name, and choose whether it [takes over](#taking-over-from-the-built-in-integration) the entities the built-in integration already has for it.
5. Choose whether to use the [webhook](#webhook). Done - the history starts loading in the background.
6. Put it on a dashboard: **Add card → Netatmo Weather Station** gives you the [card that comes with the integration](#dashboard-card).

That is the whole setup. Everything below covers the individual parts in more depth.

## Quick links

**Setting up**

- [Before you start: create a Netatmo app](#before-you-start-create-a-netatmo-app)
- [Setup](#setup)
  - [Taking over from the built-in integration](#taking-over-from-the-built-in-integration) - entity IDs, names and history stay

**How the values arrive**

- [Requests](#requests) - live values of the station, the modules, and how many requests an hour that makes
- [Webhook](#webhook) - what it adds, what it needs, and when to switch it off
- [When Netatmo does not answer](#when-netatmo-does-not-answer) - outages and "too many requests"
- [History](#history) - the hours Netatmo has and Home Assistant has not

**Public weather**

- [Public weather areas](#public-weather-areas)
  - [Excluding stations](#excluding-stations)

**What it reads**

- [Created entities](#created-entities)
  - [Differences to the built-in integration](#differences-to-the-built-in-integration)

**Showing it on a dashboard**

- [Dashboard card](#dashboard-card) - the card that comes with the integration
  - [The visual editor](#the-visual-editor) - every color, font and symbol, no YAML and no card-mod

**Installing**

- [Installation](#installation)
- [Help and Contribution](#help-and-contribution)
- [Disclaimer](#disclaimer)

## Before you start: create a Netatmo app

The integration signs in with an app of your own, so its requests are counted for you alone.

1. Sign in at [dev.netatmo.com/apps](https://dev.netatmo.com/apps) and create an app.
2. Enter `https://my.home-assistant.io/redirect/oauth` as **redirect URI**.
3. Copy the **client ID** and the **client secret**. Home Assistant asks for both during setup.

The integration only asks Netatmo for the right to read your weather station.

## Setup

1. **Settings → Devices & services → Add integration → Netatmo Weather Station.**
2. Enter the client ID and client secret of your app, then sign in at Netatmo.
3. The setup then shows every station and module, one after the other. Each is named as in the Netatmo app; change the name there if you like. It becomes the device name and the start of the entity names.
4. The last step asks whether to use the [webhook](#webhook).

### Taking over from the built-in integration

If the built-in Netatmo integration is set up, the setup asks for every device what happens to its existing entities:

- **Take over:** the entities keep their entity IDs, names, areas, settings and history. The device gets the name from the setup.
- **Create new:** the device gets new entities, with entity IDs made from its new name. The old ones stay with the built-in integration.

The public weather areas of the built-in integration can be taken over the same way.

Home Assistant only hands over entities that are not running, so the built-in integration is **switched off** for this - not deleted. If it also serves other Netatmo products, they pause until you switch it on again. Switching it on again brings back its own weather entities under new entity IDs; disable those there.

## Requests

The station and its modules do not report the same way, so they are asked separately. **Configure → Requests and webhook of the station** has two intervals:

| Setting | What it reads | Default | Range |
|---|---|---|---|
| **Station (live values)** | What the station itself measures right now: temperature, humidity, CO₂, noise and absolute pressure | 2 minutes | 0 to 60 minutes, 0 switches it off |
| **Modules and all other values** | Everything else: the modules, rain sums, the day's lowest and highest values, trends, batteries, the pressure at sea level | 10 minutes | 10 to 60 minutes |

The modules hand their measurements to the station every ten minutes, so there is nothing newer to ask for in between. The station says when it last sent them to Netatmo, and the integration asks shortly after the next ones are due instead of at a fixed interval. When they are not there yet, it asks again after one, two, five and then every ten minutes.

**Configure → Update interval of the areas** changes how often every [public weather area](#public-weather-areas) is asked, between 2 and 60 minutes.

Both forms show how many requests an hour the settings lead to. The integration plans for 100 requests an hour: with the defaults the station needs 36 of them, and the shortest interval of the areas rises with their number so that everything fits. It does not stop by itself above that - see [When Netatmo does not answer](#when-netatmo-does-not-answer). The diagnostic sensor **API requests in the last hour** counts what was really sent, also over a restart.

## Webhook

With the webhook, Netatmo sends new values of the station to Home Assistant by itself, in addition to the requests above. An event that arrives late, with older values than those shown, is ignored.

Netatmo has to reach your Home Assistant from the internet over **https**. The integration uses, in this order:

1. the webhook address of Home Assistant Link (formerly Home Assistant Cloud), if you have a subscription,
2. the external URL from **Settings → System → Network**.

Only the path `/api/webhook/<random ID>` has to be reachable, on one of the ports Netatmo calls (80, 88, 443, 9443). Every event is signed with the client secret of your app, and events with a wrong signature are refused. Without a public https address the integration works by its requests alone.

**Switching it off.** A Netatmo app only has room for a few webhook addresses. If the built-in Netatmo integration serves other devices with the same Netatmo app and needs the webhook, switch it off here: in the last step of the setup, or later under **Configure → Requests and webhook of the station**. Switching it off takes back only the address of this integration at Netatmo; the others stay.

**A used-up place.** Netatmo keeps a webhook address until it is taken back. If the room is used up by an address of an earlier installation, the integration replaces it with its own and says so in the log. The diagnostics download lists the hosts Netatmo holds for your app.

Two diagnostic sensors on the weather station show what arrives: **Webhook events** counts the events and **Last webhook event** holds the time of the latest one. Both carry on after a restart. The diagnostics download adds the status, the rejected events and the last events received.

## When Netatmo does not answer

- **Short outages.** Netatmo turns down single requests several times a day. The last values stay, the next request comes after two minutes, and entities only turn unavailable after 90 minutes without new data.
- **Too many requests.** When Netatmo refuses a request as one too many (HTTP 429, or its error code 26), a warning in the log and a **notification** say so, with Netatmo's answer and the number of requests of the last 60 minutes. The next request then comes after 30 minutes, or after the time Netatmo names. Longer intervals under **Configure** bring the number down.
- **A sign-in Netatmo no longer accepts.** Home Assistant asks you to sign in again.

## History

Netatmo keeps every hour a station has measured. After setup the integration loads the hours Home Assistant has no long-term statistics for: the time before the integration, and gaps left by outages. After that, every start of Home Assistant fetches the hours that went missing since, for example while Home Assistant was off. Existing hours are never replaced.

This covers temperature, humidity, CO₂, pressure and noise, the rain gauge and the wind gauge; public weather areas are not loaded. For **precipitation today**, a running total, only the time before Home Assistant's first value is loaded, and the existing sums are raised by what fell before, so that the curve continues without a jump.

It runs in the background and only takes what the regular requests leave over: it pauses while 85 requests went to Netatmo in the last hour, and the public weather areas are asked less often until this first load is through. Several years take a few hours, and it continues after a restart.

## Public weather areas

**Configure** on the integration adds, changes or removes an area: a name, a circle on the map, and whether the stations' values are averaged or the highest or lowest one is used. Changing an area moves or resizes its circle or switches the calculation; the name stays, because the entities are tied to it.

Netatmo also answers with stations outside the area that was asked for, in a test by up to 2.5 km. The integration only uses the stations inside the circle you set; for an area taken over from the built-in integration, those inside its rectangle.

**Precipitation today** of an area is a value over stations that come and go, so it can fall. It is therefore a plain measurement, not a rising total as on your own rain gauge, and **Precipitation today trend** says whether it rose, fell or stayed since the last answer. If the built-in integration recorded it as a total, Home Assistant asks what to do with those statistics after a take-over.

### Excluding stations

**Configure → Exclude stations from an area** lists every public station of an area, the nearest to your home first, with its distance, place, temperature, whether it has a rain or wind gauge, and the age of its last measurement. The stations you tick no longer count. The diagnostic sensors of the area show how many stations its values rest on and how old the oldest measurement is.

## Created entities

| Device | Entities |
|---|---|
| Weather station | Temperature, lowest and highest temperature today with their times, humidity, carbon dioxide, noise, atmospheric pressure, absolute pressure, temperature trend, pressure trend, Wi-Fi strength, connectivity, CO₂ calibration, last measurement, last seen, set up, webhook events, last webhook event, API requests in the last hour |
| Outdoor module | Temperature, lowest and highest temperature today with their times, humidity, temperature trend, battery, battery voltage, RF strength, connectivity, last measurement, last seen, set up |
| Rain gauge | Current precipitation (what the last measurement counted), precipitation last hour (the last 60 minutes), precipitation today (since midnight), battery, battery voltage, RF strength, connectivity, last measurement, last seen, set up |
| Wind gauge | Wind direction, wind speed, gust direction, gust strength, strongest wind today with its angle and time, battery, battery voltage, RF strength, connectivity, last measurement, last seen, set up |
| Additional indoor module | Temperature, lowest and highest temperature today with their times, humidity, carbon dioxide, temperature trend, battery, battery voltage, RF strength, connectivity, last measurement, last seen, set up |
| Public weather area | Temperature, humidity, atmospheric pressure, current precipitation, precipitation last hour, precipitation today, precipitation today trend, wind direction, wind speed, gust direction, gust strength, stations, stations with rain gauge, stations with wind gauge, oldest measurement |

Every entity is enabled by default. Wi-Fi and RF strength are signal strengths in dBm, trends have translated states, the pressure is given in hPa, and the firmware version is shown on the device. Entities that the built-in integration had created disabled are enabled when they are taken over; those you disabled yourself stay disabled.

### Differences to the built-in integration

- **No reachability sensor:** the connectivity binary sensor says the same. The built-in integration's sensor is not taken over.
- **No wind and gust direction as text:** the direction sensors in degrees show the compass direction themselves.
- **No coordinates as attributes** on the entities.
- **Precipitation last hour** is a plain measurement in mm instead of a total, because it rises and falls. Statistics the built-in integration recorded for it stay; from the take-over on they hold a mean instead of a sum.
- **Wind and gust direction of a public weather area** are the mean direction of the stations, whatever calculation the area uses, and every station counts by the strength of its wind. Stations that report -1 or exactly 359° are left out of the direction: Netatmo sends these for a wind gauge without a direction. The built-in integration averages the degrees as plain numbers.
- **Pressure in hPa** instead of mbar; the values are the same and existing statistics continue.

## Dashboard card

The integration brings its own card, **Netatmo Weather Station**. It is registered by itself; pick it in the card picker or use `type: custom:netatmo-weather-card`, and Home Assistant suggests it when you add one of the integration's entities to a dashboard. Everything is set in [the visual editor](#the-visual-editor), no YAML and no card-mod required.

The card shows the way the data takes and what the devices measure:

- **Connection:** whether Netatmo delivers, the station's Wi-Fi signal and each module's radio signal, colored by state.
- **Dependencies:** the modules hang on the station. While the station is not reachable, its modules are drawn as unknown instead of as fine.
- **Batteries:** a battery symbol with the percentage for each module, and on request the battery's course from the long-term statistics.
- **Measurements:** one tile per device - temperature with its trend, humidity, CO₂, pressure and noise for the station, lowest and highest temperature for the outdoor module, rain today and in the last hour, wind with direction and gusts.
- **Status pill:** one line that says what is wrong, the most important problem first. Its texts can be changed.

There are three formats: **Route** (internet, Wi-Fi, station and one branch per module), **Device** (the devices side by side, drawn larger) and **Minimal** (one line of colored symbols). Status tiles, the battery graphs and a details block can be switched on below the drawings. Every device has its own switch and can be moved up or down in the order, every figure opens its entity, and colors, fonts and symbols can be changed under Layout.

The thresholds the card grades by are settings of the card (Settings → Content → Thresholds). The defaults: Wi-Fi weak below -71 dBm and critical below -86 dBm, radio signal weak below -80 dBm and critical below -90 dBm, battery low below 20 % and critical below 10 %.

The title bar shows the Netatmo logo; under Layout → Symbols it can be replaced by an MDI icon or a picture of your own. When the title and the subtitle are both hidden, the title bar is gone and the status sits at the top right of the drawing.

### The visual editor

<img src="https://raw.githubusercontent.com/somansch/netatmo_weather/main/docs/netatmo-weather-card-editor.jpg" alt="The card's visual editor: the Settings and Layout panels, Layout open on the Colors and fonts tab with one line per text of the card and the color and font fields of the measurement labels" width="45%">

The editor is the one the [Annuals](https://github.com/somansch/annuals), [TomTom](https://github.com/somansch/tomtom), [Market Ticker Ultra](https://github.com/somansch/market_ticker_ultra) and [Tibber Bridge](https://github.com/somansch/tibberbridge) cards have, with the same freedom: what the card shows and how every element of it is drawn - color, font, size, symbol, background - is set in the visual editor, no YAML and no card-mod required. Two panels, of two and three tabs. Every field carries an **i** describing it, and the editor writes only what differs from the default, so a card configured entirely in the interface stays short in YAML.

**Settings**

- **General** - the station, the format, the Netatmo symbol (and whether a tap on it opens Netatmo), the title, the subtitle and the status pill, each on its own switch, and the tap behavior.
- **Content** - only what the chosen format draws: the parts of the route, every device with its own switch and its place in the order, the blocks below the drawings (extra figures, names and states, measurements, status tiles, battery graphs with the length of their history, details), the thresholds, and the status texts.

**Layout**

- **General** - the card background as a color or an image of your own, and the colors for fine, warning, problem and unknown that every state is drawn in.
- **Colors and fonts** - one line per text of the card, from the title to the axes of the battery graph. A line opens to its color, font size, bold, italic, capitals, underline and letter spacing.
- **Symbols** - the Netatmo symbol, the symbols of the route (internet, Wi-Fi, radio link, battery) with a symbol, color and size per state, the connection line with its thickness and opacity, and the size of each device's drawing.

Four cards with nothing but Layout settings changed - a background color and image, status colors, a font look per text, other symbols and a thicker connection line:

<img src="https://raw.githubusercontent.com/somansch/netatmo_weather/main/docs/netatmo-weather-card-custom.jpg" alt="The card restyled in the visual editor: a dark blue background, on the Device card with an image behind it, the title in spaced capitals, yellow main measurements, underlined headings, other symbols for the devices and the signal, and a thick light-blue connection line" width="100%">

## Installation

Needs Home Assistant **2026.9** or newer, and a [Netatmo app of your own](#before-you-start-create-a-netatmo-app).

### What you get

Two things, in one download:

- The **integration** itself.
- The **[dashboard card](#dashboard-card)**. Served by the integration and handed to every dashboard, so there is no file to copy into `www` and no resource to register.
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
