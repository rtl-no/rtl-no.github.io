---
title: "Prompt design"
translationKey: ccdv-prompts
eyebrow: "CCDV-F · 2/10"
summary: "Route a ticket even when its keywords are misleading."
last_reviewed: "18 December 2026"
---

[← All lessons](/en/ai/claude-developer/)

## Design a decision

Specify audience, operation, evidence and format separately. Extraction copies a value verbatim. Classification selects a label. Summarization compresses decisions. Ask for clarification when the user can resolve ambiguity. Abstain when the sources cannot establish a fact.

A zero-shot prompt describes the rules alone. Few-shot examples demonstrate difficult boundaries. Use contrasting examples and an explicit tie-break rule. Delimit the ticket so readers can see where data begins. Tags alone cannot enforce permissions. Require source IDs for factual claims, check length limits in code and version the template with the evaluation cases.

## Compare two versions

Paste the generated prompt into the first lesson as the only question. Then omit the examples and compare both versions on ten fresh tickets. Retrieval would supply current policy text. A separate call to edit a draft would form a prompt chain.

## Try it

~~~python
from html import escape

ticket = "I cancelled by mistake. Can you restore my order?"
rules = """Route for support. Return only CANCEL, HELP or UNKNOWN.
Use CANCEL only for an explicit new cancellation request.
If reversal and cancellation conflict, choose HELP.
Use UNKNOWN when intent is missing."""
examples = """Cancel order A1 -> CANCEL
Undo yesterday's cancellation -> HELP"""
print(rules, examples, f"<ticket>{escape(ticket)}</ticket>", sep="\n")
~~~

Expect HELP. Try “A1” alone and expect UNKNOWN. Count unexpected labels separately from valid labels routed to the wrong queue.

## Continue

- [Take the topic test · 20](/en/ai/claude-developer/test-prompts/)
- [Documentation · Prompt design](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview)
- [Next · Tool definitions](/en/ai/claude-developer/tools/)
