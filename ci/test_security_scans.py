"""The security scans in .gitlab-ci.yml must stay able to fail a pipeline (#36).

Standard library only, so it reads the YAML as text. CI lint checks the syntax.
"""

import pathlib
import re
import unittest

CI = pathlib.Path(__file__).resolve().parent.parent / ".gitlab-ci.yml"


def block(name):
    """The lines of one top-level key."""
    match = re.search(rf"^{re.escape(name)}:\n((?:[ \t#].*\n|\n)*)", CI.read_text(), re.M)
    if not match:
        raise AssertionError(f"{name} is not defined in .gitlab-ci.yml")
    return match.group(1)


class SecurityScans(unittest.TestCase):
    def test_templates_are_pinned_to_a_release(self):
        include = block("include")
        for path in ("/jobs/sast.yml", "/jobs/dependency-scan.yml"):
            self.assertIn(path, include)
        refs = re.findall(r"ref:\s*(\S+)", include)
        self.assertEqual(len(refs), 2)
        for ref in refs:
            self.assertRegex(ref, r"^v\d+\.\d+\.\d+$")

    def test_a_secret_fails_the_job(self):
        job = block("secret-scan")
        self.assertIn("extends: .sast:scan", job)
        self.assertIn('GITLEAKS_STRICT: "true"', job)

    def test_development_packages_are_audited(self):
        # e2e/package.json has devDependencies only; Trivy skips them by default.
        job = block("dependency-scan")
        self.assertIn("extends: .dependency:scan", job)
        self.assertIn('TRIVY_INCLUDE_DEV_DEPS: "true"', job)

    def test_both_run_on_merge_requests_and_the_default_branch_and_block(self):
        rules = block(".security-rules")
        self.assertIn('$CI_PIPELINE_SOURCE == "merge_request_event"', rules)
        self.assertIn("$CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH", rules)
        self.assertIn('$PRODUCTION_E2E == "true"', rules)
        self.assertNotIn("allow_failure", rules)
        for name in ("secret-scan", "dependency-scan"):
            job = block(name)
            self.assertIn("rules: !reference [.security-rules, rules]", job)
            self.assertNotIn("allow_failure", job)


class LiveCheck(unittest.TestCase):
    def test_a_publish_is_checked_after_the_mirror_and_a_hand_run_at_once(self):
        job = block("e2e:production")
        self.assertIn(
            """    - if: '$PRODUCTION_E2E == "true" && $CI_PIPELINE_SOURCE == "pipeline"'\n"""
            "      when: delayed\n      start_in: 20 minutes\n"
            """    - if: '$PRODUCTION_E2E == "true"'\n""", job)
        self.assertNotIn("allow_failure", job)


if __name__ == "__main__":
    unittest.main()
