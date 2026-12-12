---
title: "Historique"
description: "Charger les heures que Netatmo possède et que Home Assistant n'a pas."
---

Netatmo conserve chaque heure qu'une station a mesurée. Après la configuration, l'intégration charge les heures pour lesquelles Home Assistant n'a pas de statistiques à long terme : la période avant l'intégration et les trous laissés par les pannes. Ensuite, chaque démarrage de Home Assistant récupère les heures qui ont manqué depuis, par exemple pendant que Home Assistant était arrêté. Les heures existantes ne sont jamais remplacées.

Cela couvre la température, l'humidité, le CO₂, la pression et le bruit, le pluviomètre et l'anémomètre ; les zones météo publiques ne sont pas chargées. Pour **Précipitations aujourd'hui**, un cumul courant, seule la période avant la première valeur de Home Assistant est chargée, et les sommes existantes sont relevées de ce qui est tombé avant, pour que la courbe se poursuive sans saut.

Le chargement tourne en arrière-plan et ne prend que ce que les requêtes régulières laissent disponible : il s'interrompt tant que 85 requêtes sont parties vers Netatmo au cours de la dernière heure, et les zones météo publiques sont interrogées moins souvent jusqu'à la fin de ce premier chargement. Plusieurs années prennent quelques heures, et il reprend après un redémarrage.
