---
title: "Entités créées"
description: "Les entités de chaque appareil, et les différences avec l'intégration native."
---

| Appareil | Entités |
|---|---|
| Station météo | Température, températures minimale et maximale aujourd'hui avec leurs heures, humidité, dioxyde de carbone, bruit, pression atmosphérique, pression absolue, tendance de la température, tendance de la pression, intensité du signal Wi-Fi, connectivité, calibrage du CO₂, dernière mesure, vu pour la dernière fois, mise en service, événements webhook, dernier événement webhook, requêtes API de la dernière heure |
| Module extérieur | Température, températures minimale et maximale aujourd'hui avec leurs heures, humidité, tendance de la température, batterie, tension de la batterie, intensité du signal radio, connectivité, dernière mesure, vu pour la dernière fois, mise en service |
| Pluviomètre | Précipitations actuelles (ce que la dernière mesure a compté), précipitations de la dernière heure (les 60 dernières minutes), précipitations aujourd'hui (depuis minuit), batterie, tension de la batterie, intensité du signal radio, connectivité, dernière mesure, vu pour la dernière fois, mise en service |
| Anémomètre | Direction du vent, vitesse du vent, direction des rafales, force des rafales, vent le plus fort aujourd'hui avec sa direction et son heure, batterie, tension de la batterie, intensité du signal radio, connectivité, dernière mesure, vu pour la dernière fois, mise en service |
| Module intérieur supplémentaire | Température, températures minimale et maximale aujourd'hui avec leurs heures, humidité, dioxyde de carbone, tendance de la température, batterie, tension de la batterie, intensité du signal radio, connectivité, dernière mesure, vu pour la dernière fois, mise en service |
| Zone météo publique | Température, humidité, pression atmosphérique, précipitations actuelles, précipitations de la dernière heure, précipitations aujourd'hui, tendance des précipitations aujourd'hui, direction du vent, vitesse du vent, direction des rafales, force des rafales, stations, stations avec pluviomètre, stations avec anémomètre, mesure la plus ancienne |

Chaque entité est activée par défaut. Les intensités du signal Wi-Fi et du signal radio sont données en dBm, les tendances ont des états traduits, la pression est indiquée en hPa, et la version du micrologiciel est affichée sur l'appareil. Les entités que l'intégration native avait créées désactivées sont activées lors de la reprise ; celles que vous avez désactivées vous-même le restent.

## Différences avec l'intégration native

- **Pas de capteur de joignabilité :** le capteur binaire de connectivité dit la même chose. Le capteur de l'intégration native n'est pas repris.
- **Pas de direction du vent et des rafales sous forme de texte :** les capteurs de direction en degrés affichent eux-mêmes le point cardinal.
- **Pas de coordonnées en attributs** sur les entités.
- **Précipitations de la dernière heure** est une simple mesure en mm et non un cumul, parce qu'elle monte et descend. Les statistiques que l'intégration native a enregistrées pour elle restent ; à partir de la reprise, elles contiennent une moyenne au lieu d'une somme.
- **La direction du vent et des rafales d'une zone météo publique** est la direction moyenne des stations, quel que soit le calcul utilisé par la zone, et chaque station compte selon la force de son vent. Les stations qui indiquent -1 ou exactement 359° sont écartées de la direction : Netatmo envoie ces valeurs pour un anémomètre sans direction. L'intégration native fait la moyenne des degrés comme de simples nombres.
- **Pression en hPa** au lieu de mbar ; les valeurs sont les mêmes et les statistiques existantes se poursuivent.
