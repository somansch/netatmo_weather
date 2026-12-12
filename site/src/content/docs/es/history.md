---
title: "Historial"
description: "Cargar las horas que Netatmo tiene y Home Assistant no."
---

Netatmo guarda cada hora que una estación ha medido. Tras la configuración, la integración carga las horas para las que Home Assistant no tiene estadísticas a largo plazo: el tiempo anterior a la integración y los huecos que dejaron las caídas. Después, en cada arranque de Home Assistant se recuperan las horas que hayan faltado desde entonces, por ejemplo mientras Home Assistant estaba apagado. Las horas existentes nunca se sustituyen.

Esto abarca la temperatura, la humedad, el CO₂, la presión y el ruido, el pluviómetro y el anemómetro; las zonas meteorológicas públicas no se cargan. Para **Precipitación hoy**, un total acumulado, solo se carga el tiempo anterior al primer valor de Home Assistant, y las sumas existentes se elevan en lo que cayó antes, para que la curva continúe sin saltos.

Se ejecuta en segundo plano y solo toma lo que dejan libre las solicitudes regulares: se detiene mientras en la última hora hayan ido 85 solicitudes a Netatmo, y las zonas meteorológicas públicas se consultan con menos frecuencia hasta que termina esta primera carga. Varios años llevan unas horas, y continúa tras un reinicio.
