---
title: "Drift"
translationKey: ccdv-production
eyebrow: "CCDV-F · 10/10"
summary: "Velg når du skal prøve igjen og når du skal stoppe."
last_reviewed: "18. desember 2026"
---

[← Hele læringsløpet](/no/ai/claude-developer/)

## Finn feilen

Angi anthropic-version og content-type application/json ved direkte HTTP-kall. Ta vare på request-id fra svaret til brukerstøtte og utelat private data. Rett en ugyldig forespørsel ved 400 eller autentiseringen ved 401 før nytt forsøk. Respekter retry-after ved 429. Kode 529 betyr overbelastning. Samordne SDK-ets nye forsøk med eget budsjett så antall forsøk ikke mangedobles.

Begrens samtidighet med en semafor. Øk ventetiden etter midlertidige feil og legg til tilfeldig variasjon så klientene sprer forsøkene. En kretsbryter stanser kall ved vedvarende feil. Avklar om skriving skjedde før nytt forsøk.

## Følg en utrulling

Mål tid til første token, samlet svartid med verktøy, fullføringer per sekund og feilandel. Skyggekjør en kandidat med skriving avslått. Slipp så til en liten prøvegruppe og rull tilbake hvis feilene øker. Bruk asynkrone satser for nattarbeid. TypeScript-simuleringen under håndterer numeriske retry-after-verdier i sekunder for lesekall.

## Prøv selv

~~~typescript
function delayMs(status: number, retry: number, remaining: number,
                 afterSeconds = 0, random = Math.random()) {
  if (![429, 529, 503].includes(status) || retry >= 3) return null
  const wait = Math.max(afterSeconds * 1000, 250 * 2 ** retry)
             + Math.floor(random * 200)
  return wait < remaining ? wait : null
}

console.log(delayMs(429, 0, 5000, 2, 0.5))
console.log(delayMs(401, 0, 5000))
console.log(delayMs(529, 2, 800))
~~~

Kjør i TypeScript Playground. Forvent 2100 ms, null og null. Siste forsøk ville overskredet tiden. Sett budsjettet til 2000 ms og kontroller at ventetiden er mellom 1000 og 1199 ms.

## Gå videre

- [Ta tematesten · 20](/no/ai/claude-developer/test-production/)
- [Dokumentasjon · Drift](https://platform.claude.com/docs/en/api/errors)
- [Sluttoppgave og prøveeksamener](/no/ai/claude-developer/)
