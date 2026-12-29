# Instructions for Codex and other coding agents

This repository is **Shopify VA Toolkit**, a job-based skill system. It helps Shopify virtual assistants, freelancers, merchants, agencies, marketers, and developers do real assigned Shopify work in the right order. It complements Shopify Sidekick and existing Shopify integrations. It is not a new autonomous Shopify operator.

For skill and workflow changes, read the [product brief](docs/product-brief.md) and [job workflow design guide](docs/job-workflow-design.md).

## Canonical references
- [README](README.md): the existing 19-skill catalog and scope.
- [Shopify VA coordinator](skills/shopify-va/SKILL.md): mixed task intake, ownership, QA, and handoff.
- [Store operating lifecycle](skills/shopify-va/references/store-operating-lifecycle.md): canonical shared state model and role boundaries.
- [Task routing](skills/shopify-va/references/task-routing.md): canonical one-owner routing and escalation.
- [Skill writing guide](docs/skill-writing-guide.md): procedures, references, examples, evaluations.
- [Connector guide](docs/plugin-and-connector.md): actual implemented MCP capabilities and limits.

Never duplicate or replace the canonical lifecycle/routing map. Keep 19 skills unless a verified uncovered job requires another. Do not build a second set of parallel SOPs.

## Changing a Shopify workflow

- Identify the assignment, operator, client deliverable, scope and acceptance criteria. Use the existing owner skill, relevant references and tests. Add a contributor only for a distinct decision.
- Fix the missing prerequisite, action, decision, exception, check or handoff where it belongs. Keep short tasks short. The lifecycle is a state model. Start at the earliest unresolved state that can change the outcome.
- Separate evidence, assumptions, unknowns, implementation, saved or live verification and business impact. Make dependencies, approval gates, optional steps and proof of completion explicit.
- For decision changes, follow [Contributing](CONTRIBUTING.md#meaningful-behavior-changes) and include a realistic case. Report the outcome, changes, checks, failures, untested behavior and any next action.

## Safety and truth
- Default to read-only. A skill or tool connection is not authorization for live edits.
- Never publish, refund, change prices/inventory/budgets, send messages, or modify live Shopify state without explicit scope, appropriate tools, and permissions.
- The no-login MCP provides guidance only. Private store reads require an authorized connection to the right store. Neither MCP profile can write. Verify availability before claiming a hosted connection works.
- Shopify Sidekick and official integrations may be complementary but must be connected and verified before use.
- Never commit credentials, secret tokens, payment data, or unnecessary customer information.
- A build/test, draft, or successful save is not proof of a live verified change or business impact.

## Validation
Run the checks relevant to the change from the repository root. For example, use `./scripts/validate-repository.sh` for skill structure or `CI_STAGES="core plugin" bash scripts/ci.sh` for packaging and plugin checks. The core stage already runs Python tests, validation, worked examples and evidence checks.

Before pushing or opening a PR, run `bash scripts/ci.sh` once on the final revision. Report each stage, including skips and partial results. CI runs locally. Do not add GitHub Actions workflows.

Every push to `main`, including a merge, triggers production builds for both Workers. Get the owner's approval first and follow the [release steps](docs/artifacts-deploy.md#release-steps). All stages must pass for a release. Workers Builds reruns the connector typecheck and tests before deployment.

A workflow evaluation should cover correct skill routing, dependencies, blockers, missing evidence, approvals, QA, and terminal state. Keyword or heading presence alone is not enough.
