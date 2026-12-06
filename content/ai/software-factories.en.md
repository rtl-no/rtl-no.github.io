---
title: "Software factories and the AI SDLC"
translationKey: ai-software-factories
eyebrow: "Architecture and delivery"
summary: "Follow a charging-time filter from backlog to production. The coding agent works on a remote platform, CI checks its changes, and people decide what drivers should see."
last_reviewed: "6 December 2026"
weight: 15
architecture:
  caption: "How a change reaches production"
  stages:
    - place: "Task assignment"
      nodes:
        - ["Developer’s browser", "Assigns the issue"]
        - ["Issue tracker", "Records the task and acceptance criteria"]
      handoff: "Assignment event"
    - place: "Remote agent platform · hosted service or team cloud"
      nodes:
        - ["Job controller", "Queues the issue and starts a worker"]
        - ["Agent inside a disposable VM", "Checks out Git, calls the model and edits code"]
      handoff: "Worker pushes a branch and opens a pull request"
    - place: "Source control and continuous integration"
      bidirectional: true
      nodes:
        - ["Git host", "A maintainer reviews the diff and merges after checks pass"]
        - ["CI runners", "Test each update and report results to Git. Build the image after merge."]
      handoff: "Release image identified by digest"
    - place: "Continuous delivery · protected deployment job"
      nodes:
        - ["Staging", "Deploy the image and test the filter"]
        - ["Production", "Promote the same image after release-owner approval"]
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
