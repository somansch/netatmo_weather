---
title: "建立 Netatmo 應用程式"
description: "開始之前：整合用來登入的 Netatmo 應用程式。"
---

整合使用你自己的應用程式登入，因此它的請求只算在你一個人頭上。

1. 在 [dev.netatmo.com/apps](https://dev.netatmo.com/apps) 登入並建立一個應用程式。
2. 輸入 `https://my.home-assistant.io/redirect/oauth` 作為**重新導向 URI**。
3. 複製**用戶端 ID** 與**用戶端密鑰**。設定時 Home Assistant 會要求輸入這兩項。

整合只會向 Netatmo 要求讀取你的氣象站的權限。
