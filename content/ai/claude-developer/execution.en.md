---
title: "Tool execution"
translationKey: ccdv-execution
eyebrow: "CCDV-F · 4/10"
summary: "Return every client tool result to the right call."
last_reviewed: "18 December 2026"
---

[← All lessons](/en/ai/claude-developer/)

## Follow the protocol

Use the setup from lesson 1 and orders.py from lesson 3. Keep Claude’s full assistant content including text. Match each tool_use block by id, dispatch by name and validate input. Send all tool_result blocks together at the start of the next user message. Flag failures with is_error and remove private details.

Independent reads may run concurrently. A quote that needs an exchange rate must wait for it. For streamed arguments assemble all JSON fragments before parsing. For writes, deduplicate by a persistent business operation key across retries. Call IDs only correlate protocol messages.

## Try it

~~~python
import os
from anthropic import Anthropic
from orders import tool, lookup

client = Anthropic()
messages = [{"role": "user", "content": "Check orders A1 and B9."}]
for _ in range(5):
    r = client.messages.create(
        model=os.environ["ANTHROPIC_MODEL"], max_tokens=512,
        system="Use lookup for status. Ask for clarification if unavailable.",
        tools=[tool], messages=messages)
    messages.append({"role": "assistant", "content": r.content})
    if r.stop_reason == "end_turn":
        print([b.text for b in r.content if b.type == "text"])
        break
    if r.stop_reason != "tool_use":
        raise RuntimeError(r.stop_reason)
    results = []
    for b in r.content:
        if b.type != "tool_use":
            continue
        result = {"type": "tool_result", "tool_use_id": b.id}
        try:
            if b.name != tool["name"]:
                raise ValueError("Unsupported tool")
            result["content"] = lookup(b.input, "demo")
        except ValueError as error:
            result.update(is_error=True, content=str(error))
        results.append(result)
    print(results)
    messages.append({"role": "user", "content": results})
else:
    raise RuntimeError("Step limit reached")
~~~

Expect shipped for A1 and no invented status for B9. Replace B9 with 0042. Check that each request has exactly one matching result, even when Claude splits calls across rounds.

## Continue

- [Take the topic test · 20](/en/ai/claude-developer/test-execution/)
- [Documentation · Tool execution](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls)
- [Next · Agent workflows](/en/ai/claude-developer/agents/)
