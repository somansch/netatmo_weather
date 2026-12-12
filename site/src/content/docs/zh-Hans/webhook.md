---
title: "Webhook"
description: "webhook 带来什么、需要什么，以及什么时候该关闭它。"
---

使用 webhook 后，除了[请求](../requests/)之外，Netatmo 还会主动把气象站的新数值发送给 Home Assistant。迟到的事件如果带的数值比当前显示的还旧，就会被忽略。

Netatmo 必须能从互联网通过 **https** 访问你的 Home Assistant。集成按以下顺序使用：

1. Home Assistant Link（原 Home Assistant Cloud）的 webhook 地址，如果你有订阅，
2. **设置 → 系统 → 网络**（Settings → System → Network）中的外部 URL。

只有路径 `/api/webhook/<随机 ID>` 需要能被访问，并且要在 Netatmo 调用的端口之一上（80、88、443、9443）。每个事件都用你的应用的客户端密钥签名，签名错误的事件会被拒绝。没有公共的 https 地址时，集成仅靠它的请求工作。

**关闭它。** 一个 Netatmo 应用只能容纳少量 webhook 地址。如果内置的 Netatmo 集成用同一个 Netatmo 应用为其他设备服务并且需要 webhook，请在这里把它关闭：在设置的最后一步，或者之后在**配置 → 气象站的请求和 webhook** 中。关闭它只会在 Netatmo 撤回本集成的地址；其他地址保留。

**被占用的位置。** Netatmo 会一直保留一个 webhook 地址，直到它被撤回。如果空位被以前某次安装的地址占满，集成会用自己的地址替换它，并在日志中说明。诊断信息下载中列出了 Netatmo 为你的应用保存的主机。

气象站上的两个诊断传感器显示收到了什么：**Webhook 事件**统计事件的数量，**上次 webhook 事件**保存最近一次事件的时间。两者在重启后都会接着计。诊断信息下载中还包含状态、被拒绝的事件和最近收到的事件。
