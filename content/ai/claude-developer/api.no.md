---
title: "Messages API"
translationKey: ccdv-api
eyebrow: "CCDV-F · 1/10"
summary: "Send en forespørsel, undersøk blokkene og før samtalen videre."
last_reviewed: "18. desember 2026"
---

[← Hele læringsløpet](/no/ai/claude-developer/)

## Klargjør klienten

Bruk Python 3.11+ og installer SDK-et med `python -m pip install -U anthropic`. Sett ANTHROPIC_API_KEY i det lokale miljøet og ANTHROPIC_MODEL til en tilgjengelig modell-ID for Messages. Hold nøkkelen utenfor kildekoden. API-kall koster penger. Bruk oppdiktede ordrer. Lagre hvert Python-eksempel som et skript og kjør det med `python lab.py`.

## Les hele svaret

Det vanlige Messages-API-et er tilstandsløst. Send systeminstruksen separat og behold rekkefølgen på user- og assistant-meldingene. Modell-ID velger modell. max_tokens begrenser genereringen. Les content etter blokktype, usage for tokenforbruk, id for meldingsidentitet og stop_reason før du godtar resultatet.

En naturlig avslutning gir end_turn. En valgt skilletekst kan gi stop_sequence. Behandle max_tokens som mulig avkorting og tool_use som en forespørsel om handling. Ved strømming åpner message_start svaret. Samle content_block_delta etter indeks til content_block_stop. Vent på message_stop før du regner strømmen som ferdig.

## Prøv selv

~~~python
import os
from anthropic import Anthropic

client = Anthropic()
history = []
for question in ["My order is A1.", "Which order did I mention?"]:
    history.append({"role": "user", "content": question})
    reply = client.messages.create(
        model=os.environ["ANTHROPIC_MODEL"], max_tokens=256,
        system="Repeat known facts only. Keep replies short.",
        messages=history)
    print(reply.id, reply.stop_reason, reply.usage)
    print([b.text for b in reply.content if b.type == "text"])
    if reply.stop_reason != "end_turn":
        break
    history.append({"role": "assistant", "content": reply.content})
~~~

Vent A1 i andre svar. Flytt opprettelsen av history inn i løkken. Andre forespørsel mangler nå ordrenummeret. Undersøk meldingene som ble sendt dersom modellen gjetter.

## Gå videre

- [Ta tematesten · 20](/no/ai/claude-developer/test-api/)
- [Dokumentasjon · Messages API](https://platform.claude.com/docs/en/build-with-claude/working-with-messages)
- [Neste · Instruksjoner](/no/ai/claude-developer/prompts/)
