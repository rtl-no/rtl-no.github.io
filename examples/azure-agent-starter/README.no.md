# Azure-kjørere for Claude Code og Codex CLI

[English version](README.md)

Bruk startpakken i et privat repo i GitHub-organisasjonen deres. Når en kodeansvarlig setter en etikett på en sak, starter agenten i en midlertidig pod i Azure Kubernetes Service (AKS). Hver agent bruker modellleverandørens API. GitHub kjører den felles CI-kontrollen og jobben som åpner endringsforslag for Codex.

Dere trenger en eksisterende AKS-klynge for utvikling med Linux-noder på x64, et Azure Container Registry (ACR) og en Node.js-applikasjon med låsefil og testkommandoen `npm test`. Eksemplet forutsetter at Git sporer filer i `src/` og `tests/`. Tilpass stiene og CI-kommandoene til applikasjonen deres. Pakk ut ZIP-filen og kjør kommandoene fra mappen som inneholder denne veiledningen. Dere trenger Bash, Azure CLI, Helm og kubectl.

## 1. Klargjør GitHub

Opprett kjørergruppen `factory-private` i GitHub-organisasjonen og gi den tilgang til det private repoet. Installer en organisasjonseid GitHub App for Actions Runner Controller (ARC). Gi appen **Self-hosted runners** med lese- og skrivetilgang på organisasjonsnivå og **Metadata** med lesetilgang på reponivå. Noter app-ID og installasjons-ID. Lagre privatnøkkelen utenfor repoet og noter filstien. [Autentisering for ARC](https://docs.github.com/en/actions/how-tos/manage-runners/use-actions-runner-controller/authenticate-to-the-api)

Opprett miljøene under i GitHub Actions og begrens hvert miljø til standardgrenen. Eksemplet bruker `main`.

| Miljø | Innstillinger | Hva tilgangen brukes til |
|---|---|---|
| `claude-agent` | Legg inn `ANTHROPIC_API_KEY` som hemmelighet. Installer Claude GitHub App på repoet. | Nøkkelen gir modelltilgang. GitHub-appen lar Claude skrive til arbeidsgrenen og oppdatere saken. [Oppsett for Claude](https://github.com/anthropics/claude-code-action/blob/v1/docs/setup.md) |
| `codex-agent` | Legg inn `CODEX_API_KEY` som hemmelighet. | Codex CLI bruker nøkkelen til modellkall fra AKS. |
| `codex-publisher` | Installer en egen GitHub App på repoet. Legg klient-ID-en i variabelen `PUBLISHER_CLIENT_ID` og privatnøkkelen i hemmeligheten `PUBLISHER_PRIVATE_KEY`. | Jobben bruker appen til å publisere endringene fra Codex. Gi appen lese- og skrivetilgang til **Contents** og **Pull requests**. |

## 2. Bygg kjørerimaget og koble klyngen til GitHub

Logg inn i Azure og velg utviklingsabonnementet. Bytt ut eksempelverdiene i starten av kodeblokken med egne ressursnavn, ID-er og filstien til ARC-nøkkelen. Kubelet-identiteten i AKS trenger rett til å hente kjørerimaget fra ACR. Identiteten som starter bygget, trenger rett til å kjøre bygg i ACR. Tillat utgående trafikk til GitHub Actions, inkludert artefaktlageret, og til modell-API-ene og pakkekildene som jobbene bruker. Hold agentpodene adskilt fra produksjonsressurser og påloggingsopplysninger for produksjon. Sikkerhetsprofilen på nodene må støtte sandkassen som Codex bruker på Linux.

```bash
AKS_GROUP=your-aks-resource-group
AKS_NAME=your-development-cluster
ACR_NAME=yourregistry
GITHUB_ORG=your-github-organization
ARC_APP_ID=your-arc-app-id
ARC_INSTALLATION_ID=your-arc-installation-id
ARC_KEY_FILE=/absolute/path/to/arc-private-key.pem

az aks get-credentials --resource-group "$AKS_GROUP" --name "$AKS_NAME"
kubectl config current-context
az acr build --registry "$ACR_NAME" --platform linux/amd64 \
  --image factory/agent-runner:starter-1 runner/
ACR_HOST=$(az acr show --name "$ACR_NAME" --query loginServer -o tsv)
RUNNER_IMAGE="$ACR_HOST/factory/agent-runner:starter-1"
```

Imaget inneholder Git, Node.js og Codex CLI. Arbeidsflyten for Claude installerer selv verktøyene den trenger. Opprett hemmeligheten for ARC i navnerommet `arc-runners`. Kommandoen leser privatnøkkelen fra fil. Helm bruker navnet på hemmeligheten.

```bash
kubectl create namespace arc-runners --dry-run=client -o yaml | kubectl apply -f -
kubectl create secret generic arc-github-app -n arc-runners \
  --from-literal=github_app_id="$ARC_APP_ID" \
  --from-literal=github_app_installation_id="$ARC_INSTALLATION_ID" \
  --from-file=github_app_private_key="$ARC_KEY_FILE" \
  --dry-run=client -o yaml | kubectl apply --server-side -f -

CHARTS=oci://ghcr.io/actions/actions-runner-controller-charts
ARC_VERSION=0.15.1
helm upgrade --install arc "$CHARTS/gha-runner-scale-set-controller" \
  --version "$ARC_VERSION" -n arc-system --create-namespace --wait
helm upgrade --install factory-agents "$CHARTS/gha-runner-scale-set" \
  --version "$ARC_VERSION" -n arc-runners -f runner/factory-values.yaml \
  --set-string "githubConfigUrl=https://github.com/$GITHUB_ORG" \
  --set-string "template.spec.containers[0].name=runner" \
  --set-string "template.spec.containers[0].command[0]=/home/runner/run.sh" \
  --set-string "template.spec.containers[0].image=$RUNNER_IMAGE" --wait
```

Se etter `factory-agents` i GitHub-organisasjonens innstillinger for Actions-kjørere. Når køen er tom, er det normalt å se null ledige kjørere. ARC starter en pod når det kommer en jobb for gruppen. Opptil to poder kan kjøre samtidig. [Oppsett av kjørergrupper i ARC](https://docs.github.com/en/actions/how-tos/manage-runners/use-actions-runner-controller/deploy-runner-scale-sets)

## 3. Kjør den første saken

Kopier filene fra `.github/workflows/` og `.github/ISSUE_TEMPLATE/` i ZIP-filen til de samme mappene i repoet og flett endringene til `main`. Hvis dere allerede tester endringsforslag i en arbeidsflyt, kan dere beholde kontrollene der eller legge til testjobben fra eksemplet. Krev bestått test og kodegjennomgang før fletting. Opprett etikettene `agent-ready` og `codex-ready`.

Åpne **Issues → New issue** i GitHub og velg **Ladetidsfilter (norsk bokmål)**. Den [norske saksmalen](.github/ISSUE_TEMPLATE/charging-filter-no.md) inneholder tittel, akseptansekriterier og fire testtilfeller. Les gjennom malen og opprett saken. Sett deretter **én** av etikettene i tabellen under på saken for å starte ønsket agent. Følg jobben i GitHub Actions og kjør `kubectl get pods -n arc-runners -w` for å se poden starte i klyngen.

| Etikett | Arbeidsflyt | Hva skjer med endringen? |
|---|---|---|
| `agent-ready` | `claude-issue.yml` | Claude sender en arbeidsgren til GitHub og legger en lenke til et forhåndsutfylt endringsforslag i saken. En kodeansvarlig følger lenken og åpner endringsforslaget. |
| `codex-ready` | `codex-issue.yml` | Codex laster opp en patch med endringene i kildekode og tester. En egen jobb hos GitHub legger på patchen og åpner eller oppdaterer endringsforslaget. Er patchen tom, avsluttes kjøringen. |

Åpne fanen **Checks** i endringsforslaget og se etter den uavhengige testjobben `catalogue-tests` fra `ci.yml`. Etter kodegjennomgang og fletting tar applikasjonens eksisterende utrullingsjobb over i testmiljøet og produksjon. Guiden viser hvordan dere følger samme image ved hjelp av kontrollsummen. [Norsk veiledning](https://rtl.no/no/ai/software-factories/#azure-github) · [Engelsk veiledning](https://rtl.no/en/ai/software-factories/#azure-github)
