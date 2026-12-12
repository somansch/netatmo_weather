---
title: "Webhook"
description: "Qué añade el webhook, qué necesita y cuándo desactivarlo."
---

Con el webhook, Netatmo envía por sí mismo los nuevos valores de la estación a Home Assistant, además de las [solicitudes](../requests/). Un evento que llega tarde, con valores más antiguos que los que se muestran, se ignora.

Netatmo tiene que poder llegar a tu Home Assistant desde Internet por **https**. La integración usa, en este orden:

1. la dirección de webhook de Home Assistant Link (antes Home Assistant Cloud), si tienes una suscripción,
2. la URL externa de **Configuración → Sistema → Red** (Settings → System → Network).

Solo tiene que ser accesible la ruta `/api/webhook/<random ID>`, en uno de los puertos a los que llama Netatmo (80, 88, 443, 9443). Cada evento va firmado con el secreto de cliente de tu aplicación, y los eventos con una firma incorrecta se rechazan. Sin una dirección https pública, la integración funciona solo con sus solicitudes.

**Desactivarlo.** Una aplicación de Netatmo solo tiene sitio para unas pocas direcciones de webhook. Si la integración nativa de Netatmo atiende otros dispositivos con la misma aplicación de Netatmo y necesita el webhook, desactívalo aquí: en el último paso de la configuración, o más tarde en **Configurar → Solicitudes y webhook de la estación**. Al desactivarlo solo se retira en Netatmo la dirección de esta integración; las demás se quedan.

**Un sitio ocupado.** Netatmo conserva una dirección de webhook hasta que se retira. Si el sitio está ocupado por una dirección de una instalación anterior, la integración la sustituye por la suya y lo indica en el registro. La descarga de diagnósticos enumera los hosts que Netatmo guarda para tu aplicación.

Dos sensores de diagnóstico de la estación meteorológica muestran lo que llega: **Eventos de webhook** cuenta los eventos y **Último evento de webhook** guarda la hora del más reciente. Los dos siguen tras un reinicio. La descarga de diagnósticos añade el estado, los eventos rechazados y los últimos eventos recibidos.
