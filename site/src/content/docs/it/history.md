---
title: "Cronologia"
description: "Caricare le ore che Netatmo ha e Home Assistant no."
---

Netatmo conserva ogni ora che una stazione ha misurato. Dopo la configurazione l'integrazione carica le ore per cui Home Assistant non ha statistiche a lungo termine: il periodo prima dell'integrazione e i vuoti lasciati dalle interruzioni. In seguito, a ogni avvio di Home Assistant vengono recuperate le ore mancanti da allora, per esempio quelle in cui Home Assistant era spento. Le ore esistenti non vengono mai sostituite.

Questo riguarda temperatura, umidità, CO₂, pressione e rumore, il pluviometro e l'anemometro; le aree meteo pubbliche non vengono caricate. Per **Precipitazioni oggi**, un totale progressivo, viene caricato solo il periodo prima del primo valore di Home Assistant, e le somme esistenti vengono aumentate di ciò che è caduto prima, così la curva prosegue senza salti.

Il caricamento avviene in background e prende solo ciò che le richieste regolari lasciano libero: si mette in pausa finché nell'ultima ora sono partite 85 richieste verso Netatmo, e le aree meteo pubbliche vengono interrogate meno spesso finché questo primo caricamento non è terminato. Per diversi anni servono alcune ore, e il caricamento prosegue dopo un riavvio.
