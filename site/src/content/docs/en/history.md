---
title: "History"
description: "Loading the hours Netatmo has and Home Assistant has not."
---

Netatmo keeps every hour a station has measured. After setup the integration loads the hours Home Assistant has no long-term statistics for: the time before the integration, and gaps left by outages. After that, every start of Home Assistant fetches the hours that went missing since, for example while Home Assistant was off. Existing hours are never replaced.

This covers temperature, humidity, CO₂, pressure and noise, the rain gauge and the wind gauge; public weather areas are not loaded. For **precipitation today**, a running total, only the time before Home Assistant's first value is loaded, and the existing sums are raised by what fell before, so that the curve continues without a jump.

It runs in the background and only takes what the regular requests leave over: it pauses while 85 requests went to Netatmo in the last hour, and the public weather areas are asked less often until this first load is through. Several years take a few hours, and it continues after a restart.
