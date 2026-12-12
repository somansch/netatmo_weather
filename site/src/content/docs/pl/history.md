---
title: "Historia"
description: "Wczytywanie godzin, które ma Netatmo, a których nie ma Home Assistant."
---

Netatmo przechowuje każdą godzinę zmierzoną przez stację. Po konfiguracji integracja wczytuje godziny, dla których Home Assistant nie ma statystyk długoterminowych: czas sprzed integracji i luki po awariach. Później przy każdym uruchomieniu Home Assistant pobierane są godziny, których od tamtej pory zabrakło, na przykład gdy Home Assistant był wyłączony. Istniejące godziny nigdy nie są zastępowane.

Dotyczy to temperatury, wilgotności, CO₂, ciśnienia i hałasu, deszczomierza i wiatromierza; publiczne obszary pogodowe nie są wczytywane. Dla sensora **Opad dzisiaj**, czyli sumy bieżącej, wczytywany jest tylko czas sprzed pierwszej wartości w Home Assistant, a istniejące sumy są podnoszone o to, co spadło wcześniej, żeby krzywa biegła dalej bez skoku.

Wczytywanie działa w tle i bierze tylko to, co zostawiają regularne żądania: wstrzymuje się, gdy w ostatniej godzinie do Netatmo poszło 85 żądań, a publiczne obszary pogodowe są odpytywane rzadziej, dopóki to pierwsze wczytywanie się nie zakończy. Kilka lat zajmuje kilka godzin, a po ponownym uruchomieniu wczytywanie jest kontynuowane.
