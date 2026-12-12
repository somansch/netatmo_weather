---
title: "Požadavky"
description: "Jak často se integrace ptá stanice, jejích modulů a veřejných oblastí počasí."
---

Stanice a její moduly nehlásí stejným způsobem, proto se dotazují zvlášť. **Nastavit → Požadavky a webhook stanice** obsahuje dva intervaly:

| Nastavení | Co čte | Výchozí | Rozsah |
|---|---|---|---|
| **Stanice (aktuální hodnoty)** | Co samotná stanice právě měří: teplotu, vlhkost, CO₂, hluk a absolutní tlak | 2 minuty | 0 až 60 minut, 0 ho vypne |
| **Moduly a všechny ostatní hodnoty** | Vše ostatní: moduly, úhrny srážek, nejnižší a nejvyšší hodnoty dne, trendy, baterie, tlak přepočtený na hladinu moře | 10 minut | 10 až 60 minut |

Moduly předávají svá měření stanici každých deset minut, takže mezitím není nic novějšího, na co by se dalo ptát. Stanice říká, kdy je naposledy odeslala Netatmo, a integrace se místo pevného intervalu ptá krátce poté, co mají přijít další. Když tam ještě nejsou, zeptá se znovu po jedné, dvou a pěti minutách a potom každých deset minut.

**Nastavit → Interval aktualizace oblastí** mění, jak často se integrace ptá na každou [veřejnou oblast počasí](../public-weather/), v rozmezí 2 až 60 minut.

Oba formuláře ukazují, kolik požadavků za hodinu z nastavení vychází. Integrace počítá se 100 požadavky za hodinu: s výchozími hodnotami jich stanice potřebuje 36 a nejkratší interval oblastí roste s jejich počtem, aby se vše vešlo. Nad touto hranicí se sama nezastaví - viz [Když Netatmo neodpovídá](../outages/). Diagnostický senzor **Požadavky API za poslední hodinu** počítá, co bylo skutečně odesláno, i přes restart.
