---
title: "Instalace"
description: "Instalace integrace přes Marketplace (HACS) nebo ručně."
---

Vyžaduje Home Assistant **2026.9** nebo novější a [vlastní aplikaci Netatmo](../netatmo-app/).

## Co získáte

Dvě věci v jednom stažení:

- Samotnou **integraci**.
- **[Kartu pro dashboard](../card/)**. Poskytuje ji integrace a předává ji každému dashboardu, takže není potřeba kopírovat žádný soubor do `www` ani registrovat žádný zdroj.
  Po první instalaci jednou načtěte stránku dashboardu - stránka, která je už otevřená, z karty zatím nic nemá. Od té chvíle se aktualizace dostane na každou otevřenou stránku sama: po restartu Home Assistant karta zjistí, která verze se poskytuje, a novou převezme na místě, bez opětovného načtení a bez mazání mezipaměti.

## Marketplace (HACS)

Doporučený způsob. Netatmo Weather Station je ve výchozím seznamu Marketplace – obchodu, který dodává Home Assistant 2026.11, ve starších verzích HACS – takže není třeba přidávat žádný repozitář:

[![Otevřít repozitář Marketplace v My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)

1. Klikněte na tlačítko výše, nebo v Home Assistantu otevřete Marketplace (HACS) a vyhledejte „Netatmo Weather Station“
2. Klikněte na **Stáhnout**

## Ručně

Stáhněte `netatmo_weather.zip` z [nejnovějšího vydání](https://github.com/somansch/netatmo_weather/releases/latest) a rozbalte ho do `config/custom_components/netatmo_weather`:

```bash
mkdir -p custom_components/netatmo_weather
cd custom_components/netatmo_weather
wget https://github.com/somansch/netatmo_weather/releases/latest/download/netatmo_weather.zip
unzip netatmo_weather.zip
rm netatmo_weather.zip
```
