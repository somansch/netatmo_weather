---
title: "Veřejné oblasti počasí"
description: "Oblasti z veřejných stanic a vyloučení jednotlivých stanic."
---

Volbou **Nastavit** u integrace oblast přidáte, změníte nebo odeberete: název, kruh na mapě a to, zda se hodnoty stanic průměrují, nebo se použije nejvyšší či nejnižší z nich. Změnou oblasti její kruh přesunete nebo zvětšíte či zmenšíte, případně přepnete způsob výpočtu; název zůstává, protože jsou na něj navázány entity.

Netatmo v odpovědi posílá i stanice mimo oblast, na kterou byl dotaz, v jednom testu až o 2,5 km. Integrace používá jen stanice uvnitř kruhu, který jste nastavili; u oblasti převzaté z vestavěné integrace ty uvnitř jejího obdélníku.

**Srážky dnes** jsou u oblasti hodnotou přes stanice, které přicházejí a odcházejí, takže může klesnout. Jde proto o prosté měření, ne o rostoucí úhrn jako u vašeho vlastního srážkoměru, a **Trend srážek dnes** říká, zda hodnota od poslední odpovědi stoupla, klesla, nebo zůstala stejná. Pokud ji vestavěná integrace zaznamenávala jako úhrn, zeptá se Home Assistant po převzetí, co s těmito statistikami udělat.

## Vyloučení stanic

**Nastavit → Vyloučit stanice z oblasti** vypíše každou veřejnou stanici oblasti, od té nejblíže vašemu domovu, s její vzdáleností, místem, teplotou, tím, zda má srážkoměr nebo anemometr, a stářím jejího posledního měření. Stanice, které zaškrtnete, se už nezapočítávají. Diagnostické senzory oblasti ukazují, o kolik stanic se její hodnoty opírají a jak staré je nejstarší měření.
