---
title: "Aree meteo pubbliche"
description: "Aree di stazioni pubbliche ed esclusione di singole stazioni."
---

**Configura** sull'integrazione aggiunge, modifica o rimuove un'area: un nome, un cerchio sulla mappa e se dei valori delle stazioni si fa la media oppure si usa il più alto o il più basso. Modificando un'area ne sposti o ridimensioni il cerchio oppure cambi il calcolo; il nome rimane, perché le entità vi sono legate.

Netatmo risponde anche con stazioni fuori dall'area richiesta, in una prova fino a 2,5 km. L'integrazione usa solo le stazioni all'interno del cerchio che hai impostato; per un'area acquisita dall'integrazione nativa, quelle all'interno del suo rettangolo.

**Precipitazioni oggi** di un'area è un valore calcolato su stazioni che vanno e vengono, quindi può scendere. È perciò una semplice misurazione, non un totale crescente come sul tuo pluviometro, e **Tendenza delle precipitazioni oggi** dice se è salito, sceso o rimasto uguale dall'ultima risposta. Se l'integrazione nativa lo ha registrato come totale, dopo un'acquisizione Home Assistant chiede cosa fare di quelle statistiche.

## Escludere stazioni

**Configura → Escludi stazioni da un'area** elenca ogni stazione pubblica di un'area, a partire dalla più vicina a casa tua, con la distanza, il luogo, la temperatura, se ha un pluviometro o un anemometro e l'età della sua ultima misurazione. Le stazioni che spunti non contano più. I sensori diagnostici dell'area mostrano su quante stazioni si basano i suoi valori e quanto è vecchia la misurazione più vecchia.
