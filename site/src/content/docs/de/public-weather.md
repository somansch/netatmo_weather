---
title: "Öffentliche Wettergebiete"
description: "Gebiete aus öffentlichen Stationen, und einzelne Stationen ausschließen."
---

**Konfigurieren** an der Integration fügt ein Gebiet hinzu, ändert oder entfernt es: ein Name, ein Kreis auf der Karte, und ob die Werte der Stationen gemittelt werden oder der höchste oder niedrigste verwendet wird. Das Ändern eines Gebiets verschiebt oder vergrößert seinen Kreis oder wechselt die Berechnung; der Name bleibt, weil die Entitäten an ihm hängen.

Netatmo antwortet auch mit Stationen außerhalb des angefragten Gebiets, in einem Test um bis zu 2,5 km. Die Integration verwendet nur die Stationen innerhalb des Kreises, den du festlegst; bei einem Gebiet, das von der eingebauten Integration übernommen wurde, die innerhalb seines Rechtecks.

**Niederschlagsmenge heute** eines Gebiets ist ein Wert über Stationen, die kommen und gehen, er kann also fallen. Er ist deshalb eine einfache Messung, keine steigende Summe wie an deinem eigenen Regenmesser, und **Niederschlagsmenge heute Trend** sagt, ob er seit der letzten Antwort gestiegen, gefallen oder gleich geblieben ist. Hat die eingebaute Integration ihn als Summe aufgezeichnet, fragt Home Assistant nach einer Übernahme, was mit dieser Statistik geschehen soll.

## Stationen ausschließen

**Konfigurieren → Stationen aus einem Gebiet ausschließen** listet jede öffentliche Station eines Gebiets, die deinem Zuhause nächste zuerst, mit Entfernung, Ort, Temperatur, ob sie einen Regen- oder Windmesser hat, und dem Alter ihrer letzten Messung. Die Stationen, die du ankreuzt, zählen nicht mehr. Die Diagnosesensoren des Gebiets zeigen, auf wie vielen Stationen seine Werte beruhen und wie alt die älteste Messung ist.
