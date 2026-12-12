---
title: "Webhook"
description: "Cosa aggiunge il webhook, cosa gli serve e quando disattivarlo."
---

Con il webhook Netatmo invia da solo i nuovi valori della stazione a Home Assistant, in aggiunta alle [richieste](../requests/). Un evento che arriva in ritardo, con valori più vecchi di quelli mostrati, viene ignorato.

Netatmo deve poter raggiungere il tuo Home Assistant da Internet tramite **https**. L'integrazione usa, in quest'ordine:

1. l'indirizzo webhook di Home Assistant Link (in precedenza Home Assistant Cloud), se hai un abbonamento,
2. l'URL esterno indicato in **Impostazioni → Sistema → Rete** (Settings → System → Network).

Deve essere raggiungibile solo il percorso `/api/webhook/<random ID>`, su una delle porte che Netatmo chiama (80, 88, 443, 9443). Ogni evento è firmato con il segreto client della tua app, e gli eventi con una firma sbagliata vengono rifiutati. Senza un indirizzo https pubblico l'integrazione funziona con le sole richieste.

**Disattivarlo.** Un'app Netatmo ha spazio solo per pochi indirizzi webhook. Se l'integrazione Netatmo nativa serve altri dispositivi con la stessa app Netatmo e ha bisogno del webhook, disattivalo qui: nell'ultimo passo della configurazione, oppure in seguito in **Configura → Richieste e webhook della stazione**. Disattivandolo viene ritirato su Netatmo solo l'indirizzo di questa integrazione; gli altri restano.

**Un posto occupato.** Netatmo conserva un indirizzo webhook finché non viene ritirato. Se lo spazio è esaurito per via di un indirizzo di un'installazione precedente, l'integrazione lo sostituisce con il proprio e lo scrive nel registro. Il download della diagnostica (Download diagnostics) elenca gli host che Netatmo conserva per la tua app.

Due sensori diagnostici sulla stazione meteo mostrano ciò che arriva: **Eventi webhook** conta gli eventi e **Ultimo evento webhook** contiene l'ora del più recente. Entrambi proseguono dopo un riavvio. Il download della diagnostica aggiunge lo stato, gli eventi rifiutati e gli ultimi eventi ricevuti.
