---
title: "Utwórz aplikację Netatmo"
description: "Zanim zaczniesz: aplikacja Netatmo, przez którą loguje się integracja."
---

Integracja loguje się przez twoją własną aplikację, więc jej żądania są liczone tylko dla ciebie.

1. Zaloguj się na [dev.netatmo.com/apps](https://dev.netatmo.com/apps) i utwórz aplikację.
2. Wpisz `https://my.home-assistant.io/redirect/oauth` jako **adres przekierowania (redirect URI)**.
3. Skopiuj **identyfikator klienta (client ID)** i **sekret klienta (client secret)**. Home Assistant pyta o oba podczas konfiguracji.

Integracja prosi Netatmo wyłącznie o prawo do odczytu twojej stacji pogodowej.
