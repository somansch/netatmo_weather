---
title: "Gdy Netatmo nie odpowiada"
description: "Krótkie awarie, zbyt wiele żądań i wygasłe logowanie."
---

- **Krótkie awarie.** Netatmo kilka razy dziennie odrzuca pojedyncze żądania. Ostatnie wartości zostają, następne żądanie przychodzi po dwóch minutach, a encje stają się niedostępne dopiero po 90 minutach bez nowych danych.
- **Zbyt wiele żądań.** Gdy Netatmo odrzuci żądanie jako nadmiarowe (HTTP 429 albo własny kod błędu 26), informują o tym ostrzeżenie w logach i **powiadomienie**, z odpowiedzią Netatmo i liczbą żądań z ostatnich 60 minut. Następne żądanie przychodzi wtedy po 30 minutach albo po czasie, który poda Netatmo. Dłuższe interwały w sekcji **Konfiguruj** zmniejszają tę liczbę.
- **Logowanie, którego Netatmo już nie przyjmuje.** Home Assistant prosi o ponowne zalogowanie.
