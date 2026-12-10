# G32 — HeleneG

Gruppeprosjekt i **IBE160 Programmering med KI** ved Høgskolen i Molde, høsten 2026 (15 studiepoeng).

Repoet inneholder gruppens applikasjon og dokumentasjon av utvikling, testing og kvalitetssikring med KI.

## Medlemmer

- Helene Grøtting

## JobAssistant

JobAssistant is for a Norwegian student or recent graduate who is applying for a first full-time job, with a CV built from courses, group projects, part-time work and volunteering. The interface is in Norwegian bokmål. Give it your CV and a job ad, and it shows:

- **A Match score** («ATS-samsvar»): how many of the ad's keywords your CV covers, with the CV line behind every hit. Code calculates it, not AI; for a new ad the AI may propose the keyword list, from the ad alone. It is an estimate of keyword coverage, not a real ATS result.
- **A Gap analysis** of the missing keywords: where your CV already shows it in other words (quoted word for word, with a rewording suggestion), and where it does not.
- **A draft cover letter** in one of three tones, to copy or download as `.docx`.

Code checks what the AI writes against your CV, and flags or drops some of what the CV does not support. The checks have limits, listed under [Accepted limits](#accepted-limits).

![The result for the example CV and job ad in Test mode: the Test mode banner, the keywords drawn as found or missing, the Match score of 63 % with its formula, and the first keywords found in the CV](docs/screenshot-soknad.png)

## Run JobAssistant

**Prerequisite:** [Docker](https://docs.docker.com/get-started/get-docker/), nothing else. Docker Desktop on Windows and macOS, or Docker Engine with the Compose plugin on Linux, with Compose 2.24 or newer; it must be running. Tested with Docker Desktop 4.87.0 (Engine 29.7.2, Compose v5.4.0) on Windows 11. No API key, paid account or sign-up with a provider is needed: without an AI key the app runs in Test mode on recorded answers.

**Get the repository** (it is public): on GitHub choose «Code» → «Download ZIP» and unzip it, or, if you have Git, `git clone https://github.com/IBE160-2026/G32-grotting.git`. Open a terminal in the folder that holds `compose.yaml`.

| Command | What it does |
|---|---|
| `docker compose up --build` | Builds and starts the app and its database. It keeps running in that terminal; in a second terminal, open <http://localhost:3000> once `docker compose ps`, run from the same folder, shows `healthy` for `app` and `db`. Add `-d` to run it in the background. |
| `docker compose run --rm --build test` | Runs the automated tests (lint, types, unit tests, browser tests) in a container. It needs no database. |
| `docker compose down -v` | Stops everything and deletes the local data (database and the app's data folder), so the next start is clean. |

To stop and keep the data, press Ctrl+C where `up` is running, or run `docker compose down`.

The first build downloads images, packages and fonts, so it needs an internet connection and takes a while. The first test run builds a second image with Chromium. The test run takes several minutes (on 2026-12-01: 5 minutes on the developer's machine with the images already built once, and 9 minutes for the test step on GitHub's runner) and needs a good deal of memory; it passed on the developer's machine, where Docker has 6.7 GiB. If tests time out or test workers are killed (`SIGKILL`), give Docker more memory and run the command again.

Only `127.0.0.1:3000` (app) and `127.0.0.1:54320` (database) are published on your machine, so other devices on your network cannot reach them. If another program already uses one of the ports, stop it first. The database login `jobassistant` / `jobassistant` is a throwaway for local use only.

### Test user

Setup creates a ready-made user when the app starts (`docker compose up`), so you can log in at `/logg-inn` and see a saved Profile without registering. It exists only on the local run, only when accounts are on (they are, by default), and never on the Hosted version.

| | |
|---|---|
| Email | `testbruker@jobassistant.local` |
| Password | `testpassord-2026` |

The Profile holds the Example pair's CV, saved encrypted like any other Profile CV. Setup puts that CV back on every start. Both values are made up and work only against the local database.

### Run with your own API key (live AI)

The app needs **no key** to run (Test mode, above). To try it with live AI, you need **one key**: an [OpenRouter](https://openrouter.ai/) API key, made at <https://openrouter.ai/keys> (paid models are billed to the account, so it needs credit). No other key or account is needed: not an OpenAI, Anthropic or Google key, and nothing for the database or login.

1. In the folder that holds `compose.yaml`, create a file named `.env` (copy `.env.example`, or make an empty file) with these three lines:

   ```
   AI_PROVIDER=openrouter
   AI_MODEL=anthropic/claude-sonnet-5.5
   AI_API_KEY=<your OpenRouter key>
   ```

   Write the key without quotes or spaces. `AI_PROVIDER` must be exactly `openrouter`, and `AI_MODEL` can be any OpenRouter model id.
2. If you have run the app before, run `docker compose down -v` first (it deletes the local data), so no saved keyword list from Test mode is reused.
3. Run `docker compose up --build` and open <http://localhost:3000>. The «Testmodus» banner is gone when the key is picked up. Log in as the test user and press «Bruk eksempelet», or register and use your own CV and ad. Before anything is sent, the app shows a notice about what leaves your machine; press «Godta og fortsett».

If the banner is still there, one of the three lines is missing or misspelled, or `.env` is not next to `compose.yaml`. `TEST_MODE=true` in `.env` also forces Test mode. A key exported only in your shell does not reach the app; it has to be in `.env`. Never commit `.env` (it is in `.gitignore`). All variables are listed under [Environment variables and live AI](#environment-variables-and-live-ai), together with what is sent to the AI provider.

## The two journeys

The journeys are UJ-1 and UJ-3 of the PRD. The Example pair is a made-up CV and job ad in [`data/fixtures/example-nordic-digital/`](data/fixtures/example-nordic-digital/).

### UJ-3: run the whole flow without an API key

If you have run with live AI before, run `docker compose down -v` first (it deletes the local data): a keyword list saved then is reused, so the score can differ.

1. Start the app with `docker compose up --build` and open <http://localhost:3000>. A «Testmodus» banner is shown under the menu.
2. Press «Logg inn» and log in as the test user. Søknad opens.
3. Press «Bruk eksempelet». It fills in the job title, the employer and the ad, and uses the example CV for this application.
4. Press «Analyser og skriv utkast».
5. You get «63 % samsvar – 12 av 19 nøkkelord», the keywords under «Funnet i CV-en» and «Mangler i CV-en», the «Gapanalyse» with rewording suggestions, and the «Søknadsbrev». The AI texts are answers recorded from live runs; each file in the folder's `cached/` names the provider, model, prompt version and date.
6. Run the tests: `docker compose run --rm --build test`.

With an ad of your own in Test mode, the score is still calculated if the code finds at least 3 keywords in the ad (otherwise: «Annonsen er for kort eller uklar til å analyseres. …»). It is marked «Mindre presist: nøkkelordene er hentet ut uten KI.», and the AI sections say «Ikke tilgjengelig i testmodus.»

### UJ-1: a new Student, from registration to a letter

Without an AI key (Test mode), use the Example folder, or the AI sections say «Ikke tilgjengelig i testmodus»:

- The «Gapanalyse» needs its CV (`cv.pdf` or `cv.txt`, words unchanged) and the whole of `ad.txt` as the ad.
- The «Søknadsbrev» needs the same, and also the job title and employer in `meta.json` (`Junior frontendutvikler`, `Nordic Digital`).

1. Open <http://localhost:3000> logged out (press «Logg ut» on Konto first if needed) and press «Lag skreddersydd søknad».
2. On «Registrer deg», fill in «Navn», «E-post» (a made-up address works) and «Passord» (at least 8 characters), and press «Registrer deg».
3. On Profil, press «Velg fil» and choose `data/fixtures/example-nordic-digital/cv.pdf`, or paste a CV text of at least 200 characters. Read the extracted text, correct it and press «Lagre».
4. On Søknad, fill in «Stillingstittel», «Arbeidsgiver» and «Stillingsannonse», choose «Tone i brevet» and press «Analyser og skriv utkast».
5. With a live AI key, a notice says what is sent where before anything leaves the app; press «Godta og fortsett». Test mode sends nothing and shows no notice.
6. Read the score, then the «Gapanalyse» and the «Søknadsbrev». Press «Kopier» or «Last ned (.docx)».
7. Open Historikk: the application is saved as JA-001, and «Åpne» shows it again, read-only.

## Environment variables and live AI

**What leaves your machine with live AI:** your CV text and the job ad (with the job title and employer) are sent to OpenRouter, which passes them on to Google (Vertex AI) or Amazon (Bedrock), where the model runs. Email addresses and phone numbers are removed from the CV text first. To pick out keywords, only the job ad is sent, never the CV. In Test mode nothing is sent.

**To run with live AI**, follow [Run with your own API key](#run-with-your-own-api-key-live-ai). With it on, the «Testmodus» banner is gone. Live requests are paid from your OpenRouter account. A new application uses up to three (keywords, letter, gap analysis), a retry or a new draft uses more, and each account has at most 30 a day. The only valid `AI_PROVIDER` is `openrouter`, `AI_API_KEY` must be an OpenRouter key and `AI_MODEL` an OpenRouter model id; any other provider fails after a Daily-cap slot is used. Never commit `.env`. The test command does not read it.

| Variable | Meaning | Do you set it? |
|---|---|---|
| `AI_PROVIDER`, `AI_MODEL`, `AI_API_KEY` | The live AI. If one is missing, the app runs in Test mode. | Only for live AI |
| `TEST_MODE` | `true` forces Test mode even with a key. `true` or `false`. | Optional |
| `AI_RETENTION_DAYS` | Number of days the AI notice says the provider keeps the text. Unset: it says the text is deleted as soon as the answer is written. | Optional |
| `APP_ENV` | `local` (the default) or `hosted`. | No: `compose.yaml` sets it |
| `DATABASE_URL` | The Postgres database. | No: `compose.yaml` sets it; the developer loop has a default |
| `SECRETS_FILE` | The file where setup keeps the local key. | No: `compose.yaml` sets it; default `.data/secrets.env` |
| `ENCRYPTION_KEY` | The key for personal data, 32 bytes in base64. | Local: no, setup makes it by itself. Hosted: yes |
| `ACCESS_CODE` | The code asked for when you register on the Hosted version, at least 16 characters. | Hosted only |
| `FEATURE_*` | Four switches for build steps; the defaults are in `src/shared/server/config.ts`. | No |

For Docker, put the AI settings and `TEST_MODE` in `.env`; one set only in your shell does not reach the app. `APP_ENV`, `DATABASE_URL` and `SECRETS_FILE` are set by `compose.yaml`, which overrides `.env`. All of these are read in [`src/shared/server/config.ts`](src/shared/server/config.ts) and named in `.env.example`, which also names two used only by the model bake-off script.

## Hosted version

A copy of the app runs on Vercel (functions in Frankfurt) with a Supabase database (in Ireland), at <https://g32-grotting.vercel.app/>. It is the same app as the local run, with accounts and live AI (OpenRouter), and a merge to `main` deploys it. It is closed: you register with the Access code, which is noted in the «Refleksjonsrapport» and never committed. **Use only fictional CVs and fictional email addresses on it.** Do not enter real personal data: Vercel's data processing agreement names the Enterprise and Pro plans, not Hobby, and the text you enter is also sent to the AI provider (see «What leaves your machine» above). The delivery is still the local run above, which needs no key (PRD §5.1, D23). The Hosted version was a skeleton with no AI until 2026-12-09, when AI and accounts were switched on there. It needs `ENCRYPTION_KEY`, `AI_PROVIDER`, `AI_MODEL` and `AI_API_KEY` in Vercel (Production); set-up, the data processing agreement record and the manual checks are in [`docs/qa/hosted-deployment.md`](docs/qa/hosted-deployment.md).

## Accepted limits

Known faults that are accepted for this version. The first three are recorded in [`docs/qa/rewording-manual-checks.md`](docs/qa/rewording-manual-checks.md).

- **Three unsupported statements in live letters** (checklist item L2, prompt `letter-1`, which the app still uses; live letters of 2026-11-22). Read a letter against your CV before you send it: the letter check looks for missing keywords and for words that upgrade your role, not for errors like these.
  - Nursing, tone «Personlig»: «Før studiene jobbet jeg som pleieassistent», but the CV dates the job 2022–2025 and the degree 2023–2026.
  - Example pair, tone «Personlig»: «i mange år som butikkmedarbeider», but the CV shows 2022–2025.
  - Accounting, tone «Formell»: says the Excel reports made follow-up easier for customers and the firm; the CV only says the reports were made.
- **One stretched rewording suggestion** (R1): for «stakeholders», the example CV's meetings with a volunteer organisation are a stretch. It is among the recorded answers, so Test mode shows it.
- **One false flag from the letter check** (L7): «autorisert regnskapsfører» in the accounting letter refers to a colleague named in the ad, not to the applicant.
- **CV entries are separated by blank lines only.** A CV without blank lines, like the example CVs and often text taken from a PDF, counts as one entry. The check that keeps a rewording suggestion from upgrading your role then looks for the word anywhere in the CV, not only in the entry the suggestion quotes.
- **A failed save of an AI section is not announced.** If the letter or the gap analysis cannot be saved, it still shows on screen; you see that it is missing only when you reopen the application («Ikke laget.»).

## Your data, and deletion

- The local run keeps its data in Docker volumes on your own machine. The name, CV text and saved applications are encrypted, and passwords are stored only as hashes. The email address, dates, Match scores and the shared keyword list of each ad (words from the ad) are plain text.
- Uploaded files are discarded once the text is taken out. AI prompts and answers are never logged.
- `docker compose down -v` deletes the local data. If you used the developer loop, delete the `.data/` folder too. The app has no button for deleting an account.

## Folders

| Folder | What is there |
|---|---|
| `src/app/` | Pages and API routes (Next.js). |
| `src/modules/` | The features, one slice each: `cv`, `keywords`, `match`, `letter`, `gaps`, `integrity`, `ai`, `application`, `identity`, `profile`, with `core/` (pure rules), `server/` and `ui/` where needed. |
| `src/shared/` | What the slices share: configuration, database, encryption, UI parts and the Norwegian UI strings. |
| `data/` | The Fixtures (made-up CVs and ads, with answer keys and recorded AI answers) and the keyword vocabulary. |
| `drizzle/` | Database migrations. |
| `scripts/` | Setup, migration, smoke run and QA tools. |
| `test/`, `e2e/` | Tests across slices, and browser tests (Playwright). Most unit tests lie beside the code in `src/`. |
| `docs/` | The architecture explained, diagrams, the screenshot and the QA records (`docs/qa/`). |
| `_bmad-output/` | Planning documents (`planning-artifacts/`), and story specs, sprint status and retrospectives (`implementation-artifacts/`). |
| `_bmad/`, `.claude/` | The BMad method and the AI agent skills used to build the project. |
| `.logs/` | Session logs. |
| `.github/workflows/` | `ci` (builds, tests and starts the app on every pull request) and `keep-alive` (Hosted). |
| Root files | Besides configuration: `goal.md` (instructions for the unattended AI build runs), `AGENTS.md` and `CLAUDE.md` (instructions to AI agents), `PRODUCT.md` (product context used by the design skill). |

## Documents

- [Product brief](_bmad-output/planning-artifacts/briefs/brief-JobAssistant-2026-09-11/brief.md): the **approved proposal**.
- [PRD](_bmad-output/planning-artifacts/prds/prd-JobAssistant-2026-10-31/prd.md), and its [log of changes from the brief and the UX (§11)](_bmad-output/planning-artifacts/prds/prd-JobAssistant-2026-10-31/prd.md#11-changes-from-the-brief-and-the-ux-specification).
- UX: [EXPERIENCE.md](_bmad-output/planning-artifacts/ux-designs/ux-JobAssistant-2026-11-09/EXPERIENCE.md) and [DESIGN.md](_bmad-output/planning-artifacts/ux-designs/ux-JobAssistant-2026-11-09/DESIGN.md).
- Architecture: [explained](docs/architecture.md), and the binding [architecture spine](_bmad-output/planning-artifacts/architecture/architecture-JobAssistant-2026-11-13/ARCHITECTURE-SPINE.md).
- [Epics and stories](_bmad-output/planning-artifacts/epics.md).
- [QA records](docs/qa/). Among them: the [clean-machine dry run](docs/qa/clean-machine-dry-run.md) and the [manual checks of the journeys with accounts](docs/qa/accounts-manual-checks.md); a row there counts as done only when it has a date, a tester and a result. The index of [examples of steering the AI](docs/qa/ai-steering-examples.md) and the list of [bugs found in AI-generated code](docs/qa/bugs-in-ai-generated-code.md) are there too.
- [Session logs](.logs/helise-26/), and the decision logs of the [brief](_bmad-output/planning-artifacts/briefs/brief-JobAssistant-2026-09-11/.memlog.md), [PRD](_bmad-output/planning-artifacts/prds/prd-JobAssistant-2026-10-31/.memlog.md), [UX](_bmad-output/planning-artifacts/ux-designs/ux-JobAssistant-2026-11-09/.memlog.md) and [architecture](_bmad-output/planning-artifacts/architecture/architecture-JobAssistant-2026-11-13/.memlog.md).

## Developer loop (optional)

Needs Node 26. Run `docker compose up db`, then `npm install` and `npm run dev`. `npm run dev` runs setup first (migrations) against `127.0.0.1:54320`. `npm test` on the host also needs Chromium once: `npx playwright install chromium`.

The Docker app and `npm run dev` each make their own encryption key but share the database volume, so the second one stops in setup. Before switching from one to the other, run `docker compose down -v` and delete `.data/`.
