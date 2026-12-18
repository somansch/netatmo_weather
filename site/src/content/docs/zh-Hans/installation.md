---
title: "安装"
description: "通过 Marketplace (HACS) 或手动安装集成。"
---

需要 Home Assistant **2026.9** 或更新版本，以及一个[你自己的 Netatmo 应用](../netatmo-app/)。

## 你会得到什么

一次下载，两样东西：

- **集成**本身。
- **[仪表盘卡片](../card/)**。它由集成提供并交给每个仪表盘，所以不用把文件复制到 `www`，也不用注册资源。
  首次安装后，请重新加载一次仪表盘页面——已经打开的页面里还没有卡片的任何内容。此后，更新会自行到达每个打开的页面：Home Assistant 重启后，卡片会检查当前提供的是哪个版本，并就地换上新版本，不用重新加载，也不用清除缓存。

## Marketplace (HACS)

推荐的方式。Netatmo Weather Station 已在 Marketplace 的默认列表中——Marketplace 是 Home Assistant 2026.11 自带的商店，在更早的版本上则是 HACS——因此无需添加仓库：

[![在 My Home Assistant 中打开 Marketplace 存储库](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)

1. 点击上面的按钮，或在 Home Assistant 中打开 Marketplace (HACS) 并搜索“Netatmo Weather Station”
2. 点击**下载**

## 手动

从[最新版本](https://github.com/somansch/netatmo_weather/releases/latest)下载 `netatmo_weather.zip`，并解压到 `config/custom_components/netatmo_weather`：

```bash
mkdir -p custom_components/netatmo_weather
cd custom_components/netatmo_weather
wget https://github.com/somansch/netatmo_weather/releases/latest/download/netatmo_weather.zip
unzip netatmo_weather.zip
rm netatmo_weather.zip
```
