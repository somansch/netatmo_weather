---
title: "Webhook"
description: "What the webhook adds, what it needs and when to switch it off."
---

With the webhook, Netatmo sends new values of the station to Home Assistant by itself, in addition to the [requests](../requests/). An event that arrives late, with older values than those shown, is ignored.

Netatmo has to reach your Home Assistant from the internet over **https**. The integration uses, in this order:

1. the webhook address of Home Assistant Link (formerly Home Assistant Cloud), if you have a subscription,
2. the external URL from **Settings → System → Network**.

Only the path `/api/webhook/<random ID>` has to be reachable, on one of the ports Netatmo calls (80, 88, 443, 9443). Every event is signed with the client secret of your app, and events with a wrong signature are refused. Without a public https address the integration works by its requests alone.

**Switching it off.** A Netatmo app only has room for a few webhook addresses. If the built-in Netatmo integration serves other devices with the same Netatmo app and needs the webhook, switch it off here: in the last step of the setup, or later under **Configure → Requests and webhook of the station**. Switching it off takes back only the address of this integration at Netatmo; the others stay.

**A used-up place.** Netatmo keeps a webhook address until it is taken back. If the room is used up by an address of an earlier installation, the integration replaces it with its own and says so in the log. The diagnostics download lists the hosts Netatmo holds for your app.

Two diagnostic sensors on the weather station show what arrives: **Webhook events** counts the events and **Last webhook event** holds the time of the latest one. Both carry on after a restart. The diagnostics download adds the status, the rejected events and the last events received.
