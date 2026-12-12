---
title: "Overview"
description: "What the Netatmo Weather Station integration for Home Assistant does, who it is for, and the quick start."
---

A Home Assistant integration for the **Netatmo Weather Station** and nothing else: the indoor station, the outdoor module, the rain gauge, the wind gauge and additional indoor modules, plus public weather areas. It signs in with a Netatmo app of your own, asks the station itself for what it measures right now, and brings a dashboard card along.

Home Assistant already has a Netatmo integration, and for many it is all they need. This one is for you if one of these is true:

- **You want the indoor values sooner than every ten minutes.** The station itself is asked every 2 minutes for temperature, humidity, CO₂ and noise as it measures them at that moment. The built-in integration reads what the station last stored at Netatmo, which is up to ten minutes old.
- **Your weather entities turn unavailable now and then.** Netatmo's service has short outages several times a day. Here the last values stay, the next request comes sooner, and entities only turn unavailable after 90 minutes without new data.
- **You want requests that are counted for you alone.** The integration signs in with an app you create at dev.netatmo.com instead of one that many installations share. You set how often it asks, it shows how many requests an hour that makes, and it tells you when Netatmo refuses one as too many.
- **You want the years your station has already measured.** The integration loads the hours Home Assistant has no long-term statistics for from Netatmo: the time before Home Assistant, and gaps left by outages.
- **You want more than the built-in integration shows.** Absolute pressure, the day's lowest and highest temperature with their times, battery voltage, signal strengths in dBm, when each device last measured and was last seen, and all of it enabled from the start.
- **You use public weather areas and want to know what they rest on.** Only the stations inside the circle you draw count, single stations can be excluded, and sensors say how many stations a value rests on and how old the oldest measurement is.
- **You want to see at a glance whether everything works.** The [card](card/) draws the way the data takes from the internet over the station to each module, with signal strengths and batteries.

Stay with the built-in integration if you use Netatmo's **thermostats, cameras, doorbells or other products** - this integration does not support them - or if its weather entities do all you need. Both can run side by side: the built-in one for the other products, this one for the weather station. You can [take the existing weather entities over](setup/#taking-over-from-the-built-in-integration) with their entity IDs, names and history, device by device.

## Quick start

1. **Create a Netatmo app** at dev.netatmo.com - once, two minutes. See [Create a Netatmo app](netatmo-app/).
2. **Install** via [Marketplace (HACS)](installation/#marketplace-hacs) or [manually](installation/#manual), then restart Home Assistant.
3. Go to **Settings → Devices & services → Add integration** and search for "Netatmo Weather Station". Enter the client ID and the client secret of your app, then sign in at Netatmo.
4. The setup shows every station and module, one after the other: give it a name, and choose whether it [takes over](setup/#taking-over-from-the-built-in-integration) the entities the built-in integration already has for it.
5. Choose whether to use the [webhook](webhook/). Done - the history starts loading in the background.
6. Put it on a dashboard: **Add card → Netatmo Weather Station** gives you the [card that comes with the integration](card/).

That is the whole setup. The other pages cover the individual parts in more depth.
