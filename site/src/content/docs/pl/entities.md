---
title: "Tworzone encje"
description: "Encje każdego urządzenia i różnice względem wbudowanej integracji."
---

| Urządzenie | Encje |
|---|---|
| Stacja pogodowa | Temperatura, najniższa i najwyższa temperatura dzisiaj wraz z czasem ich wystąpienia, wilgotność, dwutlenek węgla, hałas, ciśnienie atmosferyczne, ciśnienie bezwzględne, trend temperatury, trend ciśnienia, siła sygnału Wi-Fi, łączność, kalibracja CO₂, ostatni pomiar, ostatnio widziano, skonfigurowano, zdarzenia webhooka, ostatnie zdarzenie webhooka, żądania API w ostatniej godzinie |
| Moduł zewnętrzny | Temperatura, najniższa i najwyższa temperatura dzisiaj wraz z czasem ich wystąpienia, wilgotność, trend temperatury, bateria, napięcie baterii, siła sygnału radiowego, łączność, ostatni pomiar, ostatnio widziano, skonfigurowano |
| Deszczomierz | Bieżący opad (to, co zliczył ostatni pomiar), opad w ostatniej godzinie (ostatnie 60 minut), opad dzisiaj (od północy), bateria, napięcie baterii, siła sygnału radiowego, łączność, ostatni pomiar, ostatnio widziano, skonfigurowano |
| Wiatromierz | Kierunek wiatru, prędkość wiatru, kierunek porywów, siła porywów, najsilniejszy wiatr dzisiaj z jego kierunkiem i czasem, bateria, napięcie baterii, siła sygnału radiowego, łączność, ostatni pomiar, ostatnio widziano, skonfigurowano |
| Dodatkowy moduł wewnętrzny | Temperatura, najniższa i najwyższa temperatura dzisiaj wraz z czasem ich wystąpienia, wilgotność, dwutlenek węgla, trend temperatury, bateria, napięcie baterii, siła sygnału radiowego, łączność, ostatni pomiar, ostatnio widziano, skonfigurowano |
| Publiczny obszar pogodowy | Temperatura, wilgotność, ciśnienie atmosferyczne, bieżący opad, opad w ostatniej godzinie, opad dzisiaj, trend opadu dzisiaj, kierunek wiatru, prędkość wiatru, kierunek porywów, siła porywów, stacje, stacje z deszczomierzem, stacje z wiatromierzem, najstarszy pomiar |

Każda encja jest domyślnie włączona. Siła sygnału Wi-Fi i siła sygnału radiowego są podawane w dBm, trendy mają przetłumaczone stany, ciśnienie jest podawane w hPa, a wersja oprogramowania jest widoczna przy urządzeniu. Encje, które wbudowana integracja utworzyła jako wyłączone, są włączane przy przejęciu; te, które wyłączono samodzielnie, pozostają wyłączone.

## Różnice względem wbudowanej integracji

- **Brak sensora osiągalności:** sensor binarny łączności mówi to samo. Sensor wbudowanej integracji nie jest przejmowany.
- **Brak kierunku wiatru i porywów jako tekstu:** sensory kierunku w stopniach same pokazują kierunek geograficzny.
- **Brak współrzędnych jako atrybutów** encji.
- **Opad w ostatniej godzinie** jest zwykłym pomiarem w mm, a nie sumą, bo rośnie i spada. Statystyki, które zapisała dla niego wbudowana integracja, zostają; od przejęcia zawierają średnią zamiast sumy.
- **Kierunek wiatru i porywów publicznego obszaru pogodowego** to średni kierunek ze stacji, niezależnie od sposobu obliczania wybranego dla obszaru, a każda stacja liczy się według siły swojego wiatru. Stacje, które podają -1 lub dokładnie 359°, są pomijane przy kierunku: Netatmo wysyła te wartości dla wiatromierza bez kierunku. Wbudowana integracja uśrednia stopnie jak zwykłe liczby.
- **Ciśnienie w hPa** zamiast w mbar; wartości są takie same, a istniejące statystyki są kontynuowane.
