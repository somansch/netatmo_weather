---
title: "When Netatmo does not answer"
description: "Short outages, too many requests and an expired sign-in."
---

- **Short outages.** Netatmo turns down single requests several times a day. The last values stay, the next request comes after two minutes, and entities only turn unavailable after 90 minutes without new data.
- **Too many requests.** When Netatmo refuses a request as one too many (HTTP 429, or its error code 26), a warning in the log and a **notification** say so, with Netatmo's answer and the number of requests of the last 60 minutes. The next request then comes after 30 minutes, or after the time Netatmo names. Longer intervals under **Configure** bring the number down.
- **A sign-in Netatmo no longer accepts.** Home Assistant asks you to sign in again.
