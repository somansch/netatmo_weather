---
title: "Visão geral"
description: "O que faz a integração Netatmo Weather Station para o Home Assistant, a quem se destina, e o início rápido."
---

Uma integração do Home Assistant para a **Netatmo Weather Station** e nada mais: a estação interior, o módulo exterior, o pluviómetro, o anemómetro e os módulos interiores adicionais, além das zonas meteorológicas públicas. Inicia sessão com uma aplicação Netatmo sua, pergunta à própria estação o que está a medir neste momento e traz consigo um cartão de dashboard.

O Home Assistant já tem uma integração Netatmo, e para muitos ela chega perfeitamente. Esta é para si se alguma destas afirmações for verdadeira:

- **Quer os valores interiores mais cedo do que de dez em dez minutos.** A cada 2 minutos pergunta-se à própria estação a temperatura, a humidade, o CO₂ e o ruído, tal como os mede nesse momento. A integração nativa lê o que a estação guardou por último na Netatmo, o que pode ter até dez minutos.
- **As suas entidades meteorológicas ficam indisponíveis de vez em quando.** O serviço da Netatmo tem falhas curtas várias vezes por dia. Aqui os últimos valores mantêm-se, o pedido seguinte chega mais cedo, e as entidades só ficam indisponíveis após 90 minutos sem dados novos.
- **Quer pedidos contados só para si.** A integração inicia sessão com uma aplicação que cria em dev.netatmo.com, em vez de uma que muitas instalações partilham. Define com que frequência ela pergunta, ela mostra quantos pedidos por hora isso dá, e avisa quando a Netatmo recusa um pedido por ser um a mais.
- **Quer os anos que a sua estação já mediu.** A integração carrega da Netatmo as horas para as quais o Home Assistant não tem estatísticas de longo prazo: o tempo anterior ao Home Assistant e as lacunas deixadas por falhas.
- **Quer mais do que a integração nativa mostra.** Pressão absoluta, a temperatura mínima e máxima do dia com as respetivas horas, tensão da bateria, intensidades de sinal em dBm, quando cada dispositivo mediu pela última vez e foi visto pela última vez, e tudo isto ativado desde o início.
- **Usa zonas meteorológicas públicas e quer saber em que assentam.** Só contam as estações dentro do círculo que desenha, é possível excluir estações individuais, e há sensores que dizem em quantas estações assenta um valor e que idade tem a medição mais antiga.
- **Quer ver num relance se tudo funciona.** O [cartão](card/) desenha o caminho que os dados percorrem da Internet, passando pela estação, até cada módulo, com intensidades de sinal e baterias.

Fique com a integração nativa se usa **termóstatos, câmaras, campainhas ou outros produtos** da Netatmo - esta integração não os suporta - ou se as entidades meteorológicas dela fazem tudo o que precisa. As duas podem funcionar lado a lado: a nativa para os outros produtos, esta para a estação meteorológica. Pode [assumir as entidades meteorológicas existentes](setup/#assumir-as-entidades-da-integração-nativa) com os seus IDs de entidade, nomes e histórico, dispositivo a dispositivo.

## Início rápido

1. **Crie uma aplicação Netatmo** em dev.netatmo.com - uma só vez, dois minutos. Veja [Criar uma aplicação Netatmo](netatmo-app/).
2. **Instale** através do [Marketplace (HACS)](installation/#marketplace-hacs) ou [manualmente](installation/#manual) e depois reinicie o Home Assistant.
3. Vá a **Configuração → Dispositivos & serviços → Adicionar integração** e procure “Netatmo Weather Station”. Introduza o ID de cliente e o segredo de cliente da sua aplicação e depois inicie sessão na Netatmo.
4. A configuração mostra cada estação e cada módulo, um a seguir ao outro: dê-lhe um nome e escolha se [assume](setup/#assumir-as-entidades-da-integração-nativa) as entidades que a integração nativa já tem para ele.
5. Escolha se quer usar o [webhook](webhook/). Feito - o histórico começa a ser carregado em segundo plano.
6. Ponha-o num dashboard: **Adicionar cartão → Netatmo Weather Station** dá-lhe o [cartão que vem com a integração](card/).

A configuração é só isto. As outras páginas tratam cada parte com mais pormenor.
