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

## 2026-12-09 — Plan, step 1: components and folder structure

- **Did:** Confirmed the GitHub Pages deploy works (checked by hand after the push). Planned the components `SearchBar`, `WeatherCard`, `SavedLocations` and `ErrorBoundary`, and the folders `api/`, `hooks/`, `components/` and `interfaces/`. Tests sit next to their source files.
- **Options considered:** Whether the forecast graph is in scope (criteria: does it serve a requirement, its extra test and coverage cost, how to draw it without a library). What `api/` owns versus `hooks/`. Where the saved-locations update logic lives. Tests next to the source vs in a `__tests__/` folder (criteria: how easy they are to find, what moves together on a rename, what the starter already does).
- **Decision & justification:**
  - Forecast graph: out of scope for now — "it's a nice-to-have".
  - `api/` holds plain request functions only, like `searchLocation()` and `getWeather()`, with no state and no chaining. `hooks/` holds the flow: what happens when Search is clicked, chaining geocoding into weather, handling responses and errors — "to separate logic and chaining from direct API calls".
  - Tests: each test file sits next to its source file, with the same name plus `.test` — "I can see at once which files have tests; imports stay short; moving or deleting a component takes its test with it".
  - `interfaces/` is a separate folder "to keep them separate from other code".
  - Where the saved-locations update logic lives: Deferred by student — revisit in step 2 together with the `useState` vs `useReducer` decision. It is still required (Feature 4, and Feature 8 tests it).
- **Concepts explained:** Open-Meteo search takes two calls: geocoding turns the name into coordinates, then the forecast call returns the weather. Passing an `AbortSignal` from the hook down to the API functions lets an effect's cleanup cancel requests.
- **TODO:** Step 2, state: what each component holds and where it lives. Also decide where the update logic lives, and whether the API functions accept an `AbortSignal`.

## 2026-12-11 — Plan, step 2: state tools

- **Did:** Planned the state for each component. No code yet.
- **Options considered:** `useState` vs `useReducer` for the saved-locations collection and each item's fetch lifecycle. Criteria: whether add, remove and refetch stay consistent; how `idle → loading → success/error` is expressed for each item; how to unit-test the update logic on its own. Reading: `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`).
- **Decision & justification:**
  - Controlled search input (`SearchBar`) and selected units (`App`): `useState` — "simple read/write that replaces the whole value".
  - Saved-locations collection: `useReducer` — "each item will have several states and several actions arriving in any order, so all the transition logic sits in one place instead of being spread across `setState` calls; a pure function is easier to test, with no mocks". The student also noted that the duplicate check is just an `if` and would be about as easy with `useState`, so it doesn't decide the choice. Provisional: the student will confirm it once the `SavedLocations` logic is sketched, before any Feature 4 code.
  - Where the update logic lives (deferred in step 1): still open; it follows from the collection decision.
- **Concepts explained:** A duplicate check works with either tool, so it doesn't decide between them. The criteria above (per-item lifecycle, consistent updates, testing the logic without rendering) do.
- **TODO:** Confirm the collection tool before any Feature 4 code. Decide whether the API functions accept an `AbortSignal`.

## 2026-12-13 — Plan, step 3: saved-locations actions

- **Did:** Listed the actions for the saved-locations list. No code yet.
- **Options considered:** Confirm `useReducer` or switch to `useState` once the actions are listed. Criteria from step 2: whether add, remove and refetch stay consistent, how each item's lifecycle is expressed, and whether the logic can be tested without rendering. Reading: `docs/hooks.md` → Advanced Hooks (`useReducer`).
- **Decision & justification:**
  - Collection tool: `useReducer`, now confirmed — "all of those actions change the same list".
  - Actions: `add` (Save button: adds a new item to the list), `remove` (by id), `start` (on mount or refresh: status `loading`, error cleared), `success` and `error` (both ignored if the item has been removed), `initialStart` (load the saved items at startup).
  - Where the update logic lives (deferred in step 1): `hooks/savedLocationsReducer.ts`. Reason not given yet; the student has been asked.
  - What localStorage keeps: only id, name, country, latitude and longitude. Weather, status and error stay in memory for the session. Reason not given yet; the student has been asked.
- **Concepts explained:** A reducer must be pure: it can't read localStorage or start requests itself. Data from outside has to come in through an action's payload or through how the reducer's state is initialized.
- **TODO:** `units` is missing from the stored fields, and `country` isn't part of the fixed `SavedLocation` shape. `error: null` doesn't match `error?: string`. Give reasons for the file location and the stored fields. Decide how `initialStart` gets the stored data, and whether the API functions take an `AbortSignal`.

## 2026-12-14 — Plan, step 3 (continued): stored fields and loading at startup

- **Did:** Closed the open points from step 3. No code yet.
- **Options considered:** How the stored items reach the reducer: dispatch an action after mount vs the `init` argument of `useReducer`. Criteria: whether the first render shows an empty list, how it fits with `useLocalStorage`, how easy it is to test. Reading: `docs/hooks.md` → Advanced Hooks (`useReducer`). Where the reducer file lives: `hooks/`, a `reducers/` folder, or next to `SavedLocations` (criteria: what you'd look for in the project, what moves together on a rename).
- **Decision & justification:**
  - Stored fields: `id`, `name`, `latitude`, `longitude`, `units` (`'metric' | 'imperial'`); `country` dropped — "keep the shape from the task".
  - Clearing the error: `error` is either unset (`undefined`) or a string; no `null`.
  - Loading at startup: the `init` argument of `useReducer` — "dispatching after mount shows an empty list for a moment; with `init` the locations are there before the first render, and tests are simpler without that empty first render". Reading and writing storage go in separate functions, `readStorage` and `writeStorage`, not in the reducer.
  - Reducer file: `hooks/savedLocationsReducer.ts` — "`SavedLocations` never calls the reducer, so it doesn't belong beside the component; for a task this small it sits next to the hook that uses it, the same reasoning as keeping tests next to their files (easy to rename or delete)".
  - Storing weather in localStorage: Deferred by student — "probably a good reason to store it"; revisit and test once fetching works.
- **Concepts explained:** An optional field (`?:`) is either the given type or `undefined`, so `null` doesn't fit it. The `init` function runs only once, on the first render.
- **TODO:** How `useLocalStorage` (Feature 5) relates to `readStorage`/`writeStorage` and the `init` argument. The status stored items start with after a reload. What happens when the stored data is missing or invalid. Whether the API functions take an `AbortSignal`. Revisit storing weather.

## 2026-12-14 — Plan, step 4: `useLocalStorage` and status after a reload

- **Did:** Settled the shape of `useLocalStorage` and the status items start with after a reload. Planning stops here and coding starts with Feature 2. No code yet.
- **Options considered:** Whether `useLocalStorage` holds the read/write helpers or uses them from outside; which status a restored item starts with; what happens when stored data is missing or invalid. Criteria: reuse for keys other than saved locations, and keeping the reducer pure.
- **Decision & justification:**
  - `useLocalStorage`: generic and reusable; the helpers `readLocalStorage`/`writeLocalStorage` live inside it. It reads in its init and writes in an effect — "so it can store a second key, e.g. the units". Names may change once coding starts.
  - Status after a reload: `idle`, meaning "not fetched yet"; then `loading` when a fetch starts, and `success` or `error`.
  - Missing or invalid stored data: Deferred by student — "more changes will show up once I actually start coding"; revisit when writing `useLocalStorage`.
- **Concepts explained:** None new.
- **TODO:** When writing `useLocalStorage`, decide how its stored value reaches the reducer's `init` without keeping two copies of the list. Handle missing or invalid stored data. Decide whether the API functions take an `AbortSignal` before the Feature 3 fetch code. Revisit storing weather.

## 2026-12-14 — Plan, step 4 (resolved): missing or invalid stored data

- **Did:** Resolved the point deferred earlier today. No code yet.
- **Options considered:** Where to catch missing or invalid data (in the read helper vs in the caller) and whether the user sees anything. Criterion: a reload must never crash the app.
- **Decision & justification:** `readLocalStorage` catches the error and returns a fallback (an empty list for saved locations); the user is shown nothing — "missing or broken data should be handled in `readLocalStorage`".
- **Concepts explained:** None new.
- **TODO:** Since the hook is generic, decide where the fallback comes from for keys that aren't lists, like units. Decide how to handle data that parses but has the wrong shape.

## 2026-12-14 — Feature 2: where the units state lives

- **Did:** Added a separate `UnitSelect` component to the plan (it wasn't in step 1). Confirmed that the units state lives in `App`. No code yet.
- **Options considered:** Units state inside `SearchBar` vs lifted to a parent. Criterion: which components read or change the value.
- **Decision & justification:** Units state in `App` — "`App` is the nearest parent of `SearchBar` and `UnitSelect`, which in my head are separate components".
- **Concepts explained:** Lifting state up: state lives in the nearest common parent of the components that use it.
- **TODO:** Check which other parts read the units (the fetch, and saving with the result) and whether that still points to `App`. Keep the selector next to the Search button and inside the same form.

## 2026-12-14 — Feature 2: units and the search form

- **Did:** Closed both TODOs from the previous entry. No code yet.
- **Options considered:** Whether `units` is needed beyond the two components, and whether `UnitSelect` sits inside or beside the search form. Criterion: Enter submits both values, and the selector sits next to the Search button as the task requires.
- **Decision & justification:**
  - Units state stays in `App` — "the weather fetch needs the units too, and for now I see that at the app level".
  - `UnitSelect` renders inside the search `<form>` as a child, next to the Search button.
- **Concepts explained:** None new.
- **TODO:** Choose how `UnitSelect` gets into the form: `SearchBar` renders it and passes the units props through, or `App` passes it in as `children`.

## 2026-12-14 — Types: `src/interfaces/weather.ts`

- **Did:** The student wrote `Units`, `Status`, `Weather` and `SavedLocation` in one file, `src/interfaces/weather.ts`. The shape matches `docs/TASK.md`. The inline `weather` object is pulled out as a named `Weather` interface, and its fields are unchanged.
- **Options considered:** One file for all the weather types vs one file per type. Criterion: how many types there are now and how easy they are to find.
- **Decision & justification:** One file — "for the current small scale".
- **Concepts explained:** None new.
- **TODO:** Decide what `tempC` holds when `units` is `imperial`. Choose how `UnitSelect` gets into the search form (A: `SearchBar` passes the props through, or B: `App` passes it as `children`).

## 2026-12-14 — Feature 2: how `UnitSelect` gets into the search form

- **Did:** Chose how `UnitSelect` is composed into the search form. No code yet.
- **Options considered:** A: `SearchBar` renders `UnitSelect` and passes the units props through. B: `App` passes `<UnitSelect>` to `SearchBar` as `children`. Criteria: what `SearchBar`'s props have to hold, which component changes when another control is added, who decides the layout, and how to test `SearchBar` on its own. Reading: react.dev → Passing Props to a Component → "Passing JSX as children".
- **Decision & justification:** Declined by student — chose B (`UnitSelect` passed as `children`) but gave no reason. Justification still owed.
- **Concepts explained:** None new.
- **TODO:** One-line reason for B. Decide what `tempC` holds when `units` is `imperial`.

## 2026-12-14 — Feature 2: `SearchBar`, `UnitSelect`, layout (first draft)

- **Did:** The student wrote `SearchBar` (a controlled input with `useState`; submit trims the text and ignores it if empty; `UnitSelect` comes in as `children`), `UnitSelect` (no state of its own, typed `units` / `onUnitsChange`), and an `App` layout with search and results sections. `App` keeps a `searchQuery` (`SearchRequest`: query + units, captured on submit). The student added `interfaces/search.ts` (`SearchRequest`) and moved `Status` to `interfaces/shared.ts`. No API calls yet. Reviewed: lint fails (unused `searchQuery`; `role="search"` flagged in favour of the `<search>` element), format fails, the starter smoke test fails because the heading was removed, `tsc` reports `searchQuery` unused.
- **Options considered:** Review only, no new decision point.
- **Decision & justification:** Moving `Status` to `shared.ts`: reason not given yet; the student has been asked. Storing the submitted search as `searchQuery` state in `App` is the first step towards the open Feature 3 question of what triggers the fetch effect. It is still to be confirmed there.
- **Concepts explained:** Review points: a `console.log` left in the submit handler (the console has to stay clean); the `<select>` has no label; the `as Units` cast after a check (vs a type guard); setter names that don't match their state (`searchValue` / `setQuery`).
- **TODO:** Fix lint, format and the smoke test. Give reasons for B (`children`) and for `shared.ts`. Decide what `tempC` holds for `imperial`.

## 2026-12-14 — Feature 2: fixes, the units type guard, first tests

- **Did:** The student fixed the review points from the first draft. Removed the `console.log`; renamed the setter to `setSearchValue`; dropped `role="search"`; gave the `<select>` a label (`hidden` attribute); made `children` optional; showed `searchQuery` in the results section as a placeholder. Added `constants/units.ts` (`UNITS` tuple, `UNIT_LABELS`) and `helpers/units.ts` with the type guard `isUnitsCorrect(value: unknown): value is Units`. Wrote tests: `units.test.ts` (the guard), `SearchBar.test.tsx` (controlled input, trimming, Enter, empty submit ignored, children), `UnitSelect.test.tsx` (options, controlled value, change callback, invalid value ignored), and `App.test.tsx` (the submitted search carries the selected units), replacing the starter smoke test. Status: 16 tests pass, 100% coverage, `tsc` clean, lint has 0 errors and 4 warnings, format fails on 4 files.
- **Options considered:** Review only. The new `helpers/` and `constants/` folders weren't in the step 1 plan.
- **Decision & justification:** Moving the units check into a helper: the student chose it so it can be tested on its own (it has a test file). Reasons for the `helpers/` and `constants/` folders: not given yet; the student has been asked.
- **Concepts explained:** A type guard (`value is Units`) narrows the type at the call site, so a later `as` cast isn't needed.
- **TODO:** Close Feature 2: format, the remaining review points, the owed reasons (B `children`, `shared.ts`, new folders, `tempC` for imperial), the explain-back, then a commit.

## 2026-12-14 — Feature 2: App test and the placeholder text

- **Did:** Review follow-up. No code change.
- **Options considered:** Rewrite the App test now vs when the placeholder is replaced.
- **Decision & justification:** Deferred by student — "the test will be adjusted due to new logic, out of the Feature 2 scope"; revisit in Feature 3, when the results area shows real data.
- **Concepts explained:** None new.
- **TODO:** Rewrite `App.test.tsx` in Feature 3. Resolve the 4 lint warnings (locations given to the student).

## 2026-12-14 — Feature 2: lint warnings and test cleanup

- **Did:** The student split `SearchBar.test.tsx` into two `describe` blocks (rendering, search logic) and removed the duplicate submit test. The children test now checks the order (`['Test', 'Search']`). Rewrote `units.test.ts` with `it.each`, which also clears the `no-useless-undefined` warning without silencing the rule. Removed the `as Units` cast now that the type guard narrows the type. Replaced the `hidden` label with a `.visually-hidden` class (`src/index.css`, imported in `main.tsx`). Status: lint 0 warnings and 0 errors, format clean, `tsc` clean, 16 tests pass.
- **Options considered:** For the `max-lines-per-function` warnings in test files: split the `describe` blocks, remove duplicate tests, or relax the rule for `*.test.tsx`. Criteria: whether the limit protects anything in a test file, whether the split groups tests in a way that means something, and how a reviewer sees a config override.
- **Decision & justification:** Split the blocks and removed the duplicate test, keeping the rule as it is. Reason not given in words yet.
- **Concepts explained:** The `hidden` attribute hides a label from assistive tech as well as from view. A visually-hidden class keeps it available to screen readers and to `getByLabelText`.
- **TODO:** `getAllByLabelText('Units')[0]` in `App.test.tsx` (folded into the deferred Feature 3 rewrite). Owed reasons: B `children`, `shared.ts`, the `helpers/` and `constants/` folders, `tempC` for imperial. Explain-back on `units`. Commit Feature 2.

## 2026-12-14 — Feature 2: reasons and explain-back (closing)

- **Did:** The student gave the reasons owed for Feature 2 and explained the `units` data flow back. No code change.
- **Options considered:** See the earlier Feature 2 entries (composition A/B, lint options, folders, `tempC`).
- **Decision & justification:**
  - Splitting the test `describe` blocks instead of relaxing the rule: "less spaghetti code, splitting into smaller parts helps to understand each part better".
  - B (`UnitSelect` as `children`), replacing "Declined — justification owed" above: "`SearchBar` only owns the query and never uses units, so it keeps the parts small and simple".
  - `constants/`: "I don't want constants mixed up with interfaces". `helpers/`: "much easier to keep them separate to test them, and it keeps components cleaner".
  - `tempC`: keeps the name from the task and holds only the number in the location's units; "units live in `units`", so the display reads `units` for the label.
  - Moving `Status` to `shared.ts`: reason still owed.
- **Concepts explained:** Explain-back, in the student's words: "`App` holds units in state. `UnitSelect` only receives them and reports changes. `SearchBar` doesn't touch them at all. `searchQuery` holds the exact units that go with the location name at submit time; reading them later could store a location with the wrong units."
- **TODO:** Reason for `shared.ts`. Commit Feature 2. Feature 3: `AbortSignal`, what triggers the effect, error messages, rewrite `App.test.tsx`.
