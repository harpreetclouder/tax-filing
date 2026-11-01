# itd-help-salaried-v1

Assessment year: **2026-27** (previous year 2025-26).

## Official source

Income Tax Department, “Salaried Individuals for AY 2026-27”:

https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1

Retrieved for this pack: **2026-08-16** (spec `005`). Re-fetched **2026-11-01** — tabulated slabs, 87A, surcharge bands, and 4% cess unchanged.

Page disclaimer applies: overview / general guidance only. The Income Tax Act, 1961, Rules, and notifications prevail. If they differ, publish a **new** `ruleVersion`. Do not edit this folder in place.

## Copied into pack.json

- New regime u/s 115BAC slabs (same for all ages on that page)
- Old regime slabs for < 60, 60–79, and 80+
- 87A rebate caps (resident individual; this pack is the salaried help page)
- Surcharge rate bands
- Health & education cess 4% on income tax plus surcharge

## Super-senior old-regime nil band

The published old-regime 80+ table starts the 20% band at ₹5,00,001 – ₹10,00,000 (“20% above ₹5,00,000”) and then “above ₹10,00,000” at ₹1,00,000 + 30%. The nil upper bound is therefore **₹5,00,000** (the complement of the first published rate band), matching how <60 and 60–79 tables print an explicit “Up to … Nil” row. No extra rate was invented.

## Not in this pack

Standard deduction, Chapter VIA, 234 interest, 87A marginal relief beyond the tabulated cap, 112A special rates, `BANK_INTEREST` in TI.
