---
title: "Webhook"
description: "Co daje webhook, czego wymaga i kiedy go wyłączyć."
---

Dzięki webhookowi Netatmo samo wysyła nowe wartości stacji do Home Assistant, oprócz [żądań](../requests/). Zdarzenie, które przychodzi z opóźnieniem, ze starszymi wartościami niż wyświetlane, jest ignorowane.

Netatmo musi mieć dostęp do twojego Home Assistant z internetu przez **https**. Integracja używa, w tej kolejności:

1. adresu webhooka z Home Assistant Link (dawniej Home Assistant Cloud), jeśli masz subskrypcję,
2. zewnętrznego adresu URL z **Ustawienia → System → Sieć** (Settings → System → Network).

Osiągalna musi być tylko ścieżka `/api/webhook/<random ID>`, na jednym z portów, które wywołuje Netatmo (80, 88, 443, 9443). Każde zdarzenie jest podpisane sekretem klienta twojej aplikacji, a zdarzenia z błędnym podpisem są odrzucane. Bez publicznego adresu https integracja działa na samych żądaniach.

**Wyłączanie.** Aplikacja Netatmo ma miejsce tylko na kilka adresów webhooka. Jeśli wbudowana integracja Netatmo używa tej samej aplikacji Netatmo dla innych urządzeń i potrzebuje webhooka, wyłącz go tutaj: w ostatnim kroku konfiguracji albo później w sekcji **Konfiguruj → Żądania i webhook stacji**. Wyłączenie wycofuje w Netatmo tylko adres tej integracji; pozostałe zostają.

**Zajęte miejsce.** Netatmo przechowuje adres webhooka, dopóki nie zostanie wycofany. Jeśli miejsce jest zajęte przez adres z wcześniejszej instalacji, integracja zastępuje go własnym i informuje o tym w logach. Pobierane dane diagnostyczne zawierają listę hostów, które Netatmo przechowuje dla twojej aplikacji.

Dwa sensory diagnostyczne stacji pogodowej pokazują, co przychodzi: **Zdarzenia webhooka** liczy zdarzenia, a **Ostatnie zdarzenie webhooka** przechowuje czas najnowszego. Oba działają dalej po ponownym uruchomieniu. Pobierane dane diagnostyczne dodają do tego stan, odrzucone zdarzenia i ostatnie odebrane zdarzenia.
