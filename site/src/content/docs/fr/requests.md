---
title: "Requêtes"
description: "À quelle fréquence la station, ses modules et les zones météo publiques sont interrogés."
---

La station et ses modules ne transmettent pas de la même façon ; ils sont donc interrogés séparément. **Configurer → Requêtes et webhook de la station** propose deux intervalles :

| Réglage | Ce qu'il lit | Par défaut | Plage |
|---|---|---|---|
| **Station (valeurs en direct)** | Ce que la station elle-même mesure à l'instant : température, humidité, CO₂, bruit et pression absolue | 2 minutes | 0 à 60 minutes, 0 le désactive |
| **Modules et toutes les autres valeurs** | Tout le reste : les modules, les cumuls de pluie, les valeurs minimales et maximales du jour, les tendances, les batteries, la pression au niveau de la mer | 10 minutes | 10 à 60 minutes |

Les modules transmettent leurs mesures à la station toutes les dix minutes ; il n'y a donc rien de plus récent à demander entre-temps. La station indique quand elle les a envoyées à Netatmo pour la dernière fois, et l'intégration interroge peu après le moment où les suivantes sont attendues, plutôt qu'à intervalle fixe. Si elles ne sont pas encore là, elle redemande au bout d'une, deux, cinq, puis toutes les dix minutes.

**Configurer → Intervalle de mise à jour des zones** modifie la fréquence à laquelle chaque [zone météo publique](../public-weather/) est interrogée, entre 2 et 60 minutes.

Les deux formulaires indiquent à combien de requêtes par heure mènent les réglages. L'intégration prévoit 100 requêtes par heure : avec les valeurs par défaut, la station en utilise 36, et l'intervalle le plus court des zones augmente avec leur nombre pour que tout tienne. Elle ne s'arrête pas d'elle-même au-delà - voir [Quand Netatmo ne répond pas](../outages/). Le capteur de diagnostic **Requêtes API de la dernière heure** compte ce qui a réellement été envoyé, y compris par-delà un redémarrage.
