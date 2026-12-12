---
title: "Richieste"
description: "Ogni quanto vengono interrogati la stazione, i suoi moduli e le aree meteo pubbliche."
---

La stazione e i suoi moduli non trasmettono allo stesso modo, quindi vengono interrogati separatamente. **Configura → Richieste e webhook della stazione** ha due intervalli:

| Impostazione | Cosa legge | Predefinito | Intervallo consentito |
|---|---|---|---|
| **Stazione (valori in tempo reale)** | Ciò che la stazione stessa misura in questo momento: temperatura, umidità, CO₂, rumore e pressione assoluta | 2 minuti | da 0 a 60 minuti, 0 la disattiva |
| **Moduli e tutti gli altri valori** | Tutto il resto: i moduli, le precipitazioni cumulate, i valori minimi e massimi del giorno, le tendenze, le batterie, la pressione al livello del mare | 10 minuti | da 10 a 60 minuti |

I moduli consegnano le loro misurazioni alla stazione ogni dieci minuti, quindi nel frattempo non c'è nulla di più recente da chiedere. La stazione dice quando le ha inviate l'ultima volta a Netatmo, e l'integrazione chiede poco dopo il momento in cui sono attese le successive anziché a intervallo fisso. Quando non ci sono ancora, chiede di nuovo dopo uno, due, cinque e poi ogni dieci minuti.

**Configura → Intervallo di aggiornamento delle aree** cambia ogni quanto viene interrogata ogni [area meteo pubblica](../public-weather/), tra 2 e 60 minuti.

Entrambi i moduli di impostazione mostrano a quante richieste all'ora portano le impostazioni. L'integrazione pianifica 100 richieste all'ora: con i valori predefiniti la stazione ne usa 36, e l'intervallo più breve delle aree cresce con il loro numero in modo che tutto ci stia. Oltre questo valore non si ferma da sola - vedi [Quando Netatmo non risponde](../outages/). Il sensore diagnostico **Richieste API nell'ultima ora** conta ciò che è stato davvero inviato, anche attraverso un riavvio.
