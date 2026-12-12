---
title: "Webhook"
description: "Vad webhooken tillför, vad den kräver och när den ska stängas av."
---

Med webhooken skickar Netatmo själv nya värden från stationen till Home Assistant, utöver [förfrågningarna](../requests/). En händelse som kommer sent, med äldre värden än de som visas, ignoreras.

Netatmo måste kunna nå din Home Assistant från internet via **https**. Integrationen använder, i den här ordningen:

1. webhook-adressen från Home Assistant Link (tidigare Home Assistant Cloud), om du har ett abonnemang,
2. den externa URL:en från **Inställningar → System → Nätverk** (Settings → System → Network).

Bara sökvägen `/api/webhook/<random ID>` behöver vara nåbar, på en av portarna som Netatmo anropar (80, 88, 443, 9443). Varje händelse är signerad med din apps klienthemlighet, och händelser med fel signatur avvisas. Utan en offentlig https-adress arbetar integrationen enbart med sina förfrågningar.

**Stänga av den.** En Netatmo-app har bara plats för ett fåtal webhook-adresser. Om den inbyggda Netatmo-integrationen sköter andra enheter med samma Netatmo-app och behöver webhooken stänger du av den här: i konfigurationens sista steg, eller senare under **Konfigurera → Stationens förfrågningar och webhook**. Att stänga av den tar bara tillbaka den här integrationens adress hos Netatmo; de andra står kvar.

**En upptagen plats.** Netatmo behåller en webhook-adress tills den tas tillbaka. Om platsen är förbrukad av en adress från en tidigare installation ersätter integrationen den med sin egen och skriver det i loggen. Diagnostiknedladdningen listar värdnamnen som Netatmo har sparade för din app.

Två diagnostiksensorer på väderstationen visar vad som kommer in: **Webhook-händelser** räknar händelserna och **Senaste webhook-händelse** innehåller tidpunkten för den senaste. Båda fortsätter efter en omstart. Diagnostiknedladdningen lägger till status, de avvisade händelserna och de senast mottagna händelserna.
