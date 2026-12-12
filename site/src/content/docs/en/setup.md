---
title: "Setup"
description: "Adding the integration, naming the devices and taking over from the built-in integration."
---

1. **Settings → Devices & services → Add integration → Netatmo Weather Station.**
2. Enter the client ID and client secret of your app, then sign in at Netatmo.
3. The setup then shows every station and module, one after the other. Each is named as in the Netatmo app; change the name there if you like. It becomes the device name and the start of the entity names.
4. The last step asks whether to use the [webhook](../webhook/).

## Taking over from the built-in integration

If the built-in Netatmo integration is set up, the setup asks for every device what happens to its existing entities:

- **Take over:** the entities keep their entity IDs, names, areas, settings and history. The device gets the name from the setup.
- **Create new:** the device gets new entities, with entity IDs made from its new name. The old ones stay with the built-in integration.

The public weather areas of the built-in integration can be taken over the same way.

Home Assistant only hands over entities that are not running, so the built-in integration is **switched off** for this - not deleted. If it also serves other Netatmo products, they pause until you switch it on again. Switching it on again brings back its own weather entities under new entity IDs; disable those there.
