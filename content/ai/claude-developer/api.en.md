---
title: "Messages API"
translationKey: ccdv-api
eyebrow: "CCDV-F · 1/10"
summary: "Send a request, inspect its blocks and keep a conversation going."
last_reviewed: "18 December 2026"
---

[← All lessons](/en/ai/claude-developer/)

## Prepare a client

Use Python 3.11+ and install the SDK with `python -m pip install -U anthropic`. Set ANTHROPIC_API_KEY in your local environment and ANTHROPIC_MODEL to a Messages model ID available to your account. Keep the key out of source files. Live calls incur charges. Use fictional orders. Save each Python example as a script and run it with `python lab.py`.

## Read the whole response

The standard Messages API is stateless. Send the system instruction separately and preserve the ordered user and assistant turns. The model ID selects the model. max_tokens bounds generation. Inspect content by block type, usage for tokens, id for message identity and stop_reason before accepting a result.

A natural finish gives end_turn. A configured delimiter can produce stop_sequence. Treat max_tokens as possibly incomplete and tool_use as a request for action. In a stream, message_start opens the response. Collect content_block_delta events by index until content_block_stop. Wait for message_stop before treating the stream as complete.

## Try it

~~~python
import os
from anthropic import Anthropic

client = Anthropic()
history = []
for question in ["My order is A1.", "Which order did I mention?"]:
    history.append({"role": "user", "content": question})
    reply = client.messages.create(
        model=os.environ["ANTHROPIC_MODEL"], max_tokens=256,
        system="Repeat known facts only. Keep replies short.",
        messages=history)
    print(reply.id, reply.stop_reason, reply.usage)
    print([b.text for b in reply.content if b.type == "text"])
    if reply.stop_reason != "end_turn":
        break
    history.append({"role": "assistant", "content": reply.content})
~~~

Expect A1 in the second reply. Move history initialization inside the loop. The second request now lacks the order number. Inspect the actual messages sent if the model guesses.

## Continue

- [Take the topic test · 20](/en/ai/claude-developer/test-api/)
- [Documentation · Messages API](https://platform.claude.com/docs/en/build-with-claude/working-with-messages)
- [Next · Prompt design](/en/ai/claude-developer/prompts/)
