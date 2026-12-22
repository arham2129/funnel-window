# Funnel Window

An interactive companion to [PostHog’s funnel guide](https://posthog.com/docs/product-analytics/funnels). Open **index.html** in any modern browser. No install, account, tracking or network requests.

![A May signup activated in June but the chart stops on May 31](preview.png)

## Which May signups activated within seven days?

The report range limits **every step**. The conversion limit measures elapsed time from signup. Maya joins May 30 and activates June 2. Noah joins May 22 and activates May 31. Widening just the conversion limit swaps the question being answered.

| Report ends | Limit | Step 1 | Count | Why |
| --- | --- | --- | --- | --- |
| May 31 | 7 days | All | 2/4 · 50% | Maya is cut off, Noah takes too long |
| May 31 | 14 days | All | 3/4 · 75% | Noah counts, Maya still missing |
| June 7 | 7 days | All | 3/5 · 60% | Maya counts, June signup Iris joins too |
| June 7 | 7 days | May only | 3/4 · 75% | Maya counts, Noah and Iris do not convert within the May cohort |

The two 75% results represent different people. Check the highlighted rows as you switch settings. The extended date button follows the selected limit.

## Proposed product experiment

When a report might truncate follow-up, offer a preview beside the date picker. Show the proposed end date and first-step constraint together. Keep the original report unchanged until the analyst opts in. A warning based on settings alone should say **possible** cutoff. Exact affected counts need a comparison query and data through the follow-up period.

PostHog already documents the remedy under **Conversion window limit** and describes hiding incomplete periods for trends. This experiment focuses on a fixed entry cohort and the effect of different controls on membership. A useful test would ask analysts to identify the correct three converters, then compare accuracy and time with and without the preview.

## Try your own fixture

Choose **Load JSON** and select [sample.json](sample.json) or provide up to 500 rows, under 100 KB, using unique aliases. Each row holds an alias, signup date and first activation date or null. Avoid personal information.

```json
[["A","2026-05-30","2026-06-02"],["B","2026-06-03",null]]
```

This independent model uses 2026 UTC dates at midnight, inclusive day limits and one journey per alias. It assumes complete follow-up data. The example does not reproduce identity merges, repeated events, project time zones, live query behavior or incomplete ingestion. No production PostHog data was used.

## Tests

With Chrome and Node installed, run `npm install --no-save playwright@1.62.1` then `node check.cjs`. Checks cover eight control combinations, the last eligible day, invalid dates, empty cohorts, import recovery, UI transitions and narrow viewport overflow.
