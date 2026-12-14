"""Regression and parity tests for batched historical_skill_context loading."""
from __future__ import annotations

from pathlib import Path
import re
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

import model_evaluations as model_eval  # noqa: E402


def legacy_historical_skill_context(root: Path, skill: str, revision: str):
    """Reference per-file `git show` implementation for byte-for-byte parity checks."""
    prefix = f"skills/{skill}/"
    entries = subprocess.check_output(
        ["git", "ls-tree", "-r", revision, "--", prefix], cwd=root, text=True
    ).splitlines()
    modes = {entry.split("\t", 1)[1]: entry.split()[0] for entry in entries}
    selected = [
        name for name in modes
        if name == prefix + "SKILL.md" or (
            name.startswith(prefix + "references/")
            and len(Path(name[len(prefix):]).parts) == 2
            and name.endswith(".md")
            and not name.endswith("/worked-example.md")
        )
    ]
    if prefix + "SKILL.md" not in selected:
        raise ValueError("Historical skill entrypoint missing")
    parts, hashes = [], {}
    for name in sorted(selected):
        if modes[name] == "120000":
            raise ValueError("Historical symlink is not allowed in evaluation context")
        raw = subprocess.check_output(["git", "show", f"{revision}:{name}"], cwd=root, text=True)
        hashes[name] = model_eval.digest(raw)
        text = re.sub(r"^## Worked example\n\nRead \[references/worked-example\.md\].*?\n", "", raw, flags=re.M)
        parts.append(f"--- {name[len(prefix):]} ---\n{text}")
    return "\n\n".join(parts), hashes


class HistoricalSkillContextParityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.holdout_skills = sorted({
            case["skill"]
            for case in model_eval.read_json(ROOT / "evals/holdout/cases.json")["cases"]
        })
        cls.all_skills = sorted(
            path.name
            for path in (ROOT / "skills").iterdir()
            if path.is_dir() and (path / "SKILL.md").is_file()
        )

    def test_single_skill_parity_and_subprocess_count(self):
        skill = self.holdout_skills[0]
        expected_context, expected_hashes = legacy_historical_skill_context(ROOT, skill, "HEAD")

        commands = []
        real_check_output = subprocess.check_output

        def spy(command, **kwargs):
            commands.append(command[:3])
            return real_check_output(command, **kwargs)

        with patch.object(model_eval.subprocess, "check_output", side_effect=spy):
            actual_context, actual_hashes = model_eval.historical_skill_context(ROOT, skill, "HEAD")

        self.assertEqual(actual_context, expected_context)
        self.assertEqual(actual_hashes, expected_hashes)
        self.assertEqual(model_eval.digest(actual_context), model_eval.digest(expected_context))
        self.assertEqual(commands, [["git", "ls-tree", "-r"], ["git", "cat-file", "--batch"]])

    def test_holdout_skills_batched_parity_and_subprocess_count(self):
        self.assertEqual(len(self.holdout_skills), 5)
        commands = []
        real_check_output = subprocess.check_output

        def spy(command, **kwargs):
            commands.append(command[:3])
            return real_check_output(command, **kwargs)

        with patch.object(model_eval.subprocess, "check_output", side_effect=spy):
            batched = model_eval.historical_skill_contexts(ROOT, self.holdout_skills, "HEAD")

        self.assertEqual(commands, [["git", "ls-tree", "-r"], ["git", "cat-file", "--batch"]])
        self.assertEqual(list(batched), self.holdout_skills)
        for skill in self.holdout_skills:
            expected_context, expected_hashes = legacy_historical_skill_context(ROOT, skill, "HEAD")
            actual_context, actual_hashes = batched[skill]
            self.assertEqual(actual_context, expected_context, f"Context mismatch for {skill}")
            self.assertEqual(actual_hashes, expected_hashes, f"Hashes mismatch for {skill}")

    def test_all_skills_batched_parity_with_legacy_git_show(self):
        self.assertGreaterEqual(len(self.all_skills), 19)
        batched = model_eval.historical_skill_contexts(ROOT, self.all_skills, "HEAD")
        self.assertEqual(list(batched), self.all_skills)
        for skill in self.all_skills:
            expected_context, expected_hashes = legacy_historical_skill_context(ROOT, skill, "HEAD")
            actual_context, actual_hashes = batched[skill]
            self.assertEqual(actual_context, expected_context, f"Context mismatch for {skill}")
            self.assertEqual(actual_hashes, expected_hashes, f"Hashes mismatch for {skill}")

    def test_empty_skills_list_returns_empty_without_subprocesses(self):
        with patch.object(model_eval.subprocess, "check_output", side_effect=AssertionError("unexpected call")):
            self.assertEqual(model_eval.historical_skill_contexts(ROOT, [], "HEAD"), {})


class HistoricalSkillContextEdgeCaseTests(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory()
        self.root = Path(self.temporary.name) / "repo"
        self.root.mkdir()
        self.git("init", "-q")

    def tearDown(self):
        self.temporary.cleanup()

    def git(self, *args):
        return subprocess.check_output(
            ["git", *args], cwd=self.root, text=True, stderr=subprocess.PIPE
        ).strip()

    def commit(self, message="fixture"):
        self.git("add", ".")
        self.git(
            "-c", "user.name=Test", "-c", "user.email=test@example.invalid",
            "commit", "-qm", message,
        )
        return self.git("rev-parse", "HEAD")

    def test_multibyte_utf8_crlf_and_duplicate_blobs_match_legacy(self):
        skill_dir = self.root / "skills/shopify-utf8-check"
        refs = skill_dir / "references"
        refs.mkdir(parents=True)
        # Multi-byte UTF-8 characters (byte length != char length) + CRLF line endings
        skill_md = (
            "# Skill — café 日本語 🚀\r\n\r\n"
            "## Worked example\r\n\r\n"
            "Read [references/worked-example.md](references/worked-example.md).\r\n\r\n"
            "Keep this rule — €100.\r\n"
        )
        (skill_dir / "SKILL.md").write_bytes(skill_md.encode("utf-8"))
        # Two identical files (same Git blob OID) to verify OID deduplication in batch reads
        duplicate_body = "Shared reference — naïve résumé — 100%.\r\n".encode("utf-8")
        (refs / "alpha.md").write_bytes(duplicate_body)
        (refs / "beta.md").write_bytes(duplicate_body)
        (refs / "worked-example.md").write_text("EXCLUDE_ME\n", encoding="utf-8")
        (refs / "nested").mkdir()
        (refs / "nested/deep.md").write_text("EXCLUDE_NESTED\n", encoding="utf-8")

        rev = self.commit("utf8 and crlf")
        expected_context, expected_hashes = legacy_historical_skill_context(self.root, "shopify-utf8-check", rev)
        actual_context, actual_hashes = model_eval.historical_skill_context(self.root, "shopify-utf8-check", rev)

        self.assertEqual(actual_context, expected_context)
        self.assertEqual(actual_hashes, expected_hashes)
        self.assertIn("café 日本語 🚀", actual_context)
        self.assertNotIn("EXCLUDE_ME", actual_context)
        self.assertNotIn("EXCLUDE_NESTED", actual_context)

    def test_missing_revision_raises_called_process_error(self):
        (self.root / "README.md").write_text("init\n", encoding="utf-8")
        self.commit("initial")
        with self.assertRaises(subprocess.CalledProcessError):
            model_eval.historical_skill_context(self.root, "shopify-missing", "no-such-rev")

    def test_missing_or_empty_skill_directory_raises_value_error(self):
        # Skill directory exists in tree with only a reference file (no SKILL.md)
        refs = self.root / "skills/shopify-no-entry/references"
        refs.mkdir(parents=True)
        (refs / "only-ref.md").write_text("No entrypoint.\n", encoding="utf-8")
        rev = self.commit("no entrypoint")

        with self.assertRaisesRegex(ValueError, "Historical skill entrypoint missing"):
            model_eval.historical_skill_context(self.root, "shopify-no-entry", rev)
        with self.assertRaisesRegex(ValueError, "Historical skill entrypoint missing"):
            model_eval.historical_skill_context(self.root, "shopify-nonexistent", rev)

    def test_symlink_in_selected_files_raises_value_error(self):
        refs = self.root / "skills/shopify-sym/references"
        refs.mkdir(parents=True)
        (self.root / "skills/shopify-sym/SKILL.md").write_text("# Skill\n", encoding="utf-8")
        (refs / "real.md").write_text("Real ref.\n", encoding="utf-8")
        (refs / "link.md").symlink_to("real.md")
        rev = self.commit("symlink")

        with self.assertRaisesRegex(ValueError, "Historical symlink is not allowed"):
            model_eval.historical_skill_context(self.root, "shopify-sym", rev)


if __name__ == "__main__":
    unittest.main()
