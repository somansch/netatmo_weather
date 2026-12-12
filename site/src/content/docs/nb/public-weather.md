---
title: "Offentlige værområder"
description: "Områder med offentlige stasjoner, og hvordan du utelater enkeltstasjoner."
---

**Konfigurer** på integrasjonen legger til, endrer eller fjerner et område: et navn, en sirkel på kartet, og om stasjonenes verdier skal slås sammen til et gjennomsnitt eller den høyeste eller laveste skal brukes. Når du endrer et område, flytter du sirkelen, endrer størrelsen på den eller bytter beregning; navnet blir stående, fordi entitetene er knyttet til det.

Netatmo svarer også med stasjoner utenfor området det ble spurt om, i en test med opptil 2,5 km. Integrasjonen bruker bare stasjonene innenfor sirkelen du har satt; for et område som er overtatt fra den innebygde integrasjonen, de som ligger innenfor rektangelet der.

**Nedbør i dag** for et område er en verdi over stasjoner som kommer og går, så den kan falle. Den er derfor en vanlig måleverdi, ikke en stigende sum som på din egen regnmåler, og **Trend for nedbør i dag** sier om den har steget, falt eller stått stille siden forrige svar. Hvis den innebygde integrasjonen registrerte den som en sum, spør Home Assistant hva som skal gjøres med den statistikken etter en overtakelse.

## Utelate stasjoner

**Konfigurer → Utelat stasjoner fra et område** viser hver offentlige stasjon i et område, den nærmeste hjemmet ditt først, med avstand, sted, temperatur, om den har regn- eller vindmåler, og alderen på den siste målingen. Stasjonene du krysser av, teller ikke lenger. Diagnosesensorene til området viser hvor mange stasjoner verdiene bygger på, og hvor gammel den eldste målingen er.
