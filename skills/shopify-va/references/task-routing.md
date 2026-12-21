# Shopify VA Task Routing

Use one owner for the final output. Add another skill only for a distinct specialty.

The shared operating lifecycle is:

`CONTEXT → GOAL → DIAGNOSE → STRATEGY → PLAN → IMPLEMENT → VERIFY → MEASURE → OPTIMIZE ↺`

Lifecycle stage and specialist owner are separate decisions. A request may be at `diagnose` and still belong to `shopify-theme-development`, or at `measure` and belong to `shopify-analytics`. Do not route every stage to `shopify-va`.

## Stage routing

| Lifecycle stage | Routing rule |
| --- | --- |
| `context` | `shopify-va` may normalize mixed-task context; a bounded specialist can collect its own required context directly |
| `goal` | Merchant/client/accountable owner sets material business outcomes; a specialist can preserve an already-bounded technical or operational objective |
| `diagnose` | Route to the skill that owns the problem domain: store audit, analytics, CRO, theme, catalog, orders, ads, SEO, email, Flow, or another specialist |
| `strategy` | Route to the specialist that owns the domain decision; merchant/client/accountable owner approves material commercial tradeoffs |
| `plan` | `shopify-va` may coordinate multi-skill routine plans; specialists retain their workstream decisions |
| `implement` | Owning specialist plus the actually available authorized tool/runtime; lifecycle state is not permission |
| `verify` | Owning specialist verifies authoritative saved/live state and representative conditions |
| `measure` | `shopify-analytics` owns reconciled cross-system/business performance; domain specialists may own bounded local measurement |
| `optimize` | Domain specialist owns the next change; merchant/client/accountable owner approves material business tradeoffs or scope expansion |

Start at the earliest unresolved stage that can materially change the requested decision. Do not force every task through all nine stages. For the exact dependency order across a full build or campaign launch, see [skill-sequence.md](skill-sequence.md).

## Specialist routing

| Request | Owner skill | Escalate when |
| --- | --- | --- |
| Mixed routine admin task list | `shopify-va` | Scope, access, priority, stage, or ownership is ambiguous |
| Morning store check or daily to-do list | `shopify-va` | Store identity is unconfirmed or a count is unavailable |
| Reverse engineer a rival storefront or offer | `shopify-product-research` | Missing source, unclear offer terms or unsupported proof. Pass approved copy to `shopify-product-page`. |
| Sales rose but earnings fell | `shopify-analytics` | Reconcile periods, refund basis and costs before proposing changes. |
| Product opportunity or supplier research | `shopify-product-research` | Legal, regulated, financial, or supplier-verification risk is material |
| Create or update one product | `shopify-product-listing` | Product truth, price, tax, claims, or publishing approval is missing |
| Translated listings, market prices, or market availability | `shopify-product-listing` | Translated copy is unapproved, or a restricted product appears in a market |
| Bulk products, taxonomy, tags, metafields, imports | `shopify-catalog-operations` | Overwrite, deletion, inventory, handle, or channel risk exists |
| Import file and diff instead of a live edit | `shopify-catalog-operations` | No written approval of the exact file, or the export is stale |
| Reorder quantities or a purchase order | `shopify-catalog-operations` | Lead time, cost, case pack, or budget is missing, or the order would be sent to a supplier |
| Collections, sorting, assortment, bundles, cross-sells | `shopify-merchandising` | Commercial strategy or theme implementation is required |
| Discount code or automatic discount setup | `shopify-merchandising` | Value, scope, eligibility, combinations, or dates lack written approval, or the promotion must be sent to customers |
| Order, fulfillment, return, refund, or cancellation | `shopify-order-operations` | Money, customer harm, fraud, payment, or policy exception is involved |
| Wholesale buyer, B2B price list, or payment terms | `shopify-order-operations` | Credit terms, tax exemption, or price changes lack owner approval |
| In-store POS returns, transfers, or end-of-day checks | `shopify-order-operations` | A cash or payment difference exists, or a refund exceeds staff permission |
| SOP, onboarding, quiz, or QA program | `shopify-va-training` | Policy owner or system access is unavailable |
| Whole-store diagnosis | `shopify-store-audit` | Technical, legal, or measurement work needs a specialist |
| Conversion or sales drop, cause unknown | `shopify-analytics`, then `shopify-cro` once metrics and tracking are validated | Definitions, data quality, or source reconciliation is unresolved |
| Funnel experiment | `shopify-cro` | Live test launch or tracking changes are requested |
| Product-page message or structure | `shopify-product-page` | Product truth or claims are unsupported |
| Ad concepts and briefs | `shopify-creative-strategy` | Publishing or campaign changes are requested |
| Meta Ads | `shopify-meta-ads` | Any live account change is requested without approval |
| Google Ads or Merchant Center | `shopify-google-ads` | Any live account or feed change is requested without approval |
| Organic search | `shopify-seo` | Publishing, redirects, canonicals, or theme edits are required |
| Email or SMS | `shopify-email-marketing` | Consent, suppression, sending, or offer changes are involved |
| Shopify Flow | `shopify-flow-automation` | Enabling, customer data, or external actions are involved |
| Customer message or FAQ | `shopify-support` | Sending, refunding, or policy exceptions are involved |
| Customer data access, correction, or deletion request | `shopify-support` | Identity is unverified, a legal deadline is close, or a lawyer or regulator is involved |
| Liquid or theme code | `shopify-theme-development` | Publishing or production risk is involved |
| Reporting and diagnosis | `shopify-analytics` | Definitions, data quality, or source reconciliation is unresolved |

## Role boundary

The lifecycle works for merchants, freelancers, agencies, VAs, developers, marketers, and store operators, but authority depends on the role:

- A **merchant/client/accountable owner** approves material business tradeoffs and live scope.
- A **freelancer/agency/specialist** may diagnose, plan, implement, and verify only inside the agreed engagement and permissions.
- A **Shopify VA** can execute a defined procedure and flag exceptions. Expert or owner judgment is still required for unsupported assumptions, commercial tradeoffs, policy exceptions, legal judgment, irreversible actions, or changes beyond the VA's approved role.
- A **developer** owns technical implementation only within the approved technical scope. Technical access does not imply commercial or publishing authority.

Do not disguise expert judgment as a routine checklist item, and do not promote a broad engagement into universal store permission.

## Permission check

Before an external action, confirm:

```yaml
role:
available_permissions:
required_permissions:
unnecessary_permissions:
target_store:
current_lifecycle_stage:
authorized_action:
approver:
acceptance_criteria:
rollback:
verification_source:
```

If a permission or approval is missing, stop at the draft or handoff state. Do not seek owner credentials as a workaround.
