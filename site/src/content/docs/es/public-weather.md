---
title: "Zonas meteorológicas públicas"
description: "Zonas de estaciones públicas y exclusión de estaciones sueltas."
---

**Configurar** en la integración añade, cambia o elimina una zona: un nombre, un círculo en el mapa, y si se hace la media de los valores de las estaciones o se usa el más alto o el más bajo. Al cambiar una zona se mueve su círculo, se cambia su tamaño o se cambia el cálculo; el nombre se mantiene, porque las entidades están ligadas a él.

Netatmo también responde con estaciones de fuera de la zona solicitada, en una prueba hasta 2,5 km más allá. La integración solo usa las estaciones dentro del círculo que definiste; para una zona adoptada de la integración nativa, las que están dentro de su rectángulo.

**Precipitación hoy** de una zona es un valor sobre estaciones que van y vienen, así que puede bajar. Por eso es una medición simple, no un total creciente como en tu propio pluviómetro, y **Tendencia de la precipitación hoy** dice si subió, bajó o se mantuvo desde la última respuesta. Si la integración nativa la registró como un total, Home Assistant pregunta tras una adopción qué hacer con esas estadísticas.

## Excluir estaciones

**Configurar → Excluir estaciones de una zona** enumera todas las estaciones públicas de una zona, la más cercana a tu casa primero, con su distancia, su lugar, su temperatura, si tiene pluviómetro o anemómetro, y la antigüedad de su última medición. Las estaciones que marques dejan de contar. Los sensores de diagnóstico de la zona muestran en cuántas estaciones se apoyan sus valores y qué antigüedad tiene la medición más antigua.
