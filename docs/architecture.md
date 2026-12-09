# JobAssistant architecture

This document explains how JobAssistant v1 is built and why. It is written for the IBE160 examiner. It answers the lecturer's request to justify the choice of language model, storage and encryption (feedback on the product brief, 6 October 2026).

**Decisions at a glance**

| Choice | Decision | Details |
|---|---|---|
| Language model | Claude Sonnet 5.5 (`anthropic/claude-sonnet-5.5`) used through OpenRouter, not directly; chosen by Helene on 2026-11-18 after a bake-off on our own checklist | section 4 |
| Storage | Postgres 17: Supabase in Ireland (`eu-west-1`) for the Hosted version, a Docker container locally | section 5 |
| Encryption | AES-256-GCM on every personal field, built into Node.js; passwords hashed with scrypt | section 6 |

The binding architecture document for development is the architecture spine, [ARCHITECTURE-SPINE.md](../_bmad-output/planning-artifacts/architecture/architecture-JobAssistant-2026-11-13/ARCHITECTURE-SPINE.md). Its decisions have stable IDs, AD-1 to AD-17, which stories and pull requests cite. Every decision, the alternatives that were weighed and the reviews of the spine are logged in the same folder (`.memlog.md` and `reviews/`). The [PRD](../_bmad-output/planning-artifacts/prds/prd-JobAssistant-2026-10-31/prd.md) defines the requirement IDs (FR, NFR, SM), the product principles (P1, P2), the change IDs (D-numbers), the build steps (§5.1) and the capitalised terms such as Fixture, Answer key and Daily cap (Glossary, §3).

## 1. The shape of the app

JobAssistant is one Next.js web app written in TypeScript (AD-2). Inside it, the code is split into ten feature folders, called slices, under `src/modules/`: `cv`, `keywords`, `match`, `letter`, `gaps`, `integrity`, `ai`, `application`, `identity` and `profile`. Each slice has up to three layers (AD-1):

| Layer | What it holds |
|---|---|
| `core/` | Pure functions with no database, network, AI or clock. The product rules live here: finding Keywords, calculating the Match score and running the Integrity guards. |
| `server/` | The code that talks to the outside world: the database, the AI provider, PDF reading. |
| `ui/` | The Norwegian screens. They show results but compute none themselves. |

The **Integrity guards** are code checks of everything the AI writes, run before the Student sees it (AD-14). They flag a Letter that names a skill the CV doesn't show. They turn a Gap into a Real gap when its quoted CV line isn't in the CV word for word, and they drop a Rewording suggestion that upgrades the Student's role, for example, «forsket» to describe an exam paper.

Because the product rules have no side effects, the Fixtures and their Answer keys can test them directly, and the same input always gives the same result (NFR-6).

```mermaid
flowchart LR
  UI["Screens (bokmål)"] -->|"JSON API"| API["Route handlers"]
  API --> S["Slice servers"]
  S --> C["Core: Keywords, score, guards"]
  S --> AI["One AI pipeline"]
  S --> DB["Postgres, encrypted fields"]
```

Results arrive in two steps (AD-6, D19). First comes the Match score, calculated by code in well under a second. Then the Letter and the Gap analysis come from two separate AI requests, and each appears as soon as it is ready. If the AI fails or the Daily cap is reached, the score stays on screen, and the Student can retry just the part that failed (NFR-5).

## 2. Keyword engine

The Match score is calculated by code, never by AI (P2, AD-5). The language model only writes the Letter and the Gap analysis. The engine finds Keywords in the Job ad from a curated vocabulary of skills, tools and domain terms, backed by selected Norwegian labels from ESCO, the EU's skills classification. It then searches the CV for each Keyword in four stages, strictest first:

1. an exact match;
2. the same word stem («prosjektlederen» matches «prosjektleder»), using the Snowball Norwegian stemmer plus a small rule for noun forms it misses;
3. split compounds («prosjekt ledelse» matches «prosjektledelse»);
4. English–Norwegian aliases («agile» matches «smidig»).

The Keyword itself is never cut down to one of its parts, so a CV that says only «ledelse» doesn't match the Keyword «prosjektledelse» (FR-6). The Integrity guards use the same engine, so the score and the guards always agree on what counts as the same word.

A check against the Answer keys on 17 November 2026 showed that code alone can't find Keywords well enough: the engine failed on a held-out accounting Fixture. The approved fallback in FR-5b therefore applies, and AI proposes the Keyword list for a new Job ad. Matching and scoring stay in code, and the code-only list stays as the fallback (`docs/qa/fr-5b-decision.md`).

## 3. Technology choices

The stack began as a reference stack the developer already knew (a Next.js + FastAPI + Postgres web shop, described in `technology.md` in the architecture folder). It was then cut down to what this project's requirements call for and permit.

| Area | Choice | Why |
|---|---|---|
| Language and framework | TypeScript, Next.js 16, React 19, Node.js 26 LTS | One language for screens and server. Next.js is made by Vercel, the chosen host (FR-30). |
| Local run | Docker Compose: the app and a Postgres 17 container (AD-17) | The lecturer runs projects with Docker, so Docker is the only thing the examiner installs (NFR-9). |
| Hosting | Vercel Hobby, functions in Frankfurt (`fra1`) | Decided in the PRD (FR-30). D23 (amended 2026-12-09): the Hosted version has accounts and live AI, for fictional data only, because Vercel's DPA does not name Hobby. It was frozen 2026-11-19 and unfrozen 2026-12-09, so a merge to `main` deploys it (section 7). A function may run for up to 300 seconds, enough for the 90-second AI timeout. |
| Language model access | Vercel AI SDK, through OpenRouter (the only live provider) | see section 4 |
| Database | Postgres 17 everywhere, through Drizzle ORM | see section 5 |
| Encryption | AES-256-GCM and scrypt, from Node.js's built-in `crypto` | see section 6 |
| Styling | Tailwind CSS v4 with the tokens from DESIGN.md | The UX defines its own components, so no component library is used. |
| Lint and format | Biome | One tool for both (NFR-11). |
| Tests | Vitest, and Playwright with axe | All automated checks in PRD §9.1 run with one command in Docker. |

**What was left out of the reference stack, and why:**
- **The separate Python (FastAPI) backend.** It would add a second language and a second service to build, test and host, for no feature this app needs.
- **Redis, a reverse proxy and Railway hosting.** The app has no shared cache to keep, and Vercel already routes requests and provides HTTPS.
- **Payments, email and file storage.** These are not in v1.

**What was kept:** the principle that every outside service has a stand-in when its key is missing. That is how the app runs with no AI key (Test mode, FR-27).

## 4. Language model

**Decision** (2026-11-18, owner Helene): the model is Claude Sonnet 5.5 (`anthropic/claude-sonnet-5.5`), used **through OpenRouter, not directly** (PRD Open question 3, now resolved). It was chosen in a bake-off on 18 November 2026 that compared it with `openai/gpt-5.6-terra`, the runner-up, on a Letter and a Gap analysis for each of the four Fixtures. The outputs and the scoring tables are in `docs/qa/bake-off/2026-11-18/`.

**Why this model:** the evidence is one run per model per Fixture: Sonnet found 12 of the 15 expected Rewordable gaps, against 11 for the runner-up. The margin is small and the variance between runs was not measured. In Claude's reading Sonnet wrote more natural Norwegian, but that is Claude's own unverified reading: Claude drafted every cell and Sonnet is a Claude model, so the draft may favour its own family; Helene read the draft and confirmed every cell, L1 and R3 included, on 2026-11-19, after she had chosen the model. There was no R1 failure in the draft, and one unresolved Check on pull requests, the same as the other model. Against it: one G2 failure (nursing, «erfaring med demens», marked Rewordable although the Answer key says never suggest it), a cost of about 0.048 USD against 0.028 USD per Application (still far inside the 200 NOK monthly budget), and slower answers (about 14 s against 6 s for a Letter). Claude drafted the Pass and fail cells in `results.md`, Helene confirmed each one on 2026-11-19, and she chose the model on 2026-11-18, on the draft. **Limits of this evidence (accepted by Helene 2026-11-19):** the Gap request was given the Answer key's missing Keywords, so it was easier than the app's, where code or the AI finds the Keywords (FR-5b); every Letter used the Formell tone only; and Claude drafted the scores while Sonnet is a Claude model (Helene confirmed every cell on 2026-11-19).

**Data rules** (PRD §8.1): only a paid API tier is used. Every request sends `data_collection: deny` and `zdr: true`, which ask OpenRouter to route only to providers that do not collect the text and to zero-retention endpoints; the app sends these settings, and what retention results from that routing is **not verified**. All 16 bake-off requests succeeded with both set. The Student's text reaches OpenRouter and the model's host; under `zdr: true` that is Google Vertex or Amazon Bedrock (see below), and the host that served the 16 bake-off requests was not recorded. Both companies are US companies. Also **not verified**: OpenRouter's data processing agreement, retention, EU–US Data Privacy Framework status and sub-processors, and the host's retention under that routing (`docs/qa/ai-provider-terms.md` records what was and was not confirmed for the direct providers). Update 2026-11-18: Helene found that neither Anthropic nor OpenAI is on the Data Privacy Framework list, so PRD §8.1 now accepts Standard Contractual Clauses; OpenRouter's data processing agreement contains them. OpenRouter's public endpoint lists (read 2026-11-18) show that only Google Vertex and Amazon Bedrock serve Claude Sonnet 5.5 under `zdr: true`, so the host is Google or Amazon, not Anthropic; which one answers varies per request, and the processing region and the hosts' own terms are not verified. PRD §8.1 is still not claimed met. The AI notice (Story 3.6) names OpenRouter and the host. Helene's check of the notice on 2026-11-21 says she read Google's and Amazon's terms, retention and processing region (`docs/qa/ai-notice-manual-checks.md`, row 1). What they say is not recorded, and `docs/qa/ai-provider-terms.md` still lists the hosts' terms as to do, so the claim is not verified on paper. On the Hosted version (D23, amended 2026-12-09) live AI runs through Helene's own OpenRouter key; only fictional CVs and emails may be used there, so no real Student text reaches OpenRouter from it. In the local run it runs with the Examiner's own key. `AI_RETENTION_DAYS` is set only when the retention is verified, so the notice says the text is deleted «så snart svaret er skrevet».

**Cost** (NFR-8): one Application uses two AI requests (the Gap analysis and the Letter; a new Job ad adds the Keyword request, three in all). The bake-off measured about 4,100 to 4,600 input and 3,000 to 5,700 output tokens in total per Application, about 0.048 USD (roughly 0.5 NOK) on average and 0.067 USD at most. Under FR-5b (it applies), a new Job ad adds one more request, which sends only the Job ad and is smaller than the other two. The figure is for the two main requests; it does not include the Keyword request. At Claude Sonnet 5.5's price of 2 USD per million input tokens and 10 USD per million output tokens (November 2026), the 200 NOK monthly budget would cover roughly 400 Applications as an estimate, assuming the average Application cost of 0.048 USD and about 10 NOK per USD; that is more than development, the Fixture runs and the demonstration should need. The Daily cap, the absence of automatic retries and a monthly spending limit on the OpenRouter key keep the cost bounded; Helene confirmed on 2026-11-18 that the limit is set (runbook step 1).

**Why the Vercel AI SDK, and why OpenRouter:** the SDK lets the bake-off compare models by changing configuration, not code. Called directly, a provider's API means no extra company handles the Student's text; that holds for direct calls. The chosen route adds OpenRouter as a processor between the app and the model's host (Google Vertex or Amazon Bedrock under `zdr: true`, not Anthropic). It was chosen because one key and one bill cover every model, the zero-retention filter (`zdr`) is a request setting, and models can be compared without code. Helene accepted this extra company on 2026-11-18, on the condition above. The direct Anthropic and OpenAI provider packages are removed; only `@openrouter/ai-sdk-provider` stays.

**One pipeline for every AI request** (AD-13). Each request goes through the same steps, in a fixed order:
1. The app checks that the Student has accepted the notice that text leaves the app (FR-24).
2. The Daily cap is checked and counted (30 requests a day, FR-25).
3. Email addresses and phone numbers are removed from the CV text (FR-26).
4. The request is sent, with a 90-second timeout and no automatic retries.
5. One log line records the token counts and never the content (FR-23).

**Without a key:** the app runs in Test mode on recorded answers (FR-27). The examiner can run the whole core flow from the README at no cost. Automated tests can never call a paid AI, because the code refuses to (AD-3).

## 5. Storage

**Decision:** Postgres 17 everywhere, with one schema managed by Drizzle ORM (AD-9).

- **Hosted version:** Supabase Postgres, Free plan, in Ireland (`eu-west-1`); the Vercel functions run in Frankfurt. The spine and the set-up steps named Frankfurt (`eu-central-1`); the project was made in Ireland on 2026-11-15, FR-30 asks only for an EU region, and Supabase cannot move a project to another region (`docs/qa/hosted-deployment.md` section 3). Supabase's own login service, file storage and public data API are not used. The app connects to Supabase as a plain database, so the same code works locally.
- **Local run:** the official Postgres 17 image, started by the same `docker compose up` as the app (AD-17). On first start, the app creates its own local secrets, prepares the database and adds the README test user.
- **Automated tests:** PGlite, which is Postgres 17 compiled to run inside Node.js, so the tests need no database server.

**Why Postgres in both places:** the same database version runs locally and hosted, so the same migrations behave the same way in both. The tests use PGlite for speed, but every pull request also starts the app once against real Postgres in Docker, so a difference between the two shows up before merging. An earlier plan used a file database locally instead of Docker; it was dropped when the local run moved to Docker.

**Why Supabase:** it offers a free Postgres database in an EU region. Neon, the other free EU option considered, would have worked as well; Supabase was the product owner's choice. Supabase's data processing agreement is part of its terms and, as read on 2026-11-15, makes no difference between plans. Vercel's does: it names the Enterprise and Pro plans, not Hobby. That is why the README run is the delivery and the README run is the delivery and the Hosted version takes fictional data only (PRD §5.1, D23; `docs/qa/hosted-deployment.md` section 1). Supabase pauses a Free project after seven days without activity, so a scheduled job pings the app's health check twice a day. That keeps the Hosted version available during grading (SM-4).

**What is stored:** on the local run accounts are on by default (`FEATURE_DEFAULTS.accounts`, Story 6.12), so the Profile and every saved Application are stored, with the personal fields encrypted (section 6). Alongside them the server stores the Daily-cap counter and the Keyword lists per Job ad (FR-5b). The Hosted version has the same defaults since 2026-12-09 (D23 amended), so it also stores them, and the app refuses to start there without `ENCRYPTION_KEY`. Registration there asks for the Access code first (FR-31), and the README says that only fictional CVs and email addresses may be used, because Vercel's DPA does not cover Hobby. No setup-made test user exists on Hosted. Uploaded CV files are never stored: the text is extracted in memory and the file is discarded (FR-23). The CV text is kept once, in the Profile, and never copied into each saved Application.

## 6. Encryption and security

**Decision** (FR-22, AD-11): personal fields are encrypted in the database with AES-256-GCM, from Node.js's built-in `crypto` module, using one 32-byte key. Encryption happens in one place only: the database column types that every data-access module must use. Anyone who opens the database directly sees only ciphertext for the personal fields.

- **Encrypted:** name, CV text, Job ad, job title, employer, the analysis (its keyword lists and Evidence), Gaps (with their Rewording suggestions), the Letter and its check.
- **Plain text:** the email address (needed to log in), dates, Match scores and technical values such as IDs and counters. The shared Keyword lists per Job ad from section 5 also stay plain, because they hold no Student data; FR-22's "keyword lists" means the ones inside each analysis.

**Why field-level encryption, and why this algorithm:** AES-256-GCM is a standard authenticated cipher, which means it both hides the content and detects tampering. It ships with Node.js, so no extra library is needed. Encrypting the whole disk would add nothing here: the hosting provider already does that, and it wouldn't protect against someone reading the database through the app's own connection.

**Passwords** are stored as salted, deliberately slow hashes (scrypt, built into Node.js). They are never encrypted or stored in plain text.

**Other safeguards:**
- Every query for Student data is filtered by the logged-in Student, and a request for someone else's data answers "not found" (FR-19, AD-10).
- Sessions end after 30 minutes without activity. The Student is warned two minutes before, as WCAG 2.2.1 requires (FR-18, AD-12).
- The Hosted version is closed with an Access code (FR-31). The app refuses to start on Vercel if the code or other required settings are missing (AD-3).
- Secrets are never committed (NFR-7). On the Hosted version they are Vercel environment variables. Locally, the encryption key is generated on first start into a secrets file in a Docker volume; only the app's configuration code reads that file.

## 7. How it runs

| Where | How |
|---|---|
| The examiner's machine | `docker compose up --build`, then open `http://localhost:3000`. It runs in Test mode with no key. `docker compose run --rm --build test` runs every automated test. |
| Hosted version | The full app (D23 amended 2026-12-09): accounts on, live AI through OpenRouter, for fictional data only. Automatic deploys were off from 2026-11-19 to 2026-12-09; `git.deploymentEnabled.main` is `true` in `vercel.json` again, so a merge to `main` deploys it and the Hosted version runs the delivered commit. Production needs `ENCRYPTION_KEY`, `AI_PROVIDER`, `AI_MODEL` and `AI_API_KEY`. The database is Supabase in Ireland, the functions run in Frankfurt, and the Access code is handed in with the submission. The `keep-alive` workflow calls `/api/health` twice a day so that the database is not paused. |
| Every pull request | GitHub Actions runs the same Docker test command, checks the database migrations and starts the app once against real Postgres. A story is merged only when this passes: a convention, since GitHub does not enforce it for this account (`docs/qa/branch-protection.md`). |

## 8. Where things are

| Folder | Contents |
|---|---|
| `src/modules/<slice>` | The ten feature slices, each with its `core`, `server` and `ui` code |
| `src/shared` | Code used by every slice: configuration, database, encryption, logging, the API client and the Norwegian UI texts |
| `src/app` | Pages and API routes |
| `data/vocabulary` | The Keyword vocabulary and aliases |
| `data/fixtures` | Fictional CVs and Job ads with Answer keys and recorded AI answers |
| `drizzle` | Database migrations |
| `scripts` | Setup, migration and database check, the CI smoke run, the Cached-response recorder and the QA helpers, and the bake-off, stub-proxy and timing tools |
| `e2e` | End-to-end and accessibility tests |
| `docs/qa` | Manual checks, live AI outputs and bake-off results (provider steps: `docs/qa/bake-off-runbook.md`) |
| `.github/workflows` | The pull-request checks and the twice-daily keep-alive job |
| `Dockerfile`, `compose.yaml` | The local run |
