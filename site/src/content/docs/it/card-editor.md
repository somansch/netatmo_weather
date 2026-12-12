---
title: "L'editor visivo"
description: "Tutte le impostazioni dell'editor visivo della scheda."
---

![L'editor visivo della scheda: i pannelli Impostazioni e Aspetto, con Aspetto aperto sulla scheda Colori e caratteri, una riga per ogni testo della scheda e i campi di colore e carattere delle etichette delle misurazioni](../../../assets/docs/netatmo-weather-card-editor.jpg)

L'editor è quello delle schede [Annuals](https://github.com/somansch/annuals), [TomTom](https://github.com/somansch/tomtom), [Market Ticker Ultra](https://github.com/somansch/market_ticker_ultra) e [Tibber Bridge](https://github.com/somansch/tibberbridge), con la stessa libertà: cosa mostra la scheda e come viene disegnato ogni suo elemento - colore, carattere, dimensione, simbolo, sfondo - si imposta nell'editor visivo, senza bisogno di YAML né di card-mod. Due pannelli, di due e tre schede. Ogni campo ha una **i** che lo descrive, e l'editor scrive solo ciò che è diverso dal valore predefinito, così una scheda configurata interamente dall'interfaccia resta corta in YAML.

**Impostazioni**

- **Generale** - la stazione, il formato, il simbolo Netatmo (e se un tocco su di esso apre Netatmo), il titolo, il sottotitolo e la pillola di stato, ognuno con il proprio interruttore, e il comportamento del tocco.
- **Contenuto** - solo ciò che il formato scelto disegna: le parti del percorso, ogni dispositivo con il proprio interruttore e il suo posto nell'ordine, i blocchi sotto i disegni (informazioni aggiuntive, nomi e stati, misurazioni, riquadri di stato, grafici della batteria con la durata del loro andamento, dettagli), le soglie e i testi di stato.

**Aspetto**

- **Generale** - lo sfondo della scheda come colore o come immagine tua, e i colori per tutto a posto, avviso, problema e sconosciuto con cui viene disegnato ogni stato.
- **Colori e caratteri** - una riga per ogni testo della scheda, dal titolo agli assi del grafico della batteria. Una riga si apre sul suo colore, sulla dimensione del carattere, su grassetto, corsivo, maiuscole, sottolineato e spaziatura delle lettere.
- **Simboli** - il simbolo Netatmo, i simboli del percorso (Internet, Wi-Fi, collegamento radio, batteria) con un simbolo, un colore e una dimensione per ogni stato, la linea di collegamento con il suo spessore e la sua opacità, e la dimensione del disegno di ogni dispositivo.

Quattro schede in cui sono state cambiate solo impostazioni di Aspetto - un colore e un'immagine di sfondo, i colori di stato, un aspetto del carattere per ogni testo, altri simboli e una linea di collegamento più spessa:

![La scheda ridisegnata nell'editor visivo: uno sfondo blu scuro, nella scheda Dispositivo con un'immagine dietro, il titolo in maiuscole spaziate, misurazioni principali gialle, intestazioni sottolineate, altri simboli per i dispositivi e per il segnale, e una spessa linea di collegamento azzurra](../../../assets/docs/netatmo-weather-card-custom.jpg)
