# Production smoke for ignitecuriosity.org

A Playwright smoke against the live site https://ignitecuriosity.org (hypervoid/admiral#123). It runs only in CI (Kubernetes runner pods), never against a local server.

- **What it checks:** the landing page and the key customer pages (programs, a program page, donate and registration or volunteer) return 200, render, show their images, and raise no console errors, uncaught exceptions or failed assets. It covers desktop (1440 px) and mobile (390 px) widths. The landing page is held until its banner slider has changed slide twice (its slide-change handler threw in production, Curiosity-Corp/ignite-curiosity#24), and the contact page must show its keyless location panel and load no Maps JavaScript API. It is read-only: no form is filled or submitted, and reCAPTCHA requests are blocked.
- **When it runs:** job `e2e:production` runs in pipelines with `PRODUCTION_E2E=true`. Each push to `gh-pages` (a publish) starts one through that branch's `live-check` job; it waits 20 minutes for the mirror and the Pages build. For a hand run, use **Run pipeline** on any branch with `PRODUCTION_E2E=true`.
- **What it reports:** `production-e2e.mjs` first checks that the CI pod resolves the site to a public address, not the Ziti ingress (FocusApiary/ziti#215). It then runs the smoke and writes `production-e2e/note.md` with pass or fail, the failed tests, the pipeline link and the full-page landing screenshot. The hourly MASTER walk (hypervoid/admiral) reads the job, posts the result on Curiosity-Corp/overview#9 and files a red run as the unit's first job. Artifacts: `e2e/production-e2e/` (note, screenshots), `e2e/playwright-report/` and `e2e/test-results/`.
- **A red result is the unit's first job.**

The runner is the same file as `scripts/production-e2e.mjs` in Curiosity-Corp/developerdojo. Change all three copies (developerdojo, curiosity-corp, ignite-curiosity) together.
