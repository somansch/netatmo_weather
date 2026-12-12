---
title: "Scheda per dashboard"
description: "La scheda fornita con l'integrazione: cosa mostra, i suoi formati e le sue soglie."
---

![La scheda Netatmo Weather Station nei suoi tre formati: Minimale come una riga di simboli colorati con i livelli delle batterie, Dispositivo con la stazione e i suoi quattro moduli affiancati, le loro misurazioni e un blocco dei dettagli, e Percorso con la strada da Internet attraverso la stazione fino a ogni modulo, segnali radio, batterie e riquadri di stato](../../../assets/docs/netatmo-weather-card-overview.jpg)

L'integrazione porta con sé la propria scheda, **Netatmo Weather Station**. Si registra da sola; sceglila nel selettore delle schede oppure usa `type: custom:netatmo-weather-card`, e Home Assistant la propone quando aggiungi a una dashboard una delle entità dell'integrazione. Tutto si imposta [nell'editor visivo](../card-editor/), senza bisogno di YAML né di card-mod.

La scheda mostra la strada che fanno i dati e ciò che misurano i dispositivi:

- **Connessione:** se Netatmo fornisce i dati, il segnale Wi-Fi della stazione e il segnale radio di ogni modulo, colorati in base allo stato.
- **Dipendenze:** i moduli dipendono dalla stazione. Finché la stazione non è raggiungibile, i suoi moduli vengono disegnati come sconosciuti anziché come a posto.
- **Batterie:** un simbolo della batteria con la percentuale per ogni modulo e, a richiesta, l'andamento della batteria dalle statistiche a lungo termine.
- **Misurazioni:** un riquadro per dispositivo - temperatura con la sua tendenza, umidità, CO₂, pressione e rumore per la stazione, temperatura minima e massima per il modulo esterno, pioggia di oggi e dell'ultima ora, vento con direzione e raffiche.
- **Pillola di stato:** una riga che dice cosa non va, a partire dal problema più importante. I suoi testi si possono cambiare.

I formati sono tre: **Percorso** (Internet, Wi-Fi, stazione e un ramo per ogni modulo), **Dispositivo** (i dispositivi affiancati, disegnati più grandi) e **Minimale** (una riga di simboli colorati). Sotto i disegni si possono attivare i riquadri di stato, i grafici della batteria e un blocco dei dettagli. Ogni dispositivo ha il proprio interruttore e può essere spostato su o giù nell'ordine, ogni valore apre la sua entità, e colori, caratteri e simboli si possono cambiare in Aspetto.

Le soglie con cui la scheda valuta sono impostazioni della scheda (Impostazioni → Contenuto → Soglie). I valori predefiniti: Wi-Fi debole sotto -71 dBm e critico sotto -86 dBm, segnale radio debole sotto -80 dBm e critico sotto -90 dBm, batteria scarica sotto il 20 % e critica sotto il 10 %.

La riga del titolo mostra il logo Netatmo; in Aspetto → Simboli può essere sostituito da un simbolo MDI o da un'immagine tua. Quando il titolo e il sottotitolo sono entrambi nascosti, la riga del titolo scompare e lo stato si trova in alto a destra nel disegno.
