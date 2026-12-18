---
title: "Model Context Protocol"
translationKey: ccdv-mcp
eyebrow: "CCDV-F · 6/10"
summary: "Tilby et lokalt leseverktøy og undersøk protokollen."
last_reviewed: "18. desember 2026"
---

[← Hele læringsløpet](/no/ai/claude-developer/)

## Følg et MCP-kall

Vertsprogrammet styrer tilganger og en klient per tilkoblet tjener. Tjenere tilbyr verktøy for handlinger, ressurser for lesbar kontekst og gjenbrukbare instruksjonsmaler. JSON-RPC kobler forespørsler og svar med ID. Varsler krever ingen respons. Lokal stdio reserverer stdout for meldinger og bruker stderr til logger. Streamable HTTP støtter eksterne tilkoblinger.

Finn operasjoner med tools/list. Kjør én med tools/call. Hent dokumenter med resources/read og maler med prompts/get. Oppdater etter endret verktøyliste. Skill like navn med tjeneralias, tilby bare nødvendige operasjoner og be om samtykke før ekstern deling. Tjeneren må selv håndheve tilgang.

## Kjør lokalt

Installer Python-SDK-et med `python -m pip install "mcp[cli]>=1.9,<2"`. Lagre som server.py og kjør `mcp dev server.py` med Node.js og npm installert for Inspector. Koble til via stdio og hent verktøylisten. Eksempelet inneholder bare oppdiktede data.

## Prøv selv

~~~python
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("Orders")

@mcp.tool()
def status(order_id: str) -> str:
    """Read one fictional shipment by exact ID."""
    return {"A1": "shipped"}.get(order_id, "unknown")

@mcp.resource("policy://orders/returns")
def policy() -> str:
    return "Demo policy P1: returns within 14 days."

if __name__ == "__main__":
    mcp.run(transport="stdio")
~~~

Kall status med A1 og B9. Forvent shipped og unknown. Les policy://orders/returns fra Resources. Sammenlign ressursens URI med verktøyets argumentskjema.

## Gå videre

- [Ta tematesten · 20](/no/ai/claude-developer/test-mcp/)
- [Dokumentasjon · Model Context Protocol](https://modelcontextprotocol.io/docs/learn/architecture)
- [Neste · Kontekst og hurtigbuffer](/no/ai/claude-developer/context/)
