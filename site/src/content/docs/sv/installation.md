---
title: "Installation"
description: "Installera integrationen via Marketplace (HACS) eller för hand."
---

Kräver Home Assistant **2026.9** eller senare, och en [egen Netatmo-app](../netatmo-app/).

## Vad du får

Två saker, i en enda nedladdning:

- Själva **integrationen**.
- **[Dashboardkortet](../card/)**. Det levereras av integrationen och lämnas till varje dashboard, så det finns ingen fil att kopiera till `www` och ingen resurs att registrera.
  Efter den första installationen laddar du dashboardsidan en gång – en sida som redan är öppen har ännu inget av kortet. Därefter når en uppdatering varje öppen sida av sig själv: när Home Assistant har startat om kontrollerar kortet vilken version som levereras och byter till den nya på plats, utan omladdning och utan att någon cache behöver tömmas.

## Marketplace (HACS)

Det rekommenderade sättet. Netatmo Weather Station finns i standardlistan i Marketplace - butiken som följer med Home Assistant 2026.11, HACS i tidigare versioner - så det finns inget arkiv att lägga till:

[![Öppna Marketplace-arkivet i My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)

1. Klicka på knappen ovan, eller öppna Marketplace (HACS) i Home Assistant och sök efter ”Netatmo Weather Station”
2. Klicka på **Ladda ner**

## Manuellt

Ladda ned `netatmo_weather.zip` från den [senaste versionen](https://github.com/somansch/netatmo_weather/releases/latest) och packa upp den i `config/custom_components/netatmo_weather`:

```bash
mkdir -p custom_components/netatmo_weather
cd custom_components/netatmo_weather
wget https://github.com/somansch/netatmo_weather/releases/latest/download/netatmo_weather.zip
unzip netatmo_weather.zip
rm netatmo_weather.zip
```
