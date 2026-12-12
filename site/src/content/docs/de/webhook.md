---
title: "Webhook"
description: "Was der Webhook bringt, was er braucht und wann man ihn abschaltet."
---

Mit dem Webhook schickt Netatmo neue Werte der Station von sich aus an Home Assistant, zusätzlich zu den [Abfragen](../requests/). Ein Ereignis, das verspätet ankommt und ältere Werte trägt als die angezeigten, wird ignoriert.

Netatmo muss dein Home Assistant aus dem Internet über **https** erreichen. Die Integration verwendet, in dieser Reihenfolge:

1. die Webhook-Adresse von Home Assistant Link (früher Home Assistant Cloud), wenn du ein Abonnement hast,
2. die externe URL aus **Einstellungen → System → Netzwerk**.

Erreichbar sein muss nur der Pfad `/api/webhook/<zufällige ID>`, auf einem der Ports, die Netatmo anruft (80, 88, 443, 9443). Jedes Ereignis ist mit dem Client-Secret deiner App signiert, und Ereignisse mit falscher Signatur werden abgewiesen. Ohne öffentliche https-Adresse arbeitet die Integration allein mit ihren Abfragen.

**Abschalten.** Eine Netatmo-App hat nur Platz für wenige Webhook-Adressen. Bedient die eingebaute Netatmo-Integration mit derselben Netatmo-App andere Geräte und braucht den Webhook, schalte ihn hier ab: im letzten Schritt der Einrichtung oder später unter **Konfigurieren → Abfragen und Webhook der Station**. Das Abschalten nimmt bei Netatmo nur die Adresse dieser Integration zurück; die anderen bleiben.

**Ein verbrauchter Platz.** Netatmo behält eine Webhook-Adresse, bis sie zurückgenommen wird. Ist der Platz durch die Adresse einer früheren Installation verbraucht, ersetzt die Integration sie durch ihre eigene und schreibt das ins Protokoll. Der Diagnose-Download listet die Hosts, die Netatmo für deine App führt.

Zwei Diagnosesensoren an der Wetterstation zeigen, was ankommt: **Webhook-Ereignisse** zählt die Ereignisse und **Letztes Webhook-Ereignis** hält den Zeitpunkt des jüngsten. Beide laufen nach einem Neustart weiter. Der Diagnose-Download ergänzt den Status, die abgewiesenen Ereignisse und die zuletzt empfangenen.
