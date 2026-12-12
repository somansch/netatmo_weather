---
title: "Verlauf"
description: "Die Stunden laden, die Netatmo hat und Home Assistant nicht."
---

Netatmo bewahrt jede Stunde auf, die eine Station gemessen hat. Nach der Einrichtung lädt die Integration die Stunden, für die Home Assistant keine Langzeitstatistik hat: die Zeit vor der Integration und Lücken durch Ausfälle. Danach holt jeder Start von Home Assistant die Stunden nach, die seitdem fehlen, zum Beispiel während Home Assistant aus war. Vorhandene Stunden werden nie ersetzt.

Das umfasst Temperatur, Luftfeuchtigkeit, CO₂, Luftdruck und Lärm, den Regenmesser und den Windmesser; öffentliche Wettergebiete werden nicht geladen. Für **Niederschlagsmenge heute**, eine laufende Summe, wird nur die Zeit vor dem ersten Wert von Home Assistant geladen, und die vorhandenen Summen werden um das angehoben, was davor gefallen ist, damit die Kurve ohne Sprung weiterläuft.

Das läuft im Hintergrund und nimmt nur, was die regulären Abfragen übrig lassen: Es pausiert, solange in der letzten Stunde 85 Abfragen an Netatmo gingen, und die öffentlichen Wettergebiete werden seltener gefragt, bis dieses erste Laden durch ist. Mehrere Jahre dauern ein paar Stunden, und nach einem Neustart geht es weiter.
