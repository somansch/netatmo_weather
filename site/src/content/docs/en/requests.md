---
title: "Requests"
description: "How often the station, its modules and the public weather areas are asked."
---

The station and its modules do not report the same way, so they are asked separately. **Configure → Requests and webhook of the station** has two intervals:

| Setting | What it reads | Default | Range |
|---|---|---|---|
| **Station (live values)** | What the station itself measures right now: temperature, humidity, CO₂, noise and absolute pressure | 2 minutes | 0 to 60 minutes, 0 switches it off |
| **Modules and all other values** | Everything else: the modules, rain sums, the day's lowest and highest values, trends, batteries, the pressure at sea level | 10 minutes | 10 to 60 minutes |

The modules hand their measurements to the station every ten minutes, so there is nothing newer to ask for in between. The station says when it last sent them to Netatmo, and the integration asks shortly after the next ones are due instead of at a fixed interval. When they are not there yet, it asks again after one, two, five and then every ten minutes.

**Configure → Update interval of the areas** changes how often every [public weather area](../public-weather/) is asked, between 2 and 60 minutes.

Both forms show how many requests an hour the settings lead to. The integration plans for 100 requests an hour: with the defaults the station needs 36 of them, and the shortest interval of the areas rises with their number so that everything fits. It does not stop by itself above that - see [When Netatmo does not answer](../outages/). The diagnostic sensor **API requests in the last hour** counts what was really sent, also over a restart.
