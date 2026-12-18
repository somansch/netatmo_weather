---
title: "Installazione"
description: "Installare l'integrazione tramite il Marketplace (HACS) o a mano."
---

Richiede Home Assistant **2026.9** o più recente e una [tua app Netatmo](../netatmo-app/).

## Cosa ottieni

Due cose, in un solo download:

- L'**integrazione** vera e propria.
- La **[scheda per dashboard](../card/)**. Viene servita dall'integrazione e consegnata a ogni dashboard, quindi non c'è nessun file da copiare in `www` e nessuna risorsa da registrare.
  Dopo la prima installazione, carica una volta la pagina della dashboard - una pagina già aperta non ha ancora nulla della scheda. Da quel momento un aggiornamento raggiunge da solo ogni pagina aperta: dopo il riavvio di Home Assistant la scheda controlla quale versione viene servita e passa a quella nuova sul posto, senza ricaricare la pagina e senza svuotare la cache.

## Marketplace (HACS)

Il modo consigliato. Netatmo Weather Station è nell'elenco predefinito del Marketplace - il negozio incluso in Home Assistant 2026.11, HACS nelle versioni precedenti - quindi non c'è nessun repository da aggiungere:

[![Apri il repository del Marketplace in My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)

1. Fai clic sul pulsante qui sopra, oppure apri il Marketplace (HACS) in Home Assistant e cerca "Netatmo Weather Station"
2. Fai clic su **Scarica**

## Manuale

Scarica `netatmo_weather.zip` dall'[ultima release](https://github.com/somansch/netatmo_weather/releases/latest) ed estrailo in `config/custom_components/netatmo_weather`:

```bash
mkdir -p custom_components/netatmo_weather
cd custom_components/netatmo_weather
wget https://github.com/somansch/netatmo_weather/releases/latest/download/netatmo_weather.zip
unzip netatmo_weather.zip
rm netatmo_weather.zip
```
