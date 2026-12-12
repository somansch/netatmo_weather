---
title: "インストール"
description: "Marketplace (HACS) から、または手動で統合をインストールする。"
---

Home Assistant **2026.9** 以降と、[自分専用の Netatmo アプリ](../netatmo-app/)が必要です。

## 含まれるもの

1 回のダウンロードで、次の 2 つが入ります。

- **統合**本体。
- **[ダッシュボードカード](../card/)**。統合が配信し、すべてのダッシュボードに渡すので、`www` にコピーするファイルも、登録するリソースもありません。
  初回のインストール後は、ダッシュボードのページを一度読み込み直してください。すでに開いているページには、まだカードが何も入っていません。それ以降は、更新が開いているすべてのページに自動で届きます。Home Assistant の再起動後、カードは配信されているバージョンを確認し、その場で新しいものに入れ替わります。再読み込みもキャッシュの削除も不要です。

## Marketplace (HACS)

おすすめの方法です。Netatmo Weather Station が Marketplace の既定のリストに入るまでは、カスタムリポジトリとして追加します。

[![My Home Assistant で Marketplace のリポジトリを開く](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)

1. 上のボタンをクリックします。または、Home Assistant で Marketplace (HACS) を開き、3 点メニューからカスタムリポジトリ (**Custom repositories**) を選び、`https://github.com/somansch/netatmo_weather` を種類「統合」(**Integration**) として追加します
2. 「Netatmo Weather Station」を検索し、ダウンロード (**Download**) をクリックします
3. Home Assistant を再起動します

## 手動

[最新のリリース](https://github.com/somansch/netatmo_weather/releases/latest)から `netatmo_weather.zip` をダウンロードし、`config/custom_components/netatmo_weather` に展開します。

```bash
mkdir -p custom_components/netatmo_weather
cd custom_components/netatmo_weather
wget https://github.com/somansch/netatmo_weather/releases/latest/download/netatmo_weather.zip
unzip netatmo_weather.zip
rm netatmo_weather.zip
```
