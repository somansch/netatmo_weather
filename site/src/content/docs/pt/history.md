---
title: "Histórico"
description: "Carregar as horas que a Netatmo tem e o Home Assistant não."
---

A Netatmo guarda todas as horas que uma estação mediu. Depois da configuração, a integração carrega as horas para as quais o Home Assistant não tem estatísticas de longo prazo: o tempo anterior à integração e as lacunas deixadas por falhas. Depois disso, cada arranque do Home Assistant vai buscar as horas que ficaram em falta desde então, por exemplo enquanto o Home Assistant esteve desligado. As horas existentes nunca são substituídas.

Isto abrange a temperatura, a humidade, o CO₂, a pressão e o ruído, o pluviómetro e o anemómetro; as zonas meteorológicas públicas não são carregadas. Para a **precipitação hoje**, um total acumulado, só é carregado o tempo anterior ao primeiro valor do Home Assistant, e as somas existentes são aumentadas com o que caiu antes, para que a curva continue sem um salto.

Corre em segundo plano e só usa o que os pedidos regulares deixam livre: faz uma pausa enquanto tiverem ido 85 pedidos para a Netatmo na última hora, e as zonas meteorológicas públicas são consultadas com menos frequência até este primeiro carregamento terminar. Vários anos demoram algumas horas, e continua depois de um reinício.
