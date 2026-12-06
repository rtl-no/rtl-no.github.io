---
title: "Programvarefabrikker og AI i utviklingsløpet"
translationKey: ai-software-factories
eyebrow: "Arkitektur og leveranse"
summary: "Følg et ladetidsfilter fra produktkø til produksjon. Kodeagenten jobber på en egen plattform, CI tester endringen, og mennesker avgjør hva bilkjøperen skal få se."
last_reviewed: "6. desember 2026"
weight: 15
architecture:
  caption: "To veier fra GitHub-sak 42 til produksjon"
  intro: "En kodeansvarlig setter en etikett på saken om ladetidsfilteret. GitHub Actions sender den valgte jobben til kjørergruppen factory-agents."
  issue: "GitHub-sak"
  cluster: "Teamets Azure-klynge · AKS"
  pull_request: "Endringsforslag i GitHub"
  routes:
    - name: "Claude Code"
      anchor: "claude-code-github"
      label: "agent-ready"
      worker: "Actions Runner Controller (ARC) starter en midlertidig pod i factory-agents. Claude Code redigerer kildekoden og kaller Anthropics API."
      output: "Arbeidsflyten sender arbeidsgrenen til GitHub og legger en lenke til et forhåndsutfylt endringsforslag i saken."
      pr: "En kodeansvarlig følger lenken og åpner endringsforslaget mot main."
    - name: "Codex CLI"
      anchor: "codex-cli-github"
      label: "codex-ready"
      worker: "ARC starter en midlertidig pod i factory-agents. Codex CLI redigerer kildekoden og kaller OpenAIs API."
      output: "Agentjobben laster opp en patchfil med endringene i src/ og tests/."
      pr: "En egen jobb hos GitHub legger på patchen og bruker et GitHub App-token til å åpne eller oppdatere endringsforslaget mot main."
  delivery: "Felles CI/CD etter at endringsforslaget er åpnet"
  steps:
    - title: "GitHub Actions · PR-kontroller"
      text: "En ny kjører hos GitHub kjører catalogue-tests. En utvikler gjennomgår endringene og fletter."
    - title: "Bygg og testmiljø"
      text: "Flettingen til main utløser ett imagebygg. Utrullingsjobben tester imaget i en Azure Container App i testmiljøet."
    - title: "Produksjon"
      text: "Den utrullingsansvarlige godkjenner versjonen. Utrullingsjobben bruker imaget med samme kontrollsum i produksjonens Container App."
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

**Prøv eksemplet i egen Azure-klynge.** Startpakken inneholder en Dockerfile for kjørerne, Helm-verdier, arbeidsflytene som starter Claude Code og Codex CLI fra en sak, og en felles testjobb for endringsforslag. Pakk ut ZIP-filen og åpne `README.no.md` for å sette opp kjørerne og kjøre den første saken på norsk. Den engelske veiledningen ligger i `README.md`. [Last ned startpakken for Azure (ZIP)](/examples/azure-agent-starter.zip)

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

## Kjør Claude Code i eget skymiljø {#claude-code-github}

For den samme saken om ladetidsfilteret kan teamet kjøre **selve Claude Code** i kjørergruppen `factory-agents` i sitt eget Azure-abonnement. GitHub lagrer saken, fordeler Actions-jobben og håndterer endringsforslaget. Anthropics GitHub Action starter kommandolinjeverktøyet Claude Code i en ny AKS-pod der kildekoden er sjekket ut. Agenten redigerer filer og kjører verktøy i poden. Instruksjonene og kodeutdragene som verktøyet sender til modellen, går til Anthropics API.

### Koble repoet til agentens kjøremiljø

1. Registrer den private kjørergruppen som vist i [AKS-oppsettet ovenfor](#azure-github). Denne arbeidsflyten bruker gruppen direkte og fungerer uavhengig av Copilot. Åpne for utgående trafikk til GitHub, kildene der arbeidsflyten henter verktøy og pakker, og `api.anthropic.com`.
2. Installer **Claude GitHub App** på katalogrepoet. Opprett GitHub Actions-miljøet `claude-agent`, begrens det til `main` og lagre teamets API-nøkkel der som `ANTHROPIC_API_KEY`. Arbeidsflyten bruker GitHub OIDC til å få et tilgangstoken for GitHub-appen, slik at den kan oppdatere saken og skrive til arbeidsgrenen. API-nøkkelen brukes til modellkall. Behold produksjonstilgangen i det egne `production`-miljøet. [Anthropics oppsettsveiledning](https://github.com/anthropics/claude-code-action/blob/v1/docs/setup.md)
3. Opprett etiketten `agent-ready` og legg filen under på `main` som `.github/workflows/claude-issue.yml`. Både jobbvilkåret og Claude-handlingen bruker samme etikett. Behold standardinnstillingen som krever skrivetilgang til repoet for å starte agenten. [Utløsere og innstillinger for arbeidsflyten](https://github.com/anthropics/claude-code-action/blob/v1/docs/usage.md)

```yaml
name: Claude on the catalogue issue
on:
  issues:
    types: [labeled]

jobs:
  implement:
    if: github.event.label.name == 'agent-ready'
    runs-on: factory-agents
    environment: claude-agent
    timeout-minutes: 30
    permissions:
      contents: write
      issues: write
      pull-requests: write
      id-token: write
    steps:
      - uses: actions/checkout@v6
        with:
          persist-credentials: false
      - uses: anthropics/claude-code-action@v1
        with:
          label_trigger: agent-ready
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
          claude_args: --max-turns 20
```

### Følg filteret fra sak til endringsforslag

Skriv de fire forventede resultatene for ladetid i GitHub-saken. Be Claude implementere filteret og legge til regresjonstester. En kodeansvarlig sjekker kriteriene og setter på `agent-ready`. Åpne jobben i GitHub Actions for å se hvilken kjører som tok oppgaven. I Azure viser `kubectl get pods -n arc-runners -w` den midlertidige poden. Claude oppdaterer saken underveis.

Når agenten har endringer å levere, lagrer arbeidsflyten dem på en arbeidsgren og legger en **lenke til et forhåndsutfylt endringsforslag** i saken. En kodeansvarlig følger lenken, legger inn `Closes #42` i beskrivelsen hvis filteret er sak 42, og åpner endringsforslaget mot `main`. Da tar den vanlige `pull_request`-arbeidsflyten over. Kontrollen `catalogue-tests` kjører i et nytt miljø hos GitHub og sjekker blant annet at bilen på 1 800 sekunder kommer med, mens den på 1 801 sekunder faller ut. [Slik håndterer Claude Code grener og endringsforslag](https://github.com/anthropics/claude-code-action/blob/v1/docs/capabilities-and-limitations.md)

En utvikler gjennomgår kodeendringen og testresultatet før fletting. Flettingen lukker den tilknyttede saken og starter den eksisterende utrullingsjobben på `main`. Jobben bygger imaget, tester versjonen med samme kontrollsum i testmiljøet og venter på godkjenning for produksjon. Saken, testresultatene og utrullingsloggen er tilgjengelige i GitHub også etter at agentpoden er borte.

## Kjør Codex CLI i egen Azure-klynge {#codex-cli-github}

En kodeansvarlig setter GitHub-etiketten `codex-ready` på saken om ladetidsfilteret. GitHub Actions sender jobben til `factory-agents`, kjørergruppen fra [AKS-oppsettet ovenfor](#azure-github). Actions Runner Controller starter en pod i teamets Azure-abonnement. **Codex CLI leser og redigerer kildekoden i denne poden.** Verktøyet sender oppgaveteksten og relevante kodeutdrag til OpenAIs API for modellkjøring. Saken, endringsforslaget, testresultatene og utrullingshistorikken ligger i GitHub.

### Klargjør agenten og jobben som åpner endringsforslaget

1. Legg en fast versjon av `@openai/codex` på `PATH` i Linux-imaget for kjørerne, sammen med Git og prosjektverktøyene. Kontroller at poden støtter sandkassemodusen `workspace-write`. Tillat utgående trafikk til OpenAIs API og GitHub Actions, inkludert artefaktlageret. Legg `CODEX_API_KEY` som en hemmelighet i GitHub-miljøet `codex-agent` og begrens miljøet til `main`. [Codex CLI i automatiserte jobber](https://developers.openai.com/codex/noninteractive)
2. Installer en egen GitHub App på katalogrepoet. Gi den **Read and write** for **Contents** og **Pull requests**. Opprett miljøet `codex-publisher`, begrens også dette til `main` og lagre klient-ID-en som variabelen `PUBLISHER_CLIENT_ID` og privatnøkkelen som hemmeligheten `PUBLISHER_PRIVATE_KEY`. Bare jobben som åpner endringsforslaget, trenger disse. Produksjonsidentiteten hører fortsatt til i `production`. [Slik henter jobben et tilgangstoken for GitHub-appen](https://github.com/actions/create-github-app-token)
3. Opprett etiketten `codex-ready` og lagre eksemplet som `.github/workflows/codex-issue.yml` på standardgrenen i katalogrepoet. Eksemplet bruker `main` og forutsetter at programkoden ligger i `src/` og regresjonstestene i `tests/`. [Last ned hele GitHub Actions-arbeidsflyten](/examples/codex-issue.yml)

### Følg sak 42 fra etikett til produksjon

**I AKS.** GitHub gir jobben sakstittelen og beskrivelsen som miljøvariabler. Kommandoen under sender dem som tekst til Codex via standard inndata. For sak 42 får agenten dermed de fire ladetidene og de forventede søkeresultatene. Jobben har lesetilgang til repoet i GitHub. Bare steget som kjører Codex, får API-nøkkelen til modellen.

```bash
printf '%s\n' \
  'Implement the issue in src/ and tests/. Leave changes in the working tree for review.' \
  "$ISSUE_TITLE" "$ISSUE_BODY" | codex exec --sandbox workspace-write -
```

**I endringsforslaget.** Agentjobben samler redigeringer, nye filer og slettinger under `src/` og `tests/` i en patchfil. Hvis ingen filer er endret, stopper kjøringen her. Ellers tar en egen jobb hos GitHub utgangspunkt i en ren kopi av kildekoden og legger på endringene. Med tilgangstokenet fra GitHub-appen åpner eller oppdaterer jobben et endringsforslag fra `codex/issue-42` til `main`. Beskrivelsen inneholder `Closes #42`. Appens token gjør at endringsforslaget automatisk utløser den eksisterende kontrollen `catalogue-tests`. [Slik starter én GitHub-arbeidsflyt en annen](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)

**Ved utrulling.** Den som gjennomgår koden, kan følge lenken fra sak 42 og sjekke at CI tok med bilen på 1 800 sekunder og utelot bilen på 1 801. Når det godkjente endringsforslaget flettes, lukkes saken. Den eksisterende arbeidsflyten for `push` til `main` bygger ett image og tester det i testmiljøet. Etter godkjenning rulles imaget med samme kontrollsum ut til produksjon.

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
