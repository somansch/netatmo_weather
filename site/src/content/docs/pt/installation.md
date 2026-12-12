---
title: "Instalação"
description: "Instalar a integração através do Marketplace (HACS) ou à mão."
---

Precisa do Home Assistant **2026.9** ou mais recente, e de uma [aplicação Netatmo sua](../netatmo-app/).

## O que recebe

Duas coisas, numa só transferência:

- A **integração** propriamente dita.
- O **[cartão de dashboard](../card/)**. É servido pela integração e entregue a todos os dashboards, pelo que não há nenhum ficheiro a copiar para `www` nem nenhum recurso a registar.
  Depois da primeira instalação, carregue a página do dashboard uma vez - uma página que já está aberta ainda não tem nada do cartão. A partir daí, uma atualização chega sozinha a todas as páginas abertas: depois de o Home Assistant reiniciar, o cartão verifica que versão está a ser servida e adota a nova no próprio lugar, sem recarregar a página e sem limpar a cache.

## Marketplace (HACS)

A forma recomendada. Enquanto a Netatmo Weather Station não estiver na lista predefinida do Marketplace, adicione-a como repositório personalizado:

[![Abrir o repositório do Marketplace no My Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=somansch&repository=netatmo_weather&category=Integration)

1. Clique no botão acima - ou abra o Marketplace (HACS) no Home Assistant, escolha os repositórios personalizados (**Custom repositories**) nos três pontos e adicione `https://github.com/somansch/netatmo_weather` como **Integration**
2. Procure “Netatmo Weather Station” e clique em transferir (**Download**)
3. Reinicie o Home Assistant

## Manual

Transfira `netatmo_weather.zip` da [versão mais recente](https://github.com/somansch/netatmo_weather/releases/latest) e extraia-o para `config/custom_components/netatmo_weather`:

```bash
mkdir -p custom_components/netatmo_weather
cd custom_components/netatmo_weather
wget https://github.com/somansch/netatmo_weather/releases/latest/download/netatmo_weather.zip
unzip netatmo_weather.zip
rm netatmo_weather.zip
```
