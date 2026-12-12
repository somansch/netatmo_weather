---
title: "Webhook"
description: "Co webhook přidává, co potřebuje a kdy ho vypnout."
---

S webhookem posílá Netatmo nové hodnoty stanice do Home Assistant samo, navíc k [požadavkům](../requests/). Událost, která dorazí pozdě a se staršími hodnotami, než jaké jsou zobrazeny, se ignoruje.

Netatmo se musí k vašemu Home Assistant dostat z internetu přes **https**. Integrace používá v tomto pořadí:

1. adresu webhooku služby Home Assistant Link (dříve Home Assistant Cloud), pokud máte předplatné,
2. externí URL z **Nastavení → Systém → Síť** (System → Network).

Dosažitelná musí být jen cesta `/api/webhook/<random ID>`, na jednom z portů, které Netatmo volá (80, 88, 443, 9443). Každá událost je podepsána tajným klíčem klienta vaší aplikace a události se špatným podpisem se odmítají. Bez veřejné adresy https integrace pracuje jen se svými požadavky.

**Vypnutí.** Aplikace Netatmo má místo jen na několik adres webhooku. Pokud vestavěná integrace Netatmo obsluhuje stejnou aplikací Netatmo jiná zařízení a webhook potřebuje, vypněte ho zde: v posledním kroku nastavení, nebo později v části **Nastavit → Požadavky a webhook stanice**. Vypnutí u Netatmo odebere jen adresu této integrace; ostatní zůstanou.

**Obsazené místo.** Netatmo si adresu webhooku ponechá, dokud není odebrána. Pokud místo zabírá adresa z dřívější instalace, integrace ji nahradí vlastní a zapíše to do protokolu. Stažená diagnostika uvádí hostitele, které Netatmo pro vaši aplikaci eviduje.

Dva diagnostické senzory u meteostanice ukazují, co přichází: **Události webhooku** počítá události a **Poslední událost webhooku** uchovává čas té poslední. Oba pokračují i po restartu. Stažená diagnostika k tomu přidává stav, odmítnuté události a poslední přijaté události.
