---
title: "Zones météo publiques"
description: "Des zones de stations publiques, et l'exclusion de stations isolées."
---

**Configurer**, sur l'intégration, ajoute, modifie ou supprime une zone : un nom, un cercle sur la carte, et le choix entre la moyenne des valeurs des stations, la plus élevée ou la plus basse. Modifier une zone déplace ou redimensionne son cercle, ou change le calcul ; le nom reste, car les entités y sont liées.

Netatmo répond aussi avec des stations situées hors de la zone demandée, jusqu'à 2,5 km lors d'un test. L'intégration n'utilise que les stations situées dans le cercle que vous définissez ; pour une zone reprise de l'intégration native, celles situées dans son rectangle.

**Précipitations aujourd'hui** d'une zone est une valeur calculée sur des stations qui vont et viennent ; elle peut donc baisser. C'est pourquoi il s'agit d'une simple mesure, et non d'un cumul croissant comme sur votre propre pluviomètre, et **Tendance des précipitations aujourd'hui** indique si elle a monté, baissé ou n'a pas bougé depuis la dernière réponse. Si l'intégration native l'a enregistrée comme un cumul, Home Assistant demande après une reprise ce qu'il faut faire de ces statistiques.

## Exclure des stations

**Configurer → Exclure des stations d'une zone** liste chaque station publique d'une zone, de la plus proche de votre domicile à la plus éloignée, avec sa distance, son lieu, sa température, la présence d'un pluviomètre ou d'un anémomètre, et l'âge de sa dernière mesure. Les stations que vous cochez ne comptent plus. Les capteurs de diagnostic de la zone indiquent sur combien de stations reposent ses valeurs et de quand date la mesure la plus ancienne.
