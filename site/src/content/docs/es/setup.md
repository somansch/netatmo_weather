---
title: "Configuración"
description: "Añadir la integración, dar nombre a los dispositivos y adoptar lo de la integración nativa."
---

1. **Configuración → Dispositivos y servicios → Añadir integración → Netatmo Weather Station.**
2. Introduce el ID de cliente y el secreto de cliente de tu aplicación, y después inicia sesión en Netatmo.
3. La configuración muestra entonces cada estación y cada módulo, uno tras otro. Cada uno lleva el nombre que tiene en la aplicación de Netatmo; cámbialo ahí si quieres. Será el nombre del dispositivo y el comienzo de los nombres de las entidades.
4. El último paso pregunta si quieres usar el [webhook](../webhook/).

## Adoptar lo de la integración nativa

Si la integración nativa de Netatmo está configurada, la configuración pregunta para cada dispositivo qué pasa con sus entidades existentes:

- **Adoptar:** las entidades conservan sus ID de entidad, nombres, áreas, ajustes e historial. El dispositivo recibe el nombre de la configuración.
- **Crear nuevas:** el dispositivo recibe entidades nuevas, con ID de entidad formados a partir de su nuevo nombre. Las antiguas se quedan en la integración nativa.

Las zonas meteorológicas públicas de la integración nativa se pueden adoptar de la misma manera.

Home Assistant solo cede entidades que no están en funcionamiento, así que para ello la integración nativa se **desactiva**; no se elimina. Si también atiende otros productos de Netatmo, estos se detienen hasta que la actives de nuevo. Al activarla de nuevo vuelven sus propias entidades meteorológicas con nuevos ID de entidad; deshabilítalas ahí.
