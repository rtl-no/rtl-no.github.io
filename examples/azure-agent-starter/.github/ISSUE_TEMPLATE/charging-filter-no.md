---
name: "Ladetidsfilter (norsk bokmål)"
about: "Implementer og test et filter for biler som lader på høyst 30 minutter."
title: "Filtrer biler som lader fra 10 til 80 prosent på 30 minutter eller mindre"
---

Som bilkjøper vil jeg kunne filtrere katalogen slik at jeg ser modeller som lader fra 10 til 80 prosent på 30 minutter eller mindre.

## Akseptansekriterier

- [ ] Legg til et søkefilter med teksten «30 minutter eller mindre». Filteret skal være av som standard.
- [ ] Når filteret er på, bruk den registrerte ladetiden i sekunder før avrunding for visning. Filtrer på serveren før trefflisten deles inn i sider, slik at antall treff og innholdet på alle sidene stemmer overens.
- [ ] Når filteret slås av, skal alle biler som oppfyller de øvrige søkekriteriene vises igjen, også modeller med ukjent ladetid.

## Regresjonstester

Bruk fire biler som alle oppfyller de øvrige søkekriteriene. Sjekk hvilke modeller som vises med filteret på og av.

| Registrert ladetid fra 10 til 80 prosent | Filter på | Filter av |
|---|---|---|
| 1 799 sekunder | Vises | Vises |
| 1 800 sekunder | Vises | Vises |
| 1 801 sekunder | Skjules | Vises |
| Ukjent | Skjules | Vises |

Legg tilfellene inn i katalogtestene. Ta med en bil som oppfyller kravet og ligger etter første side i det ufiltrerte søket. Sjekk at både trefflisten og antall treff oppdateres når filteret slås på og av.
