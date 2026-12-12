---
title: "Konfiguration"
description: "Lägga till integrationen, namnge enheterna och ta över från den inbyggda integrationen."
---

1. **Inställningar → Enheter och tjänster → Lägg till integration → Netatmo Weather Station.**
2. Ange din apps klient-ID och klienthemlighet, och logga sedan in hos Netatmo.
3. Konfigurationen visar därefter varje station och modul, en i taget. Var och en heter som i Netatmo-appen; ändra namnet där om du vill. Det blir enhetens namn och början på entitetsnamnen.
4. Det sista steget frågar om [webhooken](../webhook/) ska användas.

## Ta över från den inbyggda integrationen

Om den inbyggda Netatmo-integrationen är konfigurerad frågar konfigurationen för varje enhet vad som ska hända med dess befintliga entiteter:

- **Ta över:** entiteterna behåller sina entitets-ID:n, namn, områden, inställningar och sin historik. Enheten får namnet från konfigurationen.
- **Skapa nya:** enheten får nya entiteter, med entitets-ID:n som bildas av dess nya namn. De gamla stannar hos den inbyggda integrationen.

De offentliga väderområdena i den inbyggda integrationen kan tas över på samma sätt.

Home Assistant lämnar bara över entiteter som inte är i drift, så den inbyggda integrationen **stängs av** för detta – den raderas inte. Om den också sköter andra Netatmo-produkter pausar de tills du slår på den igen. När du slår på den igen kommer dess egna väderentiteter tillbaka under nya entitets-ID:n; inaktivera dem där.
