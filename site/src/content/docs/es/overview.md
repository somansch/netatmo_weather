---
title: "Resumen"
description: "Qué hace la integración Netatmo Weather Station para Home Assistant, para quién es y el inicio rápido."
---

Una integración de Home Assistant para la **estación meteorológica de Netatmo** y nada más: la estación interior, el módulo exterior, el pluviómetro, el anemómetro y los módulos interiores adicionales, además de las zonas meteorológicas públicas. Inicia sesión con una aplicación de Netatmo tuya, pregunta a la propia estación qué mide en este momento y trae consigo una tarjeta de panel.

Home Assistant ya tiene una integración de Netatmo, y a muchos les basta con ella. Esta es para ti si se cumple alguna de estas cosas:

- **Quieres los valores interiores antes que cada diez minutos.** Cada 2 minutos se pregunta a la propia estación por la temperatura, la humedad, el CO₂ y el ruido tal como los mide en ese momento. La integración nativa lee lo último que la estación guardó en Netatmo, que tiene hasta diez minutos de antigüedad.
- **Tus entidades meteorológicas pasan a no disponibles de vez en cuando.** El servicio de Netatmo tiene caídas breves varias veces al día. Aquí los últimos valores se mantienen, la siguiente solicitud llega antes, y las entidades solo pasan a no disponibles tras 90 minutos sin datos nuevos.
- **Quieres solicitudes que solo cuenten para ti.** La integración inicia sesión con una aplicación que creas en dev.netatmo.com, en lugar de con una que comparten muchas instalaciones. Tú decides cada cuánto pregunta, ella muestra cuántas solicitudes por hora supone, y te avisa cuando Netatmo rechaza una por ser una de más.
- **Quieres los años que tu estación ya ha medido.** La integración carga desde Netatmo las horas para las que Home Assistant no tiene estadísticas a largo plazo: el tiempo anterior a Home Assistant y los huecos que dejaron las caídas.
- **Quieres más de lo que muestra la integración nativa.** Presión absoluta, la temperatura mínima y máxima del día con sus horas, voltaje de la batería, intensidades de señal en dBm, cuándo midió cada dispositivo por última vez y cuándo se vio por última vez, y todo ello habilitado desde el principio.
- **Usas zonas meteorológicas públicas y quieres saber en qué se apoyan.** Solo cuentan las estaciones dentro del círculo que dibujas, se pueden excluir estaciones sueltas, y unos sensores dicen en cuántas estaciones se apoya un valor y qué antigüedad tiene la medición más antigua.
- **Quieres ver de un vistazo si todo funciona.** La [tarjeta](card/) dibuja el camino que siguen los datos desde Internet a través de la estación hasta cada módulo, con intensidades de señal y baterías.

Quédate con la integración nativa si usas **termostatos, cámaras, timbres u otros productos** de Netatmo (esta integración no los admite) o si sus entidades meteorológicas ya te dan todo lo que necesitas. Las dos pueden funcionar a la vez: la nativa para los demás productos, esta para la estación meteorológica. Puedes [adoptar las entidades meteorológicas existentes](setup/#adoptar-lo-de-la-integración-nativa) con sus ID de entidad, nombres e historial, dispositivo por dispositivo.

## Inicio rápido

1. **Crea una aplicación de Netatmo** en dev.netatmo.com: una sola vez, dos minutos. Consulta [Crear una aplicación de Netatmo](netatmo-app/).
2. **Instala** la integración a través del [Marketplace (HACS)](installation/#marketplace-hacs) o [a mano](installation/#manual), y después reinicia Home Assistant.
3. Ve a **Configuración → Dispositivos y servicios → Añadir integración** y busca "Netatmo Weather Station". Introduce el ID de cliente y el secreto de cliente de tu aplicación, y después inicia sesión en Netatmo.
4. La configuración muestra cada estación y cada módulo, uno tras otro: dale un nombre y elige si [adopta](setup/#adoptar-lo-de-la-integración-nativa) las entidades que la integración nativa ya tiene para él.
5. Elige si quieres usar el [webhook](webhook/). Listo: el historial empieza a cargarse en segundo plano.
6. Ponla en un panel: **Añadir tarjeta → Netatmo Weather Station** te da la [tarjeta que viene con la integración](card/).

Esa es toda la configuración. Las demás páginas tratan cada parte con más detalle.
