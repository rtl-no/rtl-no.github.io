---
title: "Choose and evaluate an AI pilot"
translationKey: ai-sdlc-pilot-selection
module: "02"
weight: 20
track: "Teams and measurement"
duration: "35 min"
level: "Practical exercise"
summary: "Write a one-page pilot brief with a bounded task, a comparison and a rule for deciding when to continue, adjust or stop."
outcomes: ["Choose comparable tasks with verifiable outcomes","Measure lead time and rework alongside quality","Justify a decision about further use"]
---

## Choose a task where the team can tell whether AI helps

A catalogue team is considering three candidates: adding search filters, rewriting the entire search service or assigning production incidents to an agent. The team has delivered several filters using its usual process. It recorded when the work started and finished, and it can run the same API tests against an agent’s proposed change.

**Assignment:** Choose one candidate. Explain what the team wants to learn, what the agent may do and how the team will recover if the attempt fails. Write your proposal on one page using these questions.

| Field in the brief | Question to answer |
|---|---|
| Hypothesis and scope | Which kind of task might improve? Which issues qualify, and which fall outside the pilot? |
| Access and ownership | What can the agent read and change? Who approves the merge and the release? |
| Comparison | How will you select previous or concurrent issues of similar scope with equivalent test requirements? |
| Measures | When does lead time start and end? How will you record rework and defects after release? |
| Decision | Which findings would lead the team to continue, adjust or stop? Who makes the decision? |

## A worked example

**Hypothesis.** A coding agent can shorten the time from a filter issue being ready to the feature reaching users. Take the next six simple filter changes. Each must use existing catalogue data and support rollout behind a feature flag. Exclude changes that require a new data source or database migration. Record the selection before the first attempt. Include abandoned agent attempts in the evaluation.

**Responsibilities.** The product owner and a developer agree on boundaries and test cases. The agent can read the repository, edit a working branch and run tests with test data. A code owner reviews the change and a release owner controls the flag. If the agent gets stuck, the developer takes over the same issue and records the time spent.

**Comparison.** Find six previous filter changes that meet the same eligibility criteria. Use the same start and end points in both groups. Record time spent waiting for review. If one group experienced a long release freeze, report it alongside the numbers.

| Measure | How to measure it in both groups |
|---|---|
| Lead time | Time from an issue being ready to implement until its filter reaches the first group of users. Show the median and individual cases. |
| Rework | Developer minutes spent correcting or requesting changes after the first pull request. Use review records supplemented by time notes. |
| Defects after release | Count defects linked to each issue in the first seven days after its release. Record severity and whether the flag had to be disabled. |

**Decision rule.** The team agrees to try another group of filter issues if median lead time falls, median rework holds steady or falls, and the pilot has no severe production defects. If rework rises, inspect review comments and adjust the workflow before trying again. Pause the pilot after a severe defect while the team investigates the cause. The product owner and technical lead make the decision together.

## Interpret the result

Assume the two groups produced these **fictional practice figures**:

| | Previous issues | Pilot issues |
|---|---:|---:|
| Median lead time | 12 hours | 8 hours |
| Median rework | 20 min | 45 min |
| Severe defects after release | 0 | 0 |

Would you expand, adjust or stop? Justify the decision using two measures and propose one concrete change.

**Worked answer.** Adjust. The issues moved through the system faster, but developers spent more than twice as long on rework. Read the reviews for the issues with the most rework. If misunderstood boundary conditions recur, add expected matches to the issue before assigning it to the agent. Repeat with a comparable group. Six issues can inform the next experiment. Other kinds of engineering work need their own evaluation.
