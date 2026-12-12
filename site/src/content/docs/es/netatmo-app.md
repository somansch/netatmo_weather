---
title: "Crear una aplicación de Netatmo"
description: "Antes de empezar: la aplicación de Netatmo con la que la integración inicia sesión."
---

La integración inicia sesión con una aplicación tuya, así que sus solicitudes solo cuentan para ti.

1. Inicia sesión en [dev.netatmo.com/apps](https://dev.netatmo.com/apps) y crea una aplicación.
2. Introduce `https://my.home-assistant.io/redirect/oauth` como **URI de redirección** (redirect URI).
3. Copia el **ID de cliente** (client ID) y el **secreto de cliente** (client secret). Home Assistant pide los dos durante la configuración.

La integración solo pide a Netatmo permiso para leer tu estación meteorológica.
