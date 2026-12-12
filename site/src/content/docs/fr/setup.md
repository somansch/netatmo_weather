---
title: "Configuration"
description: "Ajouter l'intégration, nommer les appareils et reprendre ceux de l'intégration native."
---

1. **Paramètres → Appareils et services → Ajouter une intégration → Netatmo Weather Station.**
2. Saisissez l'ID client et le secret client de votre application, puis connectez-vous chez Netatmo.
3. La configuration affiche ensuite chaque station et chaque module, l'un après l'autre. Chacun porte le nom qu'il a dans l'application Netatmo ; vous pouvez y modifier le nom si vous le souhaitez. Il devient le nom de l'appareil et le début des noms de ses entités.
4. La dernière étape demande s'il faut utiliser le [webhook](../webhook/).

## Reprise depuis l'intégration native

Si l'intégration Netatmo native est configurée, la configuration demande pour chaque appareil ce qu'il advient de ses entités existantes :

- **Reprendre :** les entités gardent leurs ID d'entité, leurs noms, leurs pièces, leurs réglages et leur historique. L'appareil reçoit le nom donné dans la configuration.
- **Nouvelles entités :** l'appareil reçoit de nouvelles entités, dont les ID d'entité sont formés à partir de son nouveau nom. Les anciennes restent dans l'intégration native.

Les zones météo publiques de l'intégration native peuvent être reprises de la même façon.

Home Assistant ne transmet que des entités qui ne sont pas en cours d'utilisation ; l'intégration native est donc **désactivée** pour cela - pas supprimée. Si elle gère aussi d'autres produits Netatmo, ils s'arrêtent jusqu'à ce que vous la réactiviez. La réactiver fait revenir ses propres entités météo sous de nouveaux ID d'entité ; désactivez-les dans cette intégration.
