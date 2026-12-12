---
title: "Installasjon"
description: "Installere integrasjonen gjennom Marketplace (HACS) eller for hånd."
---

Krever Home Assistant **2026.9** eller nyere, og en [egen Netatmo-app](../netatmo-app/).

## Hva du får

To ting, i én nedlasting:

- Selve **integrasjonen**.
- **[Dashbordkortet](../card/)**. Integrasjonen leverer det selv og gir det til hvert dashbord, så det er ingen fil å kopiere til `www` og ingen ressurs å registrere.
  Last dashbordsiden én gang etter den første installasjonen – en side som allerede er åpen, har ingenting av kortet ennå. Fra da av når en oppdatering hver åpne side av seg selv: etter at Home Assistant har startet på nytt, sjekker kortet hvilken versjon som leveres, og tar i bruk den nye på stedet, uten ny innlasting og uten å tømme noen hurtigbuffer.

## Marketplace (HACS)

Den anbefalte måten. Inntil Netatmo Weather Station står i standardlisten til Marketplace, legger du det til som et egendefinert repo:

[![Åpne Marketplace-repoet i My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)

1. Klikk på knappen ovenfor – eller åpne Marketplace (HACS) i Home Assistant, velg **egendefinerte repoer (Custom repositories)** fra de tre prikkene, og legg til `https://github.com/somansch/netatmo_weather` som **Integration**
2. Søk etter «Netatmo Weather Station» og klikk på **Last ned (Download)**
3. Start Home Assistant på nytt

## Manuelt

Last ned `netatmo_weather.zip` fra [den nyeste utgivelsen](https://github.com/somansch/netatmo_weather/releases/latest) og pakk den ut til `config/custom_components/netatmo_weather`:

```bash
mkdir -p custom_components/netatmo_weather
cd custom_components/netatmo_weather
wget https://github.com/somansch/netatmo_weather/releases/latest/download/netatmo_weather.zip
unzip netatmo_weather.zip
rm netatmo_weather.zip
```
