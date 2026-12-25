# ASX biotech data API

Canonical source: https://asxbiotech.com.au/api/

Open access · JSON v1 · Snapshot 2026-12-26

## ASX biotech data API

Look up one company or compare 118 ASX issuers across eight datasets.
Read-only HTTPS requests work without an account or API key.

[Open RAC JSON →](https://asxbiotech.com.au/api/v1/companies/rac.json)

[API manifest](https://asxbiotech.com.au/api/v1/index.json) ·
[Article catalogue](https://asxbiotech.com.au/agents/index.json) ·
[Research guide](https://asxbiotech.com.au/llms.txt)

### Compare companies

[Companies and programmes](https://asxbiotech.com.au/api/v1/companies.json)
companies.json

ASX issuer profiles with selected programmes, reported stages and recent filing references.

Fields and limitations

Coverage is selective. Programme status reflects the linked evidence. The snapshot date is not the filing date.

area, asOf, assets, canonical, filings, filingsUrl, limitations, method, name, researchUrl, sources, status, ticker

[Quarterly cash runway](https://asxbiotech.com.au/api/v1/cash-runway.json)
cash-runway.json

Months from period end = cash × periodMonths / positive operating outflow. Amounts are in whole currency units. Only comparable=true belongs to the AUD quarterly comparison.

Fields and limitations

A historical constant-spend scenario. Annual and quarterly inputs differ. Later financing, changes in spending and non-cash facilities are excluded. Nonnegative operating flows imply no finite estimate.

asOf, balanceSource, canonical, cash, cashFlowSource, comparable, currency, flags, laterFilings, limitations, method, months, name, netOperatingCashFlow, outflow, periodEnd, periodMonths, sources, status, ticker, unit

[Upcoming milestones](https://asxbiotech.com.au/api/v1/catalysts.json)
catalysts.json

Upcoming disclosed windows in the snapshot. Filter clinical=true for the clinical calendar. Use timing for the stated window and windowEnd only for sorting.

Fields and limitations

Targets may change. A scheduled event does not establish completion, recruitment or a clinical result.

asOf, canonical, events, limitations, method, name, sources, status, ticker

[Clinical results](https://asxbiotech.com.au/api/v1/trials.json)
trials.json

Selected company-reported clinical findings by disclosure date, with endpoints and limitations.

Fields and limitations

Separate updates may concern one study. A missing result does not imply failure or absence of trials.

asOf, canonical, limitations, method, name, results, sources, status, ticker

[Funding disclosures](https://asxbiotech.com.au/api/v1/capital-raises.json)
capital-raises.json

Selected financing disclosures by announcement date. Each amount has its own currency and gross or net basis. Prices use the separate priceCurrency per unit.

Fields and limitations

Maximums, commitments, completions, debt and option exercises differ. Multiple disclosures can describe the same financing. Do not sum the rows.

asOf, canonical, disclosures, limitations, method, name, sources, status, ticker

[Share count changes](https://asxbiotech.com.au/api/v1/dilution.json)
dilution.json

Default matched windows in the share inflation rankings. Share growth is 100 × (closing / opening − 1). Ownership loss is 100 × (1 − opening / closing) at a constant holding.

Fields and limitations

Each window uses a single provider. A five-year window can use a screened annual series. Share changes can include corporate actions and do not establish cash proceeds. Check endpoints before comparing issuers.

asOf, canonical, limitations, method, name, periods, sources, status, ticker

[Biotech health grades](https://asxbiotech.com.au/api/v1/ratings.json)
ratings.json

Dated ASXBiotech pilot review of evidence (E), funding (F) and resilience (R) for eligible pre-commercial therapeutic programmes.

Fields and limitations

Independent AI reviews, not clinical endorsement. No composite grade or investment recommendation. Null means ungraded or outside scope. Read programme limitations in the leaderboard.

asOf, canonical, evidence, framework, grades, labels, limitations, method, name, programme, reviewed, scope, sources, status, ticker

[Company research](https://asxbiotech.com.au/api/v1/research.json)
research.json

Editorial questions and supporting disclosures for each company. Where available, a dated evidence review links to specific filing pages.

Fields and limitations

Questions identify topics to investigate. Check the cited dates and later disclosures before relying on historical evidence.

asOf, canonical, evidence, limitations, method, name, question, reviewDate, reviewQuestion, reviewUrl, sources, status, ticker, topic

### Read a company record

curl -fsSL https://asxbiotech.com.au/api/v1/companies/rac.json | jq '.records["cash-runway"]'

Use the manifest’s companies map for exact URLs. Each company file groups records by dataset name.
Each dataset file has a records array with one row per ticker, including missing or ineligible observations.
Join on ticker within a snapshot. The research file also lists sector reports in studies .

### Check the evidence

asOf dates the export. Check each observation’s reporting period before comparing companies.
Empty lists and nulls indicate gaps in coverage. They do not establish that an event never occurred.
Keep original currencies and distinguish announced financing from cash received. Never infer trial success from a milestone.

For a reproducible comparison, save the manifest and check each file’s SHA-256 against files .
If it differs, refresh the manifest and files together. Cite the canonical page, original sources and observation date.
Third-party data and filings remain subject to their original terms.
