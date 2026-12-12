---
title: "Żądania"
description: "Jak często odpytywane są stacja, jej moduły i publiczne obszary pogodowe."
---

Stacja i jej moduły nie raportują w ten sam sposób, więc są odpytywane osobno. **Konfiguruj → Żądania i webhook stacji** ma dwa interwały:

| Ustawienie | Co odczytuje | Domyślnie | Zakres |
|---|---|---|---|
| **Stacja (wartości bieżące)** | To, co sama stacja właśnie mierzy: temperaturę, wilgotność, CO₂, hałas i ciśnienie bezwzględne | 2 minuty | od 0 do 60 minut, 0 wyłącza to odpytywanie |
| **Moduły i wszystkie pozostałe wartości** | Całą resztę: moduły, sumy opadów, najniższe i najwyższe wartości dnia, trendy, baterie, ciśnienie na poziomie morza | 10 minut | od 10 do 60 minut |

Moduły przekazują pomiary stacji co dziesięć minut, więc w międzyczasie nie ma nic nowszego, o co można by zapytać. Stacja podaje, kiedy ostatnio wysłała je do Netatmo, a integracja pyta krótko po terminie następnych, a nie w stałym interwale. Gdy jeszcze ich nie ma, pyta ponownie po jednej, dwóch i pięciu minutach, a potem co dziesięć minut.

**Konfiguruj → Interwał aktualizacji obszarów** zmienia to, jak często odpytywany jest każdy [publiczny obszar pogodowy](../public-weather/), w zakresie od 2 do 60 minut.

Oba formularze pokazują, ile żądań na godzinę wynika z ustawień. Integracja planuje 100 żądań na godzinę: przy ustawieniach domyślnych stacja potrzebuje 36 z nich, a najkrótszy interwał obszarów rośnie wraz z ich liczbą tak, żeby wszystko się zmieściło. Powyżej tej liczby integracja sama się nie zatrzymuje – zobacz [Gdy Netatmo nie odpowiada](../outages/). Sensor diagnostyczny **Żądania API w ostatniej godzinie** liczy to, co rzeczywiście wysłano, także po ponownym uruchomieniu.
