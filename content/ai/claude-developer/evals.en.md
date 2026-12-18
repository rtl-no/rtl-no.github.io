---
title: "Evaluation"
translationKey: ccdv-evals
eyebrow: "CCDV-F · 9/10"
summary: "Measure missed cancellations and false alarms separately."
last_reviewed: "18 December 2026"
---

[← All lessons](/en/ai/claude-developer/)

## Design a fair comparison

Training data updates weights. Use a development set to tune prompts and an unseen test set for the final comparison with the production baseline. Putting test answers in examples leaks the answers. Add repaired failures to regression tests. Compare language slices and repeat runs to estimate variation.

Use exact match for a fixed label, inspect actual state for a booking and read the trace to locate a wrong tool call. Define partial credit in a rubric. Calibrate model graders against expert judgments and swap answer order to check position bias.

## Compute four metrics

Precision asks how many cancellation predictions were right. Recall asks how many actual cancellations were found. F1 is their harmonic mean. Accuracy counts all correct labels and can hide failures on rare cases. Here 1 means cancel.

## Try it

~~~python
gold = [1, 1, 1, 0, 0, 0]
pred = [1, 0, 0, 1, 0, 0]
pairs = list(zip(gold, pred, strict=True))
tp = pairs.count((1, 1))
fp = pairs.count((0, 1))
fn = pairs.count((1, 0))

def ratio(a, b):
    return round(a / b, 3) if b else None

print("precision", ratio(tp, tp + fp))
print("recall", ratio(tp, tp + fn))
print("F1", ratio(2 * tp, 2 * tp + fp + fn))
print("accuracy", ratio(sum(a == b for a, b in pairs), len(pairs)))
~~~

Expect 0.5, 0.333, 0.4 and 0.5. Predict zero for every case. Accuracy stays at 0.5 while recall falls to zero and precision is undefined. Which system would you trust to cancel automatically?

## Continue

- [Take the topic test · 20](/en/ai/claude-developer/test-evals/)
- [Documentation · Evaluation](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)
- [Next · Production operations](/en/ai/claude-developer/production/)
