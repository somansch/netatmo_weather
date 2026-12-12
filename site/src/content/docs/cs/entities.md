---
title: "Vytvořené entity"
description: "Entity každého zařízení a rozdíly oproti vestavěné integraci."
---

| Zařízení | Entity |
|---|---|
| Meteostanice | Teplota, nejnižší a nejvyšší teplota dnes s jejich časy, vlhkost vzduchu, oxid uhličitý, hluk, atmosférický tlak, absolutní tlak, trend teploty, trend tlaku, síla signálu Wi-Fi, připojení, kalibrace CO₂, poslední měření, naposledy viděno, nastaveno, události webhooku, poslední událost webhooku, požadavky API za poslední hodinu |
| Venkovní modul | Teplota, nejnižší a nejvyšší teplota dnes s jejich časy, vlhkost vzduchu, trend teploty, baterie, napětí baterie, síla rádiového signálu, připojení, poslední měření, naposledy viděno, nastaveno |
| Srážkoměr | Aktuální srážky (co napočítalo poslední měření), srážky za poslední hodinu (posledních 60 minut), srážky dnes (od půlnoci), baterie, napětí baterie, síla rádiového signálu, připojení, poslední měření, naposledy viděno, nastaveno |
| Anemometr | Směr větru, rychlost větru, směr nárazů, síla nárazů, nejsilnější vítr dnes s jeho směrem a časem, baterie, napětí baterie, síla rádiového signálu, připojení, poslední měření, naposledy viděno, nastaveno |
| Přídavný vnitřní modul | Teplota, nejnižší a nejvyšší teplota dnes s jejich časy, vlhkost vzduchu, oxid uhličitý, trend teploty, baterie, napětí baterie, síla rádiového signálu, připojení, poslední měření, naposledy viděno, nastaveno |
| Veřejná oblast počasí | Teplota, vlhkost vzduchu, atmosférický tlak, aktuální srážky, srážky za poslední hodinu, srážky dnes, trend srážek dnes, směr větru, rychlost větru, směr nárazů, síla nárazů, stanice, stanice se srážkoměrem, stanice s anemometrem, nejstarší měření |

Každá entita je ve výchozím stavu povolená. Síla signálu Wi-Fi a síla rádiového signálu se udávají v dBm, trendy mají přeložené stavy, tlak se udává v hPa a verze firmwaru se zobrazuje u zařízení. Entity, které vestavěná integrace vytvořila jako zakázané, se při převzetí povolí; ty, které jste zakázali sami, zůstanou zakázané.

## Rozdíly oproti vestavěné integraci

- **Žádný senzor dosažitelnosti:** binární senzor připojení říká totéž. Senzor vestavěné integrace se nepřebírá.
- **Žádný směr větru a nárazů jako text:** senzory směru ve stupních ukazují světovou stranu samy.
- **Žádné souřadnice jako atributy** u entit.
- **Srážky za poslední hodinu** jsou prosté měření v mm místo úhrnu, protože stoupají i klesají. Statistiky, které pro ně zaznamenala vestavěná integrace, zůstávají; od převzetí obsahují průměr místo součtu.
- **Směr větru a nárazů veřejné oblasti počasí** je průměrný směr stanic bez ohledu na způsob výpočtu, který oblast používá, a každá stanice se započítává podle síly svého větru. Stanice, které hlásí -1 nebo přesně 359°, se do směru nezapočítávají: tyto hodnoty posílá Netatmo za anemometr bez směru. Vestavěná integrace průměruje stupně jako obyčejná čísla.
- **Tlak v hPa** místo mbar; hodnoty jsou stejné a stávající statistiky pokračují.
