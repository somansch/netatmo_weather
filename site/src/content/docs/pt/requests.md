---
title: "Pedidos"
description: "Com que frequência são consultados a estação, os seus módulos e as zonas meteorológicas públicas."
---

A estação e os seus módulos não comunicam da mesma forma, por isso são consultados em separado. **Configurar → Pedidos e webhook da estação** tem dois intervalos:

| Definição | O que lê | Predefinição | Intervalo permitido |
|---|---|---|---|
| **Estação (valores em direto)** | O que a própria estação está a medir neste momento: temperatura, humidade, CO₂, ruído e pressão absoluta | 2 minutos | 0 a 60 minutos, 0 desativa-a |
| **Módulos e todos os outros valores** | Tudo o resto: os módulos, a chuva acumulada, os valores mínimos e máximos do dia, as tendências, as baterias, a pressão ao nível do mar | 10 minutos | 10 a 60 minutos |

Os módulos entregam as suas medições à estação de dez em dez minutos, pelo que não há nada mais recente para pedir entretanto. A estação diz quando as enviou pela última vez à Netatmo, e a integração pergunta pouco depois de as seguintes serem devidas, em vez de o fazer a um intervalo fixo. Quando ainda não estão lá, volta a perguntar ao fim de um, dois e cinco minutos e depois de dez em dez minutos.

**Configurar → Intervalo de atualização das zonas** altera a frequência com que cada [zona meteorológica pública](../public-weather/) é consultada, entre 2 e 60 minutos.

Ambos os formulários mostram a quantos pedidos por hora as definições conduzem. A integração planeia 100 pedidos por hora: com as predefinições, a estação precisa de 36 deles, e o intervalo mais curto das zonas aumenta com o número delas para que tudo caiba. Acima disso não para sozinha - veja [Quando a Netatmo não responde](../outages/). O sensor de diagnóstico **Pedidos à API na última hora** conta o que foi realmente enviado, mesmo ao longo de um reinício.
