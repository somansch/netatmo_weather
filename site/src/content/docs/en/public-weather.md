---
title: "Public weather areas"
description: "Areas of public stations, and excluding single stations."
---

**Configure** on the integration adds, changes or removes an area: a name, a circle on the map, and whether the stations' values are averaged or the highest or lowest one is used. Changing an area moves or resizes its circle or switches the calculation; the name stays, because the entities are tied to it.

Netatmo also answers with stations outside the area that was asked for, in a test by up to 2.5 km. The integration only uses the stations inside the circle you set; for an area taken over from the built-in integration, those inside its rectangle.

**Precipitation today** of an area is a value over stations that come and go, so it can fall. It is therefore a plain measurement, not a rising total as on your own rain gauge, and **Precipitation today trend** says whether it rose, fell or stayed since the last answer. If the built-in integration recorded it as a total, Home Assistant asks what to do with those statistics after a take-over.

## Excluding stations

**Configure → Exclude stations from an area** lists every public station of an area, the nearest to your home first, with its distance, place, temperature, whether it has a rain or wind gauge, and the age of its last measurement. The stations you tick no longer count. The diagnostic sensors of the area show how many stations its values rest on and how old the oldest measurement is.
