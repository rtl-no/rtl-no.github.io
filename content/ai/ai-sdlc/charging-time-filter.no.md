---
title: "Øvelse i å levere et ladetidsfilter"
translationKey: ai-sdlc-charging-time-filter
module: "01"
weight: 10
track: "Fra behov til drift"
duration: "25 min"
level: "Praktisk øvelse"
summary: "Avklar hva «en halvtime» betyr for en bilkjøper. Følg grensen gjennom søket, testene og beslutningen om utrulling."
outcomes: ["Gjøre en produktregel om til etterprøvbare eksempler","Forklare hvilket ansvar som ligger hos agenten, CI og teamet","Velge hvordan teamet skal reagere på et problem i produksjon"]
next: { url: "/ai/ai-sdlc/pilot-selection/", label: "Neste modul om pilotvalg" }
---

## Oppdraget

En bilkjøper vil finne modeller som lader fra 10 til 80 prosent på en halvtime. Katalogen lagrer sekunder, viser hele minutter og deler trefflisten over flere sider. Produkteieren bekrefter at «en halvtime» omfatter biler som bruker nøyaktig 30 minutter. En bil uten måling skal vises når filteret er av, og skjules når det er på.

### Skriv forventningene før agenten får saken

| Bil | Registrert tid | Ladetid i trefflisten |
|---|---:|---|
| A | 1 799 sekunder | 30 min |
| B | 1 800 sekunder | 30 min |
| C | 1 801 sekunder | 30 min |
| D | Ukjent | – |

Skriv hvilke bil-ID-er søke-API-et skal returnere med filteret på og av. Legg så bil B på side to i den ufiltrerte listen. Forklar hvor filteret må brukes for at B fortsatt skal kunne komme med. Skriv til slutt teksten som skal stå ved avkrysningsfeltet.

### Gå gjennom endringsforslaget

Agenten har endret serversøket. CI viser at de fire bilene gir forventede treff, og i forhåndsvisningen står det «Under 30 minutter». Du skal avgjøre om endringen kan flettes. Skriv én kommentar til agenten med hva du vil ha endret, og hvordan rettelsen skal kontrolleres.

Lag en kort leveranseplan. Hvem godkjenner regelen? Hvilke kontroller kan CI kjøre på hver ny versjon? Hvem kan slippe funksjonen til bilkjøperne og slå den av igjen?

## Løsningsforslag

Med filteret på skal API-et returnere **A og B**. Med filteret av skal **A, B, C og D** være tilgjengelige på tvers av resultatsidene. Betingelsen er «kjent verdi på høyst 1 800 sekunder». Bruk den i serversøket før sideinndeling. Avrunding til hele minutter ville også gitt C plass i trefflisten.

Be agenten endre teksten til **«30 minutter eller mindre»**. En API-test kan bekrefte at B er med. En nettlesertest kan slå av og på filteret og kontrollere både etikett og treff. Den som gjennomgår endringen, må lese etiketten opp mot regelen produkteieren godkjente.

| Beslutning | Ansvar og grunnlag |
|---|---|
| Klar for implementering | Produkteieren godkjenner grensen og regelen for manglende måling. Utvikleren legger eksemplene i saken. |
| Klar for fletting | Agenten foreslår endringen. CI tester den aktuelle versjonen i et eget miljø. En kodeansvarlig vurderer resultatet og godkjenner. |
| Klar for trafikk | Den utrullingsansvarlige åpner funksjonsflagget for en liten gruppe etter test av bygget. Driftsvakten kan stenge flagget ved problemer. |

## Kunnskapssjekk

Etter utrulling er svartiden stabil, men mange filtrerte søk gir null treff. Hva undersøker du først?

**Mulig svar:** Sammenlign resultatene med hvor mange biler som har en kjent ladetid i samme utvalg. Manglende data kan forklare tomme treff selv når regelen virker. Hvis svartiden i stedet øker kraftig, kan driftsvakten stenge flagget og sammenligne søket med og uten filteret.

Se hvordan saken, agentens arbeidsmiljø, CI og utrullingen henger sammen i [arkitekturguiden om programvarefabrikker]({{< relref "/ai/software-factories" >}}).
