"""The secret scan in .gitlab-ci.yml must stay able to fail a pipeline on gh-pages (#37).

Standard library only, so it reads the YAML and the waiver file as text. CI lint checks the syntax.
"""

import pathlib
import re
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
CI = ROOT / ".gitlab-ci.yml"
WAIVERS = ROOT / ".gitleaks.toml"


def block(name):
    """The lines of one top-level key."""
    match = re.search(rf"^{re.escape(name)}:\n((?:[ \t#].*\n|\n)*)", CI.read_text(), re.M)
    if not match:
        raise AssertionError(f"{name} is not defined in .gitlab-ci.yml")
    return match.group(1)


class SecretScan(unittest.TestCase):
    def test_template_is_pinned_to_a_release(self):
        include = block("include")
        self.assertIn("/jobs/sast.yml", include)
        refs = re.findall(r"project: DroidOpsInc/launch-sequence\n\s*ref:\s*(\S+)", include)
        self.assertEqual(len(refs), 1)
        self.assertRegex(refs[0], r"^v\d+\.\d+\.\d+$")

    def test_a_secret_fails_the_job(self):
        job = block("secret-scan")
        self.assertIn("extends: .sast:scan", job)
        self.assertIn('GITLEAKS_STRICT: "true"', job)
        self.assertNotIn("GITLEAKS_ENABLED", job)
        self.assertNotIn("SAST_COMMANDS", job)

    def test_it_runs_on_merge_requests_and_the_published_branch_and_blocks(self):
        rules = block(".security-rules")
        self.assertIn('$CI_PIPELINE_SOURCE == "merge_request_event"', rules)
        self.assertIn('$CI_COMMIT_BRANCH == "gh-pages"', rules)
        self.assertNotIn("allow_failure", rules)
        self.assertNotIn("when:", rules)
        job = block("secret-scan")
        self.assertIn("rules: !reference [.security-rules, rules]", job)
        self.assertNotIn("allow_failure", job)
        self.assertNotIn("when:", job)

    def test_the_waiver_stays_one_rule_one_file_one_kind_of_line(self):
        text = WAIVERS.read_text()
        self.assertIn("useDefault = true", text)
        # No global allowlist, no switched-off rule, one waiver only.
        self.assertIsNone(re.search(r"^\[allowlist\]", text, re.M))
        self.assertNotIn("disabledRules", text)
        self.assertEqual(re.findall(r'^id = "(.+)"$', text, re.M), ["grafana-api-key"])
        self.assertEqual(len(re.findall(r"^\[\[rules\.allowlists\]\]", text, re.M)), 1)
        self.assertIn('condition = "AND"', text)
        paths = re.findall(r"^paths = \[(.*)\]$", text, re.M)
        self.assertEqual(paths, ["'''^education\\.html$'''"])
        self.assertIn('regexTarget = "line"', text)
        self.assertIn("app\\.powerbi\\.com/view", text)


class LiveCheck(unittest.TestCase):
    def test_each_publish_is_followed_by_the_suite_on_the_live_site(self):
        job = block("e2e:production")
        self.assertIn(
            """    - if: '$CI_COMMIT_BRANCH == "gh-pages" && $CI_PIPELINE_SOURCE == "push"'\n"""
            "      when: delayed\n      start_in: 20 minutes\n", job)
        self.assertIn("  extends: .e2e-production\n", job)
        self.assertIn("git fetch --quiet --depth 1 origin master\n", job)
        self.assertNotIn("allow_failure", job)


if __name__ == "__main__":
    unittest.main()
