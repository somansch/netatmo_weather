---
title: "Abfragen"
description: "Wie oft die Station, ihre Module und die öffentlichen Wettergebiete gefragt werden."
---

Die Station und ihre Module melden nicht auf dieselbe Weise, deshalb werden sie getrennt gefragt. **Konfigurieren → Abfragen und Webhook der Station** hat zwei Intervalle:

| Einstellung | Was sie liest | Vorgabe | Bereich |
|---|---|---|---|
| **Station (Live-Werte)** | Was die Station selbst gerade misst: Temperatur, Luftfeuchtigkeit, CO₂, Lärm und absoluter Luftdruck | 2 Minuten | 0 bis 60 Minuten, 0 schaltet sie ab |
| **Module und alle übrigen Werte** | Alles andere: die Module, Regensummen, die tiefsten und höchsten Werte des Tages, Trends, Batterien, der Luftdruck auf Meereshöhe | 10 Minuten | 10 bis 60 Minuten |

Die Module geben ihre Messungen alle zehn Minuten an die Station, dazwischen gibt es also nichts Neueres zu erfragen. Die Station sagt, wann sie sie zuletzt an Netatmo geschickt hat, und die Integration fragt kurz nach dem Zeitpunkt, zu dem die nächsten fällig sind, statt in einem festen Intervall. Sind sie noch nicht da, fragt sie nach einer, zwei, fünf und dann alle zehn Minuten erneut.

**Konfigurieren → Aktualisierungsintervall der Gebiete** ändert, wie oft jedes [öffentliche Wettergebiet](../public-weather/) gefragt wird, zwischen 2 und 60 Minuten.

Beide Formulare zeigen, zu wie vielen Abfragen pro Stunde die Einstellungen führen. Die Integration plant mit 100 Abfragen pro Stunde: Mit den Vorgaben braucht die Station 36 davon, und das kürzeste Intervall der Gebiete steigt mit ihrer Zahl, damit alles hineinpasst. Darüber hört sie nicht von selbst auf – siehe [Wenn Netatmo nicht antwortet](../outages/). Der Diagnosesensor **API-Abfragen in der letzten Stunde** zählt, was wirklich gesendet wurde, auch über einen Neustart hinweg.
