# Hosted version: set-up, DPA record and FR-30 row

Story 1.7 (FR-30, FR-31, NFR-7, NFR-8, AD-3, AD-9). The repository holds `vercel.json` and `.github/workflows/keep-alive.yml`. The accounts, the variables and the first deploy are done by hand, once, by following this page.

## 1. DPA record

Drafted 2026-11-15 from the public terms. **Not yet confirmed in the dashboards.**

| Provider | Plan  | What the public terms say                                                                                                                                                                                                                                                                                                                                | Covered?                                                     | Confirmed by Helene |
| -------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ------------------- |
| Vercel   | Hobby | The DPA ([https://vercel.com/legal/dpa](https://vercel.com/legal/dpa), last updated 2026-03-17, effective 2026-03-31) states that it applies to processing «for Customers who are on Enterprise and Pro plans». Hobby is not named. Transfers use the EU Standard Contractual Clauses (decision 2021/914); the Data Privacy Framework is not mentioned. | **No, as written.** Hobby is outside the stated scope. | [ ]                 |
| Supabase | Free  | The DPA ([https://supabase.com/legal/dpa](https://supabase.com/legal/dpa), version 1, 2026-08-01) forms part of the Terms of Service and makes no difference between plans. Transfers use the Standard Contractual Clauses, with UK and Swiss addenda; accepting the agreement counts as signing them.                                                    | **Yes, as written.**                                   | [ ]                 |

**What this means.** PRD §5.1 says that if either DPA does not cover the free plan, the README run becomes the delivery and PRD §11 is updated. The Vercel line is that case, as the public text reads. Before relying on it, do one of:

- Ask Vercel support whether the DPA also covers Hobby, and record the answer here with the date.
- Or accept the finding: the README run is the delivery, the Hosted version stays a skeleton, and PRD §11 is updated. **This is the option taken.**

**Decision (Helene, 2026-11-15):** accept the finding. The public Vercel DPA names Enterprise and Pro, not Hobby, and Vercel support was not asked. Per PRD §5.1 (cut 0) the README run (NFR-9) is the delivery. The Hosted version stays a skeleton: the Access code gate and the app shell, with no AI and no Student data. The change is logged as D23 in PRD §11. Stories that assume a live-AI Hosted version (3.12, 6.12, 7.x) are to be matched in a later pass.

**Frozen 2026-11-19 (Helene, option (a)):** `git.deploymentEnabled.main` in `vercel.json` is `false`, so no merge deploys any more and Hosted stays at its last skeleton deploy (the one from the merge of Story 3.4, PR #48, or earlier; no `AI_*` variable is set). Stories 3.12 and 6.12 in `epics.md` were rewritten to match. To confirm in Vercel: Settings → Git shows no Production deployment after this change, and Production has no `AI_*`, `FEATURE_*` or `ENCRYPTION_KEY` variable.

**Unfrozen 2026-12-09 (Helene):** `git.deploymentEnabled.main` in `vercel.json` is `true` again, so a merge to `main` deploys the Production skeleton. D23 itself stands: no `AI_*`, `FEATURE_*` or `ENCRYPTION_KEY` on Production, accounts off, no Student data. The build runs `db:migrate`, so the first deploy applies migrations 0001 to 0006 to the Supabase database (tables only; nothing is written to them while accounts are off). See section 4.

**Amended 2026-12-09 (Helene): AI and accounts on Hosted, fictional data only.** The Vercel finding stands (the DPA names Enterprise and Pro, not Hobby), so the README run is still the delivery. What changed is what Hosted is: the same app as the local run, with accounts and live AI through OpenRouter (D23 amended in PRD §11). The risk the DPA gap stands for is handled by a rule, not by a plan upgrade: only fictional CVs and fictional email addresses may be used, which the README «Hosted version» section says. The Access code is not in the repository; it is noted in the «Refleksjonsrapport». Registration asks for it (FR-31). No setup-made test user exists on Hosted. Because the AI request goes to OpenRouter and the model's host (Google or Amazon, see `docs/architecture.md`), the same rule covers the AI text.

## 2. Set-up (once)

Do these in order. A merge to `main` deploys again since 2026-12-09 (it deployed nothing between 2026-11-19 and then). The first Production build starts from the import page (Deploy) or from a merge to `main`, so finish steps 1 and 2 before that. Since the amendment of 2026-12-09, set **all** the variables of step 2, including `ENCRYPTION_KEY`, before a merge deploys: accounts are on by default, and without `ENCRYPTION_KEY` the new deployment fails at startup until the variable is set and the latest deployment is redeployed.

### Supabase

1. New project on the Free plan, region **Central EU (Frankfurt)** (`eu-central-1`; the real project is in `eu-west-1`, see section 3), Postgres 17. Save the database password in a password manager.
2. Project Settings → Data API: turn the Data API **off**.
3. Turn on automatic RLS for new tables if the project offers it. Every migration that creates a table must also enable RLS on it, with no policies (AD-9); `enableRLS()` on the table in its `schema.ts` does that, and `src/shared/server/rls.test.ts` fails if a table lacks it.
4. Connect → **Session pooler** (port 5432). Copy the URI, put the password in, and add `?sslmode=require`. This is `DATABASE_URL`. Never use the transaction pooler (port 6543).

### Vercel

1. Import the GitHub repository as a Hobby project. Framework preset: Next.js. `vercel.json` sets the region, build command and branch rule; do not override them in the dashboard. The import page has an Environment Variables section: fill in step 2 there, before pressing Deploy. If you press Deploy first, the first build fails with «Invalid configuration» naming the missing setting; add the variable and redeploy in Vercel (Deployments → Redeploy).
2. Environment Variables, **Production only** (untick Preview and Development; Settings → Environment Variables once the project exists):

| Name             | Value                                                                                                            |
| ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| `APP_ENV`      | `hosted`                                                                                                       |
| `ACCESS_CODE`  | a random string of 16 or more characters, for example `openssl rand -base64 24`; keep it in a password manager |
| `DATABASE_URL` | the session pooler URI from Supabase                                                                             |
| `ENCRYPTION_KEY` | 32 random bytes in base64, made once on your machine with `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`; keep it in a password manager. Losing it makes the stored personal fields unreadable |
| `AI_PROVIDER`  | `openrouter`                                                                                                     |
| `AI_MODEL`     | an OpenRouter model id, for example `anthropic/claude-sonnet-5.5`                                                |
| `AI_API_KEY`   | an OpenRouter key; set a spending limit on it at OpenRouter first (NFR-8)                                        |

3. Do **not** set any `FEATURE_*`: the defaults (accounts, gaps, rewording and the Keyword fallback on) apply on Hosted since 2026-12-09. `AI_RETENTION_DAYS` stays unset unless the retention is verified (see `docs/architecture.md`). Leave `TEST_MODE` unset: `true` is refused on Hosted. With any of the three `AI_*` settings missing, Hosted runs in Test mode and shows the «Testmodus» banner; with one or two set, startup fails and names the setting.
4. Settings → Git: check that only `main` deploys to Production.
5. Press Deploy on the import page, or merge to `main`, or Redeploy the latest deployment in Vercel. The build runs `npm run db:migrate`, then `next build`.
6. If the build fails: the log names the setting («Invalid configuration: …») and never prints its value. A wrong `DATABASE_URL` fails the build at `db:migrate`. Fix the variable and redeploy.

### GitHub

1. Repository Settings → Secrets and variables → Actions → Variables: add `HOSTED_URL` = the Vercel production URL, without a trailing slash.
2. Actions → keep-alive → Run workflow once. It must pass.
3. Add the URL to the «Hosted version» section of `README.md` and commit.

## 3. FR-30 manual row (skeleton, then AI and accounts)

The rows below record the skeleton, which was true until the amendment of 2026-12-09; the rows «No AI» and «Frozen, no AI, no keys» are history now. The checks for the amended version are in the table after them. FR-30 is verified by hand. These rows cover the skeleton; the core-flow walk-through on a laptop and a phone runs against the local app (D23) and is recorded in `core-flow-checkpoint-2026-11-20.md`. Each row carries its own date: the rows dated 2026-11-15 were checked then (the curl rows by Claude, the rest (Access code, deployments, variables, dashboards) by Helene); the row dated 2026-11-20 is Helene's too. The two rows dated 2026-12-05 are Claude's, read-only (two GET requests and `gh`), and say what they do not cover.

| Check                                                                                             | Procedure                                                                                              | Result                                                                                                                                                                                                                                            | Date       |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| Opened without the code                                                                           | `curl -I https://<host>/soknad`                                                                      | pass: 307 to `/tilgang`; an API route answers 401 `ACCESS_REQUIRED`                                                                                                                                                                           | 2026-11-15 |
| Wrong code                                                                                        | `POST /api/access` with a wrong 16-character code                                                    | pass: 400 `INVALID_INPUT`, field `code` (the text «Feil tilgangskode.» is covered by the e2e test)                                                                                                                                          | 2026-11-15 |
| Right code                                                                                        | Enter the Access code on `/tilgang`                                                                  | pass: shows Hjem; `/soknad` opens                                                                                                                                                                                                               | 2026-11-15 |
| Health                                                                                            | `curl https://<host>/api/health`                                                                     | pass: 200, `{"ok":true,"data":{"hosted":true}}`                                                                                                                                                                                                 | 2026-11-15 |
| HTTPS only                                                                                        | `curl -I http://<host>/`                                                                             | pass: 308 Permanent Redirect to `https://`                                                                                                                                                                                                      | 2026-11-15 |
| Only `main` deploys (replaced on 2026-11-19, D23: `main` no longer deploys; see the last row) | Push a branch; then merge to `main`                                                                  | pass on 2026-11-15, no longer true: the branch got no deployment, `main` got a Production deployment (Vercel → Deployments); since 2026-11-19 `main` deploys nothing                                                                                                                                                | 2026-11-15 |
| EU region                                                                                         | Response header `x-vercel-id`; Vercel project → Settings → Functions; Supabase project → Settings | pass: the function ran in `fra1` (Frankfurt) and the Supabase project is in `eu-west-1` (Ireland); both are in the EU. Deviation: the architecture spine names Frankfurt for Supabase, see the note below. Vercel dashboard checked by Helene | 2026-11-15 |
| No AI                                                                                             | Vercel Production variables                                                                            | pass: no `AI_*` variable                                                                                                                                                                                                                        | 2026-11-15 |
| Keep-alive                                                                                        | Actions → keep-alive → Run workflow                                                                  | pass: manual run succeeded in 9 s                                                                                                                                                                                                                 | 2026-11-15 |
| Frozen, no AI, no keys                                                                            | Vercel project → Settings → Environment Variables → Production                                      | pass: Helene saw in the dashboard that Production has no `AI_*`, `FEATURE_*` or `ENCRYPTION_KEY` variable (confirmed 2026-11-21, in the code review of Story 3.12) | 2026-11-20 |
| Frozen version still answers (read-only) | `GET /` and `GET /api/health` with no Access code, at 12:12 (UTC+1), by Claude | pass: `/` answers 307 to `/tilgang`; `/api/health` answers 200 `{"ok":true,"data":{"hosted":true}}`. Not covered: entering the Access code or anything behind it; whether the build is unchanged since the freeze (no deployment history was read); the Vercel and Supabase dashboards. The same two requests gave the same answers on 2026-12-01 (`clean-machine-dry-run.md`) | 2026-12-05 |
| Keep-alive enabled (read-only) | `gh workflow list --all` and `gh run list --workflow keep-alive.yml`, by Claude | pass: `keep-alive` is active; the latest run, 47458354535, was started by the schedule at 2026-12-05T00:59:58Z and succeeded. Not covered: that it stays enabled through grading (GitHub disables a scheduled workflow after 60 days without repository activity); Helene's own check on the delivery commit stays open in `repository-cleanup.md` section 6 | 2026-12-05 |

**Checks for the amended Hosted version (2026-12-09).** Filled on 2026-12-09 by Helene and, where marked, by Claude (read-only). The Daily-cap row is not yet checked (it takes 30 AI requests).

| Check | Procedure | Result | Date |
| --- | --- | --- | --- |
| Production variables | Vercel → Settings → Environment Variables → Production: `APP_ENV`, `ACCESS_CODE`, `DATABASE_URL`, `ENCRYPTION_KEY`, `AI_PROVIDER`, `AI_MODEL`, `AI_API_KEY` are set; no `FEATURE_*`, no `TEST_MODE` | pass, by Helene's word: she set `ENCRYPTION_KEY`, `AI_PROVIDER`, `AI_MODEL` and `AI_API_KEY` before the merge. The deployment started, which needs `ACCESS_CODE`, `DATABASE_URL` and `ENCRYPTION_KEY`. Not confirmed: that no `FEATURE_*` or `TEST_MODE` is set, and that the three sensitive values are marked Sensitive | 2026-12-09 |
| Deploy is green | Vercel → Deployments: the Production deployment of the merge commit is «Ready» | pass (Claude, read-only): the GitHub status of merge commit c7c8094 (PR #121) says «Vercel: Deployment has completed» | 2026-12-09 |
| Health | `curl https://<host>/api/health` | pass (Claude): 200 `{"ok":true,"data":{"hosted":true}}`; `/registrer`, `/logg-inn` and `/` also 200, and no «Testmodus» text on `/` | 2026-12-09 |
| Register needs the code | `/registrer` with a wrong Access code is refused; with the right one an account is made | pass (Helene): a wrong Access code is rejected; with the right one the account is made and she lands on Profil with an empty CV field, as `register-form.tsx` sends a new account to `/profil` | 2026-12-09 |
| Live AI | Log in, enter a fictional CV and a Job ad, accept the AI notice: Letter, Gap analysis and rewording come back and no «Testmodus» banner shows | pass (Helene): with a fictional CV and Job ad. Which parts she looked at is not recorded here | 2026-12-09 |
| Stored fields are encrypted | Supabase → Table Editor → `profiles`: the personal fields are not readable text | pass (Helene): the personal fields in `profiles` show as random strings | 2026-12-09 |
| Daily cap | 30 AI requests a day per account (FR-25); the 31st is refused | | |
| OpenRouter limit | The OpenRouter key has a spending limit (NFR-8) | pass (Helene): a limit of about 20 USD a month; 3.13 USD used so far (6.3 %) | 2026-12-09 |

`regions` in `vercel.json` sets where the functions run. The Access-code gate and every API route run there. Static files come from Vercel's CDN and hold no Student data.

**Deviation (2026-11-15, Helene):** the Supabase project runs in `eu-west-1` (Ireland), not `eu-central-1` (Frankfurt) as the architecture spine (AD-9) and the set-up steps name. FR-30 only requires an EU region, so it is kept: the functions are in Frankfurt, the database is in Ireland, and a query adds a few milliseconds. Supabase cannot move a project between regions; a move means a new project and a new `DATABASE_URL`. The session pooler host therefore contains `eu-west-1`.

## 4. Things to remember

- GitHub disables scheduled workflows after 60 days without repository activity. Check that `keep-alive` is still enabled when grading starts.
- Supabase Free pauses a project after 7 days without activity; the keep-alive prevents that. A paused project is resumed in the dashboard.
- Cut 0 (PRD §5.1): applied on 2026-11-19 and reversed on 2026-12-09. `main` is `true` in `git.deploymentEnabled` in `vercel.json`, so a merge to `main` deploys the Hosted version. To freeze again, set it to `false` (and the test in `scripts/hosted-config.test.ts`).
- The first deploy after the unfreeze runs migrations 0001 to 0006 on the Supabase database. Migration 0007 (2026-12-09) turns RLS on, with no policy, for all seven tables, as the architecture (AD-9) wants; the app connects as the table owner, which RLS does not apply to. The Data API is also off, so the tables are not reachable from outside the app's own `DATABASE_URL`. After the deploy of 0007, check in Supabase → Table Editor that each table shows RLS enabled, and that registering and logging in still work. With accounts on, these tables now hold the Profile, the saved Applications and the Daily-cap counter: fictional data only, by the README rule. Check Supabase → Table Editor after the deploy.
- The Access code is noted in the «Refleksjonsrapport» and never committed (NFR-7). Registration on Hosted asks for it. To change it, edit `ACCESS_CODE` in Vercel and redeploy the latest deployment (Deployments → Redeploy, or a merge to `main`): a changed variable applies only to a new build. Everyone then needs the new code.
- `/api/health` is open without the code on purpose (the keep-alive calls it). It answers only `ok` and `hosted`.
- Leave the keep-alive on, so the Hosted version keeps a database that is not paused.
