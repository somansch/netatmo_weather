---
title: "Webhook"
description: "O que o webhook acrescenta, do que precisa e quando o desligar."
---

Com o webhook, a Netatmo envia por si própria os novos valores da estação para o Home Assistant, além dos [pedidos](../requests/). Um evento que chegue atrasado, com valores mais antigos do que os mostrados, é ignorado.

A Netatmo tem de conseguir chegar ao seu Home Assistant a partir da Internet por **https**. A integração usa, por esta ordem:

1. o endereço de webhook do Home Assistant Link (antes Home Assistant Cloud), se tiver uma subscrição,
2. o URL externo indicado em **Configuração → Sistema → Rede** (System → Network).

Só o caminho `/api/webhook/<ID aleatório>` tem de estar acessível, numa das portas que a Netatmo usa (80, 88, 443, 9443). Cada evento é assinado com o segredo de cliente da sua aplicação, e os eventos com uma assinatura errada são recusados. Sem um endereço https público, a integração funciona apenas com os seus pedidos.

**Desligá-lo.** Uma aplicação Netatmo só tem espaço para poucos endereços de webhook. Se a integração Netatmo nativa servir outros dispositivos com a mesma aplicação Netatmo e precisar do webhook, desligue-o aqui: no último passo da configuração, ou mais tarde em **Configurar → Pedidos e webhook da estação**. Desligá-lo retira da Netatmo apenas o endereço desta integração; os outros ficam.

**Um lugar ocupado.** A Netatmo mantém um endereço de webhook até ele ser retirado. Se o espaço estiver ocupado por um endereço de uma instalação anterior, a integração substitui-o pelo seu e indica-o nos logs. A transferência de diagnósticos lista os anfitriões que a Netatmo tem guardados para a sua aplicação.

Dois sensores de diagnóstico na estação meteorológica mostram o que chega: **Eventos de webhook** conta os eventos e **Último evento de webhook** guarda a hora do mais recente. Ambos continuam depois de um reinício. A transferência de diagnósticos acrescenta o estado, os eventos rejeitados e os últimos eventos recebidos.
