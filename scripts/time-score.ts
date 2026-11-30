import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync, realpathSync } from "node:fs";
import { arch, cpus, release, totalmem, type } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { Browser, BrowserContext } from "@playwright/test";

// Times the Match score on a running app (Story 7.2, NFR-4, SM-7): from the
// click on «Analyser og skriv utkast» to the score sentence in the page, five
// runs per Fixture, accounts on, in Test mode. It refuses any other server
// before it submits anything, so it never makes an AI request. It says nothing
// about how long the AI sections take: Test mode answers them from files.
// It registers made-up accounts and saves Applications on the server it is
// given, so never point it at a database to keep.
// Usage: npx tsx scripts/time-score.ts http://localhost:3107

export const LIMIT_MS = 2000;
export const RUNS = 5;
const TIMEOUT_MS = 30_000;
const FIXTURES = "data/fixtures";

// What the root layout sends the browser (RunMode, AD-4). The flags travel
// inside the escaped payload of the page.
export function isTestModeWithAccounts(html: string): boolean {
  const flat = html.replaceAll("\\", "");
  return (
    flat.includes('"testMode":true') &&
    !flat.includes('"testMode":false') &&
    flat.includes('"hosted":false') &&
    flat.includes('"accounts":true') &&
    !flat.includes('"accounts":false')
  );
}

export async function assertTestServer(
  base: string,
  get: typeof fetch = fetch,
): Promise<void> {
  const response = await get(new URL("/", base));
  if (!response.ok || !isTestModeWithAccounts(await response.text())) {
    throw new Error(
      `${base} is not a local Test-mode server with accounts on. Nothing was submitted.`,
    );
  }
}

type Fixture = {
  id: string;
  jobTitle: string;
  employer: string;
  ad: string;
  cv: string;
};

export function loadFixtures(root: string = FIXTURES): Fixture[] {
  return readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"))
    .map(({ name }) => {
      const read = (file: string) =>
        readFileSync(join(root, name, file), "utf8").replace(/\r\n?/g, "\n");
      const meta = JSON.parse(read("meta.json")) as {
        jobTitle: string;
        employer: string;
      };
      return {
        id: name,
        jobTitle: meta.jobTitle,
        employer: meta.employer,
        ad: read("ad.txt"),
        cv: read("cv.txt"),
      };
    });
}

type Timing = { ms: number | null; sentence: string; codeOnly: boolean };

// One submission in a new tab: a new tab session, so a new Application.
async function submit(
  context: BrowserContext,
  fixture: Fixture,
): Promise<Timing> {
  const page = await context.newPage();
  try {
    await page.goto("/soknad");
    await page.waitForLoadState("networkidle");
    await page.locator("summary").waitFor();
    await page.getByLabel("Stillingstittel").fill(fixture.jobTitle);
    await page.getByLabel("Arbeidsgiver").fill(fixture.employer);
    await page.getByLabel("Stillingsannonse").fill(fixture.ad);
    // The clock is the page's own: it starts on the click and stops when the
    // score sentence is in the document and visible.
    await page.evaluate(() => {
      const state = window as unknown as {
        started?: number;
        scored?: { at: number; sentence: string };
      };
      document.addEventListener(
        "click",
        () => {
          state.started = performance.now();
        },
        { capture: true, once: true },
      );
      const sentence = /^\d+ % samsvar – \d+ av \d+ nøkkelord$/;
      const observer = new MutationObserver(() => {
        for (const element of document.querySelectorAll("main *")) {
          const text = element.textContent?.trim() ?? "";
          if (!sentence.test(text) || !element.checkVisibility()) continue;
          state.scored = { at: performance.now(), sentence: text };
          observer.disconnect();
          return;
        }
      });
      const main = document.querySelector("main");
      if (main === null) throw new Error("no <main>");
      observer.observe(main, {
        subtree: true,
        childList: true,
        characterData: true,
      });
    });
    await page
      .getByRole("button", { name: "Analyser og skriv utkast" })
      .click();
    const scored = await page
      .waitForFunction(
        () => {
          const state = window as unknown as {
            started: number;
            scored?: { at: number; sentence: string };
          };
          return state.scored === undefined
            ? null
            : {
                ms: Math.round(state.scored.at - state.started),
                sentence: state.scored.sentence,
              };
        },
        null,
        { timeout: TIMEOUT_MS },
      )
      .then((handle) => handle.jsonValue())
      .catch(() => null);
    if (scored === null) {
      return { ms: null, sentence: "ingen score", codeOnly: false };
    }
    const codeOnly =
      (await page.getByText("Mindre presist:", { exact: false }).count()) > 0;
    // Phase 2 is left to finish, so it does not run into the next timing.
    await page
      .locator("#live-phase")
      .filter({ hasText: "Lagret i Historikk" })
      .waitFor({ state: "attached", timeout: TIMEOUT_MS });
    return { ...scored, codeOnly };
  } finally {
    await page.close();
  }
}

async function timeFixture(browser: Browser, base: string, fixture: Fixture) {
  const context = await browser.newContext({
    baseURL: base,
    viewport: { width: 1280, height: 800 },
  });
  try {
    // A made-up Student per Fixture, so the Daily cap is never near.
    const email = `tid-${randomUUID()}@example.test`;
    const password = "tidtaking-passord-1";
    const calls = [
      await context.request.post("/api/auth/register", {
        data: { name: "Tid Taker", email, password },
      }),
      await context.request.post("/api/auth/login", {
        data: { email, password },
      }),
      await context.request.put("/api/profile", {
        data: { cvText: fixture.cv },
      }),
    ];
    for (const call of calls) {
      if (!call.ok()) {
        throw new Error(
          `${new URL(call.url()).pathname} gave ${call.status()}`,
        );
      }
    }
    // The first submission of an ad asks for its Keyword list and saves it;
    // NFR-4's 2 s hold for a saved list, so this one is shown but not counted.
    const priming = await submit(context, fixture);
    const runs: Timing[] = [];
    for (let run = 0; run < RUNS; run++) {
      runs.push(await submit(context, fixture));
    }
    return { fixture, priming, runs };
  } finally {
    await context.close();
  }
}

export const passed = (ms: number | null) => ms !== null && ms <= LIMIT_MS;

// One Fixture's verdict over its counted runs (the first submission is not
// among them): all RUNS there, each timed within the limit, and none on the
// code-only list, since NFR-4's 2 s hold for a saved Keyword list.
export function verdict(
  runs: readonly Pick<Timing, "ms" | "codeOnly">[],
): boolean {
  return (
    runs.length === RUNS && runs.every((run) => passed(run.ms) && !run.codeOnly)
  );
}

// The columns are score times only: nothing here is a time of the AI sections.
export function tableHead(): string[] {
  const runs = Array.from({ length: RUNS }, (_, i) => `Run ${i + 1}`);
  return [
    `| Fixture | First submission, not counted | ${runs.join(" | ")} | Score shown | Result |`,
    `|${" --- |".repeat(RUNS + 4)}`,
  ];
}

function git(...args: string[]): string {
  return execFileSync("git", args, { encoding: "utf8" }).trim();
}

function commitState(): string {
  const head = git("rev-parse", "--short", "HEAD");
  return git("status", "--porcelain") === ""
    ? head
    : `${head} with uncommitted changes`;
}

export async function main(argv: readonly string[]): Promise<boolean> {
  const [base] = argv;
  if (base === undefined) {
    throw new Error("Usage: npx tsx scripts/time-score.ts <base URL>");
  }
  await assertTestServer(base);

  const { chromium } = await import("@playwright/test");
  const browser = await chromium.launch();
  const out = (line: string) => process.stdout.write(`${line}\n`);
  try {
    out(`Date: ${new Date().toISOString()}`);
    out(`Server: ${base} (Test mode, accounts on)`);
    out(`Commit: ${commitState()}`);
    out(
      `Machine: ${cpus()[0]?.model.trim()}, ${cpus().length} threads, ${Math.round(totalmem() / 2 ** 30)} GB, ${type()} ${release()} ${arch()}`,
    );
    out(`Node ${process.version}, Chromium ${browser.version()}`);
    out("");
    for (const line of tableHead()) out(line);
    let all = true;
    for (const fixture of loadFixtures()) {
      const { priming, runs } = await timeFixture(browser, base, fixture);
      const ok = verdict(runs);
      all &&= ok;
      const ms = (run: Timing) =>
        `${run.ms === null ? "ingen score" : `${run.ms} ms`}${run.codeOnly ? " (code-only list)" : ""}`;
      const shown = [...new Set(runs.map((run) => run.sentence))].join("; ");
      out(
        `| ${fixture.id} | ${ms(priming)} | ${runs.map(ms).join(" | ")} | ${shown} | ${ok ? "pass" : "fail"} |`,
      );
    }
    out("");
    out(
      `${all ? "Pass" : "Fail"}: the limit is ${LIMIT_MS} ms for every counted run, on a saved Keyword list.`,
    );
    return all;
  } finally {
    await browser.close();
  }
}

function isEntryPoint(): boolean {
  const entry = process.argv[1];
  if (entry === undefined) return false;
  try {
    return realpathSync(entry) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isEntryPoint()) {
  try {
    if (!(await main(process.argv.slice(2)))) process.exitCode = 1;
  } catch (error) {
    process.stderr.write(
      `${error instanceof Error ? error.message : "Timing failed"}\n`,
    );
    process.exitCode = 1;
  }
}
