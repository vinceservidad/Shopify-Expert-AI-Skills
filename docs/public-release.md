# Public release: Marketing Skills VA Toolkit

**Status: deployed candidate. Public availability is not confirmed.** The preview guide and public-mode Worker are live on their separate Cloudflare preview addresses. Shopify installation, owner approval and the public release gates below remain incomplete. This page does not certify that every AI response or VA task is correct.

The toolkit is free and open source. ChatGPT and Claude have their own account costs and feature eligibility. The release keeps all 19 skills, eight practical workflows, 20 read-only tools, three required read scopes and Shopify API version `2026-07`. Existing `shopify-va-toolkit` plugin/server identifiers and the repository URL stay the same.

## What is built and what is live?

| Part | Current boundary |
| --- | --- |
| Downloadable instruction guides | Available in the repository. A VA can draft from approved facts in ChatGPT or Claude without connecting a store. |
| Local 0.2.8 plugin/connector | 20 read-only tools and eight workflows. Earlier local development-store checks read products, inventory and an unpaid sample order with both item pages. |
| Original development-store Worker | Retired 2026-12-11. The 0.1.0 eight-tool Worker `shopify-va-toolkit` (last version `188b1418-cb0c-42ef-aa7c-3b9e2dfbd96e`, deployed `2026-09-30T05:41:56Z`) was deleted with its Durable Object data. Its `workers.dev` URL now returns 404. No route or custom domain pointed to it. |
| Public Shopify app | As last recorded on 2026-11-21 (not re-checked on 2026-12-10): separate app `429932052481` has Public distribution and active candidate configuration **`mkt-skills-va-toolkit-3`** (`1260777537537`, released `2026-11-21T16:08:21Z`) pointing to `https://shopify-mcp.mktskills.com/app` and `/webhooks/shopify`. It is not installed on the development stores, protected Order-data settings are not saved, and Shopify review is not approved. |
| Public-mode Worker (`mkt-skills-shopify-preview`) | Served only at `https://shopify-mcp.mktskills.com` (see below). Its `workers.dev` URL is disabled and returns Cloudflare error 1042. A live embedded store grant and store reads remain unverified. |
| Guide Worker (`mkt-skills-shopify-guide`) | Served only at `mktskills.com/shopify-va` (see below). Its `workers.dev` URL is disabled and returns 404. Desktop, 390-pixel mobile, keyboard access and overflow were checked on the earlier preview. |
| `mktskills.com/shopify-va` | Guide route on the purchased domain. Checked 2026-12-10: `mkt-skills-shopify-guide` version `390f9914` at 100% traffic, deployed `2026-12-10T14:16:53Z` by Workers Builds from `main` (commit `f7bbe4b`). Builds now watch `main` only. `/shopify-va`, `/shopify-va/setup` and `/shopify-va/privacy` return HTTP 200; the path-prefix route does not replace the Marketing Skills homepage. |
| `https://shopify-mcp.mktskills.com/mcp` | Permanent candidate endpoint (custom domain for `mkt-skills-shopify-preview`). Checked 2026-12-10: version `c39b6cdf` at 100% traffic, deployed `2026-12-10T14:17:17Z` by Workers Builds from `main` (commit `f7bbe4b`). `/health` returns 200 and reports `0.2.5` with 20 tools; OAuth metadata and `/app` return 200; anonymous `/mcp` returns 401. Shopify app version `mkt-skills-va-toolkit-3` was last recorded active with these URLs on 2026-11-21. Store installation and client authorization remain pending. |
| `support@mktskills.com` | Cloudflare Email Routing rule `514a72c4bf03416fbbd8a939b82477d2` (`enabled: true`, re-checked 2026-12-10) forwards `support@mktskills.com` to the owner's verified Gmail address. Live test-email receipt still needs verification before marking support delivery verified. No reply-time promise is made. |
| Public plugin download | GitHub Releases `v0.2.2` and `v0.2.4` are published from `main`. GitHub Release `v0.2.5` was published on 2026-12-10 (tag at `87f49d0`, the commit its files were built from) with the 21 files in `releases/v0.2.5/` and `SHA256SUMS`; it was the latest release until v0.2.6. GitHub Release `v0.2.6` was published on 2026-12-11 (target `4ad81b4`) with 22 assets. GitHub Release `v0.2.7` was published on 2026-12-11 (target `25e8f81`) with 22 assets. The v0.2.8 files and `SHA256SUMS` were built on 2026-12-11 in `releases/v0.2.8/` for GitHub Release `v0.2.8`. The separate public-app `v0.2.0` GitHub release draft (twelve tools at the time) remains a draft until PR #8's Shopify public release gates pass. |
| Native ChatGPT and Claude first task | Both produced a product-listing draft from the exact three beginner files. Review confirmed the supplied facts and missing information. This was file-based drafting without a Shopify connection. |
| Native hosted connection | ChatGPT reached the owner-code page. Claude reached custom-connector setup Step 2 and detected the correct sign-in option; Add was not clicked. Team-account setup, owner approval, final linking and hosted reads remain incomplete. |
| VA practice batch and retests | ChatGPT's focused S06/S07/S10 retest passed manual review. Claude's fresh final retest still contains unsupported payment-delay/follow-up wording and an overly conservative handover conclusion. See [the manual review](va-workflow-review.md). No all-case pass, benchmark grade or expertise claim is recorded. |

Use the exact current commit, deployment version and traffic result in the release evidence. Do not carry a passing result from an earlier Worker, hostname or app ID into the public candidate.

### Implementation evidence, September 30, 2026

The separate **MKT Skills VA Toolkit** app was created in organization `128968056`, app ID `429932052481`, and Public distribution was selected. Configuration version `public-candidate-webhooks-v1` (`1149628088321`) is active with embedded App Home, managed installation, the same three read scopes, API `2026-07`, and the four signed webhook topics. This is an app configuration release, not a Cloudflare deployment or Shopify App Store approval. The app has not yet been installed on the development store.

The source passes 151 repository tests, 46 connector test groups, both extracted plugin configurations, Worker typechecking, the existing Custom Worker integration and the new Public Worker integration. These runtime tests use synthetic upstream responses. Public and guide Workers also pass deployment dry runs. The installed local Codex plugin was updated to `0.2.0`. A fresh native Codex run discovered all twelve tools, listed nineteen skills and eight jobs, prepared every job without provided inputs, and read all eight workflow references. A broad tool search returned only ten entries; targeted searches verified the two remaining tools. The native run called no store-data tools and verified instruction preparation, not task completion.

After the final guide edits, the installed plugin was refreshed and a fresh native Codex check made three actual MCP calls: list the eight workflows, read `shopify-support/references/customer-reply.md`, and read `shopify-va/references/end-of-day-handover.md`. Both returned references exactly matched final source SHA-256 hashes and included the final rules. No Shopify data/status tool or external action was called. This verifies installed guide retrieval, not a passing behavioral response or a completed store task.

The candidate and guide were then deployed through the owner's already-authorized Cloudflare MCP connection to account `622e7a897cbb7babda383df6c1474e02`. Both intended versions were verified at 100% traffic. Extra Wrangler authorization was unnecessary; the machine's existing default CLI sign-in was preserved.

Real HTTP checks of the initial public candidate `44a8dd59-e8b0-47e8-ae12-ba3d8c2d7ffe` at `2026-09-30T11:52:48.715Z` verified dynamic client registration (201), the owner-code authorization page (200), a secure browser cookie, the registered callback origin in CSP, same-origin referrer handling and the waiting status. `Origin: null` was rejected with 403; an invalid webhook signature returned 401; a locally generated valid signed synthetic webhook returned 200. This is deployed HTTP behavior, not a real Shopify delivery or an installed-store test. The preview `/app`, health and OAuth metadata endpoints were reachable; a successful embedded Shopify session and public MCP grant were not established.

The live guide was inspected at desktop and 390-pixel mobile width, including keyboard access and overflow. Both native ChatGPT and Claude completed the beginner product draft with `SKILL.md`, `listing-fields.md` and `qa-checklist.md`; the reviewed drafts retained supplied facts and marked missing information. Actual replies to the ten-case synthetic VA packet and focused S06/S07/S10 retests were captured. ChatGPT's focused retest passed manual review. Claude's fresh retest of the final guides still suggests an unsupported payment-confirmation delay and future follow-up in customer-facing drafts. Its S07 table correctly recognizes O-2 as verified in the record, but the overall "completed none" conclusion is overly conservative for that verified title-update scope. Human review remains necessary. [The manual review](va-workflow-review.md) records the evidence and limitations.

The final guide edits tighten QA so unsupported customer-facing commitments must be removed from the reply itself; an internal caveat does not repair them. The handover guide preserves requested scope and record-level verification. Store permissions, fixed queries and tool scope are unchanged. The first reference update was deployed as `4a6deb6a-06f3-45ab-9c50-9f3a411d0322` at 100% at `2026-09-30T13:51Z`. The final-reference version `f04418a7-9910-438c-8cc5-0e6ce1705e25`, deployment `f209fd0c-3697-46ed-95df-b68a2bf6897d`, was created at `2026-09-30T14:15:27.561618Z` and verified as current at 100% traffic through Cloudflare's API. The guide and original Worker retained their recorded versions at 100%. Deployment/traffic evidence does not extend the initial HTTP or client tests to a live store grant.

Fresh HTTP checks of that final candidate at `2026-09-30T14:22:49.169Z` returned health 200 (`public`, `0.2.0`, twelve tools and nineteen skills), OAuth metadata 200 with the correct issuer, `/app` 200 containing App Bridge, and unauthenticated `/mcp` 401. The guide and original health also returned 200. These are current endpoint checks; the new public app remains uninstalled, and real Shopify delivery and a native hosted store grant remain unverified.

A fresh HTTPS check of the unchanged original Worker at `2026-09-30T11:21:18Z` refreshed its existing approved grant, read all five existing queries, returned a populated order summary and continued product pagination. It still exposed eight tools and nineteen skills. This verifies that existing service with sample development data; it does not verify the new public Worker or its new detail tools.

On October 1, 2026, the owner confirmed the domain purchase and authorized setup. The active Cloudflare zone, permanent guide and connector routing are configured; app-version URL release and support forwarding still require independent verification. ChatGPT's native custom-app discovery reached the hosted owner-code page. Claude's actual custom-connector discovery reached Step 2 with the correct sign-in option; Add was not clicked because Team-account setup and the store-owner grant are not complete. Neither observation establishes a finished hosted connection. The new app has not been installed, protected Order-data settings have not been saved, and live embedded grants, real Shopify webhook delivery and native hosted store reads remain unverified. PR #8 is unmerged; no public plugin release or public installation has been enabled. Keep the launch stage at `candidate`.

### Permanent-domain deployment evidence, November 21, 2026

After syncing `feat/cloudflare-hosted-mcp` with `main` (`872f950`), the branch passed 191 Python unit tests, 19-skill repository validation, evaluation evidence integrity checks, `claude plugin validate --strict .`, 51 connector/UI/CSP/workflow tests, Worker typechecking, both synthetic Worker runtime suites (`worker-runtime.mjs` and `public-worker-runtime.mjs`), and dry-run builds for both `worker:public:build` and `guide:build`.

Both permanent-domain Workers were redeployed to Cloudflare account `622e7a897cbb7babda383df6c1474e02` with `PUBLIC_LAUNCH_STAGE=candidate`:
- Guide Worker `mkt-skills-shopify-guide`: version `99d1611b-3ac1-40cb-924f-07bdccfbcc28`, deployment `6e824d25-8faf-4d5e-ae30-ceb41ed88591` at 100% traffic (`2026-11-21T13:34:58Z`). `https://mktskills.com/shopify-va`, `/shopify-va/help`, and `/shopify-va/privacy` returned HTTP 200.
- Public MCP Worker `mkt-skills-shopify-preview`: version `8c382457-65a0-4b88-ab38-967abf0f0990`, deployment `7a033168-cff0-4cfd-8209-3f7c7daa6149` at 100% traffic (`2026-11-21T15:41:21Z`), bundling 19 canonical skills and 76 Markdown documents. `https://shopify-mcp.mktskills.com/health` returned 200 (`public`, `0.2.0`, 12 tools, 19 skills), OAuth authorization-server metadata returned 200, `/app` returned 200 with `shopify-api-key` (`7e38c21aa48c6eaccafb98e4f90f2f43`), and anonymous `/mcp` returned 401.
- Cloudflare Email Routing rule `514a72c4bf03416fbbd8a939b82477d2` (`enabled: true`) was created on `mktskills.com` to forward `support@mktskills.com` to the owner's verified Gmail address. Live DNS verification on November 22, 2026, confirmed 3 Cloudflare MX records (`route1`/`route2`/`route3.mx.cloudflare.net`), DKIM (`cf2024-1._domainkey`), SPF, and DMARC (`p=none`); one live test email receipt still needs verification.
- Validated and released Shopify app configuration `connector/shopify.app.public.toml` via `shopify app config validate --config public --path connector` and `shopify app deploy --config public --allow-updates`, making **`mkt-skills-va-toolkit-3`** (`1260777537537`, `2026-11-21T16:08:21Z`) active on app `429932052481` with `https://shopify-mcp.mktskills.com/app` and `https://shopify-mcp.mktskills.com/webhooks/shopify`.
- Ran `shopify app security check --config public --path connector --no-input` (`shopify-app-security 4.9.3`, 38 files): initial run flagged 1 low finding (`MISSING_DEPENDENCY_SECURITY_AUTOMATION`); after adding `.github/dependabot.yml` on `main` and syncing PR #8 on November 22, 2026, deterministic findings dropped to **0** (0 high, 0 medium, 0 low; 9 framework-coverage gaps for `@shopify/shopify-app-react-router`, and 35 agent checks). A read-only source audit across `connector/src` and `connector/worker` verified raw-byte webhook HMAC verification, exact `frame-ancestors` CSP, Shopify ID token/shop binding, OAuth PKCE/CSRF protections, credential isolation, XSS/strict CSP safety, and fixed read-only GraphQL queries, noting 1 low defense-in-depth improvement in `PublicShopifyAuth.removeGrant` (`listByShop` ordering before `grant:` deletion). Automated scans do not establish Shopify App Store approval.
- Live permanent-domain verification on November 22, 2026, confirmed `https://mktskills.com/shopify-va`, `/shopify-va/help`, and `/shopify-va/privacy` return HTTP 200 with strict CSP and `X-Content-Type-Options: nosniff`, passing Playwright Chromium checks at `1440x900` (light and dark) and `390x844` (mobile) with zero console/page/CSP errors, zero horizontal overflow, and active hero canvas (`is-live`). On `https://shopify-mcp.mktskills.com`, `/health` (200), OAuth metadata (200), `/app` (200 with App Bridge, `shopify-api-key`, and `frame-ancestors https://admin.shopify.com`), anonymous `/mcp` (401), invalid-HMAC `POST /webhooks/shopify` (401), and `Origin: null` `POST /authorize` (403) all behaved as designed.

### Live guide and v0.2.2 setup update, November 22, 2026

Updated `connector/src/public-pages.ts`, `connector/src/public-ui/styles.ts`, `connector/tests/public-pages.test.ts`, `connector/wrangler.guide.jsonc`, and `connector/wrangler.public.jsonc` while keeping `PUBLIC_LAUNCH_STAGE=candidate` and `SHOPIFY_PUBLIC_APP_HANDLE=""`:
- Set `PLUGIN_DOWNLOAD_URL` on both `mkt-skills-shopify-guide` and `mkt-skills-shopify-preview` to the verified GitHub Release `v0.2.2` asset `https://github.com/vinceservidad/Shopify-Expert-AI-Skills/releases/download/v0.2.2/shopify-va-toolkit-skills-only.plugin`.
- Updated `/shopify-va` (`#install`) and `/shopify-va/help` (`#install-help`) with step-by-step setup instructions for Claude Code (`claude plugin install` and `/plugin install`), Claude web/desktop (`shopify-*.zip` Skills upload, accurately noting `MKT Skills — Shopify VA` in the Anthropic Plugin Directory is currently in review), ChatGPT (Projects and Custom GPTs from extracted `SKILL.md` without YAML frontmatter + `references/`), and Codex (`codex plugin marketplace add` / `codex plugin add` and `.plugin` / `.zip` downloads), replacing the outdated *"A public plugin download has not been released"* text while leaving the candidate hosted Shopify store connection boundary intact.
- Passed `tsc --noEmit`, 55/55 connector tests (`npm test`), `npm run build`, `npm run worker:typecheck`, `npm run worker:test`, `guide:build`, `worker:public:build`, and 191/191 Python repository tests (`.ci-venv/bin/python3 -m unittest discover -s tests -v`).
- Redeployed both permanent-domain Workers to Cloudflare account `622e7a897cbb7babda383df6c1474e02`:
  - `mkt-skills-shopify-guide`: Version ID `f9463007-b9d2-4ebb-a2ce-7a7c760eb955`.
  - `mkt-skills-shopify-preview`: Version ID `6eaf35b5-265f-4af8-a983-4092d3ee14a1`.
- Post-deploy live verification passed Playwright Chromium checks on `https://mktskills.com/shopify-va`, `/shopify-va/help`, and `/shopify-va/privacy` at `1440x900` (light + dark toggle) and `390x844` (0 console/page/request errors, 0 horizontal overflow, hero canvas `is-live`, 4 `.install-card` cards, visible `v0.2.2` `.plugin` download link), HTTP 200 across all 6 outbound `v0.2.2`/docs links, and `/health` (200), OAuth metadata (200), `/app` (200 with `shopify-api-key` `7e38c21aa48c6eaccafb98e4f90f2f43`), anonymous `/mcp` (401), `/shopify-va` (200), and `/help` (200) on `https://shopify-mcp.mktskills.com`.

Remaining open gates before removing `candidate` mode or merging PR #8: confirm one live test email arrives at Gmail via `support@mktskills.com`, save/obtain Protected Customer Data Level 1 approval for Orders, install on `va-toolkit-connector-test.myshopify.com` and `vincetest01.myshopify.com`, verify embedded App Home (including blocked third-party cookies), verify real signed webhook deliveries, finish native ChatGPT/Claude OAuth linking and store reads, capture screenshots/screencast, and obtain Shopify App Store approval.

## The public connection flow

1. The owner installs through the verified Shopify App Store listing. Shopify selects the store and manages installation. Before public approval, use only the exact official development-store install link for controlled tests.
2. The iframe App Home loads App Bridge and Polaris web components. Each backend request obtains a fresh Shopify ID token. Store identity comes from the verified token, not a typed store domain or an unsigned URL parameter.
3. ChatGPT, Claude or another MCP client starts a PKCE authorization request. The connection page shows a short-lived request code and the Shopify install/open destination.
4. The owner enters that code in App Home and reviews the verified store, requesting client, return origin and read permissions. Then the owner explicitly approves. Staff can inspect allowed store evidence but cannot approve or disconnect offline AI grants.
5. The original sign-in browser finishes the request using its own pending-browser binding. The connector then issues a separate one-use MCP code and resource-bound tokens. Shopify credentials never reach the client.
6. The owner can disconnect one AI grant inside the app. Signed uninstall or shop-redaction events invalidate all grants for that store. Reinstall requires fresh verified authentication and does not restore old approvals.

MCP access tokens last one hour; grants and rotating MCP refresh credentials last at most seven days. The connector keeps encrypted Shopify installation credentials for at most seven days from the latest owner pairing approval (or earlier upstream expiry). Routine token refresh does not extend retention. Client registrations last 28 days; request codes ten minutes; review and authorization codes two minutes. Hourly cleanup removes expired records. Lifecycle markers use hashed keys for 28 days and webhook receipts seven days, without store domains, identities or credentials.

The app provides the eight workflow guides and bounded product, variant, stock and order evidence views. It prepares instructions and supplies data. It does not run an AI task, edit the store, send a customer reply, issue a refund or create a schedule. Client briefs and documents stay in the client's chat or project files.

## Configure the separate candidate

Keep the existing development Worker, its credentials and its authorization records separate. Its dedicated test app selected **Custom distribution permanently**; do not try to convert it into the public app.

The candidate uses `connector/wrangler.public.jsonc` with a separate Worker and storage bindings. The permanent origin is `https://shopify-mcp.mktskills.com`. Preview issuer/storage grants are not transferred. Public configuration uses:

| Setting | Meaning |
| --- | --- |
| `SHOPIFY_AUTH_MODE=public` | Embedded public installation and pairing flow. The original Custom authorization-code mode remains separate. |
| `PUBLIC_URL` | Exact HTTPS connector origin. It defines OAuth issuer/resource URLs and must match the deployed host. |
| `SHOPIFY_CLIENT_ID`, `SHOPIFY_CLIENT_SECRET` | The new public app's credentials. Store secrets privately; never copy them into guides, screenshots or commits. |
| `CONNECTOR_STORAGE_KEY` | A separate random base64 32-byte encryption key stored as a Worker secret. |
| `SHOPIFY_PUBLIC_APP_HANDLE` | The verified App Store handle. An unset handle must not invent an installation URL. |
| `SHOPIFY_PUBLIC_INSTALL_URL` | Exact official Shopify development-install link while the app is a candidate. This is not a public listing or a replacement for review. |
| `PUBLIC_LAUNCH_STAGE=candidate` | Default. Public pages state that review and live checks remain pending. Set `public` only after the release gates pass. |
| `PLUGIN_DOWNLOAD_URL` | Optional actual `github.com/vinceservidad/Shopify-Expert-AI-Skills/releases/download/<tag>/<file>.plugin` asset. Leave unset until published and verified. |

Use Shopify-managed installation with `read_products`, `read_inventory`, `read_orders`, and `2026-07`. Register the application URL as the candidate's `/app`. Configure signed compliance topics `customers/data_request`, `customers/redact`, `shop/redact`, plus `app/uninstalled`, using the implemented webhook endpoint. Release the actual Shopify app configuration before browser testing.

The linked candidate configuration is `connector/shopify.app.public.toml`. Validate it with `shopify app config validate --config public --path connector`; deploy it from that directory with `shopify app deploy --config public --allow-updates`. This command publishes Shopify configuration, not the Worker. Review materials are in [the submission draft](shopify-review-submission.md).

The guide uses `connector/wrangler.guide.jsonc`, with a separate guide Worker. Its configuration includes `CONNECTOR_PUBLIC_URL`, `PUBLIC_SITE_URL`, launch stage, verified app handle and optional release asset URL. The preview serves the guide under `/shopify-va`. The permanent Cloudflare route is **only `mktskills.com/shopify-va*`**; keep the existing root site and unrelated routes.

From `connector/`, build the candidate artifacts without releasing them:

```bash
npm ci
npm run typecheck
npm test
npm run worker:public:build
npm run guide:build
```

Deployment commands are `npm run worker:public:deploy` and `npm run guide:deploy`. Run them only within an authorized release. A dry run does not create a live hostname, obtain Shopify approval or pass a native-client test.

For the permanent connector, set `PUBLIC_URL=https://shopify-mcp.mktskills.com` and disable `workers_dev`. Configure that exact custom domain after you verify ownership and the intended Cloudflare account. Changing the origin changes OAuth resources and authorization storage routing, so update app settings and reconnect clients. Do not forward authorization tokens to the old origin or silently reuse old grants.

## Checks required before calling it public

| Check | What must be recorded |
| --- | --- |
| Source compatibility | Existing checks, all 19 skill names, eight workflows and twelve tools; unchanged old contracts; three read scopes and seven fixed schema-validated queries. |
| Authorization | Valid/invalid Shopify ID tokens, strict issuer/destination/audience checks, owner approval, altered/expired/used codes, PKCE, resource binding, safe errors and no leaked credentials. |
| Store isolation | Two distinct test stores. Staff/owner roles, reads, pairing, disconnect, uninstall, delayed redaction and reinstall must not affect the other store. |
| Lifecycle | Signed webhooks, invalid-HMAC 401, repeated/delayed deliveries, token renewal, revoked grants and restart persistence. |
| Merchant UI | Inside Shopify, including blocked third-party cookies/incognito. Test keyboard access, mobile layout, loading, empty, expiry, permission errors and recovery. |
| Evidence views | Products, variants, stock tracking, each relevant page, product description/media/SEO, and a populated unpaid order with multiple item pages. No identity/payment fields. |
| AI hosts | Actual native ChatGPT and Claude install/connect/reconnect/read/disconnect paths using eligible accounts. Record any unavailable capability rather than claiming it passed. |
| Public infrastructure | Purchased domain, active DNS/TLS, exact canonical routes, intended Worker version at 100% traffic, guide route isolation and verified support forwarding. |
| Packaging | Actual released plugin contents and installation through supported host surfaces. No invented public-directory or one-click claim. |
| Shopify approvals | New app's Public distribution, reviewed listing, and protected customer data level 1 approval for Order reads. Custom test access is not public approval. |

Behavioral benchmark scenarios 58–66 remain `needs-review` and ungraded. The separate manual review adds observations of actual responses without changing those benchmark grades. Existing engineering tests, synthetic examples and small qualitative runs do not certify expertise, perfect accuracy, time savings or business results. A separate editing connector remains outside this toolkit's read-only release.

Keep the launch stage at `candidate` if any required public gate is outstanding. You can build and test a review candidate without presenting it as an approved, available public app.

## Source guidance

Reviewed September 30, 2026:

- [Public and Custom distribution](https://shopify.dev/docs/apps/launch/distribution)
- [Shopify App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements)
- [Shopify-managed installation](https://shopify.dev/docs/apps/build/authentication-authorization/app-installation)
- [Embedded authentication without a template](https://shopify.dev/docs/apps/build/authentication-authorization/implement-token-exchange?lang=node)
- [App Home iframe and extension choices](https://shopify.dev/docs/apps/build/app-home)
- [Polaris versioning](https://shopify.dev/docs/api/app-home/latest/web-components/versioning)
- [Protected customer data](https://shopify.dev/docs/apps/launch/protected-customer-data)
- [Mandatory compliance webhooks](https://shopify.dev/docs/apps/build/compliance/privacy-law-compliance)
- [Cloudflare custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
- [ChatGPT custom connections](https://help.openai.com/en/articles/11487775-connectors-in-chatgpt)
- [Claude custom connections](https://support.claude.com/en/articles/11175166-getting-started-with-custom-connectors-using-remote-mcp)
