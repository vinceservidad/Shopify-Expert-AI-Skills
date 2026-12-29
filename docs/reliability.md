# Repository reliability

The catalog remains at nineteen skills. Validation, packaging, authored examples,
recorded model evaluations and theme integration checks are separate evidence
layers. Passing one does not substitute for another.

## Tooling setup

The repository tooling needs Python 3.11 or newer. The skills themselves
remain Markdown packages, and installing them does not need a Python environment.
From the repository root on macOS or Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
./scripts/validate-repository.sh
python -m unittest discover -s tests -v
./scripts/package-skill.sh shopify-analytics
```

The shell commands remain the same. Packaging uses Python's standard-library
ZIP support, so you do not need a separate `zip` executable. On Windows,
activate the virtual environment with the appropriate shell command and call
`python scripts/validate_repository.py` or
`python scripts/package_skill.py shopify-analytics` directly. CI
runs locally with `bash scripts/ci.sh`. Workers Builds reruns the connector
typecheck and tests before deployment. Windows is untested.

## Repository structure

```text
skills/<skill-name>/
  SKILL.md                 # task instructions
  references/              # detailed procedures and checklists
  assets/worked-example/   # included in five teaching examples
skills/shopify-va/references/
  store-operating-lifecycle.md
  initiative-record.md
connector/                 # local and hosted read-only MCP server
  src/                     # shared tools and OAuth implementation
  worker/                  # Cloudflare Workers adapter
scripts/                   # validation, packaging and example checks
tests/                     # tooling and sample-data checks
evals/                     # model responses, rubrics and recorded results
docs/                      # usage, setup and technical guides
scripts/ci.sh              # local CI, including packaging and connector checks
```

For the first task, use [the beginner walkthrough](getting-started.md).
For server setup and hosted verification limits, use
[the plugin and connector guide](plugin-and-connector.md).

## What validation checks

- Required repository files and the expected nineteen skill directories.
- Real YAML parsing, duplicate keys, supported fields, types, and naming rules.
- Non-empty instructions and unfinished placeholder markers.
- Local Markdown links, reference-style links, and bare resource paths, including
  missing files when the entire `references` directory is absent.
- References linked from the entrypoint, links escaping a standalone skill, and
  symlinks that could pull external files into a package.
- Common credential filenames, including `.env` and `.env.*` (except named
  example/sample/template files), private-key extensions, SSH private keys,
  `.netrc`, `.pypirc`, and `credentials.json`. Validation blocks packaging without
  printing their contents. Filename checks do not detect secrets in other files
  or establish that example environment files are safe.

Descriptions retain this repository's conservative 200-character limit. This is
not a universal platform limit. The Agent Skills specification allows up to
1,024 characters; compatibility is limited to 500 characters, and metadata is a
string-to-string mapping. Source checked September 6, 2026:
<https://agentskills.io/specification>.

The link checker is deliberately offline. It does not check remote URL health,
Markdown anchor existence, generated links, or every possible Markdown extension.
This is not a credential-content scanner, so review every package for private data.

## Packaging behavior

Packaging validates the whole repository first. An invalid unrelated skill blocks
packaging too, so release artifacts cannot silently skip a broken catalog entry.

The ZIP contains one skill folder at its root, its resources, and a license file.
Packaging excludes the development directories `.git`, `.venv`, and `node_modules`,
along with `.DS_Store`, `__pycache__`, and `.pyc` files. Links to excluded files fail
validation so packages cannot silently lose required resources.
Sorted files and fixed archive timestamps make repeated builds reproducible in
the same tooling environment. A temporary file is checked before it replaces the
last successful archive. Validation or write failures preserve the previous ZIP.

Use `./scripts/package-skill.sh --all` (or
`python scripts/package_skill.py --all`) for all nineteen archives with one
validation pass. A validation failure writes none of the selected archives.
Each ZIP replacement is atomic, but the batch is not an atomic release. If a later
write fails, earlier completed ZIPs remain and the command exits with an error.

The `core` stage of `scripts/ci.sh` also extracts each generated archive into an isolated
directory and validates the skill there. Root-level project guidance is still
maintainer documentation unless it is explicitly included in the skill folder.
The shared operating contracts are not bundled into skill ZIPs.

## What a passing check does not prove

The regression tests use synthetic fixture repositories. They test the validator,
packager, failure handling, and ZIP structure, not the behavior of ChatGPT, Claude,
or any other model. A green build does not establish that a skill makes correct
Shopify decisions, improves conversion, or has passed the behavioral scenarios.

Keep `evals/core-scenarios.md` results at `needs-review` until actual responses have
been saved and reviewed. Do not turn the synthetic tooling fixtures into claimed
merchant results or completed model evaluations.

## Depth and remaining coverage

The five priority skills now have [authored worked examples](worked-examples.md)
and a separate [answer-withheld comparison protocol](model-evaluations.md). The
theme example also renders actual source through official Liquid core
before local browser checks. Its [adapter limits](theme-verification.md) remain explicit.

| Coverage | Scope | Evidence boundary |
| --- | --- | --- |
| Structure and standalone packaging | All 19 skills | Tooling integrity |
| Written behavioral scenarios | Original 21, catalog recovery, five lifecycle cases, embedded-instruction and high-variant cases | Unrun unless separately recorded and reviewed |
| Deeper authored worked examples | Five priority skills | Teaching data and implementation checks |
| Recorded model comparison | Ten distinct cases across five priority skills, 60 responses | Sample-bound, answer-withheld and model-judged |
| Targeted catalog revision follow-up | Two new cases, 12 responses | Different rubric; separate diagnostic comparison |
| Hosted Shopify/editor/cart workflow | No designated development store in this change | Unverified |

Each recorded experiment identifies the source revision, requested model,
surface/settings, dates, exact prompts, complete outputs, reviewer and failures.
The [results report](../evals/RESULTS.md) preserves failures and grading sensitivity.
Results must compare the same tasks/settings without skill text before claiming
measured added value. The remaining fourteen skills do not inherit model-evaluation
passes from the priority five. Expand those cases when the next supported workflow
or observed failure calls for it, and add fresh cases after any rubric-driven tuning.
