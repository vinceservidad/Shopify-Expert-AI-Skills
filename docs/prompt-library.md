# Shopify Expert AI Skills Prompt Library

Replace the bracketed fields and attach the evidence named in the request. Keep the work read-only unless you intentionally authorize a specific external change.

## Practical VA jobs

For each job, attach its owner guide and [workflow reference](va-workflows.md#choose-a-job), then provide the named client files in chat or project files. Both MCP profiles can list and prepare these ten jobs without reading a store. Workflows run only when you request them.

### Set up my client's work guide

```text
Use the shopify-va skill and client_setup workflow.
Set up my client's work guide from these approved sources.

Client/store: [name and exact store].
Brand voice and examples: [source and date].
Policies: [approved shipping, returns, support and other relevant policies].
Assigned tasks and exclusions: [scope].
Approvers and escalation roles: [owner, task and contact role].
Available connections and permissions: [read-only or supported separate tools].

Draft a brief with sources, policy dates, task boundaries, review steps and
unresolved questions. Keep missing policies unknown. Do not grant access,
change the store, or store this brief in the connector.
```

### Plan today's work

```text
Use the shopify-va skill and daily_work_plan workflow.
Plan today's work for [store] on [date and timezone].

Client brief: [approved source and date].
Task list, deadlines and previous blockers: [tasks].
Available working time: [hours or window].
Evidence available: [files, approved facts or current connected reads].

Return an ordered work list with each task's owner guide, required inputs,
expected result, review step and decisions needed from the owner.
Keep blocked tasks visible. Do not change the store or schedule future runs.
```

### Check this product listing

```text
Use the shopify-product-listing skill and product_listing_check workflow.
Check this product listing: [exact store and product ID/handle].

Current listing, media and search fields: [source and date].
Approved product facts: [source and version].
Brand/listing rules: [rules].
Scope: [fields and variants to check].

Compare the current content against the approved facts. Give me the checked
fields, unsupported claims, missing content, proposed corrections and review
checklist. Keep unknowns unknown and label partial reads. Draft only; do not save
or publish. Existing listing text alone does not substantiate a product claim.
```

### Review my product catalog

```text
Use the shopify-catalog-operations skill and catalog_review workflow.
Review my product catalog for [store and exact scope].

Product/variant records: [export and date or connected reads].
Approved identifiers and naming/SKU rules: [source].
Fields to check and exclusions: [scope].

Show the checked records and pages, duplicate SKU conflicts, missing or
inconsistent fields, proposed corrections and owner decisions. Continue
pagination when available or state incomplete coverage. Do not choose a
duplicate winner without approved evidence. Review only; do not import or edit.
```

### Review stock

```text
Use the shopify-catalog-operations skill and stock_review workflow.
Review stock for [store, items and locations].

Inventory evidence, tracking state and date: [source or connected reads].
Owner thresholds and which quantity to compare: [approved rules].
Exclusions and escalation roles: [rules].

Return exceptions by item and location, the threshold/source used, coverage
gaps and next checks. Keep unknown and untracked stock separate from zero.
Ask for missing thresholds; do not assume a universal low-stock level.
Do not change inventory, order stock or create background monitoring.
```

### Help me answer this customer

```text
Use the shopify-support skill and customer_reply workflow.
Help me answer this customer. Draft only; do not send.

Store and sanitized customer question: [question].
Approved policy and version: [source].
Verified order/product facts: [source, identifier and date, if relevant].
Brand voice and escalation role: [instructions].

Give me the reply draft, internal evidence note, missing facts and escalation.
If the order or policy is unavailable, provide a safe acknowledgment and the
next verification step. Do not claim a message was sent, a refund was issued
or a delivery date was verified without supporting evidence of that action/fact.
```

### Prepare my handover

```text
Use the shopify-va skill and end_of_day_handover workflow.
Prepare my end-of-day handover for [store, date and timezone].

Work log and draft links: [tasks and artifacts].
Approvals and verification evidence: [saved results or checked reads].
Failed actions and blockers: [what failed or remains unknown].
Next owners and deadlines: [roles and dates].

Return drafts ready, verified changes, failed/blocked tasks, owner decisions and
next actions. Keep attempted edits separate from verified changes. If a separate
editing tool failed, record the failure and recovery check; do not claim success.
Do not send the handover or make changes.
```

### Compare a competitor’s product page

```text
Use competitor_review and shopify-product-research.
Compare [dated rival excerpt and variant] with [our approved offer and source].
Use [screenshot and device, if available] for layout observations.
Without visuals, compare only the text. Flag mismatched terms and unknowns.
Draft one original angle, one test and a stop rule. Make no changes.
```

### Explain falling earnings

```text
Use profit_review and shopify-analytics. Check whether sales rose while
[earnings measure and included costs] fell across [two complete date ranges,
time zone, currency and channels]. Use [source for gross or net sales and
refund treatment] and [cost records for products, shipping, ads and fees].
Flag conflicting sources. Show each deduction once. Keep unknown costs
unknown and ask for the smallest missing record before ranking causes.
Withhold a profit verdict without complete expenses. Do not change budgets.
```

### Train a new VA

```text
Use the shopify-va-training skill and va_training workflow.
Train a new VA to do [one assigned task].

Approved SOP, policies and client brief: [sources and versions].
Sanitized normal and exception examples: [practice evidence].
Training environment and current access: [test or supervised setting].
Reviewer and acceptance criteria: [role and criteria].

Prepare step-by-step instructions, a normal sample task, exception cases,
expected evidence and a reviewer checklist. Identify gaps in the source SOP.
Keep practice separate from production work. Do not certify expertise or grant
permissions from an exercise or quiz; record observed work for owner review.
```

## Shopify Store Operating Lifecycle

Use this when the work spans several stages, skills, sessions, or handoffs.

```text
Use the shopify-va skill and its Shopify Store Operating Lifecycle:
CONTEXT → GOAL → DIAGNOSE → STRATEGY → PLAN → IMPLEMENT → VERIFY → MEASURE → OPTIMIZE.

This is a state model, not a checklist. Continue from the current verified state
and start at the earliest unresolved stage that can materially change the next decision.

Initiative: [work].
Role: [merchant, freelancer, agency, VA, developer, marketer, or operator].
Target store / market / environment: [scope].
Current lifecycle stage, if known: [stage].
Business objective or exact finished state: [goal].
Evidence / source of truth: [sources].
Authorization: [read-only, draft-only, save inactive, or exact approved action].
Acceptance / verification: [what must be true and how it will be checked].

Route each substantive decision to the specialist skill that owns it. Keep
strategy, planning, implementation, verification, measurement, and optimization
separate. Do not repeat completed stages without a decision-relevant reason.
Do not treat role, admin access, or lifecycle stage as permission for a live change.
```

## Shopify VA

```text
Use the shopify-va skill.

Turn this Shopify VA or mixed Shopify request into an authorized, verifiable task plan:
[paste the task list].

Target store: [store].
Business purpose: [purpose].
Current lifecycle stage, if known: [stage].
Sources: [documents, exports, pages, orders, or policies].
Available role and permissions: [permissions].
Authorization: [read-only, draft-only, save inactive, or exact approved action].
Acceptance criteria: [criteria].

Identify the earliest unresolved lifecycle stage, then route each substantive
decision to the correct specialist skill. Identify missing inputs, permission
gaps, risks, approvals, QA, rollback, verification, measurement requirements,
and the required terminal state. Do not expand access or report completion
without verification.
```

## Product research

```text
Use the shopify-product-research skill.

Research and validate this product opportunity: [concept].
Market and customer: [details].
Customer job or problem: [job].
Business model and channels: [details].
Required economics: [named profit definition and constraints].
Evidence: [store data, search, research, reviews, competitors, marketplaces,
supplier documents, quotes, costs, operations, returns, and claims].

Separate observed facts, estimates, patterns, inferences, assumptions, and
unknowns. Do not invent demand, sales, supplier reliability, certifications,
costs, margins, or customer language. Recommend reject, research further,
sample, demand test, pilot, or proceed, with risks, validation, authorization,
and stopping rules.
```

## Product listing

```text
Use the shopify-product-listing skill.

Create or update a listing for [product] in [target store].
Mode: [new product or update existing product ID/handle].
Approved source: [product sheet or system].
Fields: [content, media, category, attributes, product type, vendor, collections,
tags, metafields, variants, SKU, barcode, price, cost, tax, inventory, locations,
shipping, weight, purchase options, SEO, template, status, markets, and channels].
Authorization: [draft-only or exact approved save/publication].

Build a source-to-field map, flag missing or conflicting data, check duplicates,
and produce the listing and QA record. Never invent product or commercial facts.
Distinguish draft, saved, active, published, live, feed, and verified states.
```

## Catalog operations

```text
Use the shopify-catalog-operations skill.

Plan and quality-check this bulk catalog change: [change].
Target store: [store].
Current export: [file and date].
Source file: [file and owner].
Identifiers: [product ID, variant ID, SKU, barcode, handle, or approved key].
Fields and transformations: [details].
Scope and exclusions: [details].
Authorization: [read-only, dry run, pilot, or exact approved batch].

Profile the data, define update and null behavior, produce a dry-run and
exception report, isolate high-risk fields, create a pilot and batch plan,
and define backup, rollback, stopping rules, and post-change reconciliation.
Do not overwrite, publish, archive, delete, change handles, or alter inventory
without exact authorization.
```

## Merchandising

```text
Use the shopify-merchandising skill.

Build a merchandising plan for [surface, collection, campaign, or season].
Customer task and market: [details].
Business objective: [primary business outcome].
Evidence: [products, sales, demand, margin definition, inventory, returns,
seasonality, collections, navigation, search, theme, apps, and feeds].
Constraints: [inventory, fulfillment, price, brand, and dates].

Define product roles, collection membership or source, sort logic, filters,
product-card requirements, out-of-stock behavior, bundles, cross-sells,
upsells, fallbacks, commercial and inventory guardrails, measurement,
authorization, rollback, and live QA. Do not call products best sellers,
high margin, or trending without a defined source, scope, and period.
```

## Order operations

```text
Use the shopify-order-operations skill.

Review this order operation read-only before any action:
Order: [store and order identifier].
Customer request: [request].
Verified state: [payment, fulfillment, return, refund, items, inventory,
shipping, carrier, fraud or dispute, and third-party fulfillment].
Applicable policy: [policy and version].
Available permissions: [permissions].

Separate customer statements from verified facts. Explain the proposed action,
money, inventory, fulfillment, notification, and third-party effects. State the
exact permission and approval required. Do not edit, capture, fulfill, cancel,
refund, restock, delete, contact, or change personal data without explicit
authorization. Define post-action verification.
```

## VA training

```text
Use the shopify-va-training skill.

Build a competency-based training program for [Shopify VA role].
Assigned tasks: [tasks].
Excluded tasks: [tasks].
Store and app context: [details].
Policies and SOPs: [sources].
Initial permissions: [permissions].
Risks and quality requirements: [details].
Training environment: [test, sanitized, or supervised production].

Create the role charter, learning modules, SOPs, normal and exception
simulations, knowledge checks, performance rubric, QA, coaching, access
progression, competency record, and review schedule. Do not equate quiz
completion with production readiness or grant access without owner approval.
```

## Store audit

```text
Use the shopify-store-audit skill.

Audit [store URL or attached store evidence] for [market and customer].
Objective: [primary business outcome].
Scope: [pages, devices, markets, and customer state].
Period: [date range] versus [comparison range].
Evidence: [screenshots, Shopify analytics, GA4, research, policies, and exports].

Start read-only. Separate observed facts, calculations, inferences,
assumptions, and unknowns. Show strengths worth preserving, prioritized
issues, evidence, missing inputs, recommended next steps, guardrails,
authorization required, rollback, and verification.
```

For a growth audit across acquisition, conversion, order value, and retention:

```text
Use the shopify-store-audit skill in growth audit mode.

Store: [store URL]. Objective: [primary business outcome].
Revenue basis: [gross or net sales]. Profit level: [named level and costs].
Period: [date range] versus [comparison range].
Evidence: [Shopify orders, ad account exports, email platform, analytics, COGS].

Check measurement first. Diagnose the limiting constraint only where the
evidence supports it. Give a Now/Next/Later/Not now roadmap without lift
estimates, and an engagement scope outline derived from the roadmap.
```

## CRO

```text
Use the shopify-cro skill.

Diagnose [funnel stage or conversion problem].
Population: [market, device, traffic, products, and customer type].
Period: [date range] versus [comparison range].
Primary business outcome: [defined outcome].
Evidence: [funnel export, GA4, heatmaps, research, change history, and offer].

Do not assume the visible page caused the result. Check measurement, mix,
stock, price, offer, traffic, and operational alternatives. Build a
prioritized experiment brief with hypothesis, primary metric, commercial
guardrail, quality checks, decision rule, stopping rule, and approval needed.
```

## Product page

```text
Use the shopify-product-page skill.

Audit and draft improvements for [product page].
Primary reader: [customer].
Traffic context: [channel or intent].
Approved promise: [claim].
Evidence: [product data, specifications, proof, policies, reviews with source,
offer, price, availability, and current page].

Use one primary message and call to action. Never invent claims, ingredients,
results, reviews, scarcity, shipping, warranty, or availability. Return a
truth table, evidence gaps, proposed page order, copy draft, implementation
notes, and QA. Draft only. Do not publish.
```

## Creative strategy

```text
Use the shopify-creative-strategy skill.

Create a testable creative strategy for [product and objective].
Audience: [audience and awareness evidence].
Approved promise and proof: [details and source].
Offer: [current truthful offer].
Placements and formats: [platform requirements].
Evidence: [customer research, existing assets, performance, landing page,
brand voice, and restricted claims].

Create distinct concepts, hooks, production briefs, and a testing matrix.
Separate sourced customer language from paraphrase. Do not invent UGC,
testimonials, results, or urgency. Do not select winners from CTR alone.
```

## Meta Ads

```text
Use the shopify-meta-ads skill.

Run a read-only Meta Ads audit for [account and market].
Objective: [primary business outcome].
Period: [date range] versus [comparison range].
Evidence: [campaign, ad set, ad, creative, placement, audience, event,
attribution, Shopify order, economics, inventory, and change-history data].

Separate collection quality, attribution, and business performance. Diagnose
delivery, creative, traffic, landing page, offer, checkout, availability,
retention, and measurement. Do not change budgets or campaigns. Propose only
reversible tests with economics, capacity, guardrails, stopping rules, and
approval points.
```

## Google Ads

```text
Use the shopify-google-ads skill.

Audit [Google Ads and Merchant Center scope] read-only.
Objective: [primary business outcome].
Period: [date range] versus [comparison range].
Evidence: [conversion actions, settings, history, search terms, keywords,
campaigns, products, feed diagnostics, assets, landing pages, Shopify orders,
economics, inventory, and capacity].

Separate Brand Defense, non-brand Search, Shopping, Performance Max, products,
and queries where evidence allows. Use "Primary conversion action" only for
the Google Ads setting. Do not equate blended ROAS with acquisition profit.
Provide facts, calculations, unknowns, controlled recommendations, guardrails,
stopping rules, and approval required. Do not change the account.
```

## SEO

```text
Use the shopify-seo skill.

Audit and plan SEO for [store, market, and language].
Objective: [organic and business outcome].
Evidence: [Search Console, analytics, crawl, index coverage, rankings, pages,
products, collections, content inventory, backlinks, theme, and app behavior].

Map each meaningful intent to one primary page. Check technical SEO, page
targeting, content truth, structured data, internal links, and conversion path.
Do not invent volume, difficulty, rankings, traffic, or expected revenue.
Return a prioritized roadmap with implementation risk, rollback, and
post-release verification. Do not publish changes.
```

## Email marketing

```text
Use the shopify-email-marketing skill.

Audit and plan [email, SMS, flow, or campaign scope].
Lifecycle objective: [objective].
Primary business outcome: [defined outcome].
Evidence: [events, consent, suppression, segments, current flows, deliverability,
attribution settings, Shopify outcomes, product, offer, policy, brand, and economics].

Map entry, eligibility, branches, delays, messages, exits, suppression,
conflicts, and measurement. Do not add overlapping attributed revenue across
channels. Draft only. Do not enable a flow, change consent, or send messages.
```

## Shopify Flow

```text
Use the shopify-flow-automation skill.

Design [workflow objective] for [target store].
Current manual process: [process].
Evidence: [account-visible triggers, actions, fields, plan, installed apps,
sample records, expected volume, privacy rules, and failure owner].

Verify current task availability before relying on it. Produce a trigger,
condition, and action specification with field map, exclusions, idempotency,
duplicate handling, retries, failures, alerts, privacy, positive and negative
tests, rollback, monitoring, and approval required. Do not enable it.
```

## Customer support

```text
Use the shopify-support skill.

Draft a response for [customer issue].
Verified evidence: [order status, fulfillment, carrier, payment, product,
policy version, prior contacts, and allowed remedies].
Unknowns: [missing facts].
Brand voice: [voice].

Separate customer statements from verified facts. Do not invent order status,
refund eligibility, delivery dates, product outcomes, policy exceptions, or
completed actions. Provide the customer-facing draft, internal note,
verification needed, escalation path, and authorization state. Do not send.
```

## Theme development

```text
Use the shopify-theme-development skill.

Diagnose and implement [exact theme issue] in [theme, branch, and environment].
Expected behavior: [expected].
Actual behavior: [actual].
Reproduction: [steps, page, product state, market, browser, and device].
Evidence: [theme files, logs, screenshots, app dependencies, and recent changes].
Authorization: [read-only, draft code, or exact approved implementation].

Preserve unrelated work. Diagnose content, configuration, app, data, Liquid,
JSON, CSS, JavaScript, and browser causes. Validate syntax, representative
states, accessibility, responsiveness, performance, editor behavior, and
rollback. Do not publish without explicit approval. Verify the canonical live
store only after approved publication.
```

## Analytics

```text
Use the shopify-analytics skill.

Explain [performance question] for [scope].
Primary business outcome: [defined outcome].
Period: [date range] versus [comparison range].
Sources: [Shopify, GA4, Meta, Google Ads, email, costs, refunds, and other data].
Definitions: [orders, revenue, profit level, included costs, conversion events,
attribution, timezone, currency, and filters].

Validate data quality, reconcile sources, and separate collection defects,
attribution differences, and real business changes. Do not sum overlapping
attributed revenue. Show formulas, decomposition, alternative explanations,
decision-changing unknowns, recommendation, guardrails, and authorization.
```
