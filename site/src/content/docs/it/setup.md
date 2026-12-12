---
title: "Configurazione"
description: "Aggiungere l'integrazione, dare un nome ai dispositivi e subentrare all'integrazione nativa."
---

1. **Impostazioni → Dispositivi e servizi → Aggiungi integrazione → Netatmo Weather Station.**
2. Inserisci l'ID client e il segreto client della tua app, poi accedi a Netatmo.
3. La configurazione mostra poi ogni stazione e ogni modulo, uno dopo l'altro. Ognuno ha il nome che ha nell'app Netatmo; cambialo lì se vuoi. Diventa il nome del dispositivo e l'inizio dei nomi delle entità.
4. L'ultimo passo chiede se usare il [webhook](../webhook/).

## Acquisizione dall'integrazione nativa

Se l'integrazione Netatmo nativa è configurata, la configurazione chiede per ogni dispositivo cosa succede alle sue entità esistenti:

- **Acquisisci:** le entità mantengono ID entità, nomi, aree, impostazioni e cronologia. Il dispositivo prende il nome dato nella configurazione.
- **Crea nuove:** il dispositivo riceve nuove entità, con ID entità formati dal suo nuovo nome. Quelle vecchie restano all'integrazione nativa.

Le aree meteo pubbliche dell'integrazione nativa si possono acquisire allo stesso modo.

Home Assistant cede solo entità che non sono in funzione, quindi per questo l'integrazione nativa viene **disattivata** - non eliminata. Se serve anche altri prodotti Netatmo, questi si fermano finché non la riattivi. Riattivandola tornano le sue entità meteo con nuovi ID entità; disabilitale lì.
