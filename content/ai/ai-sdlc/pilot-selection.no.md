---
title: "Velg og vurder en AI-pilot"
translationKey: ai-sdlc-pilot-selection
module: "02"
weight: 20
track: "Team og måling"
duration: "35 min"
level: "Praktisk øvelse"
summary: "Lag et énsides pilotforslag med en avgrenset oppgave, en sammenligning og en regel for når teamet skal fortsette, justere eller stoppe."
outcomes: ["Velge oppgaver som er sammenlignbare og kan verifiseres","Måle gjennomløpstid og omarbeid sammen med kvalitet","Begrunne en beslutning om videre bruk"]
---

## Finn en oppgave der teamet kan se om AI hjelper

Et katalogteam vurderer tre kandidater: legge til søkefiltre, skrive om hele søketjenesten eller la en agent håndtere hendelser i produksjon. Teamet har tidligere levert flere filtre på vanlig måte. De har registrert start og slutt på arbeidet, og de kan kjøre de samme API-testene på en endring foreslått av en agent.

**Oppgave:** Velg én kandidat. Forklar hva teamet vil lære, hva agenten får gjøre, og hva som skjer hvis forsøket feiler. Skriv deretter forslaget på én side. Bruk spørsmålene nedenfor.

| Felt i pilotforslaget | Spørsmål som må besvares |
|---|---|
| Hypotese og utvalg | Hvilken type oppgave kan bli bedre? Hvilke saker teller, og hvilke faller utenfor? |
| Tilgang og ansvar | Hva kan agenten lese og endre? Hvem godkjenner fletting og utrulling? |
| Sammenligning | Hvordan velger du tidligere eller samtidige saker med tilsvarende omfang og testkrav? |
| Målinger | Hvor begynner og slutter gjennomløpstiden? Hvordan registreres omarbeid og feil etter utrulling? |
| Beslutning | Hvilke funn vil få teamet til å fortsette, justere eller avbryte? Hvem tar beslutningen? |

## Et utfylt eksempel

**Hypotese.** En kodeagent kan korte ned tiden fra en filtersak er klar til funksjonen er ute hos brukerne. Velg de neste seks enkle filterendringene. Sakene skal bruke eksisterende katalogdata og kunne leveres bak et funksjonsflagg. Endringer som krever nytt datagrunnlag eller en databasemigrering faller utenfor. Registrer utvalget før første forsøk. Også avbrutte agentforsøk inngår i vurderingen.

**Arbeidsdeling.** Produkteieren og en utvikler avtaler grenseverdier og testeksempler. Agenten kan lese repoet, endre kode på en arbeidsgren og kjøre tester med testdata. En kodeansvarlig vurderer endringen, og utrullingsansvarlig styrer flagget. Hvis agenten står fast, tar utvikleren over samme sak og registrerer tidsbruken.

**Sammenligning.** Finn seks tidligere filterendringer med de samme opptakskriteriene. Bruk samme start- og sluttpunkt i begge grupper. Registrer venting på kodegjennomgang. Hvis én gruppe hadde en lang utgivelsespause, vis dette sammen med tallene.

| Mål | Slik måles det i begge grupper |
|---|---|
| Gjennomløpstid | Tid fra saken er klar for implementering til filteret er tilgjengelig for første brukergruppe. Vis median og enkeltsaker. |
| Omarbeid | Minutter en utvikler bruker på å rette eller be om endringer etter første endringsforslag. Bruk reviewlogg supplert med tidsnotater. |
| Feil etter utrulling | Tell feil knyttet til hver sak i de første sju dagene etter utrulling. Oppgi alvorlighetsgrad og om flagget måtte stenges. |

**Beslutningsregel.** Teamet avtaler på forhånd å prøve en ny gruppe filtersaker hvis median gjennomløpstid går ned, median omarbeid holder seg på samme nivå eller lavere og piloten er uten alvorlige produksjonsfeil. Hvis omarbeidet øker, undersøker teamet reviewkommentarene og justerer arbeidsmåten før neste forsøk. Ved en alvorlig feil pauses piloten mens teamet undersøker årsaken. Produkteieren og den teknisk ansvarlige fatter beslutningen sammen.

## Tolk resultatet

Anta følgende **konstruerte øvingstall** for de to gruppene:

| | Tidligere saker | Pilotsaker |
|---|---:|---:|
| Median gjennomløpstid | 12 timer | 8 timer |
| Median omarbeid | 20 min | 45 min |
| Alvorlige feil etter utrulling | 0 | 0 |

Vil du utvide, justere eller stoppe? Skriv en begrunnelse med to av målene og foreslå én konkret endring.

**Løsningsforslag.** Juster. Sakene gikk raskere gjennom systemet, men utviklerne brukte mer enn dobbelt så lang tid på omarbeid. Les kommentarene på sakene med mest omarbeid. Hvis de ofte gjelder misforståtte grenseverdier, legg forventede treff i saken før agenten starter. Gjenta med en sammenlignbar gruppe. Seks saker gir et grunnlag for å utforme neste forsøk, og andre typer utviklingsarbeid må vurderes særskilt.
