---
title: "Vizuální editor"
description: "Všechna nastavení vizuálního editoru karty."
---

![Vizuální editor karty: panely Nastavení a Rozvržení, Rozvržení otevřené na záložce Barvy a písma s jedním řádkem pro každý text karty a s poli pro barvu a písmo popisků měření](../../../assets/docs/netatmo-weather-card-editor.jpg)

Editor je stejný, jaký mají karty [Annuals](https://github.com/somansch/annuals), [TomTom](https://github.com/somansch/tomtom), [Market Ticker Ultra](https://github.com/somansch/market_ticker_ultra) a [Tibber Bridge](https://github.com/somansch/tibberbridge), a dává stejnou volnost: co karta zobrazuje a jak se kreslí každý její prvek - barva, písmo, velikost, symbol, pozadí - se nastavuje ve vizuálním editoru, bez YAML a bez card-mod. Dva panely, se dvěma a třemi záložkami. Každé pole má své **i**, které ho popisuje, a editor zapisuje jen to, co se liší od výchozího nastavení, takže karta nastavená celá v rozhraní zůstane v YAML krátká.

**Nastavení**

- **Obecné** - stanice, formát, symbol Netatmo (a zda klepnutí na něj otevře Netatmo), název, podtitul a stavový štítek, každý s vlastním přepínačem, a chování při klepnutí.
- **Obsah** - jen to, co kreslí zvolený formát: části trasy, každé zařízení s vlastním přepínačem a místem v pořadí, bloky pod kresbami (doplňující údaje, názvy a stavy, měření, stavové dlaždice, grafy baterie s délkou jejich historie, podrobnosti), prahy a stavové texty.

**Rozvržení**

- **Obecné** - pozadí karty jako barva nebo vlastní obrázek a barvy pro stavy vše v pořádku, varování, problém a neznámý, kterými se kreslí každý stav.
- **Barvy a písma** - jeden řádek pro každý text karty, od názvu po osy grafu baterie. Řádek se rozbalí na barvu, velikost písma, tučné, kurzívu, verzálky, podtržení a rozestup písmen.
- **Symboly** - symbol Netatmo, symboly trasy (internet, Wi-Fi, rádiové spojení, baterie) se symbolem, barvou a velikostí pro každý stav, spojovací čára s tloušťkou a průhledností a velikost kresby každého zařízení.

Čtyři karty, u kterých se změnila jen nastavení v panelu Rozvržení - barva a obrázek pozadí, stavové barvy, vzhled písma pro každý text, jiné symboly a silnější spojovací čára:

![Karta s novým vzhledem z vizuálního editoru: tmavě modré pozadí, u karty ve formátu Zařízení s obrázkem za ní, název verzálkami s rozestupem, žlutá hlavní měření, podtržené nadpisy, jiné symboly pro zařízení a signál a silná světle modrá spojovací čára](../../../assets/docs/netatmo-weather-card-custom.jpg)
