# Daily Store Check

The morning check a VA runs before other work. It finds what is late, stuck or broken, ranks it, and turns it into the day's to-do list and the client update. It reads only. Every fix goes to its owner skill.

## Prerequisites

- Target store confirmed by name and domain.
- Use the client's thresholds. If none were supplied, label the following defaults as screening filters only. They do not establish a stock policy or justify reordering.
  - unfulfilled-order age: 48 hours
  - low-stock level: 5 units
- Read access: the connected toolkit, an admin export, or screenshots the client supplied.

## Ordered steps

1. **Read.** Verify the target using [connected-store work](connected-store-work.md). When available and in scope, use `shopify_daily_store_check` for a first pass. If that tool is unavailable or its filters do not fit the assignment, use authorized exports, screenshots or individual reads. Check these six items within the evidence available.
   - Orders filtered to open + unfulfilled + older than the age threshold.
   - Orders filtered to open + payment pending, partially paid or authorized.
   - Active products with product totals of zero or less. Check tracking and investigate negatives before calling items unavailable.
   - Active products with positive totals up to and including the screening threshold.
   - Recently updated active products with no media.
   - Draft products.
2. **Check coverage.** Use plain language for limits in the handoff.
   - For `AT_LEAST`, write “at least” before the number. If the low-stock check returns its limit of 20, report “at least 20 matches to the screening filter.” The check has no next page. Product totals cannot establish tracking or per-location exceptions.
   - The media check samples up to 50 recent active products. The order checks give up to 10 examples each. Keep these separate from totals.
   - Check that the underlying lists were present before reporting zero. A missing list means unavailable, even if the summary shows zero.
3. **Rank.**
   - Priority 1 (customer money or promises): aging unfulfilled orders, payment follow-ups.
   - Priority 2 (lost sales): out of stock, low stock.
   - Priority 3 (listing quality): missing media, old drafts.
4. **Route each item to its owner.** Don't fix anything inside this check.
   - Orders and payments → `shopify-order-operations`.
   - Stock → `shopify-catalog-operations` for tracked quantities by variant and location. Confirm the owner’s rule before classifying exceptions or considering reorders.
   - Media and drafts → `shopify-product-listing`.
5. **Confirm before acting.** Open each priority 1 item in Shopify admin before telling the client or customer anything.
6. **Write the update.** Use the plain-text client update format in [operating-checklists.md](operating-checklists.md). Give exact counts only where verified. Preserve lower bounds, sample sizes, unavailable counts and the distinction between order examples and totals.

## Stop gates

- Stop if the store name or domain doesn't match the assignment.
- If a count is unavailable, stop only the dependent conclusion. Mark the count unavailable, name the missing check and continue independent work.
- An order with a payment problem goes to the owner before any customer message.

## QA

- Every number in the update matches the read, with its coverage note.
- No customer names, emails or addresses appear in the update.
- Each to-do item names its owner skill and the next action.

## Handoff

```text
Daily store check, [store], [date and time, timezone]
Read with: [connected toolkit | export | screenshots]
Priority 1: [count] unfulfilled after [N] hours ([order numbers]); [count] payment follow-ups
Priority 2: [count or lower bound] products at zero or below, [count or lower bound] with 1 to [N] units ([owner rule or screening default])
Priority 3: [count] of [sample size] recent products without media; [count] drafts
Not checked: [anything unavailable]
Next: [owner, action, by when]
```
