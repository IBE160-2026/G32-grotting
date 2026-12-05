# Repository clean-up and secret scan (Story 7.4)

PRD §5.2, NFR-7 and NFR-11. Date: **2026-11-30**. Tester: **Claude**. Code read: commit `b359846` (`main` when the story branch was made) with this story's changes on top.

## 1. Secret scan of the history

**Result: no secret found.** Without exemptions the scanner reports 63 findings (32 without merge diffs). All are values made up for tests, or a file hash (listed below). With `.gitleaks.toml` it reports 0. No history was rewritten.

**Scanner:** gitleaks `v8.30.0`, image `ghcr.io/gitleaks/gitleaks@sha256:691af3c7c5a48b16f187ce3446d5f194838f91238f27270ed36eef6359a574d9`, its default rules plus the exemptions in `.gitleaks.toml`.

### Commands

Run in the repository root, in Windows PowerShell, with Docker started. The clone must be complete (not shallow, and not a linked worktree: `.git` must be a folder). Only `.git` and the configuration are mounted, so `.env` and `.data/` cannot be read. Keep `--redact`.

**First make the history complete and current**, or the scan can pass on a stale or shallow clone:

```powershell
git fetch origin "+refs/heads/*:refs/remotes/origin/*" "+refs/pull/*/head:refs/pr/*"   # all branches and pull request heads
git rev-parse --is-shallow-repository   # must print false (if true: git fetch --unshallow)
git rev-list --all --count              # note the number
```

**Pass criteria.** A scan that failed or read nothing can still end with "no leaks found" and exit code 0: an empty folder mounted as `.git` gave `ERR ... not a git repository`, `0 commits scanned`, `no leaks found`. So A, B and C pass only when:

- no line says `ERR`;
- "commits scanned" for A equals `git rev-list --all --count`;
- C scans more than 0 bytes;
- each ends with "no leaks found".

```powershell
$img = "ghcr.io/gitleaks/gitleaks:v8.30.0@sha256:691af3c7c5a48b16f187ce3446d5f194838f91238f27270ed36eef6359a574d9"

# A. All refs, with the diffs of merge commits. Expected: "no leaks found".
docker run --rm -v "${PWD}\.git:/repo/.git:ro" -v "${PWD}\.gitleaks.toml:/repo/.gitleaks.toml:ro" $img git --redact --log-opts="--all --full-history -m" /repo

# B. The scanner's own default log (no merge diffs). Expected: "no leaks found".
docker run --rm -v "${PWD}\.git:/repo/.git:ro" -v "${PWD}\.gitleaks.toml:/repo/.gitleaks.toml:ro" $img git --redact /repo

# C. Commit messages, author and committer names and emails. Expected: "no leaks found".
git log --all --format="%H%n%an%n%ae%n%cn%n%ce%n%B" | docker run --rm -i $img stdin --redact

# D. Without the exemptions: only the findings in the table below.
docker run --rm -v "${PWD}\.git:/repo/.git:ro" $img git --redact --verbose --log-opts="--all --full-history -m" /repo
```

`--verbose` (D) also prints each commit's author name and email.

### Counts

| Run | Commits scanned | Without `.gitleaks.toml` | With it |
|---|---|---|---|
| A. all refs, merge diffs | 471 | 63 | 0 |
| B. default log | 355 | 32 | 0 |
| C. commit messages, names and emails | 163 KB of text | 0 | not needed |

Seen on 2026-11-30: after the fetch (it added 113 refs under `refs/pr/`), `--is-shallow-repository` printed `false` and `git rev-list --all --count` 471, the number A scanned; no `ERR` line in A, B or C. The counts are of the history before this story's own commits. All 113 pull request heads and all 59 branches on GitHub (`git ls-remote`) were among the 471 commits; there are no tags and no stashes. No `gitleaks:allow` comment and no `.gitleaksignore` exists. The only environment file ever added to the history is `.env.example`.

### With the story's own commit

Run again on 2026-11-30 on commit `cf54850` (the story's work, with the branch pushed nowhere yet), after the fetch; `--is-shallow-repository` printed `false` and `git rev-list --all --count` 472.

| Run | Scanned | With `.gitleaks.toml` | Without it |
|---|---|---|---|
| A | 472 commits | no leaks found | 63 |
| B | 356 commits | no leaks found | 32 |
| C | 164 KB of text | no leaks found | not needed |

No `ERR` line. The counts without exemptions are the same as before the commit, so the story added no finding. The commit that adds this table, and the merge commit, are later than it.

### Exemptions

Every finding is from the one rule `generic-api-key`. Each exemption needs the rule, the exact file **and** the exact literal. The literals are not repeated here. Lines are those of the commit where gitleaks found them. Run B reports each line once; run A reports it twice, except the manifest line.

| # | Where (file:line) | Findings in B | Why it is not a secret |
|---|---|---|---|
| 1 | `_bmad/_config/files-manifest.csv:48` | 1 | A file hash: it equals the SHA-256 of `.claude/skills/bmad-ux/assets/key-screens.md` |
| 2 | `e2e/account-journey.spec.ts:23` | 1 | Made-up password of the account in the browser journey test |
| 3 | `e2e/seed-user.spec.ts:41`, `src/app/api/auth/auth-routes.test.ts:229` | 2 | A made-up wrong password, sent so that the login is refused |
| 4 | `playwright.config.ts:37` | 1 | Made-up `ENCRYPTION_KEY` of the browser-test servers: 32 bytes that decode to readable ASCII text |
| 5 | `scripts/setup-secrets.test.ts:25`, `scripts/setup-seed.test.ts:13`, `src/app/api/auth/auth-routes.test.ts:17`, `src/app/api/cv/extract/accounts.test.ts:11`, `src/app/api/profile/ai-notice/route.test.ts:16`, `src/app/api/profile/route.test.ts:18`, `src/instrumentation-node.test.ts:8`, `src/modules/identity/server/page-session.test.ts:12`, `src/modules/identity/server/register.test.ts:11`, `src/modules/identity/server/seed.test.ts:14`, `src/shared/server/config-secrets.test.ts:16`, `src/shared/server/crypto.test.ts:19`, `src/shared/server/db-crypto.test.ts:6`, `test/accounts-kit.ts:9`, `vitest.config.ts:19` | 15 | One made-up test `ENCRYPTION_KEY`: 32 bytes that decode to readable ASCII text |
| 6 | `scripts/setup-secrets.test.ts:132`, `scripts/setup-seed.test.ts:72`, `scripts/setup.test.ts:32` and `:74`, `src/instrumentation-node.test.ts:73`, `src/modules/identity/server/seed.test.ts:81` and `:153` | 7 | Made-up `ACCESS_CODE`: the digits followed by a to f |
| 7 | `scripts/time-score.ts:169` | 1 | Made-up password of the throwaway account the timing script registers |
| 8 | `src/app/api/auth/auth-routes.test.ts:429` | 1 | Made-up password of a test Student |
| 9 | `test/fr22-raw-rows.test.ts:56` | 1 | Made-up password of the test Student in the raw-row test |
| 10 | `test/fr22-raw-rows.test.ts:386` and `:394` | 2 | A made-up wrong password, sent to check that it never reaches a log |

### Checks that the exemptions are narrow

Run in the repository root, with `$img` set as above. It builds made-up files in a new folder under `%TEMP%`, scans them with `.gitleaks.toml` and deletes the folder. No literal is written in this record: the exempted one is read from the configuration, the others are random.

```powershell
$d = Join-Path $env:TEMP "gitleaks-narrow"
if (Test-Path $d) { throw "Delete $d first" }

# The exempted test key of vitest.config.ts, read from the configuration.
$block = (Get-Content .gitleaks.toml -Raw) -split '\[\[allowlists\]\]' | Where-Object { $_.Contains('^vitest\.config\.ts$') }
$old = [regex]::Match($block, 'regexes = \[.{3}\^(.*)\$.{3}\]').Groups[1].Value -replace '\\(.)', '$1'
function New-Key { $b = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); [Convert]::ToBase64String($b) }

$cases = [ordered]@{
  "vitest.config.ts"                 = $old       # not reported: the exempted file and literal
  "src/shared/server/crypto.test.ts" = (New-Key)  # reported: another literal in an exempted file
  "src/other/new-file.ts"            = (New-Key)  # reported: a new key in another file
  "src/other/copied.ts"              = $old       # reported: the exempted literal in another file
  "playwright.config.ts"             = $old       # reported: that file is exempt for another literal only
  "sub/vitest.config.ts"             = $old       # reported: same file name, another folder
}
foreach ($path in $cases.Keys) {
  $file = Join-Path $d $path
  New-Item -ItemType Directory -Force (Split-Path $file) | Out-Null
  Set-Content -Encoding ascii $file ('export const ENCRYPTION_KEY = "' + $cases[$path] + '";')
}
docker run --rm -v "${d}:/scan:ro" -v "${PWD}\.gitleaks.toml:/config.toml:ro" -w /scan $img dir --redact --verbose --config /config.toml .
Remove-Item -Recurse -Force $d
```

Run on 2026-11-30: `leaks found: 5`, one in each of the five files marked "reported", and none in `vitest.config.ts`.

### What the scan does not cover

- Values the default rules do not recognise, for example a password or a code with no telling name beside it. A clean scan is not proof that none exists.
- Binary files (the PDF and DOCX test files, images): the history scan reads text diffs.
- `.gitleaks.toml` itself. gitleaks does not scan it: a made-up key put into it was **not** reported. Read its diff when it changes. gitleaks' default configuration also skips some other paths, such as lock files.
- Files that are not committed, among them `.env` and `.data/`, which were deliberately not read.
- GitHub outside git: pull request texts and comments, issues, Actions logs, repository variables and secrets. Vercel and Supabase settings.
- Commits that no ref reaches, and commits that exist only on another machine.
- Commits later than `cf54850`: see the open row in section 6.

## 2. NFR-11: structure, dead code, duplicates, remains

| Check | How | Result |
|---|---|---|
| Biome (format, lint, boundary rules) | `npx biome check` | No error, 478 files |
| Types, unused locals and parameters | `npm run typecheck`; `tsc --noEmit --noUnusedLocals --noUnusedParameters` | No error |
| All tests, after the review fixes | `npm test` (Biome, types, `vitest run`, `playwright test`) on the developer machine | Exit 0. Vitest: 166 files, 1970 passed, 2 expected fail. Playwright (Chromium): 412 passed |
| Import cycles | Import graph made with the TypeScript compiler | No cycle of value imports. One cycle of type-only imports among the four files in `ai/server/adapters/`, erased at build |
| Relative imports that leave their slice | Every relative import under `src` | Only `studentIdRef` in two `schema.ts` files (AD-9). No `core` file reaches another slice; one test, `src/shared/core/fixtures.test.ts`, imports a script |
| Unused exports | TypeScript language service (references of every export), and every import through a slice entry point | Removed, see below. Apart from `KeywordsOutput` (section 6), what is still reported is read by Next.js by name (pages, error pages), used inside its own file, or used by tests |
| Files nothing imports | Import graph | None |
| Message entries | References of all 367 entries in `messages.nb.ts` | 31 have no direct reference; all are read by a computed key. None removed |
| Commented-out code | 1788 comment blocks parsed as code | None; the lines that parse are prose |
| `TODO`, `FIXME`, skipped tests | Search of `src`, `test`, `e2e`, `scripts` | None |
| Duplicated files | Identical Git blobs outside `.claude/` and `_bmad/` | Two pairs of planning HTML, both kept (below). No duplicated code or data file |
| Structure against the architecture spine | Tree and imports compared with `ARCHITECTURE-SPINE.md` | The source tree was completed, and the other differences are listed in its new section «As built». No rule was rewritten and no code was moved |

The searches were one-off scripts and are not in the repository. They do not cover dead CSS, unused branches inside a function, or copied blocks within files.

**Removed** (declarations or export lines only; no behaviour changed):

- Declarations: `SQUARE`; the types `Explanation`, `Evidence`, `FixtureMeta`, `Saved`, `NextApplication`, `ApplicationLetter`, `SavedJob`, `GapKind`, `GapExplanation`, `SaveProfileRequest`, `AiNoticeRequest`, `AccessRequest`, `AccessResponse`, `RegisterRequest`, `LoginRequest`; the third copy of `SESSION_EXPIRES_HEADER`, in `identity/contracts.ts`. Its test now compares the two copies the app uses, `shared/server/handle.ts` and `shared/ui/session-clock.ts`.
- Re-export lines nobody imports through, in the entry points of `ai`, `application`, `application/ui`, `gaps`, `gaps/ui`, `identity`, `integrity/core`, `keywords`, `keywords/core`, `letter`, `letter/ui`, `match`, `profile`, and in `match/core/index.ts`. The declarations stay where they are used.

**The two duplicate pairs**, each a working copy that was promoted to `mockups/`:

- `_archive/ux-JobAssistant-2026-09-11/.working/key-application-form.html` and `mockups/key-application-form.html` in the same archived folder. The archived `DESIGN.md` and `EXPERIENCE.md` link to the mockup; the archived run is left as it was.
- `_archive/ux-JobAssistant-2026-11-09/.working/concepts/11-signal-varm.html` and `ux-designs/ux-JobAssistant-2026-11-09/mockups/signal-varm.html`. `DESIGN.md` links to the mockup; the sketch gallery (`concepts/index.html`) shows the other.

**Kept on purpose:** the developer tools, none of which has a package script: `bake-off` and `qa-stub-proxy` have runbooks (`bake-off-runbook.md`, `stubbed-failure-checks-howto.md`), and `time-score` reproduces the Story 7.2 timing record (`timing-accessibility-language.md`). Also `checkTone`, which only tests call (AD-14). One unused type alias is still there: `KeywordsOutput` in `keywords/server/prompts/keywords.ts`. The prompt files are locked until the final checklist runs of Story 7.1 are recorded, so it is left and listed in section 6.

## 3. Working files

| Was | Is now | How |
|---|---|---|
| `_bmad-output/planning-artifacts/ux-designs/ux-JobAssistant-2026-11-09/.working/` (15 files) | `_bmad-output/planning-artifacts/_archive/ux-JobAssistant-2026-11-09/.working/` | `git mv` |
| `gap_test/` (4 files) | `docs/qa/gaps-live-runs/2026-11-21/` | `git mv` |

All 19 files have the same Git blob id before and after, so their content is unchanged. `gap_test/` holds the live Gap answers behind Helene's manual Gap checks of 2026-11-21 (`gaps-manual-checks.md`, commit `ea58639`); they are evidence, not scrap. The UX memlog has an entry about the archive.

**Left in place:**

- the `extract-*`, `reconcile-*` and `review-*` files of the PRD folder: the PRD and its addendum cite them;
- `architecture/architecture-JobAssistant-2026-11-13/reviews/`: `docs/architecture.md` sends the reader to it for the reviews of the spine, and the architecture memlog cites it;
- `ux-designs/ux-JobAssistant-2026-11-09/review-accessibility.md`: the UX memlog cites it as the review whose findings were applied to the UX documents;
- `architecture/technology.md`: a listed source of the architecture spine, also named in `docs/architecture.md`;
- `goal.md` (the build loop's instructions) and `PRODUCT.md`.

The older `_archive/ux-JobAssistant-2026-09-11/` was already archived.

## 4. `keep-alive`

Checked 2026-11-30 with `gh workflow list --all` and `gh run list --workflow keep-alive.yml`:

- The workflow `keep-alive` (id 419226334) is **active**.
- Last successful run: **46328420301**, started by the schedule, 2026-11-30T00:21:36Z.
- All 30 runs listed, from 2026-11-15, succeeded.

**The grading period.** GitHub disables a scheduled workflow after 60 days without repository activity, counted from the last activity: with a last commit on 15 December 2026, 13 February 2027 at the earliest. When grading ends is not known here. If `keep-alive` is disabled, Helene enables it again under Actions on GitHub. Nothing in this story changes the workflow or a repository setting.

## 5. Follow-up review of 6.2 and 6.12 (Epic 6 retrospective, item 25)

Done by reading the code and the tests.

**6.2, session lookup and login cleanup**

- `lookupSession`'s two race branches and its guarded delete are correct. They had no deterministic test; three were added in `identity/server/sessions.test.ts` (another request extends between the read and the update; a logout lands between them; a renewal lands between an expired read and the delete). Each was seen to fail when its branch was removed from `sessions.ts`, which was then restored.
- Behaviour to know, not changed: in the third case the row is kept, but the request that read it as expired still answers 401. It can only happen at the 30-minute boundary.
- `loginAccount`'s cleanup is correct and tested (`src/app/api/auth/auth-routes.test.ts`, «leaves no session row behind when the login cannot build its view»).

**6.12, test patches**

- `test/fr19-privacy.test.ts`, «no session»: covers all 14 route files that need a Student. The list is written by hand, so a new route is not picked up by itself.
- `test/fr22-raw-rows.test.ts`: the dump of the cells is searched as raw strings, as patched. A comment claimed a test of a second Student that is not there; it now says what the line checks (the salt is tested in `identity/server/passwords.test.ts`).
- The wording above the table in section 4 of `docs/qa/accounts-manual-checks.md` (not edited here): it does what the patch says, and separates the smoke run and the Docker test, which were results of `ci` on the 6.12 pull request, from the local `npm test` (the Epic 6 retrospective, finding 13, also says the Docker engine was off for 6.12). The table has no result column, so it records what each test covers, not a pass or fail per row, and the Docker test it mentions has no row of its own. Its FR-19 and FR-22 rows claimed more than the searches could show until F1 and F2 below were fixed.

**Findings** (all low; test strength only, no fault in the app was seen):

| # | Finding | State |
|---|---|---|
| F1 | `fr19-privacy.test.ts` searched JSON response text for three 80-character openings (ad, CV, Letter) that hold line breaks. JSON escapes a line break, so these searches could never match. | **Fixed:** each secret is searched as it is (HTML bodies) and in its JSON-escaped form. |
| F2 | `fr22-raw-rows.test.ts` did the same in the `keyword_lists` check (the Letter's first 40 characters) and the log check (the whole Letter). | **Fixed** in the same way. |
| F3 | `test/accounts-default.test.ts` skips `.env.example` in the test image (`.dockerignore` leaves `.env*` out), so `ci` never checks that file. A local `npm test` does. | Open (section 6). |

F1 and F2 were proved with a temporary leak planted in each of the three tests and then removed: the old search passed and the new one failed (for F1 and the log check, with only the multi-line secrets searched, so that a single line could not catch the leak first). No assertion was removed.

## 6. Not covered here, and open rows

This record does not include a local run of the Docker test (no path that calls for it was touched); `ci` on the story's pull request runs it. Nothing on Hosted was changed or called.

**Open points:**

- `KeywordsOutput` (`keywords/server/prompts/keywords.ts`) is unused: remove it after the Story 7.1 runs are recorded, or earlier if the product owner allows the edit in the locked prompt file. Until then the «no dead code» criterion is not fully met, and Story 7.4 stands as `review` in `sprint-status.yaml`.
- F3 (section 5): `ci` never checks `.env.example`.
- A renewal that lands between an expired read and the delete keeps the session, but that one request answers 401 (30-minute boundary only, section 5).
- No automated check scans later commits or tests that the exemptions are narrow. The acceptance criteria do not ask for a CI step.

On the delivery commit (a person):

| Check | Date | Result | By |
|---|---|---|---|
| Run the fetch and checks, then A, B and C of section 1: the pass criteria hold. Record the commit count in Result | | | |
| `keep-alive` is still enabled, with a recent green run | | | |

## 7. The scan run again for Story 7.5

Date **2026-12-05**, tester **Claude**, on the branch of Story 7.5 at commit `c081296` (the story's work, not yet pushed). It is the scan of section 1, with the same image and the same `.gitleaks.toml`, run because Stories 7.1 to 7.5 added files after Story 7.4. The record of this section is a later commit and is not part of the scan.

**First:** `git fetch` of all branches and pull request heads; `git rev-parse --is-shallow-repository` printed `false`; `.git` is a folder; `git rev-list --all --count` printed **490**.

| Run | Scanned | Result |
|---|---|---|
| A. all refs, merge diffs | 490 commits (about 19.4 MB) | no leaks found |
| B. the scanner's default log | 371 commits (about 12 MB) | no leaks found |
| C. commit messages, names and e-mail addresses | about 171 KB of text | no leaks found |

A scanned as many commits as `git rev-list --all --count`. The tail of each run was read (the last lines hold the count and the result); the full output was not read line by line, but a failed scan would not have ended with these counts. The exemptions of section 1 were not changed in Stories 7.1 to 7.5 (`.gitleaks.toml` is untouched), so the check that they stay narrow was not run again, and command D (without the exemptions) was not run.

**What it does not cover:** as in section 1, plus this section's own commit and anything added after `c081296`. Nothing here replaces the open row of section 6: Helene runs A to C once more on the delivery commit.

`keep-alive` on the same day: active, latest run 47458354535 at 2026-12-05T00:59:58Z, succeeded (`gh workflow list --all`, `gh run list`; recorded in `docs/qa/hosted-deployment.md`). Helene's row in section 6 stays empty.
