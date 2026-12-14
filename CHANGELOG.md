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

## 2026-12-14 — Feature 3: what triggers the search fetch

- **Did:** Feature 2 committed (`dce7920`). Chose what triggers the search fetch. No code yet.
- **Options considered:** A: an effect that watches `searchQuery` and fetches when it changes. B: start the fetch in the submit handler, with no effect. Criteria: the task requires fetches to run through `useEffect`; what happens on a repeated identical submit; how each option cancels a stale search or cleans up on unmount. Reading: `docs/hooks.md` → Basic Hooks (`useEffect`); react.dev "You Might Not Need an Effect" → Fetching data.
- **Decision & justification:** A, an effect on `searchQuery` — "let's keep it simple".
- **Concepts explained:** None new.
- **TODO:** Decide what a repeated identical submit should do. Decide whether the API functions take an `AbortSignal`. Decide how failures become readable messages.

## 2026-12-14 — Feature 3: search request lifecycle and cancellation

- **Did:** The student described the search request lifecycle. No code yet.
- **Options considered:** Stale-request handling: A, an `AbortController` whose `signal` goes down to `fetch` and is aborted in cleanup, vs B, an ignore flag in the effect. Criteria: whether stale results can overwrite newer ones, whether the old request keeps running, the `api/` signature, keeping abort errors away from the user, and testability. Reading: `docs/hooks.md` → Basic Hooks (`useEffect`); react.dev "Synchronizing with Effects" → Fetching data; MDN `AbortController`.
- **Decision & justification:**
  - Cancellation: A, `AbortController` with `signal` passed to `fetch`. The reason is the user-facing cancel: "while loading, the submit button shows a spinner and says Cancel; if clicked, abort and return to the initial state".
  - Repeated submit of the same city (same or different units): fetch again — "local storage data on the same request could be outdated", so a new request is a refresh.
  - Request timeout: 45 s.
- **Concepts explained:** None new yet.
- **TODO:** Resolve the open questions raised with the student: the "disabled" vs clickable "Cancel" button; what Enter does while loading; how a Cancel click reaches the effect's controller; timeout vs user cancel (which one shows an error); what "initial state" means for an earlier result; whether a search for an already-saved city updates the saved item (overlaps Feature 4).

## 2026-12-14 — Feature 3: cancel, timeout and the loading UI

- **Did:** Resolved the open questions from the previous entry. No code yet.
- **Options considered:** See the previous entry (disabled vs Cancel button, how Cancel reaches the controller, timeout vs cancel, the earlier result, search vs saved item).
- **Decision & justification:**
  - While loading, the Search button and the input are disabled and a separate Cancel button appears beside Search, so Enter does nothing until loading ends.
  - Cancel calls `setSearchQuery(null)`. The effect depends on `searchQuery`, so its cleanup runs and calls `abort()`, and the controller never leaves the effect.
  - One combined signal (user abort + 45 s timeout). The `catch` checks `error.name`: `TimeoutError` shows "Server error, please try again"; `AbortError` shows nothing.
  - Cancel touches only the request in flight: the last successful result (e.g. London) stays, and the input keeps its text.
  - A search for an already-saved city should update the saved item: Deferred by student to Feature 4. In Feature 3 a search only shows the latest result.
- **Concepts explained:** `AbortSignal.timeout()` and `AbortSignal.any()`; a timeout rejects with `TimeoutError`, a manual abort with `AbortError`.
- **TODO:** Messages for the other failures (city not found, HTTP error status, network down). Define the `api/` signatures and types before writing any bodies.

## 2026-12-14 — Feature 3: who detects errors, who shows them

- **Did:** Chose where errors are detected and where they become messages. No code yet.
- **Options considered:** For not found / HTTP error status / network down: the `api/` function throws vs the hook checks the result; and what the user sees for each.
- **Decision & justification:** The `api/` functions detect each failure (including an empty geocoding result and `!response.ok`) and throw a typed error. The hook catches it and maps it to a readable message. Exact wording: Deferred by student — "to be explored during implementation".
- **Concepts explained:** `fetch` doesn't reject on HTTP error statuses (check `response.ok`); a city that doesn't exist comes back as 200 with no results; a network failure rejects with `TypeError`.
- **TODO:** Define the shape of the typed error. Write the `api/` response types and signatures before the bodies. Write the messages during implementation.

## 2026-12-14 — Feature 3: shape of the typed API error

- **Did:** Chose the shape of the error the `api/` layer throws. No code yet.
- **Options considered:** A: a custom `Error` subclass with a `kind` field, checked with `instanceof`. B: a plain `Error` with `name`/`cause` set to known strings. Criteria: telling your own errors apart from `AbortError`, `TimeoutError` and the network `TypeError` when `catch` gives `unknown`; checking every `kind` with a union + `switch`; how readable the tests are. Reading: MDN `Error` → Custom error types, `Error.cause`; TypeScript handbook → Narrowing (`instanceof`, discriminated unions).
- **Decision & justification:** A, a custom `ApiError` class — "I can isolate error-related logic there".
- **Concepts explained:** An `Error` subclass is allowed; the class-component restriction applies only to components.
- **TODO:** Define the `kind` union and decide what the class holds. Write the response types and the `api/` signatures before the bodies.

## 2026-12-14 — Feature 3: where `ApiError` lives

- **Did:** Chose the file location for `ApiError`. No code yet.
- **Options considered:** `api/`, `helpers/`, or elsewhere. Criterion: consistency with the earlier folder decisions.
- **Decision & justification:** `src/api/` — "stays with the files related to API calls".
- **Concepts explained:** None new.
- **TODO:** Decide whether `ApiError` holds only facts (`kind`, status, cause) or also the user message, and keep that consistent with "the hook maps errors to messages". Write the response types and the `api/` signatures before the bodies.

## 2026-12-14 — Feature 3: `api/` layer, first draft (review)

- **Did:** The student wrote the `api/` layer and its support files: `api/ApiError.ts` (a `kind` union from `API_ERRORS`, `status`, the static helpers `kindFromStatus` / `fromResponse`), `api/searchLocation.ts` (geocoding with runtime type guards, maps results to `GeoLocation[]`, throws `notFound` on empty results), `api/getWeather.ts` (forecast in the requested `temperature_unit`), `constants/api.ts`, `constants/errors.ts` (`API_ERROR_MESSAGES` and `REQUEST_ERROR_MESSAGES` for timeout/offline/unknown), `helpers/records.ts` (`isRecord`), `interfaces/openMeteo.ts`, and tests for `ApiError` and the `searchLocation` happy path. Status: 27 tests pass; `tsc` has 5 errors, all in `getWeather.ts`; lint has 1 error (unused `API_UNITS`).
- **Options considered:** Review only.
- **Decision & justification:** The user-facing messages live in `constants/errors.ts`, separate from `ApiError`, so the class holds only facts (`kind`, `status`). This matches "the hook maps errors to messages" (the open point from the `ApiError` entries). Validating API responses at runtime with type guards came from the student; the reason hasn't been stated yet.
- **Concepts explained:** Review points: `getWeather` still uses the old `ApiError(status, text)` signature; it imports a missing `constants/weather` while `API_UNITS` sits unused; field-name and type mismatches between the guard, the interface and the mapping (`temperature` vs `temperature_2m`, `time` string vs number); the geocoding base URL; interface fields that are required but aren't checked or present (`country`, `results`); every 4xx mapped to `notFound`; tests cover only the happy path.
- **TODO:** Fix `tsc` and lint. Decide what a search shows when geocoding returns several matches (a new decision). Decide what `fetchedAt` means. Add tests for the failure paths and for `getWeather`.

## 2026-12-14 — Feature 3: `api/` layer status check

- **Did:** Status check on the `api/` layer. Since the first review the student fixed `getWeather`: it now uses `ApiError(kind, status)` and `API_UNITS`, and there's a new `invalidResponse` kind. Status: `tsc` clean, lint clean, format clean, 27 tests pass.
- **Options considered:** Review only.
- **Decision & justification:** No new decision. Still owed: why API responses are checked at runtime with type guards. Still open: what a search shows when geocoding returns several matches; what `fetchedAt` means.
- **Concepts explained:** Review points still open. These are runtime bugs that `tsc` can't catch, because it trusts a guard's `value is X` without checking it. The `getWeather` guard checks `current.temperature` and a numeric `time`, while the API sends `temperature_2m` and the interface says `time` is a string, and it never checks `weather_code`. The geocoding URL points at the forecast host. The `openMeteo.ts` interfaces mark fields as required that the guards don't check and real data leaves out (`country`, `country_id`, `country_code`, `results`). `ApiError` maps every 4xx to `notFound`, its `status` is optional on the field but required in the constructor, and `super()` leaves `message` empty. Typos: `iaForcastResponce`, `errror`.
- **TODO:** Explain back how a guard that checks the wrong field still compiles. Fix the points above. Decide how to handle several geocoding matches. Write the failure-path tests for `searchLocation` and `getWeather`. Commit the `api/` layer.

## 2026-12-14 — Feature 3: `api/` fixes, runtime guards, several matches, `fetchedAt`

- **Did:** The student fixed most of the open review points and both typos. The geocoding URL now points at `geocoding-api.open-meteo.com`. The `getWeather` guard checks `temperature_2m` and a string `time`. The optional fields in `openMeteo.ts` (`country*`, `results`) now match the real data. `ApiError` takes an optional `status`, passes a message to `super()`, and has a new `badRequest` kind with its own message. Status: `tsc`, lint and format clean; 27 tests pass.
- **Options considered:** Several geocoding matches: auto-pick the first match vs let the user pick from a list. Criteria: what the user expects for an ambiguous name, how much UI and state it adds, how it changes the effect chain.
- **Decision & justification:**
  - Runtime guards (the reason owed): "TypeScript disappears at runtime, and I want to check the raw data from the server and catch broken data before it breaks a component".
  - Several matches: show them as separate items, and the user picks one to save — the next search replaces the list (with several matches, one, or none).
  - `fetchedAt`: Unix time in milliseconds (`Date.now()`).
  - Failure-path tests for `searchLocation` and `getWeather`: Deferred by student — "leaving tests for future fixes".
- **Concepts explained:** None new.
- **TODO:** The `getWeather` guard still doesn't check `weather_code`. The student has been asked why HTTP 400 maps to `notFound` and 404 to `badRequest`, and whether "try again later" fits a bad request. Decide when weather is fetched for a list of matches (every match vs only the one picked). Decide whether `fetchedAt` is when the response arrived or the API's `current.time`. Write the failure-path tests before Feature 3 is done.

## 2026-12-14 — Feature 3: when weather is fetched for a list of matches

- **Did:** Chose the flow from search to weather. No code yet.
- **Options considered:** Fetch weather for every match as soon as the list arrives vs only for the place the user picks. Criteria: how many requests each makes, what a list item shows before the pick, how the single `searchQuery` effect and its abort controller cope with a second fetch step. Reading: `docs/hooks.md` → Basic Hooks (`useEffect`).
- **Decision & justification:**
  - Weather is fetched only after the user picks a place. Reason not given in words yet; the student has been asked.
  - The geocoding list is filtered to populated places (`feature_code` starting with `PPL`) "so there will be fewer results"; the list shows options by city name.
  - Cleanup for the weather fetch: the same pattern as Cancel — the effect's cleanup aborts the request in flight before a new one starts.
- **Concepts explained:** None new.
- **TODO:** One-line reason for fetch-after-pick. `feature_code` isn't in `GeocodingResult`, the guard or `GeoLocation` yet. Decide where the `PPL` filter lives (`api/` or the hook) and what happens when it leaves nothing. Decide how two places with the same name are told apart in the list. Decide what a new search does to a weather fetch in flight. Still open from the last entry: `weather_code` in the guard, 400 → `notFound`, the `badRequest` message, `query` undefined, which moment `fetchedAt` records.

## 2026-12-14 — Feature 3: search/pick state, same-name places, where the filter lives

- **Did:** Answered the open questions from the previous entry. No code yet.
- **Options considered:** Where the `PPL` filter lives (`searchLocation` in `api/` vs the hook), criterion: the step 1 rule "`api/` holds plain requests, hooks hold the flow". How the list tells same-name places apart. What a new search and Cancel do to a weather fetch in flight.
- **Decision & justification:**
  - The submit handler sets a new `searchQuery` and calls `setSelected(null)`, so the weather effect's cleanup aborts any weather fetch before the new search starts. Cancel stops whichever request is running.
  - Same-name places: each list option shows `country`, `admin1`, `admin2` and `admin3` when they exist.
  - The filter goes in `searchLocation`, and `feature_code?: string` is added to `GeocodingResult` — "it handles the location search logic; for this task a location means a city".
- **Concepts explained:** None new.
- **TODO:** Say which state Cancel sets in each phase (searching vs fetching weather), and whether the list of matches survives it. Decide what happens when the filter leaves nothing, and whether a result with no `feature_code` is kept. `admin2`/`admin3` must be added to `GeoLocation` and the mapping. Still owed: the reason for fetch-after-pick, why 400 → `notFound`. Still open: `weather_code` in the guard, the `badRequest` message, `query` undefined, which moment `fetchedAt` records.

## 2026-12-14 — Feature 3: empty filter result, missing `feature_code`

- **Did:** Closed two of the open filter questions. No code yet.
- **Options considered:** Filter leaves zero results: `notFound` vs an empty list the UI handles. A result with no `feature_code`: keep vs drop.
- **Decision & justification:**
  - Zero results after the `PPL` filter: throw `notFound`, the same as an empty geocoding response. Reason not given yet.
  - A result with no `feature_code`: dropped. Reason not given yet.
- **Concepts explained:** None new.
- **TODO:** The Cancel walkthrough (which state Cancel sets while searching vs while fetching weather, and whether the list survives); where the list of matches lives and what clears it. `admin2`/`admin3` in `GeoLocation` and the mapping. Owed reasons: fetch-after-pick, 400 → `notFound`. Open: `weather_code` in the guard, the `badRequest` message, `query` undefined, which moment `fetchedAt` records.

## 2026-12-14 — Feature 3: Cancel while fetching weather, where the matches live

- **Did:** Finished the Cancel walkthrough. No code yet.
- **Options considered:** See the previous entries (which state Cancel sets in each phase, whether the list survives, where the list lives).
- **Decision & justification:**
  - Cancel while the weather is loading calls `setSelected(null)`, and the weather effect's cleanup aborts the fetch.
  - The list of matches stays after Cancel so the user can pick again. It isn't saved, so it lasts until a new search or a page reload.
  - The list lives in `App` state as `matches`. It is set when `searchLocation` succeeds and cleared by a new search.
- **Concepts explained:** None new.
- **TODO:** How one Cancel button knows which phase it is in (which setter to call). Whether `selected`, `matches` and the flow sit directly in `App` or in a custom hook that `App` calls (step 1 put "the flow" in `hooks/`). What happens to weather already shown when Cancel clears `selected`. Plus the open items from the previous entries.

## 2026-12-14 — Feature 3: `useWeatherSearch` owns the flow

- **Did:** Settled where the search flow lives and how Cancel knows its phase. No code yet.
- **Options considered:** State and both effects directly in `App` vs a custom hook that `App` calls. Criteria: how big `App` gets, testing the flow without rendering the UI, the step 1 rule "`hooks/` holds the flow". One status for the whole flow vs a loading flag per phase. Reading: `docs/hooks.md` → Custom Hooks.
- **Decision & justification:**
  - A custom hook, `useWeatherSearch`, called by `App`, owns `searchQuery`, `matches`, `selected`, the weather and both effects — "the hook owns the logic; the button doesn't".
  - One phase value for the whole flow; Cancel reads it to know what to abort. The phases never overlap: a pick is only possible after geocoding has finished, and a new search clears the whole list.
  - Cancel changes nothing on screen; it only aborts the request in flight. So weather already shown (e.g. London) stays when a Paris fetch is cancelled.
- **Concepts explained:** None new.
- **TODO:** Since Cancel leaves the screen alone, the weather result has to be stored on its own, not derived from `selected`. Define the phase union and the hook's return type before the bodies. Decide what the screen shows when a search is cancelled, given that submit has already cleared the list. Plus the open items from the previous entries.

## 2026-12-14 — Feature 3: `searchLocation` filter and `useWeatherSearch` types (review)

- **Did:** The student finished the `searchLocation` edits: `feature_code` (and `admin4`) added to `GeocodingResult`/`GeoLocation` and the mapping; a new `helpers/city.ts` with `isCity` (keeps `PPL*`, drops a missing `feature_code` and the codes in `EXCLUDED_PLACE_CODES`: `PPLH`, `PPLQ`, `PPLW`); `notFound` when nothing is left. Wrote the hook's types without bodies: `SEARCH_PHASES`/`SearchPhase` in `constants/search.ts`, and `WeatherResult` (location, weather, units) and `WeatherSearch` (phase, matches, selected, result, error, `search`/`pick`/`cancel`) in `interfaces/search.ts`. Status: `tsc` clean; lint 2 warnings (`no-array-callback-reference` in `searchLocation.ts`); format fails on `searchLocation.test.ts`; 27 tests pass.
- **Options considered:** Review only. A new point raised for the return type: a flat interface with optional fields vs a discriminated union keyed by `phase`. Criteria: which impossible combinations the type allows, how the component reads it, how much code each needs. Reading: TypeScript handbook → Narrowing → Discriminated unions.
- **Decision & justification:** Excluding historical, abandoned and destroyed places (`PPLH`/`PPLQ`/`PPLW`) came from the student. Reason not stated in words yet. The shape of the return type is still open.
- **Concepts explained:** Review points: `'searching'` appears twice in `SEARCH_PHASES`; the `notFound` check before the filter makes `data.results ?? []` redundant; `helpers/city.ts` imports with a `.ts` extension, unlike the other files; `SearchPhase` is defined in `constants/` while the other types live in `interfaces/`; no phase is defined for "after Cancel".
- **TODO:** Fix the lint warnings, format and the duplicate phase. Decide which phase Cancel leaves in each case. Choose the return-type shape. Still open: `weather_code` isn't checked in the `getWeather` guard, the `badRequest` message, `query` undefined in `notFound`. Owed reasons: fetch-after-pick, 400 → `notFound`. Failure-path tests (deferred), now also for `isCity`.

## 2026-12-14 — Feature 3: return-type shape for `useWeatherSearch`

- **Did:** Chose the shape of the hook's return type. No code yet.
- **Options considered:** A flat interface with optional fields vs a discriminated union keyed by `phase`. Criteria: which impossible combinations each allows, how `App` reads it, how much code each needs. Reading: TypeScript handbook → Narrowing → Discriminated unions.
- **Decision & justification:** Declined by student — chose the discriminated union keyed by `phase` but gave no reason. Justification still owed.
- **Concepts explained:** Clarified review point 4: the `cities.length === 0` check after the filter is needed; only the `?? []` fallback is dead code, because the earlier `notFound` check already throws when `results` is missing or empty.
- **TODO:** Reason for the union. Which phase Cancel leaves (cancelled search vs cancelled weather). Plus the open items from the previous entry.

## 2026-12-14 — Feature 3: union structure; the phase after Cancel deferred

- **Did:** Refined the return-type decision and postponed the phase after Cancel. No code yet.
- **Options considered:** See the previous entry (flat interface vs discriminated union). For the phase after Cancel: cancelled search (empty list) vs cancelled weather fetch (list still shown).
- **Decision & justification:**
  - Return type: a discriminated union keyed by `phase` for the state, with the actions (`search`, `pick`, `cancel`) kept outside it. This is the structure; the reason for choosing a union is still owed.
  - The phase after Cancel: Deferred by student — "after real data check and load, to have something working on". Revisit once search and pick work against the real API, before writing `cancel`.
- **Concepts explained:** None new.
- **TODO:** Write the union variants (one per phase, with its fields). First slice of the hook: search + pick, leaving out `cancel`. Then revisit the phase after Cancel. A one-line reason for the union. Open items from the earlier review entries.

## 2026-12-14 — Feature 3: `SearchState` union (review)

- **Did:** The student wrote `SearchState` in `interfaces/search.ts` as a discriminated union with seven phases (`idle`, `searching`, `searchFailed`, `choosing`, `loadingWeather`, `weatherFailed`, `done`). `SearchPhase` is now derived from it (`SearchState['phase']`), replacing the `SEARCH_PHASES` constant (which also clears the duplicate). The actions are `SearchActions`, and the hook's return type is `SearchState & SearchActions`. Every phase except `done` carries an optional `result` (the last weather, which stays on screen); `done` requires it. Status: `tsc`, lint and format clean; 27 tests pass.
- **Options considered:** Review only. A new decision raised for the hook body: hold the union in one `useState` vs a `useReducer` with actions. Criteria: how many transitions there are, whether the transition logic can be tested as a pure function, consistency with the earlier choices. Reading: `docs/hooks.md` → Basic Hooks (`useState`), Advanced Hooks (`useReducer`).
- **Decision & justification:** No new decision yet.
- **Concepts explained:** Deriving the phase type from the union keeps one source of truth. An intersection with a union distributes, so narrowing on `phase` still works on `WeatherSearch`. Review questions: `weatherFailed` has no `selected` (can `App` show which place failed?); `searchFailed` has no `request`. With the state in one object, the earlier plan "Cancel calls `setSearchQuery(null)` / `setSelected(null)`" no longer fits as written, and each effect needs a dependency it can read from the union.
- **TODO:** Choose `useState` vs `useReducer` for `SearchState`. Decide what each effect depends on. Answer the `weatherFailed`/`selected` question. Phase after Cancel (deferred). Reason for the union. `weather_code` in the guard, `badRequest` message, `query` undefined. Tests (deferred).

## 2026-12-14 — Feature 3: failed phases keep what's needed for retry

- **Did:** Answered the two `SearchState` review questions. No code yet.
- **Options considered:** Whether `weatherFailed` carries `selected` and `searchFailed` carries `request`. Criterion: what `App` needs to render in that phase.
- **Decision & justification:**
  - `weatherFailed` gets `selected` — "App can then mark that item and offer a retry that reuses `pick`, so the hook needs no new action".
  - `searchFailed` keeps `request` — "App needs the request for the retry button".
- **Concepts explained:** None new.
- **TODO:** A retry passes the same `request` / `selected` object back in, so check that the effects still re-run when the value hasn't changed (ties to the effect-dependency question). Choose `useState` vs `useReducer` for `SearchState`. Plus the open items from the previous entry.

## 2026-12-14 — End of session: status before submission

- **Did:** The student stopped work here to submit. Checked the project against `docs/TASK.md`: `tsc`, lint and format clean; 27 tests pass; coverage 85.07% statements, 83.33% branches, 80.76% functions, 84.37% lines. Coverage only counts files the tests import, so `getWeather.ts` (no tests yet) isn't in that number.
  - Feature 1 (setup) and Feature 2 (layout, controlled search input, units selector): done and committed.
  - Feature 3 (fetch, loading, error): partly done. The `api/` layer (`searchLocation`, `getWeather`, `ApiError`, messages) and the `SearchState` types exist; `useWeatherSearch`, the loading indicator and the error UI are not written. Not committed yet.
  - Features 4 (saved locations), 5 (`useLocalStorage`), 6 (fetching through `useEffect`) and 7 (Error Boundary): planned in earlier entries, not implemented.
  - Feature 8 (tests): tests exist for `ApiError`, the `searchLocation` happy path and the Feature 2 components. None yet for the reducer, the custom hooks, the loading and error UI, or the boundary.
- **Options considered:** Reconciling the task's decision points against this log.
- **Decision & justification:**
  - `useState` vs `useReducer` for saved locations: `useReducer`, decided and justified (2026-12-11 / 2026-12-13); not implemented.
  - Custom-hook boundary: `useLocalStorage` (generic) and `useWeatherSearch` (owns the search flow), both decided; not implemented.
  - `useEffect` correctness: `AbortController` + 45 s timeout, cleanup on dependency change, decided; not implemented. The effect dependencies for retry / repeated search: Deferred by student — session ended before an answer; revisit before writing `useWeatherSearch`.
  - `useState` vs `useReducer` for `SearchState`: Deferred by student — session ended before an answer.
  - Phase after Cancel: Deferred by student (earlier entry).
  - Error Boundary design: Unresolved (not student's call) — not reached this session.
  - Overall test strategy (what to test, `vi` mocks vs MSW): Unresolved (not student's call) — never asked as its own decision. Mocking `fetch` with `vi.stubGlobal` is what the student has used so far. Failure-path tests: Deferred by student.
  - Reasons still owed: the discriminated union; fetch-after-pick; HTTP 400 → `notFound`; `notFound` for an empty filter result and dropping a missing `feature_code`; excluding `PPLH`/`PPLQ`/`PPLW`; moving `Status` to `shared.ts`.
- **Concepts explained:** None new.
- **TODO:** Next session: effect dependencies and the `SearchState` tool, then `useWeatherSearch`, the loading and error UI, and Features 4–8. Open review items: `weather_code` in the `getWeather` guard, the `badRequest` message, `query` undefined in `notFound`.
