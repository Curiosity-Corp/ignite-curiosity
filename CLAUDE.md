# ignite-curiosity

_Last verified: 2026-12-26._

Ignite Curiosity (ignitecuriosity.org) canonical repo. Two long-lived branches with separate trees and separate pipelines:
- `gh-pages`: the published site itself (pages, scripts, styles, vendored libraries). A merge into it publishes the site.
- `master`: the SMS brand-guard snapshot for the FocusPass Logic App, the production smoke test, and the site's announcements. No page HTML is on `master`.
Owner: Curiosity Corp (cmd-curiosity). Open merge requests here; the GitHub TaoLearning/curiosity repo is historic (README).

## Build, test, ship
- No build step and no deploy job. Default branch is `master`, not `main`. The jobs below are the `master` pipeline; `gh-pages` has its own (next section).
- `.gitlab-ci.yml` is inline except two launch-sequence job files (`jobs/sast.yml`, `jobs/dependency-scan.yml`), pinned to a release tag. Jobs:
  - `secret-scan` and `dependency-scan` (validate): MRs and default branch, both blocking. gitleaks reads the working tree (waivers in `.gitleaks.toml`); Trivy includes npm development packages. A hit in a secret: rotate it, do not waive it.
  - `security-scans-config` (validate): `ci/test_security_scans.py` keeps the two scans able to fail.
  - `sms-brand-guard` (validate): MRs and default branch. Runs `python3 -I logic-apps/sms-guard/signalwire_sms.py check logic-apps/focuspass-registration.definition.json` and the unittest suite in `logic-apps/sms-guard/tests`.
  - `e2e:list` (MR touching `e2e/**` or the CI file): `npx playwright test --list`.
  - `e2e:production`: only with `PRODUCTION_E2E=true`, on the three master schedules (08:10, 14:10, 20:10 UTC). Read-only smoke of https://ignitecuriosity.org.
- Run tests in CI, not locally. The production smoke never runs against a local server (`e2e/README.md`).
- Ship: Draft MR, green pipeline, merge to `master`. A merge to `master` deploys nothing.

## The published site (`gh-pages`)
- A site change is a Draft MR into `gh-pages`, never into `master`. Merging it is the deploy: look at the full diff first.
- Publishing lags the merge, often by 15 minutes or more: `git-mirror-sync` copies the branch to GitHub, then Pages builds it (FocusApiary/infrastructure `docs/git-mirror-sync-coverage.md`). Do not fetch a new `?v=` script address until Pages has built the merge commit (`gh api repos/Curiosity-Corp/ignite-curiosity/pages/builds/latest`): the edge caches the old file under the new address.
- Its `.gitlab-ci.yml` lives on that branch and runs on MRs and on the branch: seven file checks (`check:*`, scripts in `scripts/`), `secret-scan` (the same launch-sequence job as `master`, blocking, waivers in that branch's `.gitleaks.toml`) and `secret-scan-config` (`ci/test_secret_scan.py`, keeps the scan blocking and the waiver narrow) (#37).
- The one waiver is the public Power BI embed link in `education.html`. A new hit: fix the page or rotate the secret, do not widen the waiver.
- Libraries are vendored as plain files (`js/`, `js/vendor/`, `skills/js/`, submodule `assets/tel2`). No lockfile exists, so no dependency audit sees them; the list with versions and advisories is on #37.
- Everything on the branch is served as a file, `scripts/` and `ci/` included. Put nothing there that must stay private.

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
