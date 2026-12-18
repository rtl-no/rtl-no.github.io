---
title: "Agent workflows"
translationKey: ccdv-agents
eyebrow: "CCDV-F · 5/10"
summary: "Give a loop a measurable goal and a safe way to stop."
last_reviewed: "18 December 2026"
---

[← All lessons](/en/ai/claude-developer/)

## Choose the simplest controller

Use ordinary code for arithmetic. Chain known steps like translating and proofreading. Route different requests by category. Parallelize independent checks. An evaluator–optimizer loop uses a critic’s feedback to revise a draft against explicit criteria. Use an agent when the next action depends on new evidence. A coordinator can delegate independent subtasks to workers and a verifier can inspect the final state.

## Bound the work

A plan proposes steps, an action runs a tool and an observation records the result. Checkpoint completed work so resuming cannot duplicate a write. Require approval for disputed refunds. Count attempts, propagate a deadline to each call and reserve cost before starting another step. Compare repeated actions with their observations to detect stalled loops. This local simulation checks stock before accepting a quote.

## Try it

~~~python
def verify(trace, limit=4):
    stock, seen = None, set()
    for step, (action, value) in enumerate(trace, 1):
        if step > limit:
            return "budget"
        key = (action, value, stock)
        if key in seen:
            return "cycle"
        seen.add(key)
        if action == "stock":
            stock = value
        elif action == "quote" and stock is not None:
            return "accepted" if 0 < value <= stock else "review"
        else:
            return "review"
    return "incomplete"

assert verify([("stock", 6), ("quote", 5)]) == "accepted"
assert verify([("stock", 6), ("quote", 7)]) == "review"
assert verify([("stock", 6)] * 4) == "cycle"
~~~

Run the assertions offline. Set the limit to one for the first trace and expect budget. Try a refund as the first action and expect review.

## Continue

- [Take the topic test · 20](/en/ai/claude-developer/test-agents/)
- [Documentation · Agent workflows](https://www.anthropic.com/engineering/building-effective-agents)
- [Next · Model Context Protocol](/en/ai/claude-developer/mcp/)
