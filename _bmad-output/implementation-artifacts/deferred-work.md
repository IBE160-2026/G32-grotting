- source_spec: `_bmad-output/implementation-artifacts/spec-1-1-scaffold-the-app-with-a-pinned-stack-and-boundary-rules.md`
  summary: A slice file can still reach another slice's internals with a short relative import (for example `../../b/server/x` from `server/`).
  evidence: Biome `noRestrictedImports` cannot tell an own-slice `../../core/x` from a cross-slice `../../b/x` by pattern; only 3+ levels up and the `@/` alias are caught. Convention is the `@/` alias across slices. Revisit if a slice breaks it, or add an import-graph check in CI (Story 1.4). Story 7.4: checked on 2026-11-30 over every tracked file under `src`: the only relative imports into another slice are `studentIdRef` from `identity/server/schema` in `application/server/schema.ts` and `profile/server/schema.ts` (AD-9). No rule or CI check was added, so the gap in the Biome rules is unchanged for new code.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-1-scaffold-the-app-with-a-pinned-stack-and-boundary-rules.md`
  summary: `npm test` needs Playwright's Chromium, which nothing in the repo installs yet.
  evidence: Chromium was installed by hand with `npx playwright install chromium`. The Docker `test` stage (Story 1.3) installs it, and the README (NFR-9) must name it for the developer loop.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-2-read-configuration-in-one-place-and-answer-a-health-check.md`
  summary: Hosted does not fail when `AI_PROVIDER` is set without an AI key, and a key without a provider silently gives Test mode.
  evidence: AD-3 requires the key once `AI_PROVIDER` is set on Hosted; the story's AC lists other rules. Add the rule and a test in Story 3.12, when live AI goes on.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-2-read-configuration-in-one-place-and-answer-a-health-check.md`
  summary: No test applies a real migration or runs `npm run db:migrate` against one; `db.test.ts` "skips migrating while there is no migration history" goes stale.
  evidence: `drizzle/` is empty in this story. The first story that generates a migration adds a PGlite migration test, runs the script once and replaces the "skips" test. `npm run db:check` on an empty history writes `drizzle/meta/_journal.json`; Story 1.4 must not commit that.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-2-read-configuration-in-one-place-and-answer-a-health-check.md`
  summary: `handle()` does not pass the route context (`params`) to the handler.
  evidence: The first dynamic route (`/api/analyses/[id]/letter`, Epic 3) needs it; extend the signature then.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-start-the-app-and-run-the-tests-with-one-docker-command-each.md`
  summary: The setup advisory lock is a session lock on a one-connection pool with `idle_timeout: 20`, so a local step that idles over 20 s loses it unnoticed.
  evidence: Review finding EC. No local step exists yet. When Story 6.1 or 6.11 adds one, hold the lock in a transaction (`pg_advisory_xact_lock`) or check that `pg_advisory_unlock` returns true.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-3-start-the-app-and-run-the-tests-with-one-docker-command-each.md`
  summary: No test shows that setup migrates before it runs local steps.
  evidence: Review findings VG and EC. `drizzle/` is empty, so `applyMigrations` is a no-op. The first story that generates a migration (with the PGlite migration test already deferred from Story 1.2) adds an order assertion for `runSetup`. Story 3.2 added the first migration but left this test out (spec Never list); still open.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-4-check-every-pull-request-in-ci.md`
  summary: `db:check` has never run on a real migration history: its `drizzle-kit check` branch, the from-zero PGlite migration and both failure exits are untested.
  evidence: Review findings VG and BH. `drizzle/` is empty, so only the "no history" branch runs. The first story that generates a migration adds a fixture test (consistent history exit 0, broken SQL exit 1, inconsistent snapshot exit 1) together with the PGlite migration test deferred from Story 1.2. A broken `_journal.json` was run by hand and exited 1. Story 3.2 ran `db:check` once on the real history (the success path passes) and left the failure-exit fixtures out; still open.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-show-every-page-in-the-jobassistant-look-with-an-accessible.md`
  summary: `announce()` does not speak the same text twice in a row, because the region's text does not change.
  evidence: Review findings EC and BH. No caller exists yet. The first story that announces (copy, «Lagret.») clears the region and sets the text in the next frame, with a test.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-show-every-page-in-the-jobassistant-look-with-an-accessible.md`
  summary: The app has no `error.tsx` or `global-error.tsx`, so a render or config error shows Next's unstyled default page without the shell.
  evidence: Review finding BH. Only 404 is branded (FR-19). Add branded error pages when a story owns a failure surface (Story 3.9 or 7.2). Story 7.2: done, `src/app/error.tsx` and `global-error.tsx`, checked with failures made in the browser (`e2e/error-pages.spec.ts`), not with an error thrown on the server.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-5-show-every-page-in-the-jobassistant-look-with-an-accessible.md`
  summary: Focus does not move to the top of the document and no polite line is spoken after a client-side navigation.
  evidence: Review finding BH. UX-DR20 asks for it; Next moves focus on navigation, and the acceptance criteria of Story 1.5 do not cover it. Check it in the keyboard walk of Story 7.2. Story 7.2: focus is done (`focus-top.tsx`); no polite line of the app's own was added, and in Chromium Next's route announcer (`role="alert"`, assertive) held the new page title after a client navigation, which no screen reader has been used to check.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-close-the-hosted-version-with-an-access-code.md`
  summary: Wrong Access codes are not throttled or locked out; the spine memlog mentions a per-IP limit.
  evidence: Review finding BH. The Story 1.6 acceptance criteria and spec rule out throttling, and the code is 16+ random characters. Decide in Epic 6 or 7 whether a limit is needed, and add the «For mange forsøk» string to the UX with it.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-close-the-hosted-version-with-an-access-code.md`
  summary: `/tilgang` returns 404 when Hosted has accounts on, but no test renders the page with that config.
  evidence: Review finding VG. The route's guard is tested in `route.test.ts`; add a Vitest test of the page with a mocked `getConfig` when Epic 6 turns accounts on (Story 6.12).
- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-close-the-hosted-version-with-an-access-code.md`
  summary: A pasted or configured Access code with leading or trailing whitespace fails as a wrong code.
  evidence: Review findings BH and EC. Trim in one place (`parseConfig` for `ACCESS_CODE`, the request schema for the submitted code) when Story 1.7 sets the Vercel variable, and test it.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-close-the-hosted-version-with-an-access-code.md`
  summary: The «Vis»/«Skjul» toggle changes its label and also sets `aria-pressed`, which some screen readers read twice.
  evidence: Review finding BH. UX-DR10 fixes both. Listen with a screen reader in Story 7.2; if it reads badly, keep a fixed label with `aria-pressed`. Story 7.2: kept as it is; the listening is an open row in `docs/qa/timing-accessibility-language.md`, section 7.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-6-close-the-hosted-version-with-an-access-code.md`
  summary: `callApi` does not send the Student to `/tilgang` when a later call returns `ACCESS_REQUIRED` (the cookie is gone mid-session).
  evidence: Review finding EC. No other caller exists yet; the first story that calls an API after the gate (Story 1.10 or 1.11) decides where this lives.

- source_spec: `_bmad-output/implementation-artifacts/spec-1-7-deploy-the-skeleton-to-the-hosted-version.md`
  summary: `scripts/migrate.ts` takes no advisory lock, so two Production builds running at once could migrate in parallel.
  evidence: Edge Case Hunter; the build runs `db:migrate` over the session pooler and the AD-17 container path uses `withAdvisoryLock`. No migration exists yet, so revisit when Epic 6 adds the first one.
- source_spec: `_bmad-output/implementation-artifacts/spec-1-7-deploy-the-skeleton-to-the-hosted-version.md`
  summary: Unverified (would be medium): `sslmode=require` on the Supabase session pooler with postgres-js, and the Vercel build running `db:migrate` with the Production variables.
  evidence: Needs the real Supabase and Vercel projects; settled by the first deploy and the FR-30 manual row in `docs/qa/hosted-deployment.md`.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-4-normalise-and-stem-norwegian-words.md`
  summary: The new core allow-lists still let a relative import leave the slice from a `core` folder («../../integrity/core» from `keywords/core`, «../../keywords/core/stem» from `integrity/core`).
  evidence: Verification Gap and Edge Case Hunter. The same hole existed with the old ban lists (see the first entry about short relative imports). Needs the import-graph check or a `../../**` ban once core folders stay flat. Story 7.4: checked on 2026-11-30: no file in a `core` folder reaches outside its slice (or, for `shared`, outside the shared kernel) by a relative import; one test, `src/shared/core/fixtures.test.ts`, imports a script. The allow-lists are unchanged, so the gap is the same for new code.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-5-extract-keywords-from-the-job-ad-with-a-versioned-vocabulary.md`
  summary: The Norwegian ESCO skills list as a backup vocabulary source is not in the code; the vocabulary is the curated `data/vocabulary/nb.json` only.
  evidence: Spec 2.5 Never list. Revisit in Story 2.11 (FR-5b) if code-only extraction fails the Answer keys on the held-out Fixture.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-6-find-each-keyword-in-the-cv-text-with-its-evidence.md`
  summary: The vocabulary is now fitted to the three Fixtures' Answer keys (phrase terms, aliases, terms removed such as «stakeholder», «frontend», «webutvikling», «dashbord»), so a green SM-2 test says little about other ads.
  evidence: Story 2.6 AC needs exact Matched/Missing lists. Story 2.11's held-out Fixture, written after this tuning, shows whether code-only extraction generalises (FR-5b). Ambiguous entries («Spark», «Swift», «Lean», «Ruby», «salg») and the lack of soft-skill and Office terms are still open.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-6-find-each-keyword-in-the-cv-text-with-its-evidence.md`
  summary: Helene to confirm two Answer-key readings the code reproduces through aliases: «behandling av trykksår og diabetessår» is Matched through the alias «trykksår» (CV line «Skrev eksamensoppgave om diabetiske fotsår vs trykksår»), and «norskkunnskaper» through «norsk (morsmål)».
  evidence: Neither CV line contains the Keyword as written. The same trykksår line is the Evidence given for the Missing «sårvurdering», so one line backs both readings. Change the Answer key or the alias if the reading is not intended.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-6-find-each-keyword-in-the-cv-text-with-its-evidence.md`
  summary: Phrase Keywords that are not written in one run in the ad («dokumenterer i pasientjournal» for «dokumenterer nøyaktig i pasientjournal», «responsive mobil» for «responsive nettsider … på mobil») are found only through an alias.
  evidence: Spans are contiguous. Tune or add phrase-level matching in Story 2.7 or 2.11 only if an Answer key justifies it.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-6-find-each-keyword-in-the-cv-text-with-its-evidence.md`
  summary: Span gaps now allow an opening parenthesis after a space in CV and ad text, and `findKeyword` searches line by line, so a Keyword split by a PDF line break (two-column CVs) is missed.
  evidence: Story 2.6 AC says the CV line is the Evidence. No Fixture needs a cross-line match; revisit with the held-out Fixture.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-6-find-each-keyword-in-the-cv-text-with-its-evidence.md`
  summary: `findKeyword` splits lines on CRLF and CR only; U+2028, U+2029, U+0085, vertical tab and form feed are not line breaks, and PDF line-end hyphenation («program-» / «mering»), bidi controls U+202A-U+202E and an artefact list kept in both `tokenise.ts` and `normalise.ts` are not handled.
  evidence: Edge Case and Blind Hunter, low. No Fixture needs it (unpdf text gives LF). Revisit with the held-out Fixture (2.11) or the first real PDF CV that fails.

- source_spec: `_bmad-output/implementation-artifacts/spec-2-7-score-the-inputs-on-the-server-phase-1.md`
  summary: The fingerprint hashes `canon()` text (AD-6), which collapses line breaks, so two CVs or ads that differ only in line structure get one fingerprint but different Evidence lines, offsets and `adParagraphs`.
  evidence: Edge Case and Blind Hunter, medium. Harmless in phase 1 (recomputed per request). It matters when an analysis is stored or cached by fingerprint (AD-8, accounts epic): a newline-only edit would be a no-op double submit and keep stale «CV-linje N». Decide then: hash line-preserving text, or add `adParagraphs` and the Evidence lines to the hash.
- source_spec: `_bmad-output/implementation-artifacts/spec-2-7-score-the-inputs-on-the-server-phase-1.md`
  summary: `POST /api/analyses` reads `request.json()` with no body-size cap and `analyseRequestSchema` has no length bound on the ignored client `fingerprint`; `CONTRACT_VERSION` is a manual constant with no test that pins it to scoring behaviour.
  evidence: Edge Case Hunter, low. The route is behind the Access code and the schema caps the inputs after parsing. Revisit with the hosted-hardening story or when scoring changes.

- source_spec: `_bmad-output/implementation-artifacts/spec-2-8-read-the-score-and-the-keyword-lists-on-soknad.md`
  summary: Give Søknad a generic error text (and a Daily-cap text) instead of showing the network-failure alert for every non-ad failure.
  evidence: `send()` in `application-form.tsx` sets one `failed` flag for UNEXPECTED, other INVALID_INPUT fields and any later cap; `messages.nb.ts` has no generic key. A cap hit would read as «sjekk tilkoblingen».
- source_spec: `_bmad-output/implementation-artifacts/spec-2-8-read-the-score-and-the-keyword-lists-on-soknad.md`
  summary: Add e2e tests for a non-network failure body (429/500) and for the `sending` guard in the window before the busy button renders.
  evidence: The double-click test passes with the guard removed because the busy `Button` swallows the clicks; only an abort reaches the failure branch.

- source_spec: `_bmad-output/implementation-artifacts/spec-2-9-see-the-job-ad-drawn-as-a-pulse-plot.md`
  summary: The pulse plot's first render is the full variant on server and client; on a phone it swaps to compact after mount, and the container width (not the viewport) picks the mode, so a layout jump and a mode that differs from the CSS breakpoint near 640–670 px are possible.
  evidence: Edge Case and Blind Hunter, low. The spec prescribes first-render-full. Look at it in the keyboard and phone walk of Story 7.2; if the jump shows, reserve the height or render after measuring. Story 7.2: kept as it is; watching for the jump is an open phone row in `docs/qa/timing-accessibility-language.md`, section 6.

- source_spec: `_bmad-output/implementation-artifacts/spec-3-1-send-every-ai-request-through-one-pipeline.md`
  summary: `config.ai.adapter` only ever resolves to `cached` or `live`, so `mock` (AD-3: "tests may run adapter = mock with testMode = false") is reachable only through `runAi`'s test seam; Story 3.2 needs a way to select it for the notice and cap tests.
  evidence: Edge Case Hunter, low. `parseConfig` has no input that gives `mock`; Story 3.1 tests inject the adapter, so nothing is blocked yet. Settle it in 3.2 when the notice and cap tests are written. Settled in Story 3.2: `AiRunOptions.testMode` lets tests run `mock` with Test mode off; no config input selects `mock`.
- source_spec: `_bmad-output/implementation-artifacts/spec-3-2-enforce-the-daily-cap-and-the-ai-notice-on-the-server.md`
  summary: The Daily-cap reservation and the "exactly 30 of 35 concurrent" test run only on PGlite, so the guarded `UPDATE … RETURNING` and the postgres-js branch of `rowCount` are unverified on real Postgres.
  evidence: Verification Gap and Blind Hunter (would be medium, unverified). PGlite has one connection and serialises statements. Settle it by running the 35-request race once against the Docker Postgres (or the first live run in Story 3.12) and confirming the result array shape.

- source_spec: `_bmad-output/implementation-artifacts/spec-3-3-pick-the-ai-provider-in-a-bake-off.md`
  summary: An `AI_PROVIDER` other than `anthropic` or `openai` (typo, capitals) leaves Test mode off, burns a non-refunded Daily-cap slot on every request, and only then throws from the live adapter.
  evidence: Edge Case Hunter (would be medium). `parseConfig` accepts any string; `createLiveAdapter` rejects it after `reserveRequest`. Settle with a startup check in `config.ts` (without importing from the `ai` slice) when `AI_PROVIDER` is first set in Story 3.12, or by checking the adapter before the reservation if the AD-13 order is renegotiated. Decided 2026-11-18 (Story 3.3d): OpenRouter is the only live provider, so the only valid `AI_PROVIDER` is `openrouter`; `anthropic` and `openai` now throw the plain unsupported-provider error. The typo problem stays as described.

- source_spec: `_bmad-output/implementation-artifacts/spec-3-3-pick-the-ai-provider-in-a-bake-off.md`
  summary: The Bake-off's live path (`defaultAdapterFor(false)`) and its non-zero exit on a missing setting are not covered by a test that checks each contender gets its own provider, model and key.
  evidence: Verification Gap (would be medium, unverified). `bake-off.test.ts` uses `--dry` or an injected `adapterFor`. A small test with a stubbed `ModelFactory` would settle it; Helene's first paid run is the manual check.

- source_spec: `_bmad-output/implementation-artifacts/spec-3-3b-add-openrouter-as-a-third-live-provider.md`
  summary: If OpenRouter wins the Bake-off, the AI notice text (Story 3.6) and the PRD §8.1 data rules need a decision: the Student's text reaches two companies (OpenRouter and the model vendor), so the notice must name both and the retention period and the DPF or SCC basis must hold for both.
  evidence: Design Notes of the spec. `docs/qa/ai-provider-terms.md` has an OpenRouter section with most rows «not verified». This story records no decision and does not touch `architecture.md` or the PRD. Decide with the Bake-off result in runbook step 7. Decided 2026-11-18 (Story 3.3d): OpenRouter won, with Claude Sonnet 5.5 behind it, so the AI notice (Story 3.6) was to name OpenRouter and Anthropic; the wording and the retention period are still to be written. Update 2026-11-18: with `zdr: true` only Google Vertex and Amazon Bedrock serve the model, so the notice must name OpenRouter, Google and Amazon, not Anthropic.

- source_spec: `_bmad-output/implementation-artifacts/spec-3-3d-record-the-provider-decision-and-drop-the-losing-packages.md`
  summary: PRD §8.1 is not claimed met. Read 2026-11-18: OpenRouter's DPA (applies to all customers, SCCs, retention deleted promptly with logging off) and the monthly limit and ZDR only (confirmed by Helene); PRD §8.1 now accepts SCCs because Anthropic and OpenAI are not on the DPF list. Still not verified: the terms, SCC or DPF status, processing region and retention of the two hosts that answer under `zdr: true` (Google Vertex and Amazon Bedrock, not Anthropic), OpenRouter's full sub-processor list and its DPF status, and that prompt logging and «use of inputs/outputs» are off. This must be verified before Story 3.12 (live on Hosted) and before the AI notice (Story 3.6) is written; `AI_RETENTION_DAYS` stays unset until then.
  evidence: Decision of 2026-11-18 (Claude Sonnet 5.5 through OpenRouter, not directly). `docs/qa/ai-provider-terms.md` marks these rows «not verified»; every request sets `data_collection: deny` and `zdr: true` and all 16 bake-off requests succeeded with both. PRD §8.1 was amended on 2026-11-18 (U25) to accept Standard Contractual Clauses. Also: read which of the two hosts (Google Vertex or Amazon Bedrock; the `/api/v1/endpoints/zdr` list names only these for the model) served the bake-off requests from OpenRouter's activity log, and consider pinning the upstream with `provider.only` / `allow_fallbacks: false`; if the model loses its zero-retention endpoint, `HTTP_404` would switch live AI off, and OpenRouter downtime, rate limits and deprecation of `anthropic/claude-sonnet-5.5` are not handled or recorded; PRD FR-24 and §8.1 still say «the AI provider» in the singular and need reconciling with the two-company route in Story 3.6.

## Deferred from: code review of spec-3-3-pick-the-ai-provider-in-a-bake-off (2026-11-19)

- A usage error in `scripts/bake-off.ts` should exit non-zero, but no test checks the exit code or that `isEntryPoint()` fires. Settle with a child-process run of the script with an empty env, or move the block into a testable function. Deferred: Helene watches the first live run.
- The go-live condition («not live on the Hosted version until the host and its terms are verified») is prose in five documents and enforced by no code. A wrong `AI_PROVIDER` burns a Daily-cap slot before `createLiveAdapter` throws. Requests are not pinned to a host (`provider.only`) and the serving host is not recorded. Owned by Stories 3.6 and 3.12.

- source_spec: `_bmad-output/implementation-artifacts/spec-3-4-write-the-letter-on-the-server.md`
  summary: Check the AI Letter answer for length (250-400 words, at most 300 for Direkte), language and leftover placeholders such as «[Ditt navn]».
  evidence: `generateLetter` accepts any non-blank text; an over-long, English or placeholder-filled answer is returned as a successful Letter. Belongs to `checkTone` (Story 3.5) and the integrity guard (Story 3.10); unverified how often the model does it.

## Deferred from: code review of spec-3-12-freeze-the-hosted-version-and-pass-the-core-flow-checkpoint (2026-11-21)

- The SM-2 target in the PRD says «on every Fixture … equal the Answer key exactly» and then excepts the held-out Fixture; the PRD checkpoint bullet for SM-1 (l. 226-227) was not reworded as SM-2's was; the `epics.md` Story 3.12 AC has a broken sentence («SM-2 passes; (both are worded …); and the wrong-input tour»). Deferred: the fix edits the PRD and `epics.md`, and Helene already has the SM-2 wording open in `.logs/helise-26/issues.md`.

## Story 7.5 (2026-12-05): notes on earlier entries

- The 3.12 review entry above (SM-2, SM-1 and the epics sentence): the `epics.md` Story 3.12 sentence is fixed and SM-2 reads «on every Fixture except the held-out one». The SM-1 checkpoint bullet in PRD §5.2 now says the score is judged against the Answer key for the code-only list only (D25). What stays open is that SM-1 asks for a live walk-through of every Fixture; the live walk-through was made at API level for one Fixture (listed under «Open at delivery» in PRD §11).
- The entries on «the AI provider» in the singular (3.3b, 3.3d): PRD FR-24 now says «the named companies» (OpenRouter and the model's host). PRD §8.1 and Open question 3 still say the hosts' data handling is not verified, because `docs/qa/ai-provider-terms.md` still lists the hosts' terms as to do while `docs/qa/ai-notice-manual-checks.md` row 1 says Helene read them on 2026-11-21. The two records disagree and are not edited here.
- The entries on short relative imports and on the `core` allow-lists (1.1, 2.4): unchanged by this story; the spine's «As built» keeps the two `studentIdRef` imports as the only relative imports into another slice.
- The `server-only` and `checkTone` differences from Story 7.4: settled by rewriting the rules in AD-1 and AD-14 of the spine, not by changing the code (the documents follow the code).
