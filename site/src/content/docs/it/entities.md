---
title: "Entità create"
description: "Le entità di ogni dispositivo e le differenze rispetto all'integrazione nativa."
---

| Dispositivo | Entità |
|---|---|
| Stazione meteo | Temperatura, temperatura minima e massima oggi con i loro orari, umidità, anidride carbonica, rumore, pressione atmosferica, pressione assoluta, tendenza della temperatura, tendenza della pressione, intensità del segnale Wi-Fi, connettività, calibrazione CO₂, ultima misurazione, visto l'ultima volta, installazione, eventi webhook, ultimo evento webhook, richieste API nell'ultima ora |
| Modulo esterno | Temperatura, temperatura minima e massima oggi con i loro orari, umidità, tendenza della temperatura, batteria, tensione della batteria, intensità del segnale radio, connettività, ultima misurazione, visto l'ultima volta, installazione |
| Pluviometro | Precipitazioni attuali (ciò che ha contato l'ultima misurazione), precipitazioni nell'ultima ora (gli ultimi 60 minuti), precipitazioni oggi (da mezzanotte), batteria, tensione della batteria, intensità del segnale radio, connettività, ultima misurazione, visto l'ultima volta, installazione |
| Anemometro | Direzione del vento, velocità del vento, direzione delle raffiche, forza delle raffiche, vento più forte oggi con la sua direzione e la sua ora, batteria, tensione della batteria, intensità del segnale radio, connettività, ultima misurazione, visto l'ultima volta, installazione |
| Modulo interno aggiuntivo | Temperatura, temperatura minima e massima oggi con i loro orari, umidità, anidride carbonica, tendenza della temperatura, batteria, tensione della batteria, intensità del segnale radio, connettività, ultima misurazione, visto l'ultima volta, installazione |
| Area meteo pubblica | Temperatura, umidità, pressione atmosferica, precipitazioni attuali, precipitazioni nell'ultima ora, precipitazioni oggi, tendenza delle precipitazioni oggi, direzione del vento, velocità del vento, direzione delle raffiche, forza delle raffiche, stazioni, stazioni con pluviometro, stazioni con anemometro, misurazione più vecchia |

Ogni entità è abilitata per impostazione predefinita. L'intensità del segnale Wi-Fi e quella del segnale radio sono espresse in dBm, le tendenze hanno stati tradotti, la pressione è indicata in hPa e la versione del firmware è mostrata sul dispositivo. Le entità che l'integrazione nativa aveva creato disabilitate vengono abilitate quando sono acquisite; quelle che hai disabilitato tu restano disabilitate.

## Differenze rispetto all'integrazione nativa

- **Nessun sensore di raggiungibilità:** il sensore binario di connettività dice la stessa cosa. Il sensore dell'integrazione nativa non viene acquisito.
- **Nessuna direzione del vento e delle raffiche come testo:** i sensori di direzione in gradi mostrano da soli il punto cardinale.
- **Nessuna coordinata come attributo** sulle entità.
- **Precipitazioni nell'ultima ora** è una semplice misurazione in mm anziché un totale, perché sale e scende. Le statistiche che l'integrazione nativa ha registrato per questa entità restano; dall'acquisizione in poi contengono una media anziché una somma.
- **La direzione del vento e delle raffiche di un'area meteo pubblica** è la direzione media delle stazioni, qualunque calcolo usi l'area, e ogni stazione conta in base alla forza del suo vento. Le stazioni che segnalano -1 o esattamente 359° restano fuori dalla direzione: Netatmo invia questi valori per un anemometro senza direzione. L'integrazione nativa fa la media dei gradi come semplici numeri.
- **Pressione in hPa** anziché in mbar; i valori sono gli stessi e le statistiche esistenti proseguono.
