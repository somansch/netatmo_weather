---
title: "Criar uma aplicação Netatmo"
description: "Antes de começar: a aplicação Netatmo com que a integração inicia sessão."
---

A integração inicia sessão com uma aplicação sua, pelo que os pedidos dela são contados só para si.

1. Inicie sessão em [dev.netatmo.com/apps](https://dev.netatmo.com/apps) e crie uma aplicação.
2. Introduza `https://my.home-assistant.io/redirect/oauth` como **URI de redirecionamento** (redirect URI).
3. Copie o **ID de cliente** (client ID) e o **segredo de cliente** (client secret). O Home Assistant pede ambos durante a configuração.

A integração só pede à Netatmo o direito de ler a sua estação meteorológica.
