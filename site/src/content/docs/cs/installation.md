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

Doporučený způsob. Dokud Netatmo Weather Station není ve výchozím seznamu Marketplace, přidejte ji jako vlastní repozitář:

[![Otevřít repozitář Marketplace v My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)

1. Klikněte na tlačítko výše - nebo v Home Assistant otevřete Marketplace (HACS), v nabídce pod třemi tečkami zvolte vlastní repozitáře (**Custom repositories**) a přidejte `https://github.com/somansch/netatmo_weather` jako integraci (**Integration**)
2. Vyhledejte „Netatmo Weather Station“ a klikněte na stažení (**Download**)
3. Restartujte Home Assistant

## Ručně

Stáhněte `netatmo_weather.zip` z [nejnovějšího vydání](https://github.com/somansch/netatmo_weather/releases/latest) a rozbalte ho do `config/custom_components/netatmo_weather`:

```bash
mkdir -p custom_components/netatmo_weather
cd custom_components/netatmo_weather
wget https://github.com/somansch/netatmo_weather/releases/latest/download/netatmo_weather.zip
unzip netatmo_weather.zip
rm netatmo_weather.zip
```
