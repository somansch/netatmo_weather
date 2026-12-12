---
title: "Entidades creadas"
description: "Las entidades de cada dispositivo y las diferencias con la integración nativa."
---

| Dispositivo | Entidades |
|---|---|
| Estación meteorológica | Temperatura, temperatura mínima y máxima hoy con sus horas, humedad, dióxido de carbono, ruido, presión atmosférica, presión absoluta, tendencia de la temperatura, tendencia de la presión, intensidad de la señal Wi-Fi, conectividad, calibración de CO₂, última medición, visto por última vez, instalación, eventos de webhook, último evento de webhook, solicitudes a la API en la última hora |
| Módulo exterior | Temperatura, temperatura mínima y máxima hoy con sus horas, humedad, tendencia de la temperatura, batería, voltaje de la batería, intensidad de la señal de radio, conectividad, última medición, visto por última vez, instalación |
| Pluviómetro | Precipitación actual (lo que contó la última medición), precipitación en la última hora (los últimos 60 minutos), precipitación hoy (desde medianoche), batería, voltaje de la batería, intensidad de la señal de radio, conectividad, última medición, visto por última vez, instalación |
| Anemómetro | Dirección del viento, velocidad del viento, dirección de las rachas, fuerza de las rachas, viento más fuerte hoy con su dirección y su hora, batería, voltaje de la batería, intensidad de la señal de radio, conectividad, última medición, visto por última vez, instalación |
| Módulo interior adicional | Temperatura, temperatura mínima y máxima hoy con sus horas, humedad, dióxido de carbono, tendencia de la temperatura, batería, voltaje de la batería, intensidad de la señal de radio, conectividad, última medición, visto por última vez, instalación |
| Zona meteorológica pública | Temperatura, humedad, presión atmosférica, precipitación actual, precipitación en la última hora, precipitación hoy, tendencia de la precipitación hoy, dirección del viento, velocidad del viento, dirección de las rachas, fuerza de las rachas, estaciones, estaciones con pluviómetro, estaciones con anemómetro, medición más antigua |

Todas las entidades están habilitadas de forma predeterminada. Las intensidades de la señal Wi-Fi y de radio se dan en dBm, las tendencias tienen estados traducidos, la presión se indica en hPa y la versión del firmware se muestra en el dispositivo. Las entidades que la integración nativa había creado deshabilitadas se habilitan al adoptarlas; las que deshabilitaste tú siguen deshabilitadas.

## Diferencias con la integración nativa

- **Sin sensor de accesibilidad:** el sensor binario de conectividad dice lo mismo. El sensor de la integración nativa no se adopta.
- **Sin dirección del viento y de las rachas como texto:** los sensores de dirección en grados muestran ellos mismos el punto cardinal.
- **Sin coordenadas como atributos** en las entidades.
- **Precipitación en la última hora** es una medición simple en mm en lugar de un total, porque sube y baja. Las estadísticas que la integración nativa registró para ella se conservan; desde la adopción guardan una media en lugar de una suma.
- **La dirección del viento y de las rachas de una zona meteorológica pública** es la dirección media de las estaciones, sea cual sea el cálculo que use la zona, y cada estación cuenta según la fuerza de su viento. Las estaciones que informan -1 o exactamente 359° quedan fuera de la dirección: Netatmo envía estos valores para un anemómetro sin dirección. La integración nativa promedia los grados como simples números.
- **Presión en hPa** en lugar de mbar; los valores son los mismos y las estadísticas existentes continúan.
