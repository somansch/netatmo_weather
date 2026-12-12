---
title: "Créer une application Netatmo"
description: "Avant de commencer : l'application Netatmo avec laquelle l'intégration se connecte."
---

L'intégration se connecte avec une application à vous, de sorte que ses requêtes sont comptées pour vous seul.

1. Connectez-vous sur [dev.netatmo.com/apps](https://dev.netatmo.com/apps) et créez une application.
2. Saisissez `https://my.home-assistant.io/redirect/oauth` comme **URI de redirection** (redirect URI).
3. Copiez l'**ID client** (client ID) et le **secret client** (client secret). Home Assistant demande les deux pendant la configuration.

L'intégration ne demande à Netatmo que le droit de lire votre station météo.
