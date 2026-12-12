---
title: "Offentliga väderområden"
description: "Områden med offentliga stationer, och hur enskilda stationer utesluts."
---

Med **Konfigurera** på integrationen lägger du till, ändrar eller tar bort ett område: ett namn, en cirkel på kartan, och om stationernas värden blir ett medelvärde eller om det högsta eller lägsta värdet används. När du ändrar ett område flyttar du cirkeln, ändrar dess storlek eller byter beräkning; namnet står kvar, eftersom entiteterna är knutna till det.

Netatmo svarar även med stationer utanför det område som efterfrågades, i ett test med upp till 2,5 km. Integrationen använder bara stationerna inom cirkeln du har angett; för ett område som har tagits över från den inbyggda integrationen, de inom dess rektangel.

**Nederbörd idag** för ett område är ett värde över stationer som kommer och går, så det kan sjunka. Det är därför ett vanligt mätvärde, inte en stigande summa som på din egen regnmätare, och **Trend för nederbörd idag** anger om det har stigit, sjunkit eller varit oförändrat sedan det senaste svaret. Om den inbyggda integrationen registrerade det som en summa frågar Home Assistant efter ett övertagande vad som ska göras med den statistiken.

## Utesluta stationer

**Konfigurera → Uteslut stationer från ett område** listar varje offentlig station i ett område, den som ligger närmast ditt hem först, med avstånd, ort, temperatur, om den har regn- eller vindmätare, och åldern på dess senaste mätning. Stationerna du kryssar för räknas inte längre. Områdets diagnostiksensorer visar hur många stationer dess värden bygger på och hur gammal den äldsta mätningen är.
