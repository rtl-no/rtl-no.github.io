---
title: "Retrieval and structured output"
translationKey: ccdv-data
eyebrow: "CCDV-F · 8/10"
summary: "Find a policy, return JSON and check the claim against its source."
last_reviewed: "18 December 2026"
---

[← All lessons](/en/ai/claude-developer/)

## Retrieve evidence

Split documents into coherent chunks with stable IDs. Reindex revisions. Apply account and date filters before ranking. Keyword search suits serial numbers. Embeddings match paraphrases by vector similarity. Hybrid search combines both. Rerank candidates, remove duplicate passages and include adjacent definitions when needed. If nothing supports the answer, abstain.

## Validate the result

Use output_config.format for a structured reply on a supported model. A tool’s input_schema describes its arguments. Avoid conflicting stop sequences and check for incomplete output before parsing. A schema can require a source ID but only application checks can confirm the source and business rules. Use the setup from lesson 1. The example uses a fictional policy.

## Try it

~~~python
import json, os
from anthropic import Anthropic

docs = {"P1": "Returns allowed within 14 days.", "P2": "Shipping takes 3 days."}
term = "returns"
hits = {k: v for k, v in docs.items() if term in v.lower()}
if not hits:
    raise SystemExit("No evidence")
schema = {"type": "object", "additionalProperties": False,
          "properties": {"source": {"type": "string", "enum": list(hits)},
                         "days": {"type": "integer"}},
          "required": ["source", "days"]}
reply = Anthropic().messages.create(
    model=os.environ["ANTHROPIC_MODEL"], max_tokens=512,
    messages=[{"role": "user", "content":
               "Extract the return window and its source ID. " + json.dumps(hits)}],
    output_config={"format": {"type": "json_schema", "schema": schema}})
if reply.stop_reason != "end_turn":
    raise SystemExit(reply.stop_reason)
answer = json.loads(next(b.text for b in reply.content if b.type == "text"))
if answer != {"source": "P1", "days": 14}:
    raise ValueError("Unexpected policy result")
print(answer)
~~~

Expect P1 and 14. Try term = 'warranty' and confirm the program stops before the API call. The hard-coded comparison is a test oracle for this fixture. In production validate against the current authoritative record.

## Continue

- [Take the topic test · 20](/en/ai/claude-developer/test-data/)
- [Documentation · Retrieval and structured output](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)
- [Next · Evaluation](/en/ai/claude-developer/evals/)
