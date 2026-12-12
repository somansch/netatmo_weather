---
title: "Přehled"
description: "Co integrace Netatmo Weather Station pro Home Assistant dělá, pro koho je a jak rychle začít."
---

Integrace pro Home Assistant určená pro **meteostanici Netatmo** a nic jiného: vnitřní stanici, venkovní modul, srážkoměr, anemometr a přídavné vnitřní moduly, a k tomu veřejné oblasti počasí. Přihlašuje se vaší vlastní aplikací Netatmo, ptá se samotné stanice na to, co právě měří, a přináší s sebou kartu pro dashboard.

Home Assistant už integraci Netatmo má a mnoha lidem zcela stačí. Tato je pro vás, pokud platí některý z těchto bodů:

- **Chcete vnitřní hodnoty dříve než každých deset minut.** Samotná stanice je každé 2 minuty dotazována na teplotu, vlhkost, CO₂ a hluk tak, jak je v tu chvíli měří. Vestavěná integrace čte to, co stanice naposledy uložila u Netatmo, a to je až deset minut staré.
- **Vaše entity počasí jsou občas nedostupné.** Služba Netatmo má několikrát denně krátké výpadky. Zde poslední hodnoty zůstávají, další požadavek přijde dříve a entity se stanou nedostupnými až po 90 minutách bez nových dat.
- **Chcete požadavky, které se počítají jen pro vás.** Integrace se přihlašuje aplikací, kterou si vytvoříte na dev.netatmo.com, místo aplikace, kterou sdílí mnoho instalací. Sami určíte, jak často se ptá, ona ukáže, kolik požadavků za hodinu to dělá, a dá vám vědět, když Netatmo některý odmítne jako nadbytečný.
- **Chcete roky, které vaše stanice už naměřila.** Integrace načte z Netatmo hodiny, pro které Home Assistant nemá dlouhodobé statistiky: dobu před Home Assistant a mezery po výpadcích.
- **Chcete víc, než ukazuje vestavěná integrace.** Absolutní tlak, nejnižší a nejvyšší teplotu dne s jejich časy, napětí baterie, síly signálu v dBm, kdy každé zařízení naposledy měřilo a kdy bylo naposledy viděno, a to vše povolené od začátku.
- **Používáte veřejné oblasti počasí a chcete vědět, o co se opírají.** Počítají se jen stanice uvnitř kruhu, který nakreslíte, jednotlivé stanice lze vyloučit a senzory říkají, o kolik stanic se hodnota opírá a jak staré je nejstarší měření.
- **Chcete na první pohled vidět, zda vše funguje.** [Karta](card/) kreslí cestu, kterou data putují z internetu přes stanici ke každému modulu, se silami signálu a bateriemi.

Zůstaňte u vestavěné integrace, pokud používáte **termostaty, kamery, zvonky nebo jiné produkty** Netatmo - tato integrace je nepodporuje - nebo pokud vám její entity počasí stačí. Obě mohou běžet vedle sebe: vestavěná pro ostatní produkty, tato pro meteostanici. [Existující entity počasí můžete převzít](setup/#převzetí-z-vestavěné-integrace) s jejich ID entit, názvy a historií, zařízení po zařízení.

## Rychlý start

1. **Vytvořte aplikaci Netatmo** na dev.netatmo.com - jednou, dvě minuty. Viz [Vytvoření aplikace Netatmo](netatmo-app/).
2. **Nainstalujte** integraci přes [Marketplace (HACS)](installation/#marketplace-hacs) nebo [ručně](installation/#ručně) a potom restartujte Home Assistant.
3. Přejděte do **Nastavení → Zařízení a služby → Přidat integraci** a vyhledejte „Netatmo Weather Station“. Zadejte ID klienta a tajný klíč klienta své aplikace a potom se přihlaste u Netatmo.
4. Průvodce nastavením ukáže každou stanici a každý modul, jeden po druhém: dejte zařízení název a zvolte, zda [převezme](setup/#převzetí-z-vestavěné-integrace) entity, které pro něj vestavěná integrace už má.
5. Zvolte, zda se má používat [webhook](webhook/). Hotovo - historie se začne načítat na pozadí.
6. Umístěte ji na dashboard: **Přidat kartu → Netatmo Weather Station** vám dá [kartu, která je součástí integrace](card/).

To je celé nastavení. Ostatní stránky se věnují jednotlivým částem podrobněji.
