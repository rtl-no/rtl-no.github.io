---
title: "Verktøydefinisjoner"
translationKey: ccdv-tools
eyebrow: "CCDV-F · 3/10"
summary: "Definer et skrivebeskyttet ordreoppslag og valider argumentene."
last_reviewed: "18. desember 2026"
---

[← Hele læringsløpet](/no/ai/claude-developer/)

## Skill valg fra tillatelse

Gi hvert verktøy et tydelig navn og forklar når det passer. Et oppslag krever eksakt ID. Et søk kan ta deler av et navn og returnere én side med markør til neste. Hent konto fra pålitelig programtilstand. Kontroller eierskap og faktiske datoer selv når tekstformatet er gyldig.

input_schema bruker JSON Schema. properties beskriver felt, required gjør dem obligatoriske og additionalProperties kan forby ekstra felt. Bruk enum for faste valg, string for 0042, integer for antall, boolean for flagg og array for ordnede lister.

I støttede oppsett kan tool_choice.type være auto for valgfri bruk, any for minst ett verktøy, tool med navn for en bestemt funksjon eller none for å hindre kall. Verktøyvalg gir ingen tillatelse. Lagre filen som orders.py ved siden av neste øvelse.

## Prøv selv

~~~python
tool = {
    "name": "lookup_order",
    "description": "Read shipment status for one exact order ID. No changes.",
    "input_schema": {
        "type": "object",
        "properties": {"order_id": {"type": "string"}},
        "required": ["order_id"], "additionalProperties": False
    }
}

def lookup(args, account):
    if set(args) != {"order_id"} or not isinstance(args["order_id"], str):
        raise ValueError("Expected one string order_id")
    records = {("demo", "A1"): "shipped", ("demo", "0042"): "packing"}
    result = records.get((account, args["order_id"]))
    if result is None:
        raise ValueError("Order unavailable")
    return result

if __name__ == "__main__":
    print(lookup({"order_id": "0042"}, "demo"))
~~~

Forvent packing. Bytt ID til heltallet 42. Prøv så kontoen guest med opprinnelig ID. Første forsøk feiler ved validering og det andre får ikke se posten.

## Gå videre

- [Ta tematesten · 20](/no/ai/claude-developer/test-tools/)
- [Dokumentasjon · Verktøydefinisjoner](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
- [Neste · Verktøykall](/no/ai/claude-developer/execution/)
