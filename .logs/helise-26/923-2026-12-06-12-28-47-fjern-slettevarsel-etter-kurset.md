# Fjern slettevarsel etter kurset

## 2026-12-06 kl. 12:28 — Helise-26

### Oppgave
Føre inn i `issues.md` et åpent punkt om å fjerne teksten «Alt som er lagret om deg, slettes når kurset er ferdig. Når sensuren er ferdig, tas nettversjonen ned og databasen slettes.» og alle andre varsler om at appen eller dataene slettes etter kurset.

### Plan
- Søke i koden, testene, README, PRD, epics, UX og arkitektur etter varslene.
- Føre ett samlet punkt i `issues.md` med alle funnstedene. Ingen kode endres i denne økten.

### Resultat
Funnstedene (kun kartlagt, ingenting endret):
- Brukerflaten: `src/shared/ui/messages.nb.ts:190` (`account.storageLines`, tredje linje) og testen `e2e/account.spec.ts:26`.
- README: `README.md:134-135` (data slettes når kurset er ferdig; Hosted tas ned og databasen slettes etter sensur).
- PRD: `prd.md` FR-23 (linje 479), Konto-beskrivelsen (linje 457), antakelse 10 (linje 938).
- Epics: `epics.md` linje 66, 312, 387, 2333, 2341 (story 7.3 krever at README sier dette).
- UX: `EXPERIENCE.md:57` og mockupen `mockups/signal-varm.html:1074`.
- Arkitektur og drift: `ARCHITECTURE-SPINE.md:671` og `docs/qa/hosted-deployment.md:84`.
- Epic 7: `epic-7-context.md:34` og `spec-7-3-finish-the-readme-and-do-a-clean-machine-dry-run.md`.
- Arkiverte konsepter under `_archive/` er historikk og trenger ikke endres.
- Det finnes et eldre punkt (2026-11-25, 6.10) om at linjen er mockens ordrett; det nye punktet går foran det.

### Åpne punkter
- Fjerne slettevarslene og stedene over (se `issues.md`).

## 2026-12-06 kl. 12:45 — Helise-26

### Oppgave
Fjerne alle varsler om at appen og dataene slettes etter kurset, også teksten i FR-23 og README.

### Plan
- Fjerne linja i Konto, testene og alle dokumentene som er listet over.

### Resultat
- Fjernet: tredje linje i `account.storageLines` (Konto viser nå tre linjer), testene `e2e/account.spec.ts` og `account.test.ts` (tre linjer), de to punktene i README, FR-23-punktet og antakelse 10 i PRD, tilsvarende i `epics.md`, `EXPERIENCE.md`, mockupen (også «Alt slettes når kurset er ferdig» på registreringssiden), addendum, `ARCHITECTURE-SPINE.md`, `hosted-deployment.md`, `epic-7-context.md` og `spec-7-3`.
- `tsc --noEmit` ren; `vitest` i `src/modules/identity` og `src/shared`: 441 tester bestått. Playwright-testene er ikke kjørt.
- Kodeendringene er ikke committet (kun loggen). Arkiverte konsepter under `_archive/` og `spec-6-10` er historikk og er ikke endret.

### Åpne punkter
- `docs/qa/accounts-manual-checks.md` rad 9 sier «the four lines» og skal bli «three lines». Fila har Heles egne ukommitterte utfyllinger, så den er ikke rørt.
