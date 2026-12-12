---
title: "Einrichtung"
description: "Die Integration hinzufügen, die Geräte benennen und von der eingebauten Integration übernehmen."
---

1. **Einstellungen → Geräte & Dienste → Integration hinzufügen → Netatmo Weather Station.**
2. Trage die Client-ID und das Client-Secret deiner App ein und melde dich bei Netatmo an.
3. Die Einrichtung zeigt dann jede Station und jedes Modul nacheinander. Jedes heißt wie in der Netatmo-App; ändere den Namen dort, wenn du möchtest. Er wird der Gerätename und der Anfang der Entitätsnamen.
4. Der letzte Schritt fragt, ob der [Webhook](../webhook/) verwendet wird.

## Übernahme von der eingebauten Integration

Ist die eingebaute Netatmo-Integration eingerichtet, fragt die Einrichtung für jedes Gerät, was mit seinen bestehenden Entitäten geschieht:

- **Übernehmen:** Die Entitäten behalten ihre Entitäts-IDs, Namen, Bereiche, Einstellungen und ihren Verlauf. Das Gerät bekommt den Namen aus der Einrichtung.
- **Neu anlegen:** Das Gerät bekommt neue Entitäten, mit Entitäts-IDs aus seinem neuen Namen. Die alten bleiben bei der eingebauten Integration.

Die öffentlichen Wettergebiete der eingebauten Integration lassen sich genauso übernehmen.

Home Assistant gibt nur Entitäten ab, die nicht laufen, deshalb wird die eingebaute Integration dafür **deaktiviert** – nicht gelöscht. Bedient sie auch andere Netatmo-Produkte, pausieren diese, bis du sie wieder aktivierst. Beim Wiederaktivieren kommen ihre eigenen Wetter-Entitäten unter neuen Entitäts-IDs zurück; deaktiviere sie dort.
