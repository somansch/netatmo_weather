---
title: "Quando Netatmo non risponde"
description: "Brevi interruzioni, troppe richieste e un accesso scaduto."
---

- **Brevi interruzioni.** Netatmo respinge singole richieste più volte al giorno. Gli ultimi valori restano, la richiesta successiva arriva dopo due minuti e le entità diventano non disponibili solo dopo 90 minuti senza nuovi dati.
- **Troppe richieste.** Quando Netatmo rifiuta una richiesta perché è una di troppo (HTTP 429, oppure il suo codice di errore 26), lo segnalano un avviso nel registro e una **notifica**, con la risposta di Netatmo e il numero di richieste degli ultimi 60 minuti. La richiesta successiva arriva allora dopo 30 minuti, oppure dopo il tempo indicato da Netatmo. Intervalli più lunghi in **Configura** fanno scendere il numero.
- **Un accesso che Netatmo non accetta più.** Home Assistant ti chiede di accedere di nuovo.
