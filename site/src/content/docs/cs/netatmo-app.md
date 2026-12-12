---
title: "Vytvoření aplikace Netatmo"
description: "Než začnete: aplikace Netatmo, kterou se integrace přihlašuje."
---

Integrace se přihlašuje vaší vlastní aplikací, takže se její požadavky počítají jen pro vás.

1. Přihlaste se na [dev.netatmo.com/apps](https://dev.netatmo.com/apps) a vytvořte aplikaci.
2. Jako adresu přesměrování (**redirect URI**) zadejte `https://my.home-assistant.io/redirect/oauth`.
3. Zkopírujte ID klienta (**client ID**) a tajný klíč klienta (**client secret**). Home Assistant se na obojí zeptá při nastavení.

Integrace žádá Netatmo jen o právo číst vaši meteostanici.
