---
title: "Webhook"
description: "Hva webhooken tilfører, hva den krever, og når den bør slås av."
---

Med webhooken sender Netatmo selv nye verdier fra stasjonen til Home Assistant, i tillegg til [forespørslene](../requests/). En hendelse som kommer for sent, med eldre verdier enn de som vises, blir ignorert.

Netatmo må kunne nå Home Assistant fra internett over **https**. Integrasjonen bruker, i denne rekkefølgen:

1. webhook-adressen til Home Assistant Link (tidligere Home Assistant Cloud), hvis du har et abonnement,
2. den eksterne URL-en fra **Innstillinger → System → Nettverk** (Settings → System → Network).

Bare stien `/api/webhook/<random ID>` må være tilgjengelig, på en av portene Netatmo kaller (80, 88, 443, 9443). Hver hendelse er signert med klienthemmeligheten til appen din, og hendelser med feil signatur blir avvist. Uten en offentlig https-adresse virker integrasjonen med forespørslene alene.

**Slå den av.** En Netatmo-app har bare plass til noen få webhook-adresser. Hvis den innebygde Netatmo-integrasjonen betjener andre enheter med samme Netatmo-app og trenger webhooken, slår du den av her: i det siste steget i oppsettet, eller senere under **Konfigurer → Stasjonens forespørsler og webhook**. Når du slår den av, trekkes bare adressen til denne integrasjonen tilbake hos Netatmo; de andre blir stående.

**En oppbrukt plass.** Netatmo beholder en webhook-adresse til den blir trukket tilbake. Hvis plassen er brukt opp av en adresse fra en tidligere installasjon, erstatter integrasjonen den med sin egen og sier fra i loggen. Diagnostikknedlastingen (Download diagnostics) lister opp vertene Netatmo har for appen din.

To diagnosesensorer på værstasjonen viser hva som kommer inn: **Webhook-hendelser** teller hendelsene, og **Siste webhook-hendelse** inneholder tidspunktet for den seneste. Begge fortsetter etter en omstart. Diagnostikknedlastingen legger til statusen, de avviste hendelsene og de siste mottatte hendelsene.
