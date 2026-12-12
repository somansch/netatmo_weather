---
title: "Quando a Netatmo não responde"
description: "Falhas curtas, demasiados pedidos e um início de sessão expirado."
---

- **Falhas curtas.** A Netatmo rejeita pedidos isolados várias vezes por dia. Os últimos valores mantêm-se, o pedido seguinte chega ao fim de dois minutos, e as entidades só ficam indisponíveis após 90 minutos sem dados novos.
- **Demasiados pedidos.** Quando a Netatmo recusa um pedido por ser um a mais (HTTP 429, ou o seu código de erro 26), um aviso nos logs e uma **notificação** indicam-no, com a resposta da Netatmo e o número de pedidos dos últimos 60 minutos. O pedido seguinte chega então ao fim de 30 minutos, ou depois do tempo que a Netatmo indicar. Intervalos mais longos em **Configurar** fazem baixar o número.
- **Um início de sessão que a Netatmo já não aceita.** O Home Assistant pede-lhe que inicie sessão novamente.
