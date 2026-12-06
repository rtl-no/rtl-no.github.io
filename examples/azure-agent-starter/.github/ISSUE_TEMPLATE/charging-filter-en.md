---
name: "Charging-time filter (English)"
about: "Implement and test the catalogue’s 30-minute charging filter."
title: "Filter cars that charge from 10% to 80% in 30 minutes or less"
---

As a car buyer, I want to filter the catalogue to models that charge from 10% to 80% in 30 minutes or less.

## Acceptance criteria

- [ ] Add a search filter labelled “30 minutes or less”. Leave it off by default.
- [ ] When it is on, compare the recorded charging time in seconds, before rounding for display. Apply the filter on the server before pagination so the count and all result pages agree.
- [ ] Turning it off restores all otherwise matching cars, including models with unknown charging times.

## Regression tests

Use four otherwise matching cars. Check which models appear with the filter on and off.

| Recorded 10–80% time | Filter on | Filter off |
|---|---|---|
| 1,799 seconds | Shown | Shown |
| 1,800 seconds | Shown | Shown |
| 1,801 seconds | Hidden | Shown |
| Unknown | Hidden | Shown |

Add the cases to the catalogue tests. Include a qualifying car beyond the first unfiltered page and verify that toggling the filter updates the results and count.
