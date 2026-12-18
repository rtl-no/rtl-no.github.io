---
title: "Gjenfinning og strukturerte svar"
translationKey: ccdv-data
eyebrow: "CCDV-F · 8/10"
summary: "Finn en regel, returner JSON og sjekk påstanden mot kilden."
last_reviewed: "18. desember 2026"
---

[← Hele læringsløpet](/no/ai/claude-developer/)

## Hent belegg

Del dokumenter i sammenhengende avsnitt med stabile ID-er. Indekser endringer på nytt. Filtrer på konto og dato før rangering. Nøkkelordsøk passer serienumre. Vektorrepresentasjoner finner omskrivinger gjennom semantisk likhet. Hybridsøk kombinerer begge. Ranger kandidatene på nytt, fjern duplikater og ta med tilstøtende definisjoner ved behov. Avstå fra svar hvis grunnlaget mangler.

## Valider resultatet

Bruk output_config.format for strukturert svar på en støttet modell. Verktøyets input_schema beskriver argumentene. Unngå motstridende stoppsekvenser og sjekk om svaret er komplett før tolking. Et skjema kan kreve kilde-ID, men programmet må kontrollere kilde og forretningsregler. Bruk oppsettet fra leksjon 1. Eksempelet bruker oppdiktede regler.

## Prøv selv

~~~python
import json, os
from anthropic import Anthropic

docs = {"P1": "Returns allowed within 14 days.", "P2": "Shipping takes 3 days."}
term = "returns"
hits = {k: v for k, v in docs.items() if term in v.lower()}
if not hits:
    raise SystemExit("No evidence")
schema = {"type": "object", "additionalProperties": False,
          "properties": {"source": {"type": "string", "enum": list(hits)},
                         "days": {"type": "integer"}},
          "required": ["source", "days"]}
reply = Anthropic().messages.create(
    model=os.environ["ANTHROPIC_MODEL"], max_tokens=512,
    messages=[{"role": "user", "content":
               "Extract the return window and its source ID. " + json.dumps(hits)}],
    output_config={"format": {"type": "json_schema", "schema": schema}})
if reply.stop_reason != "end_turn":
    raise SystemExit(reply.stop_reason)
answer = json.loads(next(b.text for b in reply.content if b.type == "text"))
if answer != {"source": "P1", "days": 14}:
    raise ValueError("Unexpected policy result")
print(answer)
~~~

Forvent P1 og 14. Prøv term = 'warranty' og sjekk at programmet stopper før API-kallet. Sammenligningen er fasit for disse testdataene. I produksjon må du validere mot den gjeldende originalposten.

## Gå videre

- [Ta tematesten · 20](/no/ai/claude-developer/test-data/)
- [Dokumentasjon · Gjenfinning og strukturerte svar](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)
- [Neste · Evaluering](/no/ai/claude-developer/evals/)
