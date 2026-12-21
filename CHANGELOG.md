# Decision log — Character Catalog (Task 2)

## 2026-12-21 — Deployment: CI + GitHub Pages for Task 2

- **Did:** The student copied the Task 1 workflow into `.github/workflows/ci.yml`, changed the deploy branch guard to `routing_OleksandrPiatkin`, and set `base: '/rs-react/'` in `vite.config.ts`. That copy had overwritten the starter's `e2e` job (Playwright install, `pnpm e2e`, report upload on failure). The job was restored word for word, and `deploy` now uses `needs: [check, e2e]`.
- **Options considered:** Same as Task 1: the `gh-pages` package vs a GitHub Actions workflow, and deploy gated on the checks vs not. New this time, E2E in CI, with four options: restore the e2e job as a separate job, restore it and make deploy need both jobs, leave E2E out of CI, or defer. Criteria: should a failing E2E test block the deploy, how long each push takes, and whether a reviewer can see that the E2E suite passes.
- **Decision & justification:**
  - Deploy: GitHub Actions, for the same reasons as Task 1. "Pages follow the last commit on the open PR; only the deploy job publishes."
  - E2E in CI: restore the e2e job and make deploy need both jobs. "Double-check all pass before deploy to avoid a 404 page."
- **Concepts explained:** A `needs:` list with several jobs means the job waits until all of them succeed. Moving an app to a subpath with `base` changes where `vite preview` serves it. The student added `routing_OleksandrPiatkin` to the `github-pages` environment branch rule (checked: the allowed branches are now `main` and `routing_OleksandrPiatkin`, and Pages is set to deploy from a workflow). `pnpm e2e` passes locally without changing `baseURL`, because `vite preview` redirects `/` to the base. Other paths would not get that redirect. The student explained `if: failure()` back: the step runs only when an earlier step in the same job has failed, so the Playwright report is uploaded only on failure.
- **TODO:** Make Playwright's `baseURL` / `webServer.url` match the `/rs-react/` base. When the router decision comes up, look at the router basename and at hard refresh on deep links on GitHub Pages.
