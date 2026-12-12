---
title: "Netatmo アプリを作成する"
description: "始める前に: 統合がサインインに使う Netatmo アプリ。"
---

統合は自分専用のアプリでサインインするので、リクエストは自分の分だけがカウントされます。

1. [dev.netatmo.com/apps](https://dev.netatmo.com/apps) にサインインし、アプリを作成します。
2. **リダイレクト URI** (redirect URI) に `https://my.home-assistant.io/redirect/oauth` を入力します。
3. **クライアント ID** (client ID) と**クライアントシークレット** (client secret) をコピーします。セットアップ中に Home Assistant がこの 2 つを尋ねます。

統合が Netatmo に求めるのは、ウェザーステーションを読み取る権限だけです。
