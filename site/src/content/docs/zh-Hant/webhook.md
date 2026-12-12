---
title: "Webhook"
description: "webhook 帶來什麼、需要什麼，以及何時該關閉它。"
---

使用 webhook 後，除了[請求](../requests/)之外，Netatmo 還會主動把氣象站的新數值傳送給 Home Assistant。如果某個事件太晚到達，帶來的數值比目前顯示的還舊，就會被忽略。

Netatmo 必須能從網際網路透過 **https** 連上你的 Home Assistant。整合會依下列順序使用：

1. Home Assistant Link（原名 Home Assistant Cloud）的 webhook 網址，如果你有訂閱的話，
2. **設定 → 系統 (System) → 網路 (Network)** 中的外部網址。

只有路徑 `/api/webhook/<random ID>` 必須能連上，並且要在 Netatmo 會呼叫的連接埠之一（80、88、443、9443）。每個事件都以你的應用程式的用戶端密鑰簽署，簽章錯誤的事件會被拒絕。沒有公開的 https 網址時，整合只靠它的請求運作。

**關閉 webhook。** 一個 Netatmo 應用程式只能容納少數幾個 webhook 網址。如果內建 Netatmo 整合把同一個 Netatmo 應用程式用於其他裝置並且需要 webhook，請在這裡將其關閉：在設定流程的最後一步，或之後在**設定 → 氣象站的請求與 webhook** 中。關閉時只會在 Netatmo 收回這個整合的網址；其他網址會保留。

**被佔用的位置。** Netatmo 會一直保留 webhook 網址，直到它被收回為止。如果空間被先前安裝留下的網址佔滿，整合會用自己的網址取代它，並在日誌中說明。診斷資料下載會列出 Netatmo 為你的應用程式保存的主機。

氣象站上有兩個診斷感測器顯示收到了什麼：**Webhook 事件**計算事件的數量，**上次 webhook 事件**則保存最近一次事件的時間。兩者在重新啟動後都會延續。診斷資料下載還會加上狀態、被拒絕的事件與最近收到的事件。
