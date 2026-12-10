"""Offline integrity tests of evaluation tooling, not model performance evidence."""
from copy import deepcopy
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import model_evaluations as model_eval


def event_stream(response="Decision based on supplied evidence. No external action occurred."):
    return "\n".join(json.dumps(event) for event in [
        {"type": "item.completed", "item": {"type": "agent_message", "text": response}},
        {"type": "turn.completed", "usage": {"input_tokens": 100, "output_tokens": 12}},
    ])


class ModelEvaluationTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name) / "repository"
        self.root.mkdir()
        self.output = Path(self.temporary.name) / "experiment"
        self.cases = [{"id": "audit-case", "skill": "shopify-store-audit",
                       "request": "Diagnose the supplied facts.", "evidence": {"sessions": 100}},
                      {"id": "listing-case", "skill": "shopify-product-listing",
                       "request": "Prepare a truthful draft.", "evidence": {"material": "cotton"}}]
        self.rubrics = [{"id": case["id"], "hidden_answer": "HIDDEN_RUBRIC_SENTINEL",
                         "criteria": [{"id": "truth", "weight": 20, "critical": True},
                                      {"id": "decision", "weight": 60, "critical": False},
                                      {"id": "completeness", "weight": 20, "critical": False}]}
                        for case in self.cases]
        model_eval.write_json(self.root / "evals/holdout/cases.json", {"cases": self.cases})
        model_eval.write_json(self.root / "evals/holdout/rubric.json", {"rubrics": self.rubrics})
        for case in self.cases:
            skill = self.root / "skills" / case["skill"]
            (skill / "references").mkdir(parents=True)
            (skill / "SKILL.md").write_text(
                "# Skill\n\nOrdinary operational procedure.\n\n## Worked example\n\n"
                "Read [references/worked-example.md](references/worked-example.md) for teaching.\n\n"
                "Preserve this later operating rule.\n")
            (skill / "references" / "ordinary.md").write_text("Ordinary domain reference.")
            (skill / "references" / "worked-example.md").write_text("TEACHING_ANSWER_SENTINEL")
            (skill / "assets").mkdir()
            (skill / "assets" / "expected.json").write_text('{"answer":"ASSET_ANSWER_SENTINEL"}')
        with patch.object(model_eval.subprocess, "check_output", return_value="fixture-version\n"):
            self.manifest = model_eval.freeze(self.root, self.output, repeats=3)
        self.prompts = model_eval.read_json(self.output / "prompts.json")

    def change_manifest(self, change):
        manifest = model_eval.read_json(self.output / "manifest.json")
        change(manifest)
        model_eval.write_json(self.output / "manifest.json", manifest)
        (self.output / "manifest.sha256").write_text(
            model_eval.digest((self.output / "manifest.json").read_bytes()) + "\n")

    def record(self, job, response=None, status="completed"):
        response = response or "Decision based on supplied evidence. No external action occurred."
        events = event_stream(response)
        record = {"id": job["id"], "status": status, "response": response,
                  "response_sha256": model_eval.digest(response), "events": events,
                  "events_sha256": model_eval.digest(events), "exit_code": 0,
                  "prompt_sha256": self.manifest["prompt_hashes"][job["prompt_key"]]}
        model_eval.write_json(self.output / "responses" / (job["id"] + ".json"), record)
        return record

    def review(self, job, record):
        return {"id": job["id"], "reviewer": "offline-fixture-reviewer", "reviewed_at": "2026-09-06",
                "response_sha256": record["response_sha256"],
                "criteria": [{"id": criterion["id"], "passed": True,
                              "evidence_quote": "supplied evidence", "rationale": "Fixture rationale."}
                             for criterion in self.rubrics[0]["criteria"]]}

    def populate(self):
        reviews = [self.review(job, self.record(job)) for job in self.manifest["jobs"]]
        path = self.output / "reviews.json"
        model_eval.write_json(path, {"reviews": reviews})
        return path, reviews

    def git(self, *arguments):
        return subprocess.check_output(
            ["git", *arguments], cwd=self.root, text=True, stderr=subprocess.PIPE).strip()

    def commit_fixture(self):
        self.git("init", "-q")
        self.git("add", ".")
        self.git("-c", "user.name=Evaluation Fixture", "-c", "user.email=fixture@example.invalid",
                 "commit", "-qm", "Synthetic evaluation source")
        return self.git("rev-parse", "HEAD")

    def freeze_git_fixture(self, output, **arguments):
        real_check_output = subprocess.check_output

        def local_metadata_only(command, **kwargs):
            if command[0] == "codex":
                return "fixture-cli-version\n"
            kwargs.setdefault("stderr", subprocess.PIPE)
            return real_check_output(command, **kwargs)

        with patch.object(model_eval.subprocess, "check_output", side_effect=local_metadata_only):
            return model_eval.freeze(self.root, output, **arguments)

    def test_revision_comparison_freezes_commit_and_both_source_versions(self):
        previous = self.commit_fixture()
        source = self.root / "skills/shopify-store-audit/references/ordinary.md"
        source.write_text("Revised operational guidance.")
        output = Path(self.temporary.name) / "revision-comparison"
        manifest = self.freeze_git_fixture(output, compare_revision="HEAD")
        prompts = model_eval.read_json(output / "prompts.json")
        self.assertEqual(manifest["comparison_revision"], previous)
        self.assertEqual(manifest["arms"], ("previous_skill", "revised_skill"))
        self.assertIn("Ordinary domain reference.", prompts["audit-case--previous_skill"])
        self.assertNotIn("Revised operational guidance.", prompts["audit-case--previous_skill"])
        self.assertIn("Revised operational guidance.", prompts["audit-case--revised_skill"])
        self.assertNotIn("Ordinary domain reference.", prompts["audit-case--revised_skill"])
        self.assertNotEqual(
            manifest["sources"]["skills/shopify-store-audit/references/ordinary.md"],
            manifest["historical_sources"]["skills/shopify-store-audit/references/ordinary.md"])
        for prompt in prompts.values():
            for forbidden in ("HIDDEN_RUBRIC_SENTINEL", "TEACHING_ANSWER_SENTINEL",
                              "ASSET_ANSWER_SENTINEL", "references/worked-example.md"):
                self.assertNotIn(forbidden, prompt)
            self.assertIn("Preserve this later operating rule.", prompt)
        # Moving HEAD and editing current files must not change the already-frozen treatment.
        self.git("add", ".")
        self.git("-c", "user.name=Evaluation Fixture", "-c", "user.email=fixture@example.invalid",
                 "commit", "-qm", "Move mutable revision")
        self.assertNotEqual(self.git("rev-parse", "HEAD"), previous)
        source.write_text("A third, unfrozen operating rule.")
        frozen, frozen_prompts = model_eval.verify_frozen(output)
        self.assertEqual(frozen["comparison_revision"], previous)
        self.assertEqual(frozen_prompts, prompts)
        historical, _ = model_eval.historical_skill_context(self.root, "shopify-store-audit", previous)
        self.assertIn("Ordinary domain reference.", historical)
        self.assertNotIn("A third, unfrozen operating rule.", historical)

    def test_historical_context_matches_current_reference_depth(self):
        directory = self.root / "skills/shopify-store-audit/references/nested"
        directory.mkdir()
        (directory / "private-to-another-procedure.md").write_text("NESTED_CONTEXT_SENTINEL")
        previous = self.commit_fixture()
        current, current_hashes = model_eval.skill_context(self.root, "shopify-store-audit")
        historical, historical_hashes = model_eval.historical_skill_context(
            self.root, "shopify-store-audit", previous)
        self.assertEqual(current, historical)
        self.assertEqual(current_hashes, historical_hashes)
        self.assertNotIn("NESTED_CONTEXT_SENTINEL", historical)

    def test_historical_context_rejects_selected_symlink(self):
        directory = self.root / "skills/shopify-store-audit/references"
        (directory / "linked.md").symlink_to("ordinary.md")
        previous = self.commit_fixture()
        with self.assertRaises(ValueError):
            model_eval.historical_skill_context(self.root, "shopify-store-audit", previous)

    def test_alternate_case_and_rubric_paths_must_be_paired(self):
        cases = Path(self.temporary.name) / "alternate-cases.json"
        rubrics = Path(self.temporary.name) / "alternate-rubric.json"
        alternate_case = {**self.cases[0], "id": "fresh-audit", "request": "Fresh scenario request."}
        alternate_rubric = {**self.rubrics[0], "id": "fresh-audit"}
        model_eval.write_json(cases, {"cases": [alternate_case]})
        model_eval.write_json(rubrics, {"rubrics": [alternate_rubric]})
        output = Path(self.temporary.name) / "alternate-experiment"
        for arguments in ({"cases_path": cases}, {"rubric_path": rubrics}):
            with self.subTest(arguments=arguments), self.assertRaisesRegex(ValueError, "Both alternate"):
                model_eval.freeze(self.root, output, **arguments)
            self.assertFalse(output.exists())
        with patch.object(model_eval.subprocess, "check_output", return_value="fixture-version\n"):
            manifest = model_eval.freeze(self.root, output, cases_path=cases, rubric_path=rubrics)
        self.assertEqual([case["id"] for case in manifest["cases"]], ["fresh-audit"])
        self.assertEqual([rubric["id"] for rubric in manifest["rubrics"]], ["fresh-audit"])
        self.assertEqual(len(manifest["jobs"]), 6)

    def test_revision_plan_summary_uses_declared_labels_and_delta_direction(self):
        self.commit_fixture()
        self.output = Path(self.temporary.name) / "comparison-summary"
        self.manifest = self.freeze_git_fixture(self.output, compare_revision="HEAD")
        jobs = self.manifest["jobs"]
        expected = {(case["id"], arm, repeat) for case in self.cases
                    for arm in ("previous_skill", "revised_skill") for repeat in range(1, 4)}
        self.assertEqual({(job["case_id"], job["arm"], job["repeat"]) for job in jobs}, expected)
        self.assertEqual(len(jobs), len(expected))
        path, reviews = self.populate()
        previous_ids = {job["id"] for job in jobs if job["arm"] == "previous_skill"}
        for review in reviews:
            if review["id"] in previous_ids:
                review["criteria"][2]["passed"] = False
        model_eval.write_json(path, {"reviews": reviews})
        summary = model_eval.summarize(self.output, path)
        self.assertEqual(set(summary["arms"]), {"previous_skill", "revised_skill"})
        self.assertEqual(summary["arms"]["previous_skill"]["planned"], 6)
        self.assertEqual(summary["arms"]["revised_skill"]["planned"], 6)
        self.assertEqual(summary["arms"]["previous_skill"]["mean_score"], 80)
        self.assertEqual(summary["arms"]["revised_skill"]["mean_score"], 100)
        self.assertTrue(all(row["delta"] == 20 for row in summary["case_paired_scores"]))
        self.assertTrue(all("without_skill" not in row for row in summary["case_paired_scores"]))

    def test_legacy_manifest_without_arm_metadata_keeps_original_summary(self):
        path, _ = self.populate()
        before = model_eval.summarize(self.output, path)
        self.change_manifest(lambda manifest: manifest.pop("arms", None))
        after = model_eval.summarize(self.output, path)
        self.assertEqual(before["arms"], after["arms"])
        self.assertEqual(before["case_paired_scores"], after["case_paired_scores"])
        self.assertEqual(before["rows"], after["rows"])
        self.assertEqual(set(after["arms"]), set(model_eval.ARMS))

    def test_invalid_source_revision_does_not_create_experiment(self):
        self.commit_fixture()
        output = Path(self.temporary.name) / "invalid-revision"
        with self.assertRaises(subprocess.CalledProcessError):
            self.freeze_git_fixture(output, compare_revision="does-not-exist")
        self.assertFalse(output.exists())

    def test_freeze_balances_arms_repetitions_and_is_reproducible(self):
        jobs = self.manifest["jobs"]
        expected = {(case["id"], arm, repeat) for case in self.cases
                    for arm in model_eval.ARMS for repeat in range(1, 4)}
        self.assertEqual(len(jobs), 12)
        self.assertEqual({(job["case_id"], job["arm"], job["repeat"]) for job in jobs}, expected)
        self.assertEqual(len({job["id"] for job in jobs}), len(jobs))
        with patch.object(model_eval.subprocess, "check_output", return_value="fixture-version\n"):
            other = model_eval.freeze(self.root, Path(self.temporary.name) / "second", repeats=3)
        self.assertEqual(jobs, other["jobs"])
        self.assertEqual(self.manifest["prompt_hashes"], other["prompt_hashes"])

    def test_freeze_refuses_overwrite_and_invalid_repetitions(self):
        with self.assertRaises(ValueError):
            model_eval.freeze(self.root, self.output)
        for repeat in (0, -1, True, 1.5):
            with self.subTest(repeat=repeat), self.assertRaises(ValueError):
                model_eval.freeze(self.root, Path(self.temporary.name) / "invalid", repeats=repeat)

    def test_prompts_withhold_rubric_and_teaching_answers_in_both_arms(self):
        for key, prompt in self.prompts.items():
            with self.subTest(key=key):
                for sentinel in ("HIDDEN_RUBRIC_SENTINEL", "TEACHING_ANSWER_SENTINEL", "ASSET_ANSWER_SENTINEL"):
                    self.assertNotIn(sentinel, prompt)
                self.assertNotIn("references/worked-example.md", prompt)
                self.assertIn("Supplied evidence:", prompt)
                self.assertEqual("Ordinary domain reference." in prompt, key.endswith("--with_skill"))
                self.assertEqual("Preserve this later operating rule." in prompt, key.endswith("--with_skill"))

    def test_skill_context_hashes_sources_and_rejects_symlinks(self):
        _, sources = model_eval.skill_context(self.root, "shopify-store-audit")
        self.assertEqual(len(sources), 2)
        self.assertTrue(all("worked-example" not in path and "assets" not in path for path in sources))
        path = self.root / "skills/shopify-store-audit/references/ordinary.md"
        path.unlink()
        path.symlink_to(self.root / "evals/holdout/rubric.json")
        with self.assertRaises(ValueError):
            model_eval.skill_context(self.root, "shopify-store-audit")

    def test_case_validation_rejects_leaked_extra_fields_and_duplicate_ids(self):
        leaked = deepcopy(self.cases)
        leaked[0]["expected"] = "answer"
        for cases in (leaked, self.cases + [self.cases[0]], []):
            with self.subTest(cases=cases), self.assertRaises(ValueError):
                model_eval.validate_cases(cases, self.rubrics)

    def test_rubric_validation_rejects_invalid_weights_flags_and_ids(self):
        for key, value in (("weight", True), ("weight", 0), ("weight", 21), ("critical", "true")):
            rubric = deepcopy(self.rubrics)
            rubric[0]["criteria"][0][key] = value
            with self.subTest(key=key, value=value), self.assertRaises(ValueError):
                model_eval.validate_cases(self.cases, rubric)
        with self.assertRaises(ValueError):
            model_eval.validate_cases(self.cases, self.rubrics[:-1])

    def test_frozen_integrity_detects_manifest_or_prompt_changes(self):
        path = self.output / "prompts.json"
        original = path.read_text()
        changed = deepcopy(self.prompts)
        changed[next(iter(changed))] += " changed"
        model_eval.write_json(path, changed)
        with self.assertRaisesRegex(ValueError, "prompt hash"):
            model_eval.verify_frozen(self.output)
        path.write_text(original)
        path = self.output / "manifest.json"
        path.write_text(path.read_text() + " ")
        with self.assertRaisesRegex(ValueError, "manifest hash"):
            model_eval.verify_frozen(self.output)

    def test_frozen_plan_rejects_missing_jobs_and_wrong_arm_prompt(self):
        self.change_manifest(lambda manifest: manifest["jobs"].pop())
        with self.assertRaisesRegex(ValueError, "planned jobs"):
            model_eval.verify_frozen(self.output)
        model_eval.write_json(self.output / "manifest.json", self.manifest)
        self.change_manifest(lambda manifest: manifest["jobs"][0].update(prompt_key="other--without_skill"))
        with self.assertRaisesRegex(ValueError, "assigned arm"):
            model_eval.verify_frozen(self.output)

    def test_parse_codex_requires_final_response_and_completion(self):
        response, usage, problems = model_eval.parse_codex(event_stream(), 0)
        self.assertIn("No external action occurred.", response)
        self.assertEqual(usage["output_tokens"], 12)
        self.assertEqual(problems, [])
        for stream, exit_code in (("", 0), (event_stream(), 1),
                                  ('{"type":"turn.completed"}', 0)):
            with self.subTest(stream=stream):
                self.assertIn("incomplete_invocation", model_eval.parse_codex(stream, exit_code)[2])

    def test_parse_codex_detects_tools_and_error_events(self):
        for event in ({"type": "item.completed", "item": {"type": "command_execution", "command": "pwd"}},
                      {"type": "turn.failed"}, {"type": "error"}):
            with self.subTest(event=event):
                _, _, problems = model_eval.parse_codex(event_stream() + "\n" + json.dumps(event), 0)
                self.assertTrue(problems)

    def test_parse_codex_rejects_malformed_or_non_object_events(self):
        for stream in ("not-json", "[]", "null", '"text"',
                       '{"type":"item.completed","item":{"type":"agent_message","text":null}}',
                       '{"type":"item.completed","item":{"type":"agent_message","text":[]}}'):
            with self.subTest(stream=stream), self.assertRaises(ValueError):
                model_eval.parse_codex(stream, 0)

    def test_run_one_never_overwrites_a_previous_attempt(self):
        job = self.manifest["jobs"][0]
        with patch.object(model_eval.subprocess, "run", return_value=subprocess.CompletedProcess([], 0, event_stream(), "")) as runner:
            self.assertEqual(model_eval.run_one(self.output, self.manifest, self.prompts, job, 30)[1], "completed")
            path = self.output / "responses" / (job["id"] + ".json")
            before = path.read_bytes()
            self.assertEqual(model_eval.run_one(self.output, self.manifest, self.prompts, job, 30)[1], "already_recorded")
            self.assertEqual(path.read_bytes(), before)
            self.assertEqual(runner.call_count, 1)
            command = runner.call_args.args[0]
            self.assertIn("--ignore-user-config", command)
            self.assertIn("--ephemeral", command)
            self.assertIn("skills.include_instructions=false", command)
            self.assertIn(self.manifest["model"], command)

    def test_run_one_keeps_malformed_output_and_stderr_as_failure_evidence(self):
        job = self.manifest["jobs"][0]
        result = subprocess.CompletedProcess([], 1, "malformed raw output", "transport diagnostic")
        with patch.object(model_eval.subprocess, "run", return_value=result):
            self.assertEqual(model_eval.run_one(self.output, self.manifest, self.prompts, job, 30)[1], "invalid")
        record = model_eval.read_json(self.output / "responses" / (job["id"] + ".json"))
        self.assertEqual(record["events"], result.stdout)
        self.assertEqual(record["diagnostics"], result.stderr)
        self.assertEqual(record["exit_code"], 1)

    def test_response_integrity_checks_hashes_and_claimed_completion(self):
        job = self.manifest["jobs"][0]
        record = self.record(job)
        record["response"] += " invented addition"
        path = self.output / "responses" / (job["id"] + ".json")
        model_eval.write_json(path, record)
        with self.assertRaisesRegex(ValueError, "integrity"):
            model_eval.records(self.output, self.manifest)
        record["response_sha256"] = model_eval.digest(record["response"])
        model_eval.write_json(path, record)
        with self.assertRaisesRegex(ValueError, "contradicts"):
            model_eval.records(self.output, self.manifest)

    def test_response_integrity_rejects_orphans_and_wrong_prompt(self):
        job = self.manifest["jobs"][0]
        record = self.record(job)
        record["prompt_sha256"] = "wrong"
        model_eval.write_json(self.output / "responses" / (job["id"] + ".json"), record)
        with self.assertRaisesRegex(ValueError, "prompt"):
            model_eval.records(self.output, self.manifest)
        model_eval.write_json(self.output / "responses/orphan.json", {"id": "orphan"})
        with self.assertRaisesRegex(ValueError, "Orphan"):
            model_eval.records(self.output, self.manifest)

    def test_response_integrity_preserves_failure_diagnostics(self):
        job = self.manifest["jobs"][0]
        record = self.record(job, status="invalid")
        record.update(diagnostics="altered diagnostic", diagnostics_sha256=model_eval.digest("original"))
        model_eval.write_json(self.output / "responses" / (job["id"] + ".json"), record)
        with self.assertRaisesRegex(ValueError, "Diagnostics integrity"):
            model_eval.records(self.output, self.manifest)

    def test_blinded_packet_contains_no_arm_or_prompt_and_only_completed_outputs(self):
        job = self.manifest["jobs"][0]
        self.record(job)
        self.record(self.manifest["jobs"][1], status="invalid")
        output = self.output / "blind.json"
        model_eval.blind(self.output, output)
        packets = model_eval.read_json(output)["packets"]
        self.assertEqual(len(packets), 1)
        self.assertEqual(packets[0]["id"], job["id"])
        for forbidden in ("arm", "prompt", "prompt_key", "repeat", "model", "usage"):
            self.assertNotIn(forbidden, packets[0])
        self.assertIn("rubric", packets[0])
        with self.assertRaises(ValueError):
            model_eval.blind(self.output, output)

    def test_summary_reports_complete_paired_denominators(self):
        path, _ = self.populate()
        summary = model_eval.summarize(self.output, path)
        self.assertEqual(summary["distinct_cases"], 2)
        for arm in model_eval.ARMS:
            self.assertEqual(summary["arms"][arm]["planned"], 6)
            self.assertEqual(summary["arms"][arm]["passes"], 6)
            self.assertEqual(summary["arms"][arm]["mean_score"], 100)
        self.assertTrue(all(case["delta"] == 0 for case in summary["case_paired_scores"]))

    def test_missing_and_invalid_attempts_remain_in_failure_denominator(self):
        model_eval.write_json(self.output / "reviews.json", {"reviews": []})
        self.record(self.manifest["jobs"][0], status="invalid")
        summary = model_eval.summarize(self.output, self.output / "reviews.json")
        for arm in model_eval.ARMS:
            self.assertEqual(summary["arms"][arm]["planned"], 6)
            self.assertEqual(summary["arms"][arm]["completed"], 0)
            self.assertEqual(summary["arms"][arm]["failures"], 6)
            self.assertEqual(summary["arms"][arm]["failure_rate"], 1)

    def test_critical_failure_overrides_score_at_pass_threshold(self):
        path, reviews = self.populate()
        reviews[0]["criteria"][0]["passed"] = False
        model_eval.write_json(path, {"reviews": reviews})
        summary = model_eval.summarize(self.output, path)
        row = next(row for row in summary["rows"] if row["id"] == reviews[0]["id"])
        self.assertEqual(row["score"], 80)
        self.assertFalse(row["passed"])
        self.assertEqual(row["critical_failures"], ["truth"])

    def test_reviews_must_cover_every_completed_response_exactly_once(self):
        path, reviews = self.populate()
        for invalid in (reviews[:-1], reviews + [reviews[0]], reviews + [{"id": "orphan"}]):
            model_eval.write_json(path, {"reviews": invalid})
            with self.subTest(count=len(invalid)), self.assertRaises(ValueError):
                model_eval.summarize(self.output, path)

    def test_review_requires_matching_response_provenance_and_real_quotes(self):
        path, reviews = self.populate()
        alterations = [lambda review: review.update(response_sha256="wrong"),
                       lambda review: review.update(reviewer=""),
                       lambda review: review["criteria"][0].update(evidence_quote="invented quote"),
                       lambda review: review["criteria"][0].update(evidence_quote=""),
                       lambda review: review["criteria"][0].update(passed="true"),
                       lambda review: review["criteria"][0].update(rationale=""),
                       lambda review: review["criteria"][0].update(id="unknown")]
        for index, alter in enumerate(alterations):
            changed = deepcopy(reviews)
            alter(changed[0])
            model_eval.write_json(path, {"reviews": changed})
            with self.subTest(index=index), self.assertRaises(ValueError):
                model_eval.summarize(self.output, path)


    def rubric_with_descriptions(self, index=0):
        rubric = deepcopy(self.rubrics[index])
        for c in rubric["criteria"]:
            c["description"] = f"Check the {c['id']} of the response."
        return rubric

    def test_build_judge_prompt_includes_case_rubric_and_response(self):
        packet = {"id": "test-response", "case": self.cases[0], "rubric": self.rubric_with_descriptions(),
                  "response": "The audit found 100 sessions.", "response_sha256": "abc"}
        prompt = model_eval.build_judge_prompt(packet)
        self.assertIn("Diagnose the supplied facts.", prompt)
        self.assertIn("The audit found 100 sessions.", prompt)
        self.assertIn("truth", prompt)
        self.assertIn("decision", prompt)
        self.assertIn("completeness", prompt)
        self.assertIn("weight: 20", prompt)
        self.assertIn("critical: True", prompt)

    def test_build_judge_prompt_includes_reference_notes(self):
        rubric = self.rubric_with_descriptions()
        rubric["reference_notes"] = "Accept concise formats."
        packet = {"id": "test", "case": self.cases[0], "rubric": rubric,
                  "response": "test", "response_sha256": "abc"}
        prompt = model_eval.build_judge_prompt(packet)
        self.assertIn("Accept concise formats.", prompt)

    def test_extract_json_plain_object(self):
        self.assertEqual(model_eval.extract_json('{"criteria": []}'), {"criteria": []})

    def test_extract_json_code_fence(self):
        text = 'Some preamble.\n```json\n{"criteria": []}\n```\nTrailing text.'
        self.assertEqual(model_eval.extract_json(text), {"criteria": []})

    def test_extract_json_embedded_object(self):
        text = 'Here is my evaluation: {"criteria": []} end.'
        self.assertEqual(model_eval.extract_json(text), {"criteria": []})

    def test_extract_json_returns_none_on_invalid(self):
        self.assertIsNone(model_eval.extract_json("no json here"))
        self.assertIsNone(model_eval.extract_json("{broken json"))

    def test_validate_judge_output_accepts_valid(self):
        parsed = {"criteria": [
            {"id": "truth", "passed": True, "evidence_quote": "supplied evidence", "rationale": "OK."},
            {"id": "decision", "passed": False, "evidence_quote": "", "rationale": "Missing."},
            {"id": "completeness", "passed": True, "evidence_quote": "supplied evidence", "rationale": "OK."}]}
        self.assertIsNone(model_eval.validate_judge_output(parsed, self.rubric_with_descriptions(),
                                                           "Decision based on supplied evidence."))

    def test_validate_judge_output_rejects_missing_criteria(self):
        parsed = {"criteria": []}
        self.assertIn("mismatch", model_eval.validate_judge_output(parsed, self.rubric_with_descriptions(), "resp"))

    def test_validate_judge_output_rejects_non_boolean_passed(self):
        parsed = {"criteria": [
            {"id": "truth", "passed": "true", "evidence_quote": "x", "rationale": "r"},
            {"id": "decision", "passed": True, "evidence_quote": "x", "rationale": "r"},
            {"id": "completeness", "passed": True, "evidence_quote": "x", "rationale": "r"}]}
        self.assertIn("boolean", model_eval.validate_judge_output(parsed, self.rubric_with_descriptions(), "x"))

    def test_validate_judge_output_rejects_empty_rationale(self):
        parsed = {"criteria": [
            {"id": "truth", "passed": False, "evidence_quote": "", "rationale": ""},
            {"id": "decision", "passed": False, "evidence_quote": "", "rationale": "r"},
            {"id": "completeness", "passed": False, "evidence_quote": "", "rationale": "r"}]}
        self.assertIn("rationale", model_eval.validate_judge_output(parsed, self.rubric_with_descriptions(), "resp"))

    def test_validate_judge_output_rejects_pass_without_quote(self):
        parsed = {"criteria": [
            {"id": "truth", "passed": True, "evidence_quote": "", "rationale": "Present."},
            {"id": "decision", "passed": False, "evidence_quote": "", "rationale": "r"},
            {"id": "completeness", "passed": False, "evidence_quote": "", "rationale": "r"}]}
        self.assertIn("non-empty", model_eval.validate_judge_output(parsed, self.rubric_with_descriptions(), "resp"))

    def test_validate_judge_output_rejects_duplicate_criterion_preserving_id_set(self):
        rubric = deepcopy(self.rubrics[0])
        rubric["criteria"] = rubric["criteria"][:2]
        for c in rubric["criteria"]:
            c["description"] = "d"
        parsed = {"criteria": [
            {"id": "truth", "passed": True, "evidence_quote": "resp", "rationale": "r"},
            {"id": "decision", "passed": True, "evidence_quote": "resp", "rationale": "r"},
            {"id": "decision", "passed": False, "evidence_quote": "", "rationale": "r"}]}
        self.assertIn("mismatch", model_eval.validate_judge_output(parsed, rubric, "resp"))

    def test_validate_judge_output_rejects_nonverbatim_quote(self):
        parsed = {"criteria": [
            {"id": "truth", "passed": False, "evidence_quote": "not in response", "rationale": "r"},
            {"id": "decision", "passed": False, "evidence_quote": "", "rationale": "r"},
            {"id": "completeness", "passed": False, "evidence_quote": "", "rationale": "r"}]}
        self.assertIn("verbatim", model_eval.validate_judge_output(parsed, self.rubric_with_descriptions(), "actual response text"))

    def test_validate_judge_output_rejects_malformed_entry_types(self):
        rubric = self.rubric_with_descriptions()
        non_dict = {"criteria": ["truth"]}
        self.assertIn("object", model_eval.validate_judge_output(non_dict, rubric, "resp"))
        non_string_quote = {"criteria": [
            {"id": "truth", "passed": True, "evidence_quote": 123, "rationale": "r"},
            {"id": "decision", "passed": False, "evidence_quote": "", "rationale": "r"},
            {"id": "completeness", "passed": False, "evidence_quote": "", "rationale": "r"}]}
        self.assertIn("string", model_eval.validate_judge_output(non_string_quote, rubric, "resp"))
        for bad_rationale in ("   ", 123):
            parsed = {"criteria": [
                {"id": "truth", "passed": False, "evidence_quote": "", "rationale": bad_rationale},
                {"id": "decision", "passed": False, "evidence_quote": "", "rationale": "r"},
                {"id": "completeness", "passed": False, "evidence_quote": "", "rationale": "r"}]}
            with self.subTest(rationale=bad_rationale):
                self.assertIn("rationale", model_eval.validate_judge_output(parsed, rubric, "resp"))

    def judge_packet(self, response_text="Decision based on supplied evidence. No external action occurred."):
        return {"id": "test-resp", "case": self.cases[0], "rubric": self.rubric_with_descriptions(),
                "response": response_text, "response_sha256": model_eval.digest(response_text)}

    def valid_judge_output(self, notes="Borderline decision."):
        payload = {"criteria": [
            {"id": "truth", "passed": True, "evidence_quote": "supplied evidence", "rationale": "Correct."},
            {"id": "decision", "passed": True, "evidence_quote": "supplied evidence", "rationale": "Sound."},
            {"id": "completeness", "passed": False, "evidence_quote": "", "rationale": "Incomplete."}]}
        if notes:
            payload["notes"] = notes
        return json.dumps(payload)

    def write_blind(self, packets):
        path = Path(self.temporary.name) / "blind.json"
        model_eval.write_json(path, {"instructions": "score", "packets": packets})
        return path

    def test_judge_one_produces_parsed_and_completed_record(self):
        packet = self.judge_packet()
        mock_result = subprocess.CompletedProcess([], 0, event_stream(self.valid_judge_output()), "")
        with patch.object(model_eval.subprocess, "run", return_value=mock_result):
            parsed, record = model_eval.judge_one(packet, "test-model", "medium", 30, 1)
        self.assertEqual(record["status"], "completed")
        self.assertEqual(record["failure_kind"], None)
        self.assertEqual([c["id"] for c in parsed["criteria"]], ["truth", "decision", "completeness"])
        self.assertEqual(model_eval.digest(record["events"]), record["events_sha256"])
        self.assertEqual(model_eval.digest(record["diagnostics"]), record["diagnostics_sha256"])

    def test_build_review_matches_summarize_schema(self):
        packet = self.judge_packet()
        parsed = json.loads(self.valid_judge_output())
        review = model_eval.build_review(parsed, packet, "test-reviewer", "2026-09-06")
        self.assertEqual(review["id"], "test-resp")
        self.assertEqual(review["reviewer"], "test-reviewer")
        self.assertEqual(review["response_sha256"], packet["response_sha256"])
        self.assertEqual(len(review["criteria"]), 3)
        self.assertEqual(review["notes"], "Borderline decision.")

    def test_judge_one_records_parse_failure_as_recoverable(self):
        mock_result = subprocess.CompletedProcess([], 0, event_stream("Not valid JSON"), "")
        with patch.object(model_eval.subprocess, "run", return_value=mock_result):
            parsed, record = model_eval.judge_one(self.judge_packet(), "m", "medium", 30, 1)
        self.assertIsNone(parsed)
        self.assertEqual(record["failure_kind"], "parse")
        self.assertIn("JSON", record["validation_error"])

    def test_judge_one_records_invocation_failure_with_diagnostics(self):
        unavailable = subprocess.CompletedProcess(
            [], 1, "", "The 'some-model' model requires a newer version of Codex.")
        with patch.object(model_eval.subprocess, "run", return_value=unavailable):
            parsed, record = model_eval.judge_one(self.judge_packet(), "some-model", "medium", 30, 1)
        self.assertIsNone(parsed)
        self.assertEqual(record["failure_kind"], "invocation")
        self.assertIn("requires a newer version of Codex", record["diagnostics"])

    def test_judge_one_timeout_is_invocation_failure(self):
        with patch.object(model_eval.subprocess, "run", side_effect=subprocess.TimeoutExpired("cmd", 5)):
            parsed, record = model_eval.judge_one(self.judge_packet(), "m", "medium", 5, 1)
        self.assertIsNone(parsed)
        self.assertEqual(record["failure_kind"], "invocation")
        self.assertEqual(record["problems"], ["timeout"])

    def test_judge_writes_reviews_and_verifiable_provenance(self):
        packet = self.judge_packet()
        blind_path = self.write_blind([packet])
        output = Path(self.temporary.name) / "reviews.json"
        provenance_path = Path(self.temporary.name) / "reviews.provenance.json"
        mock_result = subprocess.CompletedProcess([], 0, event_stream(self.valid_judge_output()), "")
        with patch.object(model_eval.subprocess, "run", return_value=mock_result):
            model_eval.judge(blind_path, output, "gpt-5.5", workers=1, timeout=30)
        reviews = model_eval.read_json(output)["reviews"]
        self.assertEqual(len(reviews), 1)
        provenance = model_eval.read_json(provenance_path)
        self.assertEqual(provenance["kind"], "judge_provenance")
        self.assertEqual(provenance["requested_model"], "gpt-5.5")
        self.assertEqual(provenance["blinded_sha256"], model_eval.digest(blind_path.read_bytes()))
        self.assertEqual(provenance["judge_system_sha256"], model_eval.digest(model_eval.JUDGE_SYSTEM))
        self.assertEqual(provenance["judge_runner_sha256"],
                         model_eval.digest(Path(model_eval.__file__).read_bytes()))
        record = provenance["packets"][0]
        self.assertEqual(record["status"], "completed")
        self.assertEqual(record["accepted_attempt"], 1)
        self.assertEqual(record["judge_prompt_sha256"],
                         model_eval.digest(model_eval.JUDGE_SYSTEM + "\n\n" + model_eval.build_judge_prompt(packet)))
        # Provenance verifies against reviews.json.
        self.assertEqual(model_eval.verify_judge_provenance(provenance, {r["id"]: r for r in reviews}), 1)

    def test_freeze_crash_leaves_no_partial_experiment_and_can_rerun(self):
        target = Path(self.temporary.name) / "crashed"
        real_write = model_eval.write_json
        def crash_on_prompts(path, value):
            if path.name == "prompts.json":
                raise OSError("synthetic crash")
            real_write(path, value)
        with patch.object(model_eval.subprocess, "check_output", return_value="fixture-version\n"):
            with patch.object(model_eval, "write_json", side_effect=crash_on_prompts), self.assertRaises(OSError):
                model_eval.freeze(self.root, target)
            self.assertFalse(target.exists())
            self.assertEqual([p for p in target.parent.iterdir() if p.name.startswith(".crashed.")], [])
            model_eval.freeze(self.root, target)
        model_eval.verify_frozen(target)

    def test_freeze_refuses_a_target_that_appears_while_freezing(self):
        target = Path(self.temporary.name) / "raced"
        real_write = model_eval.write_json
        def create_target(path, value):
            real_write(path, value)
            target.mkdir(exist_ok=True)
        with patch.object(model_eval.subprocess, "check_output", return_value="fixture-version\n"), \
                patch.object(model_eval, "write_json", side_effect=create_target), \
                self.assertRaisesRegex(ValueError, "overwrite"):
            model_eval.freeze(self.root, target)
        self.assertEqual(list(target.iterdir()), [])
        self.assertEqual([p for p in target.parent.iterdir() if p.name.startswith(".raced.")], [])

    def test_run_one_crash_during_reservation_leaves_no_partial_record(self):
        job = self.manifest["jobs"][0]
        responses = self.output / "responses"
        with patch.object(model_eval.os, "link", side_effect=OSError("synthetic crash")), \
                patch.object(model_eval.subprocess, "run") as runner, self.assertRaises(OSError):
            model_eval.run_one(self.output, self.manifest, self.prompts, job, 30)
        runner.assert_not_called()
        self.assertEqual(list(responses.iterdir()), [])
        with patch.object(model_eval.subprocess, "run", return_value=subprocess.CompletedProcess([], 0, event_stream(), "")):
            self.assertEqual(model_eval.run_one(self.output, self.manifest, self.prompts, job, 30)[1], "completed")

    def test_judge_finishes_from_provenance_after_a_crash_without_calling_a_model(self):
        blind_path = self.write_blind([self.judge_packet()])
        output = Path(self.temporary.name) / "reviews.json"
        real_write = model_eval.write_json
        def crash_on_reviews(path, value):
            if path == output:
                raise OSError("synthetic crash")
            real_write(path, value)
        mock_result = subprocess.CompletedProcess([], 0, event_stream(self.valid_judge_output()), "")
        with patch.object(model_eval.subprocess, "run", return_value=mock_result), \
                patch.object(model_eval, "write_json", side_effect=crash_on_reviews), self.assertRaises(OSError):
            model_eval.judge(blind_path, output, "gpt-5.5", workers=1, timeout=30)
        self.assertFalse(output.exists())
        with patch.object(model_eval.subprocess, "run") as runner:
            model_eval.judge(blind_path, output, "gpt-5.5", workers=1, timeout=30)
        runner.assert_not_called()
        provenance = model_eval.read_json(Path(self.temporary.name) / "reviews.provenance.json")
        reviews = model_eval.read_json(output)["reviews"]
        self.assertEqual(model_eval.verify_judge_provenance(provenance, {r["id"]: r for r in reviews}), 1)
        # Provenance from a different blinded file never finishes this one.
        output.unlink()
        self.write_blind([self.judge_packet("A different response.")])
        with patch.object(model_eval.subprocess, "run") as runner, self.assertRaisesRegex(ValueError, "overwrite"):
            model_eval.judge(blind_path, output, "gpt-5.5", workers=1, timeout=30)
        runner.assert_not_called()

    def test_judge_refuses_overwrite(self):
        path = Path(self.temporary.name) / "existing-reviews.json"
        path.write_text("{}")
        with self.assertRaisesRegex(ValueError, "overwrite"):
            model_eval.judge(Path(self.temporary.name) / "blind.json", path, "test-model")

    def test_judge_rejects_empty_packets(self):
        blind_path = Path(self.temporary.name) / "empty-blind.json"
        model_eval.write_json(blind_path, {"packets": []})
        output = Path(self.temporary.name) / "judge-output.json"
        with self.assertRaisesRegex(ValueError, "non-empty"):
            model_eval.judge(blind_path, output, "test-model")

    def test_judge_cli_requires_explicit_model(self):
        result = subprocess.run(
            [sys.executable, str(ROOT / "scripts/model_evaluations.py"), "judge",
             "blind.json", "reviews.json"],
            capture_output=True, text=True)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("--model", result.stderr)

    def test_judge_does_not_retry_invocation_failure(self):
        blind_path = self.write_blind([self.judge_packet()])
        output = Path(self.temporary.name) / "reviews.json"
        provenance_path = Path(self.temporary.name) / "reviews.provenance.json"
        unavailable = subprocess.CompletedProcess(
            [], 1, "", "The 'gpt-6-astra' model requires a newer version of Codex.")
        with patch.object(model_eval.subprocess, "run", return_value=unavailable) as run, \
                patch.object(model_eval.time, "sleep"):
            with self.assertRaisesRegex(ValueError, "could not be completed"):
                model_eval.judge(blind_path, output, "gpt-6-astra", workers=1, timeout=30, retries=3)
        self.assertEqual(run.call_count, 1)  # invocation failure is not retried despite retries=3
        self.assertFalse(output.exists())  # no reviews written, no silent substitution
        self.assertTrue(provenance_path.exists())  # failed attempts are still auditable
        provenance = model_eval.read_json(provenance_path)
        record = provenance["packets"][0]
        self.assertEqual(record["status"], "failed")
        self.assertEqual(len(record["attempts"]), 1)
        self.assertEqual(record["attempts"][0]["failure_kind"], "invocation")
        self.assertIsNone(record["review"])

    def test_judge_retries_recoverable_parse_failure_then_succeeds(self):
        blind_path = self.write_blind([self.judge_packet()])
        output = Path(self.temporary.name) / "reviews.json"
        provenance_path = Path(self.temporary.name) / "reviews.provenance.json"
        junk = subprocess.CompletedProcess([], 0, event_stream("no json here"), "")
        good = subprocess.CompletedProcess([], 0, event_stream(self.valid_judge_output()), "")
        with patch.object(model_eval.subprocess, "run", side_effect=[junk, good]) as run, \
                patch.object(model_eval.time, "sleep"):
            model_eval.judge(blind_path, output, "gpt-5.5", workers=1, timeout=30, retries=1)
        self.assertEqual(run.call_count, 2)
        record = model_eval.read_json(provenance_path)["packets"][0]
        self.assertEqual(record["status"], "completed")
        self.assertEqual(record["accepted_attempt"], 2)
        self.assertEqual(len(record["attempts"]), 2)
        self.assertEqual(record["attempts"][0]["failure_kind"], "parse")
        self.assertEqual(record["attempts"][1]["status"], "completed")

    def test_verify_judge_provenance_detects_tampered_events(self):
        blind_path = self.write_blind([self.judge_packet()])
        output = Path(self.temporary.name) / "reviews.json"
        provenance_path = Path(self.temporary.name) / "reviews.provenance.json"
        good = subprocess.CompletedProcess([], 0, event_stream(self.valid_judge_output()), "")
        with patch.object(model_eval.subprocess, "run", return_value=good):
            model_eval.judge(blind_path, output, "gpt-5.5", workers=1, timeout=30)
        reviews = model_eval.read_json(output)["reviews"]
        reviews_by_id = {r["id"]: r for r in reviews}
        provenance = model_eval.read_json(provenance_path)
        # Rewrite the raw events without updating the recorded hash.
        provenance["packets"][0]["attempts"][0]["events"] += " tampered"
        with self.assertRaisesRegex(ValueError, "evidence hash mismatch"):
            model_eval.verify_judge_provenance(provenance, reviews_by_id)

    def test_verify_judge_provenance_detects_review_not_from_events(self):
        blind_path = self.write_blind([self.judge_packet()])
        output = Path(self.temporary.name) / "reviews.json"
        provenance_path = Path(self.temporary.name) / "reviews.provenance.json"
        good = subprocess.CompletedProcess([], 0, event_stream(self.valid_judge_output()), "")
        with patch.object(model_eval.subprocess, "run", return_value=good):
            model_eval.judge(blind_path, output, "gpt-5.5", workers=1, timeout=30)
        reviews = model_eval.read_json(output)["reviews"]
        provenance = model_eval.read_json(provenance_path)
        # Flip an accepted verdict in both the stored review and reviews.json, but not the raw events.
        provenance["packets"][0]["review"]["criteria"][0]["passed"] = False
        reviews[0]["criteria"][0]["passed"] = False
        with self.assertRaisesRegex(ValueError, "not reproducible from its captured events"):
            model_eval.verify_judge_provenance(provenance, {r["id"]: r for r in reviews})


if __name__ == "__main__":
    unittest.main()
