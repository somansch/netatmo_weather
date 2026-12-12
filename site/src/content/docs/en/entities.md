---
title: "Created entities"
description: "The entities of every device, and the differences to the built-in integration."
---

| Device | Entities |
|---|---|
| Weather station | Temperature, lowest and highest temperature today with their times, humidity, carbon dioxide, noise, atmospheric pressure, absolute pressure, temperature trend, pressure trend, Wi-Fi strength, connectivity, CO₂ calibration, last measurement, last seen, set up, webhook events, last webhook event, API requests in the last hour |
| Outdoor module | Temperature, lowest and highest temperature today with their times, humidity, temperature trend, battery, battery voltage, RF strength, connectivity, last measurement, last seen, set up |
| Rain gauge | Current precipitation (what the last measurement counted), precipitation last hour (the last 60 minutes), precipitation today (since midnight), battery, battery voltage, RF strength, connectivity, last measurement, last seen, set up |
| Wind gauge | Wind direction, wind speed, gust direction, gust strength, strongest wind today with its angle and time, battery, battery voltage, RF strength, connectivity, last measurement, last seen, set up |
| Additional indoor module | Temperature, lowest and highest temperature today with their times, humidity, carbon dioxide, temperature trend, battery, battery voltage, RF strength, connectivity, last measurement, last seen, set up |
| Public weather area | Temperature, humidity, atmospheric pressure, current precipitation, precipitation last hour, precipitation today, precipitation today trend, wind direction, wind speed, gust direction, gust strength, stations, stations with rain gauge, stations with wind gauge, oldest measurement |

Every entity is enabled by default. Wi-Fi and RF strength are signal strengths in dBm, trends have translated states, the pressure is given in hPa, and the firmware version is shown on the device. Entities that the built-in integration had created disabled are enabled when they are taken over; those you disabled yourself stay disabled.

## Differences to the built-in integration

- **No reachability sensor:** the connectivity binary sensor says the same. The built-in integration's sensor is not taken over.
- **No wind and gust direction as text:** the direction sensors in degrees show the compass direction themselves.
- **No coordinates as attributes** on the entities.
- **Precipitation last hour** is a plain measurement in mm instead of a total, because it rises and falls. Statistics the built-in integration recorded for it stay; from the take-over on they hold a mean instead of a sum.
- **Wind and gust direction of a public weather area** are the mean direction of the stations, whatever calculation the area uses, and every station counts by the strength of its wind. Stations that report -1 or exactly 359° are left out of the direction: Netatmo sends these for a wind gauge without a direction. The built-in integration averages the degrees as plain numbers.
- **Pressure in hPa** instead of mbar; the values are the same and existing statistics continue.
