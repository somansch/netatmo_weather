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

Det rekommenderade sättet. Tills Netatmo Weather Station finns i Marketplace standardlista lägger du till det som ett anpassat arkiv:

[![Öppna Marketplace-arkivet i My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)

1. Klicka på knappen ovan – eller öppna Marketplace (HACS) i Home Assistant, välj de anpassade arkiven (**Custom repositories**) under de tre punkterna och lägg till `https://github.com/somansch/netatmo_weather` som **Integration**
2. Sök efter ”Netatmo Weather Station” och klicka på knappen för att ladda ned (**Download**)
3. Starta om Home Assistant

## Manuellt

Ladda ned `netatmo_weather.zip` från den [senaste versionen](https://github.com/somansch/netatmo_weather/releases/latest) och packa upp den i `config/custom_components/netatmo_weather`:

```bash
mkdir -p custom_components/netatmo_weather
cd custom_components/netatmo_weather
wget https://github.com/somansch/netatmo_weather/releases/latest/download/netatmo_weather.zip
unzip netatmo_weather.zip
rm netatmo_weather.zip
```
