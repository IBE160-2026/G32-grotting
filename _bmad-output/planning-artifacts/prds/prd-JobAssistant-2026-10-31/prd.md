---
title: JobAssistant PRD
status: final
created: 2026-10-31
updated: 2026-12-05
---

# PRD: JobAssistant

## 0. Document purpose

This PRD defines what JobAssistant v1 must do by the IBE160 portfolio deadline on 15 December 2026. It has three readers:
- Helene, the product owner, who builds the app alone and makes the product decisions.
- The IBE160 examiner (*sensor*), who grades the app, the repository and its history against the plan.
- The next BMad steps (architecture, epics and stories), which must reuse its IDs.

**In short:** v1 follows the brief's build order. S1–S3 (input, Match score and Letter) form the core flow and must be stable by 24 November. S4–S5 (Gap analysis and Rewording suggestions) come next. S6 + S7 (accounts and encrypted storage) come last. The app runs locally from the README; the Hosted version on Vercel has accounts and live AI, for fictional data only (FR-30, D23 amended 2026-12-09). The Hosted version was frozen first (cut 0, 2026-11-19) and unfrozen on 2026-12-09; no other cut was taken, and S1–S7 are delivered (§5.1, §11).

It builds on these documents and does not repeat them:

- **Product brief** ([brief.md](../../briefs/brief-JobAssistant-2026-09-11/brief.md)). This is the approved proposal. The brief numbers its "In v1" items and its success criteria without labels; this PRD calls them S1–S7 and SC1–SC9, in the brief's order. §11 lists every deviation from it.
- **UX specification** ([EXPERIENCE.md](../../ux-designs/ux-JobAssistant-2026-11-09/EXPERIENCE.md), [DESIGN.md](../../ux-designs/ux-JobAssistant-2026-11-09/DESIGN.md) and the mockup, UX of 2026-11-09, «Signal, varm»). It owns screens, states, microcopy and visual design. It replaces the UX of 2026-09-11, whose «Flow 1» UJ-1 below was adapted from.
- **Lecturer feedback on the brief** ([tilbakemelding-product-brief.md](../../briefs/brief-JobAssistant-2026-09-11/tilbakemelding-product-brief.md), 2026-10-06) and **the IBE160 examiner guide, Part 1**. The guide is summarised in [extract-sensorveiledning.md](extract-sensorveiledning.md).
- **[addendum.md](addendum.md)**: research findings, notes for the architecture, rejected and deferred alternatives, the list of UX updates, questions for the lecturer, and the course requirements with the process evidence kept for the Examiner (addendum §6).

**Conventions**
- Terms defined in the Glossary (§3) are used exactly as defined there.
- These items have stable IDs that stories, commits, tests and session logs should cite:
  - functional requirements, FR-1 to FR-31 plus FR-5b (§6), and non-functional requirements, NFR-1 to NFR-11 (§7);
  - user journeys, UJ-1 to UJ-3 (§2.3), and principles, P1 to P6 (§4);
  - changes from the brief and the UX, D1 to D25 (§11);
  - success metrics, SM-1 to SM-8, and counter-metrics, SM-C1 to SM-C3 (§12);
  - checklist items L1 to L8, G1 to G5 and R1 to R3 (§9.2);
  - the brief's scope items S1 to S7 and success criteria SC1 to SC9.
- Each FR and NFR ends with a **Verify** line: *Auto* (automated test), *Manual* (a manual check), or both. The Verify lines are authoritative; §9 says how the checks run and where the results are recorded.
- Decisions A1a to A4a are the product owner's answers of 2026-10-31. Each is stated in one sentence at the start of §11.
- `[ASSUMPTION]` marks something inferred but not yet confirmed. §14 lists every assumption; as of 2026-11-08, none is open, and none was added later.
- **Planned decisions.** Matched to the delivered app on 2026-12-05 (Story 7.5): Open questions 5 and 8 (§13) were never put to the lecturer and are closed as delivered. One open item remains, under Open question 3: the data handling of OpenRouter and the model's host is not verified, and §8.1 is not claimed met. Requirements are written in one form only. Open question 3 was resolved on 18 November 2026 (model and route chosen; data handling still to be verified). Open question 2 was decided on 17 November 2026: code-only extraction failed SM-2 on the held-out Fixture, so FR-5b applies and its values are written into the requirements it named (D24).

## 1. Vision

JobAssistant is a Norwegian web app for students applying for their first full-time job. The student uploads a CV once and pastes in a job ad. The app returns three things:
- a Match score showing which of the ad's keywords the CV covers;
- an honest analysis of each gap, with concrete suggestions for rewording experience the student already has;
- a draft application letter tailored to the role.

The problem is vocabulary, not ability. Students have real qualifications from courses, group projects, part-time jobs and volunteering. They describe them in academic language that doesn't match the ad, so a recruiter skimming the CV, or a recruitment system searching it for terms, can miss them.

JobAssistant differs in its stance, not its technology: it shows its work and never invents.
- Ordinary code calculates the score. The app shows the formula and the CV line behind every matched keyword.
- Every suggestion points to the CV entry it is based on.
- A skill the CV can't support is reported as a real gap and never filled in.

The student gets an application letter that captures their skills and strengths and matches the job ad well, a transparent Match score, and suggestions for how experience from school can be worded to better match the ad's keywords, in a way they can defend in a job interview.

## 2. Target users

### 2.1 Jobs to be done

- When I find an ad I want to apply for, I want to see quickly how well my CV matches it and why, so I can decide whether and how to apply.
- When the ad asks for something my CV doesn't mention, I want to know whether I already have that experience under another name, so I can describe it in the employer's words without lying.
- When I write the letter, I want a tailored draft built on my real experience, so I neither start from a blank page nor send a generic letter.
- When an interviewer asks about my application, I want to be able to back up every claim in it.
- *Examiner:* when I grade the project, I want to run the core flow from the README without an API key, see that the Hosted version answers (accounts and live AI, fictional data only, D23), and trace each feature back to a requirement.

### 2.2 Non-users (v1)

- Experienced professionals and career changers. The analysis is designed for CVs built from studies, projects and part-time work.
- People who need an English or nynorsk interface or output.
- Employers, recruiters and career centres. There is no recruiter side and no institutional account.
- Anyone outside the project. Only the developer and the Examiner use v1, and the Hosted version is closed to everyone else (FR-31).

### 2.3 Key user journeys

**UJ-1. Violet gets her first explained match and letter** (UX Flow 1, adapted)
- **Persona and context:** Violet is a final-year informatics student applying for a junior frontend developer job. Her CV is mostly courses and one semester-long group project.
- **Entry state:** first visit, not logged in, laptop browser.
- **Path:**
  1. On Hjem she clicks «Lag skreddersydd søknad» and registers with her name, email and password.
  2. On Profil she uploads her CV as a PDF. The extracted text appears. She fixes a line that the two-column layout scrambled, then saves.
  3. On Søknad she pastes the ad, types the job title and the employer, and picks a Tone. She accepts a one-time notice that her text will be sent to an AI provider.
  4. The Match score appears within seconds. A progress line says that the Letter and the Gap analysis are being written.
- **Climax:** The Reflection Note reads «71 % samsvar – 5 av 7 nøkkelord» and shows the CV line where each Matched keyword was found.
  - «Tverrfaglig samarbeid» is a Rewordable gap. The note cites her semester project and suggests a new phrasing.
  - «Kubernetes» is a Real gap. The note says so plainly and gives her nothing to paste in.
  - The draft Letter appears on screen, labelled as an AI draft.
- **Resolution:** she copies the Letter into her own document, or downloads it as .docx, and edits it there. The Application is saved in Historikk.
- **Edge case:** her PDF is a scanned image with no text to extract. The app says so and asks her to paste the CV text instead.
- **Without accounts** (before build step 6, or after the first cut in §5.1): Violet starts on Søknad, uploads and confirms her CV there, and gets the same results. Nothing is saved in Historikk, and the Letter's sign-off is a placeholder.

**UJ-2. Violet comes back with a new job ad**
- **Persona and context:** a few weeks later, Violet has found a new ad: Junior produktanalytiker at Fjord Analytics. She wants a Letter and a Match score for this particular job.
- **Entry state:** returning user with a saved Profile; she logs in with her email and password.
- **Path:**
  1. She opens Søknad. Her saved CV text is already filled in, so she doesn't upload her CV again.
  2. She pastes the new ad, types the job title and the employer, and picks a Tone. The AI notice doesn't appear again, because she accepted it on her first visit.
- **Climax:** the Match score for this ad appears within seconds. The Letter and the Rewording suggestions follow within a minute, all written for this job.
- **Resolution:** she leaves with a new Letter, a Match score for this job, and suggestions for phrasing her experience to match this ad. Both Applications are saved in Historikk, where they can be reopened, copied and downloaded, but not edited.
- **Edge case:** she has updated her CV since last time. She uploads the new version on Profil, where it replaces the old CV text, and confirms the extracted text as in UJ-1 (FR-3, FR-20).

**UJ-3. Kari, the examiner, runs the core flow without an API key**
- **Persona and context:** Kari grades IBE160 portfolios. She has the repository, the README, and 15–20 minutes per group to get each app running.
- **Entry state:** a clean machine, a fresh clone, no API keys.
- **Path:**
  1. She follows the README: one Docker Compose command builds and starts the app and its database. Setup creates the local secrets, and the app starts in Test mode.
  2. She logs in as the local test user named in the README (FR-29); accounts are on by default on the local run.
  3. On Søknad she clicks «Bruk eksempelet», which fills in the Example pair, and submits it. Uploading the example CV file from the repository works too.
  4. She runs the test suite with one command.
- **Climax:** she sees the whole core flow with no key and no cost: the Match score from code, and the Gaps, Rewording suggestions and Letter from Cached responses.
- **Resolution:** she moves on to the planning documents and the code, which cite FR IDs. With the Access code handed in with the submission, she can also register on the Hosted version, which has live AI, and try it with a fictional CV (D23, FR-30, FR-31); the README says that only fictional CVs and email addresses may be used there.
- **Edge case:** she pastes her own Job ad in Test mode. The Match score still works, because it is calculated locally, with code-only Keywords marked as less precise (FR-5b). The AI sections say they are not available in Test mode.

## 3. Glossary

- **Student**: a person using JobAssistant to apply for a job. It is the only role (FR-19).
- **Examiner**: the IBE160 *sensor* who runs and grades the app, locally in Test mode; on the Hosted version she registers with the Access code and uses fictional data only.
- **Profile**: a Student's name and current CV text. Each Student has one Profile.
- **CV text**: the plain text of the Student's CV, which all analysis uses. It comes from an upload (with text extraction) or from pasting, and the Student confirms it. Each Profile holds one CV text.
- **CV entry**: one item in the CV text, such as a course, project, job, volunteer role or skills line. In code, the entry around an Evidence citation is the block of lines, bounded by blank lines, that contains it. A CV text without blank lines is therefore one entry (D29).
- **Job ad**: the pasted text of a job advertisement, together with the job title and employer that the Student types in.
- **Application**: one analysis of one Job ad against the CV text. It holds the resulting Match score, Gaps, Rewording suggestions and Letter. Once accounts exist (S6), it is saved in History.
- **Keyword**: a skill, tool, method, qualification or domain term named in the Job ad, as extracted by the Keyword engine, or, for a Job ad whose list isn't saved yet, proposed by AI and kept only if the Keyword engine finds it in the ad (FR-5b).
- **Keyword engine**: the code, with no AI involved, that extracts Keywords from a Job ad and finds them in a text. The Match score and the Integrity guards both use it.
- **Matched keyword**: a Keyword found in the CV text. Its **Evidence** is the excerpt of the CV text where it was found. Evidence is found by code and belongs to a Matched keyword; it is not the same as an Evidence citation, which an AI output relies on.
- **Missing keyword**: a Keyword not found in the CV text.
- **Match score**: shown in the UI as «ATS-samsvar». A whole number from 0 to 100: the Matched keywords as a percentage of all Keywords. It estimates keyword coverage; it is not the result of a real applicant tracking system (ATS).
- **Verdict**: either Strong match («Sterkt samsvar») or Needs work («Bør forbedres»), depending on whether the Match score reaches the threshold of 70 (FR-7).
- **Gap analysis**: the AI step that turns each Missing keyword into a Gap.
- **Gap**: a Missing keyword after Gap analysis. It is one of two kinds:
  - **Rewordable gap**: the CV text shows the experience in other words, backed by an Evidence citation.
  - **Real gap**: there is no such evidence.
- **Evidence citation**: a word-for-word excerpt of the CV text that an AI output relies on.
- **Rewording suggestion**: a concrete new phrasing of one CV entry. It expresses a Rewordable gap's Keyword using only facts already in that entry.
- **Letter**: the AI-written draft application letter (*søknadsbrev*) for one Application.
- **Tone**: the style preset the Student picks for the Letter.
- **Reflection Note**: shown in the UI as «Refleksjonsnotat». The on-screen results panel of an Application: Match score, Verdict, keyword lists, Gaps and Rewording suggestions.
- **Integrity guard**: an automatic code check of AI output against the CV text, which runs before the output is shown.
- **Unsupported claim**: a Missing keyword that appears either in the Letter without the backing that FR-11 accepts, or in a Rewording suggestion written for a different Keyword.
- **Upgrade word**: a word that can describe a bigger kind of work or role than a CV entry shows, such as «forsket», «ledet» or «ansvarlig for». The list is kept in code (FR-11, FR-17).
- **AI request**: one call to the external AI provider.
- **Daily cap**: the maximum number of AI requests per Student per day; before accounts exist, per installation (FR-25).
- **History**: shown in the UI as «Historikk». The list of a Student's saved Applications.
- **Test mode**: running the app on Cached responses instead of the AI provider (FR-27).
- **Example pair**: the bundled fictional CV and Job ad that Test mode can run end to end. It is one of the Fixtures.
- **Cached response**: a pre-recorded AI output stored in the repository.
- **Fixture**: a fictional CV and Job ad with an **Answer key** (*fasit*): the hand-written expected results (FR-28).
- **Pages**: Hjem, Søknad, Profil, Historikk and Konto, as named in the UX. «Søknad» is the page where an Application is made, not the Application itself.
- **Hosted version**: the copy of the app deployed at a public URL (FR-30).
- **Access code**: the code, set in configuration, that opens the Hosted version to the developer and the Examiner (FR-31).

## 4. Product principles

These principles turn the brief's values (honesty, transparency, student agency) into rules that can be checked. Each one names the requirements that enforce it.

- **P1. Never invent.** Nothing JobAssistant produces may claim a qualification that the CV text doesn't support. Integrity guards check this automatically where code can (FR-11, FR-15, FR-17), and the manual checklist covers the rest (§9.2).
- **P2. Show the work.** The Match score comes from code, never from AI. At most, AI may propose the Keyword list (FR-5b). The Reflection Note shows the formula and the Evidence for every Matched keyword (FR-5 to FR-8).
- **P3. The student decides.** Suggestions use hedged language: «dekker trolig dette – vurder å ta det med». There is no one-click "add keyword" and nothing is sent automatically. The Student copies only what they choose (FR-12, FR-16).
- **P4. Be honest about the tool itself.**
  - The Match score is labelled as an estimate of keyword coverage, not a real ATS result (FR-8).
  - AI-written text is labelled: the Letter as a draft (FR-9), and the Gap explanations and Rewording suggestions as written by AI (FR-14).
  - The Student is told before any text leaves the app (FR-24).
- **P5. Plain, warm Norwegian.** Bokmål, addressing the user as «du», stating the fact first and then the reason. No cheerleading, exclamation marks or emoji. This follows the UX tone of voice (NFR-1).
- **P6. Spend little, store little.** At most three AI requests per Application (one to propose the Keyword list for a new Job ad, one for the Letter, one for Gap analysis and Rewording suggestions), plus any new Letters the Student asks for. Only what the app needs is stored, and personal content is encrypted (NFR-8, FR-22, FR-23).

## 5. MVP scope, build order and cut line

### 5.1 In scope, in build order

The brief and the lecturer's feedback set the rule: S1–S3 form the core flow and must be finished and stable before work starts on S4–S7. If time runs short, cut from the bottom. The epics follow these steps in order, so a cut removes whole epics from the bottom.

| Step | Brief | Feature | Also built in this step |
|---|---|---|---|
| 1 | S1 | §6.1 CV and Job ad input | Hosted skeleton with the Access code (FR-30, FR-31) |
| 2 | S2 | §6.2 Match score and keyword explanation | Fixtures and Answer keys (FR-28) |
| 3 | S3 | §6.3 Letter | AI safeguards (§6.8), Test mode (FR-27) |
| | | **Core-flow checkpoint:** UJ-1 works end to end without accounts (SC7, SC8) | |
| 4 | S4 | §6.4 Gap analysis | |
| 5 | S5 | §6.5 Rewording suggestions | |
| 6 | S6 + S7 | §6.6 Accounts, Profile and History; §6.7 Encrypted storage | Seeded test user (FR-29) |

S6 and S7 ship together, because nothing about a Student is written to disk until encryption is in place.

**Before accounts exist** (steps 1–5, and permanently after the first cut):
- Hjem's main button goes straight to Søknad. The navigation shows only Hjem and Søknad; Profil, Historikk and Konto don't exist yet.
- The Student uploads or pastes the CV text and confirms it on Søknad (FR-3). It is kept in the browser session only.
- Nothing about a Student is written to disk. Only non-personal data may be stored, such as saved Keyword lists (FR-5b).
- The AI notice appears once per browser session (FR-24), the Daily cap counts per installation (FR-25), and the Letter's sign-off is a placeholder (FR-9).
- No «Lagret.» message and no trust line about encryption are shown.
- On the Hosted version, the Access code is requested once per browser session (FR-31).

Hosting is set up in step 1, so problems show up early. If the Hosted version can't be made to work, the README run (NFR-9) is the delivery, and the change is logged in §11.

**Cut order and what each cut means**
0. **The Hosted version is frozen first.** This cut applies if the core-flow checkpoint on 24 November (§5.2) is not passed. The Hosted version stays at the step-1 skeleton: it is not redeployed, and no more time goes to hosting problems. FR-30 and FR-31 are reduced to a README note that explains why. The README run (NFR-9) is the delivery, and the Examiner can try the live AI only by running locally with a key of their own. UJ-3 loses its last step, and D23 is reported in §11 as not delivered. **As built:** cut 0 was applied on 2026-11-19 and reversed on 2026-12-09 (D23 amended: Hosted then gets accounts and live AI, for fictional data only), not because the checkpoint failed but because Vercel's data processing agreement does not name the Hobby plan (D23); it was a decision made on 2026-11-15 and carried out by switching off the automatic deploys of `main`.
1. **S6 + S7 go next.** The app stays as described under "Before accounts exist": the Student uploads or pastes the CV on every visit, nothing is saved in Historikk, and UJ-2 starts with a new upload. In UJ-3 the Examiner skips the login, and the seeded test user (FR-29) is dropped. Gap analysis and Rewording suggestions matter more to what the app does than saving data, so they are protected longer. Note that the delivered scope then falls short of the proposal, while the examiner guide's top grades for criterion 2 require scope that matches it.
2. **S5 goes after that.** Gaps still cite the supporting CV entry, but without a suggested new phrasing. Brief criterion SC6 is then not delivered.
3. **S4 goes last.** The Reflection Note shows only the Matched keywords with their Evidence, the Missing keywords and the code-written explanations (FR-8). SC3 and the gap half of SC4 are then not delivered.

Every cut, and every criterion it leaves undelivered, is reported in §11.

**Minimum QA record if time is short** (§9.4). These `docs/qa/` rows are kept whatever is cut:
- the §9.2 checklist results for the live Fixture runs (SM-3, SM-5);
- the clean-machine dry run (NFR-9, SM-4);
- the accessibility checks (NFR-2, SM-8);
- the timed runs (NFR-4, SM-7);
- the wrong-input tour (NFR-5).

Every other Manual Verify line can then share one row per user journey: the date UJ-1 or UJ-3 was walked through, and the FRs and NFRs the walk-through covered.

### 5.2 Delivery milestones

Planned against the submission deadline of 15 December 2026, with one developer. The last commit on `main` at the deadline is what gets graded.

| Weeks | Dates | Goal |
|---|---|---|
| 45 | 2–8 Nov | Architecture; UX update (addendum §4); epics and stories; project skeleton deployed to the host with the Access code; S1 |
| 46–47 | 9–17 Nov | S2: Fixtures and Answer keys first, then the Keyword engine and automated tests. Decide on FR-5b on 17 Nov, and rewrite the affected requirements in one form |
| 47–48 | 18–24 Nov | S3: Letter, Test mode, AI safeguards (provider bake-off first). **Core-flow checkpoint** |
| 48–49 | 25 Nov–3 Dec | S4 and S5, with their Integrity guards |
| 49–50 | 4–11 Dec | S6 + S7: accounts, Profile, History, encryption |
| 50–51 | 12–15 Dec | README, checklist runs (§9.2), clean-machine dry run, unfreeze the Hosted version, switch on AI and accounts there and check that it runs the delivered commit (D23 amended, 2026-12-09), check of every planning document against the delivered app, repository clean-up (including the UX `.working/` folder), buffer |

Some weeks will have less working time than others, so the plan relies on two decision points instead of long working weeks:
- **24 November, core-flow checkpoint.** S1–S3 count as stable when:
  - the automated tests for FR-1 to FR-12 and FR-24 to FR-28 pass;
  - SM-1 passes for the Example pair in Test mode and for at least one live Fixture (the score is judged against the Answer key for the code-only list only, D25; as built, the live walk-through was made at API level for one Fixture);
  - SM-2 passes (code-only lists, as worded in SM-2);
  - the wrong-input tour (§9.3) passes (NFR-5).

  If not, freeze the Hosted version (cut 0 in §5.1), finish S1–S3 before anything else, and apply the rest of the cut order as needed. *As built:* the checkpoint was recorded on 2026-11-20 (`docs/qa/core-flow-checkpoint-2026-11-20.md`).
- **3 December.** S4 and S5 count as stable when the automated tests for FR-13 to FR-17 pass, and one live Fixture run has no G2 or R1 failures. If not, use 4–11 December to finish them, and drop S6 + S7. *As built:* taken on 2026-11-30 with no G2 failure and one accepted R1 failure; no cut, because S6 and S7 were already built (D27).

The final period (12–15 December) is never compressed. In it, every planning document (PRD, UX, architecture, epics) is checked against the delivered app: each assumption and open question is closed or resolved, any cut or use of FR-5b is logged in §11, and the documents are committed.

### 5.3 Deferred to after v1

| Item | Reason |
|---|---|
| Standalone «Vurder CV» and «Vurder søknad» (UX Flow 2) | Two extra AI features, with one developer and a short timeline (decision A2a) |
| Generated or rewritten CV file (UX Flow 1) | An extra AI generation, and the place where invented skills slip in most easily (decision A1a) |
| Learning the Student's voice from earlier letters (brief Vision) | Needs personalisation, not just a prompt; out of reach for the timeline (brief) |
| Weighting required over preferred Keywords; separate checks of formal requirements | Keeps the score simple and fully explainable in v1 |
| Search, delete and rename in History; downloading the Reflection Note | Minimal History is enough for v1 (decision A3a) |
| Password reset, email verification, password change, account deletion | Only the developer and the Examiner use v1 |
| English or nynorsk interface and output; language detection | Brief decision of 2026-10-10: bokmål only |
| Feedback on structure, clarity and framing beyond keywords (brief Vision) | A further AI feature; the deferred «Vurder CV» and «Vurder søknad» would be a first step |
| Interview preparation | Out of v1 in the brief; job boards, LinkedIn import and auto-apply are non-goals (§10) |

## 6. Features

### 6.1 CV and Job ad input (brief S1)

**Description:** The Student gives the app two texts: the CV text and the Job ad. The CV can be uploaded as PDF or TXT, or pasted. The extracted CV text is always shown so the Student can correct it, because PDF extraction often scrambles CVs with columns or tables. The Job ad is pasted, together with the job title and the employer. Realises UJ-1 and UJ-2.

#### FR-1: Upload a CV file
The Student can upload a CV as a PDF or TXT file, and the system extracts its text.
- Accepts .pdf and .txt files up to 2 MB. Any other type or size is rejected at the upload field before anything is sent, with the UX messages «Bare PDF- og TXT-filer støttes.» or «Filen er for stor.».
- If a PDF has no extractable text (for example, a scan), the system says so and asks the Student to paste the text instead (FR-2).
- The uploaded file is discarded after extraction (FR-23).

**Verify:** Auto.

#### FR-2: Paste CV text
The Student can paste the CV text instead of uploading a file.
- Accepts 200–20,000 characters. Text outside this range gets an inline message.

**Verify:** Auto.

#### FR-3: Review and correct the CV text
After an upload, the Student sees the extracted CV text in an editable field and confirms it before it is used.
- All analysis uses the confirmed CV text, never unreviewed extraction output.
- The Student can edit the CV text again later: in Profil once S6 exists, and on the Søknad page before then.
- **Consequences (testable):** no analysis starts until the Student has confirmed the CV text, and after an edit the analysis uses the edited text.

**Verify:** Auto (no analysis without confirmation; the edited text is the text analysed) + Manual (the two-column PDF Fixture shows that a scrambled extraction can be corrected).

#### FR-4: Enter a Job ad
The Student pastes the Job ad text and types the job title and employer.
- The Job ad text must be 200–15,000 characters. The job title and the employer are required, with at most 200 characters each.
- Job ads cannot be uploaded as files or imported from a URL.
- If the Keyword engine finds fewer than 3 Keywords, the system says the ad is too short or unclear to analyse, and shows no score.
- Only bokmål Job ads are supported. The app doesn't detect other languages, and its results for an English or nynorsk ad are undefined (§5.3).

**Verify:** Auto.

### 6.2 Match score and keyword explanation (brief S2)

**Description:** The Keyword engine extracts Keywords from the Job ad and looks for each one in the CV text. Matching, scoring and the explanation are ordinary code. For a Job ad whose Keyword list isn't saved yet, AI proposes the list (FR-5b), and the Keyword engine keeps only what it finds in the ad. The list is then saved, so the same Job ad always gives the same result, and the score of a saved list appears at once, free of charge, before any AI request. The same code writes the explanation from fixed sentence templates (D7). Realises UJ-1 and UJ-3.

#### FR-5: Extract Keywords from the Job ad
The system extracts a list of Keywords from the Job ad text.
- Keywords are the skills, tools, technologies, methods, qualifications and domain terms named in the ad. Ads can come from any field, not only IT (brief): «sårvurdering» in a nursing ad is a Keyword just as «React» is in a developer ad. Keywords include English terms common in Norwegian ads, such as «Agile». A term the vocabulary lacks, for example «stakeholder» (removed from it when it was tuned against the Answer keys), is a Keyword only when the AI proposes it (FR-5b).
- Stop words and generic boilerplate (company description, benefits) are not Keywords.
- Duplicates and inflected forms of one Keyword count once.
- For a new Job ad, AI proposes the list and code checks it against the ad (FR-5b). The code-only extraction stays as the fallback and as the check. A saved list is reused, so the same Job ad text always gives the same list (SC2).

**Verify:** Auto (Fixtures).

#### FR-5b: AI-proposed Keywords (applies)
**Status: decided 2026-11-17 (Open question 2, D24).** Code-only extraction passed SM-2 on the three Fixtures the vocabulary was tuned against and failed on the held-out accounting Fixture (`docs/qa/fr-5b-decision.md`). FR-5b therefore applies, and the values it changes are written into FR-8, NFR-4, SM-7, P6, NFR-8, FR-24, FR-25, FR-27, UJ-3 and NFR-6.

For a new Job ad, one whose Keyword list isn't saved yet, AI proposes the Keyword list, once per Job ad (approved by the product owner on 2026-10-31).
- The Keyword engine must find each AI-proposed Keyword in the Job ad text; any it can't find are dropped.
- The list is saved and reused, keyed by a hash of the Job ad text, so the same Job ad always gets the same list and score. This store holds no data about a Student, so it may exist before S7. Matching and scoring stay in code (P2).
- Only the Job ad is sent for this request, never the CV (FR-24).
- If the notice isn't accepted, Test mode is on, the Daily cap is reached or the request fails, the code-only list is used and the score is marked as less precise (FR-25, FR-27).
- The use of the fallback is recorded in §11 as D24, a change to the brief's promise that the score "does not require sending data out".

**Verify:** Auto (a planted Cached response with a Keyword the ad doesn't contain; the same Job ad gets the same saved list).

#### FR-6: Match Keywords against the CV text
For each Keyword, the system decides whether the CV text contains it, and where.
- Matching ignores case. It accepts Norwegian inflections («prosjektleder», «prosjektlederen», «prosjektledere»), hyphen and space variants, split compounds («prosjekt ledelse» matches «prosjektledelse»), and known English–Norwegian aliases («agile» matches «smidig»).
- By default, paraphrases such as «ledelse av prosjekter» are left to Gap analysis (FR-13). The architecture may match them in code if the Fixtures cover such cases.
- Over-matching is a defect. Each Fixture includes negative cases that must not match. For example, the CV word «ledelse» on its own must not match the Keyword «prosjektledelse».
- How far compound handling goes is left to the architecture, but the Fixtures must cover whatever is chosen (brief).

**Verify:** Auto.

#### FR-7: Calculate the Match score and Verdict
- Match score = Matched keywords ÷ all Keywords × 100, rounded to a whole number from 0 to 100 (SC2). Every Keyword has the same weight.
- The Verdict is Strong match at 70 or above, and Needs work below 70. It uses the rounded score, so the Verdict always agrees with the number shown.
- Identical CV text and Job ad always give an identical score and identical keyword lists (NFR-6).

**Verify:** Auto.

#### FR-8: Explain the Match score
The Reflection Note shows how the score was reached.
- It shows «X av Y nøkkelord» next to the score, plus a one-line explanation of the formula.
- Every Matched keyword shows its Evidence (SC1).
- Every Missing keyword is listed with a one-line explanation written by code from a template, such as «Annonsen ber om «Kubernetes». CV-en din viser det ikke ennå.» The line in the Job ad where the Keyword appears is quoted below it (SC1; final wording in the UX). Once S4 exists, each one links to its Gap.
- A short note says the Match score estimates keyword coverage and is neither the result of a real ATS nor a prediction of interview chances.
- For a Job ad whose list is saved, the score and the keyword lists appear without waiting for any AI output. For a new Job ad, they wait for the Keyword request (FR-5b, NFR-4).

**Verify:** Auto + Manual.

### 6.3 Letter (brief S3)

**Description:** One AI request writes a draft Letter in bokmål. It uses the CV text, the Job ad, the job title, the employer and the chosen Tone. The Letter is shown on screen, where the Student can copy it or download it to edit in their own tools. There is no editor in the app (UX decision). Realises UJ-1.

#### FR-9: Generate a Letter
- The Letter is in bokmål and addressed to the employer for the named job. It is about one page (the prompt asks for 250–400 words; 200 words is the accepted lower bound for every Tone, D30). It is built on 2–3 concrete examples from the CV text, chosen to show the Student's skills and strengths that best match the ad, rather than repeating the CV or copying the ad.
- It uses only qualifications that can be traced to the CV text (SC5). The prompt asks the AI not to mention qualifications the Student lacks. FR-11 flags breaches, and §9.2 checks the result. As built, the length (250–400 words) is asked for by the prompt and checked on the Cached Letters in the automated tests and on live Letters by checklist item L5; the app does not check it at run time (AD-14). The accepted lower bound is 200 words for every Tone, not 250 (D30).
- It is labelled «Utkast skrevet med KI – les gjennom og tilpass før du sender.»
- The sign-off uses the name in the Profile. Without a Profile, it uses a visible placeholder.

**Verify:** Manual (checklist §9.2) + Auto (in Test mode: structure and label).

#### FR-10: Choose a Tone
- Before generating, the Student picks one of three Tones. The default is «Formell».
  - «Formell»: polite and factual, with complete sentences and no personal anecdotes.
  - «Personlig»: warmer; shows motivation and a little personality, but stays professional.
  - «Direkte»: short and concrete; opens with the strongest match and uses few courtesy phrases.
- **Consequences (testable):**
  - The «Formell» Letter contains none of the first-person anecdote markers on a short list kept in code (such as «jeg husker» or «en gang da jeg»).
  - The «Personlig» Letter contains at least one motivation phrase from a short list kept in code (such as «motiverer meg» or «ser fram til»).
  - The «Direkte» Letter is at most 300 words (within FR-9's accepted 200–400 words, D30), and its first sentence contains a Matched keyword.
  - The Tone shown with the Letter equals the Tone stored in the Application, including after «Lag nytt utkast» and when the Application is reopened from History.
  - As built, `checkTone` checks the first three consequences on the Cached Letters in the automated tests; on live Letters they are judged by checklist item L6, and the app does not enforce them at run time (AD-14).
- A live Letter that breaks its Tone's rule counts as a failure on checklist item L6 (§9.2).

**Verify:** Auto (the rules, on the Cached Letters for each Tone; the stored Tone) + Manual (checklist L6 on the live Fixture runs).

#### FR-11: Flag Unsupported claims and Upgrade words in the Letter (Integrity guard)
- When both AI requests have finished, the Keyword engine scans the Letter. The job title and the employer name are skipped.
- A Missing keyword in the Letter is let through if Gap analysis made it a Rewordable gap whose Evidence citation passed FR-15. Every other Missing keyword in the Letter is an Unsupported claim. If Gap analysis fails, or S4 is cut, every Missing keyword in the Letter is an Unsupported claim.
- The Letter is also scanned for Upgrade words. An Upgrade word that appears in the Letter but nowhere in the CV text is flagged in the same way. Other forms of the word count as the same word.
- Each flagged word is highlighted, with a warning that asks the Student to check the sentence rather than telling them to delete it, for example «Brevet nevner «X», men CV-en din viser det ikke. Sjekk at brevet ikke påstår noe CV-en din ikke støtter.» The Student decides what to change (P3).

**Verify:** Auto (planted Cached responses that contain a Real-gap Keyword, a Rewordable-gap Keyword, the job title and an Upgrade word).

#### FR-12: View, copy, download and regenerate the Letter
- The Letter is shown read-only, with the buttons «Kopier» and «Last ned (.docx)».
- The downloaded file name follows the UX pattern and uses ASCII only, for example `violet-hansen-soknadsbrev-nordic-digital-2026.docx`.
- «Lag nytt utkast» generates a new Letter, which replaces the previous one in the Application (FR-21). Each new Letter counts toward the Daily cap.

**Verify:** Auto + Manual.

### 6.4 Gap analysis (brief S4)

**Description:** One AI request, shared with S5, receives the CV text, the Job ad and the Missing keywords. For each Missing keyword it returns a Gap: a classification, an explanation and, for a Rewordable gap, an Evidence citation. Code checks the answer before it is shown (FR-15). Realises UJ-1.

#### FR-13: Classify each Missing keyword
- Each Missing keyword becomes a Gap. A Gap that a CV entry supports is a Rewordable gap and carries an Evidence citation of that entry; otherwise it is a Real gap.
- A formal requirement (degree, certification, licence, language level, work permit) can be a Rewordable gap only if the CV text states it explicitly.
- A Real gap is stated plainly. The Student is invited to think about experience the CV doesn't mention yet, but is never given text to insert (UX «Kubernetes» example).

**Verify:** Auto (structure, against Fixtures) + Manual.

#### FR-14: Explain why each Gap matters
- Each Gap has a one- or two-sentence explanation in plain language that refers to the Job ad.
- It follows the UX order: what is missing, why it matters, and, for a Rewordable gap, the CV entry that covers it.
- Rewordable gaps use hedged language («dekker trolig dette – vurder å ta det med»).
- It never claims that an ATS will reject or rank the CV (P4).
- Gap explanations and Rewording suggestions are marked as written by AI (wording in the UX).

**Verify:** Manual (checklist G5).

#### FR-15: Check Evidence citations (Integrity guard)
- If a Rewordable gap's Evidence citation can't be found word for word in the CV text (ignoring case and whitespace), the Gap is shown as a Real gap instead. Its AI-written explanation and suggestion are dropped and replaced by a fixed Real-gap template, and the downgrade is logged without any content.
- Each Answer key lists Missing keywords that must never become Rewordable gaps (negative cases, as the lecturer's feedback asked); the held-out accounting Fixture's list is empty, so G2 has nothing to check there. None may become one in the live Fixture runs (SC3, SC4; checklist G2).

**Verify:** Auto (the downgrade, with planted Cached responses) + Manual (live runs, checklist G2).

### 6.5 Rewording suggestions (brief S5)

**Description:** For every Rewordable gap, the Student gets a concrete way to say the same thing in the employer's words. This comes from the same AI request as Gap analysis. Realises UJ-1.

#### FR-16: Suggest a concrete rewording
- For each Rewordable gap, the Reflection Note shows the cited CV entry and one suggested new phrasing. The phrasing expresses the Keyword using only facts already in that entry (SC6).
- A suggestion may put what the Student learned or did into the employer's words, but it may never upgrade the kind of work or the Student's role. An exam paper is not research, and taking part is not leading. For example, the CV entry «Skrev eksamensoppgave om diabetiske fotsår vs trykksår (likheter og forskjeller)» supports «Kompetanse i sårvurdering», but not «Forsket på sårvurdering».
- Each suggestion has a «Kopier» button. There is no one-click "add to CV".

**Verify:** Manual + Auto (structure).

#### FR-17: Check Rewording suggestions (Integrity guard)
- A Rewording suggestion that contains an Unsupported claim is discarded.
- A Rewording suggestion that contains an Upgrade word is discarded if the cited CV entry doesn't contain that word. Other forms of the word («forsket», «forsker», «forskning») count as the same word.
- When a suggestion is discarded, its Gap is shown with the Evidence citation but without a suggestion. The discard is logged without any content.

**Verify:** Auto (planted Cached responses, including «Forsket på sårvurdering» from the FR-16 example).

### 6.6 Accounts, Profile and History (brief S6)

**Description:** Accounts let the Student upload the CV once and come back to earlier Applications. There is one role, and each Student sees only their own data. This section also covers Konto, the account page (FR-21). Realises UJ-1, UJ-2 and UJ-3.

#### FR-18: Register, log in and log out
- The Student registers with name, email and password; the password must be at least 8 characters. Each email can be registered only once. The name replaces the UX username field (D14).
- The Student logs in with email and password, and logs out with one click (UX).
- A session ends after 30 minutes without activity. The Student is then sent to «Logg inn» with the UX message «Økten din er avsluttet. Logg inn igjen for å fortsette.». A Job ad pasted on Søknad is kept and offered again after login. Two minutes before the session ends, the Student is warned and can continue the session with one click (WCAG 2.2.1; UX 2026-11-09). Unsaved CV corrections in Profil are also kept.
- Once S6 exists, Søknad and the other Student pages require login. On the Hosted version, registration also requires the Access code (FR-31).

**Verify:** Auto.

#### FR-19: Keep each Student's data private
- Every stored record belongs to one Student.
- A Student can never read or list another Student's Profile or Applications, including by guessing URLs or IDs. Such requests get "not found".

**Verify:** Auto.

#### FR-20: Store a Profile and reuse the CV text
- The Profile holds the Student's name and the current CV text. A new upload or paste replaces the old CV text.
- A new Application uses the Profile's CV text by default. If there is none, Søknad asks for it first.

**Verify:** Auto.

#### FR-21: Save and reopen Applications in History
- An Application is saved automatically as soon as its Match score exists, and the AI sections are added when they arrive. It holds:
  - the job title, employer and date
  - the Job ad text
  - the Match score and the keyword lists
  - the Gaps and Rewording suggestions
  - the latest Letter (FR-12)
- Historikk lists Applications newest first, 20 per page. Each row shows "job title – employer", the date and the score badge with its Verdict text, so the two Verdicts never differ by colour alone. Hjem has no list of recent Applications (UX 2026-11-09).
- Reopening an Application shows its Reflection Note and Letter read-only, with the copy buttons and the Letter download (FR-12, FR-16). History has no search, delete or rename.
- The empty state uses the UX copy «Ingen søknader ennå. Start med din første stillingsannonse.».
- Konto shows the Student's email, the logout button and a short note on how data is stored (FR-23). It has no password change and no self-service deletion (D14).

**Verify:** Auto + Manual.

### 6.7 Encrypted storage (brief S7)

**Description:** Everything personal that JobAssistant stores is encrypted, apart from the few fields FR-22 names, and it stores as little as it can.

#### FR-22: Encrypt personal content at rest
- These fields are encrypted in the database: name, CV text, Job ad text, job title, employer, the keyword list of each Application, Evidence, Gaps, Rewording suggestions and Letter. The keyword list of an Application is part of its stored analysis (the `analysis` column), which also holds the Evidence.
- The shared list of AI-proposed Keywords for a Job ad (FR-5b, the `keyword_lists` table) is plain text by design. It is saved under the hash of the Job ad, holds no Student id and no CV text, and every word in it stands in the Job ad. It is not a Student's keyword list in the sense of this requirement (product owner, 2026-11-30; `test/fr22-raw-rows.test.ts` checks it).
- Only these stay in plain text: the email address, which is needed to look up the account at login, the dates and Match scores that sort and label History, the shared Keyword lists just described, and technical values such as ids, counters and the fingerprint of an Application's inputs.
- The key is a secret, stored as NFR-7 requires.
- Opening the database directly shows none of the encrypted fields in plain text.
- Passwords are stored only as salted, deliberately slow hashes. They are never encrypted or stored in plain text.
- The UX trust line «CV-en din og dokumentene som lages, lagres kryptert.» is shown only once this FR is implemented.

**Verify:** Auto.

#### FR-23: Store as little as possible
- Uploaded files are discarded after text extraction. Only the confirmed CV text is stored.
- AI prompts and responses are never written to logs. Logs hold only metadata: time, token counts and errors.

**Verify:** Auto (logs) + Manual.

### 6.8 AI safeguards (cross-cutting, built with S3)

**Description:** Rules for every AI request: tell the Student first, cap the cost, and send no more personal data than needed.

#### FR-24: Tell the Student before text leaves the app
- Before a Student's first AI request, a notice in plain Norwegian says:
  - that the CV text and the Job ad are sent to the named companies (as built, OpenRouter and the model's host, Google or Amazon) to write the Letter, the Gaps and the suggestions, and that the Job ad, never the CV, is also sent to extract the Keywords;
  - that the Match score is calculated locally, from a Keyword list that AI proposes from the Job ad (never from the CV) for a new Job ad (FR-5b);
  - that the companies do not train on the text, and how long they keep it (from their terms; unset, the app says the text is deleted as soon as the answer is written);
  - that the Student should leave out sensitive information such as health details or *fødselsnummer*.
- The Student must accept the notice to continue. It is shown once per account, or once per browser session before S6. It is not shown in Test mode, where no text leaves the app.
- **Consequences (testable):** no AI request is sent before the notice is accepted; once it is accepted, it isn't shown again for that account (or browser session); in Test mode it is never shown.

**Verify:** Auto (the consequences above) + Manual (the wording matches the chosen provider's terms).

#### FR-25: Limit AI use per Student (Daily cap)
- A Student can make at most 30 AI requests per day. Before accounts exist, and after the first cut, the cap counts for the whole installation. It resets at midnight in Oslo time.
- When the cap is reached, the Match score still works: a Job ad with a saved list is scored as before, and a new Job ad is scored with code-only Keywords, marked as less precise (FR-5b). The AI sections say that the daily limit is reached and when it resets.
- A monthly spending limit set with the AI provider backs up the cap (NFR-8).

**Verify:** Auto.

#### FR-26: Remove contact details before AI requests
- Email addresses and phone numbers are removed from the CV text before it is sent to the AI provider.

**Verify:** Auto.

### 6.9 Test mode and Fixtures (cross-cutting)

**Description:** Test mode lets the Examiner, and the automated tests, run the whole core flow with no AI key and no cost. The Fixtures make the Keyword engine and the Integrity guards testable. Realises UJ-3.

#### FR-27: Run in Test mode without an API key
- If no AI key is configured, or Test mode is switched on in configuration, the app runs in Test mode. A visible banner says «Testmodus – KI-svarene er forhåndslagret».
- The Example pair runs the full core flow using Cached responses (SC8). A «Bruk eksempelet» control on Søknad fills in both texts, with or without login. The Example pair is also in the repository as files (the CV as PDF and TXT, the ad as text). Uploading or pasting them reaches the same Cached responses.
- The Cached responses include one Letter per Tone. In Test mode, «Lag nytt utkast» shows the cached Letter for the chosen Tone again.
- The Example pair's Cached responses are recorded from a live run of the final prompts, and labelled with the provider, the model, the prompt version and the date.
- The Match score works for any input. A new Job ad is scored with code-only Keywords, marked as less precise (FR-5b); the Fixtures use saved lists. For inputs other than the Example pair and the Fixtures, the AI sections say they are not available in Test mode.
- Automated tests always use Test mode or a mock and never make paid AI requests.

**Verify:** Auto.

#### FR-28: Provide Fixtures with Answer keys
- There are at least 3 fictional Norwegian Fixtures. Each Answer key gives:
  - the expected Keywords, Matched and Missing
  - the expected score, which follows from the Matched and Missing lists (no tolerance; SM-2)
  - terms that must not match
  - the expected Rewordable and Real gaps
  - items that must never be suggested (SC4)
- At least one Fixture has a two-column PDF CV. At least one uses English technical terms. At least one has inflection and split-compound cases. At least one is from outside IT, for example a nursing job built around the FR-16 example.
- One Fixture tests the brief's own example: «prosjektledelse» against a semester-long group project. It is a Rewordable gap only if the project entry shows planning or coordination; otherwise it is a Real gap.
- The Example pair is one of the Fixtures.
- The repository contains only fictional CVs (brief).

**Verify:** Auto (Keywords and score) + Manual (the Gap part, on live runs; checklist G2 and G4).

#### FR-29: Provide a seeded test user
- Once S6 exists, the README names a local test user (email and password) that exists after setup. Its Profile holds the Example pair's CV. The credentials are fictional and work only in the local run.
- Login details for the Hosted version are handled by FR-31.

**Verify:** Manual (clean-machine dry run).

### 6.10 Hosted version (cross-cutting, set up in step 1)

**Description:** v1 was meant to be deployed to a host too, so the Examiner could try it with live AI without a key of their own. As delivered (D23, amended 2026-12-09), the Hosted version is the same app as the local run, with accounts and live AI through Helene's own OpenRouter key, for fictional data only. The README run (NFR-9) is still the delivery and what the examiner guide grades for runnability. Realises the first steps of UJ-3.

#### FR-30: Deploy a Hosted version
- The app was deployed to Vercel once (product owner, 2026-10-31), is served over HTTPS only, and answers at the stable URL named in the README and the submission.
- The Hosted version has accounts and live AI (D23 amended 2026-12-09). Registration there asks for the Access code first (FR-31); the code is noted in the «Refleksjonsrapport», not in the repository. The README says that only fictional CVs and email addresses may be used on it. The Daily cap (FR-25) and the provider's monthly spending limit (NFR-8) apply there as locally.
- Its functions run in Frankfurt (`fra1`) and its database, Supabase, in Ireland (`eu-west-1`): both in an EU region. Vercel's data processing agreement names the Enterprise and Pro plans, not Hobby, which is why the Hosted version takes fictional data only (D23, amended 2026-12-09). It fits Vercel's free Hobby plan and a free database tier.
- Its secrets are stored as NFR-7 requires.
- It was first deployed in week 45 (2026-11-15). From 2026-11-19 to 2026-12-09 a merge to `main` deployed nothing (`vercel.json`: `main` was `false`); since 2026-12-09 `main` is `true` again, so a merge deploys the Hosted version, which runs the delivered commit. The `keep-alive` workflow calls `/api/health` twice a day so that the database is not paused during grading.

**Verify:** Manual (the Hosted version answers at its URL: `/` sends a visitor without the code to `/tilgang`, and `/api/health` answers `ok`; `docs/qa/hosted-deployment.md` section 3). UJ-1 on a laptop and a phone is walked through against the local app (`docs/qa/core-flow-checkpoint-2026-11-20.md`).

#### FR-31: Keep the Hosted version closed to outsiders
- Only people with the Access code can use the Hosted version. The code is requested once per browser session. If accounts were switched on there, registration would require it too; that path is built and covered by unit tests only (`gate.test.ts`, `register.test.ts` with `hosted: true`), because accounts stay off on Hosted (FR-30) and it has never run against the real Hosted version.
- The Access code is long and random, at least 16 characters.
- The Access code and any login details for the Hosted version are handed to the Examiner with the submission, never committed.

**Verify:** Auto (no access without the code) + Manual.

## 7. Cross-cutting non-functional requirements

### NFR-1: Language
- All interface text and all generated content are in bokmål, including when the Job ad contains English terms (SC9).
- Every page has `lang="nb"`.
- Numbers, dates and quotes follow Norwegian conventions: «71 %», «8. sep. 2026», «sjevroner».
- Interface text, Gap explanations and Rewording suggestions follow the UX voice: «du»; the fact first and then the reason; no cheerleading, exclamation marks or emoji; and no English loanwords or literal translations where a common Norwegian word exists. The Letter follows the same rules, except that it addresses the employer.

**Verify:** Manual (§9.2 items G5 and L8; the language check in §9.3).

### NFR-2: Accessibility
- Every screen (Hjem, «Registrer deg», «Logg inn», Profil, Søknad with results, Historikk, Konto and the Access-code screen) meets these WCAG 2.2 AA criteria:
  - keyboard operation
  - labelled fields
  - errors tied to their field
  - progress announced with `aria-live`, once for the score and once for the AI sections
  - meaning never shown by colour alone
  - text alternatives for icons, images and the score badge
  - text contrast of at least 4.5:1, and at least 3:1 for field outlines and other boundaries that identify a control
- Touch targets are at least 44 px (UX).
- Colour pairs in DESIGN.md that fail these ratios are adjusted (D16; the list is in addendum §4).

**Verify:** Auto (axe scan: 0 serious or critical findings) + Manual (UJ-1 walked through using only the keyboard; contrast checked with a tool, including non-text contrast).

### NFR-3: Responsive layout
- Every core flow is fully usable in a phone browser from 360 px wide.
- Content is a single column. Navigation collapses at 640 px and below (UX).

**Verify:** Manual.

### NFR-4: Performance
- For Fixture inputs:
  - the Match score and keyword lists appear within 2 seconds of submitting, where the Job ad's Keyword list is saved (a new Job ad waits for the Keyword request, FR-5b);
  - the AI sections appear within 60 seconds in at least 4 of 5 timed runs per Fixture.
- Results arrive in two phases: the score first, then the AI sections (D19). While the AI sections are being written, a descriptive progress line is shown.
- AI requests time out after 90 seconds, and the Student can retry.

**Verify:** Manual (timed Fixture runs, recorded in `docs/qa/`).

### NFR-5: Stability and error handling
- The wrong-input tour (§9.3) gives the expected inline error for each of its 6 inputs, and keeps what the Student entered.
- Submitting twice (for example, a double-click) starts only one Application and one set of AI requests.
- Refreshing the page never shows a raw error page or a stack trace.
- After any error, the input is kept.
- Errors are shown inline, in Norwegian, at field level for forms.
- A network or AI-provider failure shows the UX error banner or inline error.
- If the AI part fails, times out, hits the Daily cap or isn't available, the Match score stays on screen, and only the AI sections can be retried.
- Every state in EXPERIENCE.md, as updated through addendum §4, is built and walked through, including the loading, empty, error and partial-result states.

**Verify:** Auto + Manual.

### NFR-6: Determinism
- Identical inputs give identical Keyword lists, matches and scores, across runs and across machines. This holds once a Job ad's list is saved (FR-5b); the Fixtures use saved lists, so the tests stay deterministic.
- Dependency versions and Docker image versions are pinned.

**Verify:** Auto (Fixtures run twice).

### NFR-7: Security
- Secrets (the AI key, the encryption key and the Access code) live only in environment variables, never in the repository:
  - locally, setup generates the local secrets itself (NFR-9), and an optional, git-ignored `.env` adds a live AI key;
  - on the Hosted version, they live in Vercel's environment variables. `.env.example` documents each one without a real value.
- The Hosted version is served over HTTPS only (FR-30).
- The repository and its history contain no secrets; this is checked before delivery.
- Every data access is authorised on the server (FR-19), and all input is validated on the server.
- Uploaded files are never executed or served back.

**Verify:** Auto + Manual.

### NFR-8: Cost
- Total AI spend stays at or below 200 NOK per month.
- Each Application uses at most 3 AI requests (one to propose the Keyword list for a new Job ad, FR-5b; one for the Letter; one for Gap analysis and Rewording suggestions), plus any new Letters the Student asks for.
- The Daily cap applies (FR-25), a monthly spending limit is set with the AI provider, and token counts are logged for each AI request.
- Hosting adds no cost: Vercel's free Hobby plan and a free database tier (FR-30).
- Tests and Test mode make no paid AI requests.

**Verify:** Manual (monthly check of the provider's usage page).

### NFR-9: Runnability
- On a clean machine, someone following only the README gets the app running locally in Test mode within 15 minutes, prerequisites included.
- **The one prerequisite is Docker**, in a version the README names:
  - Docker Desktop on Windows and macOS;
  - Docker Engine with the Compose plugin on Linux.
  - The lecturer runs projects with Docker (product owner, 2026-11-13).
- **No other installs.** No language runtime, database server or large model download is needed on the host. The app and its Postgres database run in containers.
- **One command starts the app and its database** (Docker Compose). On first start, setup creates the local secrets, prepares the database and seeds the test user (FR-29), with no further commands.
- **Commands are portable.** They are the same on Windows, macOS and Linux, and can be copied straight from the README. The dry run checks Windows and one of the other two.
- **One command runs all automated tests inside Docker**, and they all pass on the delivery commit.
- The local run needs no paid account, cloud service or API key.
- The README also contains:
  - what the app does and who it is for, with a screenshot;
  - the environment variables, and how to run with a live AI key;
  - the core flows, named as in UJ-1 and UJ-3, and the local test user;
  - the URL of the Hosted version (the Access code comes with the submission);
  - an overview of the folders;
  - links to the brief (marked as the approved proposal), this PRD and its §11, the UX documents, the architecture, the epics, `docs/qa/`, and the session and decision logs.

**Verify:** Manual (dry run before delivery, on a fresh virtual machine, in a sandbox or on someone else's machine).

### NFR-10: Traceability
- Every story cites the FR and NFR IDs it implements.
- Each story is built on its own branch and merged through a pull request whose description names those IDs.
- Every commit message cites a story or FR ID.
- Every automated test is named after, or tagged with, the FR or NFR it verifies.
- When a requirement, assumption or decision changes, the affected planning documents (PRD, UX, architecture, epics) are updated in a commit whose message names the changed IDs.

How session logs, review notes and AI-steering examples are kept as process evidence is described in addendum §6.3. The evidence is in `docs/qa/ai-steering-examples.md` and `docs/qa/bugs-in-ai-generated-code.md`. Two bullets above are not met as written; see «Open at delivery» in §11.

**Verify:** Manual (checked during the final period, §5.2).

### NFR-11: Maintainability
- A linter and a formatter run on the code, and both pass on the delivery commit.
- The folder and module structure matches the architecture document.
- No dead code, duplicated files or commented-out remains of earlier AI attempts are delivered.

**Verify:** Auto (the linter runs with the tests) + Manual (final-period check, §5.2).

## 8. Constraints and guardrails

### 8.1 Privacy and personal data
- CVs are personal data. Who may use v1 is set in §2.2 and FR-31, and the repository contains only fictional CVs (FR-28).
- Only fictional CVs are used in testing (decided 2026-11-08; closes Open question 4).
- **Requirements for the AI provider**, for the architecture to apply when choosing one:
  - Use a paid or commercial API tier only.
  - The provider's terms must state that inputs are not used for training.
  - Its retention period must be documented, and named in the FR-24 notice.
  - A data processing agreement must be available.
  - Processing inside the EEA is preferred. Otherwise, the transfer to the US needs a legal basis: either the provider is listed under the EU–US Data Privacy Framework, or its data processing agreement contains the EU Standard Contractual Clauses. This holds for every company that receives the text, such as a router and the model's host. (Amended 2026-11-18: Anthropic and OpenAI are not on the Data Privacy Framework list, so Standard Contractual Clauses are accepted; see Open question 3.)
  - Free tiers that train on input or forbid personal data are excluded. Google Gemini's unpaid tier, for example, forbids personal data. Details are in the addendum.
- **Requirements for the host:** the host is Vercel. Its functions and the database run in an EU region, and Vercel's data processing agreement and transfer basis must cover the data. The architecture checks this (FR-30). Vercel's agreement names the Enterprise and Pro plans, not Hobby, so the requirements for the host are met by a rule instead: only fictional CVs and email addresses may be used on the Hosted version (D23 amended 2026-12-09), which the README states.

### 8.2 Cost
- The AI budget is about 200 NOK per month (NFR-8). A bake-off on 18 November chose the provider and model (Open question 3, resolved 2026-11-18); it measured about 0.048 USD per Application on average for the chosen model (`docs/architecture.md` section 4).
- Hosting uses Vercel's free Hobby plan, which is meant for non-commercial projects, and the hosted database must fit a free tier too (FR-30).

### 8.3 Team and timeline
- One developer, with no other course deadlines in November and December.
- The developer's available time varies from week to week, so work is split into small pieces that can be finished in short sessions.
- The deadline is 15 December 2026, and the last commit on `main` at the deadline counts. Milestones and decision points: §5.2.

### 8.4 Course requirements
Part 1 of the examiner guide grades the app, the repository and its history together, and makes up 70 % of the grade. The criteria, their weights, and how this PRD supports each one are in addendum §6.1.

## 9. Quality assurance and verification

The Verify line on each FR and NFR is authoritative. This section lists the main automated test areas (§9.1), describes the manual checks (§9.2, §9.3) and says where the results are kept (§9.4).

### 9.1 Automated tests (run with one command; NFR-9)
- Keyword engine: normalisation, inflection, split compounds, aliases and negative cases (FR-5 to FR-7).
- Fixture Answer keys (FR-28, SC4).
- Determinism (NFR-6).
- Integrity guards, tested with planted bad Cached responses, including Upgrade words (FR-11, FR-15, FR-17).
- Input validation (FR-1, FR-2, FR-4).
- Data isolation between Students (FR-19).
- Encryption at rest (FR-22).
- No prompt content in logs (FR-23).
- Daily cap (FR-25).
- Removal of contact details (FR-26).
- The Letter's label and structure in Test mode (FR-9), and the structure of Gaps and suggestions (FR-13, FR-16).
- Registration, login, Profile and History (FR-18, FR-20, FR-21), and the Access code (FR-31).
- Partial results: the score stays when the AI part fails (NFR-5).
- One end-to-end run of UJ-1 in Test mode, starting from «Bruk eksempelet» (FR-27).
- The linter (NFR-11).

### 9.2 Manual checklist for AI-written text
The lecturer's feedback asks the PRD to describe this checklist.
- **When:** the first run happens as soon as S5 works, so there is time to fix the prompts. After a prompt change, run it once per Fixture. For the final prompt version, record 3 live runs per Fixture and check each one (SM-3).
- **Where:** record pass or fail per item, with the date, in `docs/qa/`, and commit the live outputs next to the results.
- **Helper:** a small script compares the live outputs with the Answer keys for G2 and G4.

**Letter**
- L1. Bokmål throughout; no English sentences.
- L2. Every qualification, tool, employer, date and number in the Letter exists in the CV text.
- L3. No sentence copies the Job ad: no run of 8 or more words in a row from the ad.
- L4. The job title and the employer are correct.
- L5. 250–400 words asked for, 200 accepted as the lower bound for every Tone (FR-9, D30); «Direkte» at most 300. With 2–3 concrete examples from the CV that show the skills and strengths best matching the ad.
- L6. The chosen Tone's rules in FR-10 hold, and the Letter reads as that Tone.
- L7. Every Unsupported claim and Upgrade word flagged by FR-11 is a real problem, and none were missed (compare with L2).
- L8. No emoji or exclamation marks, and no English loanwords or literal translations where a common Norwegian word exists (NFR-1).

**Gaps**
- G1. Each Rewordable gap's cited CV entry really shows the Keyword; a reasonable recruiter would agree.
- G2. Every must-never-suggest item in the Answer key is a Real gap.
- G3. Real gaps are worded honestly and don't push the Student to add the Keyword.
- G4. Count how many of the Answer key's expected Rewordable gaps the app found and showed with a suggestion (SM-5).
- G5. Each Gap explanation is in plain bokmål, refers to the ad, follows FR-14's order and hedging, and follows the UX voice (NFR-1).

**Rewording suggestions**
- R1. The suggestion adds no fact that is missing from the cited CV entry, and doesn't upgrade the kind of work or the Student's role (FR-16).
- R2. The Student could defend the reworded line in an interview.
- R3. Natural bokmål, not stuffed with keywords.

### 9.3 Manual UX checks
- UJ-1 walked through using only the keyboard.
- UJ-1 on a real phone at least once, including upload, «Kopier» and the .docx download; other phone-width checks at 360 px.
- An axe scan of every screen, and a contrast check with a tool, including non-text contrast (NFR-2).
- A wrong-input tour (NFR-5). Each of these 6 inputs must give its inline error and keep what was entered:
  1. submitting with a required field empty;
  2. uploading a file of the wrong type (FR-1);
  3. uploading a file over 2 MB (FR-1);
  4. a CV text or Job ad below its minimum length (FR-2, FR-4);
  5. a CV text or Job ad above its maximum length (FR-2, FR-4);
  6. a Job ad with fewer than 3 Keywords (FR-4).

  The tour also double-clicks submit and refreshes the page during the AI phase (NFR-5).
- A language check of all interface text, run with the Fixture that uses English terms (NFR-1).
- The Hosted version answers at its URL: `/api/health` answers `ok`, registration asks for the Access code, and a logged-in account gets live AI answers (FR-30, FR-31; UJ-1 is also walked through on the local app, D23).

### 9.4 Where the results are kept
- Every FR or NFR with a Manual Verify line gets a row in `docs/qa/` with the procedure, when it runs, and a dated pass or fail. The row is written with the story that implements the requirement. If time is short, the minimum record in §5.1 applies.
- The live Fixture outputs from §9.2 are committed to `docs/qa/` next to their checklist results.
- The further evidence kept for the Examiner (bugs found in AI-generated code, the index of AI-steering examples, a recording of one live run) is described in addendum §6.2.

## 10. Non-goals

- **Not a real ATS or an ATS simulator.** JobAssistant does not predict interview chances, or whether a particular employer's system will reject a CV.
- **Not a CV writer.** It produces no generated or rewritten CV file (decision A1a).
- **Not a ghostwriter.** It never adds experience the Student lacks, and it has no one-click keyword insertion.
- **Not an editor.** The Letter can't be edited in the app, and no CV document is produced or edited. Only the CV text used for analysis can be corrected (FR-3). Students edit their documents in their own tools.
- **Not a job-search platform.** No job boards, LinkedIn import, auto-apply or application tracking.
- **Not a public service.** The Hosted version is closed to everyone except the developer and the Examiner (FR-31).
- **No native mobile app and no theme switching.** The brief rules out a native app; the web app works in a phone browser instead. The interface has one visual theme, the dark warm-brown one chosen in the UX of 2026-11-09, with no light/dark toggle.
- **No business model.** It is free: a course project.

## 11. Changes from the brief and the UX specification

The Examiner judges scope against the approved proposal (the brief), and changed or dropped items must be described and justified. By source: the brief, D6–D9, D12, D17, D18, D21 and D22; the UX only, D1–D5, D10, D11, D14–D16, D19 and D20; new, D13, D23, D24, D25 and D26–D29 (decisions of 2026-11-30, in the final period).

**Product-owner decisions** of 2026-10-31, cited by the rows below:
- **A1a.** Help with the CV comes only as Rewording suggestions; v1 produces no generated or rewritten CV file (D1, §5.3).
- **A2a.** The standalone «Vurder CV» and «Vurder søknad» features (UX Flow 2) are left out of v1 and listed as future work (D2, §5.3).
- **A3a.** History in v1 is minimal: Applications newest first, reopened read-only, with no search, delete or rename (D5, FR-21).
- **A4a.** The Letter is shown read-only on screen with copy and download, so the Student can check it for invented claims; the app still has no editor (D3, FR-12).

| ID | Change | Changes what | Reason |
|---|---|---|---|
| D1 | No generated tailored CV file; help with the CV comes as Rewording suggestions | UX Flow 1 and result mockup | Decision A1a: one fewer AI generation (cost), and a rewritten CV is where invented skills slip in most easily |
| D2 | «Vurder CV» and «Vurder søknad» deferred | UX Flow 2 and the Hjem cards | Decision A2a: two extra AI features; one developer; deadline |
| D3 | The Letter is shown on screen, with copy and a .docx download | UX: PDF download only, never shown | Decision A4a: the Student must be able to check the Letter for invented claims, and a PDF is hard to edit |
| D4 | Reflection Note on screen only; no download | UX result mockup (third file) | Its content is already on screen, so no document generator is needed |
| D5 | Minimal History: newest first, reopen only; no search or delete | UX History | Decision A3a |
| D6 | History added | Brief (not mentioned) | Implied by "upload a CV once" and per-Student storage; the lecturer's feedback expects history per ad |
| D7 | Keyword explanations are written by code templates, not by AI | Brief ("the language model is used only for the explanatory text and the letter/gap-analysis content") | The lecturer's item (a) asks for a «match-score med nøkkelordforklaring beregnet i kode». This keeps S2 free, deterministic, testable and usable before any AI work. AI-written reasoning moves to Gap analysis (S4) |
| D8 | The Match score uses the CV text only, not the Letter | Brief Solution text ("CV and letter") and lecturer feedback, change 2 («CV og brev») | Helene's definition of done ("ATS score on the CV"); SC2 already says CV text |
| D9 | S5 defined as Rewording suggestions for Rewordable gaps | Brief S5 (not defined) | Makes S5 testable (SC6) and distinct from S4 |
| D10 | The Student types the job title and the employer | New input; the UX derived them without saying how | Correct names in the Letter, History and file names, with no AI guessing |
| D11 | The extracted CV text is shown for correction, and the CV can also be pasted | UX Profil and dropzone (file upload only) | PDF extraction is unreliable for CVs with columns and tables (lecturer feedback) |
| D12 | Only the CV text is stored; the uploaded file is discarded | Brief S7 ("uploaded and generated content") | Data minimisation |
| D13 | Integrity guards, Daily cap and removal of contact details added | New | Make SC3, SC5 and SC6 enforceable; stay within 200 NOK per month; privacy |
| D14 | Registration asks for name instead of username; no password change | UX «Registrer deg» and Konto | The username was never used (login is by email), the Letter needs the name, and only the developer and the Examiner use v1 |
| D15 | The score explanation shows «X av Y nøkkelord» and an estimate disclaimer | UX (no copy about the formula) | Principle P2; research found that no official ATS score exists |
| D16 | Colour pairs below WCAG AA contrast must be adjusted | UX DESIGN.md | The UX promises WCAG 2.2 AA, but calculated contrast ratios fail for several text pairs and for the field outlines (NFR-2) |
| D17 | Three Tone presets | Brief S3 ("preferred tone/style", not defined) | Voice-learning is out of v1; presets are the simplest testable form |
| D18 | The Match score is framed as keyword coverage for recruiters who search and skim CVs, not as a way past automatic ATS filters. "Clear the filter more often" is not a v1 claim | Brief Executive summary and Solution | Research found no evidence of automatic keyword filtering in Norway and no official ATS score (addendum §1.2); principle P4 |
| D19 | Results arrive in two phases: the score first, the AI sections later. A partial result keeps the score | UX: one Generating state and one Result state | The score comes instantly from code (FR-8, NFR-4); the Student shouldn't wait for it, or lose it when the AI fails (NFR-5) |
| D20 | A version without accounts comes first, and stays if S6 + S7 are cut | UX: the main button routes to signup; no use without an account | The build order puts accounts last, and the core flow must work first (brief, lecturer; §5.1) |
| D21 | How SC4, SC5 and SC7 are judged: SC4 by SM-2, G2 and SM-5; SC5 by zero L2 failures in 3 live runs per Fixture (SM-3), apart from the three findings named in D26, with FR-11 as the safety net; SC7's "without manual intervention" as no action outside the app's interface | Brief SC4 ("match the expected keywords and suggestions"), SC5 and SC7 | AI output varies between runs, so "match" needs a measurable reading (§12) |
| D22 | S6 and S7 are cut together, not S7 first | Brief cut line (cut from the bottom) | Nothing about a Student is stored before encryption exists (§5.1) |
| D24 | For a new Job ad, AI proposes the Keyword list and the Keyword engine keeps only what it finds in the ad (FR-5b). The list is saved by a hash of the Job ad. Code-only extraction is the fallback | Brief («does not require sending data out»; D7 keeps the explanation in code) | The held-out test of 17 November: code-only extraction passed SM-2 on the three Fixtures it was tuned on and failed on a held-out accounting Fixture (`docs/qa/fr-5b-decision.md`). The Job ad, never the CV, is sent; the score, the matching and the explanation stay in code (P2). The affected requirements are FR-8, NFR-4, SM-7, P6, NFR-8, FR-24, FR-25, FR-27, UJ-3 and NFR-6. Delivered in Story 3.11: the AI keyword fallback is on by default (`FEATURE_DEFAULTS.keywordFallback`), and off on Hosted, which has no AI (D23) |
| D23 | v1 was to be deployed on Vercel as a Hosted version with live AI, closed with an Access code. **Not delivered as planned on 2026-11-15** (a skeleton, no AI) and **amended 2026-12-09** (accounts and live AI, fictional data only); the README run (NFR-9) is the delivery | New; the brief doesn't mention hosting | The product owner's decision: the Examiner can try the live AI without a key, and the README run stays (FR-30, FR-31). Vercel's data processing agreement states that it covers the Enterprise and Pro plans, not Hobby (`docs/qa/hosted-deployment.md` §1; Vercel support was not asked), so §5.1 applies: the README run is the delivery. FR-30, FR-31, the last step of UJ-3 and the Examiner's live-AI trial are reduced to a README note. **Matched in Story 7.5 (2026-12-05):** FR-30, FR-31, UJ-3 and §5.1 now describe the skeleton. Frozen on 2026-11-19 (`git.deploymentEnabled.main` was `false` in `vercel.json`). **Amended 2026-12-09 (Helene):** unfrozen, and Hosted gets accounts and live AI after all, for fictional data only. The DPA gap is handled by a rule, not a plan: the README says only fictional CVs and email addresses may be used on Hosted, and the Access code is noted in the «Refleksjonsrapport». `parseConfig` no longer forces accounts, the Gap analysis, rewording or the Keyword fallback off on Hosted; Production needs `ENCRYPTION_KEY`, `AI_PROVIDER`, `AI_MODEL` and `AI_API_KEY`. Registration with the Access code, UJ-1, UJ-2 and History therefore exist on Hosted as well as locally; the README run is still the delivery |
| D25 | The Answer key is the oracle for the code-only Keyword engine only. A stored AI Keyword list (FR-5b) has no Answer key; it is guarded by the check that every term is found in the Job ad. SM-1 and SM-2 are worded for the code-only list | SM-1 and SM-2 as written on 2026-10-31 (the score equals the Answer key) | Decision by the product owner, 2026-11-20. The recorded AI lists differ from every Answer key (Example 63 % against 64 %, held-out 40 % against 50 %; `docs/qa/fr-5b-decision.md`), because the keys were written against what the vocabulary can find. A second key for the AI lists would be written to fit the AI's output |
| D26 | The zero-L2 criterion (SM-3, SC5, D21) is relaxed for three named findings in the `letter-1` Letters of 2026-11-22: (1) nursing, Personlig: «Før studiene jobbet jeg som pleieassistent», but the CV dates the job 2022–2025 and the degree 2023–2026; (2) Example pair, Personlig: «i mange år som butikkmedarbeider», but the CV shows 2022–2025; (3) accounting, Formell: says the Excel reports made it easier for customers and the firm to follow up, but the CV only says the reports were made. Read narrowly: only these findings are excepted, and any new L2 finding in a final run still fails | SM-3, SC5 and D21 as written on 2026-10-31; the acceptance criterion of Story 7.1 | Decision by the product owner, 2026-11-30. A prompt fix (`letter-2`, then `letter-3`) was tried on 2026-11-30 and not kept, because the new Cached Letters did not meet the 250-word minimum (`docs/qa/rewording-live-runs/2026-11-30/`); the prompt stays `letter-1`. The criterion is **not met as originally written**: «0 failures on L2» holds only with this exception. FR-11 stays the safety net, and the README tells the Student to read a Letter against the CV |
| D27 | The R1 finding «stakeholders» is accepted: for the CV line about meetings with a volunteer organisation, the keyword is a stretch (`docs/qa/rewording-manual-checks.md`, R1). The 3 December decision point (§5.2) was taken on 2026-11-30 with **no cut**: the automated tests for FR-13 to FR-17 passed, there was no G2 failure, and S6 and S7 were already built, so cut 1 was not taken | SM-3 (0 failures on R1) and the 3 December criterion «no G2 or R1 failures», as written | Decision by the product owner, 2026-11-30: a small upgrade, and what counts as a reasonable and defensible keyword is a matter of judgement. The suggestion is among the recorded answers, so Test mode shows it. **Decided 2026-12-06:** the same suggestion in a final run does not count as an R1 failure; read narrowly, as for D26, any other R1 finding still does |
| D28 | The false flag of the Letter check, checklist item L7: «autorisert regnskapsfører» is flagged in the accounting Letter (Formell) although it names a colleague from the Job ad, not the applicant. `checkLetter` is not changed | FR-11 and checklist item L7 («every flag is a real problem»), as written | Decision by the product owner, 2026-11-30. One false positive in 7 saved Letters; no Missing keyword or Upgrade word was missed. A false flag costs the Student one extra look; it does not let an invented claim through |
| D29 | A CV entry is bounded by blank lines only (`cvEntries`). A CV without blank lines, like the Fixture CVs and often text pasted from a PDF, counts as one entry. The bullet-and-heading rule decided on 2026-11-21 is not built | FR-15, FR-17 and FR-11 where they look at «the cited CV entry» | Decision by the product owner, 2026-11-30: accepted as a limit. The FR-17 Upgrade-word check then asks whether the word is anywhere in the CV, not only in the quoted entry; it still works when the CV never uses the word. The README lists it under Accepted limits (Epic 5 retrospective, finding 8) |
| D30 | The lower bound of the Letter length is 200 words for every Tone, not 250. The prompt stays `letter-1` and still asks for 250–400 words (250–300 for «Direkte»); the Cached Letter test accepts 200–400 words, and 200–300 for «Direkte». L5 (§9.2) reads the same | FR-9 and checklist item L5 («250–400 words»), as written on 2026-10-31 | Decision by the product owner, 2026-12-06. The «Direkte» Letter of the two-column Fixture has 232 words (231 by `countWords`), and `letter-2` and `letter-3` (2026-11-30) gave 237–247 words, never 250. «Direkte» is defined as short and concrete (FR-10). A prompt change would also lose the L2 exceptions of D26, which name `letter-1` Letters. **Widened the same day** from «Direkte» to every Tone, after run 1 of set 1 gave an accounting «Formell» Letter of 225 words (it passes L5 at the new bound of 200) |
| D31 | NFR-10 is **not met as written** in two bullets: many commit messages cite no ID (`Logg: …` session-log commits and some QA, retrospective and tooling commits), and part of the test files carry no FR or NFR ID in their names or text. The history is not rewritten; the commits and pull requests of Story 7.5 name the IDs they changed | NFR-10 as written on 2026-10-31 | Decision by the product owner, 2026-12-06: accepted as a known deviation |
| D32 | The held-out accounting Answer key lists no Missing keyword that must never become Rewordable (FR-15, FR-28). G2 has nothing to check there and the key is not changed | FR-15 and FR-28 as written | Decision by the product owner, 2026-12-06. Adding words after the results were seen would weaken the key as an oracle |
| D33 | The Daily cap stays at 30 requests (FR-25), which allows ten new Applications a day with three requests each | FR-25 | Decision by the product owner, 2026-12-06: enough for an Examiner |
| D34 | The AI notice names the Gapanalyse beside the Letter: «For å skrive gapanalysen og søknadsbrevet sender vi CV-teksten og annonsen til …». Version prefix `notice-5`, so earlier consents are asked again | FR-24 («the Letter, the Gaps and the suggestions») | Decision by the product owner, 2026-12-06. The data and the recipients were already right; the purpose was too narrow. Matches the mock (`signal-varm.html`) |
| D35 | The final checklist runs (set 1, 2026-12-06 and 2026-12-07; `letter-1`, `gaps-4`, `anthropic/claude-sonnet-5.5`) meet the Story 7.1 criterion: no counted L2, G1, G2 or R1 failure, the Integrity guard tests pass, and SM-5 is 33 of 45 (73 %). Three failures are accepted with no prompt change and no new set: L3 (run 2, nursing «Personlig» copies a sentence of the ad), R2 (run 2, Example pair, «stakeholders») and R3 (run 2, nursing, a suggestion that lost «å dobbeltsjekke»). Several L2 and R1 findings were judged to be passes with a note; Claude had read some of them as possible failures (among them a nursing sentence saying the Student told the resident what they did, and the «som i pull requests» suggestion). The D26 findings were seen again four times | Story 7.1: «any other failure leads to a prompt fix and a new set of three runs» is read to cover L2, G2, G1, R1, SM-5 and the guard tests; a failure on L1, L3–L8, G3, G5, R2 or R3 is decided by the product owner (as `docs/qa/final-checklist-runs.md`, «Pass criteria», already says) | Decision by the product owner, 2026-12-07. Every cell, quote and failure is in `docs/qa/final-checklist-runs.md`; the raw answers are in `docs/qa/final-live-runs/set-1/`. Known limits that remain: the Gap list can show a gap the ad does not ask for («langtidsavdeling», «bachelor i økonomi og administrasjon», «autorisert regnskapsfører»), and a suggestion can lose words |
| D36 | The Example pair's Cached responses are the ones recorded live 2026-11-19 to 2026-11-21 with the final prompt versions (`letter-1`, `gaps-4`, `keywords-1`), not a recording made after the final runs | Story 7.1: «the Cached responses are re-recorded for the last time»; the rest of that criterion is met (a live run of the final prompts, labelled, and CI's prompt-version check passes) | Decision by the product owner, 2026-12-07. A new recording that day failed two tests (a Gap listed twice, and an FR-11 flag on the «Direkte» Letter) and would have changed the Example pair's Keyword list; it is kept in `docs/qa/final-live-runs/discarded-1/`. No file or test was edited to make it pass |

D27 to D33, D35 and D36 are accepted limits, not cuts; D30 changes one bound and D34 brings the notice in line with FR-24. No step of the cut order in §5.1 was taken apart from cut 0 (D23); S6 and S7 are delivered.

**Open at delivery (2026-12-05, reduced 2026-12-06).** The product owner decided most of the points on 2026-12-06: D30 to D34 and the change to D27 above. What is still open:
- The hosts' terms (Google Vertex, Amazon Bedrock) were **not read**. The records now agree: `docs/qa/ai-notice-manual-checks.md` row 1 was corrected on 2026-12-06 and `docs/qa/ai-provider-terms.md` lists them as to do. Open question 3 and §8.1 therefore still say the data handling is not verified.
- SM-1 is worded «for every Fixture with the live AI», but the UJ-1 evidence with live AI is at API level for one Fixture (`docs/qa/core-flow-checkpoint-2026-11-20.md`); the wording of SM-1 and the Story 3.12 criterion was brought in line with SM-2 on 2026-12-05 for the code-only list, not for the live walk-through. The wording is not changed: the timed live runs of Story 7.2 (five per Fixture, through the app) are the walk-through, and the point closes when they are recorded.
- The monthly check of the AI provider's usage page (NFR-8, SM-6) now has its rows in `docs/qa/ai-usage-checks.md`; they are filled in when the live runs are made.
- The human rows are still open and are listed in `docs/qa/`: the clean-machine dry runs (SM-4), the timed live runs, the keyboard and screen-reader walks and the real phone (SM-7, SM-8), the account rows, and the screenshots or recording of one live run.

The UX documents were updated to match these changes on 2026-11-08 (addendum §4) and then replaced by the UX of 2026-11-09, which is built on this PRD (Open question 7, resolved).

## 12. Success metrics

The brief's success criteria SC1–SC9 remain the acceptance criteria. They map to requirements as follows:

| Brief criterion | Requirements |
|---|---|
| SC1 | FR-8 |
| SC2 | FR-5 to FR-7 |
| SC3 | FR-13, FR-15 |
| SC4 | FR-28, FR-15, SM-2, SM-5 |
| SC5 | FR-9, FR-11, SM-3 |
| SC6 | FR-16, FR-17 |
| SC7 | UJ-1 (FR-1 to FR-12, FR-24) |
| SC8 | FR-27 |
| SC9 | NFR-1 |

**How three of the criteria are judged** (D21)
- **SC4** passes when SM-2 passes, G2 has no failures, and SM-5 meets its target.
- **SC5** passes with zero L2 failures in the 3 live runs per Fixture of the final prompt version (SM-3), apart from the three findings named in D26. In real use, FR-11 flags any slip.
- **SC7**'s "without manual intervention" means no action outside the app's interface. Confirming the extracted CV text is a normal step. The single-column PDF and TXT Fixtures need no edits; the two-column Fixture is the FR-3 correction case.

**Primary**
- **SM-1. The core flow works.**
  - Target: 100 %.
  - Definition: UJ-1 completes end to end without manual intervention (as defined for SC7 above), both for every Fixture with the live AI and for the Example pair in Test mode. The score is judged against the Answer key only for the code-only list (D25); a stored AI Keyword list (FR-5b) is judged by the found-in-the-ad check, not by an Answer key.
  - Validates FR-1 to FR-12 and FR-27.
- **SM-2. The score is correct.**
  - Definition and target: on every Fixture except the held-out one, the code-only Matched and Missing lists equal the Answer key exactly, and the score follows from them. The Answer key is the oracle for the code-only engine only (D25). On the held-out Fixture the code-only lists do not equal the key; that failure is the recorded basis for FR-5b (D24) and stays pinned as an expected failure. Each Answer key also lists its must-not-match terms, so a failure points to its cause.
  - Why exact: with 7 Keywords, one Keyword is worth about 14 points, so a points tolerance said something different from what was tested. The lists are what is tested.
  - Validates FR-5 to FR-7.
- **SM-3. No invented qualifications.**
  - Definition: for the final prompt version, 3 live runs per Fixture are recorded and checked with §9.2, and the Integrity guard tests are run.
  - Target: 0 failures on L2 and G2 in all runs, and every Integrity guard test passes, including the planted Upgrade-word cases (FR-11, FR-17). **L2 is changed by D26:** the three L2 findings named there, found in the `letter-1` Letters, are accepted and do not count; every other L2 finding does.
  - G1 and R1 are checked in the same runs. **R1 is changed by D27:** the «stakeholders» suggestion, if it comes back, is accepted and does not count; every other R1 finding does. A failure on any of the four (for L2, any finding other than the three named in D26), including one found later, leads to a prompt fix, a new set of 3 runs and an entry in `docs/qa/`.
  - Validates FR-9, FR-11 and FR-13 to FR-17.
- **SM-4. The Examiner can run it.**
  - Definition: someone who doesn't know the project, such as a classmate, gets the app running in Test mode in a clean environment using only the README. If no such person is available, Helene does the run on a fresh virtual machine, following only the README, and notes that limitation. The Hosted version (D23) answers at its URL throughout the grading period.
  - Target: within 15 minutes.
  - Validates FR-27, FR-29, FR-30 and NFR-9.
- **SM-5. The suggestions are useful.**
  - Definition: in the live Fixture runs (§9.2), the share of the Answer keys' expected Rewordable gaps that the app finds and shows with a Rewording suggestion that passed FR-17. Counted across all Fixtures together.
  - Target: at least 70 %.
  - Why: an app that never suggests anything would pass SM-3. This sets a minimum, so the app can't be honest simply by saying nothing.
  - Validates FR-13, FR-16 and FR-17.

**Secondary**
- **SM-6. AI spend.** At or below 200 NOK in every month of development and demonstration. Validates NFR-8.
- **SM-7. Response times.** On Fixtures (saved Keyword lists): the score within 2 seconds, and the full result within 60 seconds in at least 4 of 5 timed runs. Validates NFR-4.
- **SM-8. Accessibility.** The axe scan of every screen finds 0 serious or critical issues, the contrast check passes, and UJ-1 can be completed using only the keyboard. Validates NFR-2.

**Counter-metrics (do not optimise)**
- **SM-C1. Average Match score.**
  - Looser matching rules that raise scores make the product less honest. Only the Answer keys may justify a matching change, never "higher scores".
  - Counterbalances SM-2.
- **SM-C2. Rewordable gaps and Rewording suggestions per Application.**
  - More is not better: a Gap wrongly called Rewordable is the worst failure the product can make. Usefulness is measured only against the Answer keys (SM-5), never by raw counts.
  - Counterbalances SM-5.
- **SM-C3. Keyword density in the Letter.**
  - A Letter stuffed with the ad's keywords reads as generic and machine-written.
  - Counterbalances SM-1; checklist items L3 and L5 guard against it.

User success remains directional and is not measured during the course (brief). Over time, students should find the suggestions honest and useful, understand why each change was suggested, and be able to defend it in an interview.

## 13. Open questions

1. **Deadline.** *Resolved 2026-11-08:* 15 December 2026; the last commit on `main` at the deadline counts (§5.2).
2. **Keyword extraction.** *Resolved 2026-11-17:* code-only extraction failed SM-2 on the held-out Fixture, so FR-5b applies and its values are written into the affected requirements (D24; `docs/qa/fr-5b-decision.md`).
3. **AI provider, model and hosted database.** *Resolved 2026-11-18* (hosted database by the architecture, spine of 2026-11-13, AD-9; AI provider and model by the bake-off):
   - **Hosted database: decided.** A free-tier Postgres database in an EU region: decided as Frankfurt, delivered in Ireland (`eu-west-1`, deviation of 2026-11-15; the Vercel functions run in Frankfurt; `docs/qa/hosted-deployment.md` section 3). The local run uses the same Postgres version in a Docker container (NFR-9).
   - **AI provider and model: resolved 2026-11-18** (owner Helene). A bake-off on 18 November chose Claude Sonnet 5.5 (`anthropic/claude-sonnet-5.5`) used **through OpenRouter, not directly**; the runner-up was `openai/gpt-5.6-terra`. The reasons, the cost and the data rules are in `docs/architecture.md` section 4; the outputs and scoring tables are in `docs/qa/bake-off/2026-11-18/`. The evidence is one run per model per Fixture (12 against 11 expected gaps found), so the margin is small and its variance was not measured. Claude drafted the Pass and fail cells and Helene confirmed every cell, L1 and R3 included, on 2026-11-19; Sonnet is a Claude model, so the draft may favour its own family. She chose the model on 2026-11-18, on the draft.
   - **Open item: data handling is not verified, and §8.1 is not claimed met.** The Student's text reaches OpenRouter and the model's host; under `zdr: true` that is Google Vertex or Amazon Bedrock, not Anthropic (see **The host** below), and the host that served the 16 bake-off requests was not recorded. Every request sends `data_collection: deny` and `zdr: true`; these are settings the app sends, and the retention that results from that routing is not verified. **Transfer basis, 2026-11-18:** Helene searched the Data Privacy Framework list and neither Anthropic nor OpenAI is on it, so §8.1 is amended to accept Standard Contractual Clauses. OpenRouter's data processing agreement (read on its public page 2026-11-18) is part of its Terms and contains the Standard Contractual Clauses (Module 2, with UK and Swiss addenda), so OpenRouter has a basis; the DPF list was not searched for OpenRouter. **The host:** OpenRouter's public endpoint lists (2026-11-18) show that under `zdr: true` only Google Vertex and Amazon Bedrock serve Claude Sonnet 5.5, so the text is answered by Google or Amazon, not by Anthropic; which of the two varies per request. Not verified: their terms, their transfer basis, the processing region (so the EEA preference of §8.1 is not shown for this route), the retention that results, and OpenRouter's full sub-processor list (`docs/qa/ai-provider-terms.md`). Verifying the hosts is a condition for Story 3.12 (live on the Hosted version) and for the FR-24 AI notice (Story 3.6), which must name OpenRouter, Google and Amazon. §8.1 is still not claimed met.
   - *Owner:* Helene, before Story 3.12 and the 24 November core-flow checkpoint.
4. **Real CVs in testing.** *Resolved 2026-11-08:* only fictional CVs are used in testing (§8.1).
5. **AI access for the Examiner.** *Closed as delivered, 2026-12-05:* not put to the lecturer (the product owner added no question to the lecturer). The Examiner runs the README in Test mode with no key; the README also describes how to run with a key of one's own (an OpenRouter key). The Hosted version has live AI on Helene's key (D23 amended), for fictional data only.
6. **Keyword vocabulary.** Where do the Keywords and aliases come from: for example, the Norwegian skill labels in ESCO (the EU's classification of skills and occupations), a custom list, or both? The vocabulary must cover job ads from any field, not only technology (FR-5). *Direction resolved 2026-11-08 by the architecture (now spine of 2026-11-13, AD-5), delivered as the curated list only:* the ESCO backup was not built, and the vocabulary is `data/vocabulary/nb.json`, stored as versioned data. Helene's nursing terms seed the list. The FR-5b decision was taken on 17 November (Open question 2): the vocabulary stays as the code-only fallback and as the check on AI-proposed Keywords, and its contents are tuned against the Answer keys in Epic 2. *Owner:* Helene.
7. **UX updates.** *Resolved 2026-11-08:* EXPERIENCE.md, DESIGN.md and the mockups were updated to match §11 (addendum §4), so the UX and the PRD point to the same v1 items, as the lecturer asked. The UX of 2026-11-09 («Signal, varm») replaced them and is built on this PRD.
8. **Mocked AI in tests.** *Closed as delivered, 2026-12-05:* not put to the lecturer (the product owner added no question to the lecturer). The automated tests use the cached and mock adapters and never call a paid AI (AD-3), and the manual checklist (§9.2) covers the quality of AI-written text.

## 14. Assumptions index

Helene settled every assumption on 2026-11-08: numbers 1, 7 and 12 changed as shown, and the rest were confirmed as written. None is open, so the tags have been removed. The table is kept so that the numbers used in the memory log still resolve.

| # | Assumption | Where | Outcome |
|---|---|---|---|
| 1 | Delivery milestones, and a working deadline of about 10 December 2026 | §5.2 | Changed: deadline 15 December 2026; build milestones re-planned (§5.2) |
| 2 | Upload limit of 2 MB | FR-1 | Confirmed |
| 3 | CV text of 200–20,000 characters; Job ad text of 200–15,000 characters; job title and employer up to 200 characters each | FR-2, FR-4 | Confirmed |
| 4 | Wording of the estimate disclaimer | FR-8 | Confirmed |
| 5 | Letter length of 250–400 words, and the AI-draft label wording | FR-9 | Confirmed |
| 6 | Wording of the Letter warning | FR-11 | Confirmed |
| 7 | Minimum password length of 8; 1-hour inactivity timeout | FR-18 | Changed: 30-minute inactivity timeout; password length of 8 confirmed |
| 8 | History shows 20 per page; Hjem shows the 3 most recent | FR-21 | Changed: 20 per page confirmed; Hjem shows no recent list, as in the UX (2026-11-14) |
| 9 | The uploaded file is discarded and only the CV text is stored | FR-23, D12 | Confirmed |
| 11 | Reflection Note on screen only | D4 | Confirmed |
| 12 | Testing uses fictional CVs only until Open question 4 is answered | §8.1 | Confirmed as a rule; Open question 4 closed |
| 13 | QA records kept in `docs/qa/`; copy threshold of 8 words | §9.2 | Confirmed |
| 14 | Usefulness threshold of 70 % | SM-5 | Confirmed |
| 15 | On Vercel, the functions and the database run in an EU region under Vercel's data processing agreement, on the free Hobby plan and a free database tier | FR-30 | Confirmed on 2026-11-08; **not borne out on 2026-11-15:** Vercel's agreement names the Enterprise and Pro plans, not Hobby, so the Hosted version takes fictional data only (D23, amended 2026-12-09). The EU regions hold: functions in Frankfurt, database in Ireland |
