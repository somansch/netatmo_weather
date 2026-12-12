---
title: "O editor visual"
description: "Todas as definições do editor visual do cartão."
---

![O editor visual do cartão: os painéis Configuração e Aspeto, com Aspeto aberto no separador Cores e tipos de letra, com uma linha por cada texto do cartão e os campos de cor e de tipo de letra das legendas das medições](../../../assets/docs/netatmo-weather-card-editor.jpg)

O editor é o mesmo que têm os cartões [Annuals](https://github.com/somansch/annuals), [TomTom](https://github.com/somansch/tomtom), [Market Ticker Ultra](https://github.com/somansch/market_ticker_ultra) e [Tibber Bridge](https://github.com/somansch/tibberbridge), com a mesma liberdade: o que o cartão mostra e como cada um dos seus elementos é desenhado - cor, tipo de letra, tamanho, símbolo, fundo - é definido no editor visual, sem precisar de YAML nem de card-mod. Dois painéis, com dois e três separadores. Cada campo tem um **i** que o descreve, e o editor só escreve o que difere da predefinição, pelo que um cartão configurado inteiramente na interface fica curto em YAML.

**Configuração**

- **Geral** - a estação, o formato, o símbolo Netatmo (e se pressioná-lo abre a Netatmo), o título, o subtítulo e a pílula de estado, cada um com o seu próprio interruptor, e o comportamento ao pressionar.
- **Conteúdo** - só o que o formato escolhido desenha: as partes do percurso, cada dispositivo com o seu próprio interruptor e o seu lugar na ordem, os blocos por baixo dos desenhos (informações adicionais, nomes e estados, medições, mosaicos de estado, gráficos da bateria com a duração da sua evolução, detalhes), os limiares e os textos de estado.

**Aspeto**

- **Geral** - o fundo do cartão como uma cor ou uma imagem sua, e as cores para tudo bem, aviso, problema e desconhecido com que cada estado é desenhado.
- **Cores e tipos de letra** - uma linha por cada texto do cartão, do título aos eixos do gráfico da bateria. Uma linha abre-se para mostrar a cor, o tamanho da letra, negrito, itálico, maiúsculas, sublinhado e espaçamento entre letras.
- **Símbolos** - o símbolo Netatmo, os símbolos do percurso (Internet, Wi-Fi, ligação rádio, bateria) com um símbolo, uma cor e um tamanho por estado, a linha de ligação com a sua espessura e opacidade, e o tamanho do desenho de cada dispositivo.

Quatro cartões em que só foram alteradas definições de Aspeto - uma cor e uma imagem de fundo, cores de estado, um estilo de letra por texto, outros símbolos e uma linha de ligação mais espessa:

![O cartão redesenhado no editor visual: um fundo azul-escuro, no cartão Dispositivo com uma imagem por trás, o título em maiúsculas espaçadas, medições principais a amarelo, títulos sublinhados, outros símbolos para os dispositivos e para o sinal, e uma linha de ligação espessa azul-clara](../../../assets/docs/netatmo-weather-card-custom.jpg)
