---
title: "安裝"
description: "透過 Marketplace (HACS) 或手動安裝整合。"
---

需要 Home Assistant **2026.9** 或更新版本，以及一個[你自己的 Netatmo 應用程式](../netatmo-app/)。

## 你會得到什麼

一次下載，兩樣東西：

- **整合**本身。
- **[儀表板面板](../card/)**。由整合提供並交給每個儀表板，因此不必把檔案複製到 `www`，也不必註冊資源。
  第一次安裝後，請載入一次儀表板頁面，因為已經開著的頁面還沒有這張面板的任何內容。從那之後，更新會自行送達每個開著的頁面：Home Assistant 重新啟動後，面板會檢查目前提供的是哪個版本，並就地換上新版本，不必重新載入，也不必清除快取。

## Marketplace (HACS)

建議的方式。在 Netatmo Weather Station 進入 Marketplace 的預設清單之前，請把它新增為自訂儲存庫：

[![在 My Home Assistant 上開啟 Marketplace 儲存庫](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)

1. 點擊上方的按鈕，或在 Home Assistant 中開啟 Marketplace (HACS)，從三個點的選單選擇**自訂儲存庫 (Custom repositories)**，並把 `https://github.com/somansch/netatmo_weather` 新增為**整合 (Integration)**
2. 搜尋「Netatmo Weather Station」並點擊**下載 (Download)**
3. 重新啟動 Home Assistant

## 手動

從[最新版本](https://github.com/somansch/netatmo_weather/releases/latest)下載 `netatmo_weather.zip`，並解壓縮到 `config/custom_components/netatmo_weather`：

```bash
mkdir -p custom_components/netatmo_weather
cd custom_components/netatmo_weather
wget https://github.com/somansch/netatmo_weather/releases/latest/download/netatmo_weather.zip
unzip netatmo_weather.zip
rm netatmo_weather.zip
```
