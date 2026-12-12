---
title: "Wenn Netatmo nicht antwortet"
description: "Kurze Ausfälle, zu viele Abfragen und eine abgelaufene Anmeldung."
---

- **Kurze Ausfälle.** Netatmo weist mehrmals am Tag einzelne Abfragen ab. Die letzten Werte bleiben stehen, die nächste Abfrage kommt nach zwei Minuten, und Entitäten werden erst nach 90 Minuten ohne neue Daten nicht verfügbar.
- **Zu viele Abfragen.** Lehnt Netatmo eine Abfrage als eine zu viel ab (HTTP 429 oder sein Fehlercode 26), sagen das eine Warnung im Protokoll und eine **Benachrichtigung**, mit der Antwort von Netatmo und der Zahl der Abfragen der letzten 60 Minuten. Die nächste Abfrage kommt dann nach 30 Minuten oder nach der Zeit, die Netatmo nennt. Längere Intervalle unter **Konfigurieren** senken die Zahl.
- **Eine Anmeldung, die Netatmo nicht mehr annimmt.** Home Assistant bittet dich, dich erneut anzumelden.
