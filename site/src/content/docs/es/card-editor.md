---
title: "El editor visual"
description: "Todos los ajustes del editor visual de la tarjeta."
---

![El editor visual de la tarjeta: los paneles Configuración y Diseño, con Diseño abierto en la pestaña Colores y fuentes, una línea por cada texto de la tarjeta y los campos de color y fuente de las etiquetas de las mediciones](../../../assets/docs/netatmo-weather-card-editor.jpg)

El editor es el mismo que tienen las tarjetas de [Annuals](https://github.com/somansch/annuals), [TomTom](https://github.com/somansch/tomtom), [Market Ticker Ultra](https://github.com/somansch/market_ticker_ultra) y [Tibber Bridge](https://github.com/somansch/tibberbridge), con la misma libertad: qué muestra la tarjeta y cómo se dibuja cada uno de sus elementos (color, fuente, tamaño, símbolo, fondo) se ajusta en el editor visual, sin necesidad de YAML ni de card-mod. Dos paneles, de dos y tres pestañas. Cada campo lleva una **i** que lo describe, y el editor solo escribe lo que difiere del valor predeterminado, así que una tarjeta configurada por completo en la interfaz sigue siendo corta en YAML.

**Configuración**

- **General**: la estación, el formato, el símbolo de Netatmo (y si un toque en él abre Netatmo), el título, el subtítulo y la píldora de estado, cada uno con su interruptor, y el comportamiento del toque.
- **Contenido**: solo lo que dibuja el formato elegido: las partes del recorrido, cada dispositivo con su interruptor y su lugar en el orden, los bloques bajo los dibujos (datos adicionales, nombres y estados, mediciones, recuadros de estado, gráficos de la batería con la duración de su evolución, detalles), los umbrales y los textos de estado.

**Diseño**

- **General**: el fondo de la tarjeta como color o como imagen propia, y los colores para todo bien, advertencia, problema y desconocido con que se dibuja cada estado.
- **Colores y fuentes**: una línea por cada texto de la tarjeta, desde el título hasta los ejes del gráfico de la batería. Una línea se abre y muestra su color, tamaño de fuente, negrita, cursiva, mayúsculas, subrayado y espaciado entre letras.
- **Símbolos**: el símbolo de Netatmo, los símbolos del recorrido (Internet, Wi-Fi, enlace de radio, batería) con un símbolo, un color y un tamaño por estado, la línea de conexión con su grosor y su opacidad, y el tamaño del dibujo de cada dispositivo.

Cuatro tarjetas en las que solo se han cambiado ajustes de Diseño: un color y una imagen de fondo, colores de estado, un aspecto de fuente por texto, otros símbolos y una línea de conexión más gruesa:

![La tarjeta con otro aspecto dado en el editor visual: un fondo azul oscuro, en la tarjeta Dispositivo con una imagen detrás, el título en mayúsculas espaciadas, mediciones principales en amarillo, encabezados subrayados, otros símbolos para los dispositivos y la señal, y una línea de conexión gruesa de color azul claro](../../../assets/docs/netatmo-weather-card-custom.jpg)
