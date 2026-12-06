---
title: "Programvarefabrikker og AI i utviklingsløpet"
translationKey: ai-software-factories
eyebrow: "Arkitektur og leveranse"
summary: "Følg et ladetidsfilter fra produktkø til produksjon. Kodeagenten jobber på en egen plattform, CI tester endringen, og mennesker avgjør hva bilkjøperen skal få se."
last_reviewed: "6. desember 2026"
weight: 15
architecture:
  caption: "Slik kommer en endring ut i produksjon"
  stages:
    - place: "Tildeling av oppgaven"
      nodes:
        - ["Utviklerens nettleser", "Her tildeler utvikleren saken"]
        - ["Saksverktøy", "Lagrer oppgaven og akseptansekriteriene"]
      handoff: "Tildelingen utløser en hendelse"
    - place: "Egen agentplattform · driftet tjeneste eller teamets skymiljø"
      nodes:
        - ["Styringstjeneste", "Legger saken i kø og starter en agent"]
        - ["Agent i en midlertidig VM", "Henter koden fra Git, kaller modellen og endrer koden"]
      handoff: "Agenten sender grenen til Git og åpner et endringsforslag"
    - place: "Versjonskontroll og kontinuerlig integrasjon"
      bidirectional: true
      nodes:
        - ["Git-tjeneste", "Den kodeansvarlige gjennomgår endringen og fletter når testene er bestått"]
        - ["CI-jobber", "Tester hver oppdatering og sender resultatet til Git. Bygger imaget etter fletting."]
      handoff: "Containerimage identifisert med kontrollsum"
    - place: "Kontinuerlig levering · beskyttet utrullingsjobb"
      nodes:
        - ["Testmiljø", "Installer imaget og test filteret"]
        - ["Produksjon", "Rull ut samme image etter godkjenning fra den utrullingsansvarlige"]
official_sources:
  - name: "GitHub Copilot i skyen"
    description: "Sammenhengen mellom klienten, agentøkten og miljøet der agenten kjører."
    url: "https://docs.github.com/en/copilot/concepts/copilot-surfaces/copilot-on-github"
  - name: "Utrullingsmiljøer i GitHub Actions"
    description: "Regler for grener, godkjenning og tilgang til hvert miljø."
    url: "https://docs.github.com/en/actions/concepts/workflows-and-actions/deployment-environments"
  - name: "OpenID Connect i GitHub Actions"
    description: "Slik får en utrullingsjobb kortvarig tilgang til skyleverandøren."
    url: "https://docs.github.com/en/actions/concepts/security/openid-connect"
---

En bilkjøper vil finne elbiler som lader fra 10 til 80 prosent på en halvtime. Produkteieren legger ønsket i produktkøen. En utvikler tildeler saken til en agent og lukker lokket på den bærbare maskinen. Hvor fortsetter arbeidet, og hvem avgjør når bilkjøperen får bruke filteret?

I dette eksemplet er **programvarefabrikken** tjenestene teamet bruker for å gjøre et prioritert ønske om til programvare i drift. **AI SDLC** betegner et utviklingsløp der teamet delegerer deler av arbeidet til agenter. Saken, kodegjennomgangen, bygget og utrullingsloggen gjør det mulig å følge endringen på tvers av tjenestene, også etter at agentens arbeidsmiljø er slettet.

## Hvor kjører de ulike delene?

{{< factory-architecture >}}

| Sted | Ansvar for ladetidsfilteret |
|---|---|
| Saksverktøy og Git-tjeneste | Her ligger akseptansekriteriene, kildekoden, endringsforslaget (pull request) og godkjenningen. Utvikleren kan tildele saken og gjennomgå endringen i nettleseren. |
| Agentplattform | En styringstjeneste legger oppgaven i kø, registrerer kodelageret og startversjonen og oppretter et isolert arbeidsmiljø. Der leser agenten saken, gjør modellkall, redigerer filer og kjører kommandoer. |
| CI-miljø | Hver gang agenten oppdaterer endringsforslaget, henter en ny testjobb koden og kjører de obligatoriske testene. Etter fletting bygger CI et containerimage og registrerer kontrollsummen som identifiserer akkurat dette imaget. |
| Utrullingstjeneste og driftsmiljøer | Utrullingstjenesten tar samme image videre fra testmiljø til produksjon. Applikasjonen betjener bilkjøperne og leverer måledata som teamet bruker til å vurdere utrullingen. |

### Slik kobler du sammen tjenestene

1. **Koble saksverktøyet til agentplattformen.** Gi kodeansvarlige en handling for å tildele en sak til agenten. Styringstjenesten kontrollerer hvem som bestilte kjøringen, skriver jobb-ID-en tilbake til saken og legger jobben i kø. Hvis samme hendelse kommer to ganger, skal begge peke på samme jobb.
2. **Definer agentens arbeidsmiljø.** Bruk en driftet agenttjeneste eller sett opp egne arbeidernoder i teamets skymiljø. Her får hver jobb en midlertidig virtuell maskin med Git, prosjektets utviklingsverktøy og verktøy for nettlesertester. Åpne for trafikk til Git-tjenesten, modellendepunktet og pakkespeilet. Gi agenten et kortvarig tilgangstoken for å sende inn en arbeidsgren og åpne et endringsforslag. Grenreglene gir de kodeansvarlige myndighet til å godkjenne og flette.
3. **Gi test og utrulling hver sin identitet.** Testjobben for endringsforslaget får lese kildekode og testdata. Bare den beskyttede utrullingsjobben får produksjonsrollen. Én mulig løsning er å bruke miljøer i GitHub Actions til godkjenning og OpenID Connect (OIDC) til kortvarig tilgang til skymiljøet.
4. **Ta vare på det neste person eller agent trenger.** Knytt jobbloggen og endringsforslaget til saken før arbeidsmiljøet slettes. En ny agent kan hente grenen og lese kommentarene. Den som gjennomgår koden, kan se nøyaktig hvilken versjon CI testet.

## Eksempel: GitHub-agenter i eget Azure-abonnement {#azure-github}

Bruk ladetidsfilteret som første oppgave. I eksemplet ligger bilkatalogen i et privat Node.js-repo med låsefil, testkommandoen `npm test` og en Dockerfile. Teamet har en utviklingsklynge i Azure Kubernetes Service (AKS) og har aktivert GitHub Actions og Copilot cloud agent. **Agenten henter koden, kjører kommandoer og redigerer filer i teamets AKS-klynge.** GitHub styrer økten og formidler modellkallene. CI kan fortsatt kjøre hos GitHub.

### Registrer kjøremiljøet i Azure hos GitHub

1. Opprett runnergruppen `factory-private` i GitHub-organisasjonen og gi bare katalogrepoet tilgang. Opprett og installer en organisasjonseid GitHub App for Actions Runner Controller (ARC). Ved registrering på organisasjonsnivå trenger appen **Self-hosted runners: read and write** på organisasjonen og **Metadata: read** på repoet. Kontrolleren bruker appens identitet til å registrere nye kjørere. Copilot får egen tilgang til arbeidsgrenen. [Autentisering for ARC](https://docs.github.com/en/actions/how-tos/manage-runners/use-actions-runner-controller/authenticate-to-the-api)
2. Koble `kubectl` og Helm til utviklingsklyngen. Opprett navnerommet `arc-runners`. Hent verdiene fra teamets hemmelighetslager og opprett en Kubernetes Secret med navnet `arc-github-app` der. Feltene er `github_app_id`, `github_app_installation_id` og `github_app_private_key`. Bare kontrolleren skal ha tilgang til privatnøkkelen. Hold den utenfor Git og podene som kjører agentene.
3. Bruk Ubuntu x64 i et isolert utviklingsnett. Tillat utgående HTTPS til GitHub Actions, Copilot-endepunktene for abonnementet og pakkekildene bygget trenger. Blokker tilgang fra podene til produksjon og til skyens påloggingsopplysninger. Sett nettverksreglene i drift før dere slår av Copilots innebygde brannmur i repoinnstillingene, slik GitHub krever for egne kjørere. [GitHubs krav til nettverk og kjøremiljø](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/customize-the-agent-environment#using-self-hosted-github-actions-runners)

Lagre verdiene under i `factory-values.yaml` og sett inn navnet på GitHub-organisasjonen. Oppsettet gir plass til to samtidige kjørere og lar antallet gå ned til null når køen er tom. Hver agentøkt får en ny pod på en AKS-node. I denne varianten er poden det midlertidige arbeidsmiljøet.

```yaml
githubConfigUrl: https://github.com/YOUR-ORG
githubConfigSecret: arc-github-app
runnerGroup: factory-private
runnerScaleSetName: factory-agents
minRunners: 0
maxRunners: 2
```

Installer kontrolleren og kjørergruppen fra et skall som er koblet til AKS. De to Helm-installasjonene får hvert sitt navnerom. [Installasjonsveiledning for ARC](https://docs.github.com/en/actions/tutorials/use-actions-runner-controller/get-started)

```bash
REGISTRY=oci://ghcr.io/actions/actions-runner-controller-charts
helm upgrade --install arc "$REGISTRY/gha-runner-scale-set-controller" \
  --namespace arc-system --create-namespace --wait
helm upgrade --install factory-agents "$REGISTRY/gha-runner-scale-set" \
  --namespace arc-runners --values factory-values.yaml --wait
```

### Kjør agenten og CI i hvert sitt miljø

Legg `.github/workflows/copilot-setup-steps.yml` på standardgrenen i katalogrepoet. Behold jobbnavnet i eksemplet. Verdien i `runs-on` må samsvare med `runnerScaleSetName` ovenfor. Stegene henter kode og avhengigheter før Copilot begynner på saken.

```yaml
name: Factory agent workspace
on: workflow_dispatch
jobs:
  copilot-setup-steps:
    runs-on: factory-agents
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v6
        with:
          persist-credentials: false
      - uses: actions/setup-node@v6
        with:
          node-version: '24'
      - run: npm ci
```

Åpne en ny Copilot-oppgave under **Agents** i repoet. Velg **Actions** som kjøremiljø og be agenten implementere ladetidsfilteret med henvisning til saksnummeret. Følg kjøringen med `kubectl get pods -n arc-runners -w`. Da ser dere poden dukke opp i egen klynge, mens øktloggen i GitHub viser oppsettsstegene. Grenen og endringsforslaget ligger i GitHub også etter at ARC har fjernet poden. [Start en agentøkt med Actions](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent/use-cloud-agent-on-github)

Legg den uavhengige testen i `.github/workflows/ci.yml`. Sett `catalogue-tests` og kodegjennomgang som krav for fletting til `main`. Med Copilots standardinnstillinger leser en kodeansvarlig først gjennom endringene og velger **Approve and run workflows**. Deretter kjører GitHub katalogtestene, inkludert de fire ladetidene, i et eget miljø med lesetilgang til repoet.

```yaml
name: Catalogue CI
on: pull_request
permissions:
  contents: read
jobs:
  catalogue-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
        with:
          persist-credentials: false
      - uses: actions/setup-node@v6
        with:
          node-version: '24'
      - run: npm ci
      - run: npm test
```

### Rull ut samme image i test og produksjon

La `push` til `main` starte arbeidsflyten for utrulling. Etter fletting sender byggejobben katalogimaget til Azure Container Registry. Jobben gir den fullstendige imagereferansen med kontrollsum som utdata, for eksempel `registry.azurecr.io/catalogue@sha256:…`. Send denne verdien videre som `IMAGE_REF` til begge utrullingsjobbene.

Opprett GitHub-miljøene `staging` og `production`. Knytt hvert miljø til sin egen identitet i Microsoft Entra med føderert pålogging. Tillitsregelen må samsvare med OIDC-tokenets subjekt for repoet og miljøet. Gi byggeidentiteten skrivetilgang til registeret, hver utrullingsidentitet rett til å oppdatere sin egen Azure Container App, og hver appidentitet rett til å hente imaget. Utrullingsjobbene ber om `id-token: write` og logger på med `azure/login` og miljøets klient-ID, leier-ID og abonnements-ID. [Utrulling til Azure fra GitHub Actions](https://learn.microsoft.com/en-us/azure/container-apps/github-actions) · [GitHub OIDC for Azure](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-azure)

Kjør kommandoen under i begge utrullingsjobbene med miljøets ressursgruppe og appnavn. Søk i testkatalogen og kontroller at bilen på 1 800 sekunder vises, og at bilen på 1 801 sekunder faller ut. La produksjonsjobben avhenge av godkjent testkjøring, begrens produksjonsmiljøet til `main` og krev godkjenning fra den utrullingsansvarlige. Sammenlign til slutt imagereferansene i de to Container Apps-revisjonene. Kontrollsummene skal være like.

```bash
az containerapp update --resource-group "$RESOURCE_GROUP" \
  --name "$APP_NAME" --image "$IMAGE_REF"
```

## Fra ønske til filter i produksjon

### 1. Avklar hva «en halvtime» betyr

Produkteieren og en utvikler blir enige om grensen før de tildeler saken. Med filteret på skal en bil vises hvis den registrerte ladetiden fra 10 til 80 prosent er **1 800 sekunder eller mindre**. Biler med ukjent ladetid kommer med igjen når filteret slås av. Søket må bruke verdien i sekunder, for en bil som bruker 30 minutter og ett sekund, kan få vist ladetiden som «30 min» etter avrunding.

De legger fire eksempelbiler i saken med ladetidene **1 799 sekunder, 1 800 sekunder, 1 801 sekunder og ukjent**. Med filteret på skal de to første vises. Med filteret av skal alle fire vises. Nå har agenten noe konkret å implementere, og utvikleren har noe å prøve.

### 2. La agenten implementere filteret på plattformen

Agenten følger søket fra skjemaet via API-et til spørringen som henter bilene. Trefflisten er delt inn i sider. Et filter som bare undersøker bilene på skjermen, ville oversett modeller på de neste sidene. Agenten legger derfor betingelsen i serverspørringen før resultatet deles inn i sider. Den kobler avkrysningsfeltet til søket, legger inn de fire bilene som testdata og åpner et endringsforslag. I beskrivelsen lenker den til saken og viser hvor sammenligningen skjer.

### 3. Kjør en uavhengig test i CI

Anta at agenten skrev «mindre enn» i sammenligningen. CI kaller søke-API-et fra sitt eget kjøremiljø og sammenligner modell-ID-ene i svaret med eksemplene i saken. Bilen som bruker nøyaktig 1 800 sekunder, mangler. Testen stopper fletting, og rapporten blir synlig i endringsforslaget. Agenten retter betingelsen på samme gren. CI kjører API-testen på nytt sammen med en nettlesertest som slår filteret av og på og teller treffene.

### 4. Les grensesnittet slik bilkjøperen vil lese det

En utvikler åpner forhåndsvisningen fra endringsforslaget og prøver de fire bilene. Treffene stemmer, men ved avkrysningsfeltet står det «Under 30 minutter». Det utelukker bilen på nøyaktig 30 minutter. Utvikleren ber om «30 minutter eller mindre». Agenten retter teksten, CI tester den nye versjonen, og den kodeansvarlige godkjenner og fletter. For å oppdage feilen måtte noen lese både grensesnittet og testresultatet.

### 5. Rull ut det testede bygget

CI bygger ett containerimage fra den flettede koden. Utrullingstjenesten installerer imaget i testmiljøet og sjekker grenseverdien med de avtalte testdataene. Den utrullingsansvarlige ser på resultatet og godkjenner imaget med samme kontrollsum for produksjon. Et funksjonsflagg gjør det mulig å åpne filteret for en liten gruppe bilkjøpere først.

### 6. Bruk produksjonsdata til å avgjøre neste steg

Den som har driftsvakt, følger med på søkefeil og svartid. To andre tall sier noe om selve filteret: hvor ofte bilkjøperne bruker det, og hvor ofte et filtrert søk gir null treff. Hvis svartiden øker kraftig, slår driftsvakten av flagget og ser om søket blir raskt igjen. Hvis feilen ligger i selve versjonen, kan utrullingstjenesten hente tilbake forrige image.

Mange tomme trefflister gir et annet spørsmål. Hvis katalogen mangler ladetider for mange biler, kan filteret virke akkurat som avtalt. Produkteieren kan da opprette en sak om datakvalitet, lenke til målingene og utrullingen og sende den nye saken gjennom samme fabrikk.
