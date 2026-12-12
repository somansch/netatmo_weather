---
title: "创建 Netatmo 应用"
description: "开始之前：集成用来登录的 Netatmo 应用。"
---

集成用你自己的应用登录，所以它的请求只为你一人计数。

1. 在 [dev.netatmo.com/apps](https://dev.netatmo.com/apps) 登录并创建一个应用。
2. 把 `https://my.home-assistant.io/redirect/oauth` 填为**重定向 URI**（redirect URI）。
3. 复制**客户端 ID**（client ID）和**客户端密钥**（client secret）。Home Assistant 在设置时会要求输入这两项。

集成只向 Netatmo 请求读取你的气象站的权限。
