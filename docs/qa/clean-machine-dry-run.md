# Clean-machine dry run (Story 7.3)

Covers NFR-9, SM-4, FR-29 and FR-30: someone follows only the [README](../../README.md) on a clean machine.

**No dry run has been made yet.** Every row a person must fill in is empty or «ikke kjørt», which means open, not passed. A row with Tester «Claude» is something a machine did: it says what was run and what it does not cover. Neither those rows nor [`ci`](#what-ci-does-and-why-it-is-not-the-dry-run) stand in for the dry run.

## 1. Pass criteria

1. The app runs in Test mode, with the Example result on screen, **within 15 minutes, prerequisites included**. The clock starts before Docker is installed and stops at the first Example result (step 7).
2. The test suite passes with the one README command. It is timed separately and is not part of the 15 minutes.
3. The tester follows **only the README**. Anything they had to look up, guess or be told is written down as a finding, and the README is corrected.
4. The run is made on **Windows** and on **macOS or Linux**.
5. Who ran it and any limitation are recorded (section 2).

A clean machine is a fresh virtual machine, a sandbox or someone else's computer: no Docker installed, no earlier copy of this repository, no `jobassistant` volumes. Preferably the tester is new to the project; otherwise use a fresh virtual machine and write that down. A machine that already has Docker can be used only as a noted limitation: the install time is then missing from the 15 minutes.

## 2. Run conditions

| Run | Date | Tester | Knows the project? | Machine (fresh VM, sandbox, classmate's) | OS and version | Docker, Engine and Compose versions | Memory and CPUs given to Docker | Network connection | Repository got by (ZIP or clone) and commit | Limitation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Windows | | | | | | | | | | |
| macOS or Linux | | | | | | | | | | |

## 3. Steps

«Time» is the time on the clock when the step is done (minutes and seconds from the start). For step 8, write how long the command itself took.

«63 % samsvar – 12 av 19 nøkkelord» comes from the recorded keyword list: if the Cached responses are recorded again (Story 7.1), check this number here, in the README and in the screenshot.

### 3.1 Windows

| # | Step (follow the README) | Expected | Time | Date | Tester | Result |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Start the clock. Install Docker and start it. | Docker runs. | | | | ikke kjørt |
| 2 | Get the repository and open a terminal in the folder that holds `compose.yaml`. | No other install is needed (ZIP). | | | | ikke kjørt |
| 3 | `docker compose up --build` | The images build and the app starts. | | | | ikke kjørt |
| 4 | In a second terminal, `docker compose ps` until ready. | `healthy` for `app` and `db`. | | | | ikke kjørt |
| 5 | Open <http://localhost:3000>. | Hjem, with the «Testmodus» banner. | | | | ikke kjørt |
| 6 | Log in as the test user in the README. | Søknad opens. | | | | ikke kjørt |
| 7 | UJ-3: «Bruk eksempelet», then «Analyser og skriv utkast». **Stop the 15-minute clock.** | «63 % samsvar – 12 av 19 nøkkelord», «Gapanalyse» and «Søknadsbrev» filled in. | | | | ikke kjørt |
| 8 | `docker compose run --rm --build test` (timed separately). | All tests pass and the exit code is 0 (PowerShell: `$LASTEXITCODE`). | | | | ikke kjørt |
| 9 | `docker compose down -v` | The app stops and the local data is deleted. | | | | ikke kjørt |

### 3.2 macOS or Linux

| # | Step (follow the README) | Expected | Time | Date | Tester | Result |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Start the clock. Install Docker (macOS: Docker Desktop; Linux: Engine with the Compose plugin) and start it. | Docker runs. | | | | ikke kjørt |
| 2 | Get the repository and open a terminal in the folder that holds `compose.yaml`. | No other install is needed (ZIP). | | | | ikke kjørt |
| 3 | `docker compose up --build` | The images build and the app starts. | | | | ikke kjørt |
| 4 | In a second terminal, `docker compose ps` until ready. | `healthy` for `app` and `db`. | | | | ikke kjørt |
| 5 | Open <http://localhost:3000>. | Hjem, with the «Testmodus» banner. | | | | ikke kjørt |
| 6 | Log in as the test user in the README. | Søknad opens. | | | | ikke kjørt |
| 7 | UJ-3: «Bruk eksempelet», then «Analyser og skriv utkast». **Stop the 15-minute clock.** | «63 % samsvar – 12 av 19 nøkkelord», «Gapanalyse» and «Søknadsbrev» filled in. | | | | ikke kjørt |
| 8 | `docker compose run --rm --build test` (timed separately). | All tests pass and the exit code is 0 (`echo $?`). | | | | ikke kjørt |
| 9 | `docker compose down -v` | The app stops and the local data is deleted. | | | | ikke kjørt |

## 4. Verdict

| Run | Minutes to the first Example result | Within 15 minutes? | Test suite passed, and how long | Findings (README gaps) | Date | Tester | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Windows | | | | | | | ikke kjørt |
| macOS or Linux | | | | | | | ikke kjørt |

## 5. What Claude checked (not the dry run)

All on 2026-12-01, tester Claude, on the developer's machine: Windows 11 Home, Docker Desktop 4.87.0, Engine 29.7.2, Compose v5.4.0, 6.7 GiB of memory and 16 CPUs for Docker; Node 26.7.0 on the host. The code was commit `83fd3c0` with this story's changes on top: documents, the screenshot, and two changes to the tests made after the first Docker runs below (`vitest.config.ts`: at most four workers; `e2e/ai-notice.spec.ts`: two tests wait for the score before their assertions). The app's code is unchanged. This is not a clean machine, nothing was installed from scratch and nothing was timed against the 15 minutes.

| Date | Tester | What was run | Result | Does not cover |
| --- | --- | --- | --- | --- |
| 2026-12-01 | Claude | A temporary script that resolves every relative link and image in `README.md` and this file against the files git tracks, plus this story's new files, and every heading anchor against the target's headings. | pass: no missing target or anchor | External addresses; how GitHub renders the pages |
| 2026-12-01 | Claude | The three README commands compared by reading `compose.yaml`, `Dockerfile` and `.github/workflows/ci.yml`; `docker version`, `docker compose version` and `docker info`. | pass: the services (`db`, `app`, `test`) and flags exist; differences from `ci` below | `docker compose up` and `down -v` were **not run** |
| 2026-12-01 | Claude | A copy of the working tree without `.env`, `npm ci`, `next build` and `next start -p 3217` on the host with the settings of the Playwright server on port 3107 (`E2E=1`, `TEST_MODE=true`, `APP_ENV=local`, `DATABASE_URL=pglite://memory`, its made-up `ENCRYPTION_KEY`); a temporary Playwright script in Chromium at 1280 px: UJ-3 steps 2 to 5 of the README, going straight to `/logg-inn` (and the screenshot), then UJ-1 steps 1 to 4, 6 and the Historikk list of step 7 with a new account, `cv.pdf` uploaded and `ad.txt` pasted, tone «Direkte»; then an ad of one's own. | pass: «63 % samsvar – 12 av 19 nøkkelord» with Gap analysis and Letter, both ways; «Kopier» filled the clipboard and «Last ned (.docx)» gave a file; the own ad was scored, marked «Mindre presist», and its AI sections said «Ikke tilgjengelig i testmodus.» | The Docker app and its Postgres; a clean install; a person's eyes and hands; a real phone; a screen reader; other browsers; live AI and the AI notice; «Åpne» on a saved application, «Logg ut» and «Ikke laget.» (read in the code only) |
| 2026-12-01 | Claude | In the same copy: `npx biome check`, `npm run typecheck`, `npx vitest run`. | pass: Biome 478 files, no fault; type check clean; Vitest 166 files, 1970 tests passed, 2 expected failures, 1 skipped | The browser tests; the Docker image |
| 2026-12-01 | Claude | Two GET requests to the Hosted version, at 12:44 (UTC+1): `/` and `/api/health`. | pass: `/` answers 307 to `/tilgang`; `/api/health` answers 200 `{"ok":true,"data":{"hosted":true}}` | Entering the Access code; anything behind it |
| 2026-12-01 | Claude | `docker compose run --rm --build test`, first run, before the two test changes. | **fail**, exit 1 after 418 s: 22 of 165 Vitest files failed (9 test timeouts, 14 hook timeouts, a worker killed with `SIGKILL`; no assertion error). The browser tests were not reached | |
| 2026-12-01 | Claude | The same steps in the test container with `vitest run --maxWorkers=4` (`docker compose run --rm test sh -c …`), to see whether the number of workers was the cause. | pass: exit 0; 166 Vitest files, 412 of 412 browser tests | Not the README command |
| 2026-12-01 | Claude | `docker compose run --rm --build test`, with at most four workers set in `vitest.config.ts`. | **fail**, exit 1: Vitest passed, 411 of 412 browser tests passed. One test of `e2e/ai-notice.spec.ts` failed; it and its neighbour also failed when run alone. A delay of 6 s on the first server answer reproduced both failures, and both passed with the same delay after the test was changed | |
| 2026-12-01 | Claude | `docker compose run --rm --build test`, with both test changes. | **pass**, exit 0 after 303 s: Biome 478 files, no fault; type check; Vitest 166 files, 1970 tests passed, 2 expected failures, 1 skipped; 412 of 412 browser tests | A clean machine or a build without cache; macOS or Linux hosts; one passing run, so it says little about how often a test is unstable |
| 2026-12-01 | Claude | `npm test` and `npm run typecheck` on the host, on the final tree. | pass: Biome and type check clean; Vitest 166 files, 1971 tests passed, 2 expected failures; 412 of 412 browser tests | The Docker images; a clean install |

**Differences between the README commands and `ci`:**

- `ci` builds the `app` and `test` images first, with the BuildKit cache, and then runs `docker compose run --rm test` without `--build`. The README builds with `--build`, from nothing on a clean machine.
- `ci` starts the app with `docker compose up -d --wait --no-build app`; the README runs `docker compose up --build` in the foreground and has the reader check `docker compose ps`. Both start `db` and `app`; neither starts `test`.
- `ci` also checks that `.data` and `.env` are not tracked, checks the migration history (`npm run db:check`) and runs the smoke run (`scripts/smoke.mjs`). The README asks for none of these.
- `docker compose down -v` is the same in both.

## What `ci` does, and why it is not the dry run

The runs of [`ci.yml`](../../.github/workflows/ci.yml) recorded for this story:

| Date | Run | Commit | Runner | Steps and times | Result | Why it is not the dry run |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-01 | 46632546598 | `7917b8a` (`main`) | `ubuntu-latest` | Build of both images 2 min 44 s; `docker compose run --rm test` 8 min 58 s; start until healthy 13 s | success | No person follows the README; Docker preinstalled; cached build; Linux only. Commit from before this story |
| 2026-12-01 | 46649078017 | `4bd12d0` (pull request #116) | `ubuntu-latest` | Build of both images 2 min 51 s; `docker compose run --rm test` 9 min 1 s (166 Vitest files, 412 of 412 browser tests); migration history 4 s; start until healthy 13 s; smoke run; `down -v` | success | The same. This commit holds the README and the test changes of this story |

It is not the dry run: nobody follows the README; Docker is already installed on the runner; the build uses the BuildKit cache, so it is not a cold build; no browser is opened on the started app by a person; the commands differ as listed above; and it runs on Linux only.

## Known limitation before the first run

The local Docker test has failed on the developer's machine for lack of memory, with no failing assertion (stories 6.3, 6.6 and 6.7, and the first run above). Vitest now runs at most four workers (`vitest.config.ts`, added in Story 7.3), and one run after that passed (above). Helene confirmed on 2026-12-05 that the limit of four workers stays (Epic 6 retrospective, action item 27); more memory for Docker Desktop is not the chosen route. If tests time out or workers are killed in a dry run, write down the memory Docker has and the output; it is not a pass.
