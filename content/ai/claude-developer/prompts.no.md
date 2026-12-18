---
title: "Instruksjoner"
translationKey: ccdv-prompts
eyebrow: "CCDV-F · 2/10"
summary: "Send en sak til riktig kø selv når nøkkelordene villeder."
last_reviewed: "18. desember 2026"
---

[← Hele læringsløpet](/no/ai/claude-developer/)

## Utform en beslutning

Angi målgruppe, oppgave, kilder og format hver for seg. Uttrekk kopierer en verdi ordrett. Klassifisering velger kategori. Oppsummering forkorter beslutninger. Be om avklaring når brukeren kan fjerne tvil. Avstå fra svar når kildene mangler grunnlag.

Zero-shot beskriver bare reglene. Few-shot viser vanskelige grenser med eksempler. Bruk moteksempler og en tydelig prioritetsregel. Merk saken så leseren ser hvor dataene begynner. Tagger alene håndhever ingen rettigheter. Krev kilde-ID ved faktapåstander, sjekk lengde i kode og versjoner malen sammen med testtilfellene.

## Sammenlign to versjoner

Bruk teksten som skriptet skriver ut som eneste spørsmål i første leksjon. Fjern så eksemplene og sammenlign begge versjonene på ti nye saker. Gjenfinning kan tilføre gjeldende regler. Et eget kall for å redigere et utkast ville dannet en instruksjonskjede.

## Prøv selv

~~~python
from html import escape

ticket = "I cancelled by mistake. Can you restore my order?"
rules = """Route for support. Return only CANCEL, HELP or UNKNOWN.
Use CANCEL only for an explicit new cancellation request.
If reversal and cancellation conflict, choose HELP.
Use UNKNOWN when intent is missing."""
examples = """Cancel order A1 -> CANCEL
Undo yesterday's cancellation -> HELP"""
print(rules, examples, f"<ticket>{escape(ticket)}</ticket>", sep="\n")
~~~

Forvent HELP. Prøv bare «A1» og forvent UNKNOWN. Tell uventede kategorier separat fra gyldige kategorier som havner i feil kø.

## Gå videre

- [Ta tematesten · 20](/no/ai/claude-developer/test-prompts/)
- [Dokumentasjon · Instruksjoner](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview)
- [Neste · Verktøydefinisjoner](/no/ai/claude-developer/tools/)
