---
title: "Configuração"
description: "Adicionar a integração, dar nome aos dispositivos e assumir as entidades da integração nativa."
---

1. **Configuração → Dispositivos & serviços → Adicionar integração → Netatmo Weather Station.**
2. Introduza o ID de cliente e o segredo de cliente da sua aplicação e depois inicie sessão na Netatmo.
3. A configuração mostra então cada estação e cada módulo, um a seguir ao outro. Cada um tem o nome que tem na aplicação Netatmo; altere-o aí se quiser. Passa a ser o nome do dispositivo e o início dos nomes das entidades.
4. O último passo pergunta se quer usar o [webhook](../webhook/).

## Assumir as entidades da integração nativa

Se a integração Netatmo nativa estiver configurada, a configuração pergunta, para cada dispositivo, o que acontece às suas entidades existentes:

- **Assumir:** as entidades mantêm os IDs de entidade, os nomes, as áreas, as definições e o histórico. O dispositivo recebe o nome dado na configuração.
- **Criar novas:** o dispositivo recebe entidades novas, com IDs de entidade feitos a partir do seu novo nome. As antigas ficam na integração nativa.

As zonas meteorológicas públicas da integração nativa podem ser assumidas da mesma forma.

O Home Assistant só entrega entidades que não estejam em funcionamento, pelo que a integração nativa é **desativada** para isto - não eliminada. Se ela também servir outros produtos Netatmo, estes ficam parados até a voltar a ativar. Voltar a ativá-la traz de volta as suas próprias entidades meteorológicas com novos IDs de entidade; desative-as aí.
