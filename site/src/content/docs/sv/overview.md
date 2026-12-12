---
title: "Översikt"
description: "Vad integrationen Netatmo Weather Station för Home Assistant gör, vem den är till för, och snabbstarten."
---

En Home Assistant-integration för **Netatmo Weather Station** och inget annat: inomhusstationen, utomhusmodulen, regnmätaren, vindmätaren och extra inomhusmoduler, plus offentliga väderområden. Den loggar in med en egen Netatmo-app, frågar stationen själv vad den mäter just nu, och har med sig ett dashboardkort.

Home Assistant har redan en Netatmo-integration, och för många räcker den gott. Den här är till för dig om något av följande stämmer:

- **Du vill ha innevärdena oftare än var tionde minut.** Stationen själv tillfrågas var 2:a minut om temperatur, luftfuktighet, CO₂ och ljudnivå, så som den mäter dem i det ögonblicket. Den inbyggda integrationen läser det som stationen senast sparade hos Netatmo, vilket är upp till tio minuter gammalt.
- **Dina väderentiteter blir otillgängliga då och då.** Netatmos tjänst har korta avbrott flera gånger om dagen. Här står de senaste värdena kvar, nästa förfrågan kommer tidigare, och entiteter blir otillgängliga först efter 90 minuter utan nya data.
- **Du vill ha förfrågningar som räknas för dig ensam.** Integrationen loggar in med en app som du skapar på dev.netatmo.com i stället för en som många installationer delar. Du bestämmer hur ofta den frågar, den visar hur många förfrågningar i timmen det blir, och den säger till när Netatmo avvisar en förfrågan som en för mycket.
- **Du vill ha åren som din station redan har mätt.** Integrationen hämtar timmarna som Home Assistant saknar långtidsstatistik för från Netatmo: tiden före Home Assistant och luckor efter avbrott.
- **Du vill ha mer än den inbyggda integrationen visar.** Absolut lufttryck, dagens lägsta och högsta temperatur med tidpunkter, batterispänning, signalstyrkor i dBm, när varje enhet senast mätte och senast sågs, och allt är aktiverat från början.
- **Du använder offentliga väderområden och vill veta vad de bygger på.** Bara stationerna inom cirkeln du ritar räknas, enskilda stationer kan uteslutas, och sensorer anger hur många stationer ett värde bygger på och hur gammal den äldsta mätningen är.
- **Du vill se med en enda blick om allt fungerar.** [Kortet](card/) ritar vägen som datan tar från internet via stationen till varje modul, med signalstyrkor och batterier.

Stanna hos den inbyggda integrationen om du använder Netatmos **termostater, kameror, dörrklockor eller andra produkter** – den här integrationen stöder dem inte – eller om dess väderentiteter gör allt du behöver. Båda kan köras sida vid sida: den inbyggda för de andra produkterna, den här för väderstationen. Du kan [ta över de befintliga väderentiteterna](setup/#ta-över-från-den-inbyggda-integrationen) med deras entitets-ID:n, namn och historik, enhet för enhet.

## Snabbstart

1. **Skapa en Netatmo-app** på dev.netatmo.com – en gång, två minuter. Se [Skapa en Netatmo-app](netatmo-app/).
2. **Installera** via [Marketplace (HACS)](installation/#marketplace-hacs) eller [manuellt](installation/#manuellt), och starta sedan om Home Assistant.
3. Gå till **Inställningar → Enheter och tjänster → Lägg till integration** och sök efter ”Netatmo Weather Station”. Ange din apps klient-ID och klienthemlighet, och logga sedan in hos Netatmo.
4. Konfigurationen visar varje station och modul, en i taget: ge den ett namn och välj om den [tar över](setup/#ta-över-från-den-inbyggda-integrationen) entiteterna som den inbyggda integrationen redan har för den.
5. Välj om [webhooken](webhook/) ska användas. Klart – historiken börjar hämtas i bakgrunden.
6. Lägg det på en dashboard: **Lägg till kort → Netatmo Weather Station** ger dig [kortet som följer med integrationen](card/).

Det är hela konfigurationen. De andra sidorna går djupare in på de enskilda delarna.
