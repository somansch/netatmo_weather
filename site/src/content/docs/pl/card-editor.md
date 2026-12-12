---
title: "Edytor wizualny"
description: "Wszystkie ustawienia edytora wizualnego karty."
---

![Edytor wizualny karty: panele Ustawienia i Układ, panel Układ otwarty na karcie Kolory i czcionki z jednym wierszem na każdy tekst karty oraz polami koloru i czcionki etykiet pomiarów](../../../assets/docs/netatmo-weather-card-editor.jpg)

To ten sam edytor, który mają karty [Annuals](https://github.com/somansch/annuals), [TomTom](https://github.com/somansch/tomtom), [Market Ticker Ultra](https://github.com/somansch/market_ticker_ultra) i [Tibber Bridge](https://github.com/somansch/tibberbridge), z tą samą swobodą: to, co karta pokazuje i jak rysowany jest każdy jej element – kolor, czcionka, rozmiar, symbol, tło – ustawia się w edytorze wizualnym, bez YAML i bez card-mod. Dwa panele, z dwiema i trzema kartami. Każde pole ma **i** z opisem, a edytor zapisuje tylko to, co różni się od ustawień domyślnych, więc karta skonfigurowana w całości w interfejsie pozostaje w YAML krótka.

**Ustawienia**

- **Ogólne** – stacja, format, symbol Netatmo (i to, czy kliknięcie go otwiera Netatmo), tytuł, podtytuł i plakietka stanu, każde z własnym przełącznikiem, oraz zachowanie po kliknięciu.
- **Zawartość** – tylko to, co rysuje wybrany format: części trasy, każde urządzenie z własnym przełącznikiem i miejscem w kolejności, bloki pod rysunkami (dodatkowe dane, nazwy i stany, pomiary, kafelki stanu, wykresy baterii z długością ich przebiegu, szczegóły), progi i teksty stanu.

**Układ**

- **Ogólne** – tło karty jako kolor lub własny obraz oraz kolory dla stanów „wszystko w porządku”, „ostrzeżenie”, „problem” i „nieznany”, którymi rysowany jest każdy stan.
- **Kolory i czcionki** – jeden wiersz na każdy tekst karty, od tytułu po osie wykresu baterii. Wiersz rozwija się do koloru, rozmiaru czcionki, pogrubienia, kursywy, wielkich liter, podkreślenia i odstępów między literami.
- **Symbole** – symbol Netatmo, symbole trasy (internet, Wi-Fi, łącze radiowe, bateria) z symbolem, kolorem i rozmiarem dla każdego stanu, linia połączenia z jej grubością i przezroczystością oraz rozmiar rysunku każdego urządzenia.

Cztery karty, w których zmieniono wyłącznie ustawienia z panelu Układ – kolor tła i obraz, kolory stanu, wygląd czcionki każdego tekstu, inne symbole i grubszą linię połączenia:

![Karta przerobiona w edytorze wizualnym: ciemnoniebieskie tło, na karcie w formacie Urządzenie z obrazem w tle, tytuł rozstrzelonymi wielkimi literami, żółte główne pomiary, podkreślone nagłówki, inne symbole urządzeń i sygnału oraz gruba jasnoniebieska linia połączenia](../../../assets/docs/netatmo-weather-card-custom.jpg)
