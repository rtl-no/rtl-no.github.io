---
title: "Claude Certified Developer – Foundations"
eyebrow: "CCDV-F"
translationKey: ccdv
summary: "Bygg en ordreassistent som kan spore en sending, vise til returreglene og stoppe når grunnlaget mangler. Øv med 200 egenproduserte spørsmål fordelt på ti leksjoner."
last_reviewed: "18. desember 2026"
---

Begynn med [første API-kall](/no/ai/claude-developer/api/). Ta én leksjon per økt. Kjør eksempelet, endre én verdi og forutsi utfallet før du tar tematesten.

Dette uavhengige opplegget følger [Anthropics offentlige rollebeskrivelse](https://claude.com/resources/articles/four-role-based-claude-certifications). Sjekk gjeldende mål og [eksamenstilgang](https://www.pearsonvue.com/us/en/anthropic.html) i virksomhetens Partner Academy. Det åpne [API-kurset](https://academy.claude.com/courses/building-with-the-claude-api) gir flere øvelser.

## Leksjoner og øvelser

| # | Leksjon | Spørsmål |
|---|---|---|
| 1 | [Messages API](/no/ai/claude-developer/api/) | [Test 1 · 20](/no/ai/claude-developer/test-api/) |
| 2 | [Instruksjoner](/no/ai/claude-developer/prompts/) | [Test 2 · 20](/no/ai/claude-developer/test-prompts/) |
| 3 | [Verktøydefinisjoner](/no/ai/claude-developer/tools/) | [Test 3 · 20](/no/ai/claude-developer/test-tools/) |
| 4 | [Verktøykall](/no/ai/claude-developer/execution/) | [Test 4 · 20](/no/ai/claude-developer/test-execution/) |
| 5 | [Agentflyt](/no/ai/claude-developer/agents/) | [Test 5 · 20](/no/ai/claude-developer/test-agents/) |
| 6 | [Model Context Protocol](/no/ai/claude-developer/mcp/) | [Test 6 · 20](/no/ai/claude-developer/test-mcp/) |
| 7 | [Kontekst og hurtigbuffer](/no/ai/claude-developer/context/) | [Test 7 · 20](/no/ai/claude-developer/test-context/) |
| 8 | [Gjenfinning og strukturerte svar](/no/ai/claude-developer/data/) | [Test 8 · 20](/no/ai/claude-developer/test-data/) |
| 9 | [Evaluering](/no/ai/claude-developer/evals/) | [Test 9 · 20](/no/ai/claude-developer/test-evals/) |
| 10 | [Drift](/no/ai/claude-developer/production/) | [Test 10 · 20](/no/ai/claude-developer/test-production/) |

## Prøveeksamener

Hver prøve har fem spørsmål fra hver leksjon. De fire prøvene fordeler de samme 200 spørsmålene uten overlapp. Spar én prøve til slutt. Sett av en time per prøve. Svarene ligger på siden til du nullstiller eller laster den på nytt.

- [Prøveeksamen 1](/no/ai/claude-developer/exam-1/)
- [Prøveeksamen 2](/no/ai/claude-developer/exam-2/)
- [Prøveeksamen 3](/no/ai/claude-developer/exam-3/)
- [Prøveeksamen 4](/no/ai/claude-developer/exam-4/)

Sikt mot 43 av 50. Det er et personlig øvingsmål. Spørsmål, tidsbruk og poeng er uavhengige av den offisielle eksamenen. Les forklaringen ved hvert feil svar og kjør tilhørende eksempel på nytt.

## Sluttoppgave

Kombiner leksjon 3–5 med regelsøket i leksjon 8. Gi assistenten fire saker på begge språk. Ordre A1 skal gi registrert status. En ukjent ordre skal føre til et avklaringsspørsmål. Et returspørsmål skal gi kilde-ID. Et refusjonskrav skal gå til manuell godkjenning uten skriving. Kontroller både verktøykallene og teksten. Gjenta hvert tilfelle tre ganger og registrer riktighet, kall, tokener og tidsbruk.

## Huskeliste

- Send hele assistant-replikken videre. Koble hvert resultat med ID i neste user-replikk.
- Sjekk stoppårsaken før tolking. Valider forretningsregler etterpå.
- Legg fast innhold først. Tell mellomlagrede tokener i kontekstbudsjettet.
- Mål søk og svarkvalitet hver for seg. Begrens kall, kostnad og tid.
