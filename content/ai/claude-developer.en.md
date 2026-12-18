---
title: "Claude Certified Developer – Foundations"
eyebrow: "CCDV-F"
translationKey: ccdv
summary: "Build an order assistant that can look up a shipment, cite the return policy and stop when it lacks evidence. Practise with 200 original questions across ten lessons."
last_reviewed: "18 December 2026"
---

Start with the [first API call](/en/ai/claude-developer/api/). Work through one lesson per session. Run the example, change one input and predict the result before taking the topic test.

This independent study plan follows [Anthropic’s public role description](https://claude.com/resources/articles/four-role-based-claude-certifications). Check your organization’s Partner Academy for current objectives and [exam access](https://www.pearsonvue.com/us/en/anthropic.html). The public [API course](https://academy.claude.com/courses/building-with-the-claude-api) offers additional exercises.

## Lessons and labs

| # | Lesson | Questions |
|---|---|---|
| 1 | [Messages API](/en/ai/claude-developer/api/) | [Test 1 · 20](/en/ai/claude-developer/test-api/) |
| 2 | [Prompt design](/en/ai/claude-developer/prompts/) | [Test 2 · 20](/en/ai/claude-developer/test-prompts/) |
| 3 | [Tool definitions](/en/ai/claude-developer/tools/) | [Test 3 · 20](/en/ai/claude-developer/test-tools/) |
| 4 | [Tool execution](/en/ai/claude-developer/execution/) | [Test 4 · 20](/en/ai/claude-developer/test-execution/) |
| 5 | [Agent workflows](/en/ai/claude-developer/agents/) | [Test 5 · 20](/en/ai/claude-developer/test-agents/) |
| 6 | [Model Context Protocol](/en/ai/claude-developer/mcp/) | [Test 6 · 20](/en/ai/claude-developer/test-mcp/) |
| 7 | [Context and caching](/en/ai/claude-developer/context/) | [Test 7 · 20](/en/ai/claude-developer/test-context/) |
| 8 | [Retrieval and structured output](/en/ai/claude-developer/data/) | [Test 8 · 20](/en/ai/claude-developer/test-data/) |
| 9 | [Evaluation](/en/ai/claude-developer/evals/) | [Test 9 · 20](/en/ai/claude-developer/test-evals/) |
| 10 | [Production operations](/en/ai/claude-developer/production/) | [Test 10 · 20](/en/ai/claude-developer/test-production/) |

## Mixed practice exams

Each set contains five questions from each lesson. The four sets divide the same 200 questions without overlap. Save one set for a final check. Allow an hour per set. Answers stay on this page until you reset or reload it.

- [Practice exam 1](/en/ai/claude-developer/exam-1/)
- [Practice exam 2](/en/ai/claude-developer/exam-2/)
- [Practice exam 3](/en/ai/claude-developer/exam-3/)
- [Practice exam 4](/en/ai/claude-developer/exam-4/)

Aim for 43 of 50. This is a personal study target. The questions, timing and scoring are independent of the official exam. Review the feedback for each missed answer and rerun the corresponding example.

## Final project

Combine lessons 3–5 with the policy search in lesson 8. Give the assistant four cases in both languages. Order A1 should return its recorded status. An unknown order should trigger a clarification. A return question should cite the policy ID. A request to issue a refund should stop for human approval without any write. Inspect the tool trace as well as the text. Repeat each case three times and record correctness, calls, tokens and elapsed time.

## Quick review

- Replay the full assistant turn. Match each tool result by ID in the next user turn.
- Check the stop reason before parsing. Validate business rules after parsing.
- Keep stable content first. Count cache reads and writes in the context budget.
- Measure retrieval and answer quality separately. Limit calls, cost and time.
