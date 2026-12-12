---
title: "Erstellte Entitäten"
description: "Die Entitäten jedes Geräts und die Unterschiede zur eingebauten Integration."
---

| Gerät | Entitäten |
|---|---|
| Wetterstation | Temperatur, tiefste und höchste Temperatur heute mit ihren Zeitpunkten, Luftfeuchtigkeit, Kohlendioxid, Lärm, atmosphärischer Druck, absoluter Luftdruck, Temperatur-Trend, Luftdruck-Trend, WLAN-Signalstärke, Konnektivität, CO₂-Kalibrierung, letzte Messung, zuletzt gesehen, eingerichtet, Webhook-Ereignisse, letztes Webhook-Ereignis, API-Abfragen in der letzten Stunde |
| Außenmodul | Temperatur, tiefste und höchste Temperatur heute mit ihren Zeitpunkten, Luftfeuchtigkeit, Temperatur-Trend, Batterie, Batteriespannung, HF-Signalstärke, Konnektivität, letzte Messung, zuletzt gesehen, eingerichtet |
| Regenmesser | Niederschlagsmenge aktuell (was die letzte Messung gezählt hat), Niederschlagsmenge letzte Stunde (die letzten 60 Minuten), Niederschlagsmenge heute (seit Mitternacht), Batterie, Batteriespannung, HF-Signalstärke, Konnektivität, letzte Messung, zuletzt gesehen, eingerichtet |
| Windmesser | Windrichtung, Windgeschwindigkeit, Böenrichtung, Böenstärke, stärkster Wind heute mit Winkel und Zeitpunkt, Batterie, Batteriespannung, HF-Signalstärke, Konnektivität, letzte Messung, zuletzt gesehen, eingerichtet |
| Zusätzliches Innenmodul | Temperatur, tiefste und höchste Temperatur heute mit ihren Zeitpunkten, Luftfeuchtigkeit, Kohlendioxid, Temperatur-Trend, Batterie, Batteriespannung, HF-Signalstärke, Konnektivität, letzte Messung, zuletzt gesehen, eingerichtet |
| Öffentliches Wettergebiet | Temperatur, Luftfeuchtigkeit, atmosphärischer Druck, Niederschlagsmenge aktuell, Niederschlagsmenge letzte Stunde, Niederschlagsmenge heute, Niederschlagsmenge heute Trend, Windrichtung, Windgeschwindigkeit, Böenrichtung, Böenstärke, Stationen, Stationen mit Regenmesser, Stationen mit Windmesser, älteste Messung |

Jede Entität ist von Anfang an aktiviert. WLAN- und HF-Signalstärke sind Signalstärken in dBm, Trends haben übersetzte Zustände, der Luftdruck wird in hPa angegeben, und die Firmware-Version steht am Gerät. Entitäten, die die eingebaute Integration deaktiviert angelegt hatte, werden bei der Übernahme aktiviert; die du selbst deaktiviert hast, bleiben deaktiviert.

## Unterschiede zur eingebauten Integration

- **Kein Erreichbarkeits-Sensor:** Der Binärsensor für die Konnektivität sagt dasselbe. Der Sensor der eingebauten Integration wird nicht übernommen.
- **Keine Wind- und Böenrichtung als Text:** Die Richtungssensoren in Grad zeigen die Himmelsrichtung selbst an.
- **Keine Koordinaten als Attribute** an den Entitäten.
- **Niederschlagsmenge letzte Stunde** ist eine einfache Messung in mm statt einer Summe, weil sie steigt und fällt. Statistiken, die die eingebaute Integration dafür aufgezeichnet hat, bleiben; ab der Übernahme enthalten sie einen Mittelwert statt einer Summe.
- **Wind- und Böenrichtung eines öffentlichen Wettergebiets** sind die mittlere Richtung der Stationen, gleich welche Berechnung das Gebiet verwendet, und jede Station zählt mit der Stärke ihres Winds. Stationen, die -1 oder genau 359° melden, bleiben bei der Richtung außen vor: Netatmo sendet diese Werte für einen Windmesser ohne Richtung. Die eingebaute Integration mittelt die Gradzahlen als einfache Zahlen.
- **Luftdruck in hPa** statt mbar; die Werte sind dieselben und bestehende Statistiken laufen weiter.
