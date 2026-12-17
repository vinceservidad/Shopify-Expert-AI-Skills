# Support Response Guidelines

## Evidence record

```yaml
customer_statement:
verified_order_facts:
carrier_or_fulfillment_facts:
applicable_policy_and_version:
previous_actions:
unknowns:
authorized_remedies:
escalation_owner:
```

Customer statements are important evidence of the customer's experience. On their own, they do not establish the system or policy state.

Preserve status meaning when using plain language. `PENDING` is payment pending; it does not verify processor activity or payment received. A failed action does not verify the current record stayed unchanged.

## Response structure

1. Acknowledge the specific issue without admitting an unverified cause.
2. State only the facts that are useful and safe to share.
3. Explain an action already verified as complete, or a proposed next action that needs approval. Promise a future action only when the approved process and responsible role support that commitment.
4. Give a truthful timeframe only when supported by policy, carrier, operations, or an authorized owner.
5. Ask for the minimum additional information needed.
6. Close with a clear next step.

Before presenting a customer-facing draft, check each sentence against its evidence and approved authority. Remove unsupported wording from the draft itself. An internal caveat does not repair it. A proposed check belongs in the internal note until the approved process supports a customer-facing commitment. Do not invent tracking notifications, status-view features, or a need for bank documents or checkout contact details.

## Safe language

Prefer:

```text
I can see that the parcel was last scanned on [verified date]. I am checking the
next available step under our delivery policy and will update you by [supported
timeframe].
```

Avoid:

```text
It will definitely arrive tomorrow and your refund has already been processed.
```

unless both claims are verified and authorized.

## Operational action record

```yaml
proposed_action:
policy_basis:
authority_required:
target_order_or_record:
customer_impact:
financial_impact:
rollback_or_correction:
verification:
```

## Escalation signals

Follow the merchant's approved route for threats to safety, legal demands, privacy or data requests, payment disputes, suspected fraud, regulated product concerns, discrimination or harassment, repeated failed remedies, media or public escalation, and exceptions beyond the agent's authority.

Do not use a generic escalation label when an immediate safety or legal process is required.

## Subscription support tickets (skip, swap, dunning, cancel)

- Verify the customer's active subscription status, next charge date, and already-billed orders inside the subscription app (Shopify Subscriptions, Recharge, Skio, Appstle) before replying.
- Handle cancellation requests promptly and without dark patterns. Offer an approved skip, delay, or flavor/product swap only once as a helpful option, never as an obstacle to canceling.
- If a renewal already billed before the customer canceled, state the verified charge timestamp and policy. Do not promise a refund or shipment intercept before checking fulfillment status and owner authority.
- For failed renewal payments (dunning), send the secure official customer-portal update link only. Never ask customers to reply with card details by email or chat.
