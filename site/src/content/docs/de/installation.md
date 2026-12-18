---
title: "Installation"
description: "Die Integration über den Marketplace (HACS) oder von Hand installieren."
---

Benötigt Home Assistant **2026.9** oder neuer und eine [eigene Netatmo-App](../netatmo-app/).

## Was du bekommst

Zwei Dinge in einem Download:

- Die **Integration** selbst.
- Die **[Dashboard-Karte](../card/)**. Die Integration liefert sie aus und gibt sie an jedes Dashboard, es gibt also keine Datei nach `www` zu kopieren und keine Ressource einzutragen.
  Lade die Dashboard-Seite nach der ersten Installation einmal neu – eine schon geöffnete Seite kennt die Karte noch nicht. Danach erreicht ein Update jede geöffnete Seite von selbst: Nach dem Neustart von Home Assistant prüft die Karte, welche Version ausgeliefert wird, und übernimmt die neue an Ort und Stelle, ohne Neuladen und ohne Cache-Leeren.

## Marketplace (HACS)

Der empfohlene Weg. Netatmo Weather Station steht in der Standardliste des Marketplace – des Stores, den Home Assistant 2026.11 mitbringt, HACS in früheren Versionen –, es ist also kein Repository hinzuzufügen:

[![Marketplace-Repository in My Home Assistant öffnen](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)

1. Klicke auf den Knopf oben, oder öffne den Marketplace (HACS) in Home Assistant und suche nach „Netatmo Weather Station“
2. Klicke auf **Herunterladen**

## Manuell

Lade `netatmo_weather.zip` aus dem [neuesten Release](https://github.com/somansch/netatmo_weather/releases/latest) und entpacke es nach `config/custom_components/netatmo_weather`:

```bash
mkdir -p custom_components/netatmo_weather
cd custom_components/netatmo_weather
wget https://github.com/somansch/netatmo_weather/releases/latest/download/netatmo_weather.zip
unzip netatmo_weather.zip
rm netatmo_weather.zip
```
