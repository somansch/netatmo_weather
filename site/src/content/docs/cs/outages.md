---
title: "Když Netatmo neodpovídá"
description: "Krátké výpadky, příliš mnoho požadavků a přihlášení, které vypršelo."
---

- **Krátké výpadky.** Netatmo několikrát denně odmítne jednotlivé požadavky. Poslední hodnoty zůstávají, další požadavek přijde po dvou minutách a entity se stanou nedostupnými až po 90 minutách bez nových dat.
- **Příliš mnoho požadavků.** Když Netatmo některý požadavek odmítne jako nadbytečný (HTTP 429 nebo jeho chybový kód 26), upozorní na to varování v protokolu a **oznámení**, s odpovědí Netatmo a počtem požadavků za posledních 60 minut. Další požadavek pak přijde po 30 minutách, nebo po době, kterou uvede Netatmo. Delší intervaly v části **Nastavit** tento počet sníží.
- **Přihlášení, které Netatmo už nepřijímá.** Home Assistant vás požádá, abyste se přihlásili znovu.
