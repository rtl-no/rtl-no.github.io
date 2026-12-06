# Azure runners for Claude Code and Codex CLI

[Norsk veiledning (bokmål)](README.no.md)

Use this starter in a private GitHub organization repository. A maintainer labels an issue to start one coding agent on an ephemeral Azure Kubernetes Service (AKS) pod. GitHub-hosted jobs handle the Codex pull request and the shared CI checks. Each agent calls its provider's model API.

The bundle assumes an existing development AKS cluster with Linux x64 nodes, an Azure Container Registry (ACR), and a Node.js application with a lockfile, an `npm test` script, and tracked files under `src/` and `tests/`. Adapt those paths and the CI commands for your application. The commands below use Bash, Azure CLI, Helm and kubectl. Run them from the extracted starter directory.

## 1. Prepare GitHub

Create the organization runner group `factory-private` and grant it access to the target private repository. Install an organization-owned GitHub App for Actions Runner Controller (ARC) with organization **Self-hosted runners** read/write and repository **Metadata** read. Record its App ID, installation ID and the location of its private key outside the checkout. [ARC authentication](https://docs.github.com/en/actions/how-tos/manage-runners/use-actions-runner-controller/authenticate-to-the-api)

Create these GitHub environments and restrict each to the default branch, assumed here to be `main`.

| Environment | Settings | Purpose |
|---|---|---|
| `claude-agent` | Secret `ANTHROPIC_API_KEY`. Install the Claude GitHub App on the target repository. | Model access and the Claude branch/issue integration. [Claude setup](https://github.com/anthropics/claude-code-action/blob/v1/docs/setup.md) |
| `codex-agent` | Secret `CODEX_API_KEY` | Model access for the CLI step in AKS. |
| `codex-publisher` | Variable `PUBLISHER_CLIENT_ID` and secret `PUBLISHER_PRIVATE_KEY` for a separate GitHub App installed on the target repository | Publish the Codex patch. Give this app **Contents** and **Pull requests** read/write. |

## 2. Build the runner image and connect the cluster

Sign in to Azure, select the development subscription, and substitute your resource names. The AKS kubelet identity needs pull access to the runner repository in ACR. The build identity needs permission to run ACR builds. Configure outbound access to GitHub Actions (including artifacts), the model APIs and the package sources used by the jobs. Isolate agent pods from production resources and credentials. The node security profile must support Codex's Linux workspace sandbox.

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

The image includes Git, Node.js and Codex CLI. The Claude workflow installs its own tooling. Create the ARC secret in the runner namespace. The private key is read from a file and stays out of Helm values.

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

Look for `factory-agents` in the organization's Actions runner settings. Zero idle runners is expected. ARC starts a pod when a matching job arrives, up to two concurrent pods. [Runner scale set configuration](https://docs.github.com/en/actions/how-tos/manage-runners/use-actions-runner-controller/deploy-runner-scale-sets)

## 3. Run an issue through the factory

Copy the files from the archive's `.github/workflows/` and `.github/ISSUE_TEMPLATE/` into the same directories in the target repository and merge them to `main`. If the application already has a PR test workflow, keep its checks or integrate the sample CI job there. Require a passing test check and human review before merge. Create the labels `agent-ready` and `codex-ready`.

In GitHub, open **Issues → New issue** and choose **Charging-time filter (English)**. The [English issue template](.github/ISSUE_TEMPLATE/charging-filter-en.md) includes the title, acceptance criteria and four test cases. Review it and create the issue. Then apply **one** label from the table below to start the agent you want to try. Follow the job in GitHub Actions and run `kubectl get pods -n arc-runners -w` to see the pod start in your cluster.

| Label | Workflow | Expected handoff |
|---|---|---|
| `agent-ready` | `claude-issue.yml` | Claude pushes a task branch and posts a prefilled PR link on the issue. A maintainer follows the link and opens the PR. |
| `codex-ready` | `codex-issue.yml` | Codex uploads a source/test patch. A GitHub-hosted publisher applies it and opens or updates the issue's PR. An empty patch ends the run. |

Open the PR's **Checks** tab for the independent `catalogue-tests` job from `ci.yml`. After review and merge, the application's existing release workflow owns staging and production. The guides describe promotion by image digest in [English](https://rtl.no/en/ai/software-factories/#azure-github) and [Norwegian](https://rtl.no/no/ai/software-factories/#azure-github).
