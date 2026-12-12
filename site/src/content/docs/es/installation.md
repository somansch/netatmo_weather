---
title: "Instalación"
description: "Instalar la integración a través del Marketplace (HACS) o a mano."
---

Necesita Home Assistant **2026.9** o posterior y una [aplicación de Netatmo propia](../netatmo-app/).

## Qué obtienes

Dos cosas, en una sola descarga:

- La **integración** en sí.
- La **[tarjeta de panel](../card/)**. La sirve la integración y se entrega a todos los paneles, así que no hay ningún archivo que copiar en `www` ni ningún recurso que registrar.
  Tras la primera instalación, carga una vez la página del panel: una página que ya estaba abierta todavía no tiene nada de la tarjeta. A partir de ahí, una actualización llega por sí sola a todas las páginas abiertas: cuando Home Assistant se reinicia, la tarjeta comprueba qué versión se sirve y adopta la nueva en el sitio, sin recargar y sin vaciar ninguna caché.

## Marketplace (HACS)

La forma recomendada. Hasta que Netatmo Weather Station esté en la lista predeterminada del Marketplace, añádela como repositorio personalizado:

[![Abrir el repositorio del Marketplace en My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)

1. Haz clic en el botón de arriba, o abre Marketplace (HACS) en Home Assistant, elige los **repositorios personalizados (Custom repositories)** en el menú de los tres puntos y añade `https://github.com/somansch/netatmo_weather` como **integración (Integration)**
2. Busca "Netatmo Weather Station" y haz clic en **descargar (Download)**
3. Reinicia Home Assistant

## Manual

Descarga `netatmo_weather.zip` de la [última versión publicada](https://github.com/somansch/netatmo_weather/releases/latest) y extráelo en `config/custom_components/netatmo_weather`:

```bash
mkdir -p custom_components/netatmo_weather
cd custom_components/netatmo_weather
wget https://github.com/somansch/netatmo_weather/releases/latest/download/netatmo_weather.zip
unzip netatmo_weather.zip
rm netatmo_weather.zip
```
