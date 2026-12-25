# ignite-curiosity

_Last verified: 2026-12-06._

Ignite Curiosity (ignitecuriosity.org) canonical repo: the SMS brand-guard snapshot for the FocusPass Logic App, the production smoke test, and the site's announcements. The public site's HTML is not in this repo; it is served from outside it.
Owner: Curiosity Corp (cmd-curiosity). Open merge requests here; the GitHub TaoLearning/curiosity repo is historic (README).

## Build, test, ship
- No build step and no deploy job. Default branch is `master`, not `main`.
- `.gitlab-ci.yml` is inline except two launch-sequence job files (`jobs/sast.yml`, `jobs/dependency-scan.yml`), pinned to a release tag. Jobs:
  - `secret-scan` and `dependency-scan` (validate): MRs and default branch, both blocking. gitleaks reads the working tree (waivers in `.gitleaks.toml`); Trivy includes npm development packages. A hit in a secret: rotate it, do not waive it.
  - `security-scans-config` (validate): `ci/test_security_scans.py` keeps the two scans able to fail.
  - `sms-brand-guard` (validate): MRs and default branch. Runs `python3 -I logic-apps/sms-guard/signalwire_sms.py check logic-apps/focuspass-registration.definition.json` and the unittest suite in `logic-apps/sms-guard/tests`.
  - `e2e:list` (MR touching `e2e/**` or the CI file): `npx playwright test --list`.
  - `e2e:production`: only with `PRODUCTION_E2E=true`, on the three master schedules (08:10, 14:10, 20:10 UTC). Read-only smoke of https://ignitecuriosity.org.
- Run tests in CI, not locally. The production smoke never runs against a local server (`e2e/README.md`).
- Ship: Draft MR, green pipeline, merge to `master`. Production has no separate deploy; the site is updated outside this repo.

## Layout and traps
- `logic-apps/sms-guard/` is vendored. Do not hand-edit. Regenerate with `signalwire_sms.py guard-file`. The rule lives in FocusApiary/infrastructure (`docs/sms-policy.md`); change it there, then re-copy.
- `logic-apps/focuspass-registration.definition.json` is a snapshot. Its SMS send still names the Twilio connector; production sends via SignalWire from FocusApiary/infrastructure.
- `e2e/production-e2e.mjs` is one of three copies (developerdojo, curiosity-corp, this repo). Change all three together.
- `e2e/ensure-production-e2e-schedules.sh` creates or updates the pipeline schedules; safe to re-run.
- The masked CI variable `CURIOSITY_OVERVIEW_NOTE_TOKEN` (Key Vault `omlab-secrets`, `curiosity-overview-note-token`) is used only to post smoke results. Never print it.
- `azure-pipelines.yml` is an unused starter stub; GitLab does not run it.
- The README's gh-pages install steps are historic.

## Binding rules
- No ADRs in this repo.
- CEO mandate 2026-11-03: every SMS/MMS carries the "Focus Hive" brand signature (see `logic-apps/README.md`).
- hypervoid/admiral#123: production smoke policy (`e2e/README.md`).

## Fleet standards
Fleet standards: `~/.claude/CLAUDE.md`. Ownership: hypervoid/hyperharness `src/hyperharness/prompts/ownership.md`. Not copied here.
