---
title: "Konfiguracja"
description: "Dodawanie integracji, nazywanie urządzeń i przejęcie z wbudowanej integracji."
---

1. **Ustawienia → Urządzenia oraz usługi → Dodaj integrację → Netatmo Weather Station.**
2. Wpisz identyfikator klienta i sekret klienta swojej aplikacji, a następnie zaloguj się w Netatmo.
3. Konfiguracja pokazuje potem każdą stację i każdy moduł, jedno po drugim. Każde urządzenie ma nazwę taką jak w aplikacji Netatmo; jeśli chcesz, zmień ją w tym miejscu. Staje się ona nazwą urządzenia i początkiem nazw jego encji.
4. Ostatni krok pyta, czy używać [webhooka](../webhook/).

## Przejęcie z wbudowanej integracji

Jeśli wbudowana integracja Netatmo jest skonfigurowana, konfiguracja pyta przy każdym urządzeniu, co ma się stać z jego istniejącymi encjami:

- **Przejmij:** encje zachowują identyfikatory encji, nazwy, obszary, ustawienia i historię. Urządzenie dostaje nazwę z konfiguracji.
- **Utwórz nowe:** urządzenie dostaje nowe encje z identyfikatorami encji utworzonymi z jego nowej nazwy. Stare zostają przy wbudowanej integracji.

Publiczne obszary pogodowe wbudowanej integracji można przejąć w ten sam sposób.

Home Assistant przekazuje tylko encje, które nie są uruchomione, dlatego wbudowana integracja zostaje w tym celu **wyłączona** – nie usunięta. Jeśli obsługuje też inne produkty Netatmo, przestają one działać, dopóki nie włączysz jej ponownie. Ponowne włączenie przywraca jej własne encje pogodowe pod nowymi identyfikatorami encji; wyłącz je tam.
