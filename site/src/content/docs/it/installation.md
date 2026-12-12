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

Il modo consigliato. Finché Netatmo Weather Station non è nell'elenco predefinito del Marketplace, aggiungila come repository personalizzato:

[![Apri il repository del Marketplace in My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)

1. Fai clic sul pulsante qui sopra - oppure apri Marketplace (HACS) in Home Assistant, scegli dai tre puntini i **repository personalizzati (Custom repositories)** e aggiungi `https://github.com/somansch/netatmo_weather` come **integrazione (Integration)**
2. Cerca “Netatmo Weather Station” e scaricala con **Download**
3. Riavvia Home Assistant

## Manuale

Scarica `netatmo_weather.zip` dall'[ultima release](https://github.com/somansch/netatmo_weather/releases/latest) ed estrailo in `config/custom_components/netatmo_weather`:

```bash
mkdir -p custom_components/netatmo_weather
cd custom_components/netatmo_weather
wget https://github.com/somansch/netatmo_weather/releases/latest/download/netatmo_weather.zip
unzip netatmo_weather.zip
rm netatmo_weather.zip
```
