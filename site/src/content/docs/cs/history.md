---
title: "Historie"
description: "Načtení hodin, které Netatmo má a Home Assistant ne."
---

Netatmo uchovává každou hodinu, kterou stanice naměřila. Po nastavení integrace načte hodiny, pro které Home Assistant nemá dlouhodobé statistiky: dobu před integrací a mezery po výpadcích. Poté se při každém spuštění Home Assistant doplní hodiny, které od té doby chybějí, například když byl Home Assistant vypnutý. Existující hodiny se nikdy nenahrazují.

Týká se to teploty, vlhkosti, CO₂, tlaku a hluku, srážkoměru a anemometru; veřejné oblasti počasí se nenačítají. U entity **Srážky dnes**, tedy průběžného úhrnu, se načte jen doba před první hodnotou v Home Assistant a existující součty se zvýší o to, co napršelo předtím, takže křivka pokračuje bez skoku.

Načítání běží na pozadí a bere si jen to, co zbude po pravidelných požadavcích: pozastaví se, pokud za poslední hodinu odešlo na Netatmo 85 požadavků, a veřejné oblasti počasí se dotazují méně často, dokud toto první načtení neskončí. Několik let trvá pár hodin a po restartu načítání pokračuje.
