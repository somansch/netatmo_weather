---
title: "Solicitudes"
description: "Cada cuánto se consulta a la estación, a sus módulos y a las zonas meteorológicas públicas."
---

La estación y sus módulos no informan de la misma manera, así que se consultan por separado. **Configurar → Solicitudes y webhook de la estación** tiene dos intervalos:

| Ajuste | Qué lee | Predeterminado | Rango |
|---|---|---|---|
| **Estación (valores en directo)** | Lo que la propia estación mide en este momento: temperatura, humedad, CO₂, ruido y presión absoluta | 2 minutos | De 0 a 60 minutos; 0 lo desactiva |
| **Módulos y todos los demás valores** | Todo lo demás: los módulos, la lluvia acumulada, los valores mínimos y máximos del día, las tendencias, las baterías, la presión a nivel del mar | 10 minutos | De 10 a 60 minutos |

Los módulos entregan sus mediciones a la estación cada diez minutos, así que entretanto no hay nada más reciente que pedir. La estación dice cuándo las envió a Netatmo por última vez, y la integración pregunta poco después de que toquen las siguientes, en lugar de hacerlo a intervalos fijos. Si todavía no están, vuelve a preguntar al cabo de uno, dos y cinco minutos, y después cada diez.

**Configurar → Intervalo de actualización de las zonas** cambia cada cuánto se consulta cada [zona meteorológica pública](../public-weather/), entre 2 y 60 minutos.

Los dos formularios muestran a cuántas solicitudes por hora llevan los ajustes. La integración prevé 100 solicitudes por hora: con los valores predeterminados la estación necesita 36 de ellas, y el intervalo más corto de las zonas aumenta con su número para que todo quepa. Por encima de eso no se detiene sola; consulta [Cuando Netatmo no responde](../outages/). El sensor de diagnóstico **Solicitudes a la API en la última hora** cuenta lo que se envió de verdad, también a través de un reinicio.
