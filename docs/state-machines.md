# Implicit state machines

This page maps the state that the connector, Worker and scripts keep without naming it as a state machine. It was first written on 2026-12-10 from a review of the code. Six of the risky machines were then checked with runnable probe tests. Use this page to find where state lives before you change auth, storage or the scripts. Statuses are as of 2026-12-11.

## Findings and status

| # | What happened | Where | Status |
|---|---|---|---|
| P3 | A store read and an owner approval could refresh at the same time with one single-use Shopify refresh token. The losing call deleted the installation and every connection for the shop. | `connector/src/public-auth.ts` (`offline()`) | Fixed in PR 8: one refresh chain per shop and generation, with a regression test. |
| P4 | `/app/checks` skipped the abuse limiter. Each call makes a Shopify token exchange and a store read. | `connector/src/auth.ts` | Fixed in PR 8. Since PR 74, checks and owner approvals count as 2 against the Worker's per-IP limit. |
| P2 | An approval whose token step returned nothing left the pairing stuck in `processing` until the code expired (600 s). | `connector/src/public-auth.ts` (`/app/pairing/approve`) | Fixed in PR 8: the pairing is released for a fresh review. |
| P1 | The custom-app OAuth callback uses up the one-time `state` before it checks the HMAC, so a failed callback forces a restart. | `connector/src/auth.ts` (`/oauth/shopify/callback`) | By design. It fails closed. |
| P5 | An unclosed code fence in Markdown swallows the rest of the page. | `connector/src/public-ui/markdown.ts` | Fixed: an unclosed fence now ends at the first blank line, and a test covers it. |
| — | If the Durable Object cleanup threw, the hourly alarm was not re-armed until the next request. | `connector/worker/index.ts` (`alarm()`) | Fixed in PR 8 with `sweepThenRearm`. |
| — | `/health` reported version `0.2.0` and 12 tools. | `connector/src/http.ts` | Fixed in PR 8: it uses `CONNECTOR_VERSION` and `TOOLKIT_TOOL_COUNT`. |
| — | Eval runner crash gaps: the reservation write was not atomic, and a crash during freeze or between judge provenance and `reviews.json` blocked a rerun. | `scripts/model_evaluations.py` | Fixed in PR 8, with crash and race tests. |
| — | Cloudflare now retries Durable Object calls automatically (2026-11-05). | `connector/worker/index.ts` | Checked in PR 74: a retry runs only when the first call never ran, and no issuer method is marked `retryable()`. |

## Reported but refuted

- **"CI exit 2 marks a failed stage as skipped":** `scripts/ci.sh` turns any core failure into exit 1. A probe with a shell syntax error recorded `failed`.
- **Webhook dedupe race:** there is no `await` between the receipt read and write, and SQLite calls are synchronous.
- **Expired grants listed:** the store filters expired rows on every read (`connector/worker/store.ts`).
- **Low-stock count capped without notice:** the message says "first 20 shown; there may be more" (`connector/src/reports.ts`).
- **Tokens outliving client records:** grants last 7 days and client records 28 days.

## Inventory (31 active)

**Auth (10)**
1. Custom OAuth request: pending, then Shopify state, then code. TTLs are 600 s, 600 s and 120 s.
2. Access and refresh token pair: 3,600 s and 7 days, with rotation.
3. Custom grant: 7-day authorization with upstream refresh.
4. Client registration: 28 days.
5. Public pairing: waiting, review, processing, approved, completed.
6. Installation lifecycle barrier: `generation` and `revokedBefore`.
7. Offline token refresh chain, one per shop and generation.
8. Public grant.
9. Client-credentials token cache, with 60 s of clock skew.
10. Rate limits: the in-process limiter (60 s window, 30 requests, 10,000 keys) and the Worker's per-IP limit (30 per minute, weighted).

**Runtime (8)**
11. Stateless MCP request lifecycle.
12. Bearer gate.
13. Durable Object cleanup alarm.
14. Record row lifecycle: live, expired, deleted.
15. SecretStore open and closed.
16. Shopify read pipeline.
17. Pagination cursor.
18. Scope snapshot.

**Browser (8)**
19. Copy button.
20. Tab group.
21. Skill filter.
22. App Home reads, pairing and disconnect.
23. Pairing wait-page poller.
24. Hero canvas.
25. Sequence canvas.
26. Markdown parser modes.

**Scripts (5)**
27. Eval invocation record.
28. Frozen experiment.
29. Judge attempts.
30. CI stage results.
31. Skill and plugin packaging.

The Artifacts push script was a 32nd machine. It was removed in PR 76 along with the Cloudflare CI Worker.

## Gaps in test coverage

When this map was made, no test name covered these: custom `/authorize`, `/token` rotation, `/revoke`, the in-process rate limiter, App Home disconnect confirmation and `scripts/ci.sh`. The cleanup alarm now has a test (`sweepThenRearm`), and the Worker's weighted limit has a runtime test.
