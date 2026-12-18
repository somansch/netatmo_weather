---
title: "Installatie"
description: "De integratie installeren via de Marketplace (HACS) of met de hand."
---

Vereist Home Assistant **2026.9** of nieuwer, en een [eigen Netatmo-app](../netatmo-app/).

## Wat je krijgt

Twee dingen, in één download:

- De **integratie** zelf.
- De **[dashboardkaart](../card/)**. De integratie levert haar zelf en geeft haar aan elk dashboard door, dus je hoeft geen bestand naar `www` te kopiëren en geen bron te registreren.
  Laad de dashboardpagina na de eerste installatie één keer opnieuw - een pagina die al open staat, heeft nog niets van de kaart. Daarna bereikt een update elke geopende pagina vanzelf: nadat Home Assistant opnieuw is opgestart, controleert de kaart welke versie wordt geleverd en neemt ze de nieuwe ter plekke over, zonder opnieuw te laden en zonder een cache te legen.

## Marketplace (HACS)

De aanbevolen manier. Netatmo Weather Station staat in de standaardlijst van de Marketplace - de winkel die Home Assistant 2026.11 meelevert, HACS in eerdere versies - dus je hoeft geen repository toe te voegen:

[![Marketplace-repository openen in My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)

1. Klik op de knop hierboven, of open de Marketplace (HACS) in Home Assistant en zoek naar "Netatmo Weather Station"
2. Klik op **Download**

## Handmatig

Download `netatmo_weather.zip` van de [nieuwste release](https://github.com/somansch/netatmo_weather/releases/latest) en pak het uit in `config/custom_components/netatmo_weather`:

```bash
mkdir -p custom_components/netatmo_weather
cd custom_components/netatmo_weather
wget https://github.com/somansch/netatmo_weather/releases/latest/download/netatmo_weather.zip
unzip netatmo_weather.zip
rm netatmo_weather.zip
```
