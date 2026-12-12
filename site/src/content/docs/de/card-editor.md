---
title: "Der visuelle Editor"
description: "Alle Einstellungen im visuellen Editor der Karte."
---

![Der visuelle Editor der Karte: die Bereiche Einstellungen und Layout, Layout geöffnet auf dem Tab Farben und Schriften mit einer Zeile je Text der Karte und den Farb- und Schriftfeldern der Messwert-Beschriftungen](../../../assets/docs/netatmo-weather-card-editor.jpg)

Der Editor ist derselbe wie bei den Karten von [Annuals](https://github.com/somansch/annuals), [TomTom](https://github.com/somansch/tomtom), [Market Ticker Ultra](https://github.com/somansch/market_ticker_ultra) und [Tibber Bridge](https://github.com/somansch/tibberbridge), mit derselben Freiheit: Was die Karte zeigt und wie jedes ihrer Elemente gezeichnet wird – Farbe, Schrift, Größe, Symbol, Hintergrund –, wird im visuellen Editor eingestellt, ohne YAML und ohne card-mod. Zwei Bereiche mit zwei und drei Tabs. Jedes Feld trägt ein **i**, das es beschreibt, und der Editor schreibt nur, was von der Vorgabe abweicht; eine Karte, die ganz in der Oberfläche eingestellt wurde, bleibt in YAML also kurz.

**Einstellungen**

- **Allgemein** – die Station, das Format, das Netatmo-Symbol (und ob ein Tippen darauf Netatmo öffnet), der Titel, der Untertitel und die Status-Pille, jeweils mit eigenem Schalter, und das Verhalten beim Tippen.
- **Inhalt** – nur, was das gewählte Format zeichnet: die Teile der Strecke, jedes Gerät mit eigenem Schalter und seinem Platz in der Reihenfolge, die Blöcke unter den Zeichnungen (zusätzliche Werte, Namen und Zustände, Messwerte, Statuskacheln, Batteriegrafiken mit der Länge ihres Verlaufs, Details), die Schwellen und die Statustexte.

**Layout**

- **Allgemein** – der Kartenhintergrund als Farbe oder eigenes Bild, und die Farben für in Ordnung, Warnung, Problem und unbekannt, in denen jeder Zustand gezeichnet wird.
- **Farben und Schriften** – eine Zeile je Text der Karte, vom Titel bis zu den Achsen der Batteriegrafik. Eine Zeile öffnet sich zu Farbe, Schriftgröße, fett, kursiv, Großbuchstaben, unterstrichen und Zeichenabstand.
- **Symbole** – das Netatmo-Symbol, die Symbole der Strecke (Internet, WLAN, Funkverbindung, Batterie) mit Symbol, Farbe und Größe je Zustand, die Verbindungslinie mit Stärke und Deckkraft, und die Größe der Zeichnung jedes Geräts.

Vier Karten, bei denen nur Layout-Einstellungen geändert wurden – eine Hintergrundfarbe und ein Bild, Statusfarben, ein Schriftbild je Text, andere Symbole und eine dickere Verbindungslinie:

![Die Karte, im visuellen Editor umgestaltet: ein dunkelblauer Hintergrund, bei der Geräte-Karte mit einem Bild dahinter, der Titel in gesperrten Großbuchstaben, gelbe Hauptmesswerte, unterstrichene Überschriften, andere Symbole für die Geräte und das Signal, und eine dicke hellblaue Verbindungslinie](../../../assets/docs/netatmo-weather-card-custom.jpg)
