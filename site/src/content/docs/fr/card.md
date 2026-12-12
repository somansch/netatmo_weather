---
title: "Carte de tableau de bord"
description: "La carte fournie avec l'intégration : ce qu'elle affiche, ses formats et ses seuils."
---

![La carte Netatmo Weather Station dans ses trois formats : Minimal, une ligne de symboles colorés avec les niveaux de batterie, Appareil, avec la station et ses quatre modules côte à côte, leurs mesures et un bloc de détails, et Parcours, avec le chemin d'Internet à chaque module en passant par la station, les signaux radio, les batteries et les tuiles d'état](../../../assets/docs/netatmo-weather-card-overview.jpg)

L'intégration apporte sa propre carte, **Netatmo Weather Station**. Elle s'enregistre d'elle-même ; choisissez-la dans le sélecteur de cartes ou utilisez `type: custom:netatmo-weather-card`, et Home Assistant la propose quand vous ajoutez une entité de l'intégration à un tableau de bord. Tout se règle dans [l'éditeur visuel](../card-editor/), sans YAML et sans card-mod.

La carte montre le chemin que prennent les données et ce que mesurent les appareils :

- **Connexion :** si Netatmo fournit les données, le signal Wi-Fi de la station et le signal radio de chaque module, colorés selon l'état.
- **Dépendances :** les modules dépendent de la station. Tant que la station est injoignable, ses modules sont dessinés comme inconnus et non comme en bon état.
- **Batteries :** un symbole de batterie avec le pourcentage pour chaque module et, sur demande, l'évolution de la batterie d'après les statistiques à long terme.
- **Mesures :** une tuile par appareil - la température avec sa tendance, l'humidité, le CO₂, la pression et le bruit pour la station, les températures minimale et maximale pour le module extérieur, la pluie d'aujourd'hui et de la dernière heure, le vent avec sa direction et les rafales.
- **Pastille d'état :** une ligne qui dit ce qui ne va pas, le problème le plus important en premier. Ses textes peuvent être modifiés.

Il y a trois formats : **Parcours** (Internet, Wi-Fi, station et une branche par module), **Appareil** (les appareils côte à côte, dessinés plus grands) et **Minimal** (une ligne de symboles colorés). Les tuiles d'état, les graphiques de la batterie et un bloc de détails peuvent être activés sous les dessins. Chaque appareil a son propre interrupteur et peut être monté ou descendu dans l'ordre, chaque valeur ouvre son entité, et les couleurs, les polices et les symboles se modifient sous Mise en page.

Les seuils d'après lesquels la carte évalue sont des réglages de la carte (Paramètres → Contenu → Seuils). Les valeurs par défaut : Wi-Fi faible en dessous de -71 dBm et critique en dessous de -86 dBm, signal radio faible en dessous de -80 dBm et critique en dessous de -90 dBm, batterie faible en dessous de 20 % et critique en dessous de 10 %.

La barre de titre affiche le logo Netatmo ; sous Mise en page → Symboles, il peut être remplacé par une icône MDI ou par une image à vous. Quand le titre et le sous-titre sont tous deux masqués, la barre de titre disparaît et l'état se place en haut à droite du dessin.
