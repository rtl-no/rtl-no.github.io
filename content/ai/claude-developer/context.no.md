---
title: "Kontekst og hurtigbuffer"
translationKey: ccdv-context
eyebrow: "CCDV-F · 7/10"
summary: "Mål hvor mye inndata som gjenbrukes og hvor mye plass som gjenstår."
last_reviewed: "18. desember 2026"
---

[← Hele læringsløpet](/no/ai/claude-developer/)

## Sett budsjett før sending

Reserver svarplass, fjern doble logger, oppsummer tidligere valg og hent bare relevante avsnitt. Behold verktøykall med resultater. Bruk modellens tokenberegning eller API-et for tokentelling ved reelle kall.

Mellomlagring gjenbruker behandling av identiske prefikser. Legg verktøy og lange faste instrukser først og tidsstempler og spørsmål sist. En eksplisitt grense med cache_control markerer slutten på gjenbrukbart innhold. Endres en tidligere definisjon, kan treffet forsvinne. Sjekk modellens minstelengde og utløpstid ved manglende treff. Leste tokener opptar fortsatt plass. Sammenlign egne priser for lesing, skriving, vanlige inndata og svar.

## Undersøk forbruk lokalt

Kjør dette TypeScript-eksempelet i TypeScript Playground. Sett inn faktiske forbrukstall fra to kall til samme modell. Eksempelvinduet er bevisst lite.

## Prøv selv

~~~typescript
type Usage = {
  input_tokens: number
  cache_read_input_tokens?: number | null
  cache_creation_input_tokens?: number | null
}

function budget(u: Usage, capacity: number, reserve: number) {
  const read = u.cache_read_input_tokens ?? 0
  const written = u.cache_creation_input_tokens ?? 0
  const total = read + written + u.input_tokens
  return { total, spare: capacity - reserve - total,
           reused: total ? read / total : 0 }
}

console.log(budget({input_tokens: 200, cache_read_input_tokens: 300,
  cache_creation_input_tokens: 100}, 1000, 250))
~~~

Forvent total 600, spare 150 og reused 0,5. Flytt 300 tokener fra lesing til vanlige inndata. Gjenbruken faller til null mens plassen er uendret. Negativ rest betyr at du må redusere forespørselen eller reserven.

## Gå videre

- [Ta tematesten · 20](/no/ai/claude-developer/test-context/)
- [Dokumentasjon · Kontekst og hurtigbuffer](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- [Neste · Gjenfinning og strukturerte svar](/no/ai/claude-developer/data/)
