---
title: "Dashboard-Karte"
description: "Die Karte, die die Integration mitbringt: was sie zeigt, ihre Formate und Schwellen."
---

![Die Karte Netatmo Weather Station in ihren drei Formaten: Minimal als eine Zeile farbiger Symbole mit den Batterieständen, Gerät mit der Station und ihren Modulen nebeneinander, Strecke mit dem Weg der Daten vom Internet über die Station zu jedem Modul](../../../assets/docs/netatmo-weather-card-overview.jpg)

Die Integration bringt ihre eigene Karte mit, **Netatmo Weather Station**. Sie meldet sich selbst an; wähle sie in der Kartenauswahl oder verwende `type: custom:netatmo-weather-card`, und Home Assistant schlägt sie vor, wenn du eine Entität der Integration auf ein Dashboard legst. Alles wird im [visuellen Editor](../card-editor/) eingestellt, ohne YAML und ohne card-mod.

Die Karte zeigt den Weg der Daten und was die Geräte messen:

- **Verbindung:** ob Netatmo liefert, das WLAN-Signal der Station und das Funksignal jedes Moduls, nach Zustand eingefärbt.
- **Abhängigkeiten:** Die Module hängen an der Station. Solange die Station nicht erreichbar ist, werden ihre Module als unbekannt gezeichnet statt als in Ordnung.
- **Batterien:** ein Batteriesymbol mit dem Prozentwert für jedes Modul, und auf Wunsch der Verlauf der Batterie aus der Langzeitstatistik.
- **Messwerte:** eine Kachel je Gerät – Temperatur mit Trend, Luftfeuchtigkeit, CO₂, Luftdruck und Lärm für die Station, tiefste und höchste Temperatur für das Außenmodul, Regen heute und in der letzten Stunde, Wind mit Richtung und Böen.
- **Status-Pille:** eine Zeile, die sagt, was nicht stimmt, das wichtigste Problem zuerst. Ihre Texte lassen sich ändern.

Es gibt drei Formate: **Strecke** (Internet, WLAN, Station und ein Zweig je Modul), **Gerät** (die Geräte nebeneinander, größer gezeichnet) und **Minimal** (eine Zeile farbiger Symbole). Statuskacheln, die Batteriegrafiken und ein Detailblock lassen sich unter den Zeichnungen einschalten. Jedes Gerät hat seinen eigenen Schalter und lässt sich in der Reihenfolge nach oben oder unten schieben, jeder Wert öffnet seine Entität, und Farben, Schriften und Symbole lassen sich unter Layout ändern.

Die Schwellen, nach denen die Karte bewertet, sind Einstellungen der Karte (Einstellungen → Inhalt → Schwellen). Die Vorgaben: WLAN schwach unter -71 dBm und kritisch unter -86 dBm, Funksignal schwach unter -80 dBm und kritisch unter -90 dBm, Batterie schwach unter 20 % und kritisch unter 10 %.

Die Titelzeile zeigt das Netatmo-Logo; unter Layout → Symbole lässt es sich durch ein MDI-Symbol oder ein eigenes Bild ersetzen. Sind Titel und Untertitel beide ausgeblendet, entfällt die Titelzeile, und der Status sitzt oben rechts in der Zeichnung.
