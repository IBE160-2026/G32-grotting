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
