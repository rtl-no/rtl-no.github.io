---
title: "Software factories and the AI SDLC"
translationKey: ai-software-factories
eyebrow: "Architecture and delivery"
summary: "Follow a charging-time filter from backlog to production. The coding agent works on a remote platform, CI checks its changes, and people decide what drivers should see."
last_reviewed: "6 December 2026"
weight: 15
architecture:
  caption: "Two routes from GitHub issue #42 to production"
  intro: "A maintainer labels the charging-filter issue. GitHub Actions sends the selected job to the factory-agents runner pool."
  issue: "GitHub issue"
  cluster: "Team’s Azure cluster · AKS"
  pull_request: "Pull request on GitHub"
  routes:
    - name: "Claude Code"
      anchor: "claude-code-github"
      label: "agent-ready"
      worker: "Actions Runner Controller (ARC) starts a disposable factory-agents pod. Claude Code edits the checkout and calls the Anthropic API."
      output: "The action pushes a task branch and posts a prefilled PR link on the issue."
      pr: "A maintainer follows the link and opens the PR against main."
    - name: "Codex CLI"
      anchor: "codex-cli-github"
      label: "codex-ready"
      worker: "ARC starts a disposable factory-agents pod. Codex CLI edits the checkout and calls the OpenAI API."
      output: "The worker uploads a patch containing changes under src/ and tests/."
      pr: "A separate GitHub-hosted job applies the patch and uses a GitHub App token to open or update the PR against main."
  delivery: "Shared CI/CD after the PR opens"
  steps:
    - title: "GitHub Actions · PR checks"
      text: "A fresh GitHub-hosted runner runs catalogue-tests. A reviewer checks the diff and merges."
    - title: "Build and stage"
      text: "The merge to main triggers one image build. The release workflow tests that image in an Azure Container App in staging."
    - title: "Production"
      text: "A release owner approves promotion. The deployment job rolls out the same image digest to the production Container App."
official_sources:
  - name: "GitHub Copilot in the cloud"
    description: "How the client, agent session and remote execution environment fit together."
    url: "https://docs.github.com/en/copilot/concepts/copilot-surfaces/copilot-on-github"
  - name: "GitHub Actions deployment environments"
    description: "Branch restrictions, required reviewers and environment-specific deployment permissions."
    url: "https://docs.github.com/en/actions/concepts/workflows-and-actions/deployment-environments"
  - name: "OpenID Connect in GitHub Actions"
    description: "How a deployment job obtains short-lived credentials from a cloud provider."
    url: "https://docs.github.com/en/actions/concepts/security/openid-connect"
---

A driver comparing electric cars wants to find models that charge from 10% to 80% in half an hour. A product owner puts that request in the backlog. A developer assigns the issue to an agent and closes their laptop. Where does the work continue, and who decides when drivers can use it?

In this example, the **software factory** is the set of services a team uses to turn an accepted request into running software. The **AI SDLC** is the software development lifecycle in which the team delegates parts of that work to agents. The issue, pull request, build and deployment records let the team follow one change across services, even after the agent's workspace is gone.

## Where the work runs

{{< factory-architecture >}}

**Try the example in your own Azure cluster.** The starter includes the runner Dockerfile, Helm values, issue workflows for Claude Code and Codex CLI, and a shared PR test workflow. After extracting the ZIP, open `README.md` for the English setup and first-issue walkthrough, or `README.no.md` for Norwegian. [Download the Azure agent starter (ZIP)](/examples/azure-agent-starter.zip)

| Location | Responsibility for the filter |
|---|---|
| Issue tracker and Git host | Hold the acceptance criteria, source code, pull request and review decision. The developer can assign the issue and review the change in a browser. |
| Agent platform | A controller queues the approved task, records the repository and starting commit, and provisions an isolated workspace. A worker there reads the issue, calls the model, edits files and runs commands. |
| CI runners | On each pull request update, a fresh runner checks out the proposed change and runs the required tests. After merge, CI builds the release image and records its digest, the identifier for that exact image. |
| Deployment service and application environments | The deployment service promotes the image through staging and production. The application serves drivers and emits the measurements used to judge the release. |

### How to wire it up

1. **Connect the tracker to the agent platform.** Give maintainers an action to assign an issue to the agent. The controller checks who requested the run, records a job ID on the issue and puts it in the queue. A repeated delivery of the same event should point to the existing job.
2. **Define the remote workspace.** Use a hosted agent service or run a worker pool in your own cloud account. For this project, each job starts in a disposable VM with Git, the project's SDK and browser test tools. Allow access to the Git host, model endpoint and package mirror. Give the worker a short-lived repository credential for pushing a task branch and opening a pull request. Branch protection reserves approval and merge for maintainers.
3. **Separate test and deployment identities.** Run pull request checks in an environment that can read source and test data. Give the production role only to the protected deployment job. One implementation uses GitHub Actions environments for release approval and OpenID Connect (OIDC) for short-lived cloud credentials.
4. **Keep the handoff after the worker exits.** Link the job log and pull request to the issue, then discard the workspace. A replacement worker can check out the branch and read the review comments. A reviewer can see exactly which commit CI checked.

## Worked setup: GitHub agents in your Azure subscription {#azure-github}

Take the charging filter as a first job. Assume the catalogue is a private Node.js repository with a lockfile, an `npm test` script and a Dockerfile. The team has an Azure Kubernetes Service (AKS) cluster for development, GitHub Actions and Copilot cloud agent enabled. **The checkout, shell commands and edits run in your AKS cluster.** GitHub coordinates the session and provides access to the model. CI can still use GitHub-hosted runners.

### Register the Azure workers with GitHub

1. In the GitHub organization, create a runner group called `factory-private` and grant access only to the catalogue repository. Create and install an organization-owned GitHub App for Actions Runner Controller (ARC). For organization-level registration, grant organization **Self-hosted runners: read and write** and repository **Metadata: read**. The controller uses this identity to register workers. Copilot gets its own credential for the task branch. [ARC authentication](https://docs.github.com/en/actions/how-tos/manage-runners/use-actions-runner-controller/authenticate-to-the-api)
2. Point `kubectl` and Helm at the development cluster. Create the `arc-runners` namespace. From your secret store, populate a Kubernetes Secret named `arc-github-app` there with `github_app_id`, `github_app_installation_id` and `github_app_private_key`. Keep the key with the controller and out of runner pods and Git.
3. Use Ubuntu x64 workers in an isolated development network. Allow outbound HTTPS to the documented GitHub Actions and Copilot endpoints for your plan and the package sources the build needs. Block access to production and cloud credentials from the pods. Apply these network rules before switching off Copilot’s integrated firewall in the repository settings, as required for self-hosted runners. [GitHub network and runner requirements](https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/customize-the-agent-environment#using-self-hosted-github-actions-runners)

Save the following as `factory-values.yaml`, substituting your GitHub organization. The pool can start two concurrent workers and keep zero idle. Each agent session gets a fresh pod on an AKS node. The pod is the disposable workspace in this implementation.

```yaml
githubConfigUrl: https://github.com/YOUR-ORG
githubConfigSecret: arc-github-app
runnerGroup: factory-private
runnerScaleSetName: factory-agents
minRunners: 0
maxRunners: 2
```

Install the controller and the runner scale set from a shell connected to AKS. The two Helm releases go into separate namespaces. [ARC installation guide](https://docs.github.com/en/actions/tutorials/use-actions-runner-controller/get-started)

```bash
REGISTRY=oci://ghcr.io/actions/actions-runner-controller-charts
helm upgrade --install arc "$REGISTRY/gha-runner-scale-set-controller" \
  --namespace arc-system --create-namespace --wait
helm upgrade --install factory-agents "$REGISTRY/gha-runner-scale-set" \
  --namespace arc-runners --values factory-values.yaml --wait
```

### Route the agent and CI to different workers

On the catalogue repository’s default branch, add `.github/workflows/copilot-setup-steps.yml`. The job name is significant. Its `runs-on` value must match the scale set registered above. The setup steps prepare the checkout before Copilot starts.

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

Open a new Copilot task in the repository’s **Agents** tab, select **Actions** as the execution environment, and ask it to implement the charging-filter issue by number. While the session runs, `kubectl get pods -n arc-runners -w` shows the worker appear. The session log shows the setup steps. The branch and pull request remain in GitHub after ARC removes the worker. [Starting an Actions-based agent session](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent/use-cloud-agent-on-github)

Put the independent check in `.github/workflows/ci.yml`. Require `catalogue-tests` and a human review on `main`. With Copilot’s default policy, a maintainer first inspects the diff and selects **Approve and run workflows**. The GitHub-hosted CI runner then executes the catalogue tests, including the four charging-time cases, with read-only repository access.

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

### Promote one image through staging and production

Use a release workflow triggered by `push` to `main`. After merge, its build job pushes the catalogue image to Azure Container Registry and records the full digest reference as a job output, for example `registry.azurecr.io/catalogue@sha256:…`. Pass that output as `IMAGE_REF` to both deployment jobs.

Create `staging` and `production` GitHub environments. Bind each to its own Microsoft Entra identity using a federated credential that matches the repository’s OIDC subject for that environment. Give the build identity registry push access, each deployment identity update access to its own Azure Container App, and each app identity registry pull access. The deployment jobs request `id-token: write` and sign in with `azure/login` using the environment’s client, tenant and subscription IDs. [Azure deployment from GitHub Actions](https://learn.microsoft.com/en-us/azure/container-apps/github-actions) · [GitHub OIDC for Azure](https://docs.github.com/en/actions/how-tos/secure-your-work/security-harden-deployments/oidc-in-azure)

Run this command in each deployment job with that environment’s resource group and app name. In staging, query the seeded catalogue and verify that the 1,800-second car appears and the 1,801-second car does not. Make production depend on that successful job, restrict its environment to `main` and require a release owner’s approval. To verify the handoff, compare the image reference on the two resulting Container Apps revisions. The digests should match.

```bash
az containerapp update --resource-group "$RESOURCE_GROUP" \
  --name "$APP_NAME" --image "$IMAGE_REF"
```

## Run Claude Code in your own cloud {#claude-code-github}

For the same charging-filter issue, the team can run **Claude Code itself** on the `factory-agents` runner pool in its Azure subscription. GitHub holds the issue, schedules the Actions job and hosts the pull request. Inside a fresh AKS pod, Anthropic’s GitHub Action starts the Claude Code CLI against the checked-out repository. File edits and tool execution happen in that pod. Prompts and the code excerpts the CLI sends for inference go to the Anthropic API.

### Connect the repository to the worker

1. Register the private runner pool as described in the [AKS setup above](#azure-github). This workflow uses the pool directly and works independently of Copilot. Allow outbound access to GitHub, the action’s tool and package downloads, and `api.anthropic.com`.
2. Install the **Claude GitHub App** on the catalogue repository. Create a GitHub Actions environment named `claude-agent`, restrict it to `main` and store the team’s model credential there as `ANTHROPIC_API_KEY`. The action uses GitHub OIDC to obtain its GitHub App token for issue updates and branch changes. The API key pays for model calls. Keep the production deployment identity bound to the separate `production` environment. [Anthropic’s setup guide](https://github.com/anthropics/claude-code-action/blob/v1/docs/setup.md)
3. Create the issue label `agent-ready` and add the following file to `main` as `.github/workflows/claude-issue.yml`. Both the job condition and the action use the same label. Keep the action’s default restriction to people with repository write access. [Action triggers and configuration](https://github.com/anthropics/claude-code-action/blob/v1/docs/usage.md)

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

### Take the filter through a pull request

Write the four expected charging-time results in the GitHub issue and ask Claude to implement the filter and add regression tests. A maintainer checks the criteria and applies `agent-ready`. In GitHub Actions, open the job to see which runner picked it up. In Azure, `kubectl get pods -n arc-runners -w` shows the temporary pod. Claude reports progress on the issue as it works.

When there are changes, the action commits them to a task branch and posts a **prefilled pull request link** on the issue. A maintainer follows the link, adds `Closes #42` to the description if the filter is issue 42, and opens the PR against `main`. This is the handoff to the ordinary `pull_request` workflow. The `catalogue-tests` check runs on a fresh GitHub-hosted runner, including the case that accepts 1,800 seconds and rejects 1,801. [Claude Code’s branch and PR behavior](https://github.com/anthropics/claude-code-action/blob/v1/docs/capabilities-and-limitations.md)

A reviewer checks the diff and the test result before merging. That merge closes the linked issue and triggers the existing release workflow on `main`. The release job builds the image, tests its digest in staging and waits for production approval. The issue, PR checks and deployment record remain available after the agent pod disappears.

## Run Codex CLI in your Azure cluster {#codex-cli-github}

For the charging-filter issue, a maintainer adds the GitHub label `codex-ready`. GitHub Actions sends the job to `factory-agents`, the runner pool in [the AKS setup above](#azure-github). Actions Runner Controller starts a pod in the team’s Azure subscription. **Codex CLI reads and edits the checkout in that pod.** It sends the prompt and relevant code context to the OpenAI API for inference. GitHub keeps the issue, the proposed change, the test results and the deployment history.

### Set up the worker and the publisher

1. Include a pinned version of `@openai/codex` on the Linux runner image’s `PATH`, alongside Git and the project tools. Verify that the pod supports the CLI’s `workspace-write` sandbox. Allow outbound access to the OpenAI API and the GitHub Actions endpoints, including artifact storage. Add `CODEX_API_KEY` as a secret in a `codex-agent` GitHub environment restricted to `main`. [Codex CLI in noninteractive jobs](https://developers.openai.com/codex/noninteractive)
2. Install a separate GitHub App on the catalogue repository with **Contents** and **Pull requests** set to **Read and write**. In a second environment named `codex-publisher`, also restricted to `main`, store its client ID as the variable `PUBLISHER_CLIENT_ID` and its private key as the secret `PUBLISHER_PRIVATE_KEY`. Only the publishing job needs these. Keep the existing production identity in the `production` environment. [Creating a GitHub App installation token](https://github.com/actions/create-github-app-token)
3. Create the `codex-ready` label. Save the example as `.github/workflows/codex-issue.yml` on the catalogue’s default branch. It assumes `main`, with application code in `src/` and regression tests in `tests/`. [Download the complete GitHub Actions workflow](/examples/codex-issue.yml)

### Follow issue 42 from label to deployment

**In AKS.** GitHub passes the issue title and body to the job as environment variables. This command feeds them to Codex as text on standard input. For issue 42, that includes the four charging times and the expected filter results. The checkout has read-only GitHub access, and the model key is supplied only to the Codex step.

```bash
printf '%s\n' \
  'Implement the issue in src/ and tests/. Leave changes in the working tree for review.' \
  "$ISSUE_TITLE" "$ISSUE_BODY" | codex exec --sandbox workspace-write -
```

**At the pull request.** The worker collects edits, new files and deletions under `src/` and `tests/` into a patch. If there are no changes, the run ends there. Otherwise a separate GitHub-hosted job applies the patch to a clean checkout and uses the GitHub App token to open or update `codex/issue-42` against `main`. The PR body contains `Closes #42`. Using the installation token lets the PR event trigger the existing `catalogue-tests` workflow automatically. [How GitHub triggers workflows from another workflow](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)

**At release.** A reviewer can follow the link from issue 42 to the diff and check that CI accepted the car at 1,800 seconds and rejected the one at 1,801. Merging the reviewed PR closes the issue and triggers the existing `push` workflow on `main`. It builds one image, tests it in staging and promotes the same digest after production approval.

## One feature from backlog to production

### 1. Agree on what “half an hour” means

The product owner and a developer settle the boundary before assigning the issue. With the filter on, a car qualifies when its recorded 10–80% charging time is **1,800 seconds or less**. A car with an unknown time stays out of the filtered results. With the filter off, it appears again. The comparison uses the underlying seconds because a rounded display can show “30 min” for a car that takes 30 minutes and one second.

They attach four example records to the issue: **1,799 seconds, 1,800 seconds, 1,801 seconds and unknown**. The first two should appear with the filter on. All four should appear with it off. These examples give the agent a target and the reviewer a way to check the result.

### 2. Implement the change on the agent platform

The remote worker traces the search form through the API to the query that selects cars. It finds that the results are paginated. Filtering only the cars visible in the browser would miss qualifying models on later pages, so it adds the condition to the server query before pagination. It connects the checkbox to that query, adds the four records as test fixtures and opens a pull request. Its description links to the issue and explains where the comparison happens.

### 3. Let CI challenge the implementation

Suppose the agent used a strict “less than” comparison. On its own runner, CI sends a request to the search API and compares the returned model IDs with the agreed examples. The 1,800-second car is missing. The failed check blocks the merge and leaves a report on the pull request. The agent corrects the comparison on the same branch. CI reruns the API test and a browser test that toggles the filter and checks the result count.

### 4. Review the change as a driver would see it

A developer opens the preview linked from the pull request and tries the four records. The results are correct, but the checkbox says “Under 30 minutes.” That wording excludes the car at exactly 30 minutes. The reviewer asks for “30 minutes or less.” The agent updates the label, CI checks the new commit, and the maintainer approves and merges. This decision depends on reading the interface as well as the test report.

### 5. Promote the tested build

CI builds the merged commit once. The deployment service installs that image in staging and runs the boundary check against seeded data. The release owner reviews the result and approves that same image digest for production. A feature flag lets the owner turn the filter on for a small group of drivers first.

### 6. Decide from production evidence

The on-call engineer watches search errors and latency alongside two feature measures: how often drivers apply the filter and how often a filtered search returns zero cars. If latency rises sharply, the engineer switches off the flag and checks whether search recovers. If the release itself is faulty, the deployment service can restore the previous image.

A high share of empty results calls for a different investigation. If the catalogue lacks charging times for many cars, the filter may be doing exactly what was requested. The product owner can open a data-quality issue, link the measurements and the release, and send that work through the same factory.
