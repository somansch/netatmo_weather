---
title: "Nastavení integrace"
description: "Přidání integrace, pojmenování zařízení a převzetí z vestavěné integrace."
---

1. **Nastavení → Zařízení a služby → Přidat integraci → Netatmo Weather Station.**
2. Zadejte ID klienta a tajný klíč klienta své aplikace a potom se přihlaste u Netatmo.
3. Průvodce nastavením pak ukáže každou stanici a každý modul, jeden po druhém. Každé zařízení se jmenuje jako v aplikaci Netatmo; pokud chcete, název v tomto kroku změňte. Stane se názvem zařízení a začátkem názvů entit.
4. Poslední krok se ptá, zda se má používat [webhook](../webhook/).

## Převzetí z vestavěné integrace

Pokud je nastavena vestavěná integrace Netatmo, průvodce se u každého zařízení zeptá, co se stane s jeho existujícími entitami:

- **Převzít:** entity si ponechají svá ID entit, názvy, oblasti, nastavení a historii. Zařízení dostane název z průvodce nastavením.
- **Vytvořit nové:** zařízení dostane nové entity s ID entit vytvořenými z jeho nového názvu. Staré zůstanou u vestavěné integrace.

Veřejné oblasti počasí vestavěné integrace lze převzít stejným způsobem.

Home Assistant předává jen entity, které neběží, proto se vestavěná integrace kvůli tomu **vypne** - nesmaže se. Pokud obsluhuje i jiné produkty Netatmo, přestanou fungovat, dokud ji znovu nezapnete. Po opětovném zapnutí se její vlastní entity počasí vrátí pod novými ID entit; zakažte je tam.
