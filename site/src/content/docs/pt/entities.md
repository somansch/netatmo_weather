---
title: "Entidades criadas"
description: "As entidades de cada dispositivo e as diferenças em relação à integração nativa."
---

| Dispositivo | Entidades |
|---|---|
| Estação meteorológica | Temperatura, temperatura mínima e máxima hoje com as respetivas horas, humidade, dióxido de carbono, ruído, pressão atmosférica, pressão absoluta, tendência da temperatura, tendência da pressão, intensidade do sinal Wi-Fi, conectividade, calibração de CO₂, última medição, visto pela última vez, instalação, eventos de webhook, último evento de webhook, pedidos à API na última hora |
| Módulo exterior | Temperatura, temperatura mínima e máxima hoje com as respetivas horas, humidade, tendência da temperatura, bateria, tensão da bateria, intensidade do sinal de rádio, conectividade, última medição, visto pela última vez, instalação |
| Pluviómetro | Precipitação atual (o que a última medição contou), precipitação na última hora (os últimos 60 minutos), precipitação hoje (desde a meia-noite), bateria, tensão da bateria, intensidade do sinal de rádio, conectividade, última medição, visto pela última vez, instalação |
| Anemómetro | Direção do vento, velocidade do vento, direção das rajadas, força das rajadas, vento mais forte hoje com a sua direção e hora, bateria, tensão da bateria, intensidade do sinal de rádio, conectividade, última medição, visto pela última vez, instalação |
| Módulo interior adicional | Temperatura, temperatura mínima e máxima hoje com as respetivas horas, humidade, dióxido de carbono, tendência da temperatura, bateria, tensão da bateria, intensidade do sinal de rádio, conectividade, última medição, visto pela última vez, instalação |
| Zona meteorológica pública | Temperatura, humidade, pressão atmosférica, precipitação atual, precipitação na última hora, precipitação hoje, tendência da precipitação hoje, direção do vento, velocidade do vento, direção das rajadas, força das rajadas, estações, estações com pluviómetro, estações com anemómetro, medição mais antiga |

Todas as entidades estão ativadas por predefinição. As intensidades do sinal Wi-Fi e de rádio são dadas em dBm, as tendências têm estados traduzidos, a pressão é indicada em hPa, e a versão do firmware é mostrada no dispositivo. As entidades que a integração nativa tinha criado desativadas são ativadas quando são assumidas; as que desativou por si continuam desativadas.

## Diferenças em relação à integração nativa

- **Sem sensor de acessibilidade:** o sensor binário de conectividade diz o mesmo. O sensor da integração nativa não é assumido.
- **Sem direção do vento e das rajadas em texto:** os sensores de direção em graus mostram eles próprios o ponto cardeal.
- **Sem coordenadas como atributos** nas entidades.
- A **precipitação na última hora** é uma medição simples em mm em vez de um total, porque sobe e desce. As estatísticas que a integração nativa registou para ela mantêm-se; a partir do momento em que é assumida, guardam uma média em vez de uma soma.
- **A direção do vento e das rajadas de uma zona meteorológica pública** é a direção média das estações, seja qual for o cálculo que a zona usa, e cada estação conta consoante a força do seu vento. As estações que comunicam -1 ou exatamente 359° ficam fora da direção: a Netatmo envia estes valores para um anemómetro sem direção. A integração nativa faz a média dos graus como simples números.
- **Pressão em hPa** em vez de mbar; os valores são os mesmos e as estatísticas existentes continuam.
