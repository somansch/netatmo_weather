---
title: "Tarjeta de panel"
description: "La tarjeta que viene con la integración: qué muestra, sus formatos y sus umbrales."
---

![La tarjeta Netatmo Weather Station en sus tres formatos: Mínimo como una línea de símbolos de colores con los niveles de batería, Dispositivo con la estación y sus cuatro módulos uno al lado del otro, sus mediciones y un bloque de detalles, y Recorrido con el camino desde Internet a través de la estación hasta cada módulo, señales de radio, baterías y recuadros de estado](../../../assets/docs/netatmo-weather-card-overview.jpg)

La integración trae su propia tarjeta, **Netatmo Weather Station**. Se registra sola; elígela en el selector de tarjetas o usa `type: custom:netatmo-weather-card`, y Home Assistant la sugiere cuando añades a un panel una de las entidades de la integración. Todo se ajusta en [el editor visual](../card-editor/), sin necesidad de YAML ni de card-mod.

La tarjeta muestra el camino que siguen los datos y lo que miden los dispositivos:

- **Conexión:** si Netatmo entrega datos, la señal Wi-Fi de la estación y la señal de radio de cada módulo, coloreadas según el estado.
- **Dependencias:** los módulos dependen de la estación. Mientras la estación está inaccesible, sus módulos se dibujan como desconocidos y no como si estuvieran bien.
- **Baterías:** un símbolo de batería con el porcentaje de cada módulo y, si lo pides, la evolución de la batería a partir de las estadísticas a largo plazo.
- **Mediciones:** un recuadro por dispositivo: temperatura con su tendencia, humedad, CO₂, presión y ruido para la estación, temperatura mínima y máxima para el módulo exterior, lluvia de hoy y de la última hora, viento con dirección y rachas.
- **Píldora de estado:** una línea que dice qué falla, con el problema más importante primero. Sus textos se pueden cambiar.

Hay tres formatos: **Recorrido** (Internet, Wi-Fi, estación y una rama por módulo), **Dispositivo** (los dispositivos uno al lado del otro, dibujados más grandes) y **Mínimo** (una línea de símbolos de colores). Bajo los dibujos se pueden activar los recuadros de estado, los gráficos de la batería y un bloque de detalles. Cada dispositivo tiene su interruptor y se puede subir o bajar en el orden, cada cifra abre su entidad, y los colores, las fuentes y los símbolos se pueden cambiar en Diseño.

Los umbrales con los que la tarjeta valora los estados son ajustes de la tarjeta (Configuración → Contenido → Umbrales). Los valores predeterminados: Wi-Fi débil por debajo de -71 dBm y crítico por debajo de -86 dBm, señal de radio débil por debajo de -80 dBm y crítica por debajo de -90 dBm, batería baja por debajo del 20 % y crítica por debajo del 10 %.

La barra de título muestra el logotipo de Netatmo; en Diseño → Símbolos se puede sustituir por un icono MDI o por una imagen propia. Cuando el título y el subtítulo están ocultos los dos, la barra de título desaparece y el estado se coloca arriba a la derecha del dibujo.
