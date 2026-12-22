# Decision log — Character Catalog (Task 2)

## 2026-12-21 — Deployment: CI + GitHub Pages for Task 2

- **Did:** The student copied the Task 1 workflow into `.github/workflows/ci.yml`, changed the deploy branch guard to `routing_OleksandrPiatkin`, and set `base: '/rs-react/'` in `vite.config.ts`. That copy had overwritten the starter's `e2e` job (Playwright install, `pnpm e2e`, report upload on failure). The job was restored word for word, and `deploy` now uses `needs: [check, e2e]`.
- **Options considered:** Same as Task 1: the `gh-pages` package vs a GitHub Actions workflow, and deploy gated on the checks vs not. New this time, E2E in CI, with four options: restore the e2e job as a separate job, restore it and make deploy need both jobs, leave E2E out of CI, or defer. Criteria: should a failing E2E test block the deploy, how long each push takes, and whether a reviewer can see that the E2E suite passes.
- **Decision & justification:**
  - Deploy: GitHub Actions, for the same reasons as Task 1. "Pages follow the last commit on the open PR; only the deploy job publishes."
  - E2E in CI: restore the e2e job and make deploy need both jobs. "Double-check all pass before deploy to avoid a 404 page."
- **Concepts explained:** A `needs:` list with several jobs means the job waits until all of them succeed. Moving an app to a subpath with `base` changes where `vite preview` serves it. The student added `routing_OleksandrPiatkin` to the `github-pages` environment branch rule (checked: the allowed branches are now `main` and `routing_OleksandrPiatkin`, and Pages is set to deploy from a workflow). `pnpm e2e` passes locally without changing `baseURL`, because `vite preview` redirects `/` to the base. Other paths would not get that redirect. The student explained `if: failure()` back: the step runs only when an earlier step in the same job has failed, so the Playwright report is uploaded only on failure.
- **TODO:** Make Playwright's `baseURL` / `webServer.url` match the `/rs-react/` base. When the router decision comes up, look at the router basename and at hard refresh on deep links on GitHub Pages.

## 2026-12-21 — Deployment: pipeline confirmed on GitHub

- **Did:** Pushed `81b97bb`. The student confirmed the pipeline on GitHub: `check` and `e2e` ran side by side, `deploy` started only after both passed, and the Pages site opens normally. The CI run finished with `success`.
- **Options considered:** None. This was verification only.
- **Decision & justification:** Unresolved (not student's call): nothing to decide in this step.
- **Concepts explained:** None new.
- **TODO:** Playwright `baseURL` vs `/rs-react/` before real specs are written. Router basename and hard refresh of deep links on Pages, to look at with the router decision.

## 2026-12-21 — Router choice

- **Did:** No code yet. The router is chosen.
- **Options considered:** React Router vs TanStack Router. Criteria: the API this app needs (nested layout, path params, search params and whether they are typed), how data is loaded, learning and bundle cost, how it pairs with later state and query libraries (mentioned only, not used to steer), and setting a base path for `/rs-react/` on Pages. Reading: `docs/router.md` → _Getting Started_ and _API Reference_, and the official TanStack Router docs for comparison.
- **Decision & justification:** React Router. "Used it before, more information, larger community of users." The student named the trade-off themselves: search params are untyped in React Router.
- **Concepts explained:** None new.
- **TODO:** Decide data mode vs declarative mode. Decide how to deal with untyped search params (raised by the student).

## 2026-12-21 — React Router mode

- **Did:** No code yet. The mode is chosen.
- **Options considered:** Declarative mode (`<BrowserRouter>`/`<Routes>`, components fetch their own data) vs data mode (`createBrowserRouter` + `<RouterProvider>` with `loader` and `errorElement`). Criteria: where loading and error states live, whether each mode meets the task's needs (SPA mode, 404 page, nested layout with an `Outlet`, detail view next to the list), how to test routes in RTL and where to mock the network, app size and reuse of the Task 1 hook approach, and where the basename goes. Reading: `docs/router.md` → _Getting Started_, _Installation Declarative Mode_, _Routing_, and _API Reference_ (Router Provider vs Browser Router).
- **Decision & justification:** Data mode. "Both modes can do everything, but in data mode the router owns loading, errors and requests, and tests run the real routes."
- **Concepts explained:** None new.
- **TODO:** Decide the URL schema for page, search and selected detail. Decide how to parse and validate the untyped search params. Find out where the `/rs-react/` basename goes in `createBrowserRouter`.

## 2026-12-21 — URL schema

- **Did:** No code yet. The URL schema is chosen.
- **Options considered:** Everything in search params (`/?page=2&search=rick&details=5`), path segments (`/:page/:id`), or a mix (detail as a path param, page and search as query params). Criteria: links that can be shared and bookmarked, back/forward behavior, the task's rules (detail is a route with a param rendered via `Outlet`, a new search resets the page to 1, `?page=1` shown even by default), what the URL looks like after closing the detail, parsing untyped values, and hard refresh on GitHub Pages. Reading: `docs/router.md` → _URL values_, _Hooks_ (`useSearchParams`, `useParams`), and `docs/TASK.md` Features 3–5 and the FAQ.
- **Decision & justification:** The mixed schema, `/details/:id?page=1&search=…`. "Detail will be a route with param for a future step, so I will use the mixed schema anyway."
- **Concepts explained:** None new.
- **Explain-back:** (1) The student said `createMemoryRouter` runs the real routes in unit tests. Correct. The missing piece: both `main.tsx` and the tests must import the same exported route definitions. (2) The student said: "user sees header and navigation, loading spinner, no pagination on first load; if clicked on next page, pagination stays". Mostly right. Added: on first load the router renders the hydrate fallback (`HydrateFallback` / `hydrateFallbackElement`) until the root loaders finish. On later navigations the current page stays on screen while the next loader runs, and a component detects this with `useNavigation()` (`state === 'loading'`).
- **TODO:** Still to decide: what the list URL looks like with no detail open, how page and search carry over when opening and closing a detail, and where params are parsed and validated.

## 2026-12-21 — Router setup, first slice (student-written, reviewed)

- **Did:** The student installed `react-router` and wrote `src/routes.tsx`, an exported `routes` array: a root `App` layout with an `errorElement` and an index placeholder, plus `/about`. `main.tsx` now uses `createBrowserRouter(routes, { basename: import.meta.env.BASE_URL })` and `<RouterProvider>`. `App` has a header with `Link`/`NavLink` navigation and an `<Outlet />` inside `<main>`. They also added `RootError`, `AboutPage` and a `Spinner` component (not used yet), deleted `src/App.test.tsx`, and tested the About page by hand on their machine.
- **Options considered:** For the basename: hard-code `/rs-react/` vs read Vite's `BASE_URL`. Outlet placement follows from the nested-layout decision.
- **Decision & justification:** The basename comes from Vite's env, "route for GitHub deploy workflow I add to router from env". The Outlet sits inside `<main>`, after the header with the links.
- **Concepts explained:** None new. Review findings were given to the student to fix.
- **TODO (review findings):** `/about` is a sibling of `/`, not a child, so it renders without the shared layout. No `*` 404 route yet. `pnpm coverage` fails (0%) since `App.test.tsx` was deleted. The e2e smoke test fails (it looks for a "Character Catalog" heading, which is now a `<span>`). `pnpm format` fails on `Spinner.module.css`. `useRouteError() as Error` is a cast that can be wrong. `BASE_URL ?? '/'` has a fallback that never applies. `.spinner` is unused, and the reduced-motion rule targets `.spinner` instead of `.wheel`. Hard refresh of `/rs-react/about` on Pages is still open.

## 2026-12-21 — Router setup, review fixes (student-written, reviewed)

- **Did:** The student moved `about` and a `*` route (placeholder "404 Not Found") under the root layout, so both now render inside `App`'s `<Outlet />`. They added `src/test/renderWithRouter.tsx`, which runs the real `routes` through `createMemoryRouter`. Tests added: `App` (via `renderWithRouter`), `RootError` (a component that throws, inside a memory router), and snapshot tests for `AboutPage` and `Spinner`. They replaced the e2e smoke spec with `e2e/navigation.spec.ts` (click About, URL becomes `/rs-react/about`). The reduced-motion rule now targets `.wheel`, slowing it to 3s. Checked: lint, build, coverage (100% statements, 61.5% branches) and e2e pass.
- **Options considered:** Not offered yet. Unit tests were written before the testing-strategy decision (snapshots vs asserting behavior that users can see) came up.
- **Decision & justification:** Unresolved (not student's call): the testing-strategy question had not been asked yet.
- **Concepts explained:** None new.
- **TODO:** `pnpm format` fails on `RootError.test.tsx` and `AboutPage.test.tsx`. `RootError.tsx` still has the `as Error` cast. `main.tsx` still has `BASE_URL ?? '/'`. `RootError.test.tsx.snap` is out of date (its test no longer takes a snapshot). `.spinner` is unused. Decide the testing strategy. Hard refresh of `/rs-react/about` on Pages is still open.

## 2026-12-21 — Testing strategy (student-written, reviewed)

- **Did:** The student removed the snapshot tests. The `Spinner` test now uses `getByRole('status')`. `RootError` was rewritten around a `getMessage(error: unknown)` helper with no cast. It is tested through a memory router and also with direct `getMessage` unit tests. `AboutPage` is tested via `renderWithRouter('/about')`. The `.spinner` class is now used, and the `BASE_URL ?? '/'` fallback is gone. Checked: 9 unit tests pass and `pnpm format` is clean. `pnpm lint` fails.
- **Options considered:** Snapshot tests vs assertions on what the user can see. Queries by role or text vs test ids or CSS selectors. Reading: `docs/README.md` → Vitest / RTL links.
- **Decision & justification:** Assert what the user can see, query by role or text, no snapshots. "I will assert what user can see, not snapshots."
- **Concepts explained:** None new. Explain-back asked: why a role query holds up better than a markup snapshot.
- **TODO:** Lint fails on unused imports in `AboutPage.test.tsx`. The "Oops!" branch in `RootError` looks unreachable. The direct `getMessage` tests may not fit the "what the user sees" rule. `App`/`AboutPage` tests use `getByText` where a role query might fit. Small fixes in `RootError.test.tsx`: a duplicate import, the `ThrowError` typo, and an unused `loader` option. The spinner is not rendered anywhere yet. Still to decide: which tests are unit vs E2E, and how to mock the network in unit tests. Playwright `baseURL` vs `/rs-react/`. Hard refresh of deep links on Pages.

## 2026-12-21 — Testing strategy: explain-back, test order, network mocking

- **Did:** No code. The student explained the role-query choice back and made two more testing decisions.
- **Options considered:** Order of the test layers: unit first, E2E first, or both built with each feature. Network mocking: mock at the network level (MSW) vs stub `fetch` in each test vs mock the fetch module. Criteria: what each layer can prove, how much a mock is tied to implementation details, and reuse between tests and dev. Reading: `docs/README.md` → Vitest / RTL / Playwright links, and `docs/TASK.md` Features 8–9.
- **Decision & justification:**
  - Order: unit tests first, E2E later. "Unit test first to cover minimal task requirements, e2e on late stage."
  - Mocking: MSW at the network level, built with Feature 8. Declined by student: chose MSW but gave no reason for network-level mocking over stubbing `fetch`. Justification still owed.
- **Concepts explained:** None new. Explain-back (correct): `getByRole('status')` finds the live region that screen readers announce. A snapshot breaks on a renamed CSS class or an extra wrapper `<div>`. A role query breaks only when the element is missing, which a user would notice too.
- **TODO:** The "unit first" order still leaves open which journeys go in E2E vs unit tests (paginate, open/close detail, search, 404). Decide that before Feature 9. The review findings from the previous entry are still open, lint first.

## 2026-12-21 — RootError tests reworked (student-written, reviewed)

- **Did:** The student removed the direct `getMessage` unit tests. `RootError` is now tested only through the screen: a component that throws an `Error`, an `Error` with an empty message (shows "Unexpected error"), and loaders that throw a 404 `Response` with and without a body. The unreachable "Oops!" branch is gone, and `getMessage` now skips empty `Error` messages and empty strings. Also fixed: the duplicate import, the `TrowError` typo, the unused `loader` option (now used), and the unused imports in `AboutPage.test.tsx`. `App.test.tsx` now uses `getByRole('heading', { name: 'Character Catalog' })`. Checked: lint and format clean. Coverage 95.65% statements, 91.3% branches. The only uncovered line is `RootError.tsx:19` (a thrown string). `pnpm e2e` failed locally before running any test: the Chromium build for the updated Playwright is not installed (`playwright install` needed). That is a local setup problem, not a code failure.
- **Options considered:** None. These were review fixes under the testing strategy already logged.
- **Decision & justification:** Unresolved (not student's call): nothing new to decide.
- **Concepts explained:** None new.
- **TODO:** Install the Playwright browsers and re-run `pnpm e2e`. `App.tsx` renders a "Spinner Test" with an `overlay` spinner in the header on every page. Its absolutely positioned overlay may cover the nav links. `AboutPage.test.tsx` still uses `getByText`. Line 19 of `RootError.tsx` is not covered. MSW justification still owed. Unit vs E2E split of the journeys. Playwright `baseURL` vs `/rs-react/`. Hard refresh of deep links on Pages.

## 2026-12-21 — Testing strategy: MSW reason and unit vs E2E split

- **Did:** No code. The student gave the reason still owed for MSW and split the journeys between unit and E2E tests.
- **Options considered:** For each journey: a unit/RTL test with a memory router and mocked network vs an E2E test against the built app, or both. Criteria: does proving it need a real browser, the built app and a real URL, or is a memory router in RTL enough? The list to cover is in `docs/TASK.md` Features 8–9.
- **Decision & justification:**
  - MSW (justification owed in the previous entry, now given): "msw intercepts real HTTP requests, so the app's own fetch code runs unchanged in tests."
  - Unit: spinner, routing links pointing to the right routes, root errors. E2E: clicking through the paginated list, typing and submitting a search.
- **Concepts explained:** None new.
- **TODO:** Compared with `docs/TASK.md`, the split is not complete. Feature 9 also needs E2E for opening and closing a detail view and for hitting a 404. Feature 8 also needs unit tests for pagination and the detail view. Earlier items still open: the overlay spinner in the `App` header, installing the Playwright browsers and re-running `pnpm e2e`, `AboutPage.test.tsx` using `getByText`, Playwright `baseURL` vs `/rs-react/`, and hard refresh of deep links on Pages.

## 2026-12-21 — Testing strategy: pagination tests; spinner test removed from header

- **Did:** The student removed the "Spinner Test" overlay from the `App` header. `pnpm e2e` now fails before any test runs: the `webServer` build (`tsc --noEmit`) stops on `App.tsx:11`, where `Spinner` is still imported but no longer used (`pnpm lint` flags the same line). The Playwright browsers are now installed.
- **Options considered:** Same as the previous entry: for each journey, a unit/RTL test vs an E2E test, judged by whether proving it needs a real browser, the built app and a real URL.
- **Decision & justification:** Pagination unit tests: "?page=2 shows the second page, next button updates the URL." E2E adds what the memory router can't show: "navigation history, reloads."
- **Concepts explained:** `playwright test` builds the app through `webServer.command`. A type error stops that build, so no spec runs, and the only message is "webServer was not able to start".
- **TODO:** Remove the unused `Spinner` import and re-run `pnpm e2e`. Detail-view unit tests are still undecided (what to check when `/details/:id` loads, and when the API returns an error). Earlier items still open: `AboutPage.test.tsx` using `getByText`, Playwright `baseURL` vs `/rs-react/`, and hard refresh of deep links on Pages.

## 2026-12-21 — All checks green

- **Did:** The student removed the unused `Spinner` import from `App.tsx`. Checked: lint and format clean, 7 unit tests pass, coverage 95.65% statements and 86.95% branches. `pnpm e2e` passes (the About navigation spec).
- **Options considered:** None. Fix only.
- **Decision & justification:** Unresolved (not student's call): nothing to decide in this step.
- **Concepts explained:** None new.
- **TODO:** Detail-view unit tests are still undecided (what the user sees when `/details/:id` loads, and when the API returns an error). Earlier items still open: `AboutPage.test.tsx` using `getByText`, Playwright `baseURL` vs `/rs-react/`, and hard refresh of deep links on Pages.

## 2026-12-21 — Feature 2 (Router & nested layout) checked against TASK.md

- **Did:** No code. Feature 2 was checked against its two requirements. SPA mode: the client-only `createBrowserRouter` + `RouterProvider`, with no server rendering. Shared layout: `App` renders the header and nav and puts child routes (index, `about`, `*`) inside `<Outlet />` in `<main>`. All checks pass. The work is not committed yet.
- **Options considered:** None. Verification only.
- **Decision & justification:** Unresolved (not student's call): nothing to decide. The student asked whether Feature 2 can be closed. Both requirements are met.
- **Concepts explained:** None new.
- **TODO:** No test yet shows the layout and a child route on the same screen. The SPA fallback for deep links and reloads on GitHub Pages is required by Technical Requirement 5, not by Feature 2, and is still open. Detail-view unit tests are still undecided. `AboutPage.test.tsx` still uses `getByText`. Playwright `baseURL` vs `/rs-react/`.

## 2026-12-21 — Feature 2 closed: explain-back on SPA mode

- **Did:** No code. The student closed Feature 2 after explaining SPA mode back.
- **Options considered:** None. This was an explain-back.
- **Decision & justification:** Unresolved (not student's call): nothing to decide.
- **Concepts explained:** Explain-back (correct): "browser handles the click on a link via the Router, server not involved; the server has a single HTML and there is no rendered HTML for each route." Added: the server doesn't generate the HTML per request. `vite build` writes one static `index.html` at build time, and the server only hands out files. That is also why a reload of `/rs-react/about` on GitHub Pages gets a 404: no `about` file exists on the server, so the SPA fallback (Technical Requirement 5) is needed.
- **TODO:** Commit the work. SPA fallback on Pages. Detail-view unit tests undecided. Optional test showing the layout and a child route together. Playwright `baseURL` vs `/rs-react/`.

## 2026-12-21 — SPA fallback on GitHub Pages

- **Did:** No code yet. The approach is chosen.
- **Options considered:** Approach: `404.html` as a copy of `index.html`, a redirect `404.html` that encodes the path into a query string and restores it with `history.replaceState`, or a hash router (`createHashRouter`). Criteria: the HTTP status for deep links, whether the URL schema already chosen (`/details/:id?page=…`) is kept, and how much extra code to maintain. Where the copy happens: a `cp` step in CI, a `postbuild` script in `package.json`, or a Vite plugin. Criteria: whether a local `pnpm build` also produces the file, whether it works on Windows, and whether a reviewer can see where the file comes from. Reading: GitHub Pages docs on custom 404 pages.
- **Decision & justification:**
  - Approach: copy `index.html` to `404.html`. "App will boot, read window.location and load the correct page." The student first planned to strip the basename by hand. Corrected: `createBrowserRouter`'s `basename` already does it.
  - Where: a `postbuild` script using Node's `copyFileSync('dist/index.html', 'dist/404.html')`. Declined by student: chose `postbuild` + `copyFileSync` but gave no reason over a CI step or a Vite plugin. Justification still owed.
- **Concepts explained:** GitHub Pages serves `404.html` for any path it has no file for (with HTTP status 404). The router's `basename` strips `/rs-react` from `window.location` before matching routes.
- **TODO:** Implement it and check that `dist/404.html` exists after a local `pnpm build`. pnpm handles `pre`/`post` scripts differently from npm, so confirm the script runs. After deploying, reload `/rs-react/about` on Pages to check. Still open: detail-view unit tests, the list loader decision (Feature 3), and Playwright `baseURL` vs `/rs-react/`.

## 2026-12-21 — SPA fallback verified on GitHub Pages

- **Did:** Committed in `a6d2454`. The copy to `404.html` sits at the end of the `build` script itself (`tsc --noEmit && vite build && node -e "...copyFileSync('dist/index.html','dist/404.html')"`). It is not in a separate `postbuild` script, which is what the earlier entry recorded. The student confirmed that build and the Pages deploy pass, and that reloading `/rs-react/about` on Pages loads the About page.
- **Options considered:** None new. This step implements the earlier SPA-fallback decision.
- **Decision & justification:** Unresolved (not student's call): nothing new to decide. The reason for where the copy happens (build script vs CI step vs Vite plugin) is still owed from the earlier entry.
- **Concepts explained:** None new.
- **TODO:** Give the one-line reason for where the copy happens.

## 2026-12-21 — Testing strategy: coverage target and first E2E journeys

- **Did:** No code. The student restated the unit vs E2E split.
- **Options considered:** Same criteria as before: does proving it need a real browser, the built app and real history, or is a memory router in RTL enough? Reading: `docs/README.md` → Vitest / RTL / Playwright links, and `docs/TASK.md` Features 8–9.
- **Decision & justification:** Unit tests cover components and routing to reach the coverage bar. Feature 9 E2E covers the harder journeys: "pagination list changing, history back checking".
- **Concepts explained:** None new.
- **TODO:** E2E still has to cover opening and closing a detail, search, and a 404 (Feature 9). The spec structure (page-object helper vs inline selectors) is still undecided.

## 2026-12-21 — Feature 3: invalid `page` values

- **Did:** No code yet. The rule for the `page` search param is chosen.
- **Options considered:** For a non-numeric `page`: redirect in the loader before data loads vs fix it in the component after render. Edge cases: missing, `0`, negative, decimal, and past the last page. For each: redirect to `page=1`, clamp to the last page, show a not-found state, or decide later. Criteria: the URL must always match the visible page, Back must not land on a bad URL, and reloading a shared link must give the same result. Reading: `docs/router.md` → _URL values_, _Hooks_; `docs/TASK.md` Feature 3 and FAQ.
- **Decision & justification:**
  - Non-numeric `page`: the loader redirects to `page=1` before data loads. "So no history, and show 1 in URL and render 1."
  - Edge cases: every invalid value (missing, `0`, negative, decimal, past the last page) redirects to `page=1`. Declined by student: chose this rule but gave no reason. Justification still owed.
- **Concepts explained:** When a loader throws `redirect(...)`, the bad URL is never committed to history. The student will prove that with the E2E back-button test.
- **TODO:** Justification owed for the edge-case rule. Open question: "past the last page" is only known after the API answers (`info.pages`, or the API's error), so how does that case fit "redirect before loading"?

## 2026-12-21 — Route shape: pathless layout route for the list

- **Did:** No code yet. The route structure for the list and detail views is chosen.
- **Options considered:** The list loader on the root route, a pathless layout route wrapping the index and `details/:id`, or a loader on each child route. Criteria: does the list stay on screen while a detail is open, which routes fetch the list, and when the loader re-runs. Reading: `docs/router.md` → _Routing_ (layout routes) and the data-loading links.
- **Decision & justification:** A pathless layout route owns the list loader and wraps `/` and `details/:id`. "A pathless route matches / and /details/5, so /details/5?page=2 is the same page as the list; opening details would drop the list otherwise. /about should not fetch the list."
- **Concepts explained:** By default a parent loader re-runs when its route params or the search string change.
- **TODO:** The student writes the pathless route and the list loader in `src/routes.tsx`. Explain-back owed: why opening `/details/5?page=2` from `/?page=2` doesn't refetch the list. Afterwards, review the `useMatch` pair for `aria-current` in `src/App.tsx`.

## 2026-12-21 — Feature 3: invalid `page` values, revised

- **Did:** No code yet. The student revised the edge-case rule from the previous Feature 3 entry. Checked against the Rick & Morty API: `?page=999`, a search with no match, and a search with a page past its end all return the same `404 {"error":"There is nothing here"}`.
- **Options considered:** Same as the previous entry. The open question was how a page past the last one fits "redirect before loading", since only the API knows where the list ends.
- **Decision & justification:** A value that isn't a whole number (`abc`, `0`, negative, decimal, missing) still redirects to `page=1` before loading. A valid whole number goes to the API: "for valid numbers we search first, if nothing - not found error, and link to 1st page". The student's cases:
  - no search, `page=1`, 404 → "server error", link to `page=1`;
  - no search, `page=999`, 404 → "page 999 doesn't exist";
  - `search=xxxx`, `page=1`, 404 → "No characters match xxxx";
  - `search=yyyy`, `page=999`, 404 → "page 999 doesn't exist for yyyy", link to `?search=yyyy&page=1`.
    This replaces "every invalid value → `page=1`". The justification owed in the previous entry is now given.
- **Concepts explained:** The API sends the same 404 body for "page too far" and "no match", so the app tells them apart by its own `page` and `search` values, not by the response.
- **TODO:** Missing cases: a real failure (5xx, or `fetch` throwing when offline); what link "No characters match" offers; the link for "page 999 doesn't exist" with no search. Still to decide: where the message renders (an `errorElement` on the pathless route vs the list component showing an empty state).

## 2026-12-21 — Feature 3: where list errors and empty results render

- **Did:** No code yet. The student filled the gaps in the revised Feature 3 rule and chose where each outcome renders.
- **Options considered:** The loader throws (a `Response` or `data()`) and an `errorElement` renders the message, vs the loader returns an "empty / not found" result and the list component renders it. Criteria: which UI stays on screen (header, nav, search box), whether "no characters match" is a failure or a normal answer, whether the user can fix the search on the spot, and how easy each is to test with MSW. Reading: `docs/router.md` error-handling and data-loading links (`errorElement`, `useRouteError`).
- **Decision & justification:**
  - Real failures (5xx, or `fetch` throwing when offline) show "Connection error".
  - A search with no match on `page=1`: the loader returns an empty result, and the list component shows a notification. "It's not an error, just a notification."
  - Not found (a page past the end) and failures: the loader throws with `data(...)` and an `errorElement` renders the message.
- **Concepts explained:** None new.
- **TODO:** Choose which route gets the `errorElement` (the pathless list route or the root). Decide whether the search box is still on screen when the error renders. Still open: the link for "page 999 doesn't exist" when there is no search. Next step: the student writes the pathless route and the list loader in `src/routes.tsx`.

## 2026-12-21 — Feature 3/5: what stays on screen when the list errors

- **Did:** No code yet. The student settled the last open points from the previous entry.
- **Options considered:** `errorElement` on the pathless list route vs on the root (`RootError`). Criteria: what stays on screen when the list loader throws, and where the search box lives in relation to the element that gets replaced.
- **Decision & justification:**
  - The header and the search box stay on screen when the list errors. "Search box must read its value from the URL."
  - With no search, "page 999 doesn't exist" links to `?page=1`. A new search also resets the state.
- **Concepts explained:** An `errorElement` replaces only its own route's element. Anything rendered by a route above it stays on screen.
- **TODO:** Put the `errorElement` and the search box so that the box is outside the part that gets replaced. Keep the input in sync with the URL on Back/Forward, not only on first render. Next step: the student writes the pathless route and the list loader.

## 2026-12-21 — Feature 3/5: list loader, pathless route and search box, first slice (student-written, reviewed)

- **Did:** The student wrote `src/catalog/`. `ListLoader.ts` has typed `Character` / `CharactersResponse` models, a page format check, a fetch wrapper that throws "Connection error" (503) when `fetch` fails or the response isn't ok, and the 404 cases from the logged table as `data<ListErrorData>(...)` throws. `CatalogList.tsx` lists names, shows "No characters match …" for an empty result, and renders `<Outlet />`. `ListError.tsx` is the `errorElement` of the pathless route. It reads the message and link with a type guard, with no cast. `SearchBox.tsx` is rendered by `App` in the header and navigates to `/?search=…&page=1` on submit. `routes.tsx` now has a pathless route with `listLoader`, `CatalogList` and `ListError`, wrapping the index and `details/:id` (placeholder). `App.test.tsx` now renders `/about`. Checked: typecheck, lint and format clean, and 7 unit tests pass. `pnpm coverage` fails: 30% statements, `src/catalog` at 1.9%.
- **Options considered:** Keeping the input in sync with the URL: a `key` that remounts an uncontrolled input vs a controlled input synced to the URL. Criteria: does Back/Forward update the box, and is any typed text lost.
- **Decision & justification:**
  - The search box lives in `App`, above the pathless route, so on a list error only the `Outlet` content is replaced and the header and search box stay. This follows from the previous entry.
  - The input uses `key={search}` with `defaultValue`. "Keep update the list on the new search."
- **Concepts explained:** None new yet.
- **TODO (review findings):**
  - **Bug:** when the page format check fails, the loader builds `url` with `page=1` but then throws `redirect(path)` without its query. `/` (no `page`) redirects to `/`, which fails the check again, so it loops. `?search=rick&page=abc` loses the search.
  - `isPageNumberValid` is true when the page is _invalid_.
  - The submit handler is typed `ChangeEvent<HTMLFormElement>`, but it handles a submit event.
  - `as CharactersResponse` and `[] as Character[]` are casts. Decide whether to trust the API shape, and type the loader's return so the empty array needs no cast.
  - An aborted request (fast navigation) is reported as "Connection error". Check whether that matters.
  - No pagination controls yet (Feature 3), and no spinner while the list loads.
  - Coverage is below the thresholds: the catalog has no tests, and MSW is not set up yet (logged earlier, to come with Feature 8).
  - Explain-back owed: why does a changed `key` make the input show the new URL value?

## 2026-12-22 — Feature 3/8: pagination, card images and unit tests (student-written, reviewed)

- **Did:** The student added `Pagination` (above and below the list), card images, a loading spinner for page and search changes, `src/styles/global.css`, and unit tests for the loader, list, pagination, search box and list error. Fixed from the last review: the redirect now keeps its query (no more loop), the misleading `isPageNumberValid` name, the submit event type, and the `[] as Character[]` cast. An aborted request now has its own 499 case. Checked: typecheck, lint and format clean, 34 unit tests pass, coverage 92.63% statements and 84.15% branches (it was 30% statements). Not committed yet.
- **Options considered:**
  - Network mocking: the log says MSW, but `ListLoader.test.ts` stubs `fetch`. Keep the stub, move to MSW, or defer. Criteria: what each can check about the request, setup cost, reuse for the detail view tests.
  - Search input sync: the log says `key={search}`, but `SearchBox.tsx` sets `inputRef.current.value` in an effect and on submit. Ref + effect, `key={search}`, a controlled input, or defer. Criteria: Back/Forward, focus after Enter, unsaved typed text, who owns the value, and the task's rule on direct DOM manipulation.
- **Decision & justification:**
  - MSW, as already logged: "msw intercepts real HTTP requests, so the app's own fetch code runs unchanged in tests." The loader tests will move to it.
  - Controlled input, replacing `key={search}`. Declined by student: chose it but gave no reason. Justification still owed.
- **Concepts explained:** None new.
- **TODO (review findings):**
  - Decide how the controlled value follows the URL on Back/Forward: an effect that sets state, a `key` on the component, or comparing with the previous URL value during render.
  - Untested: the redirect for an invalid `page`, `fetch` failing, an aborted request, the link in `ListError`, the catalog through the real `routes`, and the search box showing only on the catalog.
  - `ListError.test.tsx`: "renders link…" checks no link, and the plain-text case repeats the first test.
  - `Pagination` reads `key` as a prop, and React warns about it.
  - `.catalog` is defined twice in `CatalogList.module.css`. Check what the spinner overlay covers.
  - Typos in test names. `describe('listUrl')` tests the loader.
  - Explain-back owed: why opening `/details/5?page=2` from `/?page=2` doesn't refetch the list.

## 2026-12-22 — Loading overlay scope and review fixes (student-written, reviewed)

- **Did:** The student put `position: relative` on a new `.listArea` wrapper in `CatalogList`, so the overlay covers only the list area (list and both paginations) and not the header. They reworked `ListError.test.tsx` into four cases: an unexpected error, a message with a link (checks the `href`), a message with no link, and a plain text error. They removed the `key` prop from `Pagination` (the React warning is gone), the duplicate `.catalog` block (the flex version stays), and most test-name typos. Checked: typecheck, lint and format clean, 35 unit tests pass, coverage 92.63% statements and 85% branches. `ListError.tsx` is fully covered.
- **Options considered:** What the overlay covers while the list loads: the whole screen, only the list area, or a spinner with no overlay. Criteria: can the user search or leave during a slow load, what happens on a second click on Next, and how the user knows the old cards are out of date.
- **Decision & justification:** Only the list area. "User should be able to change the search, or go to another page", so the overlay "covers only the list (which is loading)".
- **Concepts explained:** An `absolute` element is placed against its nearest positioned ancestor. A key tells React which item an element is, not where it is. Explain-back (correct): with `key={index}`, page 2 has the same keys as page 1, so React keeps the DOM nodes and only changes the text and image. The student also noted that the overlay blocks the mouse and touch, but not Tab and Enter.
- **TODO:** The `Outlet` is inside `.listArea`, so the overlay will also cover an open detail: revisit with Feature 4. Two `SearchBox` test names and `describe('listUrl')` still need fixing. Next: the controlled search input (reason still owed, and how it follows the URL), then MSW and the untested loader cases.

## 2026-12-22 — Feature 5: controlled search input and how it follows the URL

- **Did:** No code yet. The student gave the reason still owed for the controlled input and chose how it follows the URL.
- **Options considered:** An effect that sets state when `search` changes, a `key` on `<SearchBox>`, or comparing with the previous `search` during render. Criteria: number of renders and what is on screen in between, focus after Enter, text the user is still typing, and being able to explain why it doesn't loop. Reading: react.dev, "You Might Not Need an Effect".
- **Decision & justification:**
  - Controlled input: "React owns state and I can compare it on the fly." The student added that with a `key` they would have no control over the search box, and that the task doesn't require a controlled input.
  - Follow the URL by comparing the current value with the one from the previous render.
- **Concepts explained:** None new.
- **TODO:** The student rewrites `SearchBox.tsx` and adds a test for Back. Explain-back owed: why setting state during render doesn't loop here.
