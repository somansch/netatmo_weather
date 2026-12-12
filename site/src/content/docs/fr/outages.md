---
title: "Quand Netatmo ne répond pas"
description: "Pannes brèves, trop de requêtes et connexion expirée."
---

- **Pannes brèves.** Netatmo rejette des requêtes isolées plusieurs fois par jour. Les dernières valeurs restent, la requête suivante arrive au bout de deux minutes, et les entités ne deviennent indisponibles qu'après 90 minutes sans nouvelles données.
- **Trop de requêtes.** Quand Netatmo refuse une requête parce qu'elle est de trop (HTTP 429, ou son code d'erreur 26), un avertissement dans le journal et une **notification** le signalent, avec la réponse de Netatmo et le nombre de requêtes des 60 dernières minutes. La requête suivante arrive alors au bout de 30 minutes, ou après le délai indiqué par Netatmo. Des intervalles plus longs sous **Configurer** font baisser ce nombre.
- **Une connexion que Netatmo n'accepte plus.** Home Assistant vous demande de vous reconnecter.
