---
title: "Panoramica"
description: "Cosa fa l'integrazione Netatmo Weather Station per Home Assistant, a chi è rivolta e l'avvio rapido."
---

Un'integrazione di Home Assistant per la **stazione meteo Netatmo** e nient'altro: la stazione interna, il modulo esterno, il pluviometro, l'anemometro e i moduli interni aggiuntivi, più le aree meteo pubbliche. Accede con una tua app Netatmo, chiede alla stazione stessa cosa misura in questo momento e porta con sé una scheda per dashboard.

Home Assistant ha già un'integrazione Netatmo, e a molti basta quella. Questa fa per te se vale una di queste cose:

- **Vuoi i valori interni prima che ogni dieci minuti.** Ogni 2 minuti viene chiesto alla stazione stessa quali sono temperatura, umidità, CO₂ e rumore, così come li misura in quel momento. L'integrazione nativa legge ciò che la stazione ha salvato per ultimo su Netatmo, che può avere fino a dieci minuti.
- **Le tue entità meteo ogni tanto diventano non disponibili.** Il servizio di Netatmo ha brevi interruzioni più volte al giorno. Qui gli ultimi valori restano, la richiesta successiva arriva prima e le entità diventano non disponibili solo dopo 90 minuti senza nuovi dati.
- **Vuoi richieste contate solo per te.** L'integrazione accede con un'app che crei su dev.netatmo.com anziché con una condivisa da molte installazioni. Decidi tu ogni quanto chiede, lei mostra quante richieste all'ora ne risultano e ti avvisa quando Netatmo ne rifiuta una perché è di troppo.
- **Vuoi gli anni che la tua stazione ha già misurato.** L'integrazione carica da Netatmo le ore per cui Home Assistant non ha statistiche a lungo termine: il periodo prima di Home Assistant e i vuoti lasciati dalle interruzioni.
- **Vuoi più di quanto mostra l'integrazione nativa.** Pressione assoluta, la temperatura minima e massima del giorno con i loro orari, tensione della batteria, intensità dei segnali in dBm, quando ogni dispositivo ha misurato ed è stato visto l'ultima volta, e tutto abilitato fin dall'inizio.
- **Usi le aree meteo pubbliche e vuoi sapere su cosa si basano.** Contano solo le stazioni all'interno del cerchio che disegni, le singole stazioni si possono escludere e dei sensori dicono su quante stazioni si basa un valore e quanto è vecchia la misurazione più vecchia.
- **Vuoi vedere a colpo d'occhio se tutto funziona.** La [scheda](card/) disegna la strada che fanno i dati da Internet attraverso la stazione fino a ogni modulo, con le intensità dei segnali e le batterie.

Resta con l'integrazione nativa se usi **termostati, videocamere, campanelli o altri prodotti** Netatmo - questa integrazione non li supporta - oppure se le sue entità meteo fanno tutto ciò che ti serve. Le due possono funzionare fianco a fianco: quella nativa per gli altri prodotti, questa per la stazione meteo. Puoi [acquisire le entità meteo esistenti](setup/#acquisizione-dallintegrazione-nativa) con i loro ID entità, i nomi e la cronologia, dispositivo per dispositivo.

## Avvio rapido

1. **Crea un'app Netatmo** su dev.netatmo.com - una volta sola, due minuti. Vedi [Creare un'app Netatmo](netatmo-app/).
2. **Installa** tramite [Marketplace (HACS)](installation/#marketplace-hacs) oppure [manualmente](installation/#manuale), poi riavvia Home Assistant.
3. Vai in **Impostazioni → Dispositivi e servizi → Aggiungi integrazione** e cerca “Netatmo Weather Station”. Inserisci l'ID client e il segreto client della tua app, poi accedi a Netatmo.
4. La configurazione mostra ogni stazione e ogni modulo, uno dopo l'altro: dagli un nome e scegli se deve [acquisire](setup/#acquisizione-dallintegrazione-nativa) le entità che l'integrazione nativa ha già per quel dispositivo.
5. Scegli se usare il [webhook](webhook/). Fatto - la cronologia inizia a caricarsi in background.
6. Mettila su una dashboard: **Aggiungi scheda → Netatmo Weather Station** ti dà la [scheda fornita con l'integrazione](card/).

Questa è tutta la configurazione. Le altre pagine approfondiscono le singole parti.
