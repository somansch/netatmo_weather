---
title: "Karta dashboardu"
description: "Karta dostarczana z integracją: co pokazuje, jej formaty i progi."
---

![Karta Netatmo Weather Station w trzech formatach: Minimalny jako jeden wiersz kolorowych symboli z poziomami baterii, Urządzenie ze stacją i jej czterema modułami obok siebie, ich pomiarami i blokiem szczegółów oraz Trasa z drogą z internetu przez stację do każdego modułu, sygnałami radiowymi, bateriami i kafelkami stanu](../../../assets/docs/netatmo-weather-card-overview.jpg)

Integracja ma własną kartę, **Netatmo Weather Station**. Karta rejestruje się sama; wybierz ją na liście kart albo użyj `type: custom:netatmo-weather-card`, a Home Assistant podpowiada ją, gdy dodajesz do dashboardu jedną z encji integracji. Wszystko ustawia się w [edytorze wizualnym](../card-editor/), bez YAML i bez card-mod.

Karta pokazuje drogę, którą pokonują dane, i to, co mierzą urządzenia:

- **Połączenie:** czy Netatmo dostarcza dane, sygnał Wi-Fi stacji i sygnał radiowy każdego modułu, w kolorze zależnym od stanu.
- **Zależności:** moduły zależą od stacji. Dopóki nie ma łączności ze stacją, jej moduły są rysowane jako nieznane, a nie jako sprawne.
- **Baterie:** symbol baterii z wartością procentową dla każdego modułu, a na życzenie przebieg baterii ze statystyk długoterminowych.
- **Pomiary:** jeden kafelek na urządzenie – temperatura z trendem, wilgotność, CO₂, ciśnienie i hałas dla stacji, najniższa i najwyższa temperatura dla modułu zewnętrznego, opad dzisiaj i w ostatniej godzinie, wiatr z kierunkiem i porywami.
- **Plakietka stanu:** jeden wiersz, który mówi, co nie działa, zaczynając od najważniejszego problemu. Jej teksty można zmienić.

Są trzy formaty: **Trasa** (internet, Wi-Fi, stacja i jedna gałąź na każdy moduł), **Urządzenie** (urządzenia obok siebie, narysowane większe) i **Minimalny** (jeden wiersz kolorowych symboli). Pod rysunkami można włączyć kafelki stanu, wykresy baterii i blok szczegółów. Każde urządzenie ma własny przełącznik i można je przesunąć w górę lub w dół w kolejności, każda wartość otwiera swoją encję, a kolory, czcionki i symbole można zmienić w panelu Układ.

Progi, według których karta ocenia stan, są ustawieniami karty (Ustawienia → Zawartość → Progi). Wartości domyślne: Wi-Fi słabe poniżej -71 dBm i krytyczne poniżej -86 dBm, sygnał radiowy słaby poniżej -80 dBm i krytyczny poniżej -90 dBm, bateria słaba poniżej 20% i krytyczna poniżej 10%.

Pasek tytułu pokazuje logo Netatmo; w sekcji Układ → Symbole można je zastąpić ikoną MDI lub własnym obrazem. Gdy tytuł i podtytuł są oba ukryte, pasek tytułu znika, a stan znajduje się w prawym górnym rogu rysunku.
