---
title: "Production operations"
translationKey: ccdv-production
eyebrow: "CCDV-F · 10/10"
summary: "Choose when to retry and when to stop."
last_reviewed: "18 December 2026"
---

[← All lessons](/en/ai/claude-developer/)

## Diagnose the failure

For direct HTTP requests specify anthropic-version and content-type application/json. Retain the response request-id for support and omit private payloads. Fix a 400 request or 401 authentication failure before resubmitting. For 429 rate limits respect retry-after. A 529 indicates overload. Coordinate SDK retries with your own budget to avoid multiplying attempts.

Bound concurrency with a semaphore. Increase delays after transient errors and add jitter so callers spread out. A circuit breaker pauses requests during persistent failure. Reconcile uncertain writes before retrying.

## Observe a release

Measure time to first token, total latency including tools, completions per second and failure fraction. Run a candidate in shadow mode with writes disabled. Then expose a small canary group and roll back if errors rise. Use asynchronous batches for overnight work. The offline TypeScript simulation below handles numeric retry-after seconds for read-only calls.

## Try it

~~~typescript
function delayMs(status: number, retry: number, remaining: number,
                 afterSeconds = 0, random = Math.random()) {
  if (![429, 529, 503].includes(status) || retry >= 3) return null
  const wait = Math.max(afterSeconds * 1000, 250 * 2 ** retry)
             + Math.floor(random * 200)
  return wait < remaining ? wait : null
}

console.log(delayMs(429, 0, 5000, 2, 0.5))
console.log(delayMs(401, 0, 5000))
console.log(delayMs(529, 2, 800))
~~~

Run in TypeScript Playground. Expect 2100 ms, null and null. The last retry would exceed the remaining time. Change the budget to 2000 ms and verify the delay is between 1000 and 1199 ms.

## Continue

- [Take the topic test · 20](/en/ai/claude-developer/test-production/)
- [Documentation · Production operations](https://platform.claude.com/docs/en/api/errors)
- [Final project and practice exams](/en/ai/claude-developer/)
