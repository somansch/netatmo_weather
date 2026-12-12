---
title: "Instalacja"
description: "Instalacja integracji przez Marketplace (HACS) lub ręcznie."
---

Wymaga Home Assistant **2026.9** lub nowszego oraz [własnej aplikacji Netatmo](../netatmo-app/).

## Co dostajesz

Dwie rzeczy w jednym pobraniu:

- Samą **integrację**.
- **[Kartę dashboardu](../card/)**. Integracja sama ją udostępnia i przekazuje każdemu dashboardowi, więc nie trzeba kopiować żadnego pliku do `www` ani rejestrować żadnego zasobu.
  Po pierwszej instalacji wczytaj raz stronę dashboardu – strona, która jest już otwarta, nie ma jeszcze nic z karty. Od tej pory aktualizacja sama dociera do każdej otwartej strony: po ponownym uruchomieniu Home Assistant karta sprawdza, która wersja jest udostępniana, i przejmuje nową na miejscu, bez ponownego wczytywania i bez czyszczenia pamięci podręcznej.

## Marketplace (HACS)

Zalecany sposób. Dopóki Netatmo Weather Station nie znajdzie się na domyślnej liście Marketplace, dodaj ją jako niestandardowe repozytorium:

[![Otwórz repozytorium Marketplace w My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)

1. Kliknij przycisk powyżej – albo otwórz Marketplace (HACS) w Home Assistant, wybierz z menu trzech kropek niestandardowe repozytoria (**Custom repositories**) i dodaj `https://github.com/somansch/netatmo_weather` jako integrację (**Integration**)
2. Wyszukaj „Netatmo Weather Station” i kliknij przycisk pobierania (**Download**)
3. Uruchom ponownie Home Assistant

## Ręcznie

Pobierz `netatmo_weather.zip` z [najnowszego wydania](https://github.com/somansch/netatmo_weather/releases/latest) i rozpakuj go do `config/custom_components/netatmo_weather`:

```bash
mkdir -p custom_components/netatmo_weather
cd custom_components/netatmo_weather
wget https://github.com/somansch/netatmo_weather/releases/latest/download/netatmo_weather.zip
unzip netatmo_weather.zip
rm netatmo_weather.zip
```
