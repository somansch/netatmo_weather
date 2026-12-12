---
title: "L'éditeur visuel"
description: "Tous les réglages de l'éditeur visuel de la carte."
---

![L'éditeur visuel de la carte : les panneaux Paramètres et Mise en page, Mise en page ouvert sur l'onglet Couleurs et polices avec une ligne par texte de la carte et les champs de couleur et de police des libellés des mesures](../../../assets/docs/netatmo-weather-card-editor.jpg)

L'éditeur est celui des cartes [Annuals](https://github.com/somansch/annuals), [TomTom](https://github.com/somansch/tomtom), [Market Ticker Ultra](https://github.com/somansch/market_ticker_ultra) et [Tibber Bridge](https://github.com/somansch/tibberbridge), avec la même liberté : ce que la carte affiche et la façon dont chacun de ses éléments est dessiné - couleur, police, taille, symbole, arrière-plan - se règle dans l'éditeur visuel, sans YAML et sans card-mod. Deux panneaux, de deux et trois onglets. Chaque champ porte un **i** qui le décrit, et l'éditeur n'écrit que ce qui diffère de la valeur par défaut : une carte entièrement configurée dans l'interface reste donc courte en YAML.

**Paramètres**

- **Général** - la station, le format, le symbole Netatmo (et si un appui dessus ouvre Netatmo), le titre, le sous-titre et la pastille d'état, chacun avec son interrupteur, et l'action à l'appui.
- **Contenu** - seulement ce que dessine le format choisi : les parties du parcours, chaque appareil avec son interrupteur et sa place dans l'ordre, les blocs sous les dessins (infos complémentaires, noms et états, mesures, tuiles d'état, graphiques de la batterie avec la durée de leur historique, détails), les seuils et les textes d'état.

**Mise en page**

- **Général** - l'arrière-plan de la carte, sous forme de couleur ou d'une image à vous, et les couleurs pour tout va bien, avertissement, problème et inconnu dans lesquelles chaque état est dessiné.
- **Couleurs et polices** - une ligne par texte de la carte, du titre aux axes du graphique de la batterie. Une ligne s'ouvre sur sa couleur, sa taille de police, le gras, l'italique, les capitales, le soulignement et l'espacement des lettres.
- **Symboles** - le symbole Netatmo, les symboles du parcours (Internet, Wi-Fi, liaison radio, batterie) avec un symbole, une couleur et une taille par état, la ligne de liaison avec son épaisseur et son opacité, et la taille du dessin de chaque appareil.

Quatre cartes dont seuls les réglages de Mise en page ont été modifiés - une couleur et une image d'arrière-plan, des couleurs d'état, un style de police par texte, d'autres symboles et une ligne de liaison plus épaisse :

![La carte restylée dans l'éditeur visuel : un arrière-plan bleu foncé, avec une image derrière sur la carte Appareil, le titre en capitales espacées, des mesures principales jaunes, des titres soulignés, d'autres symboles pour les appareils et le signal, et une ligne de liaison épaisse bleu clair](../../../assets/docs/netatmo-weather-card-custom.jpg)
