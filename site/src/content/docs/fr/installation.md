---
title: "Installation"
description: "Installer l'intégration via le Marketplace (HACS) ou à la main."
---

Nécessite Home Assistant **2026.9** ou plus récent, et une [application Netatmo à vous](../netatmo-app/).

## Ce que vous obtenez

Deux choses, en un seul téléchargement :

- L'**intégration** elle-même.
- La **[carte de tableau de bord](../card/)**. Elle est servie par l'intégration et remise à chaque tableau de bord : il n'y a donc aucun fichier à copier dans `www` ni aucune ressource à enregistrer.
  Après la première installation, rechargez une fois la page du tableau de bord - une page déjà ouverte ne contient encore rien de la carte. Ensuite, une mise à jour atteint d'elle-même chaque page ouverte : après le redémarrage de Home Assistant, la carte vérifie quelle version est servie et adopte la nouvelle sur place, sans rechargement et sans cache à vider.

## Marketplace (HACS)

La méthode recommandée. Tant que Netatmo Weather Station n'est pas dans la liste par défaut du Marketplace, ajoutez-la comme dépôt personnalisé :

[![Ouvrir le dépôt du Marketplace dans My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)

1. Cliquez sur le bouton ci-dessus - ou ouvrez le Marketplace (HACS) dans Home Assistant, choisissez les dépôts personnalisés (**Custom repositories**) dans le menu aux trois points, et ajoutez `https://github.com/somansch/netatmo_weather` comme intégration (**Integration**)
2. Recherchez « Netatmo Weather Station » et cliquez sur le bouton de téléchargement (**Download**)
3. Redémarrez Home Assistant

## Installation manuelle

Téléchargez `netatmo_weather.zip` depuis la [dernière version](https://github.com/somansch/netatmo_weather/releases/latest) et extrayez-le dans `config/custom_components/netatmo_weather` :

```bash
mkdir -p custom_components/netatmo_weather
cd custom_components/netatmo_weather
wget https://github.com/somansch/netatmo_weather/releases/latest/download/netatmo_weather.zip
unzip netatmo_weather.zip
rm netatmo_weather.zip
```
