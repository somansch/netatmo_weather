---
title: "Установка"
description: "Установка интеграции через Marketplace (HACS) или вручную."
---

Требуется Home Assistant **2026.9** или новее и [собственное приложение Netatmo](../netatmo-app/).

## Что вы получаете

Две вещи в одной загрузке:

- Саму **интеграцию**.
- **[Карточку для панели](../card/)**. Интеграция сама отдаёт её и передаёт каждой панели, поэтому не нужно ни копировать файл в `www`, ни регистрировать ресурс.
  После первой установки один раз загрузите страницу панели заново — на уже открытой странице карточки ещё нет. Дальше обновление само доходит до каждой открытой страницы: после перезапуска Home Assistant карточка проверяет, какая версия отдаётся, и подхватывает новую на месте, без перезагрузки страницы и без очистки кэша.

## Marketplace (HACS)

Рекомендуемый способ. Пока Netatmo Weather Station нет в списке Marketplace по умолчанию, добавьте её как пользовательский репозиторий:

[![Открыть репозиторий Marketplace в My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)

1. Нажмите кнопку выше — или откройте Marketplace (HACS) в Home Assistant, выберите в меню с тремя точками пользовательские репозитории (**Custom repositories**) и добавьте `https://github.com/somansch/netatmo_weather` с типом **Integration**
2. Найдите «Netatmo Weather Station» и нажмите кнопку загрузки (**Download**)
3. Перезапустите Home Assistant

## Вручную

Скачайте `netatmo_weather.zip` из [последнего релиза](https://github.com/somansch/netatmo_weather/releases/latest) и распакуйте его в `config/custom_components/netatmo_weather`:

```bash
mkdir -p custom_components/netatmo_weather
cd custom_components/netatmo_weather
wget https://github.com/somansch/netatmo_weather/releases/latest/download/netatmo_weather.zip
unzip netatmo_weather.zip
rm netatmo_weather.zip
```
