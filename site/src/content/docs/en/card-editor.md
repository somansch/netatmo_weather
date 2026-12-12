---
title: "The visual editor"
description: "Every setting of the card's visual editor."
---

![The card's visual editor: the Settings and Layout panels, Layout open on the Colors and fonts tab with one line per text of the card and the color and font fields of the measurement labels](../../../assets/docs/netatmo-weather-card-editor.jpg)

The editor is the one the [Annuals](https://github.com/somansch/annuals), [TomTom](https://github.com/somansch/tomtom), [Market Ticker Ultra](https://github.com/somansch/market_ticker_ultra) and [Tibber Bridge](https://github.com/somansch/tibberbridge) cards have, with the same freedom: what the card shows and how every element of it is drawn - color, font, size, symbol, background - is set in the visual editor, no YAML and no card-mod required. Two panels, of two and three tabs. Every field carries an **i** describing it, and the editor writes only what differs from the default, so a card configured entirely in the interface stays short in YAML.

**Settings**

- **General** - the station, the format, the Netatmo symbol (and whether a tap on it opens Netatmo), the title, the subtitle and the status pill, each on its own switch, and the tap behavior.
- **Content** - only what the chosen format draws: the parts of the route, every device with its own switch and its place in the order, the blocks below the drawings (extra figures, names and states, measurements, status tiles, battery graphs with the length of their history, details), the thresholds, and the status texts.

**Layout**

- **General** - the card background as a color or an image of your own, and the colors for fine, warning, problem and unknown that every state is drawn in.
- **Colors and fonts** - one line per text of the card, from the title to the axes of the battery graph. A line opens to its color, font size, bold, italic, capitals, underline and letter spacing.
- **Symbols** - the Netatmo symbol, the symbols of the route (internet, Wi-Fi, radio link, battery) with a symbol, color and size per state, the connection line with its thickness and opacity, and the size of each device's drawing.

Four cards with nothing but Layout settings changed - a background color and image, status colors, a font look per text, other symbols and a thicker connection line:

![The card restyled in the visual editor: a dark blue background, on the Device card with an image behind it, the title in spaced capitals, yellow main measurements, underlined headings, other symbols for the devices and the signal, and a thick light-blue connection line](../../../assets/docs/netatmo-weather-card-custom.jpg)
