---
title: "Evaluering"
translationKey: ccdv-evals
eyebrow: "CCDV-F · 9/10"
summary: "Mål oversette avbestillinger og falske alarmer hver for seg."
last_reviewed: "18. desember 2026"
---

[← Hele læringsløpet](/no/ai/claude-developer/)

## Lag en rettferdig sammenligning

Treningsdata endrer vekter. Bruk et utviklingssett til å justere instrukser og et usett testsett til endelig sammenligning med dagens produksjonsversjon. Fasitsvar i eksemplene gir datalekkasje. Legg rettede feil i regresjonstester. Sammenlign språkgrupper og gjenta kjøringer for å anslå variasjon.

Sjekk eksakt treff for faste kategorier, kontroller faktisk tilstand ved bestilling og les kjøringssporet for å finne feil verktøykall. Definer delpoeng med tydelige kriterier. Kalibrer modelldommere mot fagpersoner og bytt rekkefølge på svar for å oppdage posisjonsskjevhet.

## Beregn fire mål

Presisjon viser hvor mange foreslåtte avbestillinger som var riktige. Gjenfinningsgrad viser hvor mange faktiske avbestillinger som ble funnet. F1 er det harmoniske gjennomsnittet. Treffsikkerhet teller alle riktige svar og kan skjule feil i sjeldne saker. Her betyr 1 avbestilling.

## Prøv selv

~~~python
gold = [1, 1, 1, 0, 0, 0]
pred = [1, 0, 0, 1, 0, 0]
pairs = list(zip(gold, pred, strict=True))
tp = pairs.count((1, 1))
fp = pairs.count((0, 1))
fn = pairs.count((1, 0))

def ratio(a, b):
    return round(a / b, 3) if b else None

print("precision", ratio(tp, tp + fp))
print("recall", ratio(tp, tp + fn))
print("F1", ratio(2 * tp, 2 * tp + fp + fn))
print("accuracy", ratio(sum(a == b for a, b in pairs), len(pairs)))
~~~

Forvent 0,5, 0,333, 0,4 og 0,5. Sett alle prediksjoner til null. Treffsikkerheten er fortsatt 0,5 mens gjenfinningsgraden faller til null og presisjonen er udefinert. Hvilket system ville du latt avbestille automatisk?

## Gå videre

- [Ta tematesten · 20](/no/ai/claude-developer/test-evals/)
- [Dokumentasjon · Evaluering](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)
- [Neste · Drift](/no/ai/claude-developer/production/)
