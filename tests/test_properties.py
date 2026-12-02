"""Seeded property-based tests using pure Python stdlib random.Random."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path
import random
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

import model_evaluations as model_eval
from package_skill import package_skill
from validate_repository import (
    EXPECTED_SKILLS,
    REQUIRED_ROOT_FILES,
    validate_skill,
)


def _event_stream(text: str) -> str:
    return "\n".join(
        json.dumps(event)
        for event in (
            {"type": "item.completed", "item": {"type": "agent_message", "text": text}},
            {"type": "turn.completed", "usage": {"input_tokens": 10, "output_tokens": 5}},
        )
    )


def _make_rubric(rng: random.Random) -> dict:
    count = rng.randint(1, 5)
    weights = [0] * count
    for _ in range(100):
        weights[rng.randrange(count)] += 1
    criteria = []
    for idx in range(count):
        criteria.append(
            {
                "id": f"crit-{idx}-{rng.randint(10, 99)}",
                "weight": weights[idx],
                "critical": rng.choice([True, False]),
                "description": f"Check criterion {idx}",
            }
        )
    return {"id": f"rubric-{rng.randint(100, 999)}", "criteria": criteria}


def _make_response(rng: random.Random) -> str:
    words = [f"tok{rng.randint(100, 999)}" for _ in range(rng.randint(8, 20))]
    return " ".join(words)


def _valid_judge_output(rng: random.Random, rubric: dict, response: str) -> dict:
    marks = []
    criteria = list(rubric["criteria"])
    rng.shuffle(criteria)
    for crit in criteria:
        passed = rng.choice([True, False])
        start = rng.randrange(len(response))
        end = rng.randint(start + 1, len(response))
        verbatim = response[start:end]
        quote = verbatim if (passed or rng.choice([True, False])) else ""
        marks.append(
            {
                "id": crit["id"],
                "passed": passed,
                "evidence_quote": quote,
                "rationale": f"Rationale {rng.randint(1, 999)}",
            }
        )
    out = {"criteria": marks}
    if rng.choice([True, False]):
        out["notes"] = f"Note {rng.randint(1, 99)}"
    return out


class JudgeAndSummarizePropertyTests(unittest.TestCase):
    def test_validate_judge_output_and_summarize_bijection_property(self):
        rng = random.Random(20261202)
        for trial in range(40):
            rubric = _make_rubric(rng)
            response = _make_response(rng)
            valid = _valid_judge_output(rng, rubric, response)
            self.assertIsNone(
                model_eval.validate_judge_output(valid, rubric, response),
                f"trial {trial}: valid judge output rejected",
            )

            # Verify bijection with summarize() on a frozen single-case fixture.
            with tempfile.TemporaryDirectory() as tmp:
                tmp_path = Path(tmp)
                repo = tmp_path / "repo"
                out_dir = tmp_path / "exp"
                skill_name = "shopify-store-audit"
                skill_dir = repo / "skills" / skill_name
                (skill_dir / "references").mkdir(parents=True)
                (skill_dir / "SKILL.md").write_text("# Skill\nRule.\n", encoding="utf-8")
                case_id = rubric["id"]
                cases = [{"id": case_id, "skill": skill_name, "request": "Audit.", "evidence": {"x": 1}}]
                model_eval.write_json(repo / "evals/holdout/cases.json", {"cases": cases})
                model_eval.write_json(repo / "evals/holdout/rubric.json", {"rubrics": [rubric]})
                with patch.object(model_eval.subprocess, "check_output", return_value="v1\n"):
                    manifest = model_eval.freeze(repo, out_dir, repeats=1)

                reviews = []
                expected_by_job = {}
                for job in manifest["jobs"]:
                    resp = _make_response(rng)
                    parsed = _valid_judge_output(rng, rubric, resp)
                    self.assertIsNone(model_eval.validate_judge_output(parsed, rubric, resp))
                    events = _event_stream(resp)
                    rec = {
                        "id": job["id"],
                        "status": "completed",
                        "response": resp,
                        "response_sha256": model_eval.digest(resp),
                        "events": events,
                        "events_sha256": model_eval.digest(events),
                        "exit_code": 0,
                        "prompt_sha256": manifest["prompt_hashes"][job["prompt_key"]],
                    }
                    model_eval.write_json(out_dir / "responses" / f"{job['id']}.json", rec)
                    packet = {"id": job["id"], "response_sha256": rec["response_sha256"]}
                    review = model_eval.build_review(parsed, packet, "prop-judge", "2026-12-02T00:00:00Z")
                    reviews.append(review)

                    marks_by_id = {m["id"]: m for m in parsed["criteria"]}
                    exp_score = sum(c["weight"] for c in rubric["criteria"] if marks_by_id[c["id"]]["passed"])
                    exp_crit_fails = [
                        c["id"] for c in rubric["criteria"] if c["critical"] and not marks_by_id[c["id"]]["passed"]
                    ]
                    exp_passed = exp_score >= manifest["pass_threshold"] and not exp_crit_fails
                    expected_by_job[job["id"]] = (exp_score, exp_crit_fails, exp_passed)

                reviews_path = out_dir / "reviews.json"
                model_eval.write_json(reviews_path, {"reviews": reviews})
                summary = model_eval.summarize(out_dir, reviews_path)
                self.assertEqual(len(summary["rows"]), len(manifest["jobs"]))
                for row in summary["rows"]:
                    exp_score, exp_crit_fails, exp_passed = expected_by_job[row["id"]]
                    self.assertEqual(row["score"], exp_score)
                    self.assertEqual(row["critical_failures"], exp_crit_fails)
                    self.assertEqual(row["passed"], exp_passed)

    def test_validate_judge_output_rejects_fuzzed_invalid_trees(self):
        rng = random.Random(20261203)
        for trial in range(120):
            rubric = _make_rubric(rng)
            response = _make_response(rng)
            base = _valid_judge_output(rng, rubric, response)
            mutation = rng.choice(
                [
                    "non_dict_root",
                    "missing_criteria",
                    "criteria_not_list",
                    "entry_not_dict",
                    "non_string_id",
                    "duplicate_id_same_len",
                    "duplicate_id_extra",
                    "missing_id",
                    "non_bool_passed",
                    "whitespace_rationale",
                    "non_string_rationale",
                    "non_string_quote",
                    "passed_without_quote",
                    "nonverbatim_quote",
                ]
            )
            bad = json.loads(json.dumps(base))
            if mutation == "non_dict_root":
                bad = rng.choice([None, 42, "str", True, [], [1, 2]])
            elif mutation == "missing_criteria":
                del bad["criteria"]
            elif mutation == "criteria_not_list":
                bad["criteria"] = rng.choice([None, {}, "bad", 123])
            elif mutation == "entry_not_dict":
                bad["criteria"][0] = rng.choice([None, "bad", 1, []])
            elif mutation == "non_string_id":
                bad["criteria"][0]["id"] = rng.choice([None, 123, True, []])
            elif mutation == "duplicate_id_same_len":
                if len(bad["criteria"]) >= 2:
                    bad["criteria"][1]["id"] = bad["criteria"][0]["id"]
                else:
                    bad["criteria"].append(dict(bad["criteria"][0]))
            elif mutation == "duplicate_id_extra":
                bad["criteria"].append(dict(bad["criteria"][0]))
            elif mutation == "missing_id":
                bad["criteria"].pop()
            elif mutation == "non_bool_passed":
                bad["criteria"][0]["passed"] = rng.choice([0, 1, "true", "false", None, []])
            elif mutation == "whitespace_rationale":
                bad["criteria"][0]["rationale"] = rng.choice(["", "   ", "\t\n  "])
            elif mutation == "non_string_rationale":
                bad["criteria"][0]["rationale"] = rng.choice([None, 123, True, {}])
            elif mutation == "non_string_quote":
                bad["criteria"][0]["evidence_quote"] = rng.choice([None, 123, ["a"]])
            elif mutation == "passed_without_quote":
                bad["criteria"][0]["passed"] = True
                bad["criteria"][0]["evidence_quote"] = ""
            elif mutation == "nonverbatim_quote":
                bad["criteria"][0]["evidence_quote"] = f"DEFINITELY_NOT_IN_RESPONSE_{rng.randint(1000, 9999)}"

            err = model_eval.validate_judge_output(bad, rubric, response)
            self.assertIsInstance(err, str, f"trial {trial} ({mutation}) was not rejected")
            self.assertTrue(err, f"trial {trial} ({mutation}) returned empty error")

    def test_attempt_outcome_streams_short_circuit_and_retry_contract(self):
        rng = random.Random(20261204)
        outcomes_pool = ["invocation", "timeout", "parse", "validation", "ok"]
        for trial in range(50):
            retries = rng.randint(0, 3)
            max_attempts = 1 + retries
            stream = [rng.choice(outcomes_pool) for _ in range(max_attempts)]
            rubric = _make_rubric(rng)
            response = _make_response(rng)
            valid_out = _valid_judge_output(rng, rubric, response)
            packet = {
                "id": f"pkt-{trial}",
                "case": {"id": rubric["id"], "skill": "shopify-store-audit", "request": "Audit.", "evidence": {}},
                "rubric": rubric,
                "response": response,
                "response_sha256": model_eval.digest(response),
            }

            side_effects = []
            for kind in stream:
                if kind == "invocation":
                    side_effects.append(subprocess.CompletedProcess([], 1, "", "model unavailable"))
                elif kind == "timeout":
                    side_effects.append(subprocess.TimeoutExpired(["codex"], 10))
                elif kind == "parse":
                    side_effects.append(subprocess.CompletedProcess([], 0, _event_stream("not json at all"), ""))
                elif kind == "validation":
                    invalid = json.loads(json.dumps(valid_out))
                    invalid["criteria"][0]["rationale"] = "   "
                    side_effects.append(subprocess.CompletedProcess([], 0, _event_stream(json.dumps(invalid)), ""))
                elif kind == "ok":
                    side_effects.append(subprocess.CompletedProcess([], 0, _event_stream(json.dumps(valid_out)), ""))

            # Compute expected stopping index within max_attempts = 1 + retries.
            expected_calls = 0
            expected_success = False
            for idx, kind in enumerate(stream[:max_attempts], start=1):
                expected_calls = idx
                if kind == "ok":
                    expected_success = True
                    break
                if kind in ("invocation", "timeout"):
                    break

            with tempfile.TemporaryDirectory() as tmp:
                tmp_path = Path(tmp)
                blind_path = tmp_path / "blind.json"
                output_path = tmp_path / "reviews.json"
                prov_path = tmp_path / "reviews.provenance.json"
                model_eval.write_json(blind_path, {"packets": [packet]})

                with patch.object(model_eval.subprocess, "run", side_effect=side_effects) as mock_run, \
                        patch.object(model_eval.time, "sleep"):
                    if expected_success:
                        model_eval.judge(blind_path, output_path, "gpt-5.5", workers=1, timeout=10, retries=retries)
                    else:
                        with self.assertRaisesRegex(ValueError, "could not be completed"):
                            model_eval.judge(blind_path, output_path, "gpt-5.5", workers=1, timeout=10, retries=retries)

                self.assertEqual(mock_run.call_count, expected_calls, f"trial {trial}: stream={stream} retries={retries}")
                self.assertTrue(prov_path.exists())
                if expected_success:
                    self.assertTrue(output_path.exists())
                    reviews = model_eval.read_json(output_path)["reviews"]
                    prov = model_eval.read_json(prov_path)
                    self.assertEqual(model_eval.verify_judge_provenance(prov, {r["id"]: r for r in reviews}), 1)
                else:
                    self.assertFalse(output_path.exists())
                    # Failed run must remain retryable cleanly on the same output path.
                    ok_proc = subprocess.CompletedProcess([], 0, _event_stream(json.dumps(valid_out)), "")
                    with patch.object(model_eval.subprocess, "run", return_value=ok_proc), \
                            patch.object(model_eval.time, "sleep"):
                        model_eval.judge(blind_path, output_path, "gpt-5.5", workers=1, timeout=10, retries=0)
                    self.assertTrue(output_path.exists())


class SkillValidationAndPackagingPropertyTests(unittest.TestCase):
    def _write_valid_skill(self, skill_dir: Path, name: str, rng: random.Random) -> None:
        (skill_dir / "references").mkdir(parents=True, exist_ok=True)
        ref_name = f"ref-{rng.randint(10, 99)}.md"
        (skill_dir / "SKILL.md").write_text(
            f"---\nname: {name}\ndescription: Reviews Shopify evidence.\nlicense: MIT\n---\n"
            f"# {name}\nRead [reference](references/{ref_name}).\n",
            encoding="utf-8",
        )
        (skill_dir / "references" / ref_name).write_text("# Ref\nDetails.\n", encoding="utf-8")

    def test_validate_skill_catches_escapes_leaks_and_duplicates_even_under_excluded_ancestors(self):
        rng = random.Random(20261205)
        ancestors = ["plain", ".venv", "node_modules"]
        cred_names = [".env", ".env.local", ".env.production", "secret.pem", "private.key", "id_rsa"]
        escape_links = [
            "../outside.md",
            "%2e%2e/outside.md",
            "%2E%2E/outside.md",
            "references/%2e%2e/%2e%2e/outside.md",
        ]

        for trial in range(45):
            ancestor = rng.choice(ancestors)
            with tempfile.TemporaryDirectory() as tmp:
                base = Path(tmp) / ancestor / f"run-{trial}"
                skill_name = rng.choice(EXPECTED_SKILLS)
                skill_dir = base / "skills" / skill_name
                self._write_valid_skill(skill_dir, skill_name, rng)

                # Valid skill inside .venv/ or node_modules/ ancestor must pass cleanly.
                self.assertEqual(validate_skill(skill_dir), [], f"trial {trial}: valid skill under {ancestor} failed")

                kind = rng.choice(["symlink", "escape_link", "duplicate_yaml", "credential"])
                if kind == "symlink":
                    target = base / "outside.txt"
                    target.write_text("outside", encoding="utf-8")
                    link_path = skill_dir / f"sym-{rng.randint(1, 99)}.md"
                    link_path.symlink_to(target)
                    errs = validate_skill(skill_dir)
                    self.assertTrue(any("symlink" in e for e in errs), f"trial {trial}: missed symlink: {errs}")
                elif kind == "escape_link":
                    escape = rng.choice(escape_links)
                    # Put the escaping link in either SKILL.md or a reference file (2 levels deep).
                    if rng.choice([True, False]):
                        with (skill_dir / "SKILL.md").open("a", encoding="utf-8") as fh:
                            fh.write(f"\nSee [escape]({escape}).\n")
                    else:
                        ref_escape = f"%2e%2e/{escape}"
                        ref_file = next((skill_dir / "references").glob("*.md"))
                        with ref_file.open("a", encoding="utf-8") as fh:
                            fh.write(f"\nSee [escape]({ref_escape}).\n")
                    errs = validate_skill(skill_dir)
                    self.assertTrue(
                        any("escapes standalone skill" in e for e in errs),
                        f"trial {trial} ({ancestor}, {escape}): missed escape: {errs}",
                    )
                elif kind == "duplicate_yaml":
                    dup_key = rng.choice(["license", "description", "name"])
                    text = (skill_dir / "SKILL.md").read_text(encoding="utf-8")
                    text = text.replace("license: MIT\n", f"license: MIT\n{dup_key}: duplicate\n")
                    (skill_dir / "SKILL.md").write_text(text, encoding="utf-8")
                    errs = validate_skill(skill_dir)
                    self.assertTrue(any("duplicate key" in e for e in errs), f"trial {trial}: missed dup key: {errs}")
                elif kind == "credential":
                    cred = rng.choice(cred_names)
                    sub = skill_dir / rng.choice(["", "references", "assets"])
                    sub.mkdir(parents=True, exist_ok=True)
                    (sub / cred).write_text("SECRET=123\n", encoding="utf-8")
                    errs = validate_skill(skill_dir)
                    self.assertTrue(
                        any("private credential filename" in e for e in errs),
                        f"trial {trial} ({cred}): missed credential: {errs}",
                    )

    def test_package_skill_is_deterministic_and_never_leaks_credentials(self):
        rng = random.Random(20261206)
        for trial in range(5):
            with tempfile.TemporaryDirectory() as tmp:
                repo = Path(tmp) / rng.choice(["repo", ".venv/repo", "node_modules/repo"])
                repo.mkdir(parents=True)
                for filename in REQUIRED_ROOT_FILES:
                    (repo / filename).write_text("Root fixture.\n", encoding="utf-8")
                for name in EXPECTED_SKILLS:
                    self._write_valid_skill(repo / "skills" / name, name, rng)

                chosen = rng.choice(EXPECTED_SKILLS)
                # Allowed template should not block packaging.
                (repo / "skills" / chosen / ".env.example").write_text("KEY=example\n", encoding="utf-8")

                archive1 = package_skill(repo, chosen)
                hash1 = hashlib.sha256(archive1.read_bytes()).hexdigest()
                with ZipFile(archive1) as zf:
                    names1 = zf.namelist()
                archive2 = package_skill(repo, chosen)
                hash2 = hashlib.sha256(archive2.read_bytes()).hexdigest()
                self.assertEqual(hash1, hash2, f"trial {trial}: archive not deterministic")
                self.assertFalse(any(n.endswith((".env", ".pem", ".key")) for n in names1))

                # Injecting a private credential must block packaging.
                cred = rng.choice([".env", "leak.pem", "leak.key"])
                (repo / "skills" / chosen / cred).write_text("TOP_SECRET=1\n", encoding="utf-8")
                with self.assertRaisesRegex(ValueError, "Packaging blocked"):
                    package_skill(repo, chosen)


if __name__ == "__main__":
    unittest.main()
