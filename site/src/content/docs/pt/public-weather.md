---
title: "Zonas meteorológicas públicas"
description: "Zonas de estações públicas e a exclusão de estações individuais."
---

**Configurar**, na integração, adiciona, altera ou remove uma zona: um nome, um círculo no mapa, e se é feita a média dos valores das estações ou se é usado o mais alto ou o mais baixo. Alterar uma zona desloca ou redimensiona o seu círculo ou muda o cálculo; o nome mantém-se, porque as entidades estão ligadas a ele.

A Netatmo também responde com estações fora da zona pedida, num teste até 2,5 km. A integração só usa as estações dentro do círculo que definiu; para uma zona assumida da integração nativa, as que estão dentro do seu retângulo.

A **precipitação hoje** de uma zona é um valor sobre estações que vêm e vão, pelo que pode descer. Por isso é uma medição simples, não um total crescente como no seu próprio pluviómetro, e a **tendência da precipitação hoje** diz se subiu, desceu ou se manteve desde a última resposta. Se a integração nativa a registou como um total, o Home Assistant pergunta o que fazer com essas estatísticas depois de as entidades serem assumidas.

## Excluir estações

**Configurar → Excluir estações de uma zona** lista todas as estações públicas de uma zona, a mais próxima da sua casa primeiro, com a distância, o local, a temperatura, se tem pluviómetro ou anemómetro, e a idade da sua última medição. As estações que assinalar deixam de contar. Os sensores de diagnóstico da zona mostram em quantas estações assentam os seus valores e que idade tem a medição mais antiga.
