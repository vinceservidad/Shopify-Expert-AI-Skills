# Shopify Search and Discovery and Native Bundles Playbook

Last checked: 2026-12-10 against Shopify's official documentation (sources linked below).

Official starting points:

- <https://shopify.dev/docs/storefronts/themes/navigation-search/filtering/storefront-filtering> (Storefront filtering limits and architecture)
- <https://shopify.dev/docs/apps/build/product-merchandising/bundles> (Shopify Bundles architecture and rules)
- <https://help.shopify.com/en/manual/products/collections> (Shopify collections)

Use this playbook to configure native storefront filters, search boosts, or product recommendations in Shopify Search and Discovery. Also use it to merchandise fixed bundles and multipacks with the native Shopify Bundles app. Always confirm visible limits and theme support in the target store before promising behavior.

## 1. Shopify Search and Discovery limits and setup

Shopify Search and Discovery is Shopify's native app for storefront filtering, search tuning, and product recommendations. Plan merchandising architecture around its documented limits:

| Capability | Shopify limit (status) | Merchandising implication |
| --- | --- | --- |
| Total storefront filters | Up to 25 filters per store (standard plus custom). Not confirmed in the linked docs; check in the store's admin before use | Prioritize high-intent customer filters (availability, price, size, color) instead of creating narrow single-collection filters |
| Collection size for native filters | Collections with more than 5,000 products do not display native filters (confirmed in Shopify's storefront filtering docs) | Split oversized collections into tighter customer-task collections, or evaluate an externally indexed search app |
| Displayed values per filter | Up to 100 values per filter. Not confirmed in the linked docs; check in the store's admin before use | Standardize variant option values and Category Metafields so messy duplicates do not push real options past 100 |
| Search result filter calculation | Calculated from up to the first 1,000 search results. Not confirmed in the linked docs; check in the store's admin before use | Keep catalog titles and tags clean so relevant products rank inside the top 1,000 results |

Operational checklist for Search and Discovery:

1. When the theme supports Online Store 2.0 storefront filtering, back filters with Category Metafields or governed product/variant metafields instead of messy raw product tags.
2. Product boosts: apply search boosts selectively for high-margin hero products or seasonal campaigns on specific high-volume search queries. Set a review date so expired promotions do not stay boosted.
3. Product recommendations: configure Complementary products for true pairings like refills or accessories. Hand-picked items can blend with automatic suggestions. The 10 hand-picked item limit per product is not confirmed in the linked docs, so check it in the store's admin. Verify that Related products align with the shopper's budget and availability.
4. Keep an `Availability` (In stock) filter accessible on collections with frequent sellouts so shoppers can hide sold-out sizes quickly.

## 2. Native Shopify Bundles rules and guardrails

The native Shopify Bundles app creates fixed bundles and multipacks backed by real component products.

Operational limits and behaviors. Only the 30 component limit and the 3 option limit are confirmed in Shopify's bundle docs. Confirm the other figures in the store's admin or the linked doc before use:

- Component limits: up to 30 components in a fixed bundle (confirmed), and up to 2,000 units per component (not confirmed).
- Option and variant limits: up to 3 options per bundle (confirmed, combined options count as one) and 100 variants total per bundle (not confirmed).
- Real-time inventory sync: Shopify calculates bundle availability dynamically from the lowest available stock of its underlying component SKUs. This prevents overselling without manual bundle stock splits.
- Order and fulfillment behavior: when a shopper buys a bundle, the order breaks out individual component SKUs for picking and packing. Confirm the warehouse or 3PL handles expanded component lines cleanly before launch.
- Pricing does not auto-sync: changing a component product's price later does not automatically recalculate the bundle price. Maintain a bundle price audit whenever component prices change.
- Weight calculation: bundle shipping weight derives automatically from component weights rather than a manual override weight on the parent bundle.
- Storefront filter limit: bundled products do not appear under standard storefront option filters due to index naming constraints.
- Channel scope: verify active eligibility across Online Store, Shop, Shopify POS, and Google and YouTube (for fixed product bundles) before promising multi-channel availability.

## 3. Pre-launch QA checks

1. Storefront filters: test every active filter on desktop and mobile (`390px`) across representative collections. Check zero-result edge cases and verify that no collection silently exceeded 5,000 products.
2. Recommendations: inspect live product pages to confirm complementary and related cards do not show out-of-stock items or duplicate the main product.
3. Bundles: verify component SKU weights, bundle price versus sum of components, discount combination rules (so sitewide codes do not double-discount an already discounted bundle), and sellout behavior when one component drops to `0` inventory.
