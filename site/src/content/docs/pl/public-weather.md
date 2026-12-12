---
title: "Publiczne obszary pogodowe"
description: "Obszary stacji publicznych i wykluczanie pojedynczych stacji."
---

**Konfiguruj** przy integracji dodaje, zmienia lub usuwa obszar: nazwa, okrąg na mapie i to, czy wartości stacji są uśredniane, czy używana jest najwyższa albo najniższa z nich. Zmiana obszaru przesuwa jego okrąg, zmienia jego rozmiar albo przełącza sposób obliczania; nazwa zostaje, bo encje są z nią powiązane.

Netatmo odpowiada także stacjami spoza obszaru, o który zapytano, w teście nawet o 2,5 km. Integracja używa tylko stacji wewnątrz ustawionego przez ciebie okręgu; dla obszaru przejętego z wbudowanej integracji – tych wewnątrz jego prostokąta.

**Opad dzisiaj** dla obszaru to wartość ze stacji, które pojawiają się i znikają, więc może spadać. Dlatego jest zwykłym pomiarem, a nie rosnącą sumą jak przy twoim własnym deszczomierzu, a **Trend opadu dzisiaj** mówi, czy od ostatniej odpowiedzi wartość wzrosła, spadła czy się nie zmieniła. Jeśli wbudowana integracja zapisywała ją jako sumę, po przejęciu Home Assistant pyta, co zrobić z tymi statystykami.

## Wykluczanie stacji

**Konfiguruj → Wyklucz stacje z obszaru** wyświetla każdą stację publiczną obszaru, zaczynając od najbliższej twojego domu, z jej odległością, miejscowością, temperaturą, informacją, czy ma deszczomierz lub wiatromierz, i wiekiem jej ostatniego pomiaru. Zaznaczone przez ciebie stacje przestają się liczyć. Sensory diagnostyczne obszaru pokazują, na ilu stacjach opierają się jego wartości i ile czasu ma najstarszy pomiar.
