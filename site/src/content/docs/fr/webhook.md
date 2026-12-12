---
title: "Webhook"
description: "Ce qu'apporte le webhook, ce qu'il lui faut et quand le désactiver."
---

Avec le webhook, Netatmo envoie de lui-même les nouvelles valeurs de la station à Home Assistant, en plus des [requêtes](../requests/). Un événement qui arrive en retard, avec des valeurs plus anciennes que celles affichées, est ignoré.

Netatmo doit pouvoir joindre votre Home Assistant depuis Internet en **https**. L'intégration utilise, dans cet ordre :

1. l'adresse de webhook de Home Assistant Link (anciennement Home Assistant Cloud), si vous avez un abonnement,
2. l'URL externe définie dans les réglages réseau de Home Assistant (**Settings → System → Network**).

Seul le chemin `/api/webhook/<ID aléatoire>` doit être joignable, sur l'un des ports que Netatmo appelle (80, 88, 443, 9443). Chaque événement est signé avec le secret client de votre application, et les événements dont la signature est fausse sont refusés. Sans adresse https publique, l'intégration fonctionne avec ses seules requêtes.

**Le désactiver.** Une application Netatmo n'a de place que pour quelques adresses de webhook. Si l'intégration Netatmo native gère d'autres appareils avec la même application Netatmo et a besoin du webhook, désactivez-le ici : à la dernière étape de la configuration, ou plus tard sous **Configurer → Requêtes et webhook de la station**. Le désactiver ne retire chez Netatmo que l'adresse de cette intégration ; les autres restent.

**Une place déjà prise.** Netatmo conserve une adresse de webhook jusqu'à ce qu'elle soit retirée. Si la place est occupée par l'adresse d'une installation antérieure, l'intégration la remplace par la sienne et le signale dans le journal. Le fichier de diagnostics à télécharger liste les hôtes que Netatmo détient pour votre application.

Deux capteurs de diagnostic de la station météo montrent ce qui arrive : **Événements webhook** compte les événements et **Dernier événement webhook** contient l'heure du plus récent. Tous deux se poursuivent après un redémarrage. Le fichier de diagnostics à télécharger ajoute l'état, les événements rejetés et les derniers événements reçus.
