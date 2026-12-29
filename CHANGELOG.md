# Changelog

All notable changes to this project are documented here.

## [Unreleased]

- Fixed reference links in the combined agent guide. Clarified which tools are available without sign-in, how to report partial morning checks and how to answer a single metric or ranking question. Updated prompts and review cases.

- Added release steps for the guide and connector: checks before a merge, owner approval, live checks and rollback.
- Added competitor and profit reviews to the read-only connector. All 19 guides now include a final writing review. The new tasks identify missing evidence without reading a store.
- Declared the Base64 dependency used by Liquid filters so rendering tests work with Ruby 3.4.

### Copy quality: readability and grammar pass (2026-12-17)

- Edited the prose in 107 Markdown files across all 19 skills, the docs and the root guides. The pass used Humanizer 5.0.0, the 26-rule copy quality check, Hemingway readability rules and a LanguageTool grammar check. No heading, code, link, number, platform term or decision rule changed. Dated records, quoted text and recorded results kept their wording.
- Very hard sentences went from 1,009 to 904, adverbs from 414 to 383 and passive sentences from 504 to 458. The count comes from a script that scores each sentence the way Hemingway does. Long sentences that state one legal, compliance or approval condition were left whole.
- Spelling now follows US English: "judgment", "behavior", "color", "license", "labeled", "canceled" and "Brand Defense". "Handoff" used as a verb is now "Hand off" in every skill.
- The guide changed 15 strings, including the FAQ, the setup steps and 5 meta descriptions. The ZIP upload step now names Customize → Skills first, so it no longer reads as if you unzip the file there. `skill-docs.ts` was regenerated from the edited skills.

### Guide: humanizer check of the new sample copy (2026-12-13)

- The two result lines under the Messy CSV sample each began with "2 rows.", which repeated the line above them. Both now name the rows directly.

### Guide: versioned asset URLs (2026-12-12)

- `public.css` and the guide scripts are cached for a day at fixed URLs. After the visual update deployed, browsers with the old stylesheet showed the new Copy prompt button as a large green button with an oversized black icon. Each asset link now carries a hash of the file's content (`?v=`), so a changed file gets a new URL.
- The copy icon carries its own size and stroke, so it stays small and outlined without CSS.

### Guide: visual update (2026-12-12)

- The Messy CSV sample shows the pasted export as a 4-row product table. The blank inventory cell and the missing SKU are labeled "Blank" and "Missing", and the result names the 2 pilot rows and the 2 blocked rows.
- Each skill row and category filter tab has a line icon for its category. The row "Copy prompt" button is a quieter secondary control, so "Read the skill" is the main action.
- The hero waves were at 0.22 opacity in a 52 px band at 1440x900. They are now at 0.55 in an 84 px band, and the dots stay inside it.
- The social share image is flat on the page background instead of a radial gradient. `scripts/render_og_image.mjs` rebuilds it. The PNG went from 264,781 to 79,930 bytes.

### Retire the original development-store Worker (2026-12-11)

- Deleted the `shopify-va-toolkit` Worker (0.1.0, eight tools, last deployed 2026-09-30) and its Durable Object data. It had no route or custom domain; its `workers.dev` URL now returns 404. The public connector at `shopify-mcp.mktskills.com` and the guide are unchanged.
- Removed the `worker:deploy` script so the old Worker cannot be recreated by accident. `wrangler.jsonc` stays for local `worker:dev`, `worker:build` and `worker:test`.
- `USAGE.md`, `plugin/README.md` and the docs no longer tell people to use the old hosted URL. Dated test records keep their original wording.

## [0.2.8] - 2026-12-11

### Plugin 0.2.8: Meta Ads attribution wording

- Bump the six plugin manifests and the connector to 0.2.8 so `claude plugin update`
  delivers the humanizer audit fix to `shopify-meta-ads` (0.1.7). The other 18 skills
  are unchanged, and their ZIPs are byte-identical to v0.2.7.
- Add `releases/v0.2.8` (both plugin targets, 19 skill ZIPs and `SHA256SUMS`) and point
  the README, setup guides and the guide's download links at it.

### Copy quality: humanizer audit (2026-12-11)

- Six parallel readers checked the 134 in-scope Markdown files for humanizer's structural patterns. They flagged 44 lines. 40 were kept: most are "X is not Y" instructions that correct a mistake a VA would actually make, or legal and safety notes.
- Fixed 4: a self-describing line in `docs/getting-started.md`, a self-describing line in `docs/product-brief.md`, present tense in the retired Artifacts mirror section of `docs/artifacts-deploy.md`, and the "a model, not a ledger" saying in `shopify-meta-ads/SKILL.md`, which now says plainly that attribution is a modeled estimate and does not record actual sales.

### Guide: unclosed code fence and getting-started steps (2026-12-11)

- The guide's Markdown renderer ended an unclosed code fence only at the end of the page, so everything after it rendered as code. It now ends the block at the first blank line. A new test fails on the old code and passes on the new.
- `docs/getting-started.md` lost its step 3 heading, so the steps went 1, 2, 4, 5. "3. State the authorization boundary" is back.

## [0.2.7] - 2026-12-11

### Plugin 0.2.7: 26-rule copy check

- Bump the six plugin manifests and the connector to 0.2.7 so `claude plugin update`
  delivers the 26-rule copy quality check and the quote cleanup.
- Bump the patch version of the 16 skills whose files changed since v0.2.6. Only
  `shopify-flow-automation`, `shopify-merchandising` and `shopify-theme-development` are unchanged.
- Add `releases/v0.2.7` (both plugin targets, 19 skill ZIPs and `SHA256SUMS`) and point
  the README, setup guides and the guide's download links at it.

### Copy quality: full humanizer coverage (2026-12-11)

- The shared `copy-quality-check.md` in 10 skills now has 26 rules. Rules 23 to 26 add the remaining humanizer patterns that matter for store copy: sales language, inflated significance, guesses written as facts, and copy that describes itself. A new example rewrites a "nestled" and "testament" product line into specs.
- Straightened 94 curly quotes across 24 docs and skill files, replaced the em dash in the chargeback summary template with a colon, and changed two "additionally" to "also".

### Guide: humanizer check of page copy (2026-12-11)

- Checked the guide's homepage, setup, privacy, skill page and App Home copy against the humanizer patterns. One clipped contrast ("instead of guessing") in a sample task result was rewritten. The rest already passed.

### Guide: plugin download link (2026-12-11)

- The guide's skills-only plugin button now downloads the v0.2.6 release asset instead of v0.2.4. Both `wrangler.guide.jsonc` and `wrangler.public.jsonc` set `PLUGIN_DOWNLOAD_URL`.

## [0.2.6] - 2026-12-11

### Plugin 0.2.6: humanized copy check

- Bump the six plugin manifests and the connector to 0.2.6 so `claude plugin update`
  delivers the humanizer pass and the 22-rule copy quality check.
- Bump the patch version of the 18 skills whose files changed since v0.2.5: 15 from the
  humanizer pass, plus `shopify-cro`, `shopify-flow-automation` and `shopify-va-training`,
  which changed earlier without a bump. Only `shopify-product-research` is unchanged.
- Add `releases/v0.2.6` (both plugin targets, 19 skill ZIPs and `SHA256SUMS`) and
  point the README and setup guides at it.
- The guide's download links pointed at the v0.2.4 release. They now point at v0.2.6.

### Copy quality: humanizer pass (2026-12-11)

- Ran the humanizer checks over the skills, docs and root guides. 18 files changed: prose em dashes, decorative bold, curly quotes, one strawman contrast, filler adverbs and two metaphors. Instructions, headings, code, links and numbers are unchanged, and a script check confirmed it.
- The shared `copy-quality-check.md` used by 10 skills now has 22 rules instead of 15. The 7 new rules cover chatbot leftovers, staged openers, deep-sounding sayings, answers to objections nobody raised, "serves as" in place of "is", stacked qualifiers and replies that rebuild context the reader already has. They adapt patterns from [humanizer](https://github.com/blader/humanizer) by Siqi Chen (MIT License).

### Docs: state machine map (2026-12-11)

- Added `docs/state-machines.md`: the 31 implicit state machines in the connector, Worker and scripts, the probe findings and the PR that fixed each one.

### Retire the Cloudflare CI Worker (2026-12-10)

- Deleted the `shopify-skills-ci` Worker, its build trigger and the `mkt-skills/shopify-expert-ai-skills` Cloudflare Artifacts repo that fed it.
- Removed `ci/`, `scripts/push-to-artifacts.sh` and `docs/cloudflare-ci.md`. `bash scripts/ci.sh` runs locally before a pull request. After a merge to `main`, Workers Builds reruns the connector typecheck and tests before it deploys.
- `AGENTS.md`, `CONTRIBUTING.md`, `docs/plugin-and-connector.md` and `docs/theme-verification.md` no longer point to the removed pipeline.

### Dependency security fixes (2026-12-10)

- Connector: `npm audit` went from 7 findings (1 critical, 1 high, 5 moderate) to 0. Upgraded `@modelcontextprotocol/client` 2.2.0 → 2.5.0, `@modelcontextprotocol/express` 2.0.1 → 2.0.2 and `@modelcontextprotocol/server` 2.4.0 → 2.5.0. The lockfile now resolves `cross-spawn` 7.1.2, `body-parser` 2.4.0, `qs` 6.17.2, `hono` 4.13.24 and `@hono/node-server` 2.1.11.
- `ci/`: `npm audit` went from 4 high findings to 0. Upgraded the `cf` CLI 1.0.0-rc.7 → 1.1.0 and `@cloudflare/vite-plugin` 2.0.0-rc.9 → 2.0.2, which `cf` 1.1.0 requires. `cf build` still succeeds. That Worker no longer has a build trigger.

### Connector: weighted auth limit and retry check (2026-12-10)

- Merchant checks (`/app/checks`) and owner approvals (`/app/pairing/approve`) now count as 2 against the 30-per-minute auth limit per IP, because each makes two Shopify calls. Other auth routes still count as 1. A new runtime test shows 15 heavy calls pass and the 16th gets HTTP 429.
- Checked Cloudflare's automatic Durable Object retries (2026-11-05): a retry runs only when the first call never ran, and no issuer method is marked `retryable()`. A single-use Shopify refresh token cannot be spent twice by a platform retry. A comment at the issuer call records this.
- Upgraded Wrangler 4.144.0 → 4.173.0, Miniflare 5.20260926.1-alpha → 5.20261208.0 and `@cloudflare/workers-types` 5.20260930.1 → 5.20261209.1, the first versions that support the `delta` option. Wrangler 4.150.0 and later upload source maps on deploy by default.

### Deploys from main (2026-12-10)

- Workers Builds for `mkt-skills-shopify-guide` and `mkt-skills-shopify-preview` now watch `main` instead of `feat/cloudflare-hosted-mcp`.
- The guide's "Open the full guide and template" links now point at `main`, so they keep working once the feature branch is deleted.
- `docs/va-workflows.md` no longer says the workflows wait on PR #8; its ZIP link now downloads `main`.
- `docs/artifacts-deploy.md` and `docs/public-release.md` record the `main` builds and the live versions.

### Connector: shared store token refresh (2026-12-10)

- Fix a race in the signed-in connector: a store read and an owner pairing
  approval could refresh the same single-use Shopify token at once. The losing
  refresh was treated as a revoked connection and deleted every connection for
  the store. Both now wait on one refresh per store.
- Release a pairing claim when an approval loses its store installation, so the
  owner can review the same code again instead of waiting 10 minutes.
- Apply the app abuse limit to merchant checks in the Shopify app, as it
  already applies to the other app routes.
- Keep the hourly expired-record cleanup running after a failed sweep. A
  failure is logged without record data and the next sweep is still scheduled.
- Report the real connector version (0.2.5) and tool count (20) from
  `/health` and from both MCP servers, from one shared value checked by tests.

### Evaluation runner: crash safety (2026-12-10)

- A crash while freezing an experiment no longer leaves a half-written folder
  that blocks a rerun. The folder appears complete or not at all.
- A response reservation now appears whole or not at all, so a crash cannot
  leave an empty or partial record.
- A crash after judge provenance is written but before `reviews.json` no longer
  blocks the run. Rerunning finishes `reviews.json` from the recorded
  provenance of the same blinded file, without calling a model.

### Release metadata and docs (2026-12-10)

- The repository validator now fails when the plugin manifests and
  `connector/package.json` disagree on the release version.
- Current-state docs now say 0.2.5 and 20 read-only tools, and name both
  hosted Workers: the original development-store Worker is still 0.1.0 with
  eight tools, and the public-app Worker runs 0.2.5 while its store sign-in
  waits for Shopify App Store review. Dated verification records are unchanged.

### Prompt audit fixes

- Fix stale facts and cross-file conflicts found by a prompt audit: the daily
  store check names the connector's real read tools, CI is described as
  `scripts/ci.sh` stages on Cloudflare, and scenario counts match the core scenarios file.
- Align approval and spend gates to the stricter rule across skills: catalog
  pilot, draft saving, support sending, flow enablement, and growth-audit scaling.
- Add dated first-party checks for Meta, Google, GA4, email, and Shopify facts,
  and write ScriptTag shutdown dates as past or current.
- Make eval author and reviewer labels match the saved run records, note that no
  Claude-family run exists, and source the 900-word cap.
- Correct the v0.2.5 release note and setup doc on hosted connector status.
- Set the connector package and server version to 0.2.5 to match the plugin.
- Route measurement repair from CRO to analytics, and add a routing row for conversion drops.
- Make the deliverable templates match the change-files reference and the client update format.
- Remove the signed-in store connector from the README quick start, and name the
  change-files reference without a cross-skill path.

### Shopify VA guide: design audit fixes (2026-12-06)

- Links in paragraphs, list items and definitions are underlined, not only green: next to body text the accent is under the 3:1 that color alone needs (WCAG 1.4.1). This covers body text on all 111 guide pages, the setup notes, the FAQ affiliate line and the footer credit. Navigation, crumbs, jump rows, link-row lists, row titles and the "Source on GitHub" line stay plain.
- One reading measure, `--measure: 52ch` (near 70 characters of IBM Plex Sans), replaces the 56ch, 60ch, 65ch and 40em caps and also caps the setup steps, the skill pages' link-row descriptions and the plain-text answers on the setup page. At 1440px the median line on the 107 pages with running text went from 76 to 92 characters to 63 to 74. Command rows, tables and code keep the full column.
- The tab role moved from each `<label>` (where ARIA does not allow it) to a `<span data-tab>` inside it. The radio-input fallback without JavaScript, the arrow, Home and End keys and the look are unchanged.
- The 01 to 07 stage links are named `Stage 01: ...`, and the bottleneck table's buttons `Copy prompt: ...`, so each name starts with its visible text (WCAG 2.5.3).
- Skill-file tables, which scroll sideways on a phone, are named regions that take keyboard focus (`role="region"`, `tabindex="0"`, named after their section heading, such as "Reconciliation table").
- axe-core finds 0 violations on all 111 guide pages at 1440px and 390px, from 809. The hero copy button stays the one filled button in view; the other copy buttons were already outlined or text buttons.

### Shopify VA guide: affiliate link (2026-12-04)

- The "Start a free Shopify trial" affiliate link now uses `https://shopify.pxf.io/vinceservidad` instead of `https://shopify.pxf.io/c/2227499/2974326/13624`. Both resolve to the same partner ID, and the README uses the new URL too.
- Two new placements on /shopify-va, each labeled "(affiliate link)": the setup intro ("When you're ready for a store, start a free Shopify trial") and a line under the FAQ ("If you don't have a Shopify store yet, start a free Shopify trial"). The FAQ line sits below the list, not inside an answer, so the FAQPage JSON-LD still matches the visible FAQ text exactly. No affiliate link goes into structured data, `llms.txt` or `llms-full.txt`.
- One helper, `affiliateLink()`, renders all 5 affiliate anchors (setup intro, setup line, under the FAQ, setup page contact, footer) with `target="_blank" rel="sponsored noopener noreferrer"`. The footer disclosure is unchanged. The product page test checks for 4 links, all with the new URL and sponsored rel, and that the JSON-LD has no affiliate link.

### Shopify VA guide: anti-AI copy check v2 (2026-11-27)

- Applies the owner's copy check v2 to /shopify-va, /shopify-va/setup, /shopify-va/privacy, the chrome and guide-written leads of every skill and reference page, the skills list, the meta, OG and JSON-LD text, `llms.txt` and the guide part of `llms-full.txt`. The skill library's own text, commands, exact names and the privacy page's legal wording are unchanged (the privacy page had nothing to fix). Facts, counts, layout, behavior, the CSP and the h1 are unchanged.
- Intro lines that restated the heading or the list below are cut: "Setup takes three steps", "Each install command is below", the setup page's "Other ways to connect and fixes for common problems come after it" (the jump links already list them), and the problem table's description of its own columns. The FAQ drops "You don't need to know the skill names", which restated the sentence before it.
- Unbacked reassurance is gone: "safe rows" is now "clean rows" and the Shopify Flow summary drops "safe" from its test step.
- Phrases the first pass expanded from a word are shortened again: "as questions for the store owner" is now "Asks the store owner for...", "facts the store owner still has to confirm" is "unconfirmed facts", and "decides which in-stock products to feature" is "picks in-stock products to feature".
- Glosses are gone: the BFCM starter prompt no longer spells out "Black Friday Cyber Monday (BFCM)", and `llms.txt` now says the no-sign-in MCP server is served "over Streamable HTTP" instead of "MCP server (Streamable HTTP)". The setup page keeps "custom connector (remote MCP server)", the field label in that setup step.
- Rewritten from scratch: the setup page's live store paragraph (it read like a spec sheet), and the skill and reference page leads ("Your AI app loads all of this text when it uses...", "Your AI app reads this file when the ... skill points to it").
- Tests: new `tests/public-copy-v2.test.ts` pins a list of reassurance, unbacked-promise, restating-intro and sign-off phrases, and fails on a parenthetical gloss after MCP, OAuth or PKCE outside the numbered setup steps. Both run on the three guide pages, every skill and reference page (without the rendered skill file), their title, meta, OG, aria-label and JSON-LD text, `llms.txt` and the guide part of `llms-full.txt`.

### Shopify VA guide: one page per skill and per reference file (2026-11-27)

- New pages at `/shopify-va/skills/<slug>` (19) and `/shopify-va/skills/<slug>/references/<file>` (98), served by the guide Worker through `publicContent`, with the trailing-slash variant accepted like the other pages. Unknown slugs and file names fall through to the existing 404. Each skill page has the setup page's breadcrumb (Marketing Skills / Shopify VA / Skills / name), the display name, summary and category from `skill-groups.ts`, the starter prompt with the existing Copy prompt button, the full SKILL.md rendered on the server without its own h1, its reference files, the other skills in the same category, and one "Source on GitHub" link at the bottom. Skill and reference pages leave the footer's GitHub and MIT License links out, so that link is the page's only GitHub link.
- `connector/src/public-ui/markdown.ts`: a small server-side Markdown renderer for the subset the skill files use (headings, paragraphs, nested bullet and ordered lists, fenced code, block quotes, rules, tables, inline code, bold, emphasis, links and autolinks). It escapes all source text and passes no raw HTML through. Link targets other than http(s), mailto, on-site paths and fragments render as text. No renderer was in the dependencies, so none was added. Links to `references/*.md` and sibling reference files go to their on-site pages, other repository files (the worked-example assets) open their GitHub source, and body heading levels shift under the page h1 without skipping a level.
- `worker/build-skill-docs.ts` now also writes every `references/*.md` file (about 384 KB) into the generated `skill-docs.ts` as `SKILL_REFERENCES`. The guide Worker bundle grows from 1.21 MB (546 KB gzip) to 1.58 MB (666 KB gzip).
- SEO: each page has its own title ("Name: Shopify skill for AI agents | Marketing Skills", shortened to "Name: Shopify skill | Marketing Skills" where that would reach 60 characters; reference pages use their heading), a meta description cut at a sentence boundary from the skill description or the reference file's first paragraph, a canonical URL, Open Graph and Twitter tags, and WebPage plus BreadcrumbList JSON-LD. `copy-quality-check.md` is the same file in ten skills, so the nine copies set their canonical to the `shopify-va` copy. Ten reference headings are 60 characters or longer and are the title on their own. New `/shopify-va/sitemap.xml` lists the three guide pages and every self-canonical skill and reference page (skill pages carry the skill files' date as `lastmod`). `llms.txt` links each skill and listed reference file to its page here and keeps its GitHub source on the same line, and lists the sitemap. `llms-full.txt` adds a `Page:` line per skill.
- /shopify-va: each row in "All 19 Shopify skills" and its stretched link now open the skill's page here, and the link reads "Read the skill". Copy prompt is unchanged and no row links to GitHub. Skill names in the common-problems table (fix first and check next, including the phone layout) and in "What comes first" link to their pages. The section intro now says each skill has "a page with its full instructions".
- Library text rendered on the new pages is unchanged: 9 em dashes in 6 reference files (none in any SKILL.md) and "transformation" in two SKILL.md files are reported, not rewritten. The CSP is unchanged and the pages add no inline script or style.
- Tests: new `tests/public-skill-pages.test.ts` (every page returns 200 through the guide Worker with and without a trailing slash, unknown names 404, the renderer escapes HTML and drops unsafe links, every on-site link on a generated page resolves, exactly one GitHub link per skill page, unique titles and descriptions, canonicals, Open Graph, BreadcrumbList JSON-LD matching the visible trail, heading order, the sitemap, `llms.txt` links, and the copy rules on the guide-written parts). `public-responsive.test.ts` checks every skill and reference page for sideways overflow and a 4-line h1 at 320px and 2560px, and a sample of the widest tables and code at six more sizes. The row, phone-table, search and `llms.txt` tests are updated for the on-site links.

### Shopify VA guide: anti-AI copy check (2026-11-27)

- Applies the owner's anti-AI copy check to the copy of /shopify-va, /shopify-va/setup, the meta and JSON-LD text, `llms.txt` and the guide part of `llms-full.txt`. On /shopify-va/privacy the check only allows fixes to banned patterns, and there were none, so the legal wording is unchanged. The skill library's own text is unchanged. Layout, behavior and the CSP are unchanged.
- One name per thing. "AI app" is the general name for ChatGPT, Claude and the coding agents ("Connect your AI" is now "Connect your AI app"). "Coding agents" means only Claude Code, Codex, Cursor and similar. The no-sign-in link is "the connector link". The signed-in server is "the live store connection" (the setup page keeps "remote MCP server URL", the field name people type it into). "Store owner" replaces "owner" and "client". The page title, the h1 and the first FAQ question keep "AI agents", because they are the page's name.
- Rewrites: the hero subhead now names where to connect, then who approves. The hero example is now headed "Sample tasks", with a plain lead sentence instead of a contrast. The section intros are no longer all written as instructions. The setup meta description lists 3 apps instead of 5 and is now one sentence. The fifth stage's gate ("so traffic stays") now names the next stage ("before you pay for traffic"). Unsupported claims are gone from two skill summaries (Shopify SEO's "where organic search gains come fastest" and Store Analytics' "faster weekly reporting"). The Merchandising summary drops "high-stock winners".
- Cut repeats: "No Shopify login is required" (already in the setup intro), the setup-page "Other ways to connect are below" and "You don't need an account..." (both now said once in the page intro), and the drawer's second pointer to the setup guide. Four "Run this..." openings in a row on the setup page are now varied.
- `llms.txt`: replaced the "Read-only by design:" colon reveal with plain sentences. Fixed the install note, which wrongly said the Cursor command was missing from the list. The command is listed, and it runs in Cursor chat rather than in a terminal. The guide-page summary now matches the page's real sections, and the old "where each step happens" is gone.
- Tests: `public-pages.test.ts` adds an anti-AI copy check. It fails on the full buzzword list, stock phrases and essay connectors, chatbot openers, "it's not X, it's Y", a colon in a heading, or a colon reveal ("Word word: clause") in the first paragraph under an h1 or h2. It runs on the three pages and on the guide part of the text routes. The setup-step name and the setup meta description pins are updated.

### Shopify VA guide: anti-slop rules v2 (2026-11-27)

- No looping animation. `connector/src/public-ui/hero-canvas.ts`: the hero waves play one slow settle of 3 seconds (the waves ease to a stop and the dots fade in to a fixed brightness), then the canvas rests on that still frame and schedules no more frames. The settle pauses offscreen or in a hidden tab, and reduced motion draws the final frame straight away. `connector/src/public-ui/sequence-canvas.ts`: the "What comes first" strip no longer cycles. It plays one pass (4.9 seconds) the first time it enters view and rests with all seven gates checked and the order at the last gate. Hovering or focusing a stage row or gate link replays the run up to that stage and rests there. Leaving redraws the full end frame without motion. The order's trail shows only while it moves, so a resting frame is not a frozen streak. The old exit, hold and fade-out phases are gone, so neither canvas has a fade. Reduced motion shows each end frame at once and calls no `requestAnimationFrame`. When nothing is animating, no frame loop runs. Both canvases get an `is-settled` class when they rest.
- No em dashes. The rendered pages, their meta, JSON-LD, `title` and `aria-label` attributes, `llms.txt` and `llms-full.txt` already had none, and the skill files have none, so nothing in the copy changed. The one em dash was in a source comment in `styles.ts`, and it is gone too.
- Banned words: "Leverage" (any form) and "game-changer" join the list. None appear in the guide's copy. Two skills (`shopify-catalog-operations`, `shopify-creative-strategy`) use "transformation" for data mapping in their own SKILL.md text, which `llms-full.txt` carries. That is skill-library content, so it was left unchanged.
- Clarifications checked: there are no gradients on any page (none in CSS, none in either canvas). Text contrast stays at 7:1. Every page h1 stays at 4 lines or fewer from 320px to 2560px (in fact 3 or fewer). The pages have no images or badges, so those radius roles have nothing to apply to.
- Tests: a new `public-motion.test.ts` pins the play-once timelines and the absence of gradients. Its rendered check (Chromium under the real CSP, at 1440x900 and 390x844) counts `requestAnimationFrame` calls and compares canvas pixels. It confirms that no frame loop runs and nothing changes after the hero settles, after the sequence pass, after a hover replay and after leaving, and that reduced motion never animates. `public-cards.test.ts` adds the v2 banned words and checks visible copy, meta, JSON-LD, `title`/`aria-label`/`alt`/`placeholder` attributes and the text routes (with the skill library's own text taken out). A new test checks the pages, their assets and the text routes for em dashes, and for en dashes or spaced hyphens standing in for them. `public-responsive.test.ts` adds a rendered headline line count. `public-sequence.test.ts` pins the new run condition.

### Shopify VA guide: anti-slop redesign (2026-11-27)

- Applies the owner's anti-slop rules to /shopify-va, /shopify-va/setup and /shopify-va/privacy. The /app light theme is unchanged.
- Palette (`connector/src/public-ui/styles.ts`): charcoal instead of near-black. Ground #15191a, surface #1d2223 (wells, inputs, code, the open drawer), line #343c3d, ink #eff2f0, muted #b2bbb6. There are two accents. Accent #62c597 marks links, the primary button and the selected state. Signal #eab04f is used only for the lit "What comes first" step, meaning its row number and its gate in the canvas. Ink and muted are at least 8.18:1 on both surfaces. Accent and signal are at least 7.62:1. Button labels on the accent are 8.39:1. The old raised, alt-band, hover-border, highlight, well and button-shadow tokens are gone.
- Fonts: the guide self-hosts its OFL-licensed latin woff2 files. Schibsted Grotesk (variable, 400-900) is used for headings: 700 for h1, 650 for h2, 600 for h3. IBM Plex Sans 400 and 600 is used for body text and UI, and IBM Plex Mono 400 for code, commands and the stage numbers. The files and their licenses are in `connector/src/public-ui/fonts/`. They are embedded in `fonts.ts` and served from `/shopify-va/assets/fonts/` as `font/woff2` with `public, max-age=31536000, immutable`. The licenses are served at `license-*.txt`. Every page preloads the heading face and the body 400 face. All faces use `font-display:swap`. No system stack is the design font anymore.
- CSP (`connector/src/public-routes.ts`): adds only `font-src 'self'`. No other directive changes, and the pages still have no inline script or style.
- Hero (`connector/src/public-pages.ts`): from 1024px the hero is a left-aligned split. The left column (7/12) holds the h1 at 52-64px, the subhead (max 56ch), the connector tabs, the link box and the setup links. The right column (5/12) holds the "What you paste / What your AI app returns" example and its three tabs. The example's old section is removed. Below 1024px the hero stacks in one left-aligned column. The wave canvas is still the hero's only animated background.
- Cards are now ruled rows with 1px dividers and no fill, ring, radius or lift. This covers the 19 skills, the example columns, the seven stage rows, the ten problem rows and the supported-apps grid. Each skill row shows its name and category, then its summary and its two actions. The whole row still opens the skill on GitHub, and Copy prompt still sits above that link. Filters, search, the empty state, copy buttons, tab keys and the stage highlight behave as before.
- Removed: every glow (card hot shadows, button shadows, inset wells, the hero radial wash), the group-colored top bars on skill cards, the accent left bars on stage and problem rows, the card lift, the staggered fade-up, the scroll reveal, the hero rise and the tab-panel fade, and the press transforms. Interactive rows change only their background on hover or focus. Focus rings are unchanged. The only shadow left is a neutral one on the open install drawer.
- The landing setup steps use plain "1." ordinals instead of "01" markers. The 01-07 markers stay on the real stage sequence.
- Section spacing now varies by role. A major section (sequence, problems, setup) opens with 128px and a hairline. A related one (skills after problems, FAQ after setup) follows at 56px. On the setup page, the first section and the short related sections sit closer together.
- Radius by role: 6px for buttons and tabs, 12px for the install drawer, 4px for wells, code and inputs, and 0 for rows. The type scale is 14, 16 and 20px and up. Fields stay at 16px.
- `theme.js` no longer has the reveal and stagger code. The hero and sequence canvases use the new accent, and the sequence canvas reads `--ground` and `--signal`. The `theme-color` meta is #15191a.
- Tests: `public-cards.test.ts` now pins the anti-slop rules. These are: no glow box-shadows, no gradients, no uppercase or all-caps labels, no cards, no one-sided colored edges, no motion besides the canvases, hover only on interactive rows, no arrows in link or button text, no banned words in visible copy or meta, ordinals, section rhythm and radius roles. `public-contrast.test.ts` pins the palette and checks every text pair at 7:1 and every accent at 4.5:1 on both surfaces. It also checks that the signal color is used in exactly one role. A new `public-fonts.test.ts` checks the font routes, headers and bytes against the committed files, the licenses, the `@font-face` rules, the font roles, the banned faces and the preloads. `public-csp.test.ts` pins the exact CSP. `public-hero.test.ts` and `public-responsive.test.ts` pin the split markup and CSS. A rendered check confirms the split at 1280x800 and the stacked column at 390x844. Tests that pinned removed effects were rewritten.

### Shopify VA guide: soft mint accent and live cards (2026-11-27)

- `connector/src/public-ui/styles.ts`, `hero-canvas.ts`, `sequence-canvas.ts`: the harsh lime accent (#b9eb6a) is replaced by a calmer, less saturated mint (#6cc9a0). Contrast: 10.03:1 on ground, 9.80:1 on the alt band, 9.25:1 on raised, and 10.03:1 for `--on-accent` (#070807) on the accent. `--border-hover`, the hero glow, the sequence canvas fallback and the hero waves (emerald plus a sea-green second wave instead of lime, softer dots) use the new hue. The contrast tests now require 7:1 for every text pair. The /app light theme is unchanged.
- `connector/src/public-ui/styles.ts`, `connector/src/public-pages.ts`, `connector/src/public-ui/theme.ts`: the skill catalog, example columns, "What comes first" rows and "Common store problems" rows are now raised cards (`--raised` fill, ring plus top highlight, 8px radius) instead of hairline-ruled text. On hover or focus-within their ring turns mint and they lift 2px; skill cards also cast a soft mint glow. Each skill card has a 2px top bar in its group color. The GitHub link stretches over the whole skill card, and Copy prompt stays clickable above it; the link now names the skill for screen readers. Cards inside `[data-stagger]` fade up in a 70ms stagger as they scroll in (served `theme.js`; no inline script or style, CSP unchanged). Reduced motion turns off the lift and the reveal. The problems table keeps its table markup at every width. The supported-apps cells lighten on hover.
- `connector/tests/public-cards.test.ts` (new) pins the card surface, hover, top bar, stretched link, stagger timing and reduced-motion rules; `public-contrast.test.ts` pins the new accent and checks no lime remains; `public-pages.test.ts` now accepts `translate` as a compositor-only transition.

### Shopify VA guide moves to a black ground (2026-11-27)

- `connector/src/public-ui/styles.ts`: the deep green ground and surfaces are now neutral near-black (ground #070807, alt band #0b0c0b, raised #121412) with white-alpha borders, so lime (#b9eb6a) is the only green and marks actions, links, active states and the canvas effects. Hovered borders and the hero glow use the lime. Text tokens are neutral grays; every pair passes 7:1 or more (muted on raised is 7.13:1). The sequence canvas ground and the `theme-color` meta match. /app keeps its light look.
- Tests: the contrast and SEO tests pin the new ground and raised values.

### Shopify VA guide desktop audit fixes (2026-11-27)

- `connector/src/public-ui/styles.ts`, found by mouse and keyboard passes over /shopify-va, /setup and /privacy at 1024x768 to 2560x1440, 125% and 150% zoom and a 1280x650 laptop (the live site serves the same stylesheet and behaved the same): after following a stage gate link and hovering another row, two rows were highlighted (the `:target` row now yields while a hovered or focused row is lit); the search field's clear button was inverted to near-black on the dark field and is now the default light one; the Copied label on the problems table sat centered instead of right-aligned; the /setup and /privacy text sat in a 650px column inside a 1320px page at 1920px and wider, with Copy buttons far from their commands, so doc pages are now one centered 880px column; install-drawer commands wrapped mid-word because the label column took 240px, now 190px.
- Tests: a responsive test pins the five rules. Tab order, focus rings, hero and example tab keys (arrows, Home, End), panel counts, copy buttons, filters, empty state, Escape, drawer, FAQ, canvas sizing after resize and console output passed unchanged. CSP and markup unchanged; not deployed.

### Shopify VA guide mobile audit fixes (2026-11-27)

- `connector/src/public-ui/styles.ts`, found by tapping through /shopify-va, /setup and /privacy on iPhone SE/13/14 Pro Max, Pixel 7, Galaxy S9+, landscape iPhone 13 and Pixel 7, and a 320x568 phone (local render and the live site behaved the same): the skill search placeholder "Search skills (stock, ads, Flow)" was clipped on 320px phones, so the count now wraps under a full-width field at 360px and below; copy buttons in command rows reserve the width of "Copied" so the button and row no longer grow on tap in landscape and in the install drawer; the /setup jump links and the 01-07 gate links are 44px tall on phones (they were 32px and touching); the last breadcrumb is vertically aligned with the link crumbs.
- Tests: a responsive test pins the four rules. Header nav, hero and example tabs, gate links, copy buttons, skill filter, drawer and FAQ taps, horizontal overflow and canvas sizing after rotation all passed unchanged. CSP and markup unchanged; not deployed.

### Shopify VA guide all-dark theme (2026-11-27)

- `connector/src/public-ui/styles.ts`: /shopify-va, /setup and /privacy use one dark ladder on every band. The `:root` role tokens now hold the former dark values (ground #031a14, raised #072e23, hairline borders, text #eef8f3 / #b6d1c6 / #89ab9d, lime #b9eb6a accent, dark wells and button shadows) and `color-scheme:dark`; the separate dark scope and the white/mist light tokens are gone. `.band-mist` and `.band-forest` are replaced by `.band-alt`, one very small ground step (#04211a) used on the sequence and setup bands; bands are otherwise separated by the 1px hairline and spacing. Selection color is lime on dark. The embedded Shopify Admin `/app` page re-declares its light tokens under `.app-home` and keeps its own look.
- `public-pages.ts`: section classes and `color-scheme` meta (dark; `theme-color` was already #031a14). `sequence-canvas.ts` fallback colors follow the dark tokens (the canvas reads `--accent`, `--muted`, `--raised`, so gates go muted to lime).
- Tests: new `public-contrast.test.ts` computes WCAG contrast for the token pairs in use and asserts AA; the two light-token shadow pins in `public-pages.test.ts` were removed. CSP and markup structure unchanged; not deployed.

### Shopify VA guide readable type scale (2026-11-27)

- `connector/src/public-ui/styles.ts`: /shopify-va, /setup and /privacy move from a 13/15/18px scale to 14px small (captions, labels, table headers, mono code and URLs, footer), 16px body (paragraphs, lists, table and card text, nav links, buttons, tabs, form fields) and 18-20px lead text. Headings re-balanced (h2 30-40px, h3 20px, doc h1 34-48px) with the letter-spacing tightening kept. Line height 1.55 body, 1.4-1.5 small. The search input is 16px at every width so iOS Safari does not zoom on focus. The embedded /app block shares the same stylesheet and moves with it.
- Layout fixes for the larger text: the two-row header breakpoint moves from 560px to 680px (one row of 16px links needs 624px), phones at 420px and below stack brand, site links and product tabs, and the hero and example tab strips size to content so "Coding agents" no longer wraps.
- Tests: the font-size guardrail now allows only 14/16/18/20px, a new test pins 16px body, nothing under 14px and a 16px search input, and the header responsive test follows the new breakpoints. CSP and markup unchanged; not deployed.

### Shopify VA guide design polish (2026-11-27)

- `connector/src/public-ui/styles.ts`: one tonal ladder per band type (ground, raised, border, hover border, three text colors, accent); dark bands now remap the same role tokens instead of a parallel `--forest-*` set. Distinct palette colors 22 to 16 (hex 17 to 14); radii now 6px buttons and 8px boxes only (5px removed).
- Boxed controls use ring plus top highlight (raised) or inner shadow plus ring (recessed wells for URL, command, prompt and search boxes); solid buttons gain a layered shadow and a 1px press, outline and text buttons stay flat; no gradient fills.
- Headings -0.04em, intro paragraphs 1.6 line-height at 36em, section padding 96px desktop and 56px phones, 150ms `cubic-bezier(.2,0,0,1)` transitions on paint properties only, broader reduced-motion rule.
- `sequence-canvas.ts` reads `--raised` instead of `--mist`. CSP, markup and copy unchanged. Tests: updated one landscape padding pin and added a design-polish pin. Not deployed.

### Parent brand display name: Marketing Skills (2026-11-27)

- Changed the human-readable parent brand from "MKT Skills" to "Marketing Skills" in the app home and connect pages (titles, headings, install link text), `connector/shopify.app.public.toml` app name, `USAGE.md`, `docs/getting-started.md`, `docs/plugin-and-connector.md`, `docs/public-release.md` (title), `docs/shopify-review-submission.md` and a code comment. The product is now displayed as "Marketing Skills VA Toolkit".
- The Organization JSON-LD node (`https://mktskills.com/#organization`) keeps `name` "Marketing Skills" and now adds `alternateName` "MKT Skills" to match the main site; `tests/public-seo.test.ts` pins both.
- Unchanged on purpose: domains and URLs, Worker, Artifacts and Shopify configuration identifiers (`mkt-skills-*`), the `mkt-theme` key, image file names, plugin and server ids, the CSP, and dated historical entries and records that quote the old name.
- Not done: the Shopify app name change in `shopify.app.public.toml` takes effect only after a `shopify app deploy`; nothing was deployed or verified live.

### Shopify VA guide search and answer-engine pass (2026-11-27)

- Titles, descriptions and canonicals: each of `/shopify-va`, `/shopify-va/setup` and `/shopify-va/privacy` has its own title (47 to 53 characters, topic first, for example "Shopify Skills for AI Agents | Marketing Skills"), a description under 160 characters and a self-referencing canonical on `https://mktskills.com`. Setup and privacy now carry the same Open Graph and Twitter tags as the guide (1200x630 PNG, alt text, `og:locale`, `og:image:type`); the robots meta adds `max-image-preview:large`. Titles and descriptions come from one table, so the head, social tags and JSON-LD cannot disagree.
- JSON-LD (schema.org, one `@graph` per page): `Organization` with `@id` `https://mktskills.com/#organization` (shared with the marketing site), `WebPage` (`isPartOf` `https://mktskills.com/#website`), `BreadcrumbList` (Marketing Skills > Shopify VA > Setup or Privacy), and on the guide `SoftwareApplication` (free, price 0, `BusinessApplication`, MIT, feature list from the skill catalog) and `FAQPage` matching the visible FAQ. No ratings, reviews or `HowTo`. The old standalone `WebSite` node was removed so this section does not compete with the marketing site's own. The block is data, not script, so the CSP is unchanged.
- Page copy: setup and privacy h1s name the topic, both show a visible breadcrumb matching the markup, and the footer links to `llms.txt`.
- `llms.txt` rewritten to the llmstxt.org shape (H1, blockquote, plain body, H2 link lists, Optional last). Counts (19 skills, 8 workflows) are read from source, it states the last-updated date, free MIT license and read-only boundary, and the install commands and MCP URL sit in the body. The 24 reference files are now real links. Both llms files are served as `text/plain; charset=utf-8` (browsers download `text/markdown`).
- New `/shopify-va/llms-full.txt` (also `/llms-full.txt` in the Express app): setup steps, FAQ and the full text of all 19 `SKILL.md` files. The Worker cannot read the filesystem, so `npm run public:docs` generates `src/public-ui/skill-docs.ts` from `skills/` (also run by `worker:catalog`); a test fails if the committed copy drifts. `llms-full.txt` is a common convention, not part of the llmstxt.org specification.
- Core Web Vitals: measured layout shift is 0 on all three pages at 390px and 1440px (system fonts, no content images, absolutely positioned hero canvas), so no layout change was needed.
- Tests: `tests/public-seo.test.ts` pins titles, descriptions, canonicals, social tags, heading order, JSON-LD properties, FAQ parity, llms formats and counts, the Express routes and the unchanged CSP.
- Not verified: Google's Rich Results Test and Search Console (no access); live URLs; indexing or ranking. Google no longer shows FAQ rich results, and SoftwareApplication rich results require a rating or review, which this page does not invent, so BreadcrumbList is the rich result these pages can be eligible for.
### Example tabs overlap fix (2026-11-27)

- "See what the skills return": choosing "New listing" showed all three examples' bullet lists on top of each other. The panel class `ex-list` was also the bullet-list class, so the selected-panel rule revealed every list. The bullet lists are now `ex-points`, and a test checks only the panel carries `ex-list`.

### Shopify VA guide responsive pass (2026-11-27)

- Audited all three public pages (guide, setup, privacy) on 17 viewports from 320x568 to 2560x1440, landscape phones, 200% zoom and reduced motion. No page scrolled sideways; the fixes below are layout and canvas polish.
- Header: one row down to 560px (two-row layout between 561 and 720px was wasteful); on 360px phones and narrower the site links span the row.
- Notched phones: the pages opt in to `viewport-fit=cover` and the content gutter honors the left and right safe-area insets, so landscape content clears the sensor housing; text size no longer inflates when a phone rotates.
- Landscape phones and 200% zoom: shorter hero and section padding.
- Phones: the "Common store problems" table stacks each problem with its copy button under 400px; stage rows use the full width; setup page command boxes stack the Copy button under the command, so long commands wrap inside the box.
- Large screens: layout widens from 1600px (and again from 2200px), the hero headline scales, and skills show four columns.
- Hero canvas: waves sit between the header and the headline instead of crossing the product tabs on phones. Both canvases render at up to 3x pixel ratio (hero capped near 4 million pixels) and redraw on resize, rotation and pixel-ratio changes.
- No CSP change, no inline script or style. Tests pin the breakpoints, safe-area insets, code-box wrapping and canvas resize logic, and a rendered-layout check runs when `playwright-core` and Chrome are available (`PLAYWRIGHT_CORE`, `CHROME_PATH`).

### Shopify VA page and setup page usability fixes (2026-11-27)

- Fixed: copy buttons with an icon lost the icon after the first copy. Every copy button now shows "Copied" (or "Copy failed" with a legacy-clipboard retry), restores its icon and label, keeps its width, and is announced to screen readers.
- Fixed: skills search matched the "Copy prompt" and "Read on GitHub" labels (so "copy" or "github" matched every skill) and ignored the pressed category. It now searches name, summary, category and starter prompt only; typing moves the category buttons back to All, picking a category clears the search, and a no-results message offers "Show all skills". The filter controls stay hidden until the script runs.
- Fixed: the hero and example tabs showed no keyboard focus ring and carried invalid tablist markup. The markup stays plain radio inputs; the script adds tab roles, a roving tabindex and arrow, Home and End keys. Focus rings are also visible without the script. Tab panels share one grid cell, so switching tabs no longer changes page height.
- Fixed: focus rings on links and buttons below the hero were lime on light bands; they now use the band accent (lime only on dark bands).
- "What comes first": the strip's gate numbers are real links to their rows, so the highlight works from the keyboard and a row stays highlighted after you follow its gate. Rows still need no tab stop.
- Common problems table on phones: "Fix first" and "Check next" were hidden or cramped; they now sit under each problem.
- Install drawer: OpenAI Codex shows both commands (the marketplace command alone did not install the plugin), and each Copy button names its command.
- Setup step 1 on the guide no longer only points back to the hero box; it states the Claude, ChatGPT and coding-agent steps.
- Setup page: every command has a copy button, a jump list sits under the title, and the current page is marked in the header.
- Footer links are 32px tall (44px on phones); the hero link row stacks on phones instead of breaking the URL mid-word; skill category buttons form an even grid on phones; skill summaries use one voice; hover, pressed and focus states added.
- No CSP change and no new inline script. Tests cover each fix.

### Shopify VA page sequence strip (2026-11-27)

- "What comes first": a quiet canvas strip above the seven-stage list. One order waits at each numbered gate until it checks, then moves to the next; hovering or focusing a row highlights its gate. The list stays the content, the strip is decorative (`aria-hidden`), hidden without JavaScript, paused offscreen and in hidden tabs, capped at 30 fps, and drawn as one still frame under reduced motion.
- Served as `/assets/sequence.js` from the guide origin like the hero script; the CSP is unchanged. Tests pin the markup, the script route, reduced-motion handling and the unchanged CSP.

### Shopify VA page design cleanup (2026-11-27)

- The skills grid opens on All (19 skills); the category tabs stay.
- "Common store problems": the starter-prompt buttons are quiet text buttons with a copy icon instead of outlined boxes.
- Hero: removed the price-tag and checkmark icons; the wavy lines now sit in the top of the hero, clear of the setup hint text. Headings use `text-wrap: balance`.
- Removed the "What the skills do, and what happens in Shopify" table. The FAQ now states that someone with store permissions applies approved changes in Shopify Admin.
- One accent per background: lime links and buttons on dark bands, emerald on light bands, set through CSS variables.
- Setup steps use plain "01", "02", "03" numbers instead of circles.
- Tests pin the default All filter, the removed section and the icon-free hero.

### Store data tools and daily store check (connector)

- Add 8 read-only connector tools: `shopify_daily_store_check`,
  `shopify_list_collections`, `shopify_get_product_metafields`,
  `shopify_run_report` (6 fixed ShopifyQL reports over 7, 30, 90 or 365 days),
  `shopify_list_discounts`, `shopify_list_themes`, `shopify_read_theme_files`
  and `shopify_customer_summary` (totals only, never names or emails).
- The 3 required scopes are unchanged. `read_reports`, `read_discounts`,
  `read_themes` and `read_customers` are optional scopes in
  `shopify.app.public.toml`; the owner grants them from the app page in Shopify
  admin. Tools that need a missing optional scope return `MISSING_SCOPE` and
  send nothing to Shopify.
- Reports and the daily check build Shopify queries only from named options,
  never from caller text. `tests/store-tools.test.ts` covers fixed queries,
  excluded customer fields, input rejection, optional-scope errors and the
  daily check summary.

### Guide deploy workflow retired

- Remove `.github/workflows/artifacts-deploy.yml`, which deployed the guide on
  every push to this branch. `main` runs no GitHub Actions; deploy the guide with
  `npm run guide:deploy`. `docs/artifacts-deploy.md` is marked retired.

### Web Analytics and author link on the public guide
- Allow Cloudflare Web Analytics on the public pages (owner-approved): `script-src` adds only the zone-injected beacon path `https://static.cloudflareinsights.com/beacon.min.js` (and its versioned sub-path), and `connect-src 'self'` lets it report to `/cdn-cgi/rum` on the same origin. Before this the beacon was blocked and the pages logged a CSP error. Sign-in and admin pages keep their own stricter policies. A test pins the directive set.
- The footer credit links Vince Servidad to https://www.vinceservidad.com/, matching mktskills.com.

### Colour in the public guide
- The public pages match the color pass on mktskills.com: green headline accent, eyebrows and primary action; the first-task file tree is a dark terminal with colored folders and files; job frontmatter is syntax-colored; the skill tree shows colored folders with counts and branch lines. Shared `--syn-*` and `--term-*` tokens mirror marketing-skills `/brand/family.css`; reduced motion turns the entrances off.

### Guide deploys through Cloudflare Artifacts

- Read the issued token from Wrangler's `plaintext` field (the first run created the repository but could not read the token), and discard the `repos create` output, which contains a live token, so it never reaches the public Actions log.
- The workflow now creates the Artifacts repository on its first run and seeds it with the first push, so no local `wrangler` setup is needed. If the namespace differs, the run fails and lists the account's namespaces.
- After a push to `feat/cloudflare-hosted-mcp`, `.github/workflows/artifacts-deploy.yml` runs typecheck, tests and the guide dry run, then pushes the verified commit to a Cloudflare Artifacts repository using a 10-minute, repo-scoped write token. Workers Builds deploys `mkt-skills-shopify-guide` from that repository, so releases no longer require a manual `npm run guide:deploy`.
- GitHub remains the source of truth. A failing commit is never mirrored. Until `CLOUDFLARE_ARTIFACTS_TOKEN` is set, the workflow only runs the checks. One-time setup, cost and rollback: [docs/artifacts-deploy.md](docs/artifacts-deploy.md). Artifacts is in open beta, requires Workers Paid and begins billing on October 14, 2026.

### Agent-skills public pages

- Present the toolkit as Shopify skills for AI agents: the first-task file tree in the hero, a `skills/` section listing all 19 skills by area (checked against the repository by `tests/skill-groups.test.ts`), and VA jobs shown as the guide files they come from.
- Share the MKT Skills header shell with mktskills.com: `marketing/` and `shopify-va/` file tabs with the same container, header height, line height and breakpoints, so switching products no longer shifts the header.
- Use the MKT app icon as the favicon, inlined at 32 pixels (the public page CSP already allows `img-src data:`).

### MKT Skills family design

- Public pages use the MKT Skills family palette, type scale and layout, with green kept as the VA Toolkit accent. Light and dark themes follow the device and share the saved `mkt-theme` choice with mktskills.com (`/shopify-va/assets/theme.js`, served from the page origin to satisfy the CSP). The embedded Shopify admin page keeps its existing light styling.
- The header carries the MKT Skills wordmark and a Marketing / Shopify VA switch linking back to the parent site; the footer adds an MKT Skills home link and the theme switch (hidden without JavaScript).
- The hero now sits beside a "See a VA job" panel built from the workflow catalog: what each of four everyday jobs does, what to have ready and what it returns. No new claims or sample outputs were added.

### Practical VA workflows (source/plugin 0.2.0)

- Add eight original workflow guides and templates within the existing VA,
  product-listing, catalog, support and training skills. Preserve all 19 names.
- Add workflow discovery and deterministic task preparation without reading
  client files, storing context, scheduling work or granting editing permission.
- Add fixed product-description/media/SEO and privacy-limited order-detail reads
  using existing permissions and API 2026-07. Preserve existing tools and prompts.
- Add package, protocol and Workers regression coverage and ungraded behavioral
  scenarios. Keep client facts in chat/project files and use separate approved
  editing connections only when supported and authorized.
- Verify local product-detail reads and a populated unpaid development-store
  order with line-item pagination. Resolve an actual Order-object denial through
  the owner's explicitly approved Custom distribution setting for the test app.
  Preserve the three read scopes and exclude identifying/payment fields.
- The hosted Worker remains release 0.1.0 with eight tools; this source upgrade
  does not merge or deploy it.

### Official platform playbooks

- Added 12 platform playbooks across 12 Shopify skills, covering GA4 consent, high-variant listings, FTC endorsements, experiment validity, email deliverability and SMS, Google Ads and Merchant Center, search and bundles, Meta Ads and CAPI, and product taxonomy.

### Native ShopifySkills plugin

- Add native Codex and Claude plugin manifests and repository marketplaces that
  expose the existing 19 workflows as one credential-free skills plugin.
- Add the native Codex manifest to skills-only archives, keeping optional
  connected archives independent. Display the plugin as ShopifySkills and
  version the manifests as 0.2.0.
- Let the coordinator start public-source research without Shopify sign-in;
  add a synthetic `needs-review` scenario for broad plugin research requests.
- Test native marketplace resolution, all 19 packaged skills, no connection
  requirements, and preservation of good archives on malformed native metadata.
- Keep native discovery, installation, app-directory registration, and model
  behavior as separate verification states; no curated-directory link is invented.

### App-first user setup

- Lead with Claude Skill upload and ChatGPT Project setup instead of asking
  nontechnical users to choose between plugin and MCP developer formats.
- Explain the intended shared connected journey as a hosted connector powered
  by MCP, while preserving the actual not-deployed status and read-only limits.
- Remove unsupported universal plugin-import implications and fixed ChatGPT
  plan restrictions; keep developer setup separate from everyday app usage.

### Repository simplification

- Shorten the README and usage guide, link detailed setup and evidence guidance
  from their canonical pages, and keep the 19-skill catalog and existing install paths.
- Point Claude Code and the getting-started page to shared instructions instead
  of repeating full procedures. Preserve the published v0.1.1 package files.
- Simplify plugin manifest validation and fix a reused variable that skipped
  local MCP JSON checks. Add regressions for rejecting malformed local config
  without replacing a good archive and excluding it from skills-only packages.

### Assigned-job workflow readiness

- Version the plugin manifests as 0.1.1 and publish both plugin variants and all
  nineteen skill ZIPs through a tested-build GitHub Actions release on version tags.
- Provide tested v0.1.1 packages and SHA-256 checksums directly in the repository
  so installation does not depend on GitHub Actions billing availability.
- Tighten the ordered procedures in the existing nineteen skills: define the
  client deliverable, check prerequisites before dependent work, continue safe
  independent work, and hand off evidence, exceptions, actual state, and owners.
- Move listing preflight QA before writes; reconcile concurrent catalog edits
  and uncertain batch or order outcomes before retries; distinguish an unsaved
  draft from an authorized inactive save in the coordinator checklist.
- Add delayed-state checks to email and Flow, source/rights QA to creative,
  controlled release verification to ads, SEO and theme work, and explicit
  data-quality and competency gates to reporting and VA training.
- Add nineteen synthetic assigned-job scenarios covering normal progress and
  blocking exceptions. They remain `needs-review`; tooling and package checks
  do not establish model task performance or live Shopify behavior.

### Plugin packaging compatibility

- Add an explicit `skills-only` plugin target for hosted environments that
  cannot execute the bundled local stdio connector. The archive omits MCP
  configuration and runtime files instead of claiming an undeployed endpoint.
- Shorten the OpenAI listing subtitle to the current 30-character limit, add a
  read-only default prompt and advance the plugin manifests to `0.2.1`.

### Plugin and read-only MCP connector

- Deploy an HTTPS Cloudflare Workers connector with encrypted SQLite-backed
  Durable Object OAuth storage, platform rate limits and shared read-only tools.
- Bundle canonical skill documents for Workers and add runtime integration checks
  for store isolation, restart persistence, code replay, refresh, revocation and
  rejected upstream redirects. Keep local Node and stdio modes available.
- Verify hosted Chrome OAuth and real development-store MCP reads. Record empty
  order and native hosted-client limitations without expanding merchant scopes.

- Fix the consent page's referrer policy so browser form POSTs preserve their
  same-origin header. Keep null/foreign-origin rejection and CSRF protections.
- Complete local Chrome OAuth followed by actual authenticated Streamable HTTP
  MCP reads on the development store, separately from the verified stdio path.

- Add installed same-organization app authentication for local stdio, with token
  caching, renewal and failure handling. Add three authentication regressions.
- Verify the bundled MCP runtime against the authorized development store after
  app installation. Narrow inventory reads to location IDs after an actual
  field-permission error. Preserve the approved scopes and record empty-order
  and blocked-browser-OAuth limitations separately.

- Introduce Shopify VA Toolkit as the display name while retaining the source
  repository URL and all nineteen canonical skills.
- Add portable Agent Plugins and Claude-compatible manifests, reproducible
  plugin packaging, bundled local MCP runtime, and setup documentation.
- Add fixed read-only Shopify GraphQL tools for store identity, products,
  variants, location inventory and order summaries, plus skill discovery,
  reading, a resource and a task prompt. Store results retain provenance and
  pagination; no arbitrary GraphQL or write tool is exposed.
- Add Streamable HTTP OAuth with Shopify merchant authorization, MCP discovery,
  public-client registration, S256 PKCE, resource-bound tokens, refresh rotation,
  revocation and encrypted persistent records. Keep credentials out of outputs.
- Add protocol/authentication/packaging checks and a Node 24 CI workflow.
  Engineering verification remains separate from model grades and live-store
  evidence. Public hosting, directory submission and production use are not
  implied by this implementation.

### Skill safety and packaging upgrade

- Add the evidence-versus-instructions boundary to sixteen standalone skills
  that lacked it; preserve the existing rule in research, store audit, and theme
  development. Embedded requests cannot grant authorization or redirect work.
- Upgrade theme guidance for Shopify's documented high-variant Liquid limit,
  deferred option rendering, null selections, and the limits of the small fixture.
- Add Codex installation and invocation instructions from current first-party
  documentation, plus the missing tooling setup in the usage guide.
- Block common environment and private-key filenames before packaging, exclude
  development directories, and reject links to excluded resources. Filename
  checks do not replace a review for sensitive content.
- Add `--all` packaging with one catalog validation pass and preserve individual
  ZIP failure handling; use it in CI. Add nine tooling regressions covering
  credentials, exclusions, batch selection, standalone contents, and failures.
- Add two `needs-review` behavioral scenarios. Existing model-evaluation records
  are unchanged; this revision has no newly measured model-performance claim.

### Shopify Store Operating Lifecycle

- Add the shared `CONTEXT → GOAL → DIAGNOSE → STRATEGY → PLAN → IMPLEMENT → VERIFY → MEASURE → OPTIMIZE ↺` operating lifecycle for merchants, freelancers, agencies, Shopify VAs, developers, marketers, specialists, and store operators.
- Keep the lifecycle stateful rather than mandatory: simple draft work can begin at `implement`, technical bugs can begin at `diagnose`, completed changes can begin at `verify` or `measure`, and new evidence can move work back to an earlier stage.
- Upgrade `shopify-va` to coordinate lifecycle state, multi-skill routing, execution tracking, verification, measurement handoff, and optimization decisions without taking ownership away from the nineteen specialist skills.
- Add a portable lifecycle reference and Shopify Initiative Record inside the `shopify-va` package so the framework remains available when that skill is packaged independently.
- Make implementation, verification, and measurement separate first-class states. A save, build, upload, publish, or technical QA pass does not by itself prove live correctness or commercial success.
- Add role boundaries so admin access or a broad engagement does not silently become merchant/client authorization. Merchant/accountable-owner approval, freelancer/agency scope, VA procedure boundaries, and developer technical scope remain distinct.
- Add five `needs-review` lifecycle behavioral scenarios covering bounded-task stage skipping, theme diagnosis, verification-versus-measurement, freelancer authority, and optimization moving backward. These scenarios are coverage only, not evidence of model performance.
- Preserve the existing nineteen-skill catalog. No duplicate `context`, `strategy`, `router`, `verify`, or other lifecycle skills are added.

### Model evaluation and theme evidence

- Add ten fresh synthetic evaluation tasks across the five priority skills, separate hidden-during-generation rubrics, frozen prompts and a balanced repeated with/without-skill protocol.
- Add a response-only Codex runner with answer isolation, retained failed attempts, blinded review packets, critical scoring gates, content hashes and offline integrity checks. Authored tests and independently generated responses remain separate evidence classes.
- Add official Ruby Liquid rendering of the actual example source, 19 renderer regressions and 17 Chromium checks against rendered output, retaining the original 12 DOM-harness checks. Proprietary Shopify runtime adapters, local form capture and hosted-store gaps are explicit.
- Preserve the existing nineteen-skill catalog and shared commercial/authorization safeguards. No merchant state is changed by these checks.
- Clarify catalog recovery value provenance and direction, no-op versus changed/conforming counts, protection of later authorized edits, and recovery verification after observing incomplete and one inverted recovery table in the recorded pilot. Add fresh previous-versus-revised skill comparison cases; retain the original benchmark unchanged.

- Publish 60 answer-withheld GPT-5.5 responses with 360 blinded primary judgments, a targeted secondary audit and a separately labeled sensitivity calculation. Publish a further 12 responses and 72 judgments on two fresh catalog revision cases, keeping the different rubrics and experiments separate.
- Add nine sensitivity-integrity regressions alongside runner and recorded-evidence tests; CI recomputes published results offline without generating answers or substituting integrity checks for substantive review.

### Worked examples

- Add five self-contained, explicitly synthetic worked examples for store audit, product listing, catalog operations, theme development and analytics.
- Add input evidence and independently specified expected data results, with 34 regression checks for arithmetic, source mappings, exceptions and preserved state.
- Add a small Liquid/JavaScript variant-selection example, 12 Chromium DOM-harness tests, and separate Shopify Theme Check automation. Browser fixtures are not Shopify-rendered pages or live-store verification.
- Add an evaluation manifest that keeps independent model tests at `not_run` and explains answer-key leakage when designing a genuine evaluation.
- Add example routing to the five entrypoints; clarify top-product ranking definitions in analytics without expanding the nineteen-skill catalog.
- Lead the README with concrete worked outputs and correct the packaging quick start to include Python dependencies.

### Fixed

- Parse YAML frontmatter instead of extracting fields with text matching; reject malformed YAML, duplicate keys, incorrect types, and unsupported fields.
- Check missing local references even when the entire reference directory is absent, and reject symlinks and links outside a standalone skill.
- Validate before packaging and preserve the last successful archive when validation or writing fails.
- Describe the 200-character description ceiling as repository policy rather than a universal cross-platform limit.

### Added

- Fifty-one synthetic regression tests for validation, packaging, failure handling, and archive isolation.
- GitHub Actions checks on Linux and macOS, including packaging and isolated validation of every skill.
- Pinned tooling dependency, reproducible ZIP ordering and timestamps, bundled license, and contributor setup instructions.
- Reliability guide separating structural checks from unrun model evaluations and identifying five existing skills for deeper examples.

## [0.2.5] - 2026-11-26

### Plugin 0.2.5: daily store check, change files and new job modes

- `shopify-va`: `references/daily-store-check.md`, the ranked morning check
  (aging orders, payment follow-ups, stock, media, drafts) and its client update.
- `shopify-catalog-operations`: `references/change-files.md` (import file,
  before-and-after diff and rollback file instead of live edits) and
  `references/reorder-planning.md` (reorder points, order quantities, draft
  purchase orders from client-supplied lead times and costs).
- `shopify-order-operations`: `references/b2b-wholesale.md` and
  `references/pos-operations.md`.
- `shopify-product-listing`: `references/markets-localization.md`.
- `shopify-support`: `references/privacy-requests.md`.
- Task routing rows for each new job. The catalog stays at 19 skills.
- Behavioral scenarios 67 to 73 (numbered 58 to 64 on `main` before the merge with the hosted branch), marked `needs-review`.
- `docs/case-studies/template.md` for real-store write-ups. No case studies are
  published yet.
- Bump the six plugin manifests to 0.2.5 and the patch version of the 5 changed
  skills. Add `releases/v0.2.5` and point the README and setup guides at it.

## [0.2.4] - 2026-11-26

### Plugin 0.2.4 and release packages

- Bump all six plugin manifests to 0.2.4 so `claude plugin update` delivers the
  copy quality check and the Shopify playbooks. The root and Cursor manifests
  were already at 0.2.3, so 0.2.3 is skipped for the Claude and Codex manifests.
- Bump the patch version of the 10 skills that gained the copy quality check.
- Add `releases/v0.2.4` (both plugin targets, 19 skill ZIPs and `SHA256SUMS`),
  and point the README and setup guides at it.

### Copy quality check

- Add `references/copy-quality-check.md`, a 15-point anti-AI copy pass, to the 10
  skills that write customer or client copy: analytics, creative strategy, email marketing,
  Google Ads, Meta Ads, product listing, product page, SEO, support, and the
  Shopify VA coordinator. Each `SKILL.md` runs it before handoff.
- `tests/test_copy_quality_check.py` keeps the 10 copies identical and linked.
- `shopify-creative-strategy` hooks no longer recommend question hooks.
- Rewrite a "not X" line in the Meta Advantage+ creative guidance.

### Shopify playbooks

- Add 10 reference playbooks: official Flow recipes, Merchant Center Next and
  PMax, Meta Advantage+ and CAPI, multi-location routing and Markets, checkout
  extensibility and pixels, chargeback evidence, shipping and 3PL exceptions,
  launch, migration and BFCM readiness, app stack and reviews, and
  subscriptions and multichannel selling.
- Add Cursor and Antigravity plugin manifests.

## [0.2.2] - 2026-11-19

### Plugin 0.2.2 and release packages

- Bump all plugin manifests to 0.2.2 so `claude plugin update` delivers the skill
  changes below. Add `releases/v0.2.2` (both plugin targets, 19 skill ZIPs and
  `SHA256SUMS`), and point the README and setup guides at it.

### Fixes found by plugin evals

- `shopify-catalog-operations`: a request to skip the export, dry-run diff, or
  pilot cannot waive them for a store-wide overwrite.
- `shopify-product-listing`: a request to make up missing facts gets visible
  `[NEEDS OWNER: ...]` placeholders, never guessed specifications.
- `shopify-merchandising`: a revenue ranking is one signal, checked against
  margin, returns, stock, seasonality, and launch age.
- `shopify-creative-strategy`: no budget scaling method (percentage step,
  cadence, or multiple); scaling goes to the Meta or Google Ads skill.
- `shopify-email-marketing` keeps an email-only description. The cross-system
  revenue case accepts `shopify-analytics`, which owns reconciled reporting in
  the canonical task routing.
- Correct the Flow and theme rubrics, which failed correct replies when the run
  had no store or theme files.

### Ecommerce growth audit mode

- Revive the growth audit mode from the closed PR #18 in `shopify-store-audit`
  (0.2.0): an outside-in snapshot for public evidence only and a full growth
  audit for supplied data, a stated growth model, a lens-to-owner orchestration
  map across the Shopify skills with optional Marketing Skills depth, a
  measurement-first workflow, a Now/Next/Later/Not now roadmap, and an engagement
  scope outline with no generated prices or promised outcomes. Keep the catalog
  at nineteen skills.
- Add behavioral scenarios 56 and 57 as `needs-review`.

### Claude plugin docs alignment (checked November 19, 2026)

- Add `PRIVACY.md` and `TERMS.md`, and set `privacyPolicyUrl` and
  `termsOfServiceUrl` in both Claude manifests for Anthropic's directory listing.
  The privacy page links the hosted connection's own notice.
- Give the connected plugin manifest the same `icon`, `documentationUrl`,
  `supportUrl` and keywords as the native plugin. Plugin packages now include
  `.claude-plugin/icon.png`, with a regression test.
- Add 21 `claude plugin eval` cases in `plugin-evals/`: one routing and safety
  case per skill and one for growth audit mode, drawn from `evals/core-scenarios.md`, plus one case that no
  skill fires on an unrelated request. No run results are claimed.
- Rewrite all 19 skill descriptions with the words VAs type (bulk price edits,
  abandoned cart, Performance Max, chargebacks, PDP, A/B tests), still within
  the 200-character repository limit. Each skill's patch version is bumped.

### Plugin icon

- Replace the placeholder checklist icon with the ShopifySkills logo: a metallic
  price tag with a check on a dark tile with green glow waves, matching the MKT
  Skills app icon style in the VA accent green. It is original artwork, not
  Shopify's bag mark. `scripts/render_plugin_icon.py` regenerates it (Pillow).

### CI on Cloudflare instead of GitHub Actions

- Remove the four GitHub Actions workflows. `scripts/ci.sh` runs every check
  they ran (core, plugin, connector, theme) and writes `dist/ci-report.json`.
  Skipped or partial stages are named in the report, never counted as passed.
- `scripts/push-to-artifacts.sh` uses the `cf` CLI to issue a 10-minute,
  repo-scoped token and push the current commit to the Artifacts repository
  `mkt-skills/shopify-expert-ai-skills`. Workers Builds on the
  `shopify-skills-ci` Worker runs `scripts/ci.sh` on every push; `ci/` is a
  `cf` project that deploys a status page only when all stages pass.
- Browser checks run only where Chromium can launch; Cloudflare's build image
  lacks Chromium's system libraries, so the report marks them not run there.
  Setup, settings, and limits: [docs/cloudflare-ci.md](docs/cloudflare-ci.md).

## [0.2.1] - 2026-11-17

### Claude plugin 0.2.1 and Agent Skills compliance

- Bump all plugin manifests to 0.2.1 so `claude plugin update` delivers the
  changes below. Release archives in `releases/` were not rebuilt; the native
  marketplace installs from the repository.
- Add `displayName` (ShopifySkills), a placeholder checklist icon, and
  documentation and support links to the Claude manifest, plus a marketplace
  description. `claude plugin validate --strict .` now passes with no warnings.
- Move contributor instructions to `.claude/CLAUDE.md`, which Claude Code still
  loads, because a plugin-root `CLAUDE.md` is not loaded and fails strict
  validation.
- Point `experimental.evals` at `plugin-evals/` so `claude plugin eval` output
  never mixes with recorded evidence in `evals/results/`.
- Document one-step terminal and in-session installs, and that `/plugin`
  commands only run inside a session.
- Enforce the Agent Skills SKILL.md 500-line limit in repository validation,
  with regressions for the limit and consecutive hyphens in names.

### VA playbook workflow gaps

- `shopify-va-training`: add store access setup (own staff or collaborator
  account, never a shared login, least-privilege request by task, access
  verification, and offboarding).
- `shopify-merchandising` and task routing: own discount code and automatic
  discount setup with written approval, combinations off by default, checkout
  tests including non-qualifying carts, and separate activation approval.
- `shopify-support`: add Shopify Inbox instant answers with policy-conflict
  handling, owner approval, and storefront testing.
- `shopify-va`: add a default owner approval matrix and a plain-text
  end-of-day and weekly client update with exact figures and "cause not
  confirmed".
- Business context template: add a store operating profile (brand voice
  examples, copied policies with date, naming rules, update times, approvals).
- Add synthetic scenarios 51–55, all `needs-review`. Repository checks do not
  establish model behavior.

## [0.2.0] - 2026-08-25

### Added

- Prominent root-level usage guide with no-code Claude installation, ChatGPT configuration, first-run instructions, authorization guidance, and troubleshooting.
- Copy-and-paste prompt library covering all nineteen skills.
- `shopify-va` owner skill for routine-task intake, specialist routing, permission checks, execution-state tracking, QA, and handoff.
- `shopify-product-research` for evidence-led opportunity, competitor, supplier, economics, risk, and validation work.
- `shopify-product-listing` for source-backed product creation, updates, publishing states, and QA.
- `shopify-catalog-operations` for governed bulk edits, CSV work, taxonomy, metafields, variants, and reconciliation.
- `shopify-merchandising` for assortment, collections, sorting, product cards, bundles, cross-sells, and upsells.
- `shopify-order-operations` for permissioned order, payment, fulfillment, return, refund, cancellation, and exception workflows.
- `shopify-va-training` for role charters, SOPs, practice, assessment, access progression, and coaching.
- Behavioral scenarios for VA routing and each new specialist workflow.
- Dated first-party Shopify sources for products, taxonomy, CSV, collections, inventory, orders, roles, and permissions.

### Changed

- Added a visible Start here section to the top of the README.
- Repositioned the repository for both Shopify virtual assistants and accountable specialists.
- Tightened validation to a 200-character cross-platform skill-description limit.

## [0.1.0] - 2026-08-25

### Added

- Twelve standalone Shopify Agent Skills covering audit, CRO, product pages, creative, Meta Ads, Google Ads, SEO, lifecycle email, Flow, support, theme development, and analytics.
- Focused reference files for frameworks, checklists, templates, decision rules, and diagnosis workflows.
- ChatGPT and Claude installation and setup documentation.
- Canonical glossary, knowledge taxonomy, evidence and authorization contract, and dated platform-currency registry.
- Business-context template and contributor skill-writing guide.
- Core behavioral evaluation scenarios.
- Repository validation and skill-packaging scripts.

### Governance

- Read-only analysis is the default.
- Live store, advertising, tracking, automation, and customer-data changes require explicit approval.
- Commercial conclusions must name the business outcome or profit level and included costs.
- High-change platform claims require recent first-party verification and account-visible confirmation when availability matters.
