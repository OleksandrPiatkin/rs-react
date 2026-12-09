# Decision log — Weather Dashboard (Task 1)

## 2026-12-09 — Project setup: linter choice (Feature 1)

- **Did:** Removed ESLint (config + packages) and the npm lockfile; kept the starter's Oxlint, Oxfmt and Husky.
- **Options considered:** Keep ESLint alongside Oxlint vs drop it (criteria: overlapping rules, cost of two configs, fit with the task's stack).
- **Decision & justification:** Drop ESLint — "oxlint already covers the task stack".
- **Concepts explained:** Oxlint and Oxfmt replace ESLint and Prettier here; the Husky pre-commit hook blocks commits that fail the checks.
- **TODO:** None.

## 2026-12-09 — Deployment: GitHub Pages via GitHub Actions

- **Did:** Checked that the setup works locally: `pnpm dev`, `pnpm build`, `pnpm test`, `pnpm lint` and `pnpm format` all pass. Added a deploy workflow that builds the app on every push to `functional-components_OleksandrPiatkin` (or when started by hand) and publishes `dist/` with `actions/deploy-pages` (later folded into `ci.yml`, see the next entry).
- **Options considered:** The `gh-pages` package (deploy by hand to a `gh-pages` branch) vs a GitHub Actions workflow. Criteria: what triggers a deploy and which branch goes live, what each one adds to the repo, and whether broken code can go live. Reading: the Vite guide "Deploying a Static Site" and GitHub's "Using custom workflows with GitHub Pages".
- **Decision & justification:** GitHub Actions — "I want the deploy to follow the last commit on the branch".
- **Concepts explained:** The Vite `base` option and why a site served from `/rs-react/` can't load assets from root paths like `/assets/…`. How GitHub Pages deploys from Actions: the build job uploads `dist/` as an artifact, then the deploy job publishes it. The `github-pages` environment and its rules for which branches may deploy.
- **TODO:** Commit and push, then confirm the live URL. The student finished the GitHub settings (Pages source and environment branch rule) and set `base: '/rs-react/'` in `vite.config.ts` themselves.

## 2026-12-09 — Deployment: only deploy after the checks pass

- **Did:** Merged the deploy into `.github/workflows/ci.yml` and removed the separate `deploy.yml`. The `check` job (harness check, lint, format, coverage, build) runs on every push. On `functional-components_OleksandrPiatkin` it also uploads `dist/`, and the `deploy` job (`needs: check`) publishes it, so a failing check stops the deploy. The deploy job holds the Pages permissions itself, and the rest of the workflow keeps `contents: read`.
- **Options considered:** Deploy on every push regardless of the checks vs deploy only after the checks pass. Criterion: whether a broken commit can reach the live site.
- **Decision & justification:** Deploy waits until the checks pass — "a broken commit can affect the live version".
- **Concepts explained:** How `needs:` chains jobs and how `if:` limits the deploy to one branch. Why the same pipeline is used instead of a `workflow_run` trigger: `workflow_run` only fires for workflow files on the default branch (`main`). Giving each job only the permissions it needs. The student explained it back: only the deploy job publishes, so only it gets write access. Added: `id-token: write` lets the job request a short-lived OIDC token that proves to Pages the deploy comes from this repo's workflow.
- **TODO:** Commit and push, then confirm the live URL. The student finished the GitHub settings (Pages source and environment branch rule) and set `base: '/rs-react/'` in `vite.config.ts` themselves.
