---
title: "Cuando Netatmo no responde"
description: "Caídas breves, demasiadas solicitudes y un inicio de sesión caducado."
---

- **Caídas breves.** Netatmo rechaza solicitudes sueltas varias veces al día. Los últimos valores se mantienen, la siguiente solicitud llega a los dos minutos, y las entidades solo pasan a no disponibles tras 90 minutos sin datos nuevos.
- **Demasiadas solicitudes.** Cuando Netatmo rechaza una solicitud por ser una de más (HTTP 429, o su código de error 26), lo indican una advertencia en el registro y una **notificación**, con la respuesta de Netatmo y el número de solicitudes de los últimos 60 minutos. La siguiente solicitud llega entonces a los 30 minutos, o tras el tiempo que indique Netatmo. Unos intervalos más largos en **Configurar** reducen ese número.
- **Un inicio de sesión que Netatmo ya no acepta.** Home Assistant te pide que inicies sesión de nuevo.
