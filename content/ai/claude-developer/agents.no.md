---
title: "Agentflyt"
translationKey: ccdv-agents
eyebrow: "CCDV-F · 5/10"
summary: "Gi løkken et målbart mål og en trygg måte å stoppe på."
last_reviewed: "18. desember 2026"
---

[← Hele læringsløpet](/no/ai/claude-developer/)

## Velg enkel styring

Bruk vanlig kode til regning. Kjed sammen kjente trinn som oversetting og korrektur. Rut forespørsler etter kategori. Kjør uavhengige kontroller parallelt. En kritiker kan vurdere et utkast mot tydelige kriterier og styre neste revisjon. Bruk en agent når neste handling avhenger av nye funn. En koordinator kan delegere uavhengige oppgaver til delagenter og en kontrollør kan sjekke sluttresultatet.

## Begrens arbeidet

En plan foreslår trinn, en handling kjører et verktøy og en observasjon registrerer resultatet. Lagre fullført arbeid slik at gjenopptakelse ikke gjentar skriving. Krev godkjenning ved omstridte refusjoner. Tell forsøk, send tidsfristen videre og reserver kostnader før neste trinn. Sammenlign gjentatte handlinger og observasjoner for å oppdage fastlåste løkker. Denne lokale simuleringen sjekker lager før tilbud godtas.

## Prøv selv

~~~python
def verify(trace, limit=4):
    stock, seen = None, set()
    for step, (action, value) in enumerate(trace, 1):
        if step > limit:
            return "budget"
        key = (action, value, stock)
        if key in seen:
            return "cycle"
        seen.add(key)
        if action == "stock":
            stock = value
        elif action == "quote" and stock is not None:
            return "accepted" if 0 < value <= stock else "review"
        else:
            return "review"
    return "incomplete"

assert verify([("stock", 6), ("quote", 5)]) == "accepted"
assert verify([("stock", 6), ("quote", 7)]) == "review"
assert verify([("stock", 6)] * 4) == "cycle"
~~~

Kjør kontrollene lokalt. Sett grensen til én for første spor og forvent budget. Prøv refusjon som første handling og forvent review.

## Gå videre

- [Ta tematesten · 20](/no/ai/claude-developer/test-agents/)
- [Dokumentasjon · Agentflyt](https://www.anthropic.com/engineering/building-effective-agents)
- [Neste · Model Context Protocol](/no/ai/claude-developer/mcp/)
