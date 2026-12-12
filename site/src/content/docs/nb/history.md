---
title: "Historikk"
description: "Laste timene Netatmo har og Home Assistant ikke har."
---

Netatmo tar vare på hver time en stasjon har målt. Etter oppsettet laster integrasjonen timene Home Assistant ikke har langtidsstatistikk for: tiden før integrasjonen og hull etter utfall. Deretter henter hver start av Home Assistant timene som har falt ut siden sist, for eksempel mens Home Assistant var av. Eksisterende timer blir aldri erstattet.

Dette gjelder temperatur, luftfuktighet, CO₂, lufttrykk og støy, regnmåleren og vindmåleren; offentlige værområder lastes ikke. For **nedbør i dag**, en løpende sum, lastes bare tiden før den første verdien i Home Assistant, og de eksisterende summene økes med det som falt før, slik at kurven fortsetter uten et hopp.

Det kjører i bakgrunnen og tar bare det de vanlige forespørslene lar være igjen: det tar pause så lenge 85 forespørsler har gått til Netatmo den siste timen, og de offentlige værområdene spørres sjeldnere til denne første lastingen er ferdig. Flere år tar noen timer, og det fortsetter etter en omstart.
