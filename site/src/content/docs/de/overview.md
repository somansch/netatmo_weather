---
title: "Überblick"
description: "Was die Integration Netatmo Weather Station für Home Assistant kann, für wen sie gedacht ist, und der Schnellstart."
---

Eine Home-Assistant-Integration für die **Netatmo-Wetterstation** und sonst nichts: die Innenstation, das Außenmodul, der Regenmesser, der Windmesser und zusätzliche Innenmodule, dazu öffentliche Wettergebiete. Sie meldet sich mit einer eigenen Netatmo-App an, fragt die Station selbst nach dem, was sie gerade misst, und bringt eine Dashboard-Karte mit.

Home Assistant hat bereits eine Netatmo-Integration, und vielen reicht sie. Diese hier ist für dich, wenn einer dieser Punkte zutrifft:

- **Du willst die Innenwerte öfter als alle zehn Minuten.** Die Station selbst wird alle 2 Minuten nach Temperatur, Luftfeuchtigkeit, CO₂ und Lärm gefragt, so wie sie sie in diesem Moment misst. Die eingebaute Integration liest, was die Station zuletzt bei Netatmo abgelegt hat, und das ist bis zu zehn Minuten alt.
- **Deine Wetter-Entitäten werden ab und zu nicht verfügbar.** Der Dienst von Netatmo hat mehrmals am Tag kurze Ausfälle. Hier bleiben die letzten Werte stehen, die nächste Abfrage kommt früher, und Entitäten werden erst nach 90 Minuten ohne neue Daten nicht verfügbar.
- **Du willst Abfragen, die nur für dich zählen.** Die Integration meldet sich mit einer App an, die du bei dev.netatmo.com anlegst, statt mit einer, die sich viele Installationen teilen. Du legst fest, wie oft sie fragt, sie zeigt, wie viele Abfragen pro Stunde das ergibt, und sie sagt dir, wenn Netatmo eine als zu viel ablehnt.
- **Du willst die Jahre, die deine Station schon gemessen hat.** Die Integration lädt die Stunden von Netatmo, für die Home Assistant keine Langzeitstatistik hat: die Zeit vor Home Assistant und Lücken durch Ausfälle.
- **Du willst mehr, als die eingebaute Integration zeigt.** Absoluter Luftdruck, die tiefste und höchste Temperatur des Tages mit ihren Zeitpunkten, Batteriespannung, Signalstärken in dBm, wann jedes Gerät zuletzt gemessen hat und zuletzt gesehen wurde, und alles von Anfang an aktiviert.
- **Du nutzt öffentliche Wettergebiete und willst wissen, worauf sie beruhen.** Es zählen nur die Stationen im Kreis, den du ziehst, einzelne Stationen lassen sich ausschließen, und Sensoren sagen, auf wie vielen Stationen ein Wert beruht und wie alt die älteste Messung ist.
- **Du willst auf einen Blick sehen, ob alles läuft.** Die [Karte](card/) zeichnet den Weg der Daten vom Internet über die Station zu jedem Modul, mit Signalstärken und Batterien.

Bleib bei der eingebauten Integration, wenn du **Thermostate, Kameras, Türklingeln oder andere Produkte** von Netatmo nutzt – diese Integration unterstützt sie nicht – oder wenn deren Wetter-Entitäten dir genügen. Beide können nebeneinander laufen: die eingebaute für die anderen Produkte, diese für die Wetterstation. Du kannst die [bestehenden Wetter-Entitäten übernehmen](setup/#übernahme-von-der-eingebauten-integration), mit ihren Entitäts-IDs, Namen und ihrem Verlauf, Gerät für Gerät.

## Schnellstart

1. **Lege eine Netatmo-App an** bei dev.netatmo.com – einmalig, zwei Minuten. Siehe [Netatmo-App anlegen](netatmo-app/).
2. **Installiere** die Integration über den [Marketplace (HACS) oder von Hand](installation/) und starte Home Assistant neu.
3. Gehe zu **Einstellungen → Geräte & Dienste → Integration hinzufügen** und suche nach „Netatmo Weather Station“. Trage die Client-ID und das Client-Secret deiner App ein und melde dich bei Netatmo an.
4. Die Einrichtung zeigt jede Station und jedes Modul nacheinander: Gib dem Gerät einen Namen und wähle, ob es die Entitäten [übernimmt](setup/#übernahme-von-der-eingebauten-integration), die die eingebaute Integration schon dafür hat.
5. Wähle, ob der [Webhook](webhook/) verwendet wird. Fertig – der Verlauf wird im Hintergrund geladen.
6. Lege sie auf ein Dashboard: **Karte hinzufügen → Netatmo Weather Station** gibt dir die [Karte, die die Integration mitbringt](card/).

Das ist die ganze Einrichtung. Die anderen Seiten behandeln die einzelnen Teile ausführlicher.
