---
title: "Vue d'ensemble"
description: "Ce que fait l'intégration Netatmo Weather Station pour Home Assistant, à qui elle s'adresse, et le démarrage rapide."
---

Une intégration Home Assistant pour la **station météo Netatmo** et rien d'autre : la station intérieure, le module extérieur, le pluviomètre, l'anémomètre et les modules intérieurs supplémentaires, ainsi que des zones météo publiques. Elle se connecte avec une application Netatmo à vous, interroge la station elle-même sur ce qu'elle mesure à l'instant, et apporte une carte de tableau de bord.

Home Assistant possède déjà une intégration Netatmo, et pour beaucoup elle suffit. Celle-ci est pour vous si l'un de ces points vous concerne :

- **Vous voulez les valeurs intérieures plus souvent que toutes les dix minutes.** La station elle-même est interrogée toutes les 2 minutes sur la température, l'humidité, le CO₂ et le bruit, tels qu'elle les mesure à cet instant. L'intégration native lit ce que la station a enregistré en dernier chez Netatmo, ce qui peut dater de dix minutes.
- **Vos entités météo deviennent indisponibles de temps en temps.** Le service de Netatmo connaît de brèves pannes plusieurs fois par jour. Ici, les dernières valeurs restent, la requête suivante arrive plus tôt, et les entités ne deviennent indisponibles qu'après 90 minutes sans nouvelles données.
- **Vous voulez des requêtes comptées pour vous seul.** L'intégration se connecte avec une application que vous créez sur dev.netatmo.com, et non avec une application que de nombreuses installations se partagent. Vous réglez la fréquence de ses requêtes, elle indique combien de requêtes par heure cela représente, et elle vous prévient quand Netatmo en refuse une parce qu'elle est de trop.
- **Vous voulez les années que votre station a déjà mesurées.** L'intégration charge depuis Netatmo les heures pour lesquelles Home Assistant n'a pas de statistiques à long terme : la période avant Home Assistant et les trous laissés par les pannes.
- **Vous voulez plus que ce que montre l'intégration native.** La pression absolue, les températures minimale et maximale du jour avec leurs heures, la tension de la batterie, les intensités de signal en dBm, quand chaque appareil a mesuré et a été vu pour la dernière fois, le tout activé dès le départ.
- **Vous utilisez des zones météo publiques et voulez savoir sur quoi elles reposent.** Seules les stations situées dans le cercle que vous tracez comptent, des stations peuvent être exclues une à une, et des capteurs indiquent sur combien de stations repose une valeur et de quand date la mesure la plus ancienne.
- **Vous voulez voir en un coup d'œil si tout fonctionne.** La [carte](card/) dessine le chemin que prennent les données, d'Internet à chaque module en passant par la station, avec les intensités de signal et les batteries.

Restez avec l'intégration native si vous utilisez les **thermostats, caméras, sonnettes ou autres produits** de Netatmo - cette intégration ne les prend pas en charge - ou si ses entités météo vous suffisent. Les deux peuvent fonctionner côte à côte : l'intégration native pour les autres produits, celle-ci pour la station météo. Vous pouvez [reprendre les entités météo existantes](setup/#reprise-depuis-lintégration-native) avec leurs ID d'entité, leurs noms et leur historique, appareil par appareil.

## Démarrage rapide

1. **Créez une application Netatmo** sur dev.netatmo.com - une seule fois, deux minutes. Voir [Créer une application Netatmo](netatmo-app/).
2. **Installez** l'intégration via le [Marketplace (HACS)](installation/#marketplace-hacs) ou [à la main](installation/#installation-manuelle), puis redémarrez Home Assistant.
3. Allez dans **Paramètres → Appareils et services → Ajouter une intégration** et recherchez « Netatmo Weather Station ». Saisissez l'ID client et le secret client de votre application, puis connectez-vous chez Netatmo.
4. La configuration affiche chaque station et chaque module, l'un après l'autre : donnez-lui un nom, et choisissez s'il [reprend](setup/#reprise-depuis-lintégration-native) les entités que l'intégration native possède déjà pour lui.
5. Choisissez d'utiliser ou non le [webhook](webhook/). C'est fait - l'historique commence à se charger en arrière-plan.
6. Placez-la sur un tableau de bord : **Ajouter une carte → Netatmo Weather Station** vous donne la [carte fournie avec l'intégration](card/).

Voilà toute la configuration. Les autres pages détaillent chacune des parties.
