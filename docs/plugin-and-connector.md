# Marketing Skills VA Toolkit: plugin and MCP connector

The public display name is **Marketing Skills VA Toolkit**. Existing plugin and server
identifiers remain **shopify-va-toolkit**. The existing
`vinceservidad/Shopify-Expert-AI-Skills` repository URL remains the source of truth
and preserves existing links. It is not a hosted connector URL. This independent
project is not affiliated with Shopify.

The plugin bundles the existing 19 skills. The MCP connector supplies read-only
store evidence; the skills guide task reasoning and QA. No refund, publish,
inventory-change, product-write or campaign tool is exposed.

**Using ShopifySkills for research?** Install the native skills-only plugin
using the [user setup guide](https://github.com/vinceservidad/Shopify-Expert-AI-Skills/blob/main/docs/ai-agent-setup.md#install-shopifyskills-once).
It contains all 19 workflows and has no Shopify sign-in or MCP requirement.
This page covers the separate optional connected runtime and hosting. Native
plugin registration in a host is required before it appears in that host's picker.

The repository's `.codex-plugin/plugin.json` and `.agents/plugins/marketplace.json`
provide the native Codex skills profile. The root `.claude-plugin/` provides
Claude marketplace metadata for the same canonical skills. Neither root profile
starts a server; `plugin/` retains the optional connected-package templates.

## Practical VA workflows in version 0.2.5

The source and rebuilt package are version 0.2.5. The connector exposes 20
read-only tools and eight practical workflows. [The workflow guide](va-workflows.md) covers client setup, daily work,
listing checks, catalog review, stock review, reply drafts, handovers and training.
`list_shopify_va_workflows` lists jobs and input names. `prepare_shopify_va_task`
returns the owner instructions, workflow guide, missing input names and review
steps. Input names report availability in the host chat/project, not verified
facts. This preparer makes no Shopify calls, saves no documents and authorizes no
external change. New product/order detail tools supply bounded read evidence.

The public-app Worker at `shopify-mcp.mktskills.com` runs the same 0.2.5 build
and reports it at `/health`. Its store sign-in is waiting for Shopify App Store
review, so it is not open to the public yet. The no-login skills endpoint is
live and needs no store. The original development-store Worker is still the
separately deployed 0.1.0 release with eight tools. There is no public
one-click plugin release or directory listing.

## Public app and domain candidate

The public candidate adds a free embedded Shopify app and a separate Worker for
unrelated merchants. It uses Shopify-managed installation, verified App Bridge
ID tokens, owner-reviewed connection request codes and signed compliance and
uninstall webhooks. App Home includes the eight guides, bounded store evidence
views, connection status and owner disconnect controls. Store writes, scheduled
runs, app charges and client-document storage are not added.

The proposed guide is `mktskills.com/shopify-va`; the proposed permanent MCP URL
is `https://shopify-mcp.mktskills.com/mcp`. Domain purchase/connection, the new
public app and Shopify approval, incoming support forwarding and native
ChatGPT/Claude tests remain public release gates. A candidate build must not
change the original development Worker or claim those addresses are live.

Use [Public release setup and verification](public-release.md) for the separate
`wrangler.public.jsonc` and `wrangler.guide.jsonc` configurations, public
authentication flow, deployment boundaries and current approval requirements.
The standalone setup below remains available for the dedicated Custom app and
local development. Asking for a manual shop domain in that private flow does
not make it compliant with public App Store installation requirements.

The public website uses an existing checked versioned GitHub release URL only
when `PLUGIN_DOWNLOAD_URL` is explicitly configured. Until then, it offers
source documents and labels the plugin release as unavailable. Never point a
download button at a guessed asset, the template folder or an unverified release.

## Build the plugin

### Download a published package

Download the native [v0.2.5 packages](https://github.com/vinceservidad/Shopify-Expert-AI-Skills/tree/main/releases/v0.2.5) directly from
the repository or from [GitHub releases](https://github.com/vinceservidad/Shopify-Expert-AI-Skills/releases).
Import the chosen package using the host's supported installation flow; update
or reimport an existing installation to receive revised skills. A release
publishes packages, not a hosted Shopify endpoint or an automatic update to
installed copies.

Packages under `releases/` are built locally with `python scripts/package_plugin.py`
(both targets) and `python scripts/package_skill.py --all` after `bash scripts/ci.sh`
passes, and verified against `SHA256SUMS`; no GitHub Actions workflow publishes
releases (see [Cloudflare CI](https://github.com/vinceservidad/Shopify-Expert-AI-Skills/blob/main/docs/cloudflare-ci.md)).

### Build locally

Requirements: Node.js 24+, Python 3.11+ and the repository's Python dependencies.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
cd connector
npm ci
npm run typecheck
npm test
npm run build
cd ..
python scripts/package_plugin.py
```

`dist/shopify-va-toolkit.plugin` is a ZIP-format plugin with manifests, all 19
canonical skill folders, their references/assets, a bundled stdio server and
licenses. The installed server needs Node 24+, but not npm dependencies.
The `plugin/` source folder contains packaging templates; install the complete
generated package, not that template folder.

For Cowork, use the custom plugin import surface available in your account.
For Claude Code, extract the archive to a local directory and test it with:

```bash
claude plugin validate /path/to/extracted/shopify-va-toolkit
claude --plugin-dir /path/to/extracted/shopify-va-toolkit
```

For Codex or another local host that explicitly supports this plugin format,
register the extracted plugin through that host's documented installation flow.
Root `plugin.json` and `mcp.json` use
Agent Plugins 1.0.0; Claude-compatible manifests are included separately.
The package is not listed in either public directory. Hosted ChatGPT/Claude
connections use a deployed HTTPS MCP URL, not the local stdio configuration.

### Build a portable skills-only plugin

For a host that supports this plugin format but cannot run a bundled local
process, build a skills-only archive instead:

```bash
python scripts/package_plugin.py --target skills-only
```

`dist/shopify-va-toolkit-skills-only.plugin` contains the same 19 skills, a native
Codex manifest, and Claude-compatible/portable manifests, but no
`mcp.json`, `.mcp.json`, server bundle, or connector documentation. It is safe to
upload as a skills-only package and makes no connected-store claim. Adding live
Shopify tools requires a separately deployed HTTPS MCP endpoint; do not replace
the omitted configuration with a repository URL or an undeployed hostname.

## Local stdio connection

Without Shopify credentials, the local server supports skill discovery, reading
references, resources and the task prompt. Store-data tools return a structured
`NOT_CONNECTED` result.

To enable store reads, supply `SHOPIFY_SHOP`, `SHOPIFY_ADMIN_ACCESS_TOKEN` and
the actual `SHOPIFY_SCOPES` through a private runtime environment. Shopify
enforces actual app access even if the configured scope list is incorrect.
Do not put credentials in prompts, URLs, source control or plugin files.

For an app and store in the same Shopify organization, you can instead supply
`SHOPIFY_SHOP`, `SHOPIFY_CLIENT_ID` and `SHOPIFY_CLIENT_SECRET`. Install and approve
the app on that store first. The local runtime uses Shopify's client-credentials
grant, caches its short-lived token, and renews it before expiry. This grant is
not the authentication path for unrelated merchants. The scopes come from the
actual Shopify token response rather than a guessed configuration.

Review Shopify's actual consent screen. The three requested read scopes can be
presented alongside customer device/activity and store-owner contact categories.
The connector's fixed queries omit geolocation, IP, browser/OS, and owner contact
fields; omitted query fields do not reduce the app's granted authorization.

Example MCP configuration, after building the source:

```json
{
  "mcpServers": {
    "shopify-va-toolkit": {
      "command": "node",
      "args": ["/absolute/path/to/Shopify-Expert-AI-Skills/connector/build/stdio.js"]
    }
  }
}
```

The process inherits its private environment. Desktop apps may not inherit
terminal variables; use the host's credential configuration or launch it from
the configured environment. Never paste credentials into the public example.

## Hosted OAuth connector

This section describes the existing standalone/Custom mode. It does not enable
unrelated merchant distribution. For the embedded public candidate, use the
[public release guide](public-release.md).

This portable Node server uses a single instance with persistent SQLite storage
behind HTTPS. It implements MCP discovery, public-client dynamic registration,
S256 PKCE, merchant consent, Shopify authorization-code exchange, separate MCP
tokens, refresh rotation and revocation. OAuth records are encrypted with
AES-256-GCM at rest; the database is not a deployment artifact.

1. Create a standalone/API-only app in Shopify's Dev Dashboard.
2. Approve the required read scopes on a designated development store.
3. Set the app URL to the connector origin and allow the exact redirect
   `<origin>/oauth/shopify/callback`.
4. Copy `connector/.env.example` to a private `.env`, configuring app client
   ID/secret, `PUBLIC_URL`, a random 32-byte storage key and database location.
5. From `connector/`, run `node --env-file=.env build/http.js`.

Use `http://localhost:8788` only for development. Hosted `PUBLIC_URL` must be an
HTTPS origin. Set `HOST=0.0.0.0` when a container/proxy requires it; requests
still need the configured public Host and Origin. The proxy must preserve Host.
Keep `data/connector.sqlite` on a private persistent volume and the encryption
key in a secret manager. Do not use ephemeral filesystem hosting or independent
replicas with this SQLite design. Apply platform/proxy rate limits too.

Connect the AI client to `<PUBLIC_URL>/mcp`. Its sign-in shows the client identity
and return destination, requests the shop domain, then redirects to Shopify for
approval. The Shopify token stays on the connector; the client receives a
separate resource-bound MCP token. Each request resolves its own store grant;
the shop cannot be overridden through tool arguments.

MCP access tokens last one hour. Refresh tokens rotate and expire after seven
days; stored store grants also expire after seven days, requiring reconnection.
Revocation removes the grant and invalidates its outstanding MCP tokens.
If Shopify provides an expiring token and refresh token, the connector refreshes
that upstream credential as needed. Losing the database/key requires
reconnection; do not log credentials to troubleshoot it.

Building this source does not publish a hostname, register a public directory
entry, create billing, or roll out a production service. Verify the actual HTTPS
endpoint and client sign-in separately on every host you claim to support.

## Cloudflare Workers deployment

The current development-store connector is hosted at
`https://shopify-va-toolkit.vinceluxxe.workers.dev/mcp`.
Paste that URL into an MCP client's connector setup. Opening `/mcp` directly
without an access token returns HTTP 401; the public homepage and `/health`
are available without sign-in. This deployment verifies the designated test
store. Access for unrelated merchants still requires Shopify app distribution
and the merchant's installation approval.

The Workers entrypoint is `connector/worker/index.ts`. The Worker handles MCP
requests using the shared read-only tool definitions and a build-time snapshot
of the canonical skills. One Durable Object per configured authorization issuer
coordinates OAuth records with SQLite-backed storage; Shopify queries run
outside that object. Encrypted grants survive Worker restarts. The local stdio
and standalone Node server remain available.

From `connector/`, run:

```bash
npm ci
npm run worker:typecheck
npm run worker:test
```

For your own deployment, set the Cloudflare `account_id`, `PUBLIC_URL`, Worker name and rate-limit namespace
IDs in `wrangler.jsonc`. Authenticate Wrangler to the intended Cloudflare account.
Set `SHOPIFY_CLIENT_ID`, `SHOPIFY_CLIENT_SECRET` and a new base64-encoded 32-byte
`CONNECTOR_STORAGE_KEY` with `wrangler secret put`. Then run
`npm run worker:deploy`. Never upload the local `.env` or database. Register the
exact HTTPS `/oauth/shopify/callback` URL in the Shopify app and release that
configuration before testing browser sign-in.

The binding types are generated from `wrangler.jsonc` plus placeholder secret
names in `worker/.env.example`. The deployment uses platform rate limits (30
auth calls per minute per IP; merchant checks and owner approvals count as 2
because each makes two Shopify calls), hourly
expired-record cleanup, strict public Host/Origin checks, bounded request bodies,
and query-string redaction with invocation logs disabled. Cloudflare's fetch
runtime lacks `redirect: error`; the adapter uses `manual` and explicitly rejects
redirect responses before credentials could be forwarded. The integration test
runs the deployed bundle in Miniflare with synthetic upstream responses and
checks browser OAuth, two-store isolation, restart persistence, encrypted storage,
code replay rejection, refresh rotation, revocation and redirect rejection.

## Order-object access approval

`read_orders` alone may not enable populated order reads. Shopify treats the
Order object as protected customer data even when the query omits names,
addresses, email, phone and payment details. In the live development-store test,
the app's three read scopes were present, but Shopify returned `ACCESS_DENIED`
for the Order object after an unpaid two-item test order was created. The owner
then explicitly approved Custom distribution for the dedicated test app. After
that setting was saved, the same order query succeeded with the unchanged three
read scopes. Local bundled stdio verified `PENDING`, `UNFULFILLED`, and both
line-item pages. No payment was collected and no customer was assigned.

The earlier local verification of source 0.2.0 confirmed all eight workflow
preparations, nineteen skills, the twelve tools of that version and product
description/SEO/media reads. The store
had one media record for the checked product, so multi-page media behavior is
covered by synthetic tests rather than claimed as a live observation. These
checks do not grade model behavior or update the hosted Worker.

Select app distribution only with the owner's approval: Shopify makes that
choice permanent. Custom apps have protected-data access automatically; public
apps need their data use configured and any required approval. Do not request
identity fields or new write scopes merely to resolve an Order-object denial.
See [Shopify's protected-data rules](https://shopify.dev/docs/apps/launch/protected-customer-data)
and [distribution rules](https://shopify.dev/docs/apps/launch/distribution).

## Tool surface

| Tool | Evidence supplied |
| --- | --- |
| `list_shopify_skills` | Workflow names and purposes |
| `read_shopify_skill` | One skill or its named Markdown reference |
| `list_shopify_va_workflows` | Eight jobs, owners, required and optional input names |
| `prepare_shopify_va_task` | Instructions, missing-input checks and QA; no store calls or context storage |
| `shopify_connection_status` | Configured store/scopes; not a reachability test |
| `shopify_get_shop` | Store identity, currency, timezone and primary domain |
| `shopify_search_products` | One product page with identity, status and total stock |
| `shopify_get_product_details` | Description, SEO and one media-metadata page |
| `shopify_get_product_variants` | One variant page with SKU, price and inventory-item IDs |
| `shopify_get_inventory_levels` | Location quantities for an inventory-item ID |
| `shopify_list_order_summaries` | One page of totals/status without customer details |
| `shopify_get_order_details` | Financial/fulfillment/cancellation state and one line-item page; no customer or carrier data |
| `shopify_daily_store_check` | Morning check in one read: aging unfulfilled orders, payment follow-ups, stock, products without media and drafts, with a ranked to-do list |
| `shopify_list_collections` | One collection page with title, handle, sort order, template, SEO and product count |
| `shopify_get_product_metafields` | One metafield page for a product; values are untrusted store content |
| `shopify_run_report` | One fixed analytics report from a named list |
| `shopify_list_discounts` | One discount page with type, status, dates and summary; optional `read_discounts` |
| `shopify_list_themes` | Store themes with role and last update; optional `read_themes` |
| `shopify_read_theme_files` | Up to 10 named theme files; optional `read_themes` |
| `shopify_customer_summary` | Customer totals and segment count only, never customer records; optional `read_customers` |

Version 0.2.5 uses 15 fixed reads. Store reads use fixed GraphQL operations on API version `2026-07`; user search
text is passed as variables. No arbitrary GraphQL tool is exposed. Each list page is
capped at 50; continue with `endCursor` when `pageInfo.hasNextPage` is true.
Themes return the first 20, and the daily check returns counts with examples
instead of pages.
A page is not a complete catalog or reconciled report. Orders follow Shopify's
permissions/window; the app does not request `read_all_orders` or customer
fields. Analytics, ads, support policies and theme files require separate inputs.

Inventory responses identify locations by ID. The live development-store check
found that `Location.name` requires an additional scope; the connector omits that
field so it does not expand the approved access just to label locations.

## Verification boundaries

Automated checks cover the real MCP protocol, OAuth with a mocked Shopify
exchange, store isolation, state/HMAC/PKCE/resource validation, refresh/revocation,
input validation, errors and package contents. These engineering tests do not
grade model behavior or prove merchant outcomes. Record live development-store
and host installation checks separately with actual scope/date/limitations.

### Live development-store evidence, September 30, 2026

The bundled stdio runtime was connected to an installed app in the same Shopify
organization. It successfully listed 19 skills and eight tools, read store
identity, fetched two products and two variants, read one inventory location,
and continued product pagination with a different next-page product. The order
query succeeded with zero records. This verifies an empty order response, not
populated order summaries. The store uses synthetic development data; no
production writes, model task grades, or time-saving measurements are claimed.

The browser OAuth flow was also completed in Chrome, followed by actual
Streamable HTTP MCP reads of the same store identity, product/variant pages,
inventory location, empty order response, and product pagination. An initial
`Origin: null` failure was traced to `Referrer-Policy: no-referrer` on the consent
page. That page now uses `same-origin`; the origin guard still rejects null and
foreign origins, and cross-origin referrers remain omitted.

Cloudflare deployment was verified at 100% traffic on September 30, 2026.
Chrome completed HTTPS OAuth and the hosted MCP passed all five fixed Shopify
reads: identity, products, variants, location inventory and an empty order
response, plus product pagination. The observed counts were 19 skills, eight
tools, two product/variant records and one inventory location. The deployed
version was `188b1418-cb0c-42ef-aa7c-3b9e2dfbd96e`. Orders with populated records
and native ChatGPT/Claude hosted-client sign-in remain unverified. The mock protocol tests and these local live-store checks do not
establish full workflow coverage, populated order handling, or model expertise.

## Sources

Reviewed September 30, 2026:

- [OpenAI plugin packaging](https://developers.openai.com/plugins/build/plugins)
- [Claude plugin structure](https://code.claude.com/docs/en/plugins-reference)
- [Claude connector authentication](https://claude.com/docs/connectors/building/authentication)
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)
- [Shopify standalone app authentication](https://shopify.dev/docs/apps/build/authentication-authorization/authenticate-standalone-apps)
- [Shopify same-organization authentication](https://shopify.dev/docs/apps/build/authentication-authorization/client-credentials-grant)
