---
title: "Verktøykall"
translationKey: ccdv-execution
eyebrow: "CCDV-F · 4/10"
summary: "Koble hvert resultat fra klientverktøy til riktig kall."
last_reviewed: "18. desember 2026"
---

[← Hele læringsløpet](/no/ai/claude-developer/)

## Følg protokollen

Bruk oppsettet fra leksjon 1 og orders.py fra leksjon 3. Behold hele assistant-innholdet med tekst. Koble hver tool_use-blokk med id, velg funksjon etter name og valider input. Send alle tool_result-blokkene samlet først i neste user-melding. Merk feil med is_error og fjern private detaljer.

Uavhengige lesinger kan kjøre samtidig. Et tilbud som trenger en valutakurs må vente på kursen. Ved strømming samler du alle JSON-biter før tolking. Ved skriving bruker du en varig forretningsnøkkel for å hindre duplikater ved nye forsøk. Kall-ID kobler bare protokollmeldinger.

## Prøv selv

~~~python
import os
from anthropic import Anthropic
from orders import tool, lookup

client = Anthropic()
messages = [{"role": "user", "content": "Check orders A1 and B9."}]
for _ in range(5):
    r = client.messages.create(
        model=os.environ["ANTHROPIC_MODEL"], max_tokens=512,
        system="Use lookup for status. Ask for clarification if unavailable.",
        tools=[tool], messages=messages)
    messages.append({"role": "assistant", "content": r.content})
    if r.stop_reason == "end_turn":
        print([b.text for b in r.content if b.type == "text"])
        break
    if r.stop_reason != "tool_use":
        raise RuntimeError(r.stop_reason)
    results = []
    for b in r.content:
        if b.type != "tool_use":
            continue
        result = {"type": "tool_result", "tool_use_id": b.id}
        try:
            if b.name != tool["name"]:
                raise ValueError("Unsupported tool")
            result["content"] = lookup(b.input, "demo")
        except ValueError as error:
            result.update(is_error=True, content=str(error))
        results.append(result)
    print(results)
    messages.append({"role": "user", "content": results})
else:
    raise RuntimeError("Step limit reached")
~~~

Forvent shipped for A1 og ingen oppdiktet status for B9. Bytt B9 med 0042. Sjekk at hver forespørsel har nøyaktig ett tilhørende resultat, også når Claude fordeler kallene på flere runder.

## Gå videre

- [Ta tematesten · 20](/no/ai/claude-developer/test-execution/)
- [Dokumentasjon · Verktøykall](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls)
- [Neste · Agentflyt](/no/ai/claude-developer/agents/)
