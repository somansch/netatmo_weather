---
title: "Przegląd"
description: "Co robi integracja Netatmo Weather Station dla Home Assistant, dla kogo jest i szybki start."
---

Integracja Home Assistant dla **stacji pogodowej Netatmo** i niczego więcej: stacji wewnętrznej, modułu zewnętrznego, deszczomierza, wiatromierza i dodatkowych modułów wewnętrznych, a do tego publicznych obszarów pogodowych. Loguje się przez twoją własną aplikację Netatmo, pyta samą stację o to, co właśnie mierzy, i ma własną kartę dashboardu.

Home Assistant ma już integrację Netatmo i wielu osobom ona w zupełności wystarcza. Ta jest dla ciebie, jeśli pasuje do ciebie któryś z tych punktów:

- **Chcesz mieć wartości wewnątrz szybciej niż co dziesięć minut.** Sama stacja jest co 2 minuty odpytywana o temperaturę, wilgotność, CO₂ i hałas, tak jak mierzy je w danej chwili. Wbudowana integracja odczytuje to, co stacja ostatnio zapisała w Netatmo, czyli dane sprzed nawet dziesięciu minut.
- **Twoje encje pogodowe co jakiś czas stają się niedostępne.** Usługa Netatmo ma krótkie awarie kilka razy dziennie. Tutaj ostatnie wartości zostają, następne żądanie przychodzi wcześniej, a encje stają się niedostępne dopiero po 90 minutach bez nowych danych.
- **Chcesz, żeby żądania były liczone tylko dla ciebie.** Integracja loguje się przez aplikację, którą tworzysz na dev.netatmo.com, a nie przez taką, którą współdzieli wiele instalacji. Ty ustalasz, jak często pyta, ona pokazuje, ile żądań na godzinę z tego wychodzi, i informuje, gdy Netatmo odrzuci któreś jako nadmiarowe.
- **Chcesz mieć lata, które twoja stacja już zmierzyła.** Integracja wczytuje z Netatmo godziny, dla których Home Assistant nie ma statystyk długoterminowych: czas sprzed Home Assistant i luki po awariach.
- **Chcesz więcej, niż pokazuje wbudowana integracja.** Ciśnienie bezwzględne, najniższa i najwyższa temperatura dnia wraz z czasem ich wystąpienia, napięcie baterii, siły sygnału w dBm, czas ostatniego pomiaru każdego urządzenia i to, kiedy je ostatnio widziano – a wszystko to włączone od początku.
- **Korzystasz z publicznych obszarów pogodowych i chcesz wiedzieć, na czym się opierają.** Liczą się tylko stacje wewnątrz okręgu, który narysujesz, pojedyncze stacje można wykluczyć, a sensory podają, na ilu stacjach opiera się wartość i ile czasu ma najstarszy pomiar.
- **Chcesz widzieć na pierwszy rzut oka, czy wszystko działa.** [Karta](card/) rysuje drogę, którą dane pokonują z internetu przez stację do każdego modułu, z siłami sygnału i bateriami.

Zostań przy wbudowanej integracji, jeśli używasz **termostatów, kamer, dzwonków lub innych produktów** Netatmo – ta integracja ich nie obsługuje – albo jeśli jej encje pogodowe robią wszystko, czego potrzebujesz. Obie mogą działać obok siebie: wbudowana dla pozostałych produktów, ta dla stacji pogodowej. Możesz [przejąć istniejące encje pogodowe](setup/#przejęcie-z-wbudowanej-integracji) z ich identyfikatorami encji, nazwami i historią, urządzenie po urządzeniu.

## Szybki start

1. **Utwórz aplikację Netatmo** na dev.netatmo.com – jeden raz, dwie minuty. Zobacz [Utwórz aplikację Netatmo](netatmo-app/).
2. **Zainstaluj** przez [Marketplace (HACS)](installation/#marketplace-hacs) albo [ręcznie](installation/#ręcznie), a następnie uruchom ponownie Home Assistant.
3. Przejdź do **Ustawienia → Urządzenia oraz usługi → Dodaj integrację** i wyszukaj „Netatmo Weather Station”. Wpisz identyfikator klienta i sekret klienta swojej aplikacji, a następnie zaloguj się w Netatmo.
4. Konfiguracja pokazuje każdą stację i każdy moduł, jedno po drugim: nadaj nazwę i wybierz, czy urządzenie [przejmuje](setup/#przejęcie-z-wbudowanej-integracji) encje, które ma już dla niego wbudowana integracja.
5. Wybierz, czy używać [webhooka](webhook/). Gotowe – historia zaczyna się wczytywać w tle.
6. Umieść ją na dashboardzie: **Dodaj kartę → Netatmo Weather Station** daje ci [kartę dostarczaną z integracją](card/).

To cała konfiguracja. Pozostałe strony opisują poszczególne części dokładniej.
