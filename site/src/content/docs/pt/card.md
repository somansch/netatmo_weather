---
title: "Cartão de dashboard"
description: "O cartão que vem com a integração: o que mostra, os seus formatos e limiares."
---

![O cartão Netatmo Weather Station nos seus três formatos: Mínimo como uma linha de símbolos coloridos com os níveis de bateria, Dispositivo com a estação e os seus quatro módulos lado a lado, as suas medições e um bloco de detalhes, e Percurso com o caminho da Internet, passando pela estação, até cada módulo, sinais de rádio, baterias e mosaicos de estado](../../../assets/docs/netatmo-weather-card-overview.jpg)

A integração traz o seu próprio cartão, **Netatmo Weather Station**. Regista-se sozinho; escolha-o no seletor de cartões ou use `type: custom:netatmo-weather-card`, e o Home Assistant sugere-o quando adiciona uma das entidades da integração a um dashboard. Tudo é definido no [editor visual](../card-editor/), sem precisar de YAML nem de card-mod.

O cartão mostra o caminho que os dados percorrem e o que os dispositivos medem:

- **Ligação:** se a Netatmo entrega dados, o sinal Wi-Fi da estação e o sinal de rádio de cada módulo, coloridos consoante o estado.
- **Dependências:** os módulos dependem da estação. Enquanto a estação está inacessível, os seus módulos são desenhados como desconhecidos em vez de como estando bem.
- **Baterias:** um símbolo de bateria com a percentagem para cada módulo e, a pedido, a evolução da bateria a partir das estatísticas de longo prazo.
- **Medições:** um mosaico por dispositivo - temperatura com a sua tendência, humidade, CO₂, pressão e ruído para a estação, temperatura mínima e máxima para o módulo exterior, chuva hoje e na última hora, vento com direção e rajadas.
- **Pílula de estado:** uma linha que diz o que está mal, o problema mais importante primeiro. Os seus textos podem ser alterados.

Há três formatos: **Percurso** (Internet, Wi-Fi, estação e um ramo por módulo), **Dispositivo** (os dispositivos lado a lado, desenhados em maior) e **Mínimo** (uma linha de símbolos coloridos). Os mosaicos de estado, os gráficos da bateria e um bloco de detalhes podem ser ligados por baixo dos desenhos. Cada dispositivo tem o seu próprio interruptor e pode ser movido para cima ou para baixo na ordem, cada valor abre a sua entidade, e as cores, os tipos de letra e os símbolos podem ser alterados em Aspeto.

Os limiares pelos quais o cartão avalia são definições do cartão (Configuração → Conteúdo → Limiares). As predefinições: Wi-Fi fraco abaixo de -71 dBm e crítico abaixo de -86 dBm, sinal de rádio fraco abaixo de -80 dBm e crítico abaixo de -90 dBm, bateria fraca abaixo de 20 % e crítica abaixo de 10 %.

A barra de título mostra o logótipo Netatmo; em Aspeto → Símbolos pode ser substituído por um ícone MDI ou por uma imagem sua. Quando o título e o subtítulo estão ambos ocultos, a barra de título desaparece e o estado fica no canto superior direito do desenho.
