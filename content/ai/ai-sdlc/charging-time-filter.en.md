---
title: "Deliver a charging-time filter"
translationKey: ai-sdlc-charging-time-filter
module: "01"
weight: 10
track: "From request to production"
duration: "25 min"
level: "Practical exercise"
summary: "Settle what “half an hour” means to a driver. Follow that boundary through the search query, tests and release decision."
outcomes: ["Turn a product rule into testable examples","Explain what the agent, CI and team each own","Choose a response to a production problem"]
next: { url: "/ai/ai-sdlc/pilot-selection/", label: "Next module on pilot selection" }
---

## The assignment

A driver wants to find cars that charge from 10% to 80% in half an hour. The catalogue stores seconds, displays whole minutes and paginates the results. The product owner confirms that exactly 30 minutes qualifies. A car with no recorded time should appear when the filter is off and disappear when it is on.

### Write the expectations before assigning the issue

| Car | Recorded time | Time shown in results |
|---|---:|---|
| A | 1,799 seconds | 30 min |
| B | 1,800 seconds | 30 min |
| C | 1,801 seconds | 30 min |
| D | Unknown | – |

Write down which car IDs the search API should return with the filter on and off. Now put car B on the second page of unfiltered results. Where must the filter run for B to remain eligible? Write the label a driver should see beside the checkbox.

### Review the change

The agent changed the server query. CI reports the expected matches for all four cars. The preview says “Under 30 minutes”. Decide whether to merge. Write one review comment that specifies what to change and how to verify the correction.

Sketch a short delivery plan. Who approves the rule? Which checks can CI run on each revision? Who can release the feature to drivers and turn it off again?

## Worked answer

With the filter on, the API should return **A and B**. With it off, **A, B, C and D** should be available across the result pages. Apply “known time of at most 1,800 seconds” in the server query before pagination. Rounding to whole minutes would admit car C as well.

Ask the agent to change the label to **“30 minutes or less”**. An API test can establish that B qualifies. A browser test can toggle the filter and check both the label and the results. The reviewer needs to read the label against the rule the product owner approved.

| Decision | Owner and evidence |
|---|---|
| Ready to implement | The product owner approves the boundary and treatment of missing data. The developer records the examples in the issue. |
| Ready to merge | The agent proposes a change. CI tests that revision in a separate environment. A code owner reviews the result and approves it. |
| Ready for traffic | The release owner enables the feature flag for a small group after testing the build. The on-call engineer can disable it if problems arise. |

## Knowledge check

After release, response times are stable but many filtered searches return no matches. What would you investigate first?

**Possible answer:** Check how many cars in the same selection have a recorded charging time. Missing data can explain empty results even when the rule works. If latency rises sharply instead, the on-call engineer can disable the flag and compare search performance with and without the filter.

Trace the issue, agent workspace, CI and release in the [software factory architecture guide]({{< relref "/ai/software-factories" >}}).
