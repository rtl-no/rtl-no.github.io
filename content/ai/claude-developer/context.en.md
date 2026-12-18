---
title: "Context and caching"
translationKey: ccdv-context
eyebrow: "CCDV-F · 7/10"
summary: "Measure how much input is reused and how much context remains."
last_reviewed: "18 December 2026"
---

[← All lessons](/en/ai/claude-developer/)

## Budget before sending

Reserve output space, remove duplicate logs, summarize old decisions and retrieve only relevant passages. Keep tool calls with their results. Count tokens with the model’s tokenizer or token counting API when sizing real requests.

Prompt caching reuses processing for matching prefixes. Keep tools and long stable instructions first and timestamps and questions last. An explicit cache_control breakpoint marks the end of reusable content. Changing an earlier definition can invalidate the match. Check model-specific minimum length and expiry before diagnosing misses. Reads still occupy context. Compare read, write, ordinary input and output rates separately.

## Inspect usage offline

Run this TypeScript example in the TypeScript Playground. Substitute actual usage values from two calls to the same model. The example window is deliberately small.

## Try it

~~~typescript
type Usage = {
  input_tokens: number
  cache_read_input_tokens?: number | null
  cache_creation_input_tokens?: number | null
}

function budget(u: Usage, capacity: number, reserve: number) {
  const read = u.cache_read_input_tokens ?? 0
  const written = u.cache_creation_input_tokens ?? 0
  const total = read + written + u.input_tokens
  return { total, spare: capacity - reserve - total,
           reused: total ? read / total : 0 }
}

console.log(budget({input_tokens: 200, cache_read_input_tokens: 300,
  cache_creation_input_tokens: 100}, 1000, 250))
~~~

Expect total 600, spare 150 and reused 0.5. Move 300 tokens from reads to ordinary input. Reuse drops to zero while spare stays unchanged. A negative spare means you must shrink the request or reserve.

## Continue

- [Take the topic test · 20](/en/ai/claude-developer/test-context/)
- [Documentation · Context and caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- [Next · Retrieval and structured output](/en/ai/claude-developer/data/)
